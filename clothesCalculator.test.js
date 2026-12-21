import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays, calculateClothes, createClothesPlan, daysBetween } from './clothesCalculator.js';

test('begge rejsedage tæller med, også hen over måned og skuddag', () => {
  assert.equal(daysBetween('2028-02-27', '2028-03-01'), 4);
  assert.equal(addDays('2028-02-27', 3), '2028-03-01');
  assert.equal(daysBetween('2026-03-28', '2026-03-30'), 3);
  assert.equal(daysBetween('2026-02-30', '2026-03-01'), null);
});

test('kalender og totaler følger skifteintervaller og viser genbrug', () => {
  const plan = { ...createClothesPlan(), start: '2026-12-21', end: '2026-12-27', days: '7' };
  const { totals, calendar } = calculateClothes(plan);
  assert.deepEqual(totals, {
    underwear: { base: 7, extra: 0 },
    socks: { base: 7, extra: 0 },
    shirts: { base: 4, extra: 0 },
    trousers: { base: 3, extra: 0 }
  });
  assert.equal(calendar.length, 7);
  assert.equal(calendar[0].date, '2026-12-21');
  assert.equal(calendar[6].date, '2026-12-27');
  assert.deepEqual(calendar.map(day => day.items.find(item => item.id === 'shirts').number), [1, 1, 2, 2, 3, 3, 4]);
  assert.deepEqual(calendar.map(day => day.items.find(item => item.id === 'trousers').number), [1, 1, 1, 2, 2, 2, 3]);
});

test('reserve og sokkefrit valg påvirker totaler uden at fordele reserve på dage', () => {
  const plan = { ...createClothesPlan(), start: '2026-12-21', end: '2026-12-21', days: '1', noSocks: true };
  plan.extras.underwear = '2';
  plan.extras.socks = '3';
  plan.intervals.socks = '';
  const { totals, calendar } = calculateClothes(plan);
  assert.deepEqual(totals.underwear, { base: 1, extra: 2 });
  assert.deepEqual(totals.socks, { base: 0, extra: 0 });
  assert.equal(calendar[0].items.find(item => item.id === 'underwear').number, 1);
  assert.ok(!calendar[0].items.some(item => item.id === 'socks'));
  assert.ok(calculateClothes({ ...plan, noSocks: false }).error);
});

test('ugyldige datoer, antal og intervaller giver tydelige fejl', () => {
  const plan = { ...createClothesPlan(), start: '2026-12-21', end: '2026-12-27', days: '7' };
  assert.ok(calculateClothes({ ...plan, end: '2026-12-20' }).error);
  assert.ok(calculateClothes({ ...plan, days: '367' }).error);
  assert.ok(calculateClothes({ ...plan, days: '1' }).error);
  assert.ok(calculateClothes({ ...plan, intervals: { ...plan.intervals, shirts: '0' } }).error);
  assert.ok(calculateClothes({ ...plan, extras: { ...plan.extras, underwear: '-1' } }).error);
});
