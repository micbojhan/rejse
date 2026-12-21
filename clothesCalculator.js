export const MAX_TRIP_DAYS = 366;
export const CLOTHES_STORAGE_KEY = 'pak-og-afsted-clothes-v1';

export const clothingTypes = [
  { id: 'underwear', label: 'Underbukser', defaultInterval: '1' },
  { id: 'socks', label: 'Par sokker', defaultInterval: '1' },
  { id: 'shirts', label: 'T-shirts', defaultInterval: '2' },
  { id: 'trousers', label: 'Bukser', defaultInterval: '3' }
];

export function isClothesPlan(plan) {
  return !!plan && typeof plan === 'object' && !Array.isArray(plan)
    && typeof plan.start === 'string' && typeof plan.end === 'string' && typeof plan.days === 'string'
    && typeof plan.noSocks === 'boolean' && !!plan.intervals && !!plan.extras
    && clothingTypes.every(type => typeof plan.intervals[type.id] === 'string' && typeof plan.extras[type.id] === 'string');
}

export function parseDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number(value.slice(0, 4)) < 1000) return null;
  const date = new Date(`${value}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) return null;
  return date;
}

export function addDays(value, days) {
  const date = parseDate(value);
  if (!date || !Number.isInteger(days)) return '';
  date.setUTCDate(date.getUTCDate() + days);
  const result = date.toISOString().slice(0, 10);
  return parseDate(result) ? result : '';
}

export function daysBetween(start, end) {
  const first = parseDate(start);
  const last = parseDate(end);
  return first && last ? (last.getTime() - first.getTime()) / 86400000 + 1 : null;
}

export function createClothesPlan() {
  const now = new Date();
  const start = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  return {
    start,
    end: addDays(start, 6),
    days: '7',
    noSocks: false,
    intervals: Object.fromEntries(clothingTypes.map(type => [type.id, type.defaultInterval])),
    extras: Object.fromEntries(clothingTypes.map(type => [type.id, '0']))
  };
}

export function calculateClothes(plan) {
  const first = parseDate(plan.start);
  if (!first) return { error: 'Vælg en gyldig første rejsedag.' };
  const last = parseDate(plan.end);
  if (last && last < first) return { error: 'Sidste rejsedag kan ikke ligge før den første.' };
  const days = Number(plan.days);
  if (!plan.days || !Number.isInteger(days) || days < 1 || days > MAX_TRIP_DAYS) {
    return { error: `Angiv et antal dage mellem 1 og ${MAX_TRIP_DAYS}.` };
  }
  if (!last || daysBetween(plan.start, plan.end) !== days) {
    return { error: 'Vælg en gyldig sidste rejsedag inden for kalenderens datointerval.' };
  }
  const totals = {};
  for (const type of clothingTypes) {
    if (type.id === 'socks' && plan.noSocks) {
      totals[type.id] = { base: 0, extra: 0 };
      continue;
    }
    const interval = Number(plan.intervals[type.id]);
    const extra = Number(plan.extras[type.id]);
    if (!plan.intervals[type.id] || !Number.isInteger(interval) || interval < 1 || interval > MAX_TRIP_DAYS) {
      return { error: `Angiv et skifteinterval mellem 1 og ${MAX_TRIP_DAYS} for ${type.label.toLowerCase()}.` };
    }
    if (plan.extras[type.id] === '' || !Number.isInteger(extra) || extra < 0 || extra > MAX_TRIP_DAYS) {
      return { error: `Angiv et ekstra antal mellem 0 og ${MAX_TRIP_DAYS} for ${type.label.toLowerCase()}.` };
    }
    totals[type.id] = { base: Math.ceil(days / interval), extra };
  }
  const calendar = Array.from({ length: days }, (_, index) => ({
    date: addDays(plan.start, index),
    day: index + 1,
    items: clothingTypes
      .filter(type => !(type.id === 'socks' && plan.noSocks))
      .map(type => ({ id: type.id, label: type.label, number: Math.floor(index / Number(plan.intervals[type.id])) + 1 }))
  }));
  return { totals, calendar };
}
