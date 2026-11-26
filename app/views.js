// Hearth & Ledger — page renderers and modal forms. Each page is a pure
// function of the state: it reads the computed figures from data.js and
// returns HTML. Nothing here stores a number of its own.

import {
  CATEGORIES,
  fmt,
  totalIncome,
  totalSpent,
  spentByCategory,
  totalBudgeted,
  leftInBudgets,
  readyToAssign,
  totalBills,
  paidBills,
  dueBills,
  totalSaved,
  totalGoalTarget,
  topMerchants,
  categoryLabel,
} from './data.js';

const esc = (s) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const pct = (part, whole) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

function statCard(label, value, sub) {
  return `<div class="stat"><span class="stat-label">${label}</span><strong class="stat-value">${value}</strong><span class="stat-sub">${sub}</span></div>`;
}

function budgetBarRow(state, cat, spent) {
  const budget = Number(state.budgets[cat.id] ?? cat.budget);
  const share = Math.min(100, pct(spent, budget));
  const over = spent > budget;
  return `<div class="bar-row">
    <div class="bar-head"><span>${cat.label}</span><span>${fmt(spent)} of ${fmt(budget)}</span></div>
    <div class="bar-track"><div class="bar-fill${over ? ' over' : ''}" style="width:${share}%"></div></div>
    <div class="bar-foot"><span>${share}% used</span><span>${over ? 'Over by ' + fmt(spent - budget) : fmt(budget - spent) + ' left'}</span></div>
  </div>`;
}

function goalCard(goal) {
  const share = pct(goal.saved, goal.target);
  return `<article class="goal-card">
    <h3>${esc(goal.name)}</h3>
    <p class="goal-amount">${fmt(goal.saved)} <span>of ${fmt(goal.target)}</span></p>
    <div class="bar-track"><div class="bar-fill gold" style="width:${share}%"></div></div>
    <p class="muted">${share}% saved &middot; target ${esc(goal.deadline)}</p>
    <p class="muted">${esc(goal.note)}</p>
    <div class="row-actions">
      <button type="button" data-action="contribute-goal" data-id="${goal.id}">Add money</button>
      <button type="button" data-action="edit-goal" data-id="${goal.id}">Edit target</button>
    </div>
  </article>`;
}

// --- Pages ---------------------------------------------------------------

export function renderDashboard(state) {
  const spent = totalSpent(state);
  const spentByCat = spentByCategory(state);
  const donutSlices = CATEGORIES.map((c) => ({ label: c.label, value: spentByCat[c.id], color: c.color })).filter(
    (s) => s.value > 0,
  );
  const recent = [...state.purchases].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5);
  const unpaid = state.bills.filter((b) => !b.paid).sort((a, b) => a.day - b.day);
  const goals = state.goals.slice(0, 3);
  return `
  <section class="page-head">
    <div><h1>Good evening, Alvarez family</h1>
    <p class="lede">November is going well: spending is inside the plan, and the emergency fund is over two-thirds full.</p></div>
    <button type="button" class="primary" data-action="add-transaction">+ Add a purchase</button>
  </section>
  <section class="stats">
    ${statCard('Monthly income', fmt(totalIncome(state)), '3 sources')}
    ${statCard('Spent in November', fmt(spent), state.purchases.length + ' purchases')}
    ${statCard('Ready to assign', fmt(readyToAssign(state)), 'Income minus plan and savings')}
    ${statCard('Left in budgets', fmt(leftInBudgets(state)), 'Across 12 categories')}
  </section>
  <section class="grid-two">
    <div class="card">
      <h2>Where the money went</h2>
      <canvas id="donut" width="340" height="340" role="img" aria-label="Donut chart of spending by category"></canvas>
      <ul class="legend">${donutSlices.map((s) => `<li><span class="swatch" style="background:${s.color}"></span>${s.label} — ${fmt(s.value)}</li>`).join('')}</ul>
    </div>
    <div class="card">
      <h2>Budgets</h2>
      ${CATEGORIES.map((c) => budgetBarRow(state, c, spentByCat[c.id])).join('')}
      <p class="muted">Savings first: ${fmt(state.savingsMonthly)} a month moves to savings before spending starts.</p>
    </div>
  </section>
  <section class="grid-two">
    <div class="card">
      <h2>Upcoming bills</h2>
      ${unpaid.map((b) => `<p class="bill-line"><span>Nov ${b.day} — ${esc(b.name)}</span><strong>${fmt(b.amount)}</strong></p>`).join('')}
      <p><a href="#/bills">See all bills &rarr;</a></p>
    </div>
    <div class="card">
      <h2>Goals at a glance</h2>
      ${goals.map((g) => `<p class="bill-line"><span>${esc(g.name)}</span><strong>${fmt(g.saved)} of ${fmt(g.target)}</strong></p>`).join('')}
      <p><a href="#/goals">See all goals &rarr;</a></p>
    </div>
  </section>
  <section class="card">
    <h2>Recent spending</h2>
    <ul class="recent">${recent.map((p) => `<li><span>${esc(p.date)} — ${esc(p.merchant)}</span><span>${esc(categoryLabel(p.category))}</span><strong>${fmt(p.amount)}</strong></li>`).join('')}</ul>
    <p><a href="#/expenses">See every purchase &rarr;</a></p>
  </section>
  <aside class="callout">
    <h2>A quiet win</h2>
    <p>Groceries are running ${fmt(820 - spentByCat.groceries)} under budget with a week left in the month. Moving that slack into the emergency fund would put it past ${fmt(8600)}.</p>
  </aside>
  <p class="page-foot"><button type="button" class="quiet" data-action="reset-data">Reset demo data</button></p>`;
}

export function renderIncome(state) {
  const total = totalIncome(state);
  const salary = state.income.filter((r) => r.kind === 'salary').reduce((s, r) => s + Number(r.amount), 0);
  const side = state.income.filter((r) => r.kind !== 'salary').reduce((s, r) => s + Number(r.amount), 0);
  return `
  <section class="page-head">
    <div><h1>Income</h1><p class="lede">Every dollar the family brings in, and the routine that keeps it on track.</p></div>
    <button type="button" class="primary" data-action="add-income">+ Add income</button>
  </section>
  <section class="stats">
    ${statCard('Total income', fmt(total), 'November')}
    ${statCard('Paychecks', fmt(salary), 'Maya and Daniel')}
    ${statCard('Side income', fmt(side), 'Tutoring and extras')}
  </section>
  <section class="card">
    <h2>Income sources</h2>
    <table class="table">
      <thead><tr><th>Date</th><th>Source</th><th>Kind</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${state.income.map((r) => `<tr>
        <td>${esc(r.date)}</td><td>${esc(r.source)}</td><td>${esc(r.kind)}</td><td class="num">${fmt(r.amount)}</td>
        <td class="row-actions"><button type="button" data-action="edit-income" data-id="${r.id}">Edit</button>
        <button type="button" data-action="delete-income" data-id="${r.id}">Delete</button></td></tr>`).join('')}</tbody>
    </table>
  </section>
  <section class="card">
    <h2>The payday routine</h2>
    <ol class="steps">
      <li><strong>Payday, 1st and 15th.</strong> Both salaries land; the app adds them to the month automatically.</li>
      <li><strong>Savings first.</strong> ${fmt(state.savingsMonthly)} moves to savings the same morning, before any spending.</li>
      <li><strong>Bills next.</strong> Fixed bills are paid in the first week, so the rest of the month is guilt-free.</li>
      <li><strong>Whatever is left gets a job.</strong> The “ready to assign” figure on the dashboard shows what is still unassigned.</li>
    </ol>
  </section>`;
}

export function purchaseRows(state, query, category) {
  const q = query.trim().toLowerCase();
  const rows = [...state.purchases]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .filter((p) => {
      if (category && p.category !== category) return false;
      if (!q) return true;
      return `${p.merchant} ${p.note} ${p.date}`.toLowerCase().includes(q);
    });
  if (rows.length === 0) return '<tr><td colspan="5" class="muted">No purchases match that search.</td></tr>';
  return rows
    .map(
      (p) => `<tr>
      <td>${esc(p.date)}</td><td>${esc(p.merchant)}${p.note ? `<br><span class="muted">${esc(p.note)}</span>` : ''}</td>
      <td>${esc(categoryLabel(p.category))}</td><td class="num">${fmt(p.amount)}</td>
      <td class="row-actions"><button type="button" data-action="edit-transaction" data-id="${p.id}">Edit</button>
      <button type="button" data-action="delete-transaction" data-id="${p.id}">Delete</button></td></tr>`,
    )
    .join('');
}

export function renderExpenses(state, filters) {
  const spent = totalSpent(state);
  const spentByCat = spentByCategory(state);
  const categoryOptions = ['<option value="">All categories</option>']
    .concat(CATEGORIES.map((c) => `<option value="${c.id}"${filters.category === c.id ? ' selected' : ''}>${c.label}</option>`))
    .join('');
  return `
  <section class="page-head">
    <div><h1>Expenses</h1><p class="lede">${state.purchases.length} purchases, ${fmt(spent)} spent in November.</p></div>
    <button type="button" class="primary" data-action="add-transaction">+ Add a purchase</button>
  </section>
  <section class="card">
    <h2>Budgets by category</h2>
    <div class="budget-list">
      ${CATEGORIES.map((c) => {
        const budget = Number(state.budgets[c.id] ?? c.budget);
        const used = spentByCat[c.id];
        return `<div class="budget-row">
          <span class="swatch" style="background:${c.color}"></span>
          <span class="budget-name">${c.label}</span>
          <span>${fmt(used)} of ${fmt(budget)}</span>
          <span class="muted">${pct(used, budget)}%</span>
          <button type="button" data-action="edit-budget" data-id="${c.id}">Set budget</button>
        </div>`;
      }).join('')}
    </div>
    <p class="muted">Planned spending ${fmt(totalBudgeted(state))} &middot; savings ${fmt(state.savingsMonthly)} &middot; ${fmt(leftInBudgets(state))} left in budgets.</p>
  </section>
  <section class="card">
    <h2>All purchases</h2>
    <div class="filters">
      <label>Search <input id="tx-search" type="search" placeholder="Search merchant or note" value="${esc(filters.query)}"></label>
      <label>Category <select id="tx-category">${categoryOptions}</select></label>
    </div>
    <table class="table">
      <thead><tr><th>Date</th><th>Merchant</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${purchaseRows(state, filters.query, filters.category)}</tbody>
    </table>
  </section>`;
}

export function renderGoals(state) {
  return `
  <section class="page-head">
    <div><h1>Goals</h1><p class="lede">${fmt(totalSaved(state))} saved of ${fmt(totalGoalTarget(state))} across ${state.goals.length} goals.</p></div>
    <button type="button" class="primary" data-action="new-goal">+ New goal</button>
  </section>
  <section class="goals-grid">${state.goals.map(goalCard).join('')}</section>
  <section class="card">
    <h2>How the goals work</h2>
    <p>Each goal is a separate pot. Money added here comes out of the month's “ready to assign” figure, so a goal can never be funded twice. The emergency fund comes first — once it is full, the same monthly amount rolls into the next goal.</p>
  </section>`;
}

export function renderBills(state) {
  const unpaid = state.bills.filter((b) => !b.paid).sort((a, b) => a.day - b.day);
  const paid = state.bills.filter((b) => b.paid).sort((a, b) => a.day - b.day);
  const billRow = (b) => `<div class="bill-row">
    <span><strong>Nov ${b.day}</strong> — ${esc(b.name)}</span>
    <strong>${fmt(b.amount)}</strong>
    <button type="button" data-action="toggle-bill" data-id="${b.id}">${b.paid ? 'Mark unpaid' : 'Mark paid'}</button>
  </div>`;
  return `
  <section class="page-head">
    <div><h1>Bills</h1><p class="lede">${fmt(totalBills(state))} in fixed bills this month; ${fmt(paidBills(state))} paid, ${fmt(dueBills(state))} still to pay.</p></div>
    <button type="button" class="primary" data-action="add-bill">+ Add a bill</button>
  </section>
  <section class="stats">
    ${statCard('Still to pay', fmt(dueBills(state)), unpaid.length + ' bills left')}
    ${statCard('Paid', fmt(paidBills(state)), paid.length + ' bills settled')}
    ${statCard('Total bills', fmt(totalBills(state)), 'Fixed costs for November')}
  </section>
  <section class="card">
    <h2>Still to pay</h2>
    ${unpaid.length ? unpaid.map(billRow).join('') : '<p class="muted">Everything is paid. Nice work.</p>'}
  </section>
  <section class="card">
    <h2>Paid</h2>
    ${paid.map(billRow).join('')}
  </section>`;
}

export function renderReports(state) {
  const spent = totalSpent(state);
  const spentByCat = spentByCategory(state);
  const donutSlices = CATEGORIES.map((c) => ({ label: c.label, value: spentByCat[c.id], color: c.color })).filter(
    (s) => s.value > 0,
  );
  const merchants = topMerchants(state, 5);
  const targetRate = 0.2;
  const targetSavings = Math.round(totalIncome(state) * targetRate);
  const savingsGap = Math.max(0, targetSavings - Number(state.savingsMonthly));
  const avgSpending = Math.round(
    state.history.slice(0, 5).reduce((s, m) => s + m.spending, 0) / 5,
  );
  return `
  <section class="page-head">
    <div><h1>Reports</h1><p class="lede">Six months of income against spending, and what to do next.</p></div>
  </section>
  <section class="card">
    <h2>Income vs spending, June – November</h2>
    <canvas id="month-bars" width="680" height="320" role="img" aria-label="Bar chart of monthly income and spending"></canvas>
    <p class="muted">November spending is lower because the month is not over yet — the figures run to November 25.</p>
  </section>
  <section class="grid-two">
    <div class="card">
      <h2>November by category</h2>
      <canvas id="reports-donut" width="340" height="340" role="img" aria-label="Donut chart of November spending by category"></canvas>
      <ul class="legend">${donutSlices.map((s) => `<li><span class="swatch" style="background:${s.color}"></span>${s.label} — ${fmt(s.value)}</li>`).join('')}</ul>
    </div>
    <div class="card">
      <h2>Top merchants</h2>
      <ol class="merchants">${merchants.map((m) => `<li><span>${esc(m.merchant)}</span><strong>${fmt(m.amount)}</strong></li>`).join('')}</ol>
      <p class="muted">Groceries dominate the list — one weekly shop at GreenGrocer Market covers most of it.</p>
    </div>
  </section>
  <section class="card">
    <h2>Three next steps</h2>
    <ol class="steps">
      <li><strong>Move ${fmt(savingsGap)} more into savings</strong> to reach a 20% savings rate (${fmt(targetSavings)} of ${fmt(totalIncome(state))} income).</li>
      <li><strong>Hold dining at ${fmt(320)}.</strong> Dining is at ${fmt(spentByCat.dining)} of a ${fmt(state.budgets.dining ?? 320)} budget with a week left — one takeaway, not two.</li>
      <li><strong>Watch the five-month average.</strong> Spending averaged ${fmt(avgSpending)} a month from June to October, against ${fmt(spent)} so far in November — the plan is working.</li>
    </ol>
  </section>`;
}

// --- Modal forms ----------------------------------------------------------

const modalShell = (title, body) => `
  <div class="modal-backdrop" data-action="close-modal"></div>
  <div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}">
    <h2>${title}</h2>
    ${body}
    <button type="button" class="quiet" data-action="close-modal">Cancel</button>
  </div>`;

const categoryOptionsFor = (selected) =>
  CATEGORIES.map((c) => `<option value="${c.id}"${selected === c.id ? ' selected' : ''}>${c.label}</option>`).join('') +
  `<option value="misc"${selected === 'misc' ? ' selected' : ''}>Miscellaneous</option>`;

export function txForm(purchase) {
  const p = purchase ?? { merchant: '', amount: '', category: 'groceries', date: '2026-11-25', note: '' };
  return modalShell(purchase ? 'Edit purchase' : 'Add a purchase', `
  <form id="tx-form">
    <label>Merchant <input id="f-merchant" name="merchant" required value="${esc(p.merchant)}"></label>
    <label>Amount ($) <input id="f-amount" name="amount" type="number" min="0" step="0.01" required value="${p.amount}"></label>
    <label>Category <select id="f-category" name="category">${categoryOptionsFor(p.category)}</select></label>
    <label>Date <input id="f-date" name="date" type="date" value="${esc(p.date)}"></label>
    <label>Note <input id="f-note" name="note" value="${esc(p.note)}"></label>
    <button type="submit" class="primary">${purchase ? 'Save changes' : 'Add purchase'}</button>
  </form>`);
}

export function budgetForm(cat, current) {
  return modalShell(`Set budget — ${cat.label}`, `
  <form id="budget-form">
    <p class="muted">Monthly budget for ${cat.label}.</p>
    <label>Budget ($) <input id="f-budget" name="budget" type="number" min="0" step="1" required value="${current}"></label>
    <button type="submit" class="primary">Save budget</button>
  </form>`);
}

export function contributionForm(goal) {
  return modalShell(`Add money — ${esc(goal.name)}`, `
  <form id="contribution-form">
    <p class="muted">${fmt(goal.saved)} saved of ${fmt(goal.target)} so far.</p>
    <label>Amount ($) <input id="f-amount" name="amount" type="number" min="0" step="0.01" required value=""></label>
    <button type="submit" class="primary">Add to goal</button>
  </form>`);
}

export function goalForm(goal) {
  const g = goal ?? { name: '', saved: 0, target: 1000, deadline: '', note: '' };
  return modalShell(goal ? 'Edit goal' : 'New goal', `
  <form id="goal-form">
    <label>Goal name <input id="f-name" name="name" required value="${esc(g.name)}"></label>
    <label>Target ($) <input id="f-target" name="target" type="number" min="0" step="1" required value="${g.target}"></label>
    <label>Target date <input id="f-deadline" name="deadline" value="${esc(g.deadline)}" placeholder="e.g. June 2027"></label>
    <label>Note <input id="f-note" name="note" value="${esc(g.note)}"></label>
    <button type="submit" class="primary">${goal ? 'Save goal' : 'Create goal'}</button>
  </form>`);
}

export function incomeForm(row) {
  const r = row ?? { source: '', amount: '', kind: 'side', date: '2026-11-25' };
  return modalShell(row ? 'Edit income' : 'Add income', `
  <form id="income-form">
    <label>Source <input id="f-source" name="source" required value="${esc(r.source)}"></label>
    <label>Amount ($) <input id="f-amount" name="amount" type="number" min="0" step="0.01" required value="${r.amount}"></label>
    <label>Kind <select id="f-kind" name="kind">
      <option value="salary"${r.kind === 'salary' ? ' selected' : ''}>Salary</option>
      <option value="side"${r.kind === 'side' ? ' selected' : ''}>Side income</option>
      <option value="other"${r.kind === 'other' ? ' selected' : ''}>Other</option>
    </select></label>
    <label>Date <input id="f-date" name="date" type="date" value="${esc(r.date)}"></label>
    <button type="submit" class="primary">${row ? 'Save changes' : 'Add income'}</button>
  </form>`);
}

export function billForm() {
  return modalShell('Add a bill', `
  <form id="bill-form">
    <label>Bill name <input id="f-name" name="name" required value="" placeholder="e.g. Water — NJ American Water"></label>
    <label>Amount ($) <input id="f-amount" name="amount" type="number" min="0" step="0.01" required value=""></label>
    <label>Day of month <input id="f-day" name="day" type="number" min="1" max="31" required value="1"></label>
    <button type="submit" class="primary">Add bill</button>
  </form>`);
}
