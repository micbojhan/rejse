import { CLOTHES_STORAGE_KEY, createClothesPlan, isClothesPlan } from './clothesCalculator.js';
import { STORAGE_KEY, restoreState, serializeState } from './logic.js';

const packingFields = ['selected', 'superImportant', 'checked', 'shopping', 'custom'];

export function backupFilename(date) {
  const pad = value => String(value).padStart(2, '0');
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const time = `${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`;
  return `pak-og-afsted-sikkerhedskopi-${day}-${time}.json`;
}

export function readBackup(text) {
  let backup;
  try {
    backup = JSON.parse(text);
  } catch {
    throw new Error('Filen indeholder ikke gyldig JSON.');
  }
  if (!backup || backup.format !== 'pak-og-afsted' || backup.version !== 1
    || !backup.packingList || !isClothesPlan(backup.clothesCalculator)) {
    throw new Error('Filen er ikke en understøttet sikkerhedskopi af pakkelisten.');
  }
  const list = backup.packingList;
  if (packingFields.some(field => !Array.isArray(list[field]) || list[field].some(value => typeof value !== 'string'))) {
    throw new Error('Pakkelistens data i filen er ugyldige.');
  }
  const restored = restoreState(list);
  if (packingFields.some(field => JSON.stringify(list[field]) !== JSON.stringify(restored[field]))) {
    throw new Error('Filen indeholder ugyldige eller ukendte pakkepunkter og kan ikke importeres uden tab af data.');
  }
  return { packingList: restored, clothesCalculator: backup.clothesCalculator };
}

export function createBackup(list, storage) {
  const saved = storage.getItem(CLOTHES_STORAGE_KEY);
  let clothesCalculator;
  try {
    clothesCalculator = saved === null ? createClothesPlan() : JSON.parse(saved);
  } catch {
    throw new Error('Tøjberegnerens gemte data kan ikke læses og blev ikke eksporteret.');
  }
  if (!isClothesPlan(clothesCalculator)) {
    throw new Error('Tøjberegnerens gemte data er ugyldige og blev ikke eksporteret.');
  }
  const text = JSON.stringify({ format: 'pak-og-afsted', version: 1, packingList: list, clothesCalculator }, null, 2);
  readBackup(text);
  return text;
}

export function saveBackup(backup, storage) {
  const previousClothes = storage.getItem(CLOTHES_STORAGE_KEY);
  storage.setItem(CLOTHES_STORAGE_KEY, JSON.stringify(backup.clothesCalculator));
  try {
    storage.setItem(STORAGE_KEY, serializeState(backup.packingList));
  } catch (error) {
    try {
      if (previousClothes === null) storage.removeItem(CLOTHES_STORAGE_KEY);
      else storage.setItem(CLOTHES_STORAGE_KEY, previousClothes);
    } catch (restoreError) {
      console.error('Kunne ikke gendanne tøjberegnerens data efter fejlet import:', restoreError);
      throw new Error('Importen mislykkedes, og tøjberegnerens tidligere data kunne ikke gendannes.');
    }
    console.error('Kunne ikke gemme den importerede pakkeliste:', error);
    throw new Error('Importen kunne ikke gemmes. De tidligere data er bevaret.');
  }
}
