import test from 'node:test';
import assert from 'node:assert/strict';
import { importantItems, itemMarkers, subItems } from './data.js';
import { allItems, defaultState, getGroupItems, getGroups, normalizeName, progress, restoreState } from './logic.js';

test('alle faste punkter er entydige', () => {
  const names = allItems.map(item => normalizeName(item.name));
  assert.equal(new Set(names).size, names.length);
});

test('vigtigmarkeringer henviser til punkter på listen', () => {
  const ids = new Set(allItems.map(item => item.id));
  assert.deepEqual([...importantItems].filter(id => !ids.has(id)), []);
});

test('underpunkter vises under deres hovedpunkt og tæller hver især med i fremgangen', () => {
  const state = defaultState();
  state.checked = ['Barbergrej', 'Barbermaskine', 'Ipren (ibuprofen)'];
  state.selected = ['Barbergrej', 'Barbermaskine', 'Ipren (ibuprofen)', 'Barberskraber'];
  const groups = getGroups(state);
  const barbergrej = groups.flatMap(group => group.items).find(item => item.id === 'Barbergrej');
  assert.deepEqual(barbergrej.children.map(item => item.id), subItems.Barbergrej);
  assert.equal(groups.flatMap(getGroupItems).filter(item => item.id === 'Barberskraber').length, 1);
  assert.equal(progress(state).completed, 3);
  assert.equal(progress(state).total, 4);
});

test('gamle og nye markeringer bevares uafhængigt af hovedpunkter', () => {
  const state = restoreState({
    checked: ['Barbergrej', 'Barbermaskine', 'custom:chips'],
    shopping: ['Smertestillende', 'Ipren (ibuprofen)', 'custom:chips'],
    custom: ['Chips']
  });
  assert.deepEqual(state.checked, ['Barbergrej', 'Barbermaskine', 'Chips']);
  assert.deepEqual(state.shopping, ['Smertestillende', 'Ipren (ibuprofen)', 'Chips']);
  assert.deepEqual(state.custom, []);
});

test('flyttede punkter bevarer markeringer og vises under beslægtede hovedpunkter', () => {
  const state = restoreState({
    checked: ['Skægolie', 'Mundskyl', 'Bleer', 'Ski'],
    shopping: ['Skægolie', 'Mundskyl', 'Bleer', 'Ski']
  });
  assert.deepEqual(state.checked, ['Skægolie', 'Mundskyl', 'Bleer', 'Ski']);
  assert.deepEqual(state.shopping, state.checked);

  const groups = getGroups(state);
  for (const [category, parent, child] of [
    ['toiletries', 'Barbergrej', 'Skægolie'],
    ['toiletries', 'Mundpleje', 'Mundskyl'],
    ['family', 'Puslegrej', 'Bleer'],
    ['outdoor', 'Skiudstyr', 'Ski']
  ]) {
    const item = groups.find(group => group.id === category).items.find(item => item.id === parent);
    assert.ok(item.children.some(item => item.id === child));
    assert.ok(!state.checked.includes(parent));
  }
  assert.equal(progress(state).completed, 4);
});

test('et tilføjet kildepunkt bevarer eksisterende egne markeringer', () => {
  const state = restoreState({
    checked: ['Barbergrej', 'custom:aftershave'],
    shopping: ['custom:aftershave', 'Prævention'],
    custom: ['Aftershave']
  });
  assert.deepEqual(state.checked, ['Barbergrej', 'Aftershave']);
  assert.deepEqual(state.shopping, ['Aftershave', 'Prævention']);
  assert.deepEqual(state.custom, []);
  const group = getGroups(state).find(category => category.id === 'toiletries');
  assert.ok(group.items.find(item => item.id === 'Barbergrej').children.some(item => item.id === 'Aftershave'));
});

test('nye kildepunkter grupperes og et tidligere eget punkt bevarer alle markeringer', () => {
  const state = restoreState({
    selected: ['custom:kontaktlinseetui'],
    checked: ['custom:kontaktlinseetui'],
    shopping: ['custom:kontaktlinseetui'],
    custom: ['Kontaktlinseetui']
  });
  assert.deepEqual(state.selected, ['Kontaktlinseetui']);
  assert.deepEqual(state.checked, ['Kontaktlinseetui']);
  assert.deepEqual(state.shopping, ['Kontaktlinseetui']);
  assert.deepEqual(state.custom, []);

  const groups = getGroups(state);
  for (const [category, parent, child] of [
    ['toiletries', 'Kontaktlinser og rensevæske', 'Kontaktlinseetui'],
    ['electronics', 'Computer eller tablet og oplader', 'HDMI-adapter'],
    ['beach', 'Snorkel og dykkermaske', 'Svømmefødder'],
    ['car', 'Reservehjul og donkraft', 'Hjulnøgle']
  ]) {
    const item = groups.find(group => group.id === category).items.find(item => item.id === parent);
    assert.ok(item.children.some(item => item.id === child));
  }
});

test('nye punkter fra billederne grupperes og bevarer tidligere egne markeringer', () => {
  const state = restoreState({
    selected: ['Pas', 'custom:brystpumpe'],
    checked: ['Pas', 'custom:brystpumpe'],
    shopping: ['custom:brystpumpe'],
    custom: ['Brystpumpe']
  });
  assert.deepEqual(state.selected, ['Pas', 'Brystpumpe']);
  assert.deepEqual(state.checked, ['Pas', 'Brystpumpe']);
  assert.deepEqual(state.shopping, ['Brystpumpe']);
  assert.deepEqual(state.custom, []);

  const groups = getGroups(state);
  for (const [category, parent, child] of [
    ['holidayhome', 'Køkkengrej', 'Ostehøvl'],
    ['holidayhome', 'Sengetøj', 'Dynebetræk'],
    ['outdoor', 'Skiudstyr', 'Rygskjold til ski'],
    ['health', 'Førstehjælpssæt', 'Elastikbind']
  ]) {
    const item = groups.find(group => group.id === category).items.find(item => item.id === parent);
    assert.ok(item.children.some(item => item.id === child));
  }
});

test('nye apotekspunkter kan pakkes og sættes på indkøbslisten uafhængigt', () => {
  const state = restoreState({
    checked: ['Medicin mod diarré', 'custom:stoppende diarrémiddel'],
    shopping: ['custom:stoppende diarrémiddel', 'Forebyggende diarrémiddel'],
    custom: ['Stoppende diarrémiddel']
  });
  assert.deepEqual(state.checked, ['Medicin mod diarré', 'Stoppende diarrémiddel']);
  assert.deepEqual(state.shopping, ['Stoppende diarrémiddel', 'Forebyggende diarrémiddel']);
  assert.deepEqual(state.custom, []);
  const group = getGroups(state).find(category => category.id === 'health');
  const diarrhoea = group.items.find(item => item.id === 'Medicin mod diarré');
  assert.deepEqual(diarrhoea.children.map(item => item.id), [
    'Forebyggende diarrémiddel', 'Stoppende diarrémiddel'
  ]);
});

test('symbolmarkerede punkter findes på listen', () => {
  const ids = new Set(allItems.map(item => item.id));
  assert.deepEqual(Object.keys(itemMarkers).filter(id => !ids.has(id)), []);
});

test('kun valgte punkter, også egne punkter, tæller med i fremgangen', () => {
  const state = defaultState();
  state.custom = ['Min ting'];
  state.checked = ['Pas', 'Bleer', 'custom:min ting'];
  state.selected = ['Pas', 'custom:min ting', 'Balsam'];
  const result = progress(state);
  assert.equal(result.completed, 2);
  assert.equal(result.total, 3);
  assert.equal(result.percent, Math.round(2 / 3 * 100));
  assert.ok(getGroups(state).some(group => group.id === 'family' && getGroupItems(group).some(item => item.id === 'Bleer')));
});

test('gamle rejsevalg fjernes uden at miste gemte punkter', () => {
  const state = restoreState({
    destination: 'Italien', duration: 'day', travelers: ['baby'], plans: ['beach'],
    checked: ['Pas', 'Pas', 'unknown', 'custom:egen ting'],
    shopping: ['Bleer'],
    custom: ['  Egen  ting ', 'egen ting', 'Pas', '', 42]
  });
  assert.deepEqual(state, {
    selected: ['Pas', 'custom:egen ting', 'Bleer'],
    checked: ['Pas', 'custom:egen ting'],
    shopping: ['Bleer'],
    custom: ['Egen ting']
  });
});

test('ældre pakkede, indkøbsmarkerede og egne punkter bliver valgt ved opgradering', () => {
  const state = restoreState({
    checked: ['Pas', 'custom:chips'],
    shopping: ['Balsam'],
    custom: ['Chips', 'Min ting']
  });
  assert.deepEqual(state.selected, ['Pas', 'Chips', 'Balsam', 'custom:min ting']);
  assert.deepEqual(state.checked, ['Pas', 'Chips']);
  assert.deepEqual(state.shopping, ['Balsam']);
  assert.deepEqual(state.custom, ['Min ting']);
});

test('fravalgte punkters markeringer gemmes uden at tælle med i fremgangen', () => {
  const state = restoreState({
    selected: ['Balsam'],
    checked: ['Pas', 'Balsam'],
    shopping: ['Pas'],
    custom: []
  });
  assert.deepEqual(state.selected, ['Balsam']);
  assert.deepEqual(state.checked, ['Pas', 'Balsam']);
  assert.deepEqual(state.shopping, ['Pas']);
  assert.deepEqual(progress(state), { completed: 1, total: 1, percent: 100 });
  assert.deepEqual(restoreState({ ...state, selected: [] }).selected, []);
});

test('standardtilstand returneres ved ugyldige data', () => {
  assert.deepEqual(restoreState(null), defaultState());
  assert.deepEqual(restoreState([]), defaultState());
});

test('indkøbsliste gendannes sikkert og ældre gemte lister bevares', () => {
  const old = restoreState({ checked: ['Pas'], custom: ['Min ting'] });
  assert.deepEqual(old.checked, ['Pas']);
  assert.deepEqual(old.shopping, []);
  const state = restoreState({ shopping: ['Balsam', 'Balsam', 'custom:min ting', 'unknown'], custom: ['Min ting'] });
  assert.deepEqual(state.shopping, ['Balsam', 'custom:min ting']);
});

test('et eget punkt, der tilføjes til standardlisten, bevarer begge markeringer', () => {
  const state = restoreState({
    custom: ['  Balsam  '], checked: ['custom:balsam'],
    shopping: ['custom:balsam', 'Balsam']
  });

  assert.deepEqual(state.custom, []);
  assert.deepEqual(state.checked, ['Balsam']);
  assert.deepEqual(state.shopping, ['Balsam']);
});

test('omdøbte standardpunkter bevarer gemte markeringer', () => {
  const state = restoreState({ checked: ['Hårprodukter'], shopping: ['Hårprodukter'] });
  assert.deepEqual(state.checked, ['Hårprodukter (hårvoks, saltvandsspray og hårlak)']);
  assert.deepEqual(state.shopping, ['Hårprodukter (hårvoks, saltvandsspray og hårlak)']);
});
