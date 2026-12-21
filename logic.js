import { categories, subItems } from './data.js';

export const STORAGE_KEY = 'pak-og-afsted-v1';

const renamedItems = new Map([
  ['Hårprodukter', 'Hårprodukter (hårvoks, saltvandsspray og hårlak)'],
  ['Hårprodukter (f.eks. hårvoks)', 'Hårprodukter (hårvoks, saltvandsspray og hårlak)']
]);

export function defaultState() {
  return { selected: [], checked: [], shopping: [], custom: [] };
}

export function normalizeName(value) {
  return value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('da-DK');
}

function makeItem(name) {
  return {
    id: name,
    name,
    children: (subItems[name] || []).map(child => ({ id: child, name: child }))
  };
}

export function getGroupItems(group) {
  return group.items.flatMap(item => [item, ...(item.children || [])]);
}

export const allItems = categories.flatMap(category => getGroupItems({
  items: category.items.map(makeItem)
}));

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
  const previousCustomIds = [];
  if (Array.isArray(value.custom)) {
    for (const raw of value.custom) {
      if (typeof raw !== 'string') continue;
      const name = raw.trim().replace(/\s+/g, ' ').slice(0, 100);
      const key = normalizeName(name);
      if (builtInNames.has(key)) {
        aliases.set(`custom:${key}`, builtInNames.get(key));
        previousCustomIds.push(builtInNames.get(key));
      } else if (key && !names.has(key)) {
        names.add(key);
        custom.push(name);
        previousCustomIds.push(`custom:${key}`);
      }
    }
  }
  const validIds = new Set([...allItems.map(item => item.id), ...custom.map(name => `custom:${normalizeName(name)}`)]);
  const savedItems = input => asAllowed(
    Array.isArray(input) ? input.map(id => aliases.get(id) || id) : input,
    validIds,
    []
  );
  const checked = savedItems(value.checked);
  const shopping = savedItems(value.shopping);
  const selected = Array.isArray(value.selected)
    ? savedItems(value.selected)
    : [...new Set([...checked, ...shopping, ...previousCustomIds])];
  return {
    selected,
    checked,
    shopping,
    custom
  };
}

export function getGroups(state) {
  return categories.map(category => {
    const items = category.id === 'custom'
      ? state.custom.map(name => ({ id: `custom:${normalizeName(name)}`, name }))
      : category.items.map(makeItem);
    return { ...category, items };
  });
}

export function progress(state) {
  const selected = new Set(state.selected);
  const items = getGroups(state).flatMap(getGroupItems).filter(item => selected.has(item.id));
  const checked = new Set(state.checked);
  const completed = items.filter(item => checked.has(item.id)).length;
  return {
    completed,
    total: items.length,
    percent: items.length ? Math.round(completed / items.length * 100) : 0
  };
}
