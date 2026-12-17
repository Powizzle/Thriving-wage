// Employer wage planner — simple preview that works from average pay.
import { employerCost } from './thriving-wage.js';

export function planWages({ headcount, averageGross, leaversLastYear = 0, replacementCostPct = 0.20, targetGross }, pack) {
  const liftPerPerson = Math.max(0, targetGross - averageGross);
  const employerLiftPerPerson = liftPerPerson === 0 ? 0
    : employerCost(targetGross, pack) - employerCost(averageGross, pack);
  const annualLiftCost = employerLiftPerPerson * 12 * headcount;
  const costPerLeaver = averageGross * 12 * replacementCostPct;
  const turnoverCostNow = costPerLeaver * leaversLastYear;
  const leaversToAvoid = costPerLeaver > 0 ? annualLiftCost / costPerLeaver : null;
  return {
    liftPerPerson, annualLiftCost, costPerLeaver, turnoverCostNow, leaversToAvoid,
    coveredByTurnoverAlone: leaversToAvoid != null && leaversToAvoid <= leaversLastYear,
  };
}
