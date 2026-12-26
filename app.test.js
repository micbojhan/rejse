import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { deduplicateGroups } from './logic.js';

test('et underpunkt forbliver valgbart, selvom dets overpunkt vises et andet sted', async t => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  t.after(() => server.close());
  const { Category } = await server.ssrLoadModule('/App.jsx');
  const groups = deduplicateGroups([
    { id: 'one', title: 'Første', items: [{ id: 'B', name: 'B' }] },
    { id: 'two', title: 'Anden', items: [{ id: 'B', name: 'B', children: [{ id: 'C', name: 'C' }] }] }
  ]);
  const props = { mode: 'personal', selected: ['B', 'C'], superImportant: ['C'], checked: ['C'], shopping: [], quantities: {}, bags: {} };
  const markup = groups.map(group => renderToStaticMarkup(React.createElement(Category, { ...props, group }))).join('');
  assert.equal((markup.match(/aria-label="Pakket: B"/g) || []).length, 1);
  assert.equal((markup.match(/aria-label="Pakket: C"/g) || []).length, 1);
  assert.match(markup, /aria-label="Pakket: C"[^>]*checked/);
  assert.match(markup, /aria-label="Supervigtig for mig"/);
});

test('antal og taske vises kun i den særlige visning og på print', async t => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  t.after(() => server.close());
  const { ItemRow } = await server.ssrLoadModule('/App.jsx');
  const props = {
    item: { id: 'Pas', name: 'Pas' }, group: { id: 'documents' },
    selected: ['Pas'], superImportant: ['Pas'], checked: ['Pas'], shopping: [],
    quantities: { Pas: 3 }, bags: { Pas: 'suitcase' }
  };
  const render = extra => renderToStaticMarkup(React.createElement(ItemRow, { ...props, ...extra }));

  const all = render({ mode: 'all' });
  assert.match(all, /aria-label="Vælg: Pas"[^>]*checked/);
  assert.doesNotMatch(all, /aria-label="(?:Antal|Taske): Pas"/);

  const personal = render({ mode: 'personal' });
  assert.match(personal, /aria-label="Pakket: Pas"[^>]*checked/);
  assert.match(personal, /aria-label="Skal skaffes: Pas"/);
  assert.doesNotMatch(personal, /aria-label="(?:Antal|Taske): Pas"/);

  const details = render({ mode: 'details' });
  assert.doesNotMatch(details, /type="checkbox"|class="important-badge"|super-important-marker|heart-toggle/);
  assert.match(details, /class="item-details-name">Pas</);
  assert.match(details, /aria-label="Antal: Pas"[^>]*value="3"/);
  assert.match(details, /aria-label="Taske: Pas"/);
  assert.match(details, /value="suitcase" selected="">Check-in stor kuffert/);
  assert.match(details, /value="small-suitcase">Kabine lille kuffert/);
  assert.match(details, /value="backpack">Rygsæk/);
  assert.match(details, /value="computer-bag">Computertaske/);
  assert.match(details, /value="on-body">På kroppen \(lomme\)/);
  assert.doesNotMatch(details, /value="(?:hand-luggage|both-suitcases|shoulder-bag)"/);
  assert.doesNotMatch(details, /aria-label="Skal skaffes: Pas"/);

  const printed = render({ mode: 'personal', printing: true });
  assert.match(printed, /Antal: 3 · Check-in stor kuffert/);
  assert.doesNotMatch(printed, /aria-label="(?:Antal|Taske): Pas"/);
  for (const [bag, label] of [['small-suitcase', 'Kabine lille kuffert'], ['backpack', 'Rygsæk'], ['computer-bag', 'Computertaske']]) {
    assert.match(render({ mode: 'details', bags: { Pas: bag } }), new RegExp(`value="${bag}" selected="">${label}`));
    assert.ok(render({ mode: 'personal', printing: true, bags: { Pas: bag } }).includes(`Antal: 3 · ${label}`));
  }
  for (const [bag, label] of [['hand-luggage', 'Håndbagage'], ['both-suitcases', 'Begge kufferter'], ['shoulder-bag', 'Skuldertaske']]) {
    const legacy = render({ mode: 'details', bags: { Pas: bag } });
    assert.match(legacy, new RegExp(`value="${bag}" disabled="" selected="">Tidligere: ${label} – vælg ny taske`));
    assert.ok(render({ mode: 'personal', printing: true, bags: { Pas: bag } }).includes(`Antal: 3 · Tidligere: ${label}`));
  }
});

test('delvist pakkede antal vises kun i taskevisningen og på print', async t => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  t.after(() => server.close());
  const { ItemRow } = await server.ssrLoadModule('/App.jsx');
  const props = {
    item: { id: 'Strømper', name: 'Strømper' }, group: { id: 'clothes' }, mode: 'personal',
    selected: ['Strømper'], superImportant: [], checked: [], shopping: [],
    quantities: { Strømper: 5 }, packedQuantities: { Strømper: 3 }, bags: {}
  };
  const html = renderToStaticMarkup(React.createElement(ItemRow, props));
  assert.doesNotMatch(html, /3 af 5 pakket|Pak én færre|Pak én mere/);
  const printed = renderToStaticMarkup(React.createElement(ItemRow, { ...props, printing: true }));
  assert.match(printed, /Pakket: 3\/5/);
  assert.doesNotMatch(printed, /Pak én mere/);
});

test('afkrydsede hoved- og underpunkter vises særskilt uden at miste deres sammenhæng', async t => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  t.after(() => server.close());
  const { Category } = await server.ssrLoadModule('/App.jsx');
  const group = {
    id: 'test', title: 'Test', items: [
      { id: 'parent', name: 'Overpunkt', children: [{ id: 'child1', name: 'Underpunkt 1' }, { id: 'child2', name: 'Underpunkt 2' }] },
      { id: 'other', name: 'Andet punkt' }
    ]
  };
  const props = {
    group, mode: 'all', selected: ['parent', 'child2'], checked: ['child1'],
    superImportant: [], shopping: [], quantities: {}, bags: {}
  };
  const render = extra => renderToStaticMarkup(React.createElement(Category, { ...props, ...extra }));
  const names = html => [...html.matchAll(/aria-label="(?:Vælg|Pakket): ([^"]+)"/g)].map(match => match[1]);

  assert.deepEqual(names(render({})), ['Overpunkt', 'Underpunkt 1', 'Underpunkt 2', 'Andet punkt']);
  const unmarked = render({ showMarked: false });
  assert.deepEqual(names(unmarked), ['Underpunkt 1', 'Andet punkt']);
  assert.match(unmarked, /class="subitem-context">Overpunkt<\/div>/);
  assert.match(unmarked, /class="category-count">0\/2</);
  const marked = render({ showMarked: true });
  assert.deepEqual(names(marked), ['Overpunkt', 'Underpunkt 2']);
  assert.match(marked, /class="category-count">2\/2</);

  const personalProps = { mode: 'personal', selected: ['parent', 'child1', 'child2', 'other'] };
  assert.deepEqual(names(render({ ...personalProps, showMarked: false })), ['Overpunkt', 'Underpunkt 2', 'Andet punkt']);
  const packed = render({ ...personalProps, showMarked: true });
  assert.deepEqual(names(packed), ['Underpunkt 1']);
  assert.match(packed, /class="subitem-context">Overpunkt<\/div>/);
  const details = render({ ...personalProps, mode: 'details' });
  assert.deepEqual([...details.matchAll(/aria-label="Antal: ([^"]+)"/g)].map(match => match[1]), ['Overpunkt', 'Underpunkt 1', 'Underpunkt 2', 'Andet punkt']);
  assert.doesNotMatch(details, /category-count|type="checkbox"/);

  const filtered = render({ relevant: new Set(['child1']), showRelevant: true, showMarked: false });
  assert.deepEqual(names(filtered), ['Underpunkt 1']);
  assert.match(filtered, /class="subitem-context">Overpunkt<\/div>/);
  assert.equal(render({ relevant: new Set(['child1']), showRelevant: true, showMarked: true }), '');
  const searchedGroup = { ...group, items: [{ ...group.items[0], searchContext: true, children: [group.items[0].children[1]] }] };
  const searched = render({ group: searchedGroup, showMarked: true });
  assert.deepEqual(names(searched), ['Underpunkt 2']);
  assert.match(searched, /class="subitem-context">Overpunkt<\/div>/);
  assert.equal(render({ group: searchedGroup, showMarked: false }), '');
});
