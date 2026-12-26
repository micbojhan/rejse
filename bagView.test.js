import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { defaultState, getItemBagAllocations, setItemBagPackedQuantity } from './logic.js';
import { getBagGroups } from './bagView.js';

test('pak efter taske grupperer valgte punkter én gang og viser ufordelte ting', () => {
  const list = {
    ...defaultState(),
    selected: ['Pas', 'Shorts', 'Solcreme'],
    bags: { Pas: 'hand-luggage', Shorts: 'both-suitcases' }
  };
  const groups = getBagGroups(list);
  assert.deepEqual(groups.map(group => [group.id, group.items.map(item => item.id)]), [
    ['hand-luggage', ['Pas']],
    ['both-suitcases', ['Shorts']],
    ['', ['Solcreme']]
  ]);
});

test('taskevisningen viser delvis pakning og antal uden at tælle gentagne punkter dobbelt', async t => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  t.after(() => server.close());
  const { default: BagView } = await server.ssrLoadModule('/BagView.jsx');
  const list = { ...defaultState(), selected: ['Shorts'], quantities: { Shorts: 5 }, packedQuantities: { Shorts: 3 }, bags: { Shorts: 'suitcase' } };
  const html = renderToStaticMarkup(React.createElement(BagView, { list }));
  assert.match(html, /3 \/ 5 pakket/);
  assert.match(html, /aria-valuemax="5" aria-valuenow="3"/);
  assert.match(html, /Shorts: 3 af 5 pakket/);
});

test('nye tasker og tidligere valg vises med deres egne navne', async t => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  t.after(() => server.close());
  const { default: BagView } = await server.ssrLoadModule('/BagView.jsx');
  const list = {
    ...defaultState(), selected: ['Pas', 'Shorts', 'Solcreme'],
    bags: { Pas: 'on-body', Shorts: 'backpack', Solcreme: 'hand-luggage' }
  };
  const html = renderToStaticMarkup(React.createElement(BagView, { list }));
  assert.match(html, /På kroppen \(lomme\)/);
  assert.match(html, /Rygsæk/);
  assert.match(html, /Tidligere: Håndbagage/);
  assert.match(html, /Tidligere taskevalg er bevaret/);
});

test('et punkt fordelt på tasker tælles med det tildelte og pakkede antal i hver gruppe', () => {
  const list = {
    ...defaultState(), selected: ['Strømper'], quantities: { Strømper: 5 }, packedQuantities: { Strømper: 2 },
    bagAllocations: { Strømper: { 'small-suitcase': { quantity: 2, packed: 1 }, suitcase: { quantity: 2, packed: 1 } } }
  };
  const groups = getBagGroups(list);
  assert.deepEqual(groups.map(group => [group.id, group.items[0].quantity, group.items[0].packed]), [
    ['small-suitcase', 2, 1], ['suitcase', 2, 1], ['', 1, 0]
  ]);
  const updated = setItemBagPackedQuantity(list, 'Strømper', '', 1);
  assert.equal(getItemBagAllocations(updated, 'Strømper').unassigned.packed, 1);
  assert.equal(updated.packedQuantities.Strømper, 3);
  assert.throws(() => setItemBagPackedQuantity(updated, 'Strømper', '', 2), /ufordelte/);
});
