import { getGroupItems, getGroups } from './logic.js';
import { importantItems } from './data.js';

const hasOwn = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
const isCount = value => Number.isInteger(value) && value >= 0 && value <= 999;
const isObject = value => value !== null && typeof value === 'object'
  && !Array.isArray(value) && [Object.prototype, null].includes(Object.getPrototypeOf(value));
const isId = id => typeof id === 'string' && Boolean(id.trim())
  && !['__proto__', 'constructor', 'prototype'].includes(id);

/** A trip's usageReview is an item-ID map. Missing keys mean not assessed, never zero. */
export function isUsageReview(value) {
  return isObject(value) && Object.entries(value).every(([id, entry]) =>
    isId(id) && isObject(entry) && Object.keys(entry).length === 2
    && hasOwn(entry, 'used') && hasOwn(entry, 'brought')
    && isCount(entry.used) && isCount(entry.brought) && entry.used <= entry.brought);
}

export function readUsageReview(value) {
  if (!isUsageReview(value)) throw new TypeError('Rejsens vurdering af brugte ting er ugyldig.');
  return Object.fromEntries(Object.entries(value).map(([id, entry]) => [id, { ...entry }]));
}

export function parseUsedAmount(value, brought) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!/^\d+$/.test(text) || !isCount(brought) || !isCount(Number(text)) || Number(text) > brought) {
    throw new RangeError(`Brugt antal skal være et heltal mellem 0 og ${brought}.`);
  }
  return Number(text);
}

export function parseBroughtAmount(value) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!/^\d+$/.test(text) || !isCount(Number(text))) {
    throw new RangeError('Medbragt antal skal være et heltal mellem 0 og 999.');
  }
  return Number(text);
}

export function recordItemUsage(usageReview, id, used, brought) {
  const review = readUsageReview(usageReview);
  if (!isId(id)) throw new TypeError('Ugyldigt pakkepunkt.');
  if (!isCount(used) || !isCount(brought) || used > brought) {
    throw new RangeError(`Brugt antal skal være et heltal mellem 0 og ${brought}.`);
  }
  return { ...review, [id]: { used, brought } };
}

export function resetItemUsage(usageReview, id) {
  const review = readUsageReview(usageReview);
  delete review[id];
  return review;
}

/**
 * Retain assessed items even if they were later deselected or deleted.
 */
export function getUsageCandidates({ list, items, selected, packedQuantities, usageReview = {} } = {}) {
  const review = readUsageReview(usageReview);
  const groups = list ? getGroups({ ...list, custom: list.custom || [] }) : [];
  const precautionary = new Set([
    ...importantItems,
    ...groups.filter(group => group.id === 'health').flatMap(getGroupItems).map(item => item.id),
    ...groups.flatMap(group => group.items.filter(item => item.id === 'Regntøj')
      .flatMap(item => [item, ...(item.children || [])])).map(item => item.id)
  ]);
  const available = items ?? groups.flatMap(getGroupItems);
  const byId = new Map(available.map(item => [item.id, item]));
  const ids = [...new Set([...(selected ?? list?.selected ?? available.map(item => item.id)), ...Object.keys(review)])];
  return ids.map(id => {
    if (!isId(id)) throw new TypeError('Ugyldigt pakkepunkt.');
    const item = byId.get(id) || { id, name: id };
    const packed = packedQuantities !== undefined
      ? (hasOwn(packedQuantities, id) ? packedQuantities[id] : 0)
      : hasOwn(list?.packedQuantities || {}, id) ? list.packedQuantities[id]
        : list?.checked?.includes(id) ? (list.quantities?.[id] ?? 1) : (item.brought ?? 0);
    if (!isCount(packed)) throw new RangeError('Pakket antal skal være et heltal mellem 0 og 999.');
    const selectedForTrip = (selected ?? list?.selected ?? available.map(value => value.id)).includes(id);
    const planned = list && byId.has(id) ? (list.quantities?.[id] ?? 1) : null;
    const entry = hasOwn(review, id) ? review[id] : undefined;
    return {
      ...item, id, name: item.name || id, packed, planned, selectedForTrip,
      precautionary: item.precautionary || precautionary.has(id),
      brought: selectedForTrip && planned !== null ? planned : entry ? entry.brought : packed,
      used: entry?.used, assessed: Boolean(entry)
    };
  });
}

export function getUsageSummary(candidates) {
  const assessed = candidates.filter(item => item.assessed);
  const valid = assessed.filter(item => item.used <= item.brought);
  const used = valid.reduce((total, item) => total + item.used, 0);
  const brought = valid.reduce((total, item) => total + item.brought, 0);
  return {
    total: candidates.length, assessed: assessed.length, unknown: candidates.length - assessed.length,
    usedItems: valid.filter(item => item.used > 0).length,
    unusedItems: valid.filter(item => item.brought > 0 && item.used === 0).length,
    notBrought: valid.filter(item => item.brought === 0).length,
    used, brought,
    reviewPercent: candidates.length ? Math.round(assessed.length / candidates.length * 100) : 0,
    usagePercent: brought ? Math.round(used / brought * 100) : 0
  };
}

export function getCurrentUsageReview(list, usageReview) {
  const candidates = getUsageCandidates({ list, usageReview });
  const invalid = candidates.find(item => item.assessed && item.used > item.brought);
  if (invalid) {
    throw new RangeError(`${invalid.name}: ret brugt antal under Efter rejsen, før rejsen kopieres.`);
  }
  return Object.fromEntries(candidates.filter(item => item.assessed)
    .map(item => [item.id, { used: item.used, brought: item.brought }]));
}

/** Advisory only: never changes the copied packing list or treats unknown as unused. */
export function getUsageSuggestions(usageReview, items = []) {
  const review = readUsageReview(usageReview);
  const byId = new Map(items.map(item => [item.id, item]));
  return Object.entries(review).filter(([, entry]) => entry.brought > entry.used).map(([id, entry]) => {
    const item = byId.get(id);
    const precautionary = item?.precautionary === true || item?.important === true;
    const kind = precautionary ? 'keep-precautionary' : entry.used === 0 ? 'review-unused' : 'consider-reducing';
    const name = item?.name || id;
    const message = precautionary
      ? `${name}: behold sikkerheds- og reserveudstyr, selvom det ikke blev brugt.`
      : entry.used === 0
        ? `${name}: ikke brugt. Overvej om det er relevant på den næste rejse; fjern det ikke automatisk.`
        : `${name}: ${entry.used} af ${entry.brought} brugt. Overvej færre til en lignende rejse, men tag højde for varighed, vask og en passende reserve.`;
    return { id, name, ...entry, surplus: entry.brought - entry.used, kind, message };
  });
}
