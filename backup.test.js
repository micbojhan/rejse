import test from 'node:test';
import assert from 'node:assert/strict';
import { backupFilename, createBackup, readBackup, saveBackup } from './backup.js';
import { CLOTHES_STORAGE_KEY, createClothesPlan } from './clothesCalculator.js';
import { STORAGE_KEY, defaultState, getItemBagAllocations, restoreWithPhotoPreset, setItemBagPackedQuantity, setItemBagQuantity, setItemQuantity } from './logic.js';

function storage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key)
  };
}

test('sikkerhedskopi og localStorage bevarer delte tasker og ikke-fordelt pakket antal', () => {
  let list = { ...defaultState(), selected: ['Pas'] };
  list = setItemQuantity(list, 'Pas', 5);
  list = setItemBagQuantity(list, 'Pas', 'suitcase', 2);
  list = setItemBagQuantity(list, 'Pas', 'backpack', 1);
  list = setItemBagPackedQuantity(list, 'Pas', 'suitcase', 1);
  const restored = readBackup(createBackup(list, storage()));
  assert.deepEqual(restored.packingList, list);
  const destination = storage();
  saveBackup(restored, destination);
  const persisted = restoreWithPhotoPreset(JSON.parse(destination.getItem(STORAGE_KEY)));
  assert.deepEqual(persisted, list);
  assert.deepEqual(getItemBagAllocations(persisted, 'Pas').unassigned, { quantity: 2, packed: 0 });
});

test('ugyldige moderne taskefordelinger afvises uden datatab', () => {
  let list = setItemQuantity(defaultState(), 'Pas', 3);
  list = setItemBagQuantity(list, 'Pas', 'suitcase', 2);
  list = setItemBagPackedQuantity(list, 'Pas', 'suitcase', 1);
  const backup = JSON.parse(createBackup(list, storage()));
  for (const bagAllocations of [
    { Ukendt: { suitcase: { quantity: 1, packed: 0 } } },
    { Pas: { suitcase: { quantity: 4, packed: 1 } } },
    { Pas: { suitcase: { quantity: 2, packed: 2 } } },
    { Pas: { suitcase: { quantity: 2, packed: 1, extra: true } } },
    { Pas: { unknown: { quantity: 2, packed: 1 } } },
    []
  ]) {
    assert.throws(() => readBackup(JSON.stringify({ ...backup, packingList: { ...list, bagAllocations } })), /uden tab af data/);
  }
});

test('gammel sikkerhedskopi med begge kufferter ændres ikke til en opdigtet fordeling', () => {
  const list = {
    ...defaultState(), selected: ['Pas'], checked: ['Pas'], quantities: { Pas: 3 },
    bags: { Pas: 'both-suitcases' }
  };
  const restored = readBackup(createBackup(list, storage())).packingList;
  assert.deepEqual(restored, list);
  assert.deepEqual(getItemBagAllocations(restored, 'Pas').allocations, {
    'both-suitcases': { quantity: 3, packed: 3 }
  });
});

test('eksportfilens navn indeholder lokal dato og klokkeslæt', () => {
  assert.equal(backupFilename(new Date(2026, 0, 2, 3, 4, 5)), 'pak-og-afsted-sikkerhedskopi-2026-01-02-03-04-05.json');
  assert.equal(backupFilename(new Date(2026, 11, 31, 23, 59, 59)), 'pak-og-afsted-sikkerhedskopi-2026-12-31-23-59-59.json');
});

test('JSON-sikkerhedskopi bevarer alle valg, egne punkter og tøjberegneren', () => {
  const list = {
    ...defaultState(),
    selected: ['Pas', 'custom:min ting'], superImportant: ['custom:min ting'],
    checked: ['Pas', 'Balsam'], shopping: ['Balsam'], custom: ['Min ting']
  };
  const clothes = { ...createClothesPlan(), noSocks: true, days: '', end: '' };
  clothes.extras.underwear = '3';
  const source = storage({ [CLOTHES_STORAGE_KEY]: JSON.stringify(clothes) });
  const backup = readBackup(createBackup(list, source));
  assert.deepEqual(backup, { packingList: list, clothesCalculator: clothes });
  const destination = storage();
  saveBackup(backup, destination);
  assert.deepEqual(restoreWithPhotoPreset(JSON.parse(destination.getItem(STORAGE_KEY))), list);
  assert.deepEqual(JSON.parse(destination.getItem(CLOTHES_STORAGE_KEY)), clothes);
});

test('eksport med uændret tøjberegner indeholder dens standardindstillinger', () => {
  const backup = readBackup(createBackup(defaultState(), storage()));
  assert.equal(backup.clothesCalculator.days, '15');
  assert.equal(backup.clothesCalculator.noSocks, false);
  assert.equal(backup.clothesCalculator.extras.underwear, '5');
});

test('ældre sikkerhedskopier bevarer egne bogvalg, som nu findes på bruttolisten', () => {
  const backup = JSON.parse(createBackup(defaultState(), storage()));
  backup.clothesCalculator.noSocks = true;
  backup.packingList = {
    selected: ['Guidebog', 'custom:skønlitterær bog', 'custom:egen ting'],
    superImportant: ['custom:skønlitterær bog'],
    checked: ['custom:skønlitterær bog'],
    shopping: ['custom:skønlitterær bog'],
    custom: ['Skønlitterær bog', 'Egen ting']
  };
  const restored = readBackup(JSON.stringify(backup));
  assert.deepEqual(restored.packingList, {
    ...defaultState(),
    selected: ['Guidebog', 'Skønlitterær bog', 'custom:egen ting'],
    superImportant: ['Skønlitterær bog'],
    checked: ['Skønlitterær bog'],
    shopping: ['Skønlitterær bog'],
    custom: ['Egen ting']
  });

  assert.equal(restored.clothesCalculator.noSocks, true);
  for (const changes of [
    { checked: ['custom:skønlitterær bog', 'ukendt'] },
    { checked: ['custom:skønlitterær bog', 'custom:skønlitterær bog'] },
    { custom: ['Skønlitterær bog', 'skønlitterær bog'] },
    { custom: ['Skønlitterær bog', '  ugyldig  '] },
    { selected: ['Guidebog'], superImportant: ['custom:skønlitterær bog'] }
  ]) {
    const invalid = { ...backup, packingList: { ...backup.packingList, ...changes } };
    assert.throws(() => readBackup(JSON.stringify(invalid)), /ukendte/);
  }
});

test('antal og taske bevares i sikkerhedskopien, og ugyldige værdier afvises', () => {
  const list = { ...defaultState(), selected: ['Pas'], quantities: { Pas: 2 }, bags: { Pas: 'hand-luggage' } };
  const backup = JSON.parse(createBackup(list, storage()));
  assert.deepEqual(readBackup(JSON.stringify(backup)).packingList, list);
  for (const bag of ['small-suitcase', 'suitcase', 'backpack', 'computer-bag', 'on-body', 'hand-luggage', 'both-suitcases', 'shoulder-bag']) {
    const withBag = { ...list, bags: { Pas: bag } };
    assert.deepEqual(readBackup(createBackup(withBag, storage())).packingList, withBag);
  }
  for (const change of [
    { quantities: { Pas: 0 } }, { quantities: { Pas: 1000 } },
    { quantities: { Ukendt: 2 } }, { bags: { Pas: 'ukendt' } }, { bags: [] }
  ]) {
    assert.throws(() => readBackup(JSON.stringify({ ...backup, packingList: { ...list, ...change } })), /ukendte/);
  }
});

test('pakket antal bevares i sikkerhedskopien, migreres fra ældre data og valideres', () => {
  const list = {
    ...defaultState(), selected: ['Pas'], checked: [], quantities: { Pas: 3 },
    packedQuantities: { Pas: 2 }
  };
  const backup = JSON.parse(createBackup(list, storage()));
  assert.deepEqual(readBackup(JSON.stringify(backup)).packingList, list);

  const legacy = { ...backup, packingList: { ...list, checked: ['Pas'], packedQuantities: undefined } };
  delete legacy.packingList.packedQuantities;
  const migrated = readBackup(JSON.stringify(legacy)).packingList;
  assert.deepEqual(migrated.packedQuantities, {});
  assert.deepEqual(migrated.checked, ['Pas']);

  const severalChecked = {
    ...defaultState(), selected: ['Pas', 'Balsam'], checked: ['Balsam'],
    quantities: { Pas: 3, Balsam: 2 }, packedQuantities: { Pas: 1 }
  };
  assert.deepEqual(readBackup(createBackup(severalChecked, storage())).packingList, severalChecked);

  for (const packedQuantities of [
    { Pas: -1 }, { Pas: 1000 }, { Pas: 1.5 }, { Pas: 4 }, { Ukendt: 1 }, []
  ]) {
    assert.throws(() => readBackup(JSON.stringify({
      ...backup, packingList: { ...list, packedQuantities }
    })), /ukendte/);
  }
});

test('ugyldige eller inkompatible sikkerhedskopier afvises uden datatab', () => {
  const valid = JSON.parse(createBackup(defaultState(), storage()));
  assert.throws(() => readBackup('{'), /gyldig JSON/);
  assert.throws(() => readBackup(JSON.stringify({ ...valid, version: 2 })), /understøttet/);
  assert.throws(() => readBackup(JSON.stringify({ ...valid, clothesCalculator: {} })), /understøttet/);
  assert.throws(() => readBackup(JSON.stringify({ ...valid, packingList: { ...valid.packingList, selected: ['ukendt'] } })), /ukendte/);
  assert.throws(() => readBackup(JSON.stringify({ ...valid, packingList: { ...valid.packingList, superImportant: ['Pas'] } })), /ukendte/);
  assert.throws(() => createBackup(defaultState(), storage({ [CLOTHES_STORAGE_KEY]: 'ikke json' })), /ikke læses/);
});

test('tidligere tøjberegnerdata gendannes hvis pakkelisten ikke kan gemmes', () => {
  const previous = JSON.stringify(createClothesPlan());
  const target = storage({ [CLOTHES_STORAGE_KEY]: previous, [STORAGE_KEY]: 'tidligere' });
  const originalSet = target.setItem;
  target.setItem = (key, value) => {
    if (key === STORAGE_KEY) throw new Error('lager fuldt');
    originalSet(key, value);
  };
  const backup = readBackup(createBackup(defaultState(), storage()));
  const originalError = console.error;
  console.error = () => {};
  try {
    assert.throws(() => saveBackup(backup, target), /tidligere data er bevaret/);
  } finally {
    console.error = originalError;
  }
  assert.equal(target.getItem(CLOTHES_STORAGE_KEY), previous);
  assert.equal(target.getItem(STORAGE_KEY), 'tidligere');
});
