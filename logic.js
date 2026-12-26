import { additionalCategoryItems, additionalSubItems, categories, csvPreset, handwrittenPreset, subItems } from './data.js';
import { categorySections } from './categorySections.js';
import { isBag } from './bags.js';

export { isBag };

export const STORAGE_KEY = 'pak-og-afsted-v1';

const renamedItems = new Map([
  ['Hårprodukter', 'Hårprodukter (hårvoks, saltvandsspray og hårlak)'],
  ['Hårprodukter (f.eks. hårvoks)', 'Hårprodukter (hårvoks, saltvandsspray og hårlak)'],
  ['Sportsur', 'Løbeur / sportsur'],
  ['Oplader til sportsur', 'Oplader til løbeur / sportsur']
]);

export function defaultState() {
  return { selected: [], superImportant: [], checked: [], shopping: [], custom: [], quantities: {}, packedQuantities: {}, bags: {} };
}

const isQuantity = value => Number.isInteger(value) && value >= 1 && value <= 999;
const isPackedQuantity = value => Number.isInteger(value) && value >= 0 && value <= 999;

function isKnownItem(state, id) {
  return typeof id === 'string' && (allItems.some(item => item.id === id)
    || (state.custom || []).some(name => id === `custom:${normalizeName(name)}`));
}

// Quantity 1 and no bag are implicit; setters reject invalid inputs explicitly.
export function setItemQuantity(state, id, quantity) {
  if (!isKnownItem(state, id)) throw new TypeError('Ukendt pakkepunkt.');
  if (!isQuantity(quantity)) throw new RangeError('Antal skal være et heltal mellem 1 og 999.');
  const quantities = { ...state.quantities };
  const previousTotal = state.quantities?.[id] || 1;
  if (quantity === 1) delete quantities[id];
  else quantities[id] = quantity;
  const packedQuantities = { ...(state.packedQuantities || {}) };
  const previousPacked = Object.prototype.hasOwnProperty.call(packedQuantities, id)
    ? packedQuantities[id]
    : state.checked?.includes(id) ? previousTotal : 0;
  const packed = Math.min(previousPacked || 0, quantity);
  if (packed === quantity) delete packedQuantities[id];
  else if (packed) packedQuantities[id] = packed;
  else delete packedQuantities[id];
  const checked = packed === quantity
    ? [...new Set([...(state.checked || []), id])]
    : (state.checked || []).filter(value => value !== id);
  return { ...state, quantities, packedQuantities, checked };
}

export function setItemPackedQuantity(state, id, packedQuantity) {
  if (!isKnownItem(state, id)) throw new TypeError('Ukendt pakkepunkt.');
  if (!isPackedQuantity(packedQuantity)) throw new RangeError('Pakket antal skal være et heltal mellem 0 og 999.');
  const total = state.quantities?.[id] || 1;
  const packed = Math.min(packedQuantity, total);
  const packedQuantities = { ...(state.packedQuantities || {}) };
  if (packed === total) delete packedQuantities[id];
  else if (packed) packedQuantities[id] = packed;
  else delete packedQuantities[id];
  const checked = packed === total
    ? [...new Set([...(state.checked || []), id])]
    : (state.checked || []).filter(value => value !== id);
  return { ...state, packedQuantities, checked };
}

export function synchronizeCheckedQuantity(state, id, checked) {
  if (typeof checked !== 'boolean') throw new TypeError('Pakkemarkeringen skal være sand eller falsk.');
  return setItemPackedQuantity(state, id, checked ? (state.quantities?.[id] || 1) : 0);
}

export function setItemBag(state, id, bag) {
  const clear = bag === null || bag === undefined || bag === '';
  if (!isKnownItem(state, id)) throw new TypeError('Ukendt pakkepunkt.');
  if (!clear && !isBag(bag)) throw new TypeError('Ugyldig taske.');
  const bags = { ...state.bags };
  if (clear) delete bags[id];
  else bags[id] = bag;
  return { ...state, bags };
}

export function setItemSelected(state, id, selected) {
  return {
    ...state,
    selected: selected ? [...new Set([...state.selected, id])] : state.selected.filter(value => value !== id),
    superImportant: selected ? state.superImportant : state.superImportant.filter(value => value !== id)
  };
}

export function setItemSuperImportant(state, id, important) {
  return {
    ...state,
    selected: important ? [...new Set([...state.selected, id])] : state.selected,
    superImportant: important
      ? [...new Set([...state.superImportant, id])]
      : state.superImportant.filter(value => value !== id)
  };
}

export function normalizeName(value) {
  return value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('da-DK');
}

function makeItem(name) {
  return {
    id: name,
    name,
    children: [...(subItems[name] || []), ...(additionalSubItems[name] || [])].map(child => ({ id: child, name: child }))
  };
}

export function getGroupItems(group) {
  const items = group.items.flatMap(item => [item, ...(item.children || [])]);
  return [...new Map(items.map(item => [item.id, item])).values()];
}

export function getGroupSections(group, visibleItems = group.items) {
  const definitions = categorySections[group.id];
  if (!definitions) return [{ title: '', items: visibleItems }];

  const items = new Map(visibleItems.map(item => [item.id, item]));
  const sections = definitions.map(section => ({
    title: section.title,
    items: section.items.filter(id => items.has(id)).map(id => items.get(id))
  })).filter(section => section.items.length);
  const assigned = new Set(definitions.flatMap(section => section.items));
  const remaining = visibleItems.filter(item => !assigned.has(item.id));
  if (remaining.length) sections.push({ title: 'Øvrige', items: remaining });
  return sections;
}

function normalizeSearch(value) {
  return value.toLocaleLowerCase('da-DK').replace(/æ/g, 'ae').replace(/ø/g, 'o')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function searchGroups(groups, query) {
  const terms = normalizeSearch(query).trim().split(/\s+/).filter(Boolean);
  if (!terms.length) return groups;
  const matches = text => terms.every(term => normalizeSearch(text).includes(term));
  return groups.map(group => {
    const matchingSectionItems = new Set(getGroupSections(group)
      .filter(section => matches(section.title))
      .flatMap(section => section.items.map(item => item.id)));
    const categoryMatches = matches(group.title);
    const items = group.items.flatMap(item => {
      const parentMatches = categoryMatches || matchingSectionItems.has(item.id) || matches(item.name);
      const children = parentMatches ? item.children : item.children?.filter(child => matches(child.name));
      if (!parentMatches && !children?.length) return [];
      return [{ ...item, children, searchContext: !parentMatches }];
    });
    return { ...group, items };
  });
}

export function deduplicateGroups(groups) {
  const primary = new Map();
  groups.forEach((group, groupIndex) => {
    group.items.forEach((item, itemIndex) => {
      if (!item.searchContext && (!primary.has(item.id) || primary.get(item.id).childIndex !== -1)) {
        primary.set(item.id, { groupIndex, itemIndex, childIndex: -1 });
      }
      (item.children || []).forEach((child, childIndex) => {
        if (!primary.has(child.id)) primary.set(child.id, { groupIndex, itemIndex, childIndex });
      });
    });
  });
  const isPrimary = (id, groupIndex, itemIndex, childIndex) => {
    const position = primary.get(id);
    return position && position.groupIndex === groupIndex && position.itemIndex === itemIndex && position.childIndex === childIndex;
  };
  return groups.map((group, groupIndex) => ({
    ...group,
    items: group.items.flatMap((item, itemIndex) => {
      const children = (item.children || []).filter((child, childIndex) => isPrimary(child.id, groupIndex, itemIndex, childIndex));
      const keepItem = !item.searchContext && isPrimary(item.id, groupIndex, itemIndex, -1);
      if (!keepItem && !children.length) return [];
      return [{ ...item, children, searchContext: !keepItem }];
    })
  }));
}

const itemPlacements = categories.flatMap(category => getGroupItems({
  items: category.items.map(makeItem)
}));
export const allItems = [...new Map(itemPlacements.map(item => [item.id, item])).values()];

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
  const savedMap = (input, isValid, isDefault = () => false) => {
    if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
    const entries = Object.entries(input).filter(([id, entry]) =>
      validIds.has(aliases.get(id) || id) && isValid(entry));
    // An explicit canonical ID takes precedence over its migrated aliases.
    const migrated = new Map(entries.filter(([id]) => aliases.has(id))
      .map(([id, entry]) => [aliases.get(id), entry]));
    for (const [id, entry] of entries.filter(([id]) => !aliases.has(id))) migrated.set(id, entry);
    return Object.fromEntries([...migrated].filter(([, entry]) => !isDefault(entry)));
  };
  const quantities = savedMap(value.quantities, isQuantity, quantity => quantity === 1);
  const packedOverrides = savedMap(value.packedQuantities, isPackedQuantity);
  const packedQuantities = {};
  const synchronizedChecked = new Set(checked);
  for (const id of new Set([...checked, ...Object.keys(packedOverrides)])) {
    const packed = Math.min(
      Object.prototype.hasOwnProperty.call(packedOverrides, id)
        ? packedOverrides[id]
        : (quantities[id] || 1),
      quantities[id] || 1
    );
    if (packed === (quantities[id] || 1)) {
      synchronizedChecked.add(id);
    } else {
      synchronizedChecked.delete(id);
      if (packed) packedQuantities[id] = packed;
    }
  }
  const checkedItems = [...synchronizedChecked];
  const selected = Array.isArray(value.selected)
    ? savedItems(value.selected)
    : [...new Set([...checkedItems, ...shopping, ...previousCustomIds])];
  const selectedIds = new Set(selected);
  const superImportant = savedItems(value.superImportant).filter(id => selectedIds.has(id));
  return {
    selected,
    superImportant,
    checked: checkedItems,
    shopping,
    custom,
    quantities,
    packedQuantities,
    bags: savedMap(value.bags, isBag)
  };
}

export function restoreWithHandwrittenPreset(value) {
  const state = restoreState(value);
  if (value?.handwrittenPresetApplied === true) return state;
  return { ...state, selected: [...new Set([...state.selected, ...handwrittenPreset])] };
}

export function restoreWithSuperImportantMigration(value) {
  const state = restoreWithHandwrittenPreset(value);
  if (value?.superImportantMigrationApplied === true) return state;
  return { ...state, superImportant: [...state.selected] };
}

export function restoreWithCsvPreset(value) {
  if (value === null) {
    return defaultState();
  }
  const state = restoreWithSuperImportantMigration(value);
  if (value?.csvPresetApplied === true) return state;
  const csvIds = new Set(csvPreset);
  return {
    ...state,
    selected: [...new Set([...state.selected, ...handwrittenPreset, ...csvPreset])],
    superImportant: [...new Set([...state.superImportant.filter(id => !csvIds.has(id)), ...handwrittenPreset])]
  };
}

export function restoreWithPhotoPreset(value) {
  if (value === null) {
    return defaultState();
  }
  const state = restoreWithCsvPreset(value);
  if (value?.photoOnlyPresetApplied === true) return state;
  return { ...state, selected: [...handwrittenPreset], superImportant: [...handwrittenPreset] };
}

export function serializeState(state) {
  return JSON.stringify({ ...state, handwrittenPresetApplied: true, superImportantMigrationApplied: true, csvPresetApplied: true, photoOnlyPresetApplied: true });
}

export function getGroups(state) {
  return categories.map(category => {
    const items = category.id === 'custom'
      ? state.custom.map(name => ({ id: `custom:${normalizeName(name)}`, name }))
      : [...(additionalCategoryItems[category.id] || []), ...category.items].map(makeItem);
    return { ...category, items };
  });
}

export function progress(state) {
  const selected = new Set(state.selected);
  const ids = new Set(getGroups(state).flatMap(getGroupItems).filter(item => selected.has(item.id)).map(item => item.id));
  const checked = new Set(state.checked);
  const completed = [...ids].filter(id => checked.has(id)).length;
  return {
    completed,
    total: ids.size,
    percent: ids.size ? Math.round(completed / ids.size * 100) : 0
  };
}

export function getShoppingItems(state) {
  const selected = new Set(state.selected);
  const shopping = new Set(state.shopping);
  const items = new Map();
  for (const group of getGroups(state)) {
    for (const item of getGroupItems(group)) {
      if (selected.has(item.id) && shopping.has(item.id) && !items.has(item.id)) {
        items.set(item.id, { ...item, category: group.title });
      }
    }
  }
  return [...items.values()];
}
