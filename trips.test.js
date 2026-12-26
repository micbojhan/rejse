import test from 'node:test';
import assert from 'node:assert/strict';
import { CLOTHES_STORAGE_KEY, createClothesPlan } from './clothesCalculator.js';
import { defaultState, serializeState, STORAGE_KEY } from './logic.js';
import { createBackup } from './backup.js';
import { applyClothesTotalsToList, createTrip, createTripsBackup, loadTripStore, readTripsBackup, readTripStore, saveTripStore, TRIPS_STORAGE_KEY, updateActiveTrip } from './trips.js';

function storage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, value)
  };
}

test('eksisterende liste og tøjberegner migreres én gang uden at slette gamle data', () => {
  const list = { ...defaultState(), selected: ['Pas'], checked: ['Pas'], custom: ['Min ting'] };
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

test('rejser har adskilte valg, pakkestatus og tøjberegner og gemmes sammen', () => {
  const target = storage();
  const first = loadTripStore(target);
  const second = createTrip(first, '  Skiferie  ');
  assert.equal(second.trips[1].name, 'Skiferie');
  assert.deepEqual(second.trips[1].packingList, defaultState());
  assert.equal(second.trips[1].clothesCalculator.start, '');
  const changed = updateActiveTrip(second, {
    packingList: { ...defaultState(), selected: ['Pas'], checked: ['Pas'], quantities: { Pas: 2 }, bags: { Pas: 'hand-luggage' } },
    clothesCalculator: { ...second.trips[1].clothesCalculator, start: '2027-01-01', end: '2027-01-07', days: '7' }
  });
  saveTripStore(target, changed);
  const restored = loadTripStore(target);
  assert.deepEqual(restored.trips[0], first.trips[0]);
  assert.deepEqual(restored.trips[1].packingList.checked, ['Pas']);
  assert.equal(restored.trips[1].packingList.quantities.Pas, 2);
  assert.equal(restored.trips[1].packingList.bags.Pas, 'hand-luggage');
  assert.equal(restored.trips[1].clothesCalculator.days, '7');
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
  for (const bag of ['small-suitcase', 'suitcase', 'both-suitcases']) {
    const withBag = updateActiveTrip(two, { packingList: { ...packingList, bags: { Pas: bag } } });
    assert.deepEqual(readTripsBackup(createTripsBackup(withBag), first), withBag);
  }
  const legacy = createBackup({ ...defaultState(), selected: ['Balsam'] }, storage());
  const restored = readTripsBackup(legacy, updated);
  assert.deepEqual(restored.trips[0], updated.trips[0]);
  assert.deepEqual(restored.trips[1].packingList.selected, ['Balsam']);
  const invalid = JSON.parse(createTripsBackup(updated));
  invalid.store.trips[1].packingList.quantities.Pas = -1;
  assert.throws(() => readTripsBackup(JSON.stringify(invalid), updated), /ukendte/);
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
