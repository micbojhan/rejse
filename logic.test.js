import test from 'node:test';
import assert from 'node:assert/strict';
import { csvPreset, handwrittenPreset, importantItems, itemMarkers, personalPreset, personalSuperImportantPreset, subItems } from './data.js';
import { allItems, defaultState, getGroupItems, getGroups, normalizeName, progress, restoreState, restoreWithCsvPreset, restoreWithHandwrittenPreset, restoreWithSuperImportantMigration, serializeState, setItemSelected, setItemSuperImportant } from './logic.js';
import { getFilterCounts, getRelevantItems, prioritizeItems, travelFilters } from './travelFilters.js';

test('rejsefiltre kan kombineres og fremhæver kun kendte, relevante punkter', () => {
  const roots = getGroups(defaultState()).flatMap(group => group.items);
  const validIds = new Set(allItems.map(item => item.id));
  assert.equal(getRelevantItems([], roots), null);
  for (const filter of travelFilters) {
    assert.deepEqual(filter.items.filter(id => !validIds.has(id)), [], filter.label);
    const relevant = getRelevantItems([filter.id], roots);
    assert.deepEqual([...relevant].filter(id => !validIds.has(id)), [], filter.label);
    assert.ok(relevant.has('Pas'));
  }
  const beach = getRelevantItems(['beach'], roots);
  const hiking = getRelevantItems(['hiking'], roots);
  const combined = getRelevantItems(['beach', 'hiking'], roots);
  assert.ok(beach.has('Badetøj'));
  assert.ok(!beach.has('Skihjelm'));
  assert.ok(hiking.has('Vandresko'));
  assert.ok(!hiking.has('Badedyr'));
  assert.ok([...beach, ...hiking].every(id => combined.has(id)));
  assert.ok(getRelevantItems(['ski'], roots).has('Læbepomade med solfaktor'));
  assert.ok(getRelevantItems(['ski'], roots).has('Læbepomade'));
});

test('rejsefiltre sorterer punkter og underpunkter uden at fjerne eller ændre dem', () => {
  const items = [
    { id: 'a', children: [{ id: 'a1' }, { id: 'a2' }] },
    { id: 'b' },
    { id: 'c', children: [{ id: 'c1' }, { id: 'c2' }] }
  ];
  const original = JSON.parse(JSON.stringify(items));
  const result = prioritizeItems(items, new Set(['b', 'c2']));
  assert.deepEqual(result.map(item => item.id), ['b', 'c', 'a']);
  assert.deepEqual(result[1].children.map(item => item.id), ['c2', 'c1']);
  assert.deepEqual(items, original);
  assert.equal(prioritizeItems(items, null), items);
});

test('filterantal tæller hovedpunkter, underpunkter og egne ting samt kombinerede filtre', () => {
  const groups = getGroups({ ...defaultState(), custom: ['Min egen ting'] });
  const roots = groups.flatMap(group => group.items);
  const all = getFilterCounts(groups, null);
  const sun = getFilterCounts(groups, getRelevantItems(['sun'], roots));
  const running = getFilterCounts(groups, getRelevantItems(['running'], roots));
  const combined = getFilterCounts(groups, getRelevantItems(['sun', 'running'], roots));
  assert.deepEqual(all, { highlighted: allItems.length + 1, dimmed: 0 });
  for (const counts of [sun, running, combined]) {
    assert.equal(counts.highlighted + counts.dimmed, all.highlighted);
  }
  assert.ok(combined.highlighted > sun.highlighted);
  assert.ok(combined.highlighted > running.highlighted);
  assert.ok(combined.dimmed < sun.dimmed);
  const withoutCustom = getGroups(defaultState());
  const withoutCustomCounts = getFilterCounts(withoutCustom, getRelevantItems(['sun'], withoutCustom.flatMap(group => group.items)));
  assert.equal(sun.highlighted, withoutCustomCounts.highlighted + 1);
  assert.equal(sun.dimmed, withoutCustomCounts.dimmed);
});

test('løbe- og solferieudstyr findes under relevante filtre uden at ændre eksisterende valg', () => {
  const roots = getGroups(defaultState()).flatMap(group => group.items);
  const running = getRelevantItems(['running'], roots);
  for (const id of ['Løbetøj', 'Løbe-t-shirt', 'Løbebukser', 'Løbesko', 'Løbeur / sportsur', 'Oplader til løbeur / sportsur', 'Løbebælte']) {
    assert.ok(running.has(id), id);
    assert.ok(allItems.some(item => item.id === id), id);
  }
  for (const filter of ['sun', 'charter']) {
    const relevant = getRelevantItems([filter], roots);
    for (const id of ['Solcreme faktor 30', 'Solcreme faktor 50', 'Aftersun', 'Badehåndklæde', 'Solstolhåndklæde', 'Strandparasol']) {
      assert.ok(relevant.has(id), `${filter}: ${id}`);
      assert.ok(allItems.some(item => item.id === id), id);
    }
  }
  const saved = {
    ...defaultState(), selected: ['Sportsur', 'Oplader til sportsur'], superImportant: ['Sportsur'],
    checked: ['Sportsur'], shopping: ['Oplader til sportsur']
  };
  assert.deepEqual(restoreWithCsvPreset(JSON.parse(serializeState(saved))), {
    ...defaultState(), selected: ['Løbeur / sportsur', 'Oplader til løbeur / sportsur'],
    superImportant: ['Løbeur / sportsur'], checked: ['Løbeur / sportsur'],
    shopping: ['Oplader til løbeur / sportsur']
  });
});

test('det personlige forudvalg følger PDF-listen uden at overskrive gemte ændringer', () => {
  const ids = new Set(allItems.map(item => item.id));
  assert.equal(personalPreset.length, 184);
  assert.equal(new Set(personalPreset).size, personalPreset.length);
  assert.deepEqual(personalPreset.filter(id => !ids.has(id)), []);
  assert.equal(new Set(personalSuperImportantPreset).size, personalSuperImportantPreset.length);
  assert.deepEqual(personalSuperImportantPreset.filter(id => !personalPreset.includes(id)), []);
  const state = restoreWithCsvPreset(null);
  assert.deepEqual(state.selected, personalPreset);
  assert.deepEqual(state.superImportant, personalSuperImportantPreset);
  assert.deepEqual(state.checked, []);
  assert.deepEqual(state.shopping, []);
  assert.ok(state.selected.includes('Undertrøjer'));
  assert.ok(!state.selected.includes('Visum og indrejsetilladelse'));
  assert.ok(state.selected.includes('Powerbank'));
  assert.ok(!state.superImportant.includes('Powerbank'));
  assert.ok(state.superImportant.includes('Undertrøjer'));
  const updated = setItemSelected(state, 'Pas', false);
  assert.deepEqual(restoreWithCsvPreset(JSON.parse(serializeState(updated))), updated);
  assert.deepEqual(restoreWithCsvPreset(JSON.parse(serializeState(defaultState()))), defaultState());
});

test('CSV-punkter vælges én gang og punkter fra billederne bliver supervigtige', () => {
  const ids = new Set(allItems.map(item => item.id));
  assert.deepEqual(csvPreset.filter(id => !ids.has(id)), []);
  assert.equal(new Set(csvPreset).size, csvPreset.length);
  const state = restoreWithCsvPreset({
    handwrittenPresetApplied: true, superImportantMigrationApplied: true,
    selected: ['custom:min ting', 'Vaccinationskort'], superImportant: ['custom:min ting', 'Vaccinationskort'],
    checked: ['Pas'], shopping: ['Balsam'], custom: ['Min ting']
  });
  assert.ok(csvPreset.every(id => state.selected.includes(id)));
  assert.ok(handwrittenPreset.every(id => state.selected.includes(id) && state.superImportant.includes(id)));
  assert.ok(state.superImportant.includes('custom:min ting'));
  assert.ok(state.selected.includes('Vaccinationskort'));
  assert.ok(!state.superImportant.includes('Vaccinationskort'));
  assert.deepEqual(state.checked, ['Pas']);
  assert.deepEqual(state.shopping, ['Balsam']);
  const updated = setItemSelected(setItemSuperImportant(state, 'Pas', false), 'Vaccinationskort', false);
  assert.deepEqual(restoreWithCsvPreset(JSON.parse(serializeState(updated))), updated);
  assert.deepEqual(restoreWithCsvPreset(JSON.parse(serializeState(defaultState()))), defaultState());
});

test('eksisterende valgte punkter bliver supervigtige én gang uden at ændre andre markeringer', () => {
  const state = restoreWithSuperImportantMigration({
    handwrittenPresetApplied: true,
    selected: ['Pas', 'Barbermaskine', 'custom:min ting'],
    superImportant: ['Pas'],
    checked: ['Pas', 'Balsam'],
    shopping: ['Barbermaskine'],
    custom: ['Min ting']
  });
  assert.deepEqual(state.superImportant, state.selected);
  assert.deepEqual(state.checked, ['Pas', 'Balsam']);
  assert.deepEqual(state.shopping, ['Barbermaskine']);
  assert.deepEqual(state.custom, ['Min ting']);

  const updated = setItemSuperImportant(state, 'Pas', false);
  assert.deepEqual(restoreWithSuperImportantMigration(JSON.parse(serializeState(updated))), updated);
  assert.deepEqual(restoreWithSuperImportantMigration(JSON.parse(serializeState(defaultState()))), defaultState());
});

test('håndskrevne forudvalg bliver supervigtige ved første indlæsning', () => {
  const state = restoreWithSuperImportantMigration(null);
  assert.deepEqual(state.superImportant, state.selected);
  assert.ok(handwrittenPreset.every(id => state.superImportant.includes(id)));
});

test('supervigtige punkter vælges automatisk og kan nedgraderes eller fravælges', () => {
  let state = setItemSuperImportant(defaultState(), 'Pas', true);
  assert.deepEqual(state.selected, ['Pas']);
  assert.deepEqual(state.superImportant, ['Pas']);
  state = setItemSuperImportant(state, 'Pas', false);
  assert.deepEqual(state.selected, ['Pas']);
  assert.deepEqual(state.superImportant, []);
  state = setItemSuperImportant(state, 'Pas', true);
  state = setItemSelected(state, 'Pas', false);
  assert.deepEqual(state.selected, []);
  assert.deepEqual(state.superImportant, []);
});

test('supervigtige hoved-, under- og egne punkter gemmes og gendannes uden ugyldige valg', () => {
  let state = { ...defaultState(), custom: ['Min ting'] };
  for (const id of ['Barbergrej', 'Barbermaskine', 'custom:min ting']) {
    state = setItemSuperImportant(state, id, true);
  }
  assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
  const restored = restoreState({
    selected: ['custom:balsam', 'Pas'],
    superImportant: ['custom:balsam', 'Pas', 'Pas', 'Balsam', 'ukendt'],
    custom: ['Balsam']
  });
  assert.deepEqual(restored.superImportant, ['Balsam', 'Pas']);
  assert.deepEqual(restoreState({ selected: [], superImportant: ['Pas'] }).superImportant, []);
});

test('alle faste punkter er entydige', () => {
  const names = allItems.map(item => normalizeName(item.name));
  assert.equal(new Set(names).size, names.length);
});

test('vigtigmarkeringer henviser til punkter på listen', () => {
  const ids = new Set(allItems.map(item => item.id));
  assert.deepEqual([...importantItems].filter(id => !ids.has(id)), []);
});

test('punkter fra de håndskrevne lister findes og vælges én gang uden at ændre eksisterende markeringer', () => {
  const ids = new Set(allItems.map(item => item.id));
  assert.deepEqual(handwrittenPreset.filter(id => !ids.has(id)), []);
  assert.equal(new Set(handwrittenPreset).size, handwrittenPreset.length);

  const state = restoreWithHandwrittenPreset({
    selected: ['Pas', 'custom:min ting'], checked: ['Pas'],
    shopping: ['Balsam'], custom: ['Min ting']
  });
  assert.ok(handwrittenPreset.every(id => state.selected.includes(id)));
  assert.equal(state.selected.filter(id => id === 'Pas').length, 1);
  assert.ok(state.selected.includes('custom:min ting'));
  assert.deepEqual(state.checked, ['Pas']);
  assert.deepEqual(state.shopping, ['Balsam']);
  assert.deepEqual(state.custom, ['Min ting']);

  state.selected = state.selected.filter(id => id !== 'Balsam');
  assert.deepEqual(restoreWithHandwrittenPreset(JSON.parse(serializeState(state))), state);
  assert.deepEqual(restoreWithHandwrittenPreset(JSON.parse(serializeState(defaultState()))), defaultState());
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
    superImportant: [],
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
