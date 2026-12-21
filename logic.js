import { categories } from './data.js';

export const STORAGE_KEY = 'pak-og-afsted-v1';

const renamedItems = new Map([
  ['Hårprodukter', 'Hårprodukter (hårvoks, saltvandsspray og hårlak)'],
  ['Hårprodukter (f.eks. hårvoks)', 'Hårprodukter (hårvoks, saltvandsspray og hårlak)']
]);

export function defaultState() {
  return { checked: [], shopping: [], custom: [] };
}

export function normalizeName(value) {
  return value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('da-DK');
}

export const allItems = categories.flatMap(category => category.items.map(name => ({ id: name, name })));

export function restoreState(value) {
  const defaults = defaultState();
  if (!value || typeof value !== 'object' || Array.isArray(value)) return defaults;
  const asAllowed = (input, allowed, fallback) => Array.isArray(input)
    ? [...new Set(input.filter(item => typeof item === 'string' && allowed.has(item)))]
    : fallback;
  const builtInNames = new Map(allItems.map(item => [normalizeName(item.name), item.id]));
  const names = new Set(builtInNames.keys());
  const aliases = new Map(renamedItems);
  const custom = [];
  if (Array.isArray(value.custom)) {
    for (const raw of value.custom) {
      if (typeof raw !== 'string') continue;
      const name = raw.trim().replace(/\s+/g, ' ').slice(0, 100);
      const key = normalizeName(name);
      if (builtInNames.has(key)) {
        aliases.set(`custom:${key}`, builtInNames.get(key));
      } else if (key && !names.has(key)) {
        names.add(key);
        custom.push(name);
      }
    }
  }
  const validIds = new Set([...allItems.map(item => item.id), ...custom.map(name => `custom:${normalizeName(name)}`)]);
  const savedItems = input => asAllowed(
    Array.isArray(input) ? input.map(id => aliases.get(id) || id) : input,
    validIds,
    []
  );
  return {
    checked: savedItems(value.checked),
    shopping: savedItems(value.shopping),
    custom
  };
}

export function getGroups(state) {
  return categories.map(category => {
    const items = category.id === 'custom'
      ? state.custom.map(name => ({ id: `custom:${normalizeName(name)}`, name }))
      : category.items.map(name => ({ id: name, name }));
    return { ...category, items };
  });
}

export function progress(state) {
  const items = getGroups(state).flatMap(group => group.items);
  const checked = new Set(state.checked);
  const completed = items.filter(item => checked.has(item.id)).length;
  return {
    completed,
    total: items.length,
    percent: items.length ? Math.round(completed / items.length * 100) : 0
  };
}
