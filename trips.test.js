import test from 'node:test';
import assert from 'node:assert/strict';
import { CLOTHES_STORAGE_KEY, createClothesPlan } from './clothesCalculator.js';
import { defaultState, restoreState, serializeState, STORAGE_KEY } from './logic.js';
import { createBackup } from './backup.js';
import { addPreDepartureTask, createPreDepartureChecklist, setPreDepartureTaskChecked, withPreDepartureSuggestions } from './preDepartureChecklist.js';
import { copyActiveTrip } from './copyTrip.js';
import { applyClothesTotalsToList, createTrip, createTripsBackup, loadTripStore, readTripsBackup, readTripStore, saveTripStore, TRIPS_STORAGE_KEY, updateActiveTrip } from './trips.js';
import defaultTripsBackup from './default-trips.json' with { type: 'json' };

function storage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, value)
  };
}

test('nye før-afrejse-forslag bevarer eksisterende opgaver ved lagring og genindlæsning', () => {
  const target = storage();
  const store = loadTripStore(target);
  const previous = [
    { id: 'home-waste', label: 'Tøm køleskabet og tag skraldet ud', checked: true, custom: false },
    { id: 'custom-1', label: 'Ring til naboen', checked: true, custom: true }
  ];
  const oldStore = updateActiveTrip(store, { preDeparture: previous });
  saveTripStore(target, oldStore);
  const trip = loadTripStore(target).trips.find(entry => entry.id === oldStore.activeId);
  const suggestions = withPreDepartureSuggestions(trip.preDeparture);
  const updated = setPreDepartureTaskChecked(suggestions, 'home-vacuum', true);
  const newStore = updateActiveTrip(oldStore, { preDeparture: updated });
  saveTripStore(target, newStore);
  const restored = loadTripStore(target).trips.find(entry => entry.id === oldStore.activeId);
  assert.deepEqual(restored.preDeparture, updated);
  assert.deepEqual(restored.preDeparture.slice(0, 2), previous);
  assert.equal(restored.preDeparture.find(task => task.id === 'home-vacuum').checked, true);
});

test('før-afrejse-opgaver og delvis pakning følger rejser, kopi og JSON-sikkerhedskopi', () => {
  const target = storage();
  const initial = loadTripStore(target);
  const tasks = addPreDepartureTask(createPreDepartureChecklist(), 'Ring til naboen');
  const checked = setPreDepartureTaskChecked(tasks, tasks[0].id, true);
  const first = updateActiveTrip(initial, {
    preDeparture: checked,
    packingList: { ...defaultState(), selected: ['Strømper'], quantities: { Strømper: 5 }, packedQuantities: { Strømper: 3 } }
  });

  const copied = copyActiveTrip(first, 'Ny ferie');
  saveTripStore(target, copied);
  assert.deepEqual(loadTripStore(target), copied);
  assert.deepEqual(readTripsBackup(createTripsBackup(copied), initial), copied);
  assert.equal(copied.trips.find(trip => trip.id === initial.activeId).preDeparture[0].checked, true);
  assert.deepEqual(copied.trips.at(-1).packingList.packedQuantities, {});
  assert.ok(copied.trips.at(-1).preDeparture.every(task => !task.checked));
  assert.equal(copied.trips.at(-1).preDeparture.at(-1).label, 'Ring til naboen');
  const invalid = structuredClone(copied);
  invalid.trips.find(trip => trip.id === initial.activeId).preDeparture[0].checked = 'ja';
  assert.throws(() => readTripStore(invalid), /tjekliste før afrejse/);
  assert.deepEqual(loadTripStore(target), copied);
});

test('fordeling og ferie-feedback følger localStorage, kopi og sikkerhedskopi', () => {
  const target = storage();
  const initial = loadTripStore(target);
  const source = updateActiveTrip(initial, {
    packingList: {
      ...defaultState(), selected: ['Strømper', 'Snorkel'], quantities: { Strømper: 5 }, packedQuantities: { Strømper: 2 },
      bagAllocations: { Strømper: { 'small-suitcase': { quantity: 2, packed: 2 }, suitcase: { quantity: 3, packed: 0 } } }
    },
    usageReview: { Strømper: { used: 2, brought: 5 }, Snorkel: { used: 0, brought: 1 } }
  });
  const copied = copyActiveTrip(source, 'Næste rejse');
  const copy = copied.trips.find(trip => trip.id === copied.activeId);
  assert.deepEqual(copy.previousUsageReview, source.trips.find(trip => trip.id === source.activeId).usageReview);
  assert.equal(copy.usageReview, undefined);
  assert.deepEqual(copy.packingList.bagAllocations.Strømper.suitcase, { quantity: 3, packed: 0 });
  assert.deepEqual(copy.packingList.bagAllocations.Strømper['small-suitcase'], { quantity: 2, packed: 0 });
  const withoutSource = { ...copied, trips: copied.trips.filter(trip => trip.id !== source.activeId) };
  saveTripStore(target, withoutSource);
  assert.deepEqual(loadTripStore(target), withoutSource);
  assert.deepEqual(readTripsBackup(createTripsBackup(withoutSource), initial), withoutSource);
  const invalid = structuredClone(withoutSource);
  invalid.trips.find(trip => trip.id === invalid.activeId).previousUsageReview.Snorkel.used = 2;
  assert.throws(() => readTripStore(invalid), /vurdering af brugte ting/);
});

test('en ny browser starter med sikkerhedskopiens rejser og bevarer senere ændringer', () => {
  const target = storage();
  const store = loadTripStore(target);
  const active = store.trips.find(trip => trip.id === store.activeId);
  const egypt = store.trips.find(trip => trip.name === 'Michael Egypten');
  assert.deepEqual(store, readTripsBackup(JSON.stringify(defaultTripsBackup)));
  assert.deepEqual(store.trips.map(trip => trip.name), ['Michael Egypten', 'Test', 'Ferie #1', 'Ferie #2', 'ABCDEFG']);
  assert.equal(active.name, 'ABCDEFG');
  assert.deepEqual(active.packingList, defaultState());
  assert.equal(active.clothesCalculator.start, '');
  assert.ok(egypt.packingList.selected.includes('Pas'));
  assert.ok(egypt.packingList.superImportant.includes('Pas'));
  assert.ok(egypt.packingList.checked.includes('Pas'));
  assert.ok(egypt.packingList.shopping.includes('Solcreme til ansigtet'));
  assert.ok(egypt.packingList.custom.includes('sfd'));
  assert.equal(egypt.clothesCalculator.start, '2026-12-28');
  assert.deepEqual(loadTripStore(target), store);
  const updated = updateActiveTrip(store, { packingList: { ...defaultState(), selected: ['Balsam'] } });
  const withoutEgypt = { ...updated, trips: updated.trips.filter(trip => trip.id !== egypt.id) };
  saveTripStore(target, withoutEgypt);
  assert.deepEqual(loadTripStore(target), withoutEgypt);
  assert.deepEqual(loadTripStore(storage()), store);
});

test('eksisterende liste og tøjberegner migreres én gang uden at slette gamle data', () => {
  const list = restoreState({ ...defaultState(), selected: ['Pas'], checked: ['Pas'], custom: ['Min ting'] });
  const clothes = { ...createClothesPlan(), noSocks: true };
  const originalList = serializeState(list);
  const originalClothes = JSON.stringify(clothes);
  const target = storage({ [STORAGE_KEY]: originalList, [CLOTHES_STORAGE_KEY]: originalClothes });
  const store = loadTripStore(target);
  assert.deepEqual(store.trips[0].packingList, list);
  assert.deepEqual(store.trips[0].clothesCalculator, clothes);
  assert.equal(target.getItem(STORAGE_KEY), originalList);
  assert.equal(target.getItem(CLOTHES_STORAGE_KEY), originalClothes);
  assert.deepEqual(loadTripStore(target), store);
});

test('tidligere valg uden migreringsflag bevares frem for at blive erstattet af forudvalg', () => {
  const original = {
    selected: ['Pas', 'custom:min ting'], superImportant: ['Pas'],
    checked: ['Pas'], shopping: ['Pas'], custom: ['Min ting'],
    quantities: { Pas: 2 }, bags: { Pas: 'hand-luggage' }
  };
  const target = storage({ [STORAGE_KEY]: JSON.stringify(original) });
  const store = loadTripStore(target);
  assert.deepEqual(store.trips[0].packingList, restoreState(original));
  assert.equal(store.activeId, store.trips[0].id);
  assert.ok(store.trips.find(trip => trip.name === 'Michael Egypten'));
});

test('eksisterende rejser og aktiv rejse bevares ved engangsoprettelse af Michael Egypten', () => {
  const oldStore = {
    version: 1, activeId: 'trip-7', trips: [
      { id: 'trip-1', name: 'Min rejse', packingList: { ...defaultState(), selected: ['Balsam'] }, clothesCalculator: createClothesPlan() },
      { id: 'trip-7', name: 'Skiferie', packingList: restoreState({ ...defaultState(), selected: ['Pas'], checked: ['Pas'] }), clothesCalculator: createClothesPlan() }
    ]
  };
  const target = storage({ [TRIPS_STORAGE_KEY]: JSON.stringify(oldStore) });
  const migrated = loadTripStore(target);
  assert.equal(migrated.activeId, 'trip-7');
  assert.deepEqual(migrated.trips.slice(0, 2), oldStore.trips);
  assert.equal(migrated.trips.filter(trip => trip.name === 'Michael Egypten').length, 1);
  assert.deepEqual(loadTripStore(target), migrated);

  const withoutEgypt = { ...migrated, trips: migrated.trips.filter(trip => trip.name !== 'Michael Egypten') };
  saveTripStore(target, withoutEgypt);
  assert.deepEqual(loadTripStore(target), withoutEgypt);
});

test('en eksisterende rejse med samme navn genbruges uden at ændre dens indhold', () => {
  const original = {
    version: 1, activeId: 'trip-1', trips: [
      { id: 'trip-1', name: 'Michael Egypten', packingList: { ...defaultState(), selected: ['Pas'] }, clothesCalculator: createClothesPlan() }
    ]
  };
  const target = storage({ [TRIPS_STORAGE_KEY]: JSON.stringify(original) });
  const migrated = loadTripStore(target);
  assert.deepEqual(migrated.trips, original.trips);
  assert.equal(migrated.activeId, original.activeId);
  assert.deepEqual(loadTripStore(target), migrated);
});

test('fejlet eller forældet oprettelse af den personlige rejse ikke overskriver gemte rejser', () => {
  const original = {
    version: 1, activeId: 'trip-1', trips: [
      { id: 'trip-1', name: 'Min rejse', packingList: defaultState(), clothesCalculator: createClothesPlan() }
    ]
  };
  const originalText = JSON.stringify(original);
  const failing = storage({ [TRIPS_STORAGE_KEY]: originalText });
  failing.setItem = () => { throw new Error('lager fuldt'); };
  assert.throws(() => loadTripStore(failing), /lager fuldt/);
  assert.equal(failing.getItem(TRIPS_STORAGE_KEY), originalText);

  const newer = { ...original, trips: [{ ...original.trips[0], name: 'Nyere navn' }] };
  const newerText = JSON.stringify(newer);
  const concurrent = storage({ [TRIPS_STORAGE_KEY]: originalText });
  const getItem = concurrent.getItem;
  const setItem = concurrent.setItem;
  let reads = 0;
  concurrent.getItem = key => {
    if (key === TRIPS_STORAGE_KEY && ++reads === 2) setItem(key, newerText);
    return getItem(key);
  };
  assert.throws(() => loadTripStore(concurrent), /anden fane/);
  assert.equal(getItem(TRIPS_STORAGE_KEY), newerText);
});

test('rejser har adskilte valg, pakkestatus og tøjberegner og gemmes sammen', () => {
  const target = storage();
  const first = loadTripStore(target);
  const second = createTrip(first, '  Skiferie  ');
  const ski = second.trips.find(trip => trip.id === second.activeId);
  assert.equal(ski.name, 'Skiferie');
  assert.deepEqual(ski.packingList, defaultState());
  assert.equal(ski.clothesCalculator.start, '');
  const changed = updateActiveTrip(second, {
    packingList: restoreState({ ...defaultState(), selected: ['Pas'], checked: ['Pas'], quantities: { Pas: 2 }, bags: { Pas: 'hand-luggage' } }),
    clothesCalculator: { ...ski.clothesCalculator, start: '2027-01-01', end: '2027-01-07', days: '7' }
  });
  saveTripStore(target, changed);
  const restored = loadTripStore(target);
  assert.deepEqual(restored.trips[0], first.trips[0]);
  const restoredSki = restored.trips.find(trip => trip.id === restored.activeId);
  assert.deepEqual(restoredSki.packingList.checked, ['Pas']);
  assert.equal(restoredSki.packingList.quantities.Pas, 2);
  assert.equal(restoredSki.packingList.bags.Pas, 'hand-luggage');
  assert.equal(restoredSki.clothesCalculator.days, '7');
  assert.equal(restored.activeId, changed.activeId);
});

test('ugyldige eller ulæselige rejser afvises uden at overskrive lageret', () => {
  const broken = storage({ [TRIPS_STORAGE_KEY]: '{' });
  assert.throws(() => loadTripStore(broken));
  assert.equal(broken.getItem(TRIPS_STORAGE_KEY), '{');
  assert.throws(() => readTripStore({ version: 1, activeId: 'missing', trips: [] }), /ugyldige/);
  const initial = loadTripStore(storage());
  assert.throws(() => createTrip(initial, '   '), /navn/);
  assert.throws(() => readTripStore({ ...initial, activeId: 'missing' }), /findes ikke/);
  const invalidList = structuredClone(initial);
  invalidList.trips[0].packingList.selected = ['ukendt'];
  assert.throws(() => readTripStore(invalidList), /ukendte/);
  const oldList = serializeState({ ...defaultState(), selected: ['Pas'] });
  const failing = storage({ [STORAGE_KEY]: oldList });
  failing.setItem = () => { throw new Error('lager fuldt'); };
  assert.throws(() => loadTripStore(failing), /lager fuldt/);
  assert.equal(failing.getItem(STORAGE_KEY), oldList);
  assert.equal(failing.getItem(TRIPS_STORAGE_KEY), null);
  const invalidOld = storage({ [STORAGE_KEY]: 'null' });
  assert.throws(() => loadTripStore(invalidOld), /ugyldig/);
  assert.equal(invalidOld.getItem(TRIPS_STORAGE_KEY), null);
});

test('sikkerhedskopi gendanner alle rejser, og en ældre kopi erstatter kun den aktive rejse', () => {
  const first = loadTripStore(storage());
  const two = createTrip(first, 'Anden rejse');
  const packingList = { ...defaultState(), selected: ['Pas'], quantities: { Pas: 2 }, bags: { Pas: 'hand-luggage' } };
  const updated = updateActiveTrip(two, { packingList });
  assert.deepEqual(readTripsBackup(createTripsBackup(updated), first), updated);
  for (const bag of ['small-suitcase', 'suitcase', 'backpack', 'computer-bag', 'on-body', 'hand-luggage', 'both-suitcases', 'shoulder-bag']) {
    const withBag = updateActiveTrip(two, { packingList: { ...packingList, bags: { Pas: bag } } });
    assert.deepEqual(readTripsBackup(createTripsBackup(withBag), first), withBag);
  }
  const legacy = createBackup({ ...defaultState(), selected: ['Balsam'] }, storage());
  const restored = readTripsBackup(legacy, updated);
  assert.deepEqual(restored.trips[0], updated.trips[0]);
  assert.deepEqual(restored.trips.find(trip => trip.id === restored.activeId).packingList.selected, ['Balsam']);
  const invalid = JSON.parse(createTripsBackup(updated));
  invalid.store.trips.find(trip => trip.id === invalid.store.activeId).packingList.quantities.Pas = -1;
  assert.throws(() => readTripsBackup(JSON.stringify(invalid), updated), /ukendte/);
});

test('eksport og import bevarer alle rejsers data, også antal og tasker på ikke-aktive rejser', () => {
  let original = loadTripStore(storage());
  original = updateActiveTrip(original, {
    packingList: restoreState({
      ...defaultState(),
      selected: ['Pas', 'custom:min ting'], superImportant: ['custom:min ting'],
      checked: ['Pas'], shopping: ['custom:min ting'], custom: ['Min ting'],
      quantities: { Pas: 3, 'custom:min ting': 7 },
      bags: { Pas: 'hand-luggage', 'custom:min ting': 'small-suitcase' }
    }),
    clothesCalculator: { ...createClothesPlan(), noSocks: true }
  });
  original = createTrip(original, 'Skiferie');
  original = updateActiveTrip(original, {
    packingList: restoreState({
      ...defaultState(), selected: ['Balsam'], checked: ['Balsam'],
      quantities: { Balsam: 4 }, bags: { Balsam: 'both-suitcases' }
    }),
    clothesCalculator: { ...createClothesPlan(), days: '7' }
  });

  const text = createTripsBackup(original);
  const destination = storage();
  const existing = loadTripStore(destination);
  const restored = readTripsBackup(text, existing);
  saveTripStore(destination, restored, destination.getItem(TRIPS_STORAGE_KEY));
  assert.deepEqual(restored, original);
  assert.deepEqual(loadTripStore(destination), original);

  const invalid = JSON.parse(text);
  invalid.store.trips[0].packingList.bags.Pas = 'ukendt';
  assert.throws(() => readTripsBackup(JSON.stringify(invalid), existing), /ukendte/);
  assert.deepEqual(loadTripStore(destination), original);
});

test('swipe-historik gemmes separat for rejser og lister og følger sikkerhedskopien', () => {
  const target = storage();
  const initial = loadTripStore(target);
  const first = updateActiveTrip(initial, {
    packingList: restoreState({ ...defaultState(), selected: ['Pas'], checked: ['Pas'] }),
    swipeHistory: { all: ['Pas', 'Balsam'], personal: ['Pas'] }
  });

  const second = updateActiveTrip(createTrip(first, 'Skiferie'), {
    swipeHistory: { all: ['Telt'], personal: [] }
  });
  saveTripStore(target, second);
  assert.deepEqual(loadTripStore(target), second);
  assert.deepEqual(readTripsBackup(createTripsBackup(second), initial), second);

  const legacy = createBackup(defaultState(), storage());
  const restored = readTripsBackup(legacy, first);
  assert.deepEqual(restored.trips.find(trip => trip.id === first.activeId).swipeHistory, { all: [], personal: [] });
  assert.deepEqual(restored.trips.find(trip => trip.id !== first.activeId), first.trips.find(trip => trip.id !== first.activeId));

  const invalid = JSON.parse(createTripsBackup(second));
  for (const history of [null, { all: ['Pas', 'Pas'], personal: [] }, { all: [], personal: [7] }, { all: [] }]) {
    invalid.store.trips[0].swipeHistory = history;
    assert.throws(() => readTripsBackup(JSON.stringify(invalid), initial), /swipe-historik/);
  }
  assert.deepEqual(loadTripStore(target), second);
});

test('nye swipe-handlinger og ældre ukendte IDer overlever lager og sikkerhedskopi', () => {
  const target = storage();
  const initial = loadTripStore(target);
  const first = updateActiveTrip(initial, {
    swipeHistory: { all: ['Pas', { id: 'Balsam', action: 'skip' }], personal: [{ id: 'Pas', action: 'super' }] }
  });
  const second = updateActiveTrip(createTrip(first, 'Anden'), {
    swipeHistory: { all: [{ id: 'Telt', action: 'yes' }], personal: ['Pas'] }
  });
  saveTripStore(target, second);
  assert.deepEqual(loadTripStore(target), second);
  assert.deepEqual(readTripsBackup(createTripsBackup(second), initial), second);
  for (const entries of [
    ['Pas', { id: 'Pas', action: 'yes' }], [{ id: 'Pas', action: 'unknown' }],
    [{ id: 'Pas', action: 'yes', extra: true }], [{ id: '', action: 'skip' }], [null]
  ]) {
    const invalid = structuredClone(second);
    invalid.trips.find(trip => trip.id === first.activeId).swipeHistory.all = entries;
    assert.throws(() => readTripStore(invalid), /swipe-historik/);
  }
  assert.deepEqual(loadTripStore(target), second);
});

test('beregnet tøjantal overføres kun efter anmodning og bevarer andre valg', () => {
  const original = { ...defaultState(), selected: ['Pas', 'Strømper'], checked: ['Pas'], quantities: { Pas: 2, Strømper: 4 } };
  const totals = {
    underwear: { base: 7, extra: 1 }, socks: { base: 0, extra: 0 },
    shirts: { base: 3, extra: 0 }, trousers: { base: 1, extra: 0 }
  };
  const result = applyClothesTotalsToList(original, totals);
  assert.deepEqual(result.selected, ['Pas', 'Strømper', 'Underbukser', 'T-shirts', 'Bukser']);
  assert.deepEqual(result.quantities, { Pas: 2, Strømper: 4, Underbukser: 8, 'T-shirts': 3 });
  assert.deepEqual(result.checked, ['Pas']);
  assert.equal(original.quantities.Pas, 2);
  assert.throws(() => applyClothesTotalsToList(original, { ...totals, shirts: { base: -1, extra: 0 } }), /ugyldige/);
});

test('en ældre fane overskriver ikke nyere rejsedata', () => {
  const target = storage();
  const first = loadTripStore(target);
  const snapshot = target.getItem(TRIPS_STORAGE_KEY);
  const newer = createTrip(first, 'Nyere rejse');
  saveTripStore(target, newer, snapshot);
  assert.throws(() => saveTripStore(target, first, snapshot), /anden fane/);
  assert.deepEqual(loadTripStore(target), newer);
});
