// Equivalent take-home salary in another city — simple preview.
// costRatio: host city costs compared with home (1.40 = 40% more expensive at today's exchange rate).
// fxRate: units of host currency per one unit of home currency.
// moveCosts: extra monthly costs of the move, in home currency.

export function equivalentTakeHome({ homeNet, costRatio, fxRate, moveCosts = 0 }) {
  const inHome = homeNet * costRatio + moveCosts;
  return { inHomeCurrency: inHome, inHostCurrency: inHome * fxRate };
}
