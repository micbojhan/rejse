import { categories, plans, travelers } from './data.js';

export const STORAGE_KEY = 'pak-og-afsted-v1';

export function defaultState() {
  return { destination: '', duration: 'week', travelers: ['adult'], plans: [], checked: [], custom: [] };
}

export function normalizeName(value) {
  return value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('da-DK');
}

export function parseItem(entry) {
  const [name, tagString = ''] = entry.split('|');
  return { id: name, name, tags: tagString ? tagString.split(',') : [] };
}

export const allItems = categories.flatMap(category => category.items.map(parseItem));

const overnightItems = new Set([
  'Nattøj', 'Tandbørste', 'Tandpasta', 'Shampoo', 'Balsam', 'Sæbe',
  'Sengetøj', 'Sovepose', 'Liggeunderlag', 'Telt', 'Lagenpose',
  'Babydyne og sengetøj', 'Rejseseng', 'Babyalarm'
]);

export function isRecommended(item, state) {
  if (state.duration === 'day' && overnightItems.has(item.name)) return false;
  return item.tags.length === 0 || item.tags.some(tag => state.travelers.includes(tag) || state.plans.includes(tag) || state.duration === tag);
}

export function restoreState(value) {
  const defaults = defaultState();
  if (!value || typeof value !== 'object' || Array.isArray(value)) return defaults;
  const allowedTravelers = new Set(travelers.map(([id]) => id));
  const allowedPlans = new Set(plans.map(([id]) => id));
  const asAllowed = (input, allowed, fallback) => Array.isArray(input)
    ? [...new Set(input.filter(item => typeof item === 'string' && allowed.has(item)))]
    : fallback;
  const names = new Set(allItems.map(item => normalizeName(item.name)));
  const custom = [];
  if (Array.isArray(value.custom)) {
    for (const raw of value.custom) {
      if (typeof raw !== 'string') continue;
      const name = raw.trim().replace(/\s+/g, ' ').slice(0, 100);
      const key = normalizeName(name);
      if (key && !names.has(key)) {
        names.add(key);
        custom.push(name);
      }
    }
  }
  const validIds = new Set([...allItems.map(item => item.id), ...custom.map(name => `custom:${normalizeName(name)}`)]);
  return {
    destination: typeof value.destination === 'string' ? value.destination.slice(0, 100) : '',
    duration: ['day', 'short', 'week', 'long'].includes(value.duration) ? value.duration : defaults.duration,
    travelers: asAllowed(value.travelers, allowedTravelers, defaults.travelers),
    plans: asAllowed(value.plans, allowedPlans, defaults.plans),
    checked: asAllowed(value.checked, validIds, []),
    custom
  };
}

export function getGroups(state) {
  return categories.map(category => {
    const items = category.id === 'custom'
      ? state.custom.map(name => ({ id: `custom:${normalizeName(name)}`, name, tags: [] }))
      : category.items.map(parseItem);
    return {
      ...category,
      recommended: items.filter(item => isRecommended(item, state)),
      other: items.filter(item => !isRecommended(item, state))
    };
  });
}

export function progress(state) {
  const recommended = getGroups(state).flatMap(group => group.recommended);
  const checked = new Set(state.checked);
  const completed = recommended.filter(item => checked.has(item.id)).length;
  return {
    completed,
    total: recommended.length,
    percent: recommended.length ? Math.round(completed / recommended.length * 100) : 0,
    allChecked: checked.size
  };
}
