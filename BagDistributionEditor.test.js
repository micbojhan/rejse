import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { defaultState } from './logic.js';

test('viser aktuelle tasker, antal pakket og ufordelt antal', async t => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  t.after(() => server.close());
  const { default: BagDistributionEditor } = await server.ssrLoadModule('/BagDistributionEditor.jsx');
  const list = {
    ...defaultState(),
    selected: ['Pas'],
    quantities: { Pas: 5 },
    packedQuantities: { Pas: 2 },
    bagAllocations: { Pas: { backpack: { quantity: 2, packed: 1 } } }
  };
  const html = renderToStaticMarkup(React.createElement(BagDistributionEditor, {
    list,
    item: { id: 'Pas', name: 'Pas' },
    onBagQuantity: () => true
  }));

  assert.match(html, /Rygsæk/);
  assert.match(html, /2 fordelt · 1 pakket/);
  assert.match(html, /Ufordelt: 3 \(1 pakket\)/);
  assert.match(html, /de 1 ufordelte genstande ud/);
  assert.match(html, /Kabine lille kuffert/);
});

test('viser kun en tidligere taske, når den har en eksisterende fordeling', async t => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  t.after(() => server.close());
  const { default: BagDistributionEditor } = await server.ssrLoadModule('/BagDistributionEditor.jsx');
  const list = {
    ...defaultState(),
    selected: ['Pas'],
    quantities: { Pas: 3 },
    bagAllocations: { Pas: { 'hand-luggage': { quantity: 1, packed: 0 } } }
  };
  const html = renderToStaticMarkup(React.createElement(BagDistributionEditor, {
    list,
    item: { id: 'Pas', name: 'Pas' },
    onBagQuantity: () => true
  }));

  assert.match(html, /Tidligere: Håndbagage/);
  assert.match(html, /1 fordelt · 0 pakket/);
  assert.doesNotMatch(html, /Tidligere: Begge kufferter/);
});
