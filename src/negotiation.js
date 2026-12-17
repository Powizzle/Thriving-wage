// Suggested offer engine — deterministic rules from the specification.
// All amounts are monthly gross. The employer's ceiling is private to the employer.

export function suggestOffer({ minimumViable, livable, thriving, goingRate = 0, legalMinimum = 0, ceiling, ask }) {
  const low = Math.max(livable, goingRate);    // target range, raised to the going rate
  const high = Math.max(thriving, goingRate);
  const flags = [];
  if (ceiling < legalMinimum) {
    return { type: 'below_legal_minimum', flags: ['below_legal_minimum'],
      amountNow: null, steps: [], targetRange: { low, high } };
  }
  if (ceiling < minimumViable) flags.push('below_minimum_viable');
  if (goingRate && ceiling < goingRate) flags.push('below_going_rate');

  if (ceiling >= high) {
    const amountNow = ask != null ? Math.min(Math.max(ask, low), high) : high;
    return { type: 'meets_thriving', amountNow, steps: [], benefitsGap: 0, flags, targetRange: { low, high } };
  }
  if (ceiling >= low) {
    return { type: 'ceiling_plus_benefits', amountNow: ceiling, steps: [],
      benefitsGap: high - ceiling, flags, targetRange: { low, high } };
  }
  return {
    type: 'phased_plan', amountNow: ceiling, benefitsGap: 0, flags, targetRange: { low, high },
    steps: [
      { afterMonths: 12, amount: low },
      { afterMonths: 30, amount: high },
    ],
  };
}
