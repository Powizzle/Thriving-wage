import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calculate, netFromGross, grossFromNet, employerCost } from '../src/thriving-wage.js';

const jm = JSON.parse(readFileSync(new URL('../packs/jamaica.json', import.meta.url)));
const essentials = { housing: 60000, utilities: 12000, food: 45000, transport: 20000,
  phoneInternet: 8000, health: 5000, clothingPersonal: 8000, familySupport: 10000 };
const r = (n) => Math.round(n);

test('worked example: single adult, essentials 168,000', () => {
  const out = calculate({ essentials, currentNetPay: 200000 }, jm);
  assert.equal(r(out.minimumViable.netMonthly), 168000);
  assert.equal(r(out.minimumViable.grossMonthly), 187213);
  assert.equal(r(out.livable.netMonthly), 185220);
  assert.equal(r(out.livable.grossMonthly), 212327);
  assert.equal(r(out.thriving.netMonthly), 260234);
  assert.equal(r(out.thriving.grossMonthly), 321729);
  assert.equal(r(out.thriving.grossHourly), 1856);
  assert.equal(out.index.band, 'Living');
  assert.equal(out.index.value.toFixed(2), '0.77');
  assert.equal(r(employerCost(out.thriving.grossMonthly, jm)), 361607);
});

test('ongoing health condition raises every level and the emergency fund', () => {
  const out = calculate({ essentials, hasCondition: true, conditionCosts: 15000 }, jm);
  assert.equal(r(out.minimumViable.grossMonthly), 209090);
  assert.equal(r(out.livable.grossMonthly), 236446);
  assert.equal(r(out.thriving.netMonthly), 308689);
  assert.equal(r(out.thriving.grossMonthly), 392397);
});

test('going rate above the livable wage triggers the alert and sets the minimum ask', () => {
  const out = calculate({ essentials, goingRateGross: 250000 }, jm);
  assert.equal(out.goingRate.alert, true);
  assert.equal(out.minimumAskGrossMonthly, 250000);
});

test('going rate below the minimum viable wage never lowers the floor', () => {
  const out = calculate({ essentials, goingRateGross: 150000 }, jm);
  assert.equal(out.goingRate.alert, false);
  assert.equal(r(out.minimumAskGrossMonthly), 187213);
});

test('no income tax below the threshold', () => {
  const g = 100000;
  const nis = g * 0.03;
  assert.ok(Math.abs(netFromGross(g, jm) - (g - nis - g * 0.02 - (g - nis) * 0.0225)) < 0.01);
});

test('NIS is capped and the 30% band applies above J$6M a year', () => {
  const g = 1000000; // 12M a year
  const nis = (5000000 / 12) * 0.03;
  const statutory = (g - nis) * 12;
  const tax = ((6000000 - 1902360) * 0.25 + (statutory - 6000000) * 0.30) / 12;
  const expected = g - nis - g * 0.02 - (g - nis) * 0.0225 - tax;
  assert.ok(Math.abs(netFromGross(g, jm) - expected) < 0.01);
});

test('gross-up round trip', () => {
  for (const n of [50000, 168000, 400000, 900000]) {
    assert.ok(Math.abs(netFromGross(grossFromNet(n, jm), jm) - n) < 0.01);
  }
});

test('a benefit cannot lower a group below zero', () => {
  const out = calculate({ essentials, benefits: { health: 99999 } }, jm);
  assert.equal(r(out.minimumViable.netMonthly), 163000);
});
