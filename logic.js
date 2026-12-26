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

// Integration: bagAllocations[id][bag] is { quantity, packed }; missing entries
// mean unassigned capacity. Legacy bags[id] represents the whole item, even
// for the historical both-suitcases label. Read through this getter.
// Use the setters below instead of editing checked/packedQuantities directly.
// For swipe undo, save this getter's result and restoreItemPackedAllocations.
// For copy/reset use clearAllPackedQuantities; removing a custom item must also
// remove its bagAllocations entry. Catch RangeError from allocation/total edits.
// setItemBag consolidates everything into one bag (or unassigns it). Legacy
// total decreases clamp packed counts; explicit allocations reject reductions
// that would remove planned or packed pieces, including the unassigned packed remainder.
export function getItemBagAllocations(state, id) {
  if (!isKnownItem(state, id)) throw new TypeError('Ukendt pakkepunkt.');
  const total = state.quantities?.[id] || 1;
  const packed = state.packedQuantities?.[id] ?? (state.checked?.includes(id) ? total : 0);
  const explicit = state.bagAllocations?.[id];
  const allocations = explicit
    ? Object.fromEntries(Object.entries(explicit).map(([bag, value]) => [bag, { ...value }]))
    : state.bags?.[id] ? { [state.bags[id]]: { quantity: total, packed } } : {};
  const assigned = Object.values(allocations).reduce((sum, value) => sum + value.quantity, 0);
  const assignedPacked = Object.values(allocations).reduce((sum, value) => sum + value.packed, 0);
  return { allocations, unassigned: { quantity: total - assigned, packed: packed - assignedPacked } };
}

function withItemPacked(state, id, packed) {
  const total = state.quantities?.[id] || 1;
  const packedQuantities = { ...(state.packedQuantities || {}) };
  if (packed && packed !== total) packedQuantities[id] = packed;
  else delete packedQuantities[id];
  const checked = packed === total
    ? [...new Set([...(state.checked || []), id])]
    : (state.checked || []).filter(value => value !== id);
  return { ...state, packedQuantities, checked };
}

function withAllocations(state, id, allocations) {
  const bagAllocations = { ...(state.bagAllocations || {}), [id]: allocations };
  const bags = { ...(state.bags || {}) };
  const entries = Object.entries(allocations);
  if (entries.length === 1 && entries[0][1].quantity === (state.quantities?.[id] || 1)) bags[id] = entries[0][0];
  else delete bags[id];
  return { ...state, bags, bagAllocations };
}

// Setting a bag's planned count to zero removes that allocation. Packed pieces
// must first be explicitly unpacked; unassigned planned/packed counts are implicit.
export function setItemBagQuantity(state, id, bag, quantity) {
  if (!isKnownItem(state, id)) throw new TypeError('Ukendt pakkepunkt.');
  if (!isBag(bag)) throw new TypeError('Ugyldig taske.');
  if (!isPackedQuantity(quantity)) throw new RangeError('Antal skal være et heltal mellem 0 og 999.');
  const { allocations } = getItemBagAllocations(state, id);
  const previous = allocations[bag] || { quantity: 0, packed: 0 };
  if (quantity < previous.packed) throw new RangeError('Pak først genstandene ud af tasken.');
  const assigned = Object.entries(allocations).reduce((sum, [key, value]) => sum + (key === bag ? 0 : value.quantity), 0);
  if (assigned + quantity > (state.quantities?.[id] || 1)) throw new RangeError('Antallet overstiger det samlede antal.');
  if (quantity) allocations[bag] = { quantity, packed: previous.packed };
  else delete allocations[bag];
  const packed = state.packedQuantities?.[id] ?? (state.checked?.includes(id) ? (state.quantities?.[id] || 1) : 0);
  const assignedPacked = Object.values(allocations).reduce((sum, value) => sum + value.packed, 0);
  if (packed - assignedPacked > (state.quantities?.[id] || 1) - assigned - quantity) {
    throw new RangeError('Pak først de ikke-fordelte genstande ud.');
  }
  return withAllocations(state, id, allocations);
}

export function setItemBagPackedQuantity(state, id, bag, packed) {
  if (!isKnownItem(state, id)) throw new TypeError('Ukendt pakkepunkt.');
  if (bag !== '' && !isBag(bag)) throw new TypeError('Ugyldig taske.');
  if (!isPackedQuantity(packed)) throw new RangeError('Pakket antal skal være et heltal mellem 0 og 999.');
  const { allocations, unassigned } = getItemBagAllocations(state, id);
  const totalPacked = state.packedQuantities?.[id] ?? (state.checked?.includes(id) ? (state.quantities?.[id] || 1) : 0);
  if (bag === '') {
    if (packed > unassigned.quantity) throw new RangeError('Pakket antal overstiger det ufordelte antal.');
    return withItemPacked(state, id, totalPacked - unassigned.packed + packed);
  }
  const previous = allocations[bag] || { quantity: 0, packed: 0 };
  if (packed > previous.quantity) throw new RangeError('Pakket antal overstiger antallet i tasken.');
  if (!state.bagAllocations?.[id] && state.bags?.[id] === bag) return withItemPacked(state, id, packed);
  if (previous.quantity) allocations[bag] = { ...previous, packed };
  return withItemPacked(withAllocations(state, id, allocations), id, totalPacked - previous.packed + packed);
}

// Undo snapshots include planned quantities, which must still match; a stale
// snapshot is rejected instead of overwriting intervening allocation changes.
export function restoreItemPackedAllocations(state, id, snapshot) {
  const current = getItemBagAllocations(state, id);
  if (!snapshot || typeof snapshot !== 'object' || !snapshot.allocations
    || typeof snapshot.allocations !== 'object' || Array.isArray(snapshot.allocations)
    || !snapshot.unassigned || typeof snapshot.unassigned !== 'object') {
    throw new TypeError('Ugyldigt pakkesnapshot.');
  }
  const keys = Object.keys(current.allocations).sort();
  if (JSON.stringify(keys) !== JSON.stringify(Object.keys(snapshot.allocations).sort())
    || snapshot.unassigned.quantity !== current.unassigned.quantity
    || !isPackedQuantity(snapshot.unassigned.packed)
    || snapshot.unassigned.packed > current.unassigned.quantity) {
    throw new RangeError('Taskefordelingen er ændret siden pakkesnapshot.');
  }
  let packed = snapshot.unassigned.packed;
  const allocations = {};
  for (const bag of keys) {
    const saved = snapshot.allocations[bag];
    if (!saved || saved.quantity !== current.allocations[bag].quantity
      || !isPackedQuantity(saved.packed) || saved.packed > saved.quantity) {
      throw new RangeError('Taskefordelingen er ændret siden pakkesnapshot.');
    }
    allocations[bag] = { quantity: saved.quantity, packed: saved.packed };
    packed += saved.packed;
  }
  const updated = state.bagAllocations?.[id] ? withAllocations(state, id, allocations) : state;
  return withItemPacked(updated, id, packed);
}

export function clearAllPackedQuantities(state) {
  let updated = { ...state, checked: [], packedQuantities: {} };
  if (state.bagAllocations) {
    const bagAllocations = Object.fromEntries(Object.entries(state.bagAllocations).map(([id, entries]) => [
      id, Object.fromEntries(Object.entries(entries).map(([bag, entry]) => [bag, { ...entry, packed: 0 }]))
    ]));
    updated = { ...updated, bagAllocations };
  }
  return updated;
}

// Quantity 1 and no bag are implicit; setters reject invalid inputs explicitly.
export function setItemQuantity(state, id, quantity) {
  if (!isKnownItem(state, id)) throw new TypeError('Ukendt pakkepunkt.');
  if (!isQuantity(quantity)) throw new RangeError('Antal skal være et heltal mellem 1 og 999.');
  const quantities = { ...state.quantities };
  const previousTotal = state.quantities?.[id] || 1;
  if (state.bagAllocations?.[id]) {
    const { allocations, unassigned } = getItemBagAllocations(state, id);
    const assigned = Object.values(allocations).reduce((sum, value) => sum + value.quantity, 0);
    const previousPacked = state.packedQuantities?.[id] ?? (state.checked?.includes(id) ? previousTotal : 0);
    if (quantity < assigned || quantity < previousPacked || unassigned.packed > quantity - assigned) {
      throw new RangeError('Reducer først fordelte og pakkede antal.');
    }
  }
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
  const updated = { ...state, quantities, packedQuantities, checked };
  return state.bagAllocations?.[id] ? withAllocations(updated, id, state.bagAllocations[id]) : updated;
}

export function setItemPackedQuantity(state, id, packedQuantity) {
  if (!isKnownItem(state, id)) throw new TypeError('Ukendt pakkepunkt.');
  if (!isPackedQuantity(packedQuantity)) throw new RangeError('Pakket antal skal være et heltal mellem 0 og 999.');
  const total = state.quantities?.[id] || 1;
  const packed = Math.min(packedQuantity, total);
  if (!state.bagAllocations?.[id]) return withItemPacked(state, id, packed);
  const { allocations, unassigned } = getItemBagAllocations(state, id);
  const oldPacked = state.packedQuantities?.[id] ?? (state.checked?.includes(id) ? total : 0);
  let delta = packed - oldPacked;
  // Aggregate changes use the unassigned remainder first, then bags in
  // sorted order; decreases unpack bags in reverse order.
  if (delta > 0) delta -= Math.min(delta, unassigned.quantity - unassigned.packed);
  else if (delta < 0) delta += Math.min(-delta, unassigned.packed);
  const keys = Object.keys(allocations).sort();
  if (delta < 0) keys.reverse();
  for (const bag of keys) {
    const entry = allocations[bag];
    if (delta > 0) {
      const change = Math.min(delta, entry.quantity - entry.packed);
      entry.packed += change;
      delta -= change;
    } else if (delta < 0) {
      const change = Math.min(-delta, entry.packed);
      entry.packed -= change;
      delta += change;
    }
  }
  return withItemPacked(withAllocations(state, id, allocations), id, packed);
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
  const bagAllocations = { ...(state.bagAllocations || {}) };
  delete bagAllocations[id];
  if (state.bagAllocations && Object.keys(bagAllocations).length) return { ...state, bags, bagAllocations };
  const { bagAllocations: unused, ...rest } = state;
  return { ...rest, bags };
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
  const bags = savedMap(value.bags, isBag);
  let bagAllocations;
  if (value.bagAllocations !== undefined) {
    if (!value.bagAllocations || typeof value.bagAllocations !== 'object' || Array.isArray(value.bagAllocations)) {
      throw new TypeError('Ugyldig taskefordeling.');
    }
    for (const [field, validate] of [['quantities', isQuantity], ['packedQuantities', isPackedQuantity], ['bags', isBag]]) {
      const input = value[field];
      if (input === undefined) continue;
      if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('Ugyldige taskedata.');
      const seen = new Set();
      for (const [originalId, entry] of Object.entries(input)) {
        const id = aliases.get(originalId) || originalId;
        if (!validIds.has(id) || seen.has(id) || !validate(entry)) throw new TypeError('Ugyldige taskedata.');
        seen.add(id);
      }
    }
    bagAllocations = {};
    for (const [originalId, entries] of Object.entries(value.bagAllocations)) {
      const id = aliases.get(originalId) || originalId;
      if (!validIds.has(id) || Object.hasOwn(bagAllocations, id)
        || !entries || typeof entries !== 'object' || Array.isArray(entries)) {
        throw new TypeError('Ugyldig taskefordeling.');
      }
      const allocations = {};
      let assigned = 0;
      let assignedPacked = 0;
      for (const [bag, entry] of Object.entries(entries)) {
        if (!isBag(bag) || !entry || typeof entry !== 'object' || Array.isArray(entry)
          || Object.keys(entry).length !== 2 || !Object.hasOwn(entry, 'quantity') || !Object.hasOwn(entry, 'packed')
          || !isQuantity(entry.quantity) || !isPackedQuantity(entry.packed) || entry.packed > entry.quantity) {
          throw new TypeError('Ugyldig taskefordeling.');
        }
        allocations[bag] = { quantity: entry.quantity, packed: entry.packed };
        assigned += entry.quantity;
        assignedPacked += entry.packed;
      }
      const total = quantities[id] || 1;
      const packed = packedQuantities[id] ?? (synchronizedChecked.has(id) ? total : 0);
      if (assigned > total || assignedPacked > packed || packed - assignedPacked > total - assigned
        || (Object.hasOwn(packedOverrides, id) && packedOverrides[id] > total)
        || (checked.includes(id) !== (packed === total))) {
        throw new RangeError('Taskefordelingen stemmer ikke med det samlede antal.');
      }
      const entryList = Object.entries(allocations);
      const legacyBag = entryList.length === 1 && entryList[0][1].quantity === total ? entryList[0][0] : undefined;
      if (bags[id] && bags[id] !== legacyBag) throw new RangeError('Taskefordelingen stemmer ikke med den gemte taske.');
      if (legacyBag) bags[id] = legacyBag;
      bagAllocations[id] = allocations;
    }
  }
  return {
    selected,
    superImportant,
    checked: checkedItems,
    shopping,
    custom,
    quantities,
    packedQuantities,
    bags,
    ...(bagAllocations && Object.keys(bagAllocations).length ? { bagAllocations } : {})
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
  if (state.bagAllocations !== undefined) restoreState(state);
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
