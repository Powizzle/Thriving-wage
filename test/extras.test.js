import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { suggestOffer } from '../src/negotiation.js';
import { planWages } from '../src/planner.js';
import { equivalentTakeHome } from '../src/global.js';

const jm = JSON.parse(readFileSync(new URL('../packs/jamaica.json', import.meta.url)));
const levels = { minimumViable: 187213, livable: 212327, thriving: 321729, legalMinimum: 73667 };

test('ceiling above thriving suggests the thriving wage', () => {
  const s = suggestOffer({ ...levels, ceiling: 400000 });
  assert.equal(s.type, 'meets_thriving');
  assert.equal(s.amountNow, 321729);
});

test('ceiling above thriving never suggests more than the ask or less than the range', () => {
  assert.equal(suggestOffer({ ...levels, ceiling: 400000, ask: 280000 }).amountNow, 280000);
  assert.equal(suggestOffer({ ...levels, ceiling: 400000, ask: 100000 }).amountNow, 212327);
});

test('ceiling inside the range suggests the ceiling plus benefits', () => {
  const s = suggestOffer({ ...levels, ceiling: 250000 });
  assert.equal(s.type, 'ceiling_plus_benefits');
  assert.equal(s.amountNow, 250000);
  assert.equal(s.benefitsGap, 71729);
});

test('ceiling below livable suggests a phased plan and flags it', () => {
  const s = suggestOffer({ ...levels, ceiling: 180000 });
  assert.equal(s.type, 'phased_plan');
  assert.deepEqual(s.steps.map((x) => x.amount), [212327, 321729]);
  assert.ok(s.flags.includes('below_minimum_viable'));
});

test('going rate raises the target range and is flagged when not met', () => {
  const s = suggestOffer({ ...levels, goingRate: 250000, ceiling: 230000 });
  assert.equal(s.targetRange.low, 250000);
  assert.equal(s.type, 'phased_plan');
  assert.ok(s.flags.includes('below_going_rate'));
});

test('never suggests below the legal minimum', () => {
  const s = suggestOffer({ ...levels, ceiling: 50000 });
  assert.equal(s.type, 'below_legal_minimum');
  assert.equal(s.amountNow, null);
});

test('wage planner break-even', () => {
  const p = planWages({ headcount: 20, averageGross: 180000, leaversLastYear: 6, targetGross: 212327 }, jm);
  assert.equal(Math.round(p.liftPerPerson), 32327);
  assert.equal(Math.round(p.costPerLeaver), 432000);
  assert.ok(p.annualLiftCost > 32327 * 12 * 20); // includes employer contributions
  assert.ok(Math.abs(p.leaversToAvoid - p.annualLiftCost / 432000) < 1e-9);
});

test('wage planner: no lift needed when pay already meets the target', () => {
  assert.equal(planWages({ headcount: 5, averageGross: 250000, targetGross: 212327 }, jm).annualLiftCost, 0);
});

test('equivalent take-home abroad', () => {
  const e = equivalentTakeHome({ homeNet: 200000, costRatio: 1.5, fxRate: 0.0064, moveCosts: 20000 });
  assert.equal(e.inHomeCurrency, 320000);
  assert.ok(Math.abs(e.inHostCurrency - 2048) < 1e-9);
});
