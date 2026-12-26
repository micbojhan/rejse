import test from 'node:test';
import assert from 'node:assert/strict';
import { copyActiveTrip } from './copyTrip.js';
import { createPreDepartureChecklist } from './preDepartureChecklist.js';
import { defaultState } from './logic.js';

test('en kopi genbruger valg og indstillinger uden at genbruge pakkefremgang eller swipehistorik', () => {
  const original = {
    id: 'trip-1', name: 'Ferie', clothesCalculator: { days: '7' },
    packingList: { ...defaultState(), selected: ['Pas'], superImportant: ['Pas'], checked: ['Pas'], packedQuantities: { Pas: 1 }, quantities: { Pas: 2 }, bags: { Pas: 'hand-luggage' }, bagAllocations: { Pas: { 'hand-luggage': { quantity: 2, packed: 1 } } } },
    swipeHistory: { all: ['Pas'], personal: [] },
    preDeparture: createPreDepartureChecklist().map(task => ({ ...task, checked: true }))
  };
  const store = { version: 1, activeId: original.id, trips: [original] };
  const result = copyActiveTrip(store, '  Ny   ferie  ');
  const copy = result.trips[1];
  assert.equal(result.activeId, copy.id);
  assert.equal(copy.name, 'Ny ferie');
  assert.deepEqual(copy.packingList.selected, ['Pas']);
  assert.deepEqual(copy.packingList.superImportant, ['Pas']);
  assert.deepEqual(copy.packingList.quantities, { Pas: 2 });
  assert.deepEqual(copy.packingList.bags, { Pas: 'hand-luggage' });
  assert.deepEqual(copy.packingList.checked, []);
  assert.deepEqual(copy.packingList.packedQuantities, {});
  assert.deepEqual(copy.packingList.bagAllocations, { Pas: { 'hand-luggage': { quantity: 2, packed: 0 } } });
  assert.equal(copy.swipeHistory, undefined);
  assert.ok(copy.preDeparture.every(task => !task.checked));
  assert.notEqual(copy.clothesCalculator, original.clothesCalculator);
  assert.deepEqual(original.packingList.checked, ['Pas']);
  assert.ok(original.preDeparture.every(task => task.checked));
});

test('en kopi bruger det aktuelle antal i tidligere vurderinger uden at ændre originalen', () => {
  const original = {
    id: 'trip-1', name: 'Ferie', clothesCalculator: { days: '7' },
    packingList: { ...defaultState(), selected: ['Strømper'], quantities: { Strømper: 6 } },
    usageReview: { Strømper: { used: 2, brought: 4 } }
  };
  const store = { version: 1, activeId: original.id, trips: [original] };
  const copy = copyActiveTrip(store, 'Næste rejse').trips.at(-1);
  assert.deepEqual(copy.previousUsageReview, { Strømper: { used: 2, brought: 6 } });
  assert.deepEqual(original.usageReview, { Strømper: { used: 2, brought: 4 } });
  const reduced = { ...original, packingList: { ...original.packingList, quantities: { Strømper: 1 } } };
  assert.throws(() => copyActiveTrip({ ...store, trips: [reduced] }, 'Næste rejse'), /ret brugt antal/);
});
