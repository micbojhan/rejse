import { CLOTHES_STORAGE_KEY, createClothesPlan, isClothesPlan } from './clothesCalculator.js';
import { readBackup } from './backup.js';
import { defaultImportantItems } from './data.js';
import { defaultState, restoreState, setItemQuantity, setItemSelected, STORAGE_KEY } from './logic.js';
import { swipeHistoryId } from './swipe.js';
import { isPreDepartureChecklist } from './preDepartureChecklist.js';
import { readUsageReview } from './usageReview.js';

export const TRIPS_STORAGE_KEY = 'pak-og-afsted-trips-v1';

function readClothesPlan(value) {
  if (!isClothesPlan(value)) throw new Error('Rejsens indstillinger til tøjberegneren er ugyldige.');
  return value;
}

function readSwipeHistory(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)
    || ['all', 'personal'].some(mode => !Array.isArray(value[mode])
      || value[mode].some(entry => typeof entry === 'string' ? !entry
        : !entry || typeof entry !== 'object' || Array.isArray(entry)
          || typeof entry.id !== 'string' || !entry.id || !['skip', 'yes', 'super'].includes(entry.action)
          || Object.keys(entry).some(key => !['id', 'action'].includes(key)))
      || new Set(value[mode].map(swipeHistoryId)).size !== value[mode].length)) {
    throw new Error('Rejsens swipe-historik er ugyldig.');
  }
  return { all: value.all, personal: value.personal };
}

export function readTripStore(value) {
  if (!value || value.version !== 1 || !Array.isArray(value.trips) || !value.trips.length
    || typeof value.activeId !== 'string'
    || (value.personalTripInitialized !== undefined && value.personalTripInitialized !== true)) {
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
    if (trip.preDeparture !== undefined && !isPreDepartureChecklist(trip.preDeparture)) {
      throw new Error('Rejsens tjekliste før afrejse er ugyldig.');
    }
    return {
      id: trip.id, name: trip.name, ...backup,
      ...(trip.swipeHistory === undefined ? {} : { swipeHistory: readSwipeHistory(trip.swipeHistory) }),
      ...(trip.preDeparture === undefined ? {} : { preDeparture: trip.preDeparture }),
      ...(trip.usageReview === undefined ? {} : { usageReview: readUsageReview(trip.usageReview) }),
      ...(trip.previousUsageReview === undefined ? {} : { previousUsageReview: readUsageReview(trip.previousUsageReview) })
    };
  });
  if (!ids.has(value.activeId)) throw new Error('Den valgte rejse findes ikke.');
  return {
    version: 1, activeId: value.activeId, trips,
    ...(value.personalTripInitialized === true ? { personalTripInitialized: true } : {})
  };
}

function emptyClothesPlan() {
  return { ...createClothesPlan(), start: '', end: '', days: '' };
}

function initializePersonalTrip(store) {
  if (store.personalTripInitialized) return store;
  if (store.trips.some(trip => trip.name.trim().toLocaleLowerCase('da-DK') === 'michael egypten')) {
    return { ...store, personalTripInitialized: true };
  }
  const withTrip = createTrip(store, 'Michael Egypten');
  const packingList = restoreState({
    ...defaultState(),
    selected: [...defaultImportantItems, 'Visakort', 'Debetkort', 'Euro'],
    superImportant: [...defaultImportantItems, 'Euro', 'Debetkort', 'Visakort'],
    checked: [
      'Pas', 'Kørekort', 'Dansk kørekort', 'Rejseforsikring', 'Gult og blåt sygesikringskort',
      'Gult sygesikringskort', 'Blåt sygesikringskort', 'Betalingskort', 'Ekstra betalingskort',
      'Pung', 'Guidebog', 'Underbukser', 'Aftersun', 'Aftersun-lotion',
      'Solcreme', 'Solcreme faktor 20'
    ],
    shopping: ['Rutebeskrivelse og offlinekort', 'Solcreme til ansigtet'],
    custom: ['sfd']
  });
  const withPersonalData = updateActiveTrip(withTrip, { packingList, clothesCalculator: createClothesPlan() });
  return { ...withPersonalData, activeId: store.activeId, personalTripInitialized: true };
}

export function loadTripStore(storage) {
  const saved = storage.getItem(TRIPS_STORAGE_KEY);
  if (saved !== null) {
    const store = readTripStore(JSON.parse(saved));
    const initialized = initializePersonalTrip(store);
    if (initialized !== store) saveTripStore(storage, initialized, saved);
    return initialized;
  }
  const oldList = storage.getItem(STORAGE_KEY);
  const oldClothes = storage.getItem(CLOTHES_STORAGE_KEY);
  const parsedList = oldList === null ? null : JSON.parse(oldList);
  if (oldList !== null && (!parsedList || typeof parsedList !== 'object' || Array.isArray(parsedList))) {
    throw new Error('Den tidligere pakkeliste er ugyldig.');
  }
  const packingList = restoreState(parsedList);
  const clothesCalculator = oldClothes === null ? emptyClothesPlan() : readClothesPlan(JSON.parse(oldClothes));
  const store = initializePersonalTrip({
    version: 1, activeId: 'trip-1',
    trips: [{ id: 'trip-1', name: 'Min rejse', packingList, clothesCalculator }]
  });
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
  const clothesCalculator = emptyClothesPlan();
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
  if (value.version === 1) {
    return updateActiveTrip(currentStore, { ...readBackup(text), swipeHistory: { all: [], personal: [] } });
  }
  if (value.version !== 2 || !value.store) throw new Error('Filen er ikke en understøttet sikkerhedskopi af pakkelisten.');
  return readTripStore(value.store);
}

export function createTripsBackup(store) {
  const text = JSON.stringify({ format: 'pak-og-afsted', version: 2, store }, null, 2);
  readTripsBackup(text, store);
  return text;
}
