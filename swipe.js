import { getItemBagAllocations, restoreItemPackedAllocations, setItemSelected, setItemSuperImportant, synchronizeCheckedQuantity } from './logic.js';
import { isItemRelevant } from './travelFilters.js';

const itemEmoji = {
  Pas: '🛂',
  Mobiltelefon: '📱',
  Mobiloplader: '🔌',
  Betalingskort: '💳',
  Solcreme: '🧴',
  Solbriller: '🕶️',
  Underbukser: '🩳',
  'T-shirts': '👕',
  Strømper: '🧦',
  Tandbørste: '🪥',
  Tandpasta: '🪥',
  Badetøj: '🩱',
  Sandaler: '🩴',
  Telt: '⛺'
};

export function getSwipeAction(x, y) {
  if (Math.abs(x) >= 70 && Math.abs(x) > Math.abs(y)) return x > 0 ? 'yes' : 'skip';
  if (y <= -70 && Math.abs(y) > Math.abs(x)) return 'super';
  return null;
}

export const swipeHistoryId = entry => typeof entry === 'string' ? entry : entry.id;
export const swipeHistoryAction = entry => typeof entry === 'string' ? 'unknown' : entry.action;

export function getSwipeCards(groups, list, mode, relevant, swiped = []) {
  const selected = new Set(list.selected);
  const reviewed = new Set(swiped.map(swipeHistoryId));
  const seen = new Set();
  const cards = [];
  for (const group of groups) {
    for (const parent of group.items) {
      for (const item of [parent, ...(parent.children || [])]) {
        if (item.searchContext || seen.has(item.id) || reviewed.has(item.id)) continue;
        if (mode === 'personal' && !selected.has(item.id)) continue;
        seen.add(item.id);
        cards.push({
          id: item.id, name: item.name, category: group.title,
          parent: item === parent ? '' : parent.name,
          emoji: itemEmoji[item.id] || group.icon || '🧳',
          relevant: isItemRelevant(group.id, item.id, relevant)
        });
      }
    }
  }
  return mode === 'all' && relevant
    ? [...cards.filter(card => card.relevant), ...cards.filter(card => !card.relevant)]
    : cards;
}

export function getSwipeOverview(groups, history) {
  const cards = new Map();
  for (const group of groups) {
    for (const parent of group.items) {
      for (const item of [parent, ...(parent.children || [])]) {
        if (!item.searchContext && !cards.has(item.id)) {
          cards.set(item.id, { name: item.name, category: group.title, parent: item === parent ? '' : parent.name });
        }
      }
    }
  }
  return history.map(entry => {
    const id = swipeHistoryId(entry);
    const card = cards.get(id);
    return { id, action: swipeHistoryAction(entry), ...(card || { name: id, category: '', parent: '' }), available: !!card };
  });
}

export function applySwipeChoice(list, mode, id, action) {
  if (!['all', 'personal'].includes(mode) || !['skip', 'yes', 'super'].includes(action)) {
    throw new Error('Ugyldig swipe-handling.');
  }
  if (action === 'skip') return list;
  let next = action === 'super' ? setItemSuperImportant(list, id, true) : list;
  if (mode === 'all') return setItemSelected(next, id, true);
  return synchronizeCheckedQuantity(next, id, true);
}

export function reviseSwipeChoice(list, mode, id, action) {
  if (!['all', 'personal'].includes(mode) || !['skip', 'yes', 'super'].includes(action)) {
    throw new Error('Ugyldig swipe-handling.');
  }
  let next = list;
  if (mode === 'all') next = setItemSelected(next, id, action !== 'skip');
  else if (action !== 'skip') next = setItemSelected(next, id, true);
  next = setItemSuperImportant(next, id, action === 'super');
  if (mode === 'personal') {
    next = synchronizeCheckedQuantity(next, id, action !== 'skip');
  }
  return next;
}

export function swipeItemState(list, id) {
  return {
    selected: list.selected.includes(id),
    superImportant: list.superImportant.includes(id),
    checked: list.checked.includes(id),
    packedQuantity: list.packedQuantities?.[id] ?? (list.checked.includes(id) ? (list.quantities[id] || 1) : 0),
    quantity: list.quantities[id] || 1,
    bagPacking: getItemBagAllocations(list, id)
  };
}

function sameBagPacking(left, right) {
  const entries = value => Object.entries(value.allocations).sort(([a], [b]) => a.localeCompare(b))
    .map(([bag, allocation]) => [bag, allocation.quantity, allocation.packed]);
  return left.unassigned.quantity === right.unassigned.quantity
    && left.unassigned.packed === right.unassigned.packed
    && JSON.stringify(entries(left)) === JSON.stringify(entries(right));
}

export function undoSwipeRevision(list, id, before, after) {
  const fields = ['selected', 'superImportant', 'packedQuantity'];
  const changed = fields.filter(field => before[field] !== after[field]);
  const guarded = new Set(changed);
  if (guarded.has('selected') || guarded.has('superImportant')) {
    guarded.add('selected');
    guarded.add('superImportant');
  }
  if (guarded.has('packedQuantity')) {
    guarded.add('quantity');
    guarded.add('checked');
  }
  const current = swipeItemState(list, id);
  if ([...guarded].some(field => current[field] !== after[field])
    || (guarded.has('packedQuantity') && !sameBagPacking(current.bagPacking, after.bagPacking))) {
    throw new Error('Punktet er ændret siden dit swipe og kan ikke fortrydes her.');
  }
  let next = { ...list };
  for (const field of changed) {
    if (field === 'packedQuantity') next = restoreItemPackedAllocations(next, id, before.bagPacking);
    else next[field] = before[field] ? [...new Set([...next[field], id])] : next[field].filter(value => value !== id);
  }
  return next;
}

export function undoSwipeChoice(list, mode, id, action, before, after) {
  if (action === 'skip') return list;
  const current = swipeItemState(list, id);
  const fields = mode === 'all' ? ['selected', 'superImportant'] : action === 'super' ? ['checked', 'packedQuantity', 'quantity', 'superImportant'] : ['checked', 'packedQuantity', 'quantity'];
  if (fields.some(field => current[field] !== after[field])
    || (mode === 'personal' && !sameBagPacking(current.bagPacking, after.bagPacking))) {
    throw new Error('Punktet er ændret siden dit swipe og kan ikke fortrydes her.');
  }
  let next = list;
  if (mode === 'all') next = setItemSelected(next, id, before.selected);
  if (action === 'super' || mode === 'all') next = setItemSuperImportant(next, id, before.superImportant);
  if (mode === 'personal') {
    next = restoreItemPackedAllocations(next, id, before.bagPacking);
  }
  return next;
}
