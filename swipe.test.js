import test from 'node:test';
import assert from 'node:assert/strict';
import { defaultState, getGroups, searchGroups } from './logic.js';
import { applySwipeChoice, getSwipeAction, getSwipeCards, swipeItemState, undoSwipeChoice } from './swipe.js';

test('korte eller tvetydige bevægelser vælger ikke et kort', () => {
  assert.equal(getSwipeAction(69, 0), null);
  assert.equal(getSwipeAction(70, 0), 'yes');
  assert.equal(getSwipeAction(-70, 0), 'skip');
  assert.equal(getSwipeAction(0, -70), 'super');
  assert.equal(getSwipeAction(0, 100), null);
  assert.equal(getSwipeAction(-100, -100), null);
  assert.equal(getSwipeAction(90, -100), 'super');
});

test('swipe-kort er entydige, bevarer underpunkter og viser relevante punkter først', () => {
  const list = { ...defaultState(), selected: ['Pas'] };
  const groups = [
    { id: 'one', title: 'Første', icon: '🧳', items: [{ id: 'Pas', name: 'Pas' }, { id: 'Tøj', name: 'Tøj', children: [{ id: 'Sko', name: 'Sko' }] }] },
    { id: 'two', title: 'Anden', icon: '👕', items: [{ id: 'Sko', name: 'Sko' }, { id: 'Jakke', name: 'Jakke' }] }
  ];
  const cards = getSwipeCards(groups, list, 'all', new Set(['Sko']), ['Pas']);
  assert.deepEqual(cards.map(card => card.id), ['Sko', 'Tøj', 'Jakke']);
  assert.equal(cards[0].parent, 'Tøj');
  assert.equal(cards[0].emoji, '🧳');

  const results = searchGroups(getGroups(defaultState()), 'aftersun-lotion');
  const searched = getSwipeCards(results, defaultState(), 'all', null);
  assert.ok(searched.some(card => card.id === 'Aftersun-lotion'));
  assert.ok(!searched.some(card => card.id === 'Aftersun'));
});

test('valg, superlike, overspring og fortryd bevarer øvrige data', () => {
  const initial = { ...defaultState(), checked: ['Pas'], shopping: ['Pas'], quantities: { Pas: 3 }, bags: { Pas: 'small-suitcase' } };
  assert.equal(applySwipeChoice(initial, 'all', 'Pas', 'skip'), initial);

  for (const action of ['yes', 'super']) {
    const next = applySwipeChoice(initial, 'all', 'Pas', action);
    assert.deepEqual(next.selected, ['Pas']);
    assert.deepEqual(next.superImportant, action === 'super' ? ['Pas'] : []);
    assert.deepEqual(next.checked, ['Pas']);
    const restored = undoSwipeChoice(next, 'all', 'Pas', action, swipeItemState(initial, 'Pas'), swipeItemState(next, 'Pas'));
    assert.deepEqual(restored, initial);
  }
});

test('pakning viser valgte punkter, også pakkede, og superlike tilføjer et hjerte', () => {
  const initial = {
    ...defaultState(), selected: ['Pas', 'Tandbørste', 'custom:min ting'],
    superImportant: ['Tandbørste'], checked: ['Pas'], custom: ['Min ting']
  };
  const cards = getSwipeCards(getGroups(initial), initial, 'personal', null);
  assert.deepEqual(new Set(cards.map(card => card.id)), new Set(['Pas', 'Tandbørste', 'custom:min ting']));
  const remaining = getSwipeCards(getGroups(initial), initial, 'personal', null, ['Pas', 'custom:min ting']);
  assert.deepEqual(remaining.map(card => card.id), ['Tandbørste']);
  assert.ok(getSwipeCards(getGroups(initial), initial, 'personal', null, []).some(card => card.id === 'Pas'));

  const next = applySwipeChoice(initial, 'personal', 'custom:min ting', 'super');
  assert.deepEqual(next.checked, ['Pas', 'custom:min ting']);
  assert.deepEqual(next.superImportant, ['Tandbørste', 'custom:min ting']);
  assert.deepEqual(undoSwipeChoice(next, 'personal', 'custom:min ting', 'super', swipeItemState(initial, 'custom:min ting'), swipeItemState(next, 'custom:min ting')), initial);

  const alreadyImportant = applySwipeChoice(initial, 'personal', 'Tandbørste', 'super');
  assert.deepEqual(undoSwipeChoice(alreadyImportant, 'personal', 'Tandbørste', 'super', swipeItemState(initial, 'Tandbørste'), swipeItemState(alreadyImportant, 'Tandbørste')), initial);
});

test('fortryd overskriver ikke nyere ændringer til punktet', () => {
  const initial = { ...defaultState(), selected: ['Pas'] };
  const packed = applySwipeChoice(initial, 'personal', 'Pas', 'super');
  const newer = { ...packed, checked: [] };
  assert.throws(() => undoSwipeChoice(newer, 'personal', 'Pas', 'super', swipeItemState(initial, 'Pas'), swipeItemState(packed, 'Pas')), /ændret siden/);
  assert.deepEqual(newer.superImportant, ['Pas']);
});
