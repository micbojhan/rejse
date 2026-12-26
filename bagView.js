import { getGroupItems, getGroups } from './logic.js';
import { bagLabels } from './bags.js';

export function getBagGroups(list) {
  const selected = new Set(list.selected);
  const items = new Map();
  for (const group of getGroups(list)) {
    for (const item of getGroupItems(group)) {
      if (selected.has(item.id) && !items.has(item.id)) items.set(item.id, item);
    }
  }
  const groups = [
    ...Object.entries(bagLabels).map(([id, label]) => ({ id, label, items: [] })),
    { id: '', label: 'Ingen taske valgt', items: [] }
  ];
  const byId = new Map(groups.map(group => [group.id, group]));
  for (const item of items.values()) {
    const bag = list.bags[item.id] || '';
    const group = byId.get(bag);
    if (!group) throw new Error('Ugyldig taske på pakkelisten.');
    group.items.push(item);
  }
  return groups.filter(group => group.items.length > 0);
}
