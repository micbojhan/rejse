import test from 'node:test';
import assert from 'node:assert/strict';
import { additionalCategoryItems, additionalSubItems, categories, csvPreset, defaultImportantItems, handwrittenPreset, importantItems, itemMarkers, personalPreset, personalSuperImportantPreset, subItems } from './data.js';
import { categorySections } from './categorySections.js';
import { csvColumnFilters } from './csvLists.js';
import { allItems, clearAllPackedQuantities, deduplicateGroups, defaultState, getGroupItems, getGroupSections, getGroups, getItemBagAllocations, getShoppingItems, normalizeName, progress, restoreItemPackedAllocations, restoreState, restoreWithCsvPreset, restoreWithHandwrittenPreset, restoreWithPhotoPreset, restoreWithSuperImportantMigration, searchGroups, serializeState, setItemBag, setItemBagPackedQuantity, setItemBagQuantity, setItemPackedQuantity, setItemQuantity, setItemSelected, setItemSuperImportant, synchronizeCheckedQuantity } from './logic.js';

test('legacy bag assignments remain intact, including the combined legacy label', () => {
  const legacy = restoreState({ selected: ['Pas'], checked: ['Pas'], quantities: { Pas: 3 }, bags: { Pas: 'both-suitcases' } });
  assert.deepEqual(getItemBagAllocations(legacy, 'Pas'), {
    allocations: { 'both-suitcases': { quantity: 3, packed: 3 } },
    unassigned: { quantity: 0, packed: 0 }
  });
  assert.equal(legacy.bagAllocations, undefined);
  assert.deepEqual(restoreState(JSON.parse(serializeState(legacy))), legacy);
  const snapshot = getItemBagAllocations(legacy, 'Pas');
  assert.deepEqual(restoreItemPackedAllocations(synchronizeCheckedQuantity(legacy, 'Pas', false), 'Pas', snapshot), legacy);
});

test('independent bag quantities and packing preserve an unassigned remainder', () => {
  let state = setItemQuantity(defaultState(), 'Pas', 5);
  state = setItemBagQuantity(state, 'Pas', 'suitcase', 2);
  state = setItemBagQuantity(state, 'Pas', 'backpack', 2);
  state = setItemBagPackedQuantity(state, 'Pas', 'suitcase', 1);
  state = setItemBagPackedQuantity(state, 'Pas', 'backpack', 2);
  assert.deepEqual(getItemBagAllocations(state, 'Pas'), {
    allocations: { suitcase: { quantity: 2, packed: 1 }, backpack: { quantity: 2, packed: 2 } },
    unassigned: { quantity: 1, packed: 0 }
  });
  assert.equal(state.packedQuantities.Pas, 3);
  assert.deepEqual(state.checked, []);
  assert.throws(() => setItemBagQuantity(state, 'Pas', 'suitcase', 0), RangeError);
  assert.throws(() => setItemBagQuantity(state, 'Pas', 'backpack', 4), RangeError);
  assert.throws(() => setItemBagPackedQuantity(state, 'Pas', 'suitcase', 3), RangeError);
  assert.throws(() => setItemQuantity(state, 'Pas', 3), RangeError);
  assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
  state = setItemBagPackedQuantity(state, 'Pas', 'suitcase', 0);
  state = setItemBagQuantity(state, 'Pas', 'suitcase', 1);
  state = setItemQuantity(state, 'Pas', 3);
  assert.equal(getItemBagAllocations(state, 'Pas').unassigned.quantity, 0);
});

test('global packing, exact undo and clear retain planned allocations', () => {
  let state = setItemQuantity(defaultState(), 'Pas', 5);
  state = setItemBagQuantity(state, 'Pas', 'suitcase', 2);
  state = setItemBagQuantity(state, 'Pas', 'backpack', 2);
  state = setItemBagPackedQuantity(state, 'Pas', 'suitcase', 1);
  state = setItemPackedQuantity(state, 'Pas', 2);
  const snapshot = getItemBagAllocations(state, 'Pas');
  assert.equal(snapshot.unassigned.packed, 1);
  const packed = synchronizeCheckedQuantity(state, 'Pas', true);
  assert.deepEqual(packed.checked, ['Pas']);
  assert.equal(getItemBagAllocations(packed, 'Pas').allocations.backpack.packed, 2);
  const unpacked = synchronizeCheckedQuantity(packed, 'Pas', false);
  assert.equal(getItemBagAllocations(unpacked, 'Pas').allocations.suitcase.packed, 0);
  assert.deepEqual(restoreItemPackedAllocations(unpacked, 'Pas', snapshot), state);
  assert.deepEqual(restoreItemPackedAllocations(packed, 'Pas', snapshot), state);
  assert.deepEqual(clearAllPackedQuantities(packed), unpacked);
  assert.throws(() => restoreItemPackedAllocations(setItemQuantity(unpacked, 'Pas', 6), 'Pas', snapshot), RangeError);
  assert.deepEqual(restoreState(JSON.parse(serializeState(packed))), packed);
  assert.deepEqual(restoreState(JSON.parse(serializeState(unpacked))), unpacked);
});

test('changing global counts cannot erase packed bag allocations', () => {
  let state = setItemQuantity(defaultState(), 'Pas', 4);
  state = setItemBagQuantity(state, 'Pas', 'suitcase', 2);
  state = setItemBagPackedQuantity(state, 'Pas', 'suitcase', 1);
  state = setItemPackedQuantity(state, 'Pas', 2);
  assert.throws(() => setItemQuantity(state, 'Pas', 2), RangeError);
  state = setItemBag(state, 'Pas', 'backpack');
  assert.deepEqual(getItemBagAllocations(state, 'Pas'), {
    allocations: { backpack: { quantity: 4, packed: 2 } }, unassigned: { quantity: 0, packed: 0 }
  });
});
import { cycleTopicFilter, exclusionFilters, focusFilters, getExcludedItems, getFilterCounts, getItemsForRelevance, getRelevantItems, isItemRelevant, personFilters, topicFilters, travelFilters } from './travelFilters.js';
import { sourceLists } from './sourceLists.js';
import { loadTripStore } from './trips.js';

test('hjemmeopgaver kan findes og vælges i kategorien inden afrejse', () => {
  const names = [
    'Tøm køleskabet', 'Vand planterne en sidste gang',
    'Ryd op, så hjemmet er rart at komme hjem til', 'Støvsug',
    'Vask tøj og hæng det til tørre', 'Vask op eller tøm opvaskemaskinen',
    'Rengør køkkenbord og køkkenvask', 'Skift sengetøj',
    'Tjek, at komfur og ovn er slukket', 'Luk vandhaner og tjek for synlige utætheder'
  ];
  const groups = getGroups(defaultState());
  const section = getGroupSections(groups.find(group => group.id === 'home')).find(entry => entry.title === 'Hjemmet før afrejse');
  for (const name of names) {
    assert.ok(section.items.some(item => item.id === name), name);
    assert.equal(allItems.filter(item => item.id === name).length, 1, name);
    assert.ok(searchGroups(groups, name).flatMap(getGroupItems).some(item => item.id === name), name);
  }
  const state = { ...defaultState(), selected: names, checked: ['Støvsug'] };
  assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
});

test('downloadpåmindelser til Spotify og HBO kan findes og vælges hver for sig', () => {
  const names = ['Download lydbøger fra Spotify', 'Download podcast fra Spotify', 'Download serier fra HBO'];
  const groups = getGroups(defaultState());
  const parent = groups.find(group => group.id === 'home').items.find(item => item.id === 'Download musik, podcasts og lydbøger');
  for (const name of names) {
    assert.ok(parent.children.some(item => item.id === name), name);
    assert.equal(allItems.filter(item => item.id === name).length, 1, name);
    assert.ok(searchGroups(groups, name).flatMap(getGroupItems).some(item => item.id === name), name);
  }
  const state = { ...defaultState(), selected: names, checked: [names[0]] };
  assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
});

test('inde- og udendørstermometer er separat fra medicinsk termometer', () => {
  const name = 'Inde- og udendørstermometer (temperaturmåler)';
  const groups = getGroups(defaultState());
  for (const id of ['electronics', 'holidayhome']) {
    assert.ok(getGroupItems(groups.find(group => group.id === id)).some(item => item.id === name), id);
  }
  assert.ok(getGroupItems(groups.find(group => group.id === 'health')).some(item => item.id === 'Termometer'));
  assert.equal(allItems.filter(item => item.id === name).length, 1);
  assert.ok(searchGroups(groups, 'temperaturmåler').flatMap(getGroupItems).some(item => item.id === name));
  assert.ok(getRelevantItems(['holidayhome'], groups.flatMap(group => group.items)).has(name));
  const state = { ...defaultState(), selected: [name, 'Termometer'], checked: [name] };
  assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
});

test('nøgler, nøglebrik og forberedelser til nøglebundt og pung kan vælges', () => {
  const groups = getGroups(defaultState());
  const keys = groups.find(group => group.id === 'documents').items.find(item => item.id === 'Nøgler');
  assert.ok(keys.children.some(item => item.id === 'Nøglebrik'));
  const names = [
    'Nøgler', 'Nøglebrik', 'Giv en ekstranøgle til en du stoler på',
    'Fjern nøgler, du ikke skal bruge på ferien, fra nøglebundtet',
    'Fjern ting, du ikke skal bruge på ferien, fra pungen'
  ];
  const home = groups.find(group => group.id === 'home');
  const sections = getGroupSections(home);
  for (const name of names) {
    assert.equal(allItems.filter(item => item.id === name).length, 1, name);
    assert.ok(searchGroups(groups, name).flatMap(getGroupItems).some(item => item.id === name), name);
  }
  for (const name of names.slice(3)) {
    assert.ok(sections.find(section => section.title === 'Nøgler og pung').items.some(item => item.id === name), name);
  }
  const state = { ...defaultState(), selected: names, checked: ['Nøglebrik'] };
  assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
});

test('smartwatch og oplader kan findes og vælges hver for sig', () => {
  const groups = getGroups(defaultState());
  const electronics = groups.find(group => group.id === 'electronics');
  const watch = electronics.items.find(item => item.id === 'Smartwatch');
  const charging = electronics.items.find(item => item.id === 'Strøm og opladning');
  assert.ok(watch.children.some(item => item.id === 'Oplader til smartwatch'));
  assert.ok(charging.children.some(item => item.id === 'Oplader til smartwatch'));
  for (const name of ['Smartwatch', 'Oplader til smartwatch']) {
    assert.equal(allItems.filter(item => item.id === name).length, 1, name);
    assert.ok(searchGroups(groups, name).flatMap(getGroupItems).some(item => item.id === name), name);
  }
  const state = { ...defaultState(), selected: ['Smartwatch', 'Oplader til smartwatch'], checked: ['Smartwatch'] };
  assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
});

test('kaffe og kaffeudstyr findes og kan vælges hver for sig', () => {
  const names = ['Kaffe', 'Kaffefiltre', 'Kaffetragt', 'Kaffekande', 'AeroPress', 'Stempelkande', 'Kaffekværn', 'Kaffekop'];
  const groups = getGroups(defaultState());
  const holidayHome = groups.find(group => group.id === 'holidayhome');
  const items = getGroupItems(holidayHome);
  const relevant = getRelevantItems(['holidayhome'], groups.flatMap(group => group.items));
  for (const name of names) {
    assert.ok(items.some(item => item.id === name), name);
    assert.equal(allItems.filter(item => item.id === name).length, 1, name);
    assert.ok(relevant.has(name), name);
    assert.ok(searchGroups(groups, name).flatMap(getGroupItems).some(item => item.id === name), name);
  }
  const state = { ...defaultState(), selected: names, checked: ['AeroPress'] };
  assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
});

test('Imodium Plus og HUSK Mavebalance kan findes og gemmes', () => {
  const groups = getGroups(defaultState());
  const health = groups.find(group => group.id === 'health');
  for (const [parent, name] of [
    ['Medicin mod diarré', 'Imodium Plus'],
    ['Kosttilskud', 'HUSK (psyllium) Mavebalance']
  ]) {
    assert.ok(health.items.find(item => item.id === parent).children.some(item => item.id === name), name);
    assert.equal(allItems.filter(item => item.id === name).length, 1, name);
    assert.ok(searchGroups(groups, name).flatMap(getGroupItems).some(item => item.id === name), name);
  }
  const state = { ...defaultState(), selected: ['Imodium Plus', 'HUSK (psyllium) Mavebalance'], checked: ['Imodium Plus'] };
  assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
});

test('ADHD-medicin kan findes og gemmes under personlig medicin', () => {
  const groups = getGroups(defaultState());
  for (const id of ['health', 'handbag']) {
    const medicine = groups.find(group => group.id === id).items.find(item => item.id === 'Personlig medicin');
    assert.ok(medicine.children.some(item => item.id === 'ADHD-medicin'), id);
  }
  assert.ok(searchGroups(groups, 'adhd').flatMap(getGroupItems).some(item => item.id === 'ADHD-medicin'));
  const state = { ...defaultState(), selected: ['ADHD-medicin'], checked: ['ADHD-medicin'] };
  assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
});

test('vitaminer og jern kan findes og vælges hver for sig', () => {
  const names = ['D-vitamin', 'C-vitamin', 'Jern'];
  const groups = getGroups(defaultState());
  const vitamins = groups.find(group => group.id === 'health').items.find(item => item.id === 'Vitaminer');
  for (const name of names) {
    assert.ok(vitamins.children.some(item => item.id === name), name);
    assert.equal(allItems.filter(item => item.id === name).length, 1, name);
    assert.ok(searchGroups(groups, name).flatMap(getGroupItems).some(item => item.id === name), name);
  }
  const state = { ...defaultState(), selected: names, checked: ['D-vitamin'] };
  assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
});

test('nye pakketing og eksisterende alternativer findes i de relevante grupper', () => {
  const expected = {
    clothes: ['Fleece-vest'],
    winter: ['Fleece-vest'],
    toiletries: ['Barbermaskine', 'Oplader til barbermaskine', 'Læbepomade', 'Læbepomade med solfaktor'],
    documents: ['Drikkepenge', 'Småmønter (håndører)', 'Små sedler'],
    electronics: ['Løbeur / sportsur', 'Oplader til løbeur / sportsur', 'Oplader til barbermaskine'],
    holidayhome: ['Pude'],
    health: ['Næsespray'],
    handbag: ['Lille instrument']
  };
  const groups = getGroups(defaultState());
  for (const [groupId, names] of Object.entries(expected)) {
    const group = groups.find(entry => entry.id === groupId);
    const ids = getGroupItems(group).map(item => item.id);
    for (const name of names) assert.ok(ids.includes(name), `${groupId}: ${name}`);
  }
  for (const [groupId, sectionTitle, name] of [
    ['winter', 'Varmt tøj', 'Fleece-vest'],
    ['holidayhome', 'Søvn og bad', 'Pude'],
    ['handbag', 'Spil og underholdning', 'Lille instrument']
  ]) {
    const section = getGroupSections(groups.find(group => group.id === groupId)).find(entry => entry.title === sectionTitle);
    assert.ok(section.items.some(item => item.id === name), name);
  }
  const roots = groups.flatMap(group => group.items);
  for (const [filter, name] of [['ski', 'Fleece-vest'], ['hiking', 'Fleece-vest'], ['holidayhome', 'Pude']]) {
    assert.ok(getRelevantItems([filter], roots).has(name), `${filter}: ${name}`);
  }
  const names = ['Fleece-vest', 'Oplader til barbermaskine', 'Drikkepenge', 'Småmønter (håndører)', 'Små sedler', 'Pude', 'Lille instrument'];
  for (const name of names) {
    assert.equal(allItems.filter(item => item.id === name).length, 1, name);
    assert.ok(searchGroups(groups, name).flatMap(getGroupItems).some(item => item.id === name), name);
  }
  const state = { ...defaultState(), selected: names, checked: ['Pude'] };
  assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
});

test('nye adaptere, trænings- og strandting findes og passer til deres filtre', () => {
  const expected = {
    electronics: ['USB-C-til-jack-adapter', 'Lightning-til-jack-adapter'],
    outdoor: ['Træningselastik', 'Massagebold'],
    beach: ['Antidugmiddel til dykkermaske', 'Ekstra maskestrop til dykkermaske'],
    handbag: ['Køleelementer']
  };
  const groups = getGroups(defaultState());
  for (const [groupId, names] of Object.entries(expected)) {
    const items = getGroupItems(groups.find(group => group.id === groupId));
    for (const name of names) assert.ok(items.some(item => item.id === name), `${groupId}: ${name}`);
  }
  const roots = groups.flatMap(group => group.items);
  for (const [filter, names] of [
    ['hand-luggage', expected.electronics],
    ['running', expected.outdoor],
    ['sun', [...expected.beach, ...expected.handbag]],
    ['topic-water-sports', expected.beach]
  ]) {
    const relevant = getRelevantItems([filter], roots);
    for (const name of names) assert.ok(relevant.has(name), `${filter}: ${name}`);
  }
  const names = Object.values(expected).flat();
  const original = { ...defaultState(), selected: ['Pas', ...names], checked: ['Pas'] };
  assert.deepEqual(restoreState(JSON.parse(serializeState(original))), original);
});

test('høretelefontyper og tilbehør kan vælges hver for sig og findes i relevante filtre', () => {
  const names = [
    'Støjreducerende headset', 'In-ear-høretelefoner (fx AirPods eller EarPods)',
    'Lydkabel til høretelefoner', 'Flyadapter til høretelefoner',
    'Opladningsetui til in-ear-høretelefoner', 'Ekstra ørepropper til in-ear-høretelefoner',
    'Høretelefoner med kabel (fx til museum)'
  ];
  const groups = getGroups(defaultState());
  const headphones = groups.find(group => group.id === 'electronics').items.find(item => item.id === 'Høretelefoner');
  for (const name of names) assert.ok(headphones.children.some(child => child.id === name), name);
  const roots = groups.flatMap(group => group.items);
  for (const filter of ['hand-luggage', 'city', 'topic-electronics']) {
    const relevant = getRelevantItems([filter], roots);
    for (const name of names) assert.ok(relevant.has(name), `${filter}: ${name}`);
  }
  const original = { ...defaultState(), selected: ['Pas', ...names], checked: ['Pas', names[0]] };
  assert.deepEqual(restoreState(JSON.parse(serializeState(original))), original);
  const search = searchGroups(groups, 'AirPods');
  assert.ok(search.flatMap(getGroupItems).some(item => item.id === names[1]));
  const museumSearch = searchGroups(groups, 'museum');
  assert.ok(museumSearch.flatMap(getGroupItems).some(item => item.id === names[6]));
});

test('nye pakkepunkter kan vælges, gendannes og findes under relevante kategorier og filtre', () => {
  const groups = getGroups(defaultState());
  const expected = {
    outdoor: ['Tidtagningschip til motionsløb'],
    electronics: ['USB-oplader med flere porte', 'Bluetooth-sender til flyets underholdningssystem'],
    handbag: ['Kuffertrem', 'Regnovertræk til kuffert'],
    health: ['Høreapparat', 'Batterier til høreapparat', 'CPAP-maskine og tilbehør'],
    family: ['Flaskerenser til sutteflasker']
  };
  for (const [groupId, names] of Object.entries(expected)) {
    const ids = new Set(getGroupItems(groups.find(group => group.id === groupId)).map(item => item.id));
    for (const name of names) assert.ok(ids.has(name), `${groupId}: ${name}`);
  }
  const names = Object.values(expected).flat();
  const restored = restoreState(JSON.parse(serializeState({ ...defaultState(), selected: names })));
  assert.deepEqual(restored.selected, names);
  const roots = groups.flatMap(group => group.items);
  for (const [filter, items] of [
    ['running', expected.outdoor],
    ['topic-electronics', expected.electronics],
    ['topic-health', expected.health],
    ['family-holiday', expected.family]
  ]) {
    const relevant = getRelevantItems([filter], roots);
    for (const item of items) assert.ok(relevant.has(item), `${filter}: ${item}`);
  }
  const excluded = getExcludedItems(['running', 'health', 'children'], roots);
  for (const item of [...expected.outdoor, ...expected.health, ...expected.family]) {
    assert.ok(excluded.has(item), item);
  }
});

test('gentagne punkter kan vises én gang uden at miste punkter eller underpunkter', () => {
  const list = { ...defaultState(), custom: ['Min ting'] };
  const groups = getGroups(list);
  const original = structuredClone(groups);
  const selectableIds = entries => entries.flatMap(group => group.items.flatMap(item => [
    ...(item.searchContext ? [] : [item.id]), ...(item.children || []).map(child => child.id)
  ]));
  const before = selectableIds(groups);
  const compact = deduplicateGroups(groups);
  const after = selectableIds(compact);
  assert.ok(before.length > new Set(before).size);
  assert.equal(after.length, new Set(after).size);
  assert.deepEqual(new Set(after), new Set(before));
  assert.deepEqual(groups, original);
  assert.ok(compact.find(group => group.id === 'clothes').items.some(item => item.id === 'Shorts' && !item.searchContext));
  assert.equal(after.filter(id => id === 'Shorts').length, 1);

  const search = searchGroups(groups, 'strand');
  const searchBefore = selectableIds(search);
  const searchAfter = selectableIds(deduplicateGroups(search));
  assert.deepEqual(new Set(searchAfter), new Set(searchBefore));
  assert.equal(searchAfter.length, new Set(searchAfter).size);
});

test('emneknappen skifter mellem fremhævet, nedtonet og neutral uden at ændre andre filtre', () => {
  const topic = topicFilters.find(filter => filter.exclusionId === 'camping');
  const roots = getGroups(defaultState()).flatMap(group => group.items);
  const initial = { activeFilters: ['man'], excludedFilters: ['pets'] };

  const highlighted = cycleTopicFilter(topic, initial.activeFilters, initial.excludedFilters);
  assert.deepEqual(highlighted, { activeFilters: ['man', topic.id], excludedFilters: ['pets'] });
  assert.ok(getRelevantItems(highlighted.activeFilters, roots, highlighted.excludedFilters).has('Telt'));

  const dimmed = cycleTopicFilter(topic, highlighted.activeFilters, highlighted.excludedFilters);
  assert.deepEqual(dimmed, { activeFilters: ['man'], excludedFilters: ['pets', 'camping'] });
  assert.ok(!getRelevantItems(dimmed.activeFilters, roots, dimmed.excludedFilters).has('Telt'));

  const neutral = cycleTopicFilter(topic, dimmed.activeFilters, dimmed.excludedFilters);
  assert.deepEqual(neutral, initial);
  assert.deepEqual(cycleTopicFilter(topic, neutral.activeFilters, neutral.excludedFilters), highlighted);
});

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
  const beach = getRelevantItems(['sun'], roots);
  const hiking = getRelevantItems(['hiking'], roots);
  const combined = getRelevantItems(['sun', 'hiking'], roots);
  assert.ok(beach.has('Badetøj'));
  assert.ok(!beach.has('Skihjelm'));
  assert.ok(hiking.has('Vandresko'));
  assert.ok(!hiking.has('Badedyr'));
  assert.ok([...beach, ...hiking].every(id => combined.has(id)));
  assert.ok(getRelevantItems(['ski'], roots).has('Læbepomade med solfaktor'));
  assert.ok(getRelevantItems(['ski'], roots).has('Læbepomade'));
});

test('overlappende rejsetyper er samlet uden at miste deres forslag', () => {
  const roots = getGroups(defaultState()).flatMap(group => group.items);
  assert.equal(travelFilters.length, 15);
  assert.equal(new Set(travelFilters.map(filter => filter.id)).size, travelFilters.length);
  for (const filter of travelFilters) {
    assert.equal(new Set(filter.items).size, filter.items.length, filter.id);
  }
  const examples = [
    ['sun', ['Badetøj', 'Badedyr', 'Dykkerudstyr og logbog', 'Pæne sko', 'Tjek transfer til hotellet']],
    ['city', ['Billetter til seværdigheder', 'Vabelplastre']],
    ['study-trip', ['Studiekort', 'Kuglepen']],
    ['weekend', ['Ekstra tøj i håndbagagen', 'Pakkeposer']],
    ['business', ['Adgangskort til arbejde', 'Tøjpose til jakkesæt', 'Ekstern SSD', 'Vaskemiddel til tøj']]
  ];
  for (const [filter, expected] of examples) {
    const relevant = getRelevantItems([filter], roots);
    for (const id of expected) assert.ok(relevant.has(id), `${filter}: ${id}`);
  }
  const tentHiking = getRelevantItems(['hiking', 'camping-holiday'], roots);
  for (const id of ['Vandresko', 'Telt', 'Teltpløkker', 'Lappegrej til telt', 'Sovepose',
    'Liggeunderlag', 'Lappegrej til liggeunderlag', 'Turkøkken og brændstof',
    'Spisegrej til turen', 'Turmad', 'Vandrensning', 'Tændstikker eller lighter',
    'Drybag', 'Toiletpapir', 'Affaldsposer']) {
    assert.ok(tentHiking.has(id), id);
  }
  assert.ok(!getRelevantItems(['hiking'], roots).has('Telt'));
  assert.ok(!getRelevantItems(['camper'], roots).has('Telt'));
});

test('storbyferie er uafhængig af studie- og arbejdsrejse og kan kombineres med dem', () => {
  const state = { ...defaultState(), selected: ['Pas'], checked: ['Pas'], shopping: ['Pas'] };
  const original = structuredClone(state);
  const roots = getGroups(state).flatMap(group => group.items);
  const city = getRelevantItems(['city'], roots);
  assert.equal(travelFilters.find(filter => filter.id === 'city').label, 'Storbyferie');
  assert.ok(city.has('Billetter til seværdigheder'));
  assert.ok(!city.has('Studiekort'));
  assert.ok(!city.has('Adgangskort til arbejde'));
  const combined = getRelevantItems(['city', 'study-trip', 'business'], roots);
  assert.ok(combined.has('Billetter til seværdigheder'));
  assert.ok(combined.has('Studiekort'));
  assert.ok(combined.has('Adgangskort til arbejde'));
  assert.deepEqual(state, original);
});

test('Ultimate packing list dækker kildens punkter uden at vælge eller udvide andre ting', () => {
  const expected = {
    tøj: [
      'Undertøj', 'Strømper', 'BH', 'Nattøj', 'T-shirts', 'Pæn skjorte', 'Hverdagsskjorte',
      'Jeans', 'Bukser', 'Shorts', 'Kjole', 'Nederdel', 'Varm trøje', 'Sweatshirt',
      'Jakkesæt', 'Badetøj', 'Strandkjole', 'Sarong', 'Frakke', 'Solhat eller kasket',
      'Hue', 'Handsker', 'Tørklæde eller sjal', 'Paraply', 'Tøjvask på rejsen',
      'Vasketøjspose', 'Behagelige sko', 'Vandrestøvler', 'Sneakers', 'Vinterstøvler',
      'Pæne sko', 'Sandaler', 'Bælte', 'Slips', 'Smykker', 'Håndtaske',
      'Foldbar indkøbstaske', 'Pengebælte'
    ],
    toiletartikler: [
      'Tandbørste', 'Tandpasta', 'Tandtråd', 'Sæbe', 'Deodorant', 'Shampoo', 'Balsam',
      'Hårbørste', 'Hårtørrer eller glattejern', 'Ansigtsrens', 'Ansigtscreme', 'Solcreme',
      'Bodylotion', 'Kontaktlinser', 'Kontaktlinsevæske', 'Kontaktlinseetui', 'Briller',
      'Brilleetui', 'Barbergrej', 'Makeup', 'Makeupfjerner', 'Læbepomade',
      'Menstruationsprodukter', 'Personlig medicin', 'Negleklipper', 'Pincet', 'Håndsprit',
      'Plastre', 'Sårforbinding og gaze', 'Førstehjælpssalve', 'Insektmiddel',
      'Håndkøbsmedicin', 'Vitaminer'
    ],
    diverse: [
      'Mobiltelefon', 'Computer', 'Tablet', 'Fotofilm', 'Hukommelseskort', 'Medicinliste',
      'Bankens kontaktoplysninger', 'Opladerkabler', 'Vigtige telefonnumre',
      'Kopier af rejsedokumenter', 'Rejseadapter'
    ],
    håndbagage: [
      'Bog', 'E-bog', 'Høretelefoner', 'Tæppe', 'Rejsepude', 'Sovemaske', 'Ørepropper',
      'Lommetørklæder', 'Læbepomade', 'Desinficerende vådservietter', 'Ekstra tøj i håndbagagen',
      'Snacks', 'Drikkeflaske', 'Personlig medicin', 'Værdigenstande', 'Kamera', 'Pas',
      'Visum og indrejsetilladelse', 'ID-kort', 'Håndsprit', 'Tyggummi',
      'Kontanter og lokal valuta', 'Betalingskort', 'Rejseforsikring',
      'Gult og blåt sygesikringskort', 'Rejseplan', 'Landkort', 'Rutebeskrivelse og offlinekort',
      'Briller', 'Solbriller', 'Nøgler', 'Mundbind'
    ]
  };
  const state = { ...defaultState(), selected: ['Pas'], checked: ['Pas'], shopping: ['Pas'] };
  const original = JSON.parse(JSON.stringify(state));
  const groups = getGroups(state);
  const roots = groups.flatMap(group => group.items);
  const filter = focusFilters.find(entry => entry.id === 'ultimate-packing-list');
  assert.ok(filter);
  assert.equal(filter.label, 'Ultimate packing list');
  assert.equal(new Set(filter.items).size, filter.items.length);
  assert.deepEqual(filter.items.filter(id => !allItems.some(item => item.id === id)), []);
  const relevant = getRelevantItems([filter.id], roots);
  for (const [section, ids] of Object.entries(expected)) {
    for (const id of ids) assert.ok(relevant.has(id), `${section}: ${id}`);
  }
  assert.ok(!relevant.has('Telt'));
  assert.ok(!relevant.has('Sports-BH'));
  assert.ok(getItemsForRelevance(groups.find(group => group.id === 'outdoor'), relevant, false)
    .some(item => item.id === 'Telt'));
  const combined = getRelevantItems([filter.id, 'man'], roots, ['health']);
  assert.ok(combined.has('BH'));
  assert.ok(!combined.has('Førstehjælpssalve'));
  assert.deepEqual(state, original);
  const selected = setItemSelected(state, 'Telt', true);
  assert.ok(restoreState(JSON.parse(serializeState(selected))).selected.includes('Telt'));
});

test('kildernes særlige lister kan fremhæves hver for sig og kombineres uden at ændre valg', () => {
  const examples = [
    ['source-spies', 'Rejsearrangørens app', 'Skihjelm'],
    ['source-spies-hiking', 'Vandrestøvler', 'Skihjelm'],
    ['source-spies-ski', 'Skihjelm', 'Telt'],
    ['source-spies-hand-luggage', 'Modermælk', 'Lommekniv'],
    ['source-woman', 'Bodyer til børn', 'Skihjelm'],
    ['source-primo', 'Golfudstyr', 'Telt'],
    ['source-jysk', 'Beskyttelsespose til rygsæk', 'Skihjelm'],
    ['source-tui-sun', 'Væskeerstatning', 'Telt'],
    ['source-foetex', 'Undgå ferieopslag på sociale medier', 'Skihjelm'],
    ['source-eventyrsport-sun', 'Solbriller til løb', 'Skihjelm'],
    ['source-landal', 'Bilsele til kæledyr', 'Sengetøj'],
    ['source-global-contact', 'Praktikuniform', 'Skihjelm'],
    ['source-klar-packing', 'Væskeerstatning', 'Skihjelm'],
    ['source-klar-city', 'Billetter til seværdigheder', 'Skihjelm'],
    ['source-klar-hiking', 'Lejrsko', 'Skihjelm'],
    ['source-klar-charter', 'Børnepanodil', 'Skihjelm'],
    ['source-tui-children', 'Oplader til babyalarm', 'Skihjelm'],
    ['source-tui-hiking', 'Vandrestøvler', 'Skihjelm'],
    ['source-tui-city', 'Bagagevægt', 'Skihjelm'],
    ['source-tui-ski', 'Skivoks', 'Telt'],
    ['source-tui-hand-luggage', 'Støttestrømper', 'Lommekniv'],
    ['source-tui-week', 'Pakkeposer', 'Skihjelm'],
    ['source-travelmarket-ultimate', 'Kradsebræt', 'Sæt autosvar på arbejdsmail'],
    ['source-travelmarket-charter', 'Engangsskåle', 'Kradsebræt'],
    ['source-flyhjaelp', 'Advarselstrekant', 'Skihjelm'],
    ['source-rejsesoeger', 'Badering', 'Skihjelm'],
    ['source-dansk-rejsehjaelp', 'Skihjelm', 'Telt'],
    ['source-folkeferie', 'Myggeapparat', 'Skihjelm']
  ];
  const state = { ...defaultState(), selected: ['Pas'], checked: ['Pas'], shopping: ['Pas'] };
  const original = structuredClone(state);
  const groups = getGroups(state);
  const roots = groups.flatMap(group => group.items);
  const known = new Set(allItems.map(item => item.id));
  assert.equal(sourceLists.length, examples.length);
  assert.equal(new Set(sourceLists.map(filter => filter.id)).size, sourceLists.length);
  for (const [id, included, unrelated] of examples) {
    const filter = focusFilters.find(entry => entry.id === id);
    assert.ok(filter, id);
    assert.equal(filter.includeChildren, false);
    assert.equal(new Set(filter.items).size, filter.items.length, id);
    assert.deepEqual(filter.items.filter(item => !known.has(item)), [], id);
    const relevant = getRelevantItems([id], roots);
    for (const item of filter.items) assert.ok(relevant.has(item), `${id}: ${item}`);
    assert.ok(relevant.has(included), id);
    assert.ok(!relevant.has(unrelated), id);
  }
  const combined = getRelevantItems(['source-spies-ski', 'source-landal'], roots, ['ski']);
  assert.ok(combined.has('Bilsele til kæledyr'));
  assert.ok(!combined.has('Skihjelm'));
  const newCombined = getRelevantItems(['source-tui-ski', 'source-tui-children'], roots, ['children', 'ski']);
  assert.ok(newCombined.has('Pas'));
  assert.ok(!newCombined.has('Skivoks'));
  assert.ok(!newCombined.has('Oplader til babyalarm'));
  const withoutWork = getRelevantItems(['source-global-contact'], roots, ['work']);
  assert.ok(!withoutWork.has('Praktikuniform'));
  assert.ok(!withoutWork.has('Download studie- eller arbejdsfiler'));
  assert.deepEqual(state, original);
});

test('nye kildepunkter placeres og migrerer tidligere egne valg og pakkedata', () => {
  const placements = [
    ['clothes', 'Praktikuniform', 'Praktikuniform'],
    ['clothes', 'Trøjer og fleece', 'Funktionstrøje'],
    ['family', 'Legetøj og krammedyr', 'Bidering'],
    ['pet', 'Kradsebræt', 'Kradsebræt'],
    ['outdoor', 'Sportsudstyr', 'Cykelhjelm'],
    ['home', 'Gem vigtige dokumenter digitalt', 'Download studie- eller arbejdsfiler']
  ];
  const groups = getGroups(defaultState());
  for (const [groupId, parentId, id] of placements) {
    const group = groups.find(entry => entry.id === groupId);
    const parent = group.items.find(entry => entry.id === parentId);
    assert.ok(parent && (parent.id === id || parent.children.some(child => child.id === id)), id);
  }
  const state = restoreState({
    ...defaultState(), custom: ['Bidering'], selected: ['Pas', 'custom:bidering'],
    superImportant: ['custom:bidering'], checked: ['custom:bidering'],
    shopping: ['custom:bidering'], quantities: { 'custom:bidering': 2 },
    bags: { 'custom:bidering': 'hand-luggage' }
  });
  assert.deepEqual(state.custom, []);
  assert.deepEqual(state.selected, ['Pas', 'Bidering']);
  assert.deepEqual(state.superImportant, ['Bidering']);
  assert.deepEqual(state.checked, ['Bidering']);
  assert.deepEqual(state.shopping, ['Bidering']);
  assert.deepEqual(state.quantities, { Bidering: 2 });
  assert.deepEqual(state.bags, { Bidering: 'hand-luggage' });
  assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
});

test('nye kildepunkter kan findes og gemmes uden at ændre eksisterende valg', () => {
  const additions = [
    'Ballerinasko', 'Indendørssko med lyse såler', 'Solbriller til løb',
    'Modermælk', 'Smoothie til børn', 'Bodyer til børn', 'Cardigan til børn',
    'Bilsele til kæledyr', 'Golfudstyr', 'Tennisudstyr', 'Rejsearrangørens app',
    'Undgå ferieopslag på sociale medier', 'Tøj der passer til vejret'
  ];
  const state = { ...defaultState(), selected: ['Pas'], checked: ['Pas'] };
  const groups = getGroups(state);
  const results = searchGroups(groups, 'golfudstyr');
  assert.ok(results.some(group => getGroupItems(group).some(item => item.id === 'Golfudstyr')));
  for (const id of additions) {
    assert.ok(allItems.some(item => item.id === id), id);
    assert.ok(!state.selected.includes(id), id);
  }
  const selected = setItemSelected(state, 'Golfudstyr', true);
  const restored = restoreState(JSON.parse(serializeState(selected)));
  assert.deepEqual(restored.selected, ['Pas', 'Golfudstyr']);
  assert.deepEqual(restored.checked, ['Pas']);
  const migrated = restoreState({ ...state, custom: ['Golfudstyr'], selected: ['custom:golfudstyr'] });
  assert.deepEqual(migrated.selected, ['Golfudstyr']);
  assert.deepEqual(migrated.custom, []);
});

test('nye punkter fra pakkelisterne kan findes og gemmes uden at ændre eksisterende valg', () => {
  const placements = [
    ['documents', 'Betaling og valuta', 'Rejsechecks'],
    ['documents', 'Pung eller pengebælte', 'Skjult pung til benet'],
    ['documents', 'Pung eller pengebælte', 'Skjult pung til BH'],
    ['clothes', 'Jakker', 'Vinterjakke'],
    ['clothes', 'Jakker', 'Dunjakke'],
    ['toiletries', 'Cremer til kroppen', 'Anti-gnavesårsstift'],
    ['electronics', 'Kamera og oplader', 'Actionkamera'],
    ['electronics', 'Mobiltelefon', 'Mobilcover'],
    ['handbag', 'Bagagetilbehør', 'Tøjpose til jakkesæt'],
    ['handbag', 'Bagagetilbehør', 'Refleks til bagage']
  ];
  const groups = getGroups(defaultState());
  for (const [category, parent, child] of placements) {
    const item = groups.find(group => group.id === category).items.find(entry => entry.id === parent);
    assert.ok(item.children.some(entry => entry.id === child), child);
  }
  for (const [category, id] of [
    ['health', 'Medicinæske'], ['handbag', 'Computertaske'], ['work', 'Computertaske'],
    ['home', 'Opbevar værdigenstande sikkert derhjemme']
  ]) {
    assert.ok(groups.find(group => group.id === category).items.some(item => item.id === id), id);
  }
  assert.ok(searchGroups(groups, 'actionkamera').flatMap(getGroupItems).some(item => item.id === 'Actionkamera'));
  const roots = groups.flatMap(group => group.items);
  assert.ok(getRelevantItems(['business'], roots).has('Tøjpose til jakkesæt'));
  assert.ok(getRelevantItems(['ski'], roots).has('Vinterjakke'));
  assert.ok(!getRelevantItems([], roots, ['winter']).has('Vinterjakke'));

  const original = { ...defaultState(), selected: ['Pas'], checked: ['Pas'] };
  assert.deepEqual(restoreState(JSON.parse(serializeState(original))), original);
  const updated = setItemSelected(original, 'Actionkamera', true);
  assert.deepEqual(restoreState(JSON.parse(serializeState(updated))), updated);
});

test('søgning finder punkter, underpunkter, egne ting og kategorier uden at ændre listen', () => {
  const groups = getGroups({ ...defaultState(), custom: ['Mit håndklæde'] });
  const original = JSON.parse(JSON.stringify(groups));
  assert.equal(searchGroups(groups, '  '), groups);
  const towels = searchGroups(groups, 'HÅNDKLÆDE');
  const ids = towels.flatMap(getGroupItems).map(item => item.id);
  for (const id of ['Håndklæder', 'Badehåndklæde', 'Turhåndklæde', 'custom:mit håndklæde']) {
    assert.ok(ids.includes(id), id);
  }
  assert.ok(searchGroups(groups, 'badesvamp').flatMap(getGroupItems).some(item => item.id === 'Badesvamp'));
  assert.ok(getGroupSections(getGroups(defaultState()).find(group => group.id === 'toiletries'))
    .find(section => section.title === 'Bad og hygiejne').items.some(item => item.id === 'Badesvamp'));
  assert.ok(!ids.includes('Pas'));
  const spray = searchGroups(groups, 'BALSAMSPRAY').find(group => group.id === 'toiletries');
  assert.deepEqual(spray.items.map(item => item.id), ['Balsam']);
  assert.equal(spray.items[0].searchContext, true);
  assert.deepEqual(spray.items[0].children.map(item => item.id), ['Balsamspray']);
  const hair = searchGroups(groups, 'harpleje').find(group => group.id === 'toiletries');
  assert.ok(hair.items.some(item => item.id === 'Shampoo'));
  assert.ok(!hair.items.some(item => item.id === 'Barbergrej'));
  assert.ok(searchGroups(groups, 'ingen sådanne ting').every(group => group.items.length === 0));
  assert.deepEqual(groups, original);
});

test('korttyper og valutaer kan vælges hver for sig under betaling', () => {
  const state = restoreState({
    selected: ['Betalingskort', 'custom:visakort'],
    superImportant: ['custom:visakort'],
    checked: ['Betalingskort', 'custom:visakort'],
    shopping: ['custom:visakort'],
    custom: ['Visakort']
  });
  assert.deepEqual(state, {
    ...defaultState(),
    selected: ['Betalingskort', 'Visakort'], superImportant: ['Visakort'],
    checked: ['Betalingskort', 'Visakort'], shopping: ['Visakort'], custom: []
  });
  const groups = getGroups(state);
  const payment = groups.find(group => group.id === 'documents').items.find(item => item.id === 'Betaling og valuta');
  for (const id of ['Visakort', 'Mastercard', 'Kreditkort', 'Debetkort', 'Dollar', 'Euro', 'Lokal valuta']) {
    assert.ok(payment.children.some(item => item.id === id), id);
  }
  const withoutVisa = setItemSelected(state, 'Visakort', false);
  assert.ok(withoutVisa.selected.includes('Betalingskort'));
  assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
});

test('ferietyper fremhæver passende forslag uden at skjule eller vælge andre punkter', () => {
  const state = defaultState();
  const original = JSON.parse(JSON.stringify(state));
  const groups = getGroups(state);
  const roots = groups.flatMap(group => group.items);
  const examples = {
    sun: ['Badetøj', 'Solcreme', 'Badehåndklæde'],
    city: ['Guidebog', 'Behagelige sko', 'Vabelplastre', 'Pakkeposer'],
    'study-trip': ['Studiekort', 'Behagelige sko', 'Notesbog'],
    weekend: ['Rejseflasker og beholdere', 'Pakkeposer', 'Guidebog'],
    hiking: ['Vandresko', 'Regnslag til rygsæk', 'Siddeunderlag'],
    'family-holiday': ['Børnebog', 'Bleer', 'Børnenes medicin'],
    'camping-holiday': ['Telt', 'Toiletpapir', 'Opvaskemiddel'],
    camper: ['Kørekort', 'Refleksveste', 'Sengetøj', 'Opvaskebørste'],
    holidayhome: ['Sengetøj', 'Karklude', 'Bagepapir'],
    backpacking: ['Vandrerygsæk', 'Hængelås til bagage', 'Ørepropper'],
    ski: ['Skihjelm', 'Skistøvler', 'Skistrømper'],
    'pet-holiday': ['Kæledyrspas og vaccinationspapirer', 'Foder og godbidder']
  };
  for (const [filter, expected] of Object.entries(examples)) {
    const relevant = getRelevantItems([filter], roots);
    for (const id of expected) assert.ok(relevant.has(id), `${filter}: ${id}`);
  }
  assert.ok(!getRelevantItems(['camper'], roots).has('Telt'));
  assert.ok(!getRelevantItems(['hiking'], roots).has('Telt'));
  const combined = getRelevantItems(['study-trip', 'hiking'], roots, ['hiking']);
  assert.ok(combined.has('Studiekort'));
  assert.ok(!combined.has('Vandresko'));
  const group = groups.find(entry => entry.id === 'clothes');
  const city = getRelevantItems(['city'], roots);
  assert.ok(getItemsForRelevance(group, city, false).some(item => item.id === 'Skihjelm'));
  assert.deepEqual(state, original);
});

test('filterlister fordeler hoved- og underpunkter uden at ændre eller gentage dem', () => {
  const group = { id: 'example', items: [
    { id: 'a', children: [{ id: 'a1' }, { id: 'a2' }] },
    { id: 'b' },
    { id: 'c', children: [{ id: 'c1' }, { id: 'c2' }] }
  ] };
  const original = JSON.parse(JSON.stringify(group));
  const relevant = new Set(['a', 'b', 'c2']);
  const top = getItemsForRelevance(group, relevant, true);
  const bottom = getItemsForRelevance(group, relevant, false);
  assert.deepEqual(top.map(item => item.id), ['a', 'b', 'c']);
  assert.deepEqual(top[2].children.map(item => item.id), ['c2']);
  assert.deepEqual(bottom.map(item => item.id), ['a', 'c']);
  assert.deepEqual(bottom[0].children.map(item => item.id), ['a1', 'a2']);
  assert.deepEqual(bottom[1].children.map(item => item.id), ['c1']);
  const displayedIds = (items, showRelevant) => items.flatMap(item => [
    ...(isItemRelevant(group.id, item.id, relevant) === showRelevant ? [item.id] : []),
    ...item.children.map(child => child.id)
  ]);
  const ids = [...displayedIds(top, true), ...displayedIds(bottom, false)];
  assert.deepEqual([...ids].sort(), getGroupItems(group).map(item => item.id).sort());
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(group, original);
  assert.equal(getItemsForRelevance({ id: 'custom', items: [{ id: 'custom:ting' }] }, relevant, false).length, 0);
});

test('underkategorier fordeler alle kategoripunkter uden at ændre deres identitet', () => {
  const state = { ...defaultState(), custom: ['Mit eget punkt'] };
  const groups = getGroups(state);
  for (const group of groups.filter(entry => entry.id !== 'custom')) {
    const definitions = categorySections[group.id];
    assert.ok(definitions, group.id);
    const assigned = definitions.flatMap(section => section.items);
    assert.equal(new Set(assigned).size, assigned.length, group.id);
    assert.deepEqual([...assigned].sort(), group.items.map(item => item.id).sort(), group.id);
    const sections = getGroupSections(group);
    assert.deepEqual(sections.flatMap(section => section.items).map(item => item.id).sort(), [...assigned].sort(), group.id);
  }
  const clothes = groups.find(group => group.id === 'clothes');
  const footwear = getGroupSections(clothes).find(section => section.title === 'Fodtøj');
  const shoes = footwear.items.find(item => item.id === 'Sko og sandaler');
  for (const id of ['Løbesko', 'Klipklapper', 'Sandaler', 'Badesko', 'Skistøvler', 'Snowboardstøvler']) {
    assert.ok(shoes.children.some(item => item.id === id), id);
  }
  const custom = groups.find(group => group.id === 'custom');
  assert.deepEqual(getGroupSections(custom), [{ title: '', items: custom.items }]);
});

test('vinterkategorien samler eksisterende punkter uden at ændre valg eller tælle dem dobbelt', () => {
  let state = setItemSuperImportant(defaultState(), 'Vinterjakke', true);
  state = { ...state, checked: ['Vinterjakke'], shopping: ['Vinterjakke'] };
  const restored = restoreState(JSON.parse(serializeState(state)));
  assert.deepEqual(restored, state);
  const groups = getGroups(restored);
  const winter = groups.find(group => group.id === 'winter');
  for (const id of ['Varmt undertøj', 'Varm trøje', 'Fleece', 'Vinterjakke', 'Dunjakke', 'Vinterstøvler', 'Hue', 'Handsker']) {
    assert.ok(getGroupItems(winter).some(item => item.id === id), id);
    assert.ok(getGroupItems(groups.find(group => group.id === 'clothes')).some(item => item.id === id), id);
  }
  assert.deepEqual(progress(restored), { completed: 1, total: 1, percent: 100 });
  assert.deepEqual(getShoppingItems(restored).map(item => item.id), ['Vinterjakke']);
  assert.ok(searchGroups(groups, 'vinterjakke').find(group => group.id === 'winter').items.some(item => item.id === 'Vinterjakke'));
  const roots = groups.flatMap(group => group.items);
  const relevant = getRelevantItems(['ski'], roots, ['winter']);
  assert.ok(!relevant.has('Vinterjakke'));
  assert.ok(relevant.has('Skiudstyr'));
});

test('underkategorier viser kun punkterne i den valgte filterdel og gemmer ingen ændringer', () => {
  const state = { ...defaultState(), selected: ['Løbesko'], checked: ['Løbesko'], shopping: ['Løbesko'], superImportant: ['Løbesko'] };
  const group = getGroups(state).find(entry => entry.id === 'clothes');
  const roots = getGroups(state).flatMap(entry => entry.items);
  const relevant = getRelevantItems(['running'], roots, ['ski']);
  for (const showRelevant of [true, false]) {
    const visible = getItemsForRelevance(group, relevant, showRelevant);
    const sections = getGroupSections(group, visible);
    assert.deepEqual(sections.flatMap(section => section.items).map(item => item.id).sort(), visible.map(item => item.id).sort());
    assert.ok(sections.every(section => section.items.length));
  }
  assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
  assert.deepEqual(progress(state), { completed: 1, total: 1, percent: 100 });
  assert.deepEqual(getShoppingItems(state).map(item => item.id), ['Løbesko']);
});

test('personfiltre kan kombineres med hinanden og rejsetyper uden at skjule punkter', () => {
  const groups = getGroups({ ...defaultState(), custom: ['Mit eget punkt'] });
  const roots = groups.flatMap(group => group.items);
  const man = getRelevantItems(['man'], roots);
  const woman = getRelevantItems(['woman'], roots);
  const children = getRelevantItems(['children'], roots);
  assert.ok(man.has('Pas') && man.has('Barbermaskine'));
  assert.ok(!man.has('BH') && !man.has('Bleer'));
  assert.ok(woman.has('Pas') && woman.has('BH') && woman.has('Bikini'));
  assert.ok(!woman.has('Barbermaskine') && !woman.has('Bleer'));
  assert.ok(children.has('Pas') && children.has('Bleer') && children.has('Sandspand'));
  assert.ok(!children.has('Barbermaskine') && !children.has('BH'));

  const adults = getRelevantItems(['man', 'woman'], roots);
  assert.ok(adults.has('Barbermaskine') && adults.has('BH') && !adults.has('Bleer'));
  const familyHoliday = getRelevantItems(['sun', 'man', 'children'], roots);
  assert.ok(familyHoliday.has('Solstolhåndklæde') && familyHoliday.has('Barbermaskine') && familyHoliday.has('Bleer'));
  assert.ok(!familyHoliday.has('Bikini'));
  for (const filter of personFilters) {
    const counts = getFilterCounts(groups, getRelevantItems([filter.id], roots));
    assert.equal(counts.highlighted + counts.dimmed, allItems.length + 1);
    assert.ok(counts.highlighted > 0 && counts.dimmed > 0);
  }
});

test('negative filtre flytter kun deres punkter ned og kan kombineres uden positive filtre', () => {
  const groups = getGroups({ ...defaultState(), custom: ['Mit eget punkt'] });
  const roots = groups.flatMap(group => group.items);
  const validIds = new Set(allItems.map(item => item.id));
  const validCategories = new Set(categories.map(category => category.id));
  for (const filter of exclusionFilters) {
    assert.deepEqual((filter.items || []).filter(id => !validIds.has(id)), [], filter.label);
    assert.deepEqual((filter.categories || []).filter(id => !validCategories.has(id)), [], filter.label);
    const excluded = getExcludedItems([filter.id], roots);
    assert.ok(excluded.size > 0, filter.label);
    assert.deepEqual([...excluded].filter(id => !validIds.has(id)), [], filter.label);
    const counts = getFilterCounts(groups, getRelevantItems([], roots, [filter.id]));
    assert.equal(counts.dimmed, excluded.size, filter.label);
    assert.equal(counts.highlighted + counts.dimmed, allItems.length + 1);
  }
  const excluded = getExcludedItems(['children', 'women', 'hiking', 'ski'], roots);
  for (const id of ['Bleer', 'Sandspand', 'Bikini', 'BH', 'Vandresko', 'Vandrestave', 'Skihjelm', 'Ski']) {
    assert.ok(excluded.has(id), id);
  }
  for (const id of ['Pas', 'Solcreme', 'Vabelplastre', 'Regntøj']) assert.ok(!excluded.has(id), id);
  const relevant = getRelevantItems([], roots, ['children', 'women', 'hiking', 'ski']);
  assert.ok([...excluded].every(id => !relevant.has(id)));
  assert.ok(relevant.has('Pas') && relevant.has('Solcreme'));
  assert.ok(isItemRelevant('custom', 'custom:mit eget punkt', relevant));
  const counts = getFilterCounts(groups, relevant);
  assert.equal(counts.dimmed, excluded.size);
  assert.equal(counts.highlighted + counts.dimmed, allItems.length + 1);
});

test('negative filtre overstyrer positive filtre, også billedfilteret, uden at fjerne punkter', () => {
  const groups = getGroups(defaultState());
  const roots = groups.flatMap(group => group.items);
  const relevant = getRelevantItems(['handwritten', 'hiking', 'children'], roots, ['men', 'hiking', 'children']);
  const excluded = getExcludedItems(['men', 'hiking', 'children'], roots);
  assert.ok(!relevant.has('Barbermaskine') && excluded.has('Barbermaskine'));
  assert.ok(!relevant.has('Vandresko') && excluded.has('Vandresko'));
  assert.ok(!relevant.has('Bleer') && excluded.has('Bleer'));
  assert.ok(relevant.has('Solcreme') && relevant.has('Pas'));
  const shownIds = [];
  for (const group of groups) {
    for (const showRelevant of [true, false]) {
      for (const item of getItemsForRelevance(group, relevant, showRelevant)) {
        if (isItemRelevant(group.id, item.id, relevant) === showRelevant) shownIds.push(item.id);
        shownIds.push(...item.children.map(child => child.id));
      }
    }
  }
  const placements = groups.flatMap(group => group.items.flatMap(item => [item.id, ...item.children.map(child => child.id)]));
  assert.deepEqual([...shownIds].sort(), placements.sort());
  assert.equal(new Set(shownIds).size, allItems.length);
});

test('positive emnefiltre fremhæver emnerne og kan kombineres med person- og negative filtre', () => {
  const groups = getGroups({ ...defaultState(), custom: ['Mit eget punkt'] });
  const roots = groups.flatMap(group => group.items);
  const validIds = new Set(allItems.map(item => item.id));
  assert.equal(topicFilters.length, exclusionFilters.length);
  for (const filter of topicFilters) {
    const topic = getRelevantItems([filter.id], roots);
    const excluded = getExcludedItems([filter.exclusionId], roots);
    assert.ok([...excluded].every(id => topic.has(id)), filter.label);
    assert.deepEqual(filter.items.filter(id => !validIds.has(id)), [], filter.label);
    const counts = getFilterCounts(groups, topic);
    assert.equal(counts.highlighted + counts.dimmed, allItems.length + 1);
    assert.ok(counts.dimmed > 0, filter.label);
    assert.ok(isItemRelevant('custom', 'custom:mit eget punkt', topic));
  }
  const children = getRelevantItems(['topic-children'], roots);
  const work = getRelevantItems(['topic-work'], roots);
  const running = getRelevantItems(['topic-running'], roots);
  assert.ok(children.has('Bleer') && !children.has('Pas'));
  assert.ok(work.has('Præsentationsmateriale') && work.has('Computer') && !work.has('Bleer'));
  assert.ok(running.has('Løbesko') && !running.has('Pas'));
  const combined = getRelevantItems(['topic-children', 'topic-work', 'man'], roots);
  assert.ok(combined.has('Bleer') && combined.has('Computer') && combined.has('Barbermaskine'));
  const withoutChildren = getRelevantItems(['topic-children', 'topic-work'], roots, ['children']);
  assert.ok(!withoutChildren.has('Bleer') && withoutChildren.has('Computer'));
});

test('person- og rejseemner fremhæver og nedtoner deres konkrete punkter uden at ændre valg', () => {
  const state = {
    ...defaultState(), selected: ['Pas', 'Bikini', 'Telt'], checked: ['Telt'],
    shopping: ['Bikini'], superImportant: ['Pas']
  };
  const original = structuredClone(state);
  const groups = getGroups(state);
  const roots = groups.flatMap(group => group.items);
  const examples = [
    ['women', ['BH', 'Bikini', 'Bikinitop', 'Makeup', 'Foundation']],
    ['men', ['Barbergrej', 'Barbermaskine', 'Barberskraber', 'Skægolie', 'Boksershorts']],
    ['children', ['Bleer', 'Bidering', 'Vågelampe', 'Babyalarm', 'Oplader til babyalarm']],
    ['camping', ['Telt', 'Teltpløkker', 'Lappegrej til telt', 'Sovepose', 'Turgryde']],
    ['hiking', ['Vandrestøvler', 'Vandrebukser', 'Vandrerygsæk', 'Regnslag til rygsæk', 'Vandrestave']],
    ['beach', ['Badetøj', 'Bikini', 'Badering', 'Badevinger', 'Blebadebukser', 'Sandspand']],
    ['city', ['Billetter til seværdigheder', 'Guidebog', 'Lille skuldertaske (crossbody)']],
    ['pets', ['Kæledyrspas og vaccinationspapirer', 'Bilsele til kæledyr', 'Kradsebræt', 'Pelsbørste']],
    ['running', ['Løbe-t-shirt', 'Løbetights', 'Løbesko', 'Løbeur / sportsur']],
    ['ski', ['Skistøvler', 'Snowboardstøvler', 'Skistave', 'Skijakke', 'Skiundertrøje']],
    ['photography', ['Kamera', 'Kameraoplader', 'Kamerabatterier', 'Vandtæt kamera']],
    ['winter', ['Vinterjakke', 'Skiundertrøje', 'Skiunderbukser', 'Skihandsker']]
  ];
  for (const [id, expected] of examples) {
    const positive = getRelevantItems([`topic-${id}`], roots);
    const excluded = getExcludedItems([id], roots);
    const negative = getRelevantItems([], roots, [id]);
    for (const item of expected) {
      assert.ok(positive.has(item), `fremhæv ${id}: ${item}`);
      assert.ok(excluded.has(item), `nedton ${id}: ${item}`);
      assert.ok(!negative.has(item), `nedton ${id}: ${item}`);
    }
    for (const item of ['Pas', 'T-shirts', 'Personlig medicin']) {
      assert.ok(!excluded.has(item), `${id} må ikke nedtone ${item}`);
    }
  }
  const combined = getRelevantItems(['topic-women', 'topic-beach', 'source-tui-children'], roots, ['women']);
  assert.ok(!combined.has('Bikini'));
  assert.ok(combined.has('Badering'));
  assert.ok(combined.has('Bleer'));
  assert.deepEqual(state, original);
});

test('nye boksershorts bevarer tidligere egne markeringer', () => {
  const state = restoreState({
    ...defaultState(), custom: ['Boksershorts'], selected: ['custom:boksershorts'],
    checked: ['custom:boksershorts'], shopping: ['custom:boksershorts'],
    superImportant: ['custom:boksershorts']
  });
  assert.deepEqual(state.custom, []);
  assert.deepEqual(state.selected, ['Boksershorts']);
  assert.deepEqual(state.checked, ['Boksershorts']);
  assert.deepEqual(state.shopping, ['Boksershorts']);
  assert.deepEqual(state.superImportant, ['Boksershorts']);
});

test('nye rejsetyper fremhæver både rejsegrundlag og specifikt udstyr', () => {
  const roots = getGroups(defaultState()).flatMap(group => group.items);
  const expected = [
    ['business', ['Pas', 'ID-kort', 'Adgangskort til arbejde', 'Firmabetalingskort', 'Præsentationsmateriale', 'Computer', 'Pæne sko', 'Computeroplader', 'Mobilt hotspot', 'Ekstern SSD'], 'Bleer'],
    ['hand-luggage', ['Pas', 'Personlig medicin', 'Genlukkelig pose til væsker', 'Ekstra tøj i håndbagagen'], 'Telt'],
    ['family-holiday', ['Pas', 'Bleer', 'Babyalarm', 'Sandspand'], 'Skihjelm'],
    ['camping-holiday', ['Pas', 'Telt', 'Teltpløkker', 'Sovepose'], 'Babyalarm']
  ];
  for (const [filter, included, excluded] of expected) {
    const relevant = getRelevantItems([filter], roots);
    for (const id of included) assert.ok(relevant.has(id), `${filter}: ${id}`);
    assert.ok(!relevant.has(excluded), `${filter}: ${excluded}`);
  }
  const businessWithoutWork = getRelevantItems(['business'], roots, ['work']);
  assert.ok(!businessWithoutWork.has('Adgangskort til arbejde'));
  assert.ok(!businessWithoutWork.has('Visitkort'));
  assert.ok(businessWithoutWork.has('Pas') && businessWithoutWork.has('Computer'));
});

test('nye emner fremhæver og nedtoner relevante punkter på tværs af kategorier', () => {
  const roots = getGroups(defaultState()).flatMap(group => group.items);
  const examples = [
    ['photography', 'Kameraoplader', 'Pas'],
    ['electronics', 'Computer', 'Bleer'],
    ['health', 'Personlig medicin', 'Pas'],
    ['toiletries', 'Tandbørste', 'Computer'],
    ['entertainment', 'Spillekort', 'Bleer'],
    ['food', 'Proteinbar', 'Pas'],
    ['water-sports', 'Svømmefødder', 'Pas'],
    ['sports', 'Yogamåtte', 'Pas'],
    ['home-preparation', 'Lås døre og vinduer', 'Pas'],
    ['winter', 'Handsker', 'Pas']
  ];
  for (const [id, included, unrelated] of examples) {
    const positive = getRelevantItems([`topic-${id}`], roots);
    assert.ok(positive.has(included), id);
    assert.ok(!positive.has(unrelated), id);
    const negative = getRelevantItems([], roots, [id]);
    assert.ok(!negative.has(included), id);
    assert.ok(negative.has(unrelated), id);
  }
});

test('solting og håndskrevne punkter kan fremhæves separat og kombineres', () => {
  const groups = getGroups({ ...defaultState(), custom: ['Mit eget punkt'] });
  const roots = groups.flatMap(group => group.items);
  const validIds = new Set(allItems.map(item => item.id));
  for (const filter of focusFilters) {
    assert.deepEqual(filter.items.filter(id => !validIds.has(id)), [], filter.label);
    const counts = getFilterCounts(groups, getRelevantItems([filter.id], roots));
    assert.equal(counts.highlighted + counts.dimmed, allItems.length + 1);
    assert.ok(counts.highlighted > 0 && counts.dimmed > 0);
  }
  const sunItems = getRelevantItems(['sun-items'], roots);
  for (const id of ['Solcreme faktor 30', 'Solcreme faktor 50', 'Aftersun', 'Badehåndklæde', 'Solstolhåndklæde']) {
    assert.ok(sunItems.has(id), id);
  }
  assert.ok(!sunItems.has('Pas'));
  const photos = getRelevantItems(['handwritten'], roots);
  assert.ok(handwrittenPreset.every(id => photos.has(id)));
  assert.ok(photos.has('Mundpleje'));
  assert.ok(!photos.has('Mundskyl'));
  assert.ok(!photos.has('Bikini'));
  for (const person of personFilters) {
    const combined = getRelevantItems(['handwritten', person.id], roots);
    assert.ok(handwrittenPreset.every(id => combined.has(id)), person.label);
  }
  const combined = getRelevantItems(['sun-items', 'handwritten', 'running'], roots);
  assert.ok(handwrittenPreset.every(id => combined.has(id)));
  assert.ok(combined.has('Solcreme faktor 50') && combined.has('Løbesko'));
});

test('CSV-kolonnerne har selvstændige lister og bevarer deres punkter ved kombination', () => {
  const groups = getGroups({ ...defaultState(), custom: ['Mit eget punkt'] });
  const roots = groups.flatMap(group => group.items);
  const expected = [
    ['csv-checklist', ['Dykkerudstyr og logbog', 'Neglelakfjerner', 'Billetter og boardingkort'], 'Babyalarm'],
    ['csv-travel', ['Sæt leveringer på pause', 'Juice', 'Rejsestrygejern'], 'Babyalarm'],
    ['csv-bags', ['Vandrerygsæk', 'Tøj der dækker skuldre og knæ', 'USB-stik'], 'Køkkenrulle'],
    ['csv-backpack', ['Drikkesystem', 'Svedtransporterende undertøj', 'Vandrensning'], 'Køkkenrulle'],
    ['csv-holidayhome', ['Lejebevis', 'Køkkenrulle', 'Babyalarm'], 'Vandrestave']
  ];
  assert.equal(csvColumnFilters.length, expected.length);
  const validIds = new Set(allItems.map(item => item.id));
  for (const [id, present, absent] of expected) {
    const filter = csvColumnFilters.find(option => option.id === id);
    assert.ok(filter, id);
    assert.equal(new Set(filter.items).size, filter.items.length, id);
    assert.deepEqual(filter.items.filter(item => !validIds.has(item)), [], id);
    for (const item of present) assert.ok(filter.items.includes(item), `${id}: ${item}`);
    assert.ok(!filter.items.includes(absent), `${id}: ${absent}`);
    for (const person of personFilters) {
      const relevant = getRelevantItems([id, person.id], roots);
      assert.ok(filter.items.every(item => relevant.has(item)), `${id}: ${person.id}`);
    }
    const counts = getFilterCounts(groups, getRelevantItems([id], roots));
    assert.equal(counts.highlighted + counts.dimmed, allItems.length + 1);
    assert.ok(counts.dimmed > 0);
  }
  const allCsvItems = new Set(csvColumnFilters.flatMap(filter => filter.items));
  assert.deepEqual(csvPreset.filter(id => !allCsvItems.has(id)), []);
  const combined = getRelevantItems(['csv-holidayhome', 'csv-checklist'], roots, ['children']);
  assert.ok(combined.has('Lejebevis') && combined.has('Dykkerudstyr og logbog'));
  assert.ok(!combined.has('Babyalarm') && !combined.has('Bleer'));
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
  assert.ok(!running.has('Pas'));
  for (const id of ['Løbetøj', 'Løbe-t-shirt', 'Løbebukser', 'Løbesko', 'Løbeur / sportsur', 'Oplader til løbeur / sportsur', 'Løbebælte']) {
    assert.ok(running.has(id), id);
    assert.ok(allItems.some(item => item.id === id), id);
  }
  for (const filter of ['sun']) {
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

test('modern storage migrates aliases and rejects inconsistent allocations without discarding them', () => {
  const legacyId = 'custom:skønlitterær bog';
  const saved = {
    ...defaultState(), custom: ['Skønlitterær bog'], selected: [legacyId],
    quantities: { [legacyId]: 3 }, packedQuantities: { [legacyId]: 1 },
    bagAllocations: { [legacyId]: { suitcase: { quantity: 2, packed: 1 } } }
  };
  const migrated = restoreState(saved);
  assert.deepEqual(migrated.bagAllocations, { 'Skønlitterær bog': { suitcase: { quantity: 2, packed: 1 } } });
  assert.deepEqual(restoreState(JSON.parse(serializeState(migrated))), migrated);
  assert.throws(() => restoreState({ ...saved, quantities: { [legacyId]: 0 } }), TypeError);
  assert.throws(() => restoreState({ ...saved, packedQuantities: {} }), RangeError);
  assert.throws(() => serializeState({ ...migrated, checked: ['Skønlitterær bog'] }), RangeError);
  assert.throws(() => restoreState({
    ...saved, bagAllocations: { ...saved.bagAllocations, 'Skønlitterær bog': {} }
  }), TypeError);
});

test('sommerskjorter kan vælges separat og findes i relevante solfiltre', () => {
  const shirts = ['Løs strandskjorte', 'Hawaiiskjorte', 'Hørskjorte'];
  const groups = getGroups(defaultState());
  const roots = groups.flatMap(group => group.items);
  const parent = roots.find(item => item.id === 'Skjorter og bluser');
  for (const shirt of shirts) {
    assert.ok(parent.children.some(item => item.id === shirt), shirt);
    for (const filter of ['sun', 'sun-items']) {
      assert.ok(getRelevantItems([filter], roots).has(shirt), `${filter}: ${shirt}`);
    }
  }
  assert.ok(!getRelevantItems(['sun'], roots, ['beach']).has('Løs strandskjorte'));
  let state = setItemSelected(defaultState(), shirts[0], true);
  state = setItemSuperImportant(state, shirts[1], true);
  assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
  assert.ok(!state.selected.includes(shirts[2]));
});

test('solhatte kan vælges separat og findes i solfiltre', () => {
  const hats = ['Bøllehat', 'Stråhat', 'Solskærm', 'Solhat med nakkebeskyttelse'];
  const roots = getGroups(defaultState()).flatMap(group => group.items);
  const parent = roots.find(item => item.id === 'Solhat eller kasket');
  for (const hat of hats) {
    assert.ok(parent.children.some(item => item.id === hat), hat);
    for (const filter of ['sun', 'sun-items']) {
      assert.ok(getRelevantItems([filter], roots).has(hat), `${filter}: ${hat}`);
    }
  }
  const state = setItemSelected(defaultState(), 'Bøllehat', true);
  assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
  assert.ok(!state.selected.includes('Stråhat'));
});

test('hårprodukter, strømper og bukser er grupperet uden at miste tidligere valg', () => {
  const previous = {
    selected: ['Løbestrømper', 'Løbebukser', 'Støttestrømper', 'custom:krøllecreme'],
    superImportant: ['Løbestrømper', 'custom:krøllecreme'],
    checked: ['Løbebukser', 'custom:krøllecreme'], shopping: ['Løbestrømper'],
    custom: ['Krøllecreme']
  };
  const state = restoreState(previous);
  assert.deepEqual(state.selected, ['Løbestrømper', 'Løbebukser', 'Støttestrømper', 'Krøllecreme']);
  assert.deepEqual(state.superImportant, ['Løbestrømper', 'Krøllecreme']);
  assert.deepEqual(state.checked, ['Løbebukser', 'Krøllecreme']);
  assert.deepEqual(state.shopping, ['Løbestrømper']);
  assert.deepEqual(state.custom, []);
  const roots = getGroups(state).flatMap(group => group.items);
  for (const [parent, children] of [
    ['Hårprodukter (hårvoks, saltvandsspray og hårlak)', ['Krøllecreme']],
    ['Strømper', ['Ankelstrømper', 'Lange strømper', 'Løbestrømper', 'Vandrestrømper', 'Skistrømper', 'Støttestrømper', 'Strømpebukser eller leggings']],
    ['Bukser', ['Jeans', 'Rejsebukser', 'Løse bukser', 'Fine bukser', 'Løbebukser', 'Vandrebukser']]
  ]) {
    const item = roots.find(root => root.id === parent);
    assert.ok(children.every(child => item.children.some(entry => entry.id === child)), parent);
  }
  for (const id of ['Løbestrømper', 'Løbebukser']) {
    assert.ok(getRelevantItems(['running'], roots).has(id), id);
    assert.ok(getRelevantItems(['topic-running'], roots).has(id), id);
    assert.ok(!getRelevantItems([], roots, ['running']).has(id), id);
    assert.ok(!getRelevantItems(['sun'], roots).has(id), id);
  }
  assert.ok(getRelevantItems(['sun'], roots).has('Jeans'));
  assert.ok(getRelevantItems(['hiking'], roots).has('Vandrestrømper'));
  assert.ok(getRelevantItems(['ski'], roots).has('Skistrømper'));
});

test('skinny og baggy jeans kan findes og vælges hver for sig under bukser', () => {
  const names = ['Skinny jeans', 'Baggy jeans'];
  const groups = getGroups(defaultState());
  const pants = groups.find(group => group.id === 'clothes').items.find(item => item.id === 'Bukser');
  for (const name of names) {
    assert.ok(pants.children.some(item => item.id === name), name);
    assert.ok(searchGroups(groups, name).flatMap(getGroupItems).some(item => item.id === name), name);
  }
  const state = { ...defaultState(), selected: names, checked: ['Skinny jeans'] };
  assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
});

test('jakketyper og eksisterende gummistøvler kan findes og gemmes', () => {
  const groups = getGroups(defaultState());
  const clothes = groups.find(group => group.id === 'clothes');
  const jackets = clothes.items.find(item => item.id === 'Jakker');
  const shoes = clothes.items.find(item => item.id === 'Sko og sandaler');
  const names = ['Let jakke', 'Varm jakke', 'Gummistøvler'];
  for (const name of names.slice(0, 2)) assert.ok(jackets.children.some(item => item.id === name), name);
  assert.ok(shoes.children.some(item => item.id === 'Gummistøvler'));
  for (const name of names) {
    assert.equal(allItems.filter(item => item.id === name).length, 1, name);
    assert.ok(searchGroups(groups, name).flatMap(getGroupItems).some(item => item.id === name), name);
  }
  const roots = groups.flatMap(group => group.items);
  assert.ok(getRelevantItems(['ski'], roots).has('Varm jakke'));
  assert.ok(!getRelevantItems([], roots, ['winter']).has('Varm jakke'));
  const state = { ...defaultState(), selected: names, checked: ['Let jakke'] };
  assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
});

test('produkttyper fra billederne er grupperet og bevarer valg på tværs', () => {
  const previous = {
    selected: ['Balsam', 'custom:balsamspray', 'Shampoo og badesæbe 2-i-1'],
    superImportant: ['custom:balsamspray'], checked: ['custom:balsamspray'],
    shopping: ['custom:balsamspray', 'Shampoo og badesæbe 2-i-1'],
    custom: ['Balsamspray']
  };
  const state = restoreState(previous);
  assert.deepEqual(state, {
    ...defaultState(),
    selected: ['Balsam', 'Balsamspray', 'Shampoo og badesæbe 2-i-1'],
    superImportant: ['Balsamspray'], checked: ['Balsamspray'],
    shopping: ['Balsamspray', 'Shampoo og badesæbe 2-i-1'], custom: []
  });
  const groups = getGroups(state);
  const toiletries = groups.find(group => group.id === 'toiletries');
  for (const [parent, children] of [
    ['Shampoo', ['Silvershampoo', 'Shampoo og badesæbe 2-i-1']],
    ['Balsam', ['Leave-in-balsam', 'Balsamspray', 'Hårkur eller hårmaske']],
    ['Hårprodukter (hårvoks, saltvandsspray og hårlak)', ['Stylingcreme', 'Krølle-gelspray', 'Hårmousse', 'Hårserum']],
    ['Barbergrej', ['Barbergel']],
    ['Sæbe', ['Shampoo og badesæbe 2-i-1']],
    ['Solcreme', ['Sololie med solfaktor']],
    ['Aftersun', ['Aftersun-spray']]
  ]) {
    const item = toiletries.items.find(entry => entry.id === parent);
    for (const id of children) assert.ok(item.children.some(child => child.id === id), `${parent}: ${id}`);
  }
  const beach = groups.find(group => group.id === 'beach');
  assert.ok(beach.items.find(item => item.id === 'Aftersun').children.some(item => item.id === 'Aftersun-spray'));
  assert.equal(getGroupItems(toiletries).filter(item => item.id === 'Shampoo og badesæbe 2-i-1').length, 1);
  assert.deepEqual(progress(state), { completed: 1, total: 3, percent: 33 });
  assert.equal(getShoppingItems(state).filter(item => item.id === 'Shampoo og badesæbe 2-i-1').length, 1);
  assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
  assert.ok(defaultImportantItems.includes('Balsamspray'));
});

test('det personlige forudvalg følger PDF-listen uden at overskrive gemte ændringer', () => {
  const ids = new Set(allItems.map(item => item.id));
  assert.equal(personalPreset.length, 184);
  assert.equal(new Set(personalPreset).size, personalPreset.length);
  assert.deepEqual(personalPreset.filter(id => !ids.has(id)), []);
  assert.equal(new Set(personalSuperImportantPreset).size, personalSuperImportantPreset.length);
  assert.deepEqual(personalSuperImportantPreset.filter(id => !personalPreset.includes(id)), []);
  const state = { ...defaultState(), selected: [...personalPreset], superImportant: [...personalSuperImportantPreset] };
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
  assert.deepEqual(restoreWithCsvPreset(null), defaultState());
});

test('Michael Egyptens gemte valg ændrer ikke billedfilteret', () => {
  const values = new Map();
  const store = loadTripStore({
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, value)
  });
  const fresh = store.trips.find(trip => trip.name === 'Michael Egypten').packingList;
  assert.deepEqual(restoreWithPhotoPreset(null), defaultState());
  assert.deepEqual(fresh.checked, [
    'Pas', 'Kørekort', 'Dansk kørekort', 'Rejseforsikring', 'Gult og blåt sygesikringskort',
    'Gult sygesikringskort', 'Blåt sygesikringskort', 'Betalingskort', 'Ekstra betalingskort',
    'Pung', 'Guidebog', 'Underbukser', 'Aftersun', 'Aftersun-lotion',
    'Solcreme', 'Solcreme faktor 20'
  ]);
  assert.deepEqual(fresh.shopping, ['Rutebeskrivelse og offlinekort', 'Solcreme til ansigtet']);
  assert.ok(!fresh.selected.includes('Kontanter og lokal valuta'));
  assert.equal(new Set(defaultImportantItems).size, defaultImportantItems.length);
  assert.deepEqual(defaultImportantItems.filter(id => !allItems.some(item => item.id === id)), []);
  for (const id of ['Løs strandskjorte', 'Stråhat', 'Badeshorts', 'Badehåndklæde', 'Aftersun-lotion']) {
    assert.ok(fresh.selected.includes(id) && fresh.superImportant.includes(id), id);
  }
  for (const id of ['Rejseforsikring', 'Parfume']) {
    assert.ok(fresh.selected.includes(id) && fresh.superImportant.includes(id), id);
  }
  for (const id of ['Dansk kørekort', 'Kørekort', 'Gult sygesikringskort', 'Ekstra betalingskort', 'Toilettaske']) {
    assert.ok(fresh.selected.includes(id) && fresh.superImportant.includes(id), id);
  }
  for (const id of ['Smertestillende', 'Badesæbe', 'Mobiltelefon', 'Kuffert', 'Strandtaske']) {
    assert.ok(fresh.selected.includes(id) && fresh.superImportant.includes(id), id);
  }
  for (const id of ['Badebukser', 'Computer', 'Computer eller tablet og oplader', 'Computeroplader', 'Computermus']) {
    assert.ok(fresh.selected.includes(id) && fresh.superImportant.includes(id), id);
  }
  for (const id of ['Tandtråd', 'Tandstikker', 'Neglesæt 3-i-1', 'Undertøj', 'Sko og sandaler']) {
    assert.ok(fresh.selected.includes(id) && fresh.superImportant.includes(id), id);
  }
  for (const id of ['Balsamspray', 'Bagagetracker', 'Skønlitterær bog', 'Shorts']) {
    assert.ok(fresh.selected.includes(id) && fresh.superImportant.includes(id), id);
  }
  for (const id of ['Badesko', 'Ekstra sko', 'Billetter og boardingkort']) {
    assert.ok(!fresh.selected.includes(id), id);
  }
  assert.ok(fresh.selected.includes('Lille skuldertaske (crossbody)'));
  assert.ok(!fresh.superImportant.includes('Lille skuldertaske (crossbody)'));
  assert.ok(!fresh.selected.includes('Solhat'));
  for (const id of ['Vabelplastre', 'Myggespray', 'Hårtørrer', 'Regnslag', 'Paraply', 'Nye sko', 'Visum og indrejsetilladelse']) {
    assert.ok(!fresh.selected.includes(id), id);
    assert.ok(handwrittenPreset.includes(id), id);
  }
  assert.deepEqual(fresh.custom, ['sfd']);
  const updated = { ...fresh, checked: ['Pas'] };
  assert.deepEqual(restoreWithPhotoPreset(JSON.parse(serializeState(updated))), updated);
});

test('billedpunkterne erstatter tidligere valg én gang og efterfølgende ændringer bevares', () => {
  const previous = {
    selected: ['Pas', 'Babyalarm', 'custom:min ting'], superImportant: ['Pas', 'Babyalarm'],
    checked: ['Pas', 'Babyalarm'], shopping: ['Babyalarm'], custom: ['Min ting'],
    handwrittenPresetApplied: true, superImportantMigrationApplied: true, csvPresetApplied: true
  };
  const migrated = restoreWithPhotoPreset(previous);
  assert.deepEqual(migrated.selected, handwrittenPreset);
  assert.deepEqual(migrated.superImportant, handwrittenPreset);
  assert.deepEqual(migrated.checked, previous.checked);
  assert.deepEqual(migrated.shopping, previous.shopping);
  assert.deepEqual(migrated.custom, previous.custom);
  let updated = setItemSelected(migrated, 'Pas', false);
  updated = setItemSelected(updated, 'Babyalarm', true);
  assert.deepEqual(restoreWithPhotoPreset(JSON.parse(serializeState(updated))), updated);
  assert.deepEqual(restoreWithPhotoPreset(JSON.parse(serializeState(defaultState()))), defaultState());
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
  assert.deepEqual(barbergrej.children.map(item => item.id), [...subItems.Barbergrej, ...additionalSubItems.Barbergrej]);
  assert.equal(groups.flatMap(getGroupItems).filter(item => item.id === 'Barberskraber').length, 1);
  assert.equal(progress(state).completed, 3);
  assert.equal(progress(state).total, 4);
});

test('punkter i flere grupper deler markeringer og tælles kun én gang', () => {
  const rootIds = new Set(categories.flatMap(category => category.items));
  const originalIds = new Set(categories.flatMap(category => category.items.flatMap(id => [id, ...(subItems[id] || [])])));
  for (const [parent, children] of Object.entries(additionalSubItems)) {
    assert.ok(rootIds.has(parent), parent);
    for (const child of children) {
      assert.ok(originalIds.has(child) && !(subItems[parent] || []).includes(child), `${parent}: ${child}`);
    }
  }
  let state = setItemSelected(defaultState(), 'Løbestrømper', true);
  state = setItemSuperImportant(state, 'Løbestrømper', true);
  state = { ...state, checked: ['Løbestrømper'], shopping: ['Løbestrømper'] };
  const restored = restoreState(JSON.parse(serializeState(state)));
  assert.deepEqual(restored, state);
  const groups = getGroups(restored);
  const roots = groups.flatMap(group => group.items);
  for (const parent of ['Strømper', 'Løbetøj']) {
    assert.ok(roots.find(item => item.id === parent).children.some(child => child.id === 'Løbestrømper'));
  }
  assert.deepEqual(progress(restored), { completed: 1, total: 1, percent: 100 });
  assert.deepEqual(getShoppingItems(restored).map(item => item.id), ['Løbestrømper']);
  const counts = getFilterCounts(groups, getRelevantItems(['running'], roots));
  assert.equal(counts.highlighted + counts.dimmed, allItems.length);
  assert.ok(!getRelevantItems(['running'], roots, ['running']).has('Løbestrømper'));

  for (const id of ['Badehåndklæde', 'Solstolhåndklæde', 'Turhåndklæde']) {
    assert.ok(roots.find(item => item.id === 'Håndklæder').children.some(child => child.id === id));
  }
  const withoutHolidayHome = getRelevantItems([], roots, ['holidayhome']);
  assert.ok(!withoutHolidayHome.has('Håndklæder'));
  assert.ok(withoutHolidayHome.has('Badehåndklæde') && withoutHolidayHome.has('Turhåndklæde'));
});

test('punkter findes i relevante kategorier og undergrupper på tværs', () => {
  const canonicalIds = new Set(categories.flatMap(category => category.items.flatMap(id => [id, ...(subItems[id] || [])])));
  for (const [categoryId, ids] of Object.entries(additionalCategoryItems)) {
    const category = categories.find(entry => entry.id === categoryId);
    assert.ok(category, categoryId);
    assert.equal(new Set(ids).size, ids.length, categoryId);
    for (const id of ids) {
      assert.ok(canonicalIds.has(id) && !category.items.includes(id), `${categoryId}: ${id}`);
    }
  }
  const state = {
    ...defaultState(), selected: ['Badebukser'], superImportant: ['Badebukser'],
    checked: ['Badebukser'], shopping: ['Badebukser']
  };
  const groups = getGroups(state);
  for (const categoryId of ['clothes', 'beach']) {
    const group = groups.find(entry => entry.id === categoryId);
    const swimwear = group.items.find(item => item.id === 'Badetøj');
    assert.ok(swimwear.children.some(item => item.id === 'Badebukser'), categoryId);
  }
  for (const [categoryId, parent, child] of [
    ['clothes', 'Bukser', 'Skibukser'],
    ['clothes', 'Sko og sandaler', 'Badesko'],
    ['electronics', 'Mobiltelefon', 'Mobiloplader'],
    ['electronics', 'Strøm og opladning', 'Computeroplader'],
    ['beach', 'Svømmeudstyr', 'Svømmefødder'],
    ['outdoor', 'Løbeudstyr', 'Løbestrømper'],
    ['outdoor', 'Skiudstyr', 'Skistrømper'],
    ['work', 'Computer eller tablet og oplader', 'Computer']
  ]) {
    const group = groups.find(entry => entry.id === categoryId);
    const item = group.items.find(entry => entry.id === parent);
    assert.ok(item?.children.some(entry => entry.id === child), `${parent}: ${child}`);
  }
  assert.deepEqual(progress(state), { completed: 1, total: 1, percent: 100 });
  assert.deepEqual(getShoppingItems(state).map(item => item.id), ['Badebukser']);
  const roots = groups.flatMap(group => group.items);
  assert.ok(getRelevantItems(['sun'], roots).has('Badebukser'));
  assert.ok(!getRelevantItems(['sun'], roots, ['beach']).has('Badebukser'));
  assert.ok(getRelevantItems([], roots, ['beach']).has('Solcreme'));
  assert.ok(getRelevantItems([], roots, ['work']).has('Computer'));
  assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
});

test('bøger samles på tværs uden at ændre tidligere bogvalg', () => {
  const state = {
    ...defaultState(), selected: ['Guidebog', 'Bog'], superImportant: ['Guidebog'],
    checked: ['Guidebog'], shopping: ['Guidebog']
  };
  const groups = getGroups(state);
  for (const categoryId of ['handbag', 'beach', 'holidayhome']) {
    const group = groups.find(entry => entry.id === categoryId);
    const section = getGroupSections(group).find(entry => entry.title === 'Bøger og læsning');
    const books = section.items.find(item => item.id === 'Bog eller magasin');
    for (const id of ['Guidebog', 'Bog', 'Skønlitterær bog', 'Faglitteratur', 'Børnebog', 'E-bog', 'Lydbog', 'Magasin']) {
      assert.ok(books.children.some(child => child.id === id), `${categoryId}: ${id}`);
    }
    assert.ok(section.items.some(item => item.id === 'E-bogslæser'));
  }
  const documents = groups.find(group => group.id === 'documents');
  assert.ok(documents.items.find(item => item.id === 'Kort og rejseguide').children.some(item => item.id === 'Guidebog'));
  assert.ok(groups.find(group => group.id === 'family').items.some(item => item.id === 'Børnebog'));
  const roots = groups.flatMap(group => group.items);
  assert.ok(getRelevantItems(['children'], roots).has('Børnebog'));
  assert.ok(getRelevantItems(['family-holiday'], roots).has('Børnebog'));
  const withoutChildren = getRelevantItems([], roots, ['children']);
  assert.ok(!withoutChildren.has('Børnebog') && withoutChildren.has('Guidebog'));
  assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
  assert.deepEqual(progress(state), { completed: 1, total: 2, percent: 50 });
  assert.deepEqual(getShoppingItems(state).map(item => item.id), ['Guidebog']);
  assert.ok(defaultImportantItems.includes('Skønlitterær bog'));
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
  assert.ok(group.items.find(item => item.id === 'Duft og deodorant').children.some(item => item.id === 'Aftershave'));
});

test('duftprodukter grupperes uden at ændre eksisterende markeringer', () => {
  const previous = {
    selected: ['Deodorant', 'Deostick', 'Parfume', 'Aftershave'],
    superImportant: ['Parfume'], checked: ['Deodorant'], shopping: ['Aftershave'], custom: []
  };
  const state = restoreState(JSON.parse(serializeState(previous)));
  assert.deepEqual(state, { ...defaultState(), ...previous });
  const groups = getGroups(state);
  const roots = groups.flatMap(group => group.items);
  const fragrance = roots.find(item => item.id === 'Duft og deodorant');
  assert.deepEqual(fragrance.children.map(item => item.id), previous.selected);
  assert.ok(previous.selected.every(id => !roots.some(item => item.id === id)));
  const relevant = getRelevantItems(['sun'], roots);
  assert.ok(relevant.has('Deodorant') && relevant.has('Deostick'));
  assert.equal(progress(state).total, 4);
});

test('beslægtede ting og arbejdspunkter samles uden at ændre gemte valg', () => {
  const previous = {
    selected: ['Kørekort', 'Internationalt kørekort', 'Visitkort', 'Jakke', 'Mobiloplader'],
    superImportant: ['Visitkort'], checked: ['Kørekort', 'Jakke'],
    shopping: ['Internationalt kørekort', 'Mobiloplader'], custom: []
  };
  const state = restoreState(JSON.parse(serializeState(previous)));
  assert.deepEqual(state, { ...defaultState(), ...previous });
  const groups = getGroups(state);
  const roots = groups.flatMap(group => group.items);
  for (const [parent, children] of [
    ['Kørekort', ['Dansk kørekort', 'Internationalt kørekort']],
    ['Billetter og reservationer', ['Billetter og boardingkort', 'Bookingbekræftelser']],
    ['Betaling og valuta', ['Betalingskort', 'Kontanter og lokal valuta']],
    ['Jakker', ['Jakke', 'Skaljakke']],
    ['Sko og sandaler', ['Sandaler', 'Behagelige sko']],
    ['Strøm og opladning', ['Mobiloplader', 'Rejseadapter']],
    ['Bagagetilbehør', ['Bagagevægt', 'Pakkeposer']],
    ['Solstol og strandplads', ['Solstolhåndklæde', 'Strandstol']]
  ]) {
    const item = roots.find(root => root.id === parent);
    assert.ok(item, parent);
    assert.ok(children.every(child => item.children.some(entry => entry.id === child)), parent);
  }
  const work = groups.find(group => group.id === 'work');
  for (const id of ['Visitkort', 'Adgangskort til arbejde', 'Firmabetalingskort', 'Præsentationsmateriale', 'Sæt autosvar på arbejdsmail']) {
    assert.ok(work.items.some(item => item.id === id), id);
    assert.ok(getRelevantItems(['topic-work'], roots).has(id), id);
    assert.ok(!getRelevantItems([], roots, ['work']).has(id), id);
  }
  assert.ok(getRelevantItems(['topic-home-preparation'], roots).has('Sæt autosvar på arbejdsmail'));
  assert.ok(!getRelevantItems([], roots, ['home-preparation']).has('Sæt autosvar på arbejdsmail'));
  assert.equal(progress(state).total, previous.selected.length);
});

test('undertøj og relateret udstyr ligger i relevante grupper og bevarer markeringer', () => {
  const previous = {
    selected: ['Undertrøjer', 'Oplader til babyalarm', 'Vaskemiddel til tøj', 'Svømmebriller'],
    superImportant: ['Undertrøjer'], checked: ['Undertrøjer'],
    shopping: ['Oplader til babyalarm', 'Vaskemiddel til tøj'], custom: []
  };
  const state = restoreState(JSON.parse(serializeState(previous)));
  assert.deepEqual(state, { ...defaultState(), ...previous });
  const groups = getGroups(state);
  for (const [category, parent, children] of [
    ['clothes', 'Undertøj', ['Undertrøjer', 'Indershorts', 'Varmt undertøj', 'Svedtransporterende undertøj']],
    ['electronics', 'E-bogslæser', ['Oplader til e-bogslæser']],
    ['family', 'Babyalarm', ['Oplader til babyalarm']],
    ['family', 'Børnemundpleje', ['Børnetandbørste', 'Børnetandpasta']],
    ['handbag', 'Tøjvask på rejsen', ['Vaskemiddel til tøj', 'Tørresnor og klemmer']],
    ['beach', 'Svømmeudstyr', ['Svømmebriller', 'Badehætte']],
    ['holidayhome', 'Opvaske- og rengøringsgrej', ['Opvaskebørste', 'Skuresvamp']]
  ]) {
    const item = groups.find(group => group.id === category).items.find(root => root.id === parent);
    assert.ok(item, parent);
    assert.ok(children.every(child => item.children.some(entry => entry.id === child)), parent);
  }
  const roots = groups.flatMap(group => group.items);
  assert.ok(getRelevantItems(['handwritten'], roots).has('Undertrøjer') === false);
  assert.ok(getRelevantItems(['ski'], roots).has('Varmt undertøj'));
  assert.ok(getRelevantItems(['camping-holiday'], roots).has('Vaskemiddel til tøj'));
  assert.ok(getRelevantItems(['family-holiday'], roots).has('Oplader til babyalarm'));
  assert.ok(!getRelevantItems([], roots, ['children']).has('Oplader til babyalarm'));
  assert.equal(progress(state).total, previous.selected.length);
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
    'Forebyggende diarrémiddel', 'Stoppende diarrémiddel', 'Imodium Plus'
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
    ...defaultState(),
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

test('antal og tasker gemmes for hovedpunkter, underpunkter og egne ting', () => {
  let state = { ...defaultState(), custom: ['Min ting'] };
  for (const [id, quantity, bag] of [
    ['Pas', 2, 'hand-luggage'],
    ['Barbermaskine', 999, 'suitcase'],
    ['custom:min ting', 3, 'shoulder-bag']
  ]) {
    state = setItemQuantity(state, id, quantity);
    state = setItemBag(state, id, bag);
  }
  assert.deepEqual(state.quantities, { Pas: 2, Barbermaskine: 999, 'custom:min ting': 3 });
  assert.deepEqual(state.bags, { Pas: 'hand-luggage', Barbermaskine: 'suitcase', 'custom:min ting': 'shoulder-bag' });
  assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
  assert.deepEqual(restoreWithPhotoPreset(JSON.parse(serializeState(state))), state);
});

test('pakket antal synkroniseres med den ældre afkrydsningsliste', () => {
  let state = setItemQuantity(defaultState(), 'Pas', 3);
  state = setItemPackedQuantity(state, 'Pas', 1);
  assert.deepEqual(state.packedQuantities, { Pas: 1 });
  assert.deepEqual(state.checked, []);
  state = setItemPackedQuantity(state, 'Pas', 99);
  assert.deepEqual(state.packedQuantities, {});
  assert.deepEqual(state.checked, ['Pas']);
  state = setItemPackedQuantity(state, 'Pas', 0);
  assert.deepEqual(state.packedQuantities, {});
  assert.deepEqual(state.checked, []);

  state = synchronizeCheckedQuantity(state, 'Pas', true);
  assert.deepEqual(state.packedQuantities, {});
  assert.deepEqual(state.checked, ['Pas']);
  state = synchronizeCheckedQuantity(state, 'Pas', false);
  assert.deepEqual(state.packedQuantities, {});
  assert.deepEqual(state.checked, []);
  assert.throws(() => setItemPackedQuantity(state, 'Pas', -1), RangeError);
  assert.throws(() => setItemPackedQuantity(state, 'Pas', 1.5), RangeError);
  assert.throws(() => synchronizeCheckedQuantity(state, 'Pas', 'true'), TypeError);
});

test('ændring af totalantal bevarer og begrænser pakket antal uden at pakke nye enheder', () => {
  let state = setItemQuantity(defaultState(), 'Pas', 2);
  state = synchronizeCheckedQuantity(state, 'Pas', true);
  state = setItemQuantity(state, 'Pas', 5);
  assert.deepEqual(state.packedQuantities, { Pas: 2 });
  assert.deepEqual(state.checked, []);
  state = setItemQuantity(state, 'Pas', 1);
  assert.deepEqual(state.packedQuantities, {});
  assert.deepEqual(state.checked, ['Pas']);

  const legacy = setItemQuantity({ ...defaultState(), checked: ['Pas'] }, 'Pas', 4);
  assert.deepEqual(legacy.packedQuantities, { Pas: 1 });
  assert.deepEqual(legacy.checked, []);
});

test('ældre afkrydsninger migreres til fuldt pakket antal og ugyldige data renses', () => {
  const legacy = restoreState({ checked: ['Pas', 'custom:min ting'], custom: ['Min ting'], quantities: { Pas: 3 } });
  assert.deepEqual(legacy.packedQuantities, {});
  assert.deepEqual(legacy.checked, ['Pas', 'custom:min ting']);
  assert.deepEqual(restoreState(JSON.parse(serializeState(legacy))), legacy);

  const restored = restoreState({
    checked: ['Pas', 'Balsam'], quantities: { Pas: 2 },
    packedQuantities: { Pas: 1, Balsam: 999, Ukendt: 2, Barbergrej: -1 }
  });
  assert.deepEqual(restored.packedQuantities, { Pas: 1 });
  assert.deepEqual(restored.checked, ['Balsam']);
  for (const value of [-1, 1000, 1.5, '2', true, null]) {
    assert.deepEqual(restoreState({ packedQuantities: { Pas: value } }).packedQuantities, {});
  }
});

test('nye taskevalg og tidligere taskevalg kan gemmes og gendannes', () => {
  for (const bag of ['small-suitcase', 'suitcase', 'backpack', 'computer-bag', 'on-body', 'hand-luggage', 'both-suitcases', 'shoulder-bag']) {
    const state = setItemBag(defaultState(), 'Pas', bag);
    assert.equal(state.bags.Pas, bag);
    assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
  }
});

test('standardantal og ingen taske fjerner kun punktets egen mapværdi', () => {
  const state = {
    ...defaultState(), quantities: { Pas: 2, Balsam: 4 }, bags: { Pas: 'hand-luggage', Balsam: 'suitcase' }
  };
  const original = structuredClone(state);
  const resetQuantity = setItemQuantity(state, 'Pas', 1);
  assert.deepEqual(resetQuantity.quantities, { Balsam: 4 });
  assert.equal(resetQuantity.bags, state.bags);
  for (const noBag of [null, undefined, '']) {
    const resetBag = setItemBag(resetQuantity, 'Pas', noBag);
    assert.deepEqual(resetBag.bags, { Balsam: 'suitcase' });
    assert.equal(resetBag.quantities, resetQuantity.quantities);
    assert.deepEqual(restoreState(JSON.parse(serializeState(resetBag))), resetBag);
  }
  assert.deepEqual(state, original);
});

test('helpers afviser ugyldige værdier og IDer uden at ændre eksisterende metadata', () => {
  const state = { ...defaultState(), quantities: { Pas: 2 }, bags: { Pas: 'suitcase' } };
  const original = structuredClone(state);
  for (const invalid of [0, -1, 1000, 1.5, NaN, Infinity, '2', true, null, undefined, {}, []]) {
    assert.throws(() => setItemQuantity(state, 'Pas', invalid), {
      name: 'RangeError', message: 'Antal skal være et heltal mellem 1 og 999.'
    });
  }
  for (const invalid of ['unknown-bag', 'Suitcase', 1, false, {}, [], ['backpack']]) {
    assert.throws(() => setItemBag(state, 'Pas', invalid), {
      name: 'TypeError', message: 'Ugyldig taske.'
    });
  }
  for (const id of ['unknown', 'custom:ukendt', '', null, 42, '__proto__']) {
    assert.throws(() => setItemQuantity(state, id, 2), {
      name: 'TypeError', message: 'Ukendt pakkepunkt.'
    });
    assert.throws(() => setItemBag(state, id, 'suitcase'), {
      name: 'TypeError', message: 'Ukendt pakkepunkt.'
    });
  }
  assert.deepEqual(state, original);
  const legacy = { selected: [], superImportant: [], checked: [], shopping: [], custom: [] };
  assert.deepEqual(setItemQuantity(legacy, 'Pas', 2).quantities, { Pas: 2 });
  assert.deepEqual(setItemBag(legacy, 'Pas', 'suitcase').bags, { Pas: 'suitcase' });
});

test('gendannelse validerer mapform, IDer og værdier uden konvertering', () => {
  for (const input of [null, undefined, [], [['Pas', 2]], 'Pas', 2, true]) {
    const state = restoreState({ quantities: input, bags: input });
    assert.deepEqual(state.quantities, {});
    assert.deepEqual(state.bags, {});
  }
  for (const quantity of [0, -2, 1000, 2.5, NaN, Infinity, '2', true, null, {}, []]) {
    assert.deepEqual(restoreState({ quantities: { Pas: quantity } }).quantities, {});
  }
  for (const bag of ['unknown-bag', '', null, undefined, true, 2, {}, [], ['backpack']]) {
    assert.deepEqual(restoreState({ bags: { Pas: bag } }).bags, {});
  }
  const state = restoreState({
    selected: [],
    quantities: { Pas: 1, Balsam: 999, Bleer: 2, unknown: 2, 'custom:ukendt': 3 },
    bags: { Pas: 'hand-luggage', Balsam: 'suitcase', Bleer: 'shoulder-bag', unknown: 'suitcase' }
  });
  assert.deepEqual(state.quantities, { Balsam: 999, Bleer: 2 });
  assert.deepEqual(state.bags, { Pas: 'hand-luggage', Balsam: 'suitcase', Bleer: 'shoulder-bag' });
  assert.deepEqual(state.selected, []);
  assert.deepEqual(restoreState({ checked: ['Pas'] }).quantities, {});
  assert.deepEqual(restoreWithPhotoPreset(null).bags, {});
});

test('antal og tasker migrerer egne og omdøbte IDer med kanoniske værdier som prioritet', () => {
  const saved = {
    custom: ['  Balsam  ', 'Min ting'],
    quantities: { 'custom:balsam': 3, 'custom:min ting': 4, Sportsur: 2 },
    bags: { 'custom:balsam': 'suitcase', 'custom:min ting': 'shoulder-bag', Sportsur: 'hand-luggage' }
  };
  const original = structuredClone(saved);
  const state = restoreState(saved);
  assert.deepEqual(state.custom, ['Min ting']);
  assert.deepEqual(state.quantities, { Balsam: 3, 'custom:min ting': 4, 'Løbeur / sportsur': 2 });
  assert.deepEqual(state.bags, { Balsam: 'suitcase', 'custom:min ting': 'shoulder-bag', 'Løbeur / sportsur': 'hand-luggage' });
  assert.deepEqual(restoreState(JSON.parse(serializeState(state))), state);
  for (const quantities of [
    { Balsam: 1, 'custom:balsam': 3 },
    { 'custom:balsam': 3, Balsam: 1 }
  ]) {
    const restored = restoreState({ ...saved, quantities, bags: { Balsam: 'hand-luggage', 'custom:balsam': 'suitcase' } });
    assert.deepEqual(restored.quantities, {});
    assert.deepEqual(restored.bags.Balsam, 'hand-luggage');
  }
  assert.deepEqual(saved, original);
});

test('antal ændrer ikke markeringer, tasker eller indkøb og holder pakket fremgang præcis', () => {
  const state = {
    ...defaultState(), selected: ['Pas'], superImportant: ['Pas'],
    checked: ['Pas'], shopping: ['Pas']
  };
  const original = structuredClone(state);
  const updated = setItemBag(setItemQuantity(state, 'Pas', 999), 'Pas', 'suitcase');
  for (const field of ['selected', 'superImportant', 'shopping', 'custom']) {
    assert.equal(updated[field], state[field]);
  }
  assert.deepEqual(updated.packedQuantities, { Pas: 1 });
  assert.deepEqual(updated.checked, []);
  assert.deepEqual(progress(updated), { completed: 0, total: 1, percent: 0 });
  assert.deepEqual(getShoppingItems(updated), getShoppingItems(state));
  assert.deepEqual(getGroups(updated), getGroups(state));
  const deselected = setItemSelected(updated, 'Pas', false);
  const important = setItemSuperImportant(deselected, 'Balsam', true);
  assert.equal(important.quantities, updated.quantities);
  assert.equal(important.bags, updated.bags);
  assert.deepEqual(restoreState(JSON.parse(serializeState(deselected))), deselected);
  assert.deepEqual(state, original);
});
