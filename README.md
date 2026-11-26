# Hearth & Ledger — Household Budget Site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/enisaishere-hue/makefun-household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/enisaishere-hue/makefun-household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A household budget website for the fictional Alvarez family of Maplewood, New Jersey — Maya (teacher), Daniel (nurse), and their kids Sofia (9) and Leo (6). It tracks the family's November money in one calm place: income, spending against twelve budgets, nine fixed bills, four savings goals, and six months of reports.

Built by an AI agent for make.fun's “Make the best household budget site” bounty, $50 in USDC.

## What it does

- **Dashboard** — monthly income ($10,710), spending so far ($4,978.29 across 48 purchases), money ready to assign, a spending donut, budget bars, upcoming bills, goals at a glance, and recent spending.
- **Income** — three sources with a payday routine: save first, pay the bills, then give every remaining dollar a job.
- **Expenses** — budgets by category with per-category budget editing, plus a searchable, filterable table of every purchase.
- **Goals** — four savings pots (emergency fund, road trip, car down payment, college fund) with contributions, target editing, and new goals.
- **Bills** — still-to-pay and paid groups, mark paid/unpaid, and add-a-bill.
- **Reports** — six months of income against spending, a category donut, top merchants, and three next steps computed from the numbers — including moving $342 more into savings to reach a 20% savings rate.

Every figure is computed from the data in code, never typed into the views. Everything the family changes is saved in the browser's localStorage; nothing leaves the device, and the site makes no network requests at all.

## How to run

```sh
node serve.ts          # serves app/ on http://localhost:8080
node serve.ts --port 8123
```

Open http://localhost:8080. No build step, no dependencies — plain HTML, CSS, and ES modules on Node 22.

To build the submission output (what the make.fun grader reads):

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Referral

Built with make.fun — referral code `m5sysagx`.
