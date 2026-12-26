import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { defaultState, getGroups, restoreState, searchGroups, setItemBagPackedQuantity } from './logic.js';
import { applySwipeChoice, getSwipeAction, getSwipeCards, getSwipeOverview, reviseSwipeChoice, swipeItemState, undoSwipeChoice, undoSwipeRevision } from './swipe.js';

test('korte eller tvetydige bevægelser vælger ikke et kort', () => {
  assert.equal(getSwipeAction(69, 0), null);
  assert.equal(getSwipeAction(70, 0), 'yes');
  assert.equal(getSwipeAction(-70, 0), 'skip');
  assert.equal(getSwipeAction(0, -70), 'super');
  assert.equal(getSwipeAction(0, 100), null);
  assert.equal(getSwipeAction(-100, -100), null);
  assert.equal(getSwipeAction(90, -100), 'super');
});

test('fortryd swipe genskaber præcis pakning i hver taske og afviser senere ændringer', () => {
  const initial = {
    ...defaultState(), selected: ['Strømper'], quantities: { Strømper: 5 }, packedQuantities: { Strømper: 2 },
    bagAllocations: { Strømper: { 'small-suitcase': { quantity: 2, packed: 2 }, suitcase: { quantity: 3, packed: 0 } } }
  };
  const next = applySwipeChoice(initial, 'personal', 'Strømper', 'yes');
  const before = swipeItemState(initial, 'Strømper');
  const after = swipeItemState(next, 'Strømper');
  assert.deepEqual(undoSwipeChoice(next, 'personal', 'Strømper', 'yes', before, after), initial);
  const unpacked = setItemBagPackedQuantity(next, 'Strømper', 'suitcase', 2);
  assert.throws(() => undoSwipeChoice(unpacked, 'personal', 'Strømper', 'yes', before, after), /ændret siden/);
  const revision = reviseSwipeChoice(initial, 'personal', 'Strømper', 'skip');
  assert.deepEqual(undoSwipeRevision(revision, 'Strømper', before, swipeItemState(revision, 'Strømper')), initial);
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
  const initial = restoreState({ ...defaultState(), checked: ['Pas'], shopping: ['Pas'], quantities: { Pas: 3 }, bags: { Pas: 'small-suitcase' } });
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
  const initial = restoreState({
    ...defaultState(), selected: ['Pas', 'Tandbørste', 'custom:min ting'],
    superImportant: ['Tandbørste'], checked: ['Pas'], custom: ['Min ting']
  });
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

test('historik viser kendte og ukendte handlinger uafhængigt af søgning og valg', () => {
  const list = { ...defaultState(), selected: ['Pas'] };
  const history = ['Pas', { id: 'Balsam', action: 'skip' }, { id: 'forsvundet', action: 'super' }];
  const overview = getSwipeOverview(getGroups(list), history);
  assert.deepEqual(overview.map(({ id, action, available }) => ({ id, action, available })), [
    { id: 'Pas', action: 'unknown', available: true },
    { id: 'Balsam', action: 'skip', available: true },
    { id: 'forsvundet', action: 'super', available: false }
  ]);
  assert.ok(!getSwipeCards(getGroups(list), list, 'all', null, history).some(card => ['Pas', 'Balsam'].includes(card.id)));
});

test('ændrede handlinger opdaterer valg og pakning og kan fortrydes uden at miste øvrige data', () => {
  const initial = restoreState({
    ...defaultState(), selected: ['Pas'], superImportant: ['Pas'], checked: ['Pas'],
    shopping: ['Pas'], quantities: { Pas: 3 }, bags: { Pas: 'suitcase' }
  });
  for (const mode of ['all', 'personal']) {
    for (const action of ['skip', 'yes', 'super']) {
      const next = reviseSwipeChoice(initial, mode, 'Pas', action);
      assert.equal(next.selected.includes('Pas'), mode === 'personal' || action !== 'skip');
      assert.equal(next.superImportant.includes('Pas'), action === 'super');
      assert.equal(next.checked.includes('Pas'), mode === 'all' || action !== 'skip');
      assert.deepEqual(undoSwipeRevision(next, 'Pas', swipeItemState(initial, 'Pas'), swipeItemState(next, 'Pas')), initial);
    }
  }
  const removed = { ...initial, selected: [], superImportant: [] };
  const packed = reviseSwipeChoice(removed, 'personal', 'Pas', 'yes');
  assert.ok(packed.selected.includes('Pas'));
  assert.deepEqual(undoSwipeRevision(packed, 'Pas', swipeItemState(removed, 'Pas'), swipeItemState(packed, 'Pas')), removed);
  const noHeart = reviseSwipeChoice(initial, 'all', 'Pas', 'yes');
  assert.throws(() => undoSwipeRevision({ ...noHeart, selected: [] }, 'Pas', swipeItemState(initial, 'Pas'), swipeItemState(noHeart, 'Pas')), /ændret siden/);
});

test('pakning og fortryd genskaber delvist pakket antal og afviser ændret antal', () => {
  const initial = { ...defaultState(), selected: ['Pas'], quantities: { Pas: 5 }, packedQuantities: { Pas: 2 } };
  for (const action of ['yes', 'super']) {
    const next = applySwipeChoice(initial, 'personal', 'Pas', action);
    assert.equal(swipeItemState(next, 'Pas').packedQuantity, 5);
    assert.ok(next.checked.includes('Pas'));
    assert.deepEqual(undoSwipeChoice(next, 'personal', 'Pas', action, swipeItemState(initial, 'Pas'), swipeItemState(next, 'Pas')), initial);
    assert.throws(() => undoSwipeChoice({ ...next, quantities: { Pas: 6 } }, 'personal', 'Pas', action, swipeItemState(initial, 'Pas'), swipeItemState(next, 'Pas')), /ændret siden/);
  }
  const revised = reviseSwipeChoice(initial, 'personal', 'Pas', 'skip');
  assert.equal(revised.packedQuantities.Pas, undefined);
  assert.deepEqual(undoSwipeRevision(revised, 'Pas', swipeItemState(initial, 'Pas'), swipeItemState(revised, 'Pas')), initial);
});

test('swipe-oversigten viser handlinger og ændringskontroller også når bunken er tom', async t => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  t.after(() => server.close());
  const { default: SwipeDeck } = await server.ssrLoadModule('/SwipeDeck.jsx');
  const list = { ...defaultState(), selected: ['Pas'] };
  const markup = renderToStaticMarkup(React.createElement(SwipeDeck, {
    groups: [], overviewGroups: getGroups(list), list, mode: 'personal', relevant: null,
    swiped: ['Pas', { id: 'Balsam', action: 'yes' }, { id: 'Telt', action: 'super' }, { id: 'ukendt-id', action: 'skip' }]
  }));
  assert.match(markup, /Tidligere swipede punkter \(4\)/);
  assert.match(markup, /Ukendt handling/);
  assert.match(markup, /Balsam<\/strong>[^<]* · Pakket/);
  assert.match(markup, /Telt<\/strong>[^<]* · Superlike/);
  assert.match(markup, /aria-label="Ændr handling for Pas"/);
  assert.match(markup, /ukendt-id<\/strong>[^<]* · Sprunget over · Punktet findes ikke længere/);
});
