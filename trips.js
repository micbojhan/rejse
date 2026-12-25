import { CLOTHES_STORAGE_KEY, createClothesPlan, isClothesPlan } from './clothesCalculator.js';
import { readBackup } from './backup.js';
import { defaultState, restoreWithPhotoPreset, setItemQuantity, setItemSelected, STORAGE_KEY } from './logic.js';

export const TRIPS_STORAGE_KEY = 'pak-og-afsted-trips-v1';

function readClothesPlan(value) {
  if (!isClothesPlan(value)) throw new Error('Rejsens indstillinger til tøjberegneren er ugyldige.');
  return value;
}

export function readTripStore(value) {
  if (!value || value.version !== 1 || !Array.isArray(value.trips) || !value.trips.length
    || typeof value.activeId !== 'string') {
    throw new Error('De gemte rejser er ugyldige.');
  }
  const ids = new Set();
  const trips = value.trips.map(trip => {
    if (!trip || typeof trip.id !== 'string' || !trip.id || ids.has(trip.id)
      || typeof trip.name !== 'string' || !trip.name.trim()
      || !trip.packingList || typeof trip.packingList !== 'object' || Array.isArray(trip.packingList)) {
      throw new Error('En gemt rejse er ugyldig.');
    }
    ids.add(trip.id);
    const backup = readBackup(JSON.stringify({
      format: 'pak-og-afsted', version: 1,
      packingList: trip.packingList, clothesCalculator: trip.clothesCalculator
    }));
    return { id: trip.id, name: trip.name, ...backup };
  });
  if (!ids.has(value.activeId)) throw new Error('Den valgte rejse findes ikke.');
  return { version: 1, activeId: value.activeId, trips };
}

export function loadTripStore(storage) {
  const saved = storage.getItem(TRIPS_STORAGE_KEY);
  if (saved !== null) return readTripStore(JSON.parse(saved));
  const oldList = storage.getItem(STORAGE_KEY);
  const oldClothes = storage.getItem(CLOTHES_STORAGE_KEY);
  const parsedList = oldList === null ? null : JSON.parse(oldList);
  if (oldList !== null && (!parsedList || typeof parsedList !== 'object' || Array.isArray(parsedList))) {
    throw new Error('Den tidligere pakkeliste er ugyldig.');
  }
  const packingList = restoreWithPhotoPreset(parsedList);
  const clothesCalculator = oldClothes === null ? createClothesPlan() : readClothesPlan(JSON.parse(oldClothes));
  const store = {
    version: 1, activeId: 'trip-1',
    trips: [{ id: 'trip-1', name: 'Min rejse', packingList, clothesCalculator }]
  };
  saveTripStore(storage, store, null);
  return store;
}

export function saveTripStore(storage, store, expected) {
  if (expected !== undefined && storage.getItem(TRIPS_STORAGE_KEY) !== expected) {
    throw new Error('Rejserne er ændret i en anden fane. Genindlæs siden, før du prøver igen.');
  }
  storage.setItem(TRIPS_STORAGE_KEY, JSON.stringify(store));
}

export function createTrip(store, name) {
  const cleanName = name.trim().replace(/\s+/g, ' ');
  if (!cleanName || cleanName.length > 100) throw new Error('Rejsen skal have et navn på højst 100 tegn.');
  const ids = new Set(store.trips.map(trip => trip.id));
  let number = 1;
  while (ids.has(`trip-${number}`)) number += 1;
  const id = `trip-${number}`;
  const clothesCalculator = { ...createClothesPlan(), start: '', end: '', days: '' };
  return {
    ...store, activeId: id,
    trips: [...store.trips, { id, name: cleanName, packingList: defaultState(), clothesCalculator }]
  };
}

export function updateActiveTrip(store, changes) {
  return {
    ...store,
    trips: store.trips.map(trip => trip.id === store.activeId ? { ...trip, ...changes } : trip)
  };
}

export function applyClothesTotalsToList(list, totals) {
  const items = { underwear: 'Underbukser', socks: 'Strømper', shirts: 'T-shirts', trousers: 'Bukser' };
  let updated = list;
  for (const [type, id] of Object.entries(items)) {
    const total = totals[type];
    if (!total || !Number.isInteger(total.base) || !Number.isInteger(total.extra)
      || total.base < 0 || total.extra < 0 || total.base + total.extra > 999) {
      throw new Error('Tøjberegnerens antal er ugyldige.');
    }
    const amount = total.base + total.extra;
    if (amount === 0) continue;
    updated = setItemQuantity(updated, id, amount);
    updated = setItemSelected(updated, id, true);
  }
  return updated;
}

export function readTripsBackup(text, currentStore) {
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error('Filen indeholder ikke gyldig JSON.');
  }
  if (value?.format !== 'pak-og-afsted') throw new Error('Filen er ikke en understøttet sikkerhedskopi af pakkelisten.');
  if (value.version === 1) return updateActiveTrip(currentStore, readBackup(text));
  if (value.version !== 2 || !value.store) throw new Error('Filen er ikke en understøttet sikkerhedskopi af pakkelisten.');
  return readTripStore(value.store);
}

export function createTripsBackup(store) {
  const text = JSON.stringify({ format: 'pak-og-afsted', version: 2, store }, null, 2);
  readTripsBackup(text, store);
  return text;
}
