// Thriving Wage formula v1.0 — reference implementation.
// Pure functions, no dependencies. All amounts are monthly unless a name says otherwise.

export const DEFAULTS = Object.freeze({
  inflation: 0.05,              // fallback when no national figure is loaded
  margin: 0.05,                 // margin for the unexpected
  wantsPct: 0.15,
  savingsPct: 0.10,
  growthPct: 0.03,
  emergencyMonths: 3,
  emergencyMonthsWithCondition: 6,
  emergencyBuildMonths: 24,
});

export const ESSENTIAL_GROUPS = Object.freeze([
  'housing', 'utilities', 'food', 'transport', 'phoneInternet', 'health',
  'childcareSchooling', 'clothingPersonal', 'familySupport', 'minDebtPayments',
]);

function contributions(grossMonthly, list) {
  const paid = {};
  for (const c of list) {
    let base = grossMonthly;
    if (c.base === 'gross_less') for (const id of c.less) base -= paid[id] ?? 0;
    if (c.annualEarningsCap) base = Math.min(base, c.annualEarningsCap / 12);
    paid[c.id] = base * c.rate;
  }
  return paid;
}

/** Take-home pay for a monthly gross salary under a country pack. */
export function netFromGross(grossMonthly, pack) {
  const paid = contributions(grossMonthly, pack.employee.contributions);
  const tax = pack.employee.incomeTax;
  let statutory = grossMonthly * 12;
  for (const id of tax.deductBeforeTax) statutory -= paid[id] * 12;
  let annualTax = 0;
  let lower = tax.annualThreshold;
  for (const band of tax.bands) {
    const upper = band.upToAnnual ?? Infinity;
    if (statutory > lower) annualTax += (Math.min(statutory, upper) - lower) * band.rate;
    lower = Math.max(lower, upper);
  }
  const totalContrib = Object.values(paid).reduce((a, b) => a + b, 0);
  return grossMonthly - totalContrib - annualTax / 12;
}

/** Gross monthly salary that leaves the given take-home pay (bisection). */
export function grossFromNet(netMonthly, pack) {
  let lo = 0, hi = Math.max(netMonthly * 4, 1);
  while (netFromGross(hi, pack) < netMonthly) hi *= 2;
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2;
    if (netFromGross(mid, pack) < netMonthly) lo = mid; else hi = mid;
  }
  return hi;
}

/** Total monthly cost to the employer of a gross salary. */
export function employerCost(grossMonthly, pack) {
  const paid = contributions(grossMonthly, pack.employer.contributions);
  return grossMonthly + Object.values(paid).reduce((a, b) => a + b, 0);
}

export function minimumWageMonthly(pack) {
  const m = pack.minimumWage;
  return m.per === 'week' ? (m.amount * 52) / 12 : m.amount;
}

function level(net, pack) {
  const gross = grossFromNet(net, pack);
  const weekly = (gross * 12) / 52;
  return {
    netMonthly: net,
    grossMonthly: gross,
    grossWeekly: weekly,
    grossHourly: weekly / pack.standardHoursPerWeek,
  };
}

/**
 * Calculate the three wage levels.
 * input: {
 *   essentials: { housing, utilities, ... },   monthly amounts
 *   benefits:   { health: 5000, ... },         employer-paid value per essential group (optional)
 *   share: 1,                                  share of household costs this wage must carry
 *   hasCondition: false, conditionCosts: 0,    ongoing health condition (optional)
 *   wantsAmount: undefined,                    own monthly wants total, replaces wantsPct
 *   goals: [{ amount, months }],
 *   currentNetPay: undefined,
 *   goingRateGross: undefined,                 median monthly gross for the role, if known
 *   settings: { ...overrides of DEFAULTS }
 * }
 */
export function calculate(input, pack) {
  const s = { ...DEFAULTS, ...(input.settings ?? {}) };
  const benefits = input.benefits ?? {};
  let essentials = 0;
  for (const g of ESSENTIAL_GROUPS) {
    essentials += Math.max(0, (input.essentials?.[g] ?? 0) - (benefits[g] ?? 0));
  }
  const conditionCosts = input.hasCondition ? (input.conditionCosts ?? 0) : 0;
  const N = (essentials + conditionCosts) * (input.share ?? 1);

  const minimumViableNet = N;
  const livableNet = N * (1 + s.inflation) * (1 + s.margin);
  const emergencyMonths = input.settings?.emergencyMonths
    ?? (input.hasCondition ? s.emergencyMonthsWithCondition : s.emergencyMonths);
  const emergency = (livableNet * emergencyMonths) / s.emergencyBuildMonths;
  const wants = input.wantsAmount ?? livableNet * s.wantsPct;
  const goals = (input.goals ?? []).reduce((sum, g) => sum + g.amount / g.months, 0);
  const thrivingNet = livableNet * (1 + s.savingsPct + s.growthPct) + wants + emergency + goals;

  const result = {
    minimumViable: level(minimumViableNet, pack),
    livable: level(livableNet, pack),
    thriving: level(thrivingNet, pack),
    legalMinimumGrossMonthly: minimumWageMonthly(pack),
    packStatus: pack.status,
  };

  if (input.currentNetPay != null) {
    const index = input.currentNetPay / thrivingNet;
    const band = input.currentNetPay < minimumViableNet ? 'Below viable'
      : input.currentNetPay < livableNet ? 'Surviving'
      : input.currentNetPay < thrivingNet ? 'Living' : 'Thriving';
    result.index = { value: index, band };
  }

  // Going rate check: the going rate can only raise the floor, never lower it.
  const goingRate = input.goingRateGross ?? null;
  result.goingRate = {
    grossMonthly: goingRate,
    alert: goingRate != null &&
      (goingRate > result.minimumViable.grossMonthly || goingRate > result.livable.grossMonthly),
  };
  result.minimumAskGrossMonthly = Math.max(
    result.minimumViable.grossMonthly, goingRate ?? 0, result.legalMinimumGrossMonthly);

  return result;
}
