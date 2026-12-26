import { CLOTHES_STORAGE_KEY, createClothesPlan, isClothesPlan } from './clothesCalculator.js';
import { allItems, isBag, normalizeName, STORAGE_KEY, restoreState, serializeState } from './logic.js';

const packingFields = ['selected', 'superImportant', 'checked', 'shopping', 'custom'];

function matchesBackupList(list, restored) {
  const builtInNames = new Map(allItems.map(item => [normalizeName(item.name), item.id]));
  const aliases = new Map();
  const customNames = new Set();
  for (const name of list.custom) {
    const key = normalizeName(name);
    if (!key || name !== name.trim().replace(/\s+/g, ' ').slice(0, 100) || customNames.has(key)) return false;
    customNames.add(key);
    if (builtInNames.has(key)) aliases.set(`custom:${key}`, builtInNames.get(key));
  }
  for (const field of packingFields.filter(field => field !== 'custom')) {
    if (new Set(list[field]).size !== list[field].length) return false;
    const ids = [...new Set(list[field].map(id => aliases.get(id) || id))];
    if (JSON.stringify(ids) !== JSON.stringify(restored[field])) return false;
  }
  const custom = list.custom.filter(name => !aliases.has(`custom:${normalizeName(name)}`));
  if (JSON.stringify(custom) !== JSON.stringify(restored.custom)) return false;
  for (const field of ['quantities', 'packedQuantities', 'bags']) {
    const values = list[field];
    if (values === undefined) continue;
    if (!values || typeof values !== 'object' || Array.isArray(values)) return false;
    const seen = new Set();
    for (const [id, value] of Object.entries(values)) {
      if (field === 'quantities' && (!Number.isInteger(value) || value < 1 || value > 999)) return false;
      if (field === 'packedQuantities' && (!Number.isInteger(value) || value < 0 || value > 999)) return false;
      if (field === 'bags' && !isBag(value)) return false;
      const probe = field === 'packedQuantities'
        ? restoreState({ ...list, checked: [], quantities: { [id]: 2 }, packedQuantities: {}, bags: {}, bagAllocations: undefined })
        : restoreState({
          ...list, quantities: {}, packedQuantities: {}, bags: {}, bagAllocations: undefined,
          [field]: { [id]: field === 'quantities' ? 2 : value }
        });
      const canonical = Object.keys(probe[field === 'packedQuantities' ? 'quantities' : field])[0];
      if (!canonical || seen.has(canonical)) return false;
      seen.add(canonical);
      if (field === 'packedQuantities' && value > (restored.quantities[canonical] || 1)) return false;
    }
  }
  return true;
}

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
  let restored;
  try {
    restored = restoreState(list);
  } catch {
    throw new Error('Filen indeholder ugyldige eller ukendte pakkepunkter og kan ikke importeres uden tab af data.');
  }
  if (!matchesBackupList(list, restored)) {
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
