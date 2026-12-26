import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { defaultState, setItemPackedQuantity, setItemQuantity } from './logic.js';
import {
  getCurrentUsageReview, getUsageCandidates, getUsageSummary, getUsageSuggestions, isUsageReview,
  parseBroughtAmount, parseUsedAmount, readUsageReview, recordItemUsage, resetItemUsage
} from './usageReview.js';

test('usage distinguishes missing feedback, deliberately unused and not brought', () => {
  const usageReview = { shirts: { used: 3, brought: 8 }, snorkel: { used: 0, brought: 1 }, absent: { used: 0, brought: 0 } };
  const candidates = getUsageCandidates({
    items: ['shirts', 'snorkel', 'unknown', 'absent'].map(id => ({ id, name: id, brought: 1 })), usageReview
  });
  assert.equal(candidates.find(item => item.id === 'unknown').used, undefined);
  assert.deepEqual(getUsageSummary(candidates), {
    total: 4, assessed: 3, unknown: 1, usedItems: 1, unusedItems: 1, notBrought: 1,
    used: 3, brought: 9, reviewPercent: 75, usagePercent: 33
  });
  assert.deepEqual(getUsageSummary([]), {
    total: 0, assessed: 0, unknown: 0, usedItems: 0, unusedItems: 0, notBrought: 0,
    used: 0, brought: 0, reviewPercent: 0, usagePercent: 0
  });
});

test('strict import rejects malformed records instead of silently restoring them', () => {
  assert.equal(isUsageReview({}), true);
  assert.equal(isUsageReview({ 'old-deleted-item': { used: 0, brought: 999 } }), true);
  for (const value of [
    null, [], 'bad', new Date(), { a: null }, { a: [] }, { a: { used: '0', brought: 1 } },
    { a: { used: 2, brought: 1 } }, { a: { used: -1, brought: 1 } },
    { a: { used: 0.5, brought: 1 } }, { a: { used: 0, brought: 1000 } },
    { a: { used: NaN, brought: 1 } }, { a: { used: Infinity, brought: 1 } },
    { a: { used: 0 } }, { a: { used: 0, brought: 1, extra: true } },
    { ' ': { used: 0, brought: 1 } }, JSON.parse('{"__proto__":{"used":0,"brought":1}}'),
    { constructor: { used: 0, brought: 1 } }
  ]) {
    assert.equal(isUsageReview(value), false);
    assert.throws(() => readUsageReview(value), TypeError);
  }
  const original = { a: { used: 0, brought: 1 } };
  const restored = readUsageReview(JSON.parse(JSON.stringify(original)));
  restored.a.used = 1;
  assert.equal(original.a.used, 0);
});

test('recorded usage accepts the current brought quantity and rejects invalid counts', () => {
  const original = {};
  const recorded = recordItemUsage(original, 'shirts', 3, 8);
  assert.deepEqual(original, {});
  const changed = recordItemUsage(recorded, 'shirts', 2, 6);
  assert.deepEqual(changed.shirts, { used: 2, brought: 6 });
  assert.deepEqual(recorded.shirts, { used: 3, brought: 8 });
  assert.throws(() => recordItemUsage(changed, 'shirts', 9, 6), RangeError);
  const reset = resetItemUsage(changed, 'shirts');
  assert.deepEqual(reset, {});
  assert.deepEqual(recordItemUsage(reset, 'shirts', 1, 2).shirts, { used: 1, brought: 2 });
  for (const used of ['', '0', -1, 1.2, NaN, 1000]) {
    assert.throws(() => recordItemUsage({}, 'a', used, 8), RangeError);
  }
});

test('input explicitly requires a whole number and permits deliberate zero', () => {
  assert.equal(parseUsedAmount('0', 1), 0);
  assert.equal(parseUsedAmount(' 3 ', 8), 3);
  assert.equal(parseUsedAmount('999', 999), 999);
  for (const text of ['', ' ', '-1', '1.5', '1e1', 'Infinity', '9', '0x1']) {
    assert.throws(() => parseUsedAmount(text, 8), RangeError);
  }
});

test('actual brought amount can be recorded without any packed mark', () => {
  const candidates = getUsageCandidates({ items: [{ id: 'shirts', name: 'T-shirts' }], packedQuantities: {} });
  assert.equal(candidates[0].packed, 0);
  assert.equal(candidates[0].assessed, false);
  const review = recordItemUsage({}, 'shirts', parseUsedAmount('3', parseBroughtAmount('8')), parseBroughtAmount('8'));
  assert.deepEqual(review.shirts, { used: 3, brought: 8 });
  assert.equal(parseBroughtAmount('0'), 0);
  assert.equal(parseBroughtAmount('999'), 999);
  for (const text of ['', ' ', '-1', '1.5', '1e1', 'Infinity', '1000', '0x1']) {
    assert.throws(() => parseBroughtAmount(text), RangeError);
  }
});

test('list candidates use current planned and packed counts and retain deselected snapshots', () => {
  let list = { ...defaultState(), selected: ['T-shirts', 'Pas', 'Snorkel'], checked: ['Pas'] };
  list = setItemQuantity(list, 'T-shirts', 8);
  list = setItemPackedQuantity(list, 'T-shirts', 5);
  const initial = getUsageCandidates({ list });
  assert.equal(initial.find(item => item.id === 'T-shirts').brought, 8);
  assert.equal(initial.find(item => item.id === 'T-shirts').packed, 5);
  assert.equal(initial.find(item => item.id === 'Pas').brought, 1);
  assert.equal(initial.find(item => item.id === 'Snorkel').brought, 1);
  assert.equal(initial.find(item => item.id === 'Snorkel').packed, 0);
  const review = { 'T-shirts': { used: 3, brought: 5 }, removed: { used: 0, brought: 1 } };
  const selected = getUsageCandidates({ list, usageReview: review });
  assert.equal(selected.find(item => item.id === 'T-shirts').brought, 8);
  list = setItemQuantity(list, 'T-shirts', 2);
  list.selected = ['Pas'];
  const later = getUsageCandidates({ list, usageReview: review });
  assert.deepEqual(later.map(item => item.id), ['Pas', 'T-shirts', 'removed']);
  assert.equal(later.find(item => item.id === 'T-shirts').brought, 5);
  assert.equal(later.find(item => item.id === 'T-shirts').packed, 2);
  const explicit = getUsageCandidates({
    items: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }],
    selected: ['a', 'a'], packedQuantities: { a: 8 }
  });
  assert.equal(explicit.length, 1);
  assert.equal(explicit[0].brought, 8);
  assert.throws(() => getUsageCandidates({ items: [{ id: 'a' }], packedQuantities: { a: '8' } }), RangeError);
});

test('kopi og overblik bruger aktuelt antal og bevarer for højt brugt antal indtil det rettes', () => {
  const list = { ...defaultState(), selected: ['Strømper'], quantities: { Strømper: 6 } };
  const review = { Strømper: { used: 2, brought: 4 } };
  assert.deepEqual(getCurrentUsageReview(list, review), { Strømper: { used: 2, brought: 6 } });
  assert.deepEqual(review, { Strømper: { used: 2, brought: 4 } });
  const reduced = { ...list, quantities: { Strømper: 1 } };
  const candidates = getUsageCandidates({ list: reduced, usageReview: review });
  assert.equal(candidates[0].used, 2);
  assert.equal(candidates[0].brought, 1);
  assert.equal(getUsageSummary(candidates).brought, 0);
  assert.throws(() => getCurrentUsageReview(reduced, review), /ret brugt antal/);
});

test('copy suggestions are advisory, exclude unknown/full use, and preserve precautionary equipment', () => {
  const review = {
    shirts: { used: 3, brought: 8 }, snorkel: { used: 0, brought: 1 },
    medicine: { used: 0, brought: 2 }, full: { used: 1, brought: 1 }, absent: { used: 0, brought: 0 }
  };
  const before = structuredClone(review);
  const suggestions = getUsageSuggestions(review, [{ id: 'medicine', name: 'Medicin', precautionary: true }, { id: 'unknown' }]);
  assert.deepEqual(suggestions.map(item => item.kind), ['consider-reducing', 'review-unused', 'keep-precautionary']);
  assert.equal(suggestions[0].surplus, 5);
  assert.match(suggestions[0].message, /varighed, vask/);
  assert.match(suggestions[1].message, /ikke automatisk/);
  assert.match(suggestions[2].message, /behold sikkerheds-/);
  assert.deepEqual(review, before);
});

test('medicin og regntøj foreslås ikke reduceret på grund af manglende brug', () => {
  const list = { ...defaultState(), selected: ['Personlig medicin', 'Regnjakke'] };
  const review = { 'Personlig medicin': { used: 0, brought: 1 }, Regnjakke: { used: 0, brought: 1 } };
  const candidates = getUsageCandidates({ list, usageReview: review });
  assert.deepEqual(getUsageSuggestions(review, candidates).map(item => item.kind), ['keep-precautionary', 'keep-precautionary']);
});

test('review viser en kompakt tæller og skelner mellem ukendt og bevidst ubrugt', async t => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  t.after(() => server.close());
  const { default: UsageReview } = await server.ssrLoadModule('/UsageReview.jsx');
  const markup = renderToStaticMarkup(React.createElement(UsageReview, {
    items: [{ id: 'shirts', name: 'T-shirts' }, { id: 'snorkel', name: 'Snorkel' }, { id: 'unknown', name: 'Ukendt' }],
    packedQuantities: { shirts: 2, snorkel: 1, unknown: 1 },
    usageReview: { shirts: { used: 3, brought: 8 }, snorkel: { used: 0, brought: 1 } },
    onSave: () => true
  }));
  assert.match(markup, /Ikke vurderet/);
  assert.match(markup, /2 af 3 ting vurderet · 1 ikke vurderet/);
  assert.match(markup, /<progress value="2" max="3" aria-label="Vurderede ting"/);
  assert.match(markup, /aria-label="Brugt antal: T-shirts"/);
  assert.match(markup, /aria-label="T-shirts: 3 af 8 brugt"[^>]*>3\/8/);
  assert.match(markup, /aria-label="Én færre brugt: Snorkel" disabled/);
  assert.match(markup, /aria-label="Markér som ubrugt: Ukendt"/);
  assert.doesNotMatch(markup, /Gem vurdering|Nulstil vurdering/);
  assert.match(markup, /kopien ændres ikke automatisk/);
  assert.match(markup, /Behold nødvendigt sikkerheds-/);
  assert.match(markup, /Dine valg gemmes automatisk/);
});

test('review viser kun ting og brugt antal, ikke taskefordelingen', async t => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  t.after(() => server.close());
  const { default: UsageReview } = await server.ssrLoadModule('/UsageReview.jsx');
  const list = {
    ...defaultState(), selected: ['Strømper', 'Snorkel'], quantities: { Strømper: 5 }, packedQuantities: { Strømper: 2 },
    bagAllocations: { Strømper: { 'small-suitcase': { quantity: 2, packed: 1 }, suitcase: { quantity: 2, packed: 1 } } }
  };
  const markup = renderToStaticMarkup(React.createElement(UsageReview, { list, onSave: () => true }));
  assert.doesNotMatch(markup, /Kabine lille kuffert|Check-in stor kuffert|Ufordelt:/);
  assert.doesNotMatch(markup, /planlagt ·|Medbragt antal: Strømper/);
  assert.match(markup, /aria-label="Strømper: 0 af 5 brugt"[^>]*>0\/5/);
  assert.match(markup, /aria-label="Én mere brugt: Strømper"/);
  assert.match(markup, /aria-label="Snorkel: 0 af 1 brugt"[^>]*>0\/1/);
});

test('review bruger pakkelistens kategorier og undergrupper og respekterer gentagne punkter', async t => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  t.after(() => server.close());
  const { default: UsageReview } = await server.ssrLoadModule('/UsageReview.jsx');
  const list = { ...defaultState(), selected: ['Pas', 'Dansk kørekort', 'Pænt tøj'] };
  const props = { list, usageReview: { 'Pas': { used: 1, brought: 1 }, slettet: { used: 0, brought: 1 } }, onSave: () => true };
  const markup = renderToStaticMarkup(React.createElement(UsageReview, props));
  assert.match(markup, /Dokumenter &amp; penge/);
  assert.match(markup, /Arbejde &amp; forretning/);
  assert.match(markup, /Identitet og indrejse/);
  assert.match(markup, /Underpunkter til Kørekort/);
  assert.match(markup, /aria-label="Brugt antal: Dansk kørekort"/);
  assert.match(markup, /Øvrige ting/);
  assert.match(markup, /aria-label="Brugt antal: slettet"/);
  assert.ok((markup.match(/aria-label="Brugt antal: Pas"/g) || []).length > 1);
  assert.match(markup, /2 af 4 ting vurderet/);
  const compact = renderToStaticMarkup(React.createElement(UsageReview, { ...props, showDuplicates: false }));
  assert.equal((compact.match(/aria-label="Brugt antal: Pas"/g) || []).length, 1);
  assert.equal((compact.match(/aria-label="Brugt antal: Pænt tøj"/g) || []).length, 1);
  assert.match(compact, /aria-label="Brugt antal: Dansk kørekort"/);
  assert.match(compact, /aria-label="Brugt antal: slettet"/);
});

test('en gemt vurdering bruger pakkelistens aktuelle antal i tæller og overblik', async t => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  t.after(() => server.close());
  const { default: UsageReview } = await server.ssrLoadModule('/UsageReview.jsx');
  const list = { ...defaultState(), selected: ['Strømper'], quantities: { Strømper: 6 } };
  const markup = renderToStaticMarkup(React.createElement(UsageReview, {
    list, usageReview: { Strømper: { used: 2, brought: 4 } }, onSave: () => true
  }));
  assert.match(markup, /aria-label="Strømper: 2 af 6 brugt"[^>]*>2\/6/);
  assert.match(markup, /2 af 6 medbragte enheder brugt/);
  assert.doesNotMatch(markup, /øjebliksbillede/);
  const reduced = { ...list, quantities: { Strømper: 1 } };
  const invalid = renderToStaticMarkup(React.createElement(UsageReview, {
    list: reduced, usageReview: { Strømper: { used: 2, brought: 4 } }, onSave: () => true
  }));
  assert.match(invalid, /aria-label="Strømper: 2 af 1 brugt"[^>]*>2\/1/);
  assert.match(invalid, /Brugt antal overstiger antallet på pakkelisten/);
  assert.match(invalid, /tæller ikke med i brugsoversigten endnu/);
});
