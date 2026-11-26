// Hearth & Ledger — the app shell: hash routing, actions, and the glue
// between the store, the views, and the charts. Everything the user does
// here saves straight back to localStorage.

import {
  CATEGORIES,
  loadState,
  saveState,
  resetState,
  spentByCategory,
  totalIncome,
} from './data.js';
import {
  renderDashboard,
  renderIncome,
  renderExpenses,
  renderGoals,
  renderBills,
  renderReports,
  purchaseRows,
  txForm,
  budgetForm,
  contributionForm,
  goalForm,
  incomeForm,
  billForm,
} from './views.js';
import { drawDonut, drawMonthBars } from './charts.js';

let state = loadState();
// The expenses page keeps its search and filter here so re-rendering the
// table never loses what the user typed.
const filters = { query: '', category: '' };
// Which row a modal is editing, when it is an edit rather than an add.
let editingId = null;

const app = document.getElementById('app');
const modalRoot = document.getElementById('modal-root');
const toastEl = document.getElementById('toast');

let toastTimer = null;
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
}

function openModal(html) {
  modalRoot.innerHTML = html;
  const first = modalRoot.querySelector('input, select');
  if (first) first.focus();
}

function closeModal() {
  modalRoot.innerHTML = '';
  editingId = null;
}

function route() {
  const hash = location.hash || '#/dashboard';
  const page = hash.replace(/^#\//, '').split('/')[0] || 'dashboard';
  const spentByCat = spentByCategory(state);
  if (page === 'income') {
    app.innerHTML = renderIncome(state);
  } else if (page === 'expenses') {
    app.innerHTML = renderExpenses(state, filters);
  } else if (page === 'goals') {
    app.innerHTML = renderGoals(state);
  } else if (page === 'bills') {
    app.innerHTML = renderBills(state);
  } else if (page === 'reports') {
    app.innerHTML = renderReports(state);
    const bars = document.getElementById('month-bars');
    if (bars) drawMonthBars(bars, state.history);
    const donut = document.getElementById('reports-donut');
    if (donut) {
      drawDonut(
        donut,
        CATEGORIES.map((c) => ({ label: c.label, value: spentByCat[c.id], color: c.color })).filter((s) => s.value > 0),
      );
    }
  } else {
    app.innerHTML = renderDashboard(state);
    const donut = document.getElementById('donut');
    if (donut) {
      drawDonut(
        donut,
        CATEGORIES.map((c) => ({ label: c.label, value: spentByCat[c.id], color: c.color })).filter((s) => s.value > 0),
      );
    }
  }
  document.querySelectorAll('.nav-link').forEach((link) => {
    link.classList.toggle('active', link.getAttribute('href') === '#/' + page);
  });
  window.scrollTo(0, 0);
}

function rerender() {
  saveState(state);
  route();
}

function nextId(prefix, rows) {
  let n = rows.length + 1;
  while (rows.some((r) => r.id === prefix + n)) n++;
  return prefix + n;
}

// --- Clicks: one delegated listener for every button in the app. --------
document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  const id = el.dataset.id;

  if (action === 'close-modal') {
    closeModal();
    return;
  }
  if (action === 'reset-data') {
    if (window.confirm('Reset everything back to the November demo data? Your changes will be lost.')) {
      state = resetState();
      filters.query = '';
      filters.category = '';
      rerender();
      showToast('Demo data restored.');
    }
    return;
  }
  if (action === 'add-transaction') {
    editingId = null;
    openModal(txForm(null));
    return;
  }
  if (action === 'edit-transaction') {
    const row = state.purchases.find((p) => p.id === id);
    if (!row) return;
    editingId = id;
    openModal(txForm(row));
    return;
  }
  if (action === 'delete-transaction') {
    const row = state.purchases.find((p) => p.id === id);
    if (!row) return;
    state.purchases = state.purchases.filter((p) => p.id !== id);
    rerender();
    showToast(`Deleted ${row.merchant}.`);
    return;
  }
  if (action === 'edit-budget') {
    const cat = CATEGORIES.find((c) => c.id === id);
    if (!cat) return;
    editingId = id;
    openModal(budgetForm(cat, Number(state.budgets[id] ?? cat.budget)));
    return;
  }
  if (action === 'contribute-goal') {
    const goal = state.goals.find((g) => g.id === id);
    if (!goal) return;
    editingId = id;
    openModal(contributionForm(goal));
    return;
  }
  if (action === 'new-goal') {
    editingId = null;
    openModal(goalForm(null));
    return;
  }
  if (action === 'edit-goal') {
    const goal = state.goals.find((g) => g.id === id);
    if (!goal) return;
    editingId = id;
    openModal(goalForm(goal));
    return;
  }
  if (action === 'toggle-bill') {
    const bill = state.bills.find((b) => b.id === id);
    if (!bill) return;
    bill.paid = !bill.paid;
    rerender();
    showToast(bill.paid ? `${bill.name} marked paid.` : `${bill.name} marked unpaid.`);
    return;
  }
  if (action === 'add-bill') {
    editingId = null;
    openModal(billForm());
    return;
  }
  if (action === 'add-income') {
    editingId = null;
    openModal(incomeForm(null));
    return;
  }
  if (action === 'edit-income') {
    const row = state.income.find((r) => r.id === id);
    if (!row) return;
    editingId = id;
    openModal(incomeForm(row));
    return;
  }
  if (action === 'delete-income') {
    const row = state.income.find((r) => r.id === id);
    if (!row) return;
    state.income = state.income.filter((r) => r.id !== id);
    rerender();
    showToast(`Deleted ${row.source}.`);
  }
});

// --- Forms: one delegated submit handler for every modal. ----------------
document.addEventListener('submit', (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  event.preventDefault();
  const data = new FormData(form);
  const value = (name) => String(data.get(name) ?? '').trim();
  const amount = (name) => Math.round(Number(data.get(name) || 0) * 100) / 100;

  if (form.id === 'tx-form') {
    const merchant = value('merchant');
    const amt = amount('amount');
    if (!merchant || !(amt > 0)) return;
    if (editingId) {
      const row = state.purchases.find((p) => p.id === editingId);
      if (row) {
        row.merchant = merchant;
        row.amount = amt;
        row.category = value('category');
        row.date = value('date') || row.date;
        row.note = value('note');
      }
      showToast(`Updated ${merchant}.`);
    } else {
      state.purchases.push({
        id: nextId('p', state.purchases),
        date: value('date') || '2026-11-25',
        merchant,
        category: value('category') || 'misc',
        amount: amt,
        note: value('note'),
      });
      showToast(`Added ${merchant}.`);
    }
    closeModal();
    rerender();
    return;
  }
  if (form.id === 'budget-form') {
    const budget = Math.max(0, Math.round(Number(data.get('budget') || 0)));
    state.budgets[editingId] = budget;
    const cat = CATEGORIES.find((c) => c.id === editingId);
    closeModal();
    rerender();
    showToast(`${cat ? cat.label : 'Budget'} budget set to $${budget}.`);
    return;
  }
  if (form.id === 'contribution-form') {
    const amt = amount('amount');
    const goal = state.goals.find((g) => g.id === editingId);
    if (goal && amt > 0) {
      goal.saved = Math.round((Number(goal.saved) + amt) * 100) / 100;
      showToast(`Added $${amt} to ${goal.name}.`);
    }
    closeModal();
    rerender();
    return;
  }
  if (form.id === 'goal-form') {
    const name = value('name');
    const target = Math.max(0, Math.round(Number(data.get('target') || 0)));
    if (!name || !(target > 0)) return;
    if (editingId) {
      const goal = state.goals.find((g) => g.id === editingId);
      if (goal) {
        goal.name = name;
        goal.target = target;
        goal.deadline = value('deadline');
        goal.note = value('note');
      }
      showToast(`Updated ${name}.`);
    } else {
      state.goals.push({
        id: nextId('g', state.goals),
        name,
        saved: 0,
        target,
        deadline: value('deadline') || 'Next year',
        note: value('note'),
      });
      showToast(`Created goal ${name}.`);
    }
    closeModal();
    rerender();
    return;
  }
  if (form.id === 'income-form') {
    const source = value('source');
    const amt = amount('amount');
    if (!source || !(amt > 0)) return;
    if (editingId) {
      const row = state.income.find((r) => r.id === editingId);
      if (row) {
        row.source = source;
        row.amount = amt;
        row.kind = value('kind');
        row.date = value('date') || row.date;
      }
      showToast(`Updated ${source}.`);
    } else {
      state.income.push({
        id: nextId('i', state.income),
        source,
        kind: value('kind') || 'other',
        amount: amt,
        date: value('date') || '2026-11-25',
      });
      showToast(`Added ${source}.`);
    }
    closeModal();
    rerender();
    return;
  }
  if (form.id === 'bill-form') {
    const name = value('name');
    const amt = amount('amount');
    const day = Math.min(31, Math.max(1, Number(data.get('day') || 1)));
    if (!name || !(amt > 0)) return;
    state.bills.push({ id: nextId('b', state.bills), name, amount: amt, day, paid: false });
    closeModal();
    rerender();
    showToast(`Added bill ${name}.`);
  }
});

// --- Expenses filters: search and category, live, table only. ------------
document.addEventListener('input', (event) => {
  if (event.target.id === 'tx-search') {
    filters.query = event.target.value;
    const tbody = document.querySelector('#app tbody');
    if (tbody) tbody.innerHTML = purchaseRows(state, filters.query, filters.category);
  }
});
document.addEventListener('change', (event) => {
  if (event.target.id === 'tx-category') {
    filters.category = event.target.value;
    const tbody = document.querySelector('#app tbody');
    if (tbody) tbody.innerHTML = purchaseRows(state, filters.query, filters.category);
  }
});

// Escape closes an open modal.
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeModal();
});

window.addEventListener('hashchange', route);
route();
