# Thriving Wage

**An open formula and calculator that helps workers, employers and job candidates work out what fair pay looks like, and then agree on it.**

Most pay tools start from what the market pays. Thriving Wage starts from what a person's life costs, and builds three figures from it:

| Level | What it means |
| --- | --- |
| **Minimum Viable Wage** | Covers this month's essential bills and nothing else. |
| **Livable Wage** | Still covers the essentials a year from now, after inflation and a small margin for the unexpected. |
| **Thriving Wage** | Adds wants, an emergency fund, long-term savings, personal growth and the person's own goals, so they can give their best at work. |

Each figure is converted from take-home pay to the gross salary an employer would need to offer, using the payroll rules of the person's country.

**[Try the demo calculator](https://powizzle.github.io/Thriving-wage/)**

## Status

Early stage. This repository holds:

- the **formula, version 1.0**, as a small tested reference implementation ([`src/thriving-wage.js`](src/thriving-wage.js));
- a **demo** that runs in the browser ([`index.html`](index.html)): the calculator, plus simple previews of the letters, the employer wage planner, the suggested offer rules and the three-city comparison;
- the first **country pack**, Jamaica ([`packs/jamaica.json`](packs/jamaica.json)), not yet checked by a local payroll expert;
- the **product specification** for the full app ([`docs/spec.md`](docs/spec.md));
- a **12-month roadmap** ([`ROADMAP.md`](ROADMAP.md)).

The default percentages in the formula are reasoned starting points. They have not yet been tested with real households, and a pilot is the first item on the roadmap.

## The formula in brief

```
N              = (essential costs + ongoing health condition costs) x share this wage must carry
Minimum Viable = N
Livable        = N x (1 + inflation) x (1 + 5% margin)
Thriving       = Livable x (1 + 15% wants + 10% savings + 3% growth) + emergency fund + goals
```

Then, for each level:

1. Work backward through the country's payroll deductions to find the gross salary.
2. Check it against the legal minimum wage.
3. Check it against the **going rate** for the role. If the going rate is higher than the Minimum Viable or Livable Wage, the person is told to ask for at least the going rate. The going rate can only raise a figure, never lower one.

The **Thriving Wage Index** is a person's actual take-home pay divided by their Thriving Wage. A score of 1.00 or more means thriving.

Every default is editable. Full detail is in [`docs/spec.md`](docs/spec.md).

### Worked example

A single adult in Kingston, Jamaica, with J$168,000 of monthly essentials (illustrative figures, 5% inflation):

| Level | Take-home / month | Gross / month |
| --- | --- | --- |
| Minimum Viable Wage | J$168,000 | J$187,213 |
| Livable Wage | J$185,220 | J$212,327 |
| Thriving Wage | J$260,234 | J$321,729 |

## Run it yourself

Run the tests (Node.js 20 or later, no dependencies):

```
npm test
```

Open the demo calculator locally:

```
npx serve .
```

then visit the address it prints.

## Principles

- **The person decides.** The tools inform and suggest. They never tell anyone what to accept.
- **Private by default.** Individual expenses and health information are never shown to an employer. Public data is aggregate only, with a minimum group size.
- **Global from the start.** Any country, any currency. Rules not yet checked by a local expert carry a clear notice.
- **Built with workers, not about them.** The defaults will be tested and adjusted with real households before the figures are used in policy.
- **Open.** The formula, country packs and code are public so that governments, unions, researchers and employers can inspect, challenge and reuse them.

## Contributing

The most useful contributions right now are country packs (payroll deductions, tax bands and minimum wage for your country, with sources) and reviews of existing packs by people with local payroll knowledge. Please open an issue to start.

## Licence

Code is licensed under [Apache 2.0](LICENSE). Documentation and the formula description are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). "Thriving Wage" is a trademark of its author; the licences cover the content, not the name.
