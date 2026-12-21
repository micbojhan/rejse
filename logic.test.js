import test from 'node:test';
import assert from 'node:assert/strict';
import { allItems, defaultState, getGroups, isRecommended, normalizeName, parseItem, progress, restoreState } from './logic.js';

test('alle faste punkter er entydige', () => {
  const names = allItems.map(item => normalizeName(item.name));
  assert.equal(new Set(names).size, names.length);
});

test('rejsevalg fremhæver relevante punkter uden at skjule resten', () => {
  const state = defaultState();
  const item = parseItem('Bleer|baby');
  assert.equal(isRecommended(item, state), false);
  assert.ok(getGroups(state).some(group => group.other.some(entry => entry.id === 'Bleer')));
  state.travelers.push('baby');
  assert.equal(isRecommended(item, state), true);
  assert.ok(getGroups(state).some(group => group.recommended.some(entry => entry.id === 'Bleer')));
});

test('dagstur nedprioriterer overnatning men skjuler den ikke', () => {
  const state = defaultState();
  state.duration = 'day';
  const groups = getGroups(state);
  assert.ok(groups.some(group => group.other.some(item => item.name === 'Nattøj')));
  state.duration = 'week';
  assert.ok(getGroups(state).some(group => group.recommended.some(item => item.name === 'Nattøj')));
});

test('rejser af forskellig længde fremhæver forskellige punkter', () => {
  const state = defaultState();
  const laundry = parseItem('Vasketøjspose|week,long');
  const detergent = parseItem('Vaskemiddel til tøj|backpacking,camping,long');
  state.duration = 'short';
  assert.equal(isRecommended(laundry, state), false);
  state.duration = 'week';
  assert.equal(isRecommended(laundry, state), true);
  assert.equal(isRecommended(detergent, state), false);
  state.duration = 'long';
  assert.equal(isRecommended(detergent, state), true);
});

test('fremgang tæller anbefalede punkter og bevarer øvrige afkrydsninger', () => {
  const state = defaultState();
  state.checked = ['Pas', 'Bleer'];
  const result = progress(state);
  assert.equal(result.completed, 1);
  assert.equal(result.allChecked, 2);
  state.travelers.push('baby');
  assert.equal(progress(state).completed, 2);
});

test('gendannelse validerer gemte værdier og fjerner dubletter', () => {
  const state = restoreState({
    duration: 'invalid', travelers: ['baby', 'baby', 'unknown'], plans: ['beach', 'bad'],
    checked: ['Pas', 'Pas', 'unknown', 'custom:egen ting'],
    custom: ['  Egen  ting ', 'egen ting', 'Pas', '', 42]
  });
  assert.equal(state.duration, 'week');
  assert.deepEqual(state.travelers, ['baby']);
  assert.deepEqual(state.plans, ['beach']);
  assert.deepEqual(state.custom, ['Egen ting']);
  assert.deepEqual(state.checked, ['Pas', 'custom:egen ting']);
});

test('standardtilstand returneres ved ugyldige data', () => {
  assert.deepEqual(restoreState(null), defaultState());
  assert.deepEqual(restoreState([]), defaultState());
});
