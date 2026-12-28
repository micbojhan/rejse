import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import {
  addPreDepartureTask, createPreDepartureChecklist, isPreDepartureChecklist,
  MAX_PRE_DEPARTURE_TASK_LENGTH, removePreDepartureTask, resetPreDepartureChecklist,
  setPreDepartureTaskChecked, withPreDepartureSuggestions
} from './preDepartureChecklist.js';

test('standardopgaver er uafhængige for hver rejse og kan afkrydses og genåbnes', () => {
  const first = createPreDepartureChecklist();
  const second = createPreDepartureChecklist();
  assert.ok(isPreDepartureChecklist(first));
  assert.ok(first.some(task => /check ind/i.test(task.label)));
  assert.ok(first.some(task => /døre og vinduer/i.test(task.label)));
  const checked = setPreDepartureTaskChecked(first, first[0].id, true);
  assert.equal(checked[0].checked, true);
  assert.equal(first[0].checked, false);
  assert.equal(second[0].checked, false);
  assert.equal(setPreDepartureTaskChecked(checked, first[0].id, false)[0].checked, false);
});

test('nye hjemmeforslag føjes til tidligere tjeklister uden at ændre deres opgaver', () => {
  const prior = [
    { id: 'home-waste', label: 'Tøm køleskabet og tag skraldet ud', checked: true, custom: false },
    { id: 'custom-1', label: 'VAND planterne en sidste gang', checked: true, custom: true },
    { id: 'custom-2', label: 'Ring til naboen', checked: false, custom: true }
  ];
  const result = withPreDepartureSuggestions(prior);
  assert.deepEqual(result.slice(0, prior.length), prior);
  assert.equal(result.filter(task => task.label.trim().toLocaleLowerCase('da-DK') === 'vand planterne en sidste gang').length, 1);
  for (const label of [
    'Ryd op, så hjemmet er rart at komme hjem til', 'Støvsug',
    'Vask tøj og hæng det til tørre', 'Vask op eller tøm opvaskemaskinen',
    'Rengør køkkenbord og køkkenvask', 'Skift sengetøj',
    'Tjek, at komfur og ovn er slukket', 'Luk vandhaner og tjek for synlige utætheder'
  ]) {
    assert.ok(result.some(task => task.label === label && !task.checked), label);
    assert.ok(createPreDepartureChecklist().some(task => task.label === label), label);
  }
  assert.equal(withPreDepartureSuggestions(result), result);
  assert.equal(prior.length, 3);
  assert.ok(isPreDepartureChecklist(result));
});

test('egne opgaver normaliseres, får unikke ider og kan fjernes uden at fjerne standardopgaver', () => {
  const initial = createPreDepartureChecklist();
  const first = addPreDepartureTask(initial, '  Ring   til naboen  ');
  const second = addPreDepartureTask(first, 'Ring til naboen');
  assert.equal(first.at(-1).label, 'Ring til naboen');
  assert.notEqual(first.at(-1).id, second.at(-1).id);
  assert.ok(isPreDepartureChecklist(second));
  assert.deepEqual(removePreDepartureTask(second, second.at(-1).id), first);
  assert.deepEqual(removePreDepartureTask(initial, initial[0].id), initial);
  assert.throws(() => addPreDepartureTask(initial, '   '));
  assert.throws(() => addPreDepartureTask(initial, 'x'.repeat(MAX_PRE_DEPARTURE_TASK_LENGTH + 1)));
  assert.equal(initial.length + 1, first.length);
});

test('validering afviser ugyldige og dobbelte opgaver, men accepterer en tom liste', () => {
  const task = createPreDepartureChecklist()[0];
  assert.equal(isPreDepartureChecklist([]), true);
  for (const value of [
    null, {}, [null], [task, task], [{ ...task, id: '' }], [{ ...task, label: ' ' }],
    [{ ...task, label: 'x'.repeat(MAX_PRE_DEPARTURE_TASK_LENGTH + 1) }],
    [{ ...task, checked: 'true' }], [{ ...task, custom: 1 }]
  ]) assert.equal(isPreDepartureChecklist(value), false);
});

test('en kopieret rejse bevarer alle opgaver men nulstiller afkrydsninger', () => {
  const initial = addPreDepartureTask(createPreDepartureChecklist(), 'Ring til naboen');
  const checked = initial.map(task => ({ ...task, checked: true }));
  const reset = resetPreDepartureChecklist(checked);
  assert.deepEqual(reset, initial);
  assert.ok(checked.every(task => task.checked));
  assert.notEqual(reset.at(-1), checked.at(-1));
  assert.ok(isPreDepartureChecklist(reset));
});

test('tjeklisten viser tilgængelige kontroller og kun sletning af egne opgaver', async t => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  t.after(() => server.close());
  const { default: PreDepartureChecklist } = await server.ssrLoadModule('/PreDepartureChecklist.jsx');
  const preset = createPreDepartureChecklist();
  const tasks = addPreDepartureTask(setPreDepartureTaskChecked(preset, preset[0].id, true), 'Ring til naboen');
  const html = renderToStaticMarkup(React.createElement(PreDepartureChecklist, { tasks, onSave() { return true; } }));
  assert.match(html, /aria-label="Tjekliste før afrejse"/);
  assert.match(html, /type="checkbox" checked=""/);
  assert.match(html, /aria-label="Fjern Ring til naboen"/);
  assert.doesNotMatch(html, /aria-label="Fjern Lås døre og vinduer"/);
  assert.match(html, /<label for="[^"]+">Tilføj en opgave<\/label>/);
  assert.match(html, /type="submit"[^>]*>Tilføj/);
  assert.match(html, new RegExp(`1/${tasks.length}`));
});
