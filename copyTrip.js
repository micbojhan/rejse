import { createTrip } from './trips.js';
import { resetPreDepartureChecklist } from './preDepartureChecklist.js';

export function copyActiveTrip(store, name) {
  const source = store.trips.find(trip => trip.id === store.activeId);
  if (!source) throw new Error('Den aktive rejse findes ikke.');
  const created = createTrip(store, name);
  const id = created.activeId;
  const copy = structuredClone(source);
  copy.id = id;
  copy.name = created.trips.at(-1).name;
  copy.packingList.checked = [];
  copy.packingList.packedQuantities = {};
  delete copy.swipeHistory;
  if (copy.preDeparture !== undefined) copy.preDeparture = resetPreDepartureChecklist(copy.preDeparture);
  return { ...created, trips: created.trips.map(trip => trip.id === id ? copy : trip) };
}
