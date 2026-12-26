import { setItemSelected, setItemSuperImportant } from './logic.js';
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

export function getSwipeCards(groups, list, mode, relevant, swiped = []) {
  const selected = new Set(list.selected);
  const reviewed = new Set(swiped);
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

export function applySwipeChoice(list, mode, id, action) {
  if (!['all', 'personal'].includes(mode) || !['skip', 'yes', 'super'].includes(action)) {
    throw new Error('Ugyldig swipe-handling.');
  }
  if (action === 'skip') return list;
  let next = action === 'super' ? setItemSuperImportant(list, id, true) : list;
  if (mode === 'all') return setItemSelected(next, id, true);
  return { ...next, checked: [...new Set([...next.checked, id])] };
}

export function swipeItemState(list, id) {
  return {
    selected: list.selected.includes(id),
    superImportant: list.superImportant.includes(id),
    checked: list.checked.includes(id)
  };
}

export function undoSwipeChoice(list, mode, id, action, before, after) {
  if (action === 'skip') return list;
  const current = swipeItemState(list, id);
  const fields = mode === 'all' ? ['selected', 'superImportant'] : action === 'super' ? ['checked', 'superImportant'] : ['checked'];
  if (fields.some(field => current[field] !== after[field])) {
    throw new Error('Punktet er ændret siden dit swipe og kan ikke fortrydes her.');
  }
  let next = list;
  if (mode === 'all') next = setItemSelected(next, id, before.selected);
  if (action === 'super' || mode === 'all') next = setItemSuperImportant(next, id, before.superImportant);
  if (mode === 'personal') {
    next = { ...next, checked: before.checked ? [...new Set([...next.checked, id])] : next.checked.filter(value => value !== id) };
  }
  return next;
}
