# Thriving Wage: product specification

Version 0.1, December 2026. This is the public specification for the Thriving Wage Calculator. It describes what the full product does. The formula and one country pack are implemented in this repository; the rest is on the [roadmap](../ROADMAP.md).

## 1. At a glance

The Thriving Wage Calculator helps workers, employers and job candidates work out what fair pay looks like, and then helps them agree on it. It asks plain questions, so nobody needs to know how to calculate their worth before they start.

| Section | User | What they get |
| --- | --- | --- |
| Local | Employee | Three wage figures from their own costs, letters to request a raise or counter an offer, and a negotiation room |
| Local | Employer | Real living costs for their city, a wage planner that shows the payoff of raising pay, a learning library, and the negotiation room |
| Global | Candidate | A three-city comparison showing the salary needed abroad to keep their current lifestyle, plus a scorecard for offers and interview notes |
| Global | Employer | The same comparison from the hiring side: what to offer so a move leaves the candidate no worse off |

"Local" means the country a person lives and works in. "Global" means comparing countries. The product is global from its first release: a person in any country can use it in their own currency.

Individuals use a mobile app (iOS and Android). Employers use a web app. Both connect to the same system.

**Guiding rule:** the product informs and suggests. The person always decides.

## 2. The Thriving Wage formula, version 1.0

Three take-home figures are built in layers from a person's own monthly costs, then converted to gross salary.

| Level | What it means | What it adds |
| --- | --- | --- |
| Minimum Viable Wage | Covers this month's essential bills and nothing else | Nothing. One surprise bill puts the person behind. |
| Livable Wage | Still covers the essentials a year from now | Expected inflation and a small margin for the unexpected |
| Thriving Wage | Lets the person live with security and room to grow | Wants, an emergency fund, long-term savings, personal growth and their own goals |

### Inputs

Monthly amounts in ten essential groups: housing, utilities, food, transport, phone and internet, health, childcare and schooling, clothing and personal care, support for family members, and minimum debt payments. Also the share of household costs this wage must carry (default 100%).

### Calculation

```
N              = (essential costs + ongoing health condition costs) x share
Minimum Viable = N
Livable        = N x (1 + inflation) x (1 + margin)
Thriving       = Livable x (1 + wants + savings + growth) + emergency fund + goals
```

1. Add up the essentials. A benefit the employer already pays for, such as health insurance, lowers that group by its cash value, but never below zero.
2. Add any ongoing health condition costs.
3. Compute the three take-home figures.
4. Convert each to gross by working backward through the country's payroll deductions.
5. Show each per month, per week and per hour.
6. Check the legal minimum wage.
7. Run the going rate check.

### Editable defaults

| Setting | Default |
| --- | --- |
| Inflation | Latest 12-month rate for the person's country; 5% if none is loaded |
| Margin for the unexpected | 5% |
| Wants | 15% of Livable Wage, or the person's own total |
| Long-term savings | 10% of Livable Wage |
| Personal growth | 3% of Livable Wage |
| Emergency fund | 3 months of Livable Wage built over 24 months (6 months with an ongoing health condition) |
| Goals | Amount divided by months to reach it |

These are reasoned starting points. They have not yet been tested with real households.

### Ongoing health conditions

A person living with a chronic illness, or supporting someone who is, has costs that a typical budget misses.

- One optional question: "Do you, or someone you support, have an ongoing health condition with regular costs?"
- The name of the condition is never asked. Only monthly costs are: medication, visits and tests, special diet, travel to care, equipment, and co-payments.
- These costs raise all three wage levels, and the emergency fund target rises to 6 months.
- The answer is private. Nothing tells an employer that a condition exists.

### Going rate check

A wage built from personal costs can come out below what the job normally pays. Nobody should ask for less than the market already offers.

- The going rate is the median gross pay for the same role, experience level and location.
- If it is higher than the person's Minimum Viable or Livable Wage, they are alerted to ask for at least the going rate.
- The **minimum ask** is the highest of the Minimum Viable Wage, the going rate and the legal minimum wage.
- The going rate can only raise a figure, never lower one.
- A going rate is shown only when it rests on an official wage survey or at least 10 pay records.

### Thriving Wage Index

Actual take-home pay divided by the Thriving Wage take-home figure.

| Band | Rule |
| --- | --- |
| Below viable | Pay is under the Minimum Viable Wage |
| Surviving | From Minimum Viable up to Livable |
| Living | From Livable up to Thriving |
| Thriving | At or above the Thriving Wage |

Employers and policy makers see the same index as averages across a team, a sector or a region.

### Country packs

A country pack holds payroll deductions, tax bands, the minimum wage, the standard working week, the inflation source and the currency. Every country gets full results; what differs is how far its rules have been checked.

| Status | Meaning |
| --- | --- |
| Expert-checked | A local payroll expert has confirmed the pack |
| Not yet checked | Loaded from published sources. Results carry a notice: "These rules for your country have not yet been checked by a local expert. Treat gross figures as estimates." |
| Payslip estimate | No published rules could be loaded. Gross figures are worked out from the person's own payslip. |

Every rule records its source and date. See [`packs/jamaica.json`](../packs/jamaica.json).

## 3. Local section: employee

- **Guided interview.** One question per screen in everyday words, a "help me estimate" button, autosave, works offline and without an account.
- **Results.** Three levels, the index, a breakdown of what each level covers, and a "what if" panel.
- **Benefits valuer.** Converts health cover, subsidies, extra leave, remote days, training and pension matching to a monthly cash value.
- **Share card.** The person ticks exactly what an employer sees. Individual expenses are off by default.
- **Letters.** Salary adjustment request, counter offer, phased increase request ("if the full amount is not possible now, could we agree a plan to reach it in steps?"), and benefits in place of salary. The person reviews and sends each one themselves.

## 4. Local section: employer

- **City cost dashboard.** Average costs and the three wage levels for common household types, each with source, date and sample size.
- **Wage planner.** From headcount, pay, revenue and turnover, it shows how many staff fall in each index band, what it costs to lift them, and the break-even point where lower turnover or higher output pays for the increase. Results are break-even targets, never promised returns.
- **Learning library.** Sourced articles on pay and productivity, valuing non-cash benefits, why matching the market average is not always best, and negotiating beyond money.
- **Daily reads.** A daily-refreshed list of external articles from trusted sources, each a short labelled summary with a link to the original.

## 5. Negotiation room

A private space where one worker or candidate and one verified employer exchange structured offers of pay, benefits and timing.

- Each side privately records its position. Neither sees the other's private figures.
- Suggested offers come from fixed rules: the target range runs from the worker's Livable Wage to their Thriving Wage, raised to the going rate where that is higher. Where an employer's budget falls short, the suggestion is a phased plan with dated steps.
- No suggestion falls below the legal minimum wage. Offers below the Minimum Viable Wage or the going rate are flagged.
- Requests for recruitment fees, passports or identity documents trigger a warning and a human review.
- Agreed terms get a tamper-proof digital seal that both sides can verify.

## 6. Global section

For someone considering work abroad: what salary in the new city buys the life they have now?

- Reprices each of the person's spending groups at the host city's price levels, adds move-only costs, converts currency, and converts to gross under the host country's rules.
- Compares up to three cities, each in its own currency.
- A comparison sheet combines hard facts (cost of living, tax, visa route, flight time home) with personal values the person adds and weights (family nearby, community, food, career growth).
- Records offers and interview notes for up to three jobs side by side.
- Works before the interview ("what should I ask for?") and after the offer ("should this offer worry me?").
- A safe migration checklist on every job abroad: written contract, no recruitment fees, the worker keeps their passport, verified employer.
- An employer version runs the same calculation from the hiring side.

## 7. Public pool and privacy

- Contributing is a choice made after seeing results, never a condition of use. The person picks which items to contribute.
- The public sees only averages and ranges, never for a group of fewer than 10, with statistical noise added so no individual can be worked out.
- Follow-up by the team needs a second, separate opt-in.
- Health information is sensitive data: explicit consent, extra encryption, never shown to an employer.
- One high privacy standard everywhere, plus each country's own law. Data is never sold. No personal data is ever written to a blockchain.

## 8. Trust and safety

- **Identity checks grow with the action.** The calculators need no account. Employers pass a business identity check before negotiating. Workers show a government ID only when they enter a negotiation.
- **Security.** Encryption in transit and at rest, with quantum-safe methods where available; two-step verification for employers and staff; independent penetration testing; logged staff access.
- **Responsible AI.** AI explains, drafts and summarises. Wage figures and suggested offers come from fixed formulas. AI features are logged, reviewable by people, and independently assessed.

## 9. Open by design

The formula, country packs, code and anonymous aggregate data are published openly so that governments, unions, researchers and employers can inspect, challenge and reuse them.
