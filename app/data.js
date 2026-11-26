// Hearth & Ledger — the Alvarez family's November budget, as data.
// Every figure the site shows is computed from the arrays below; the views
// never hard-code a total. The store persists edits to localStorage so the
// family can keep using the same numbers on their next visit.

export const STORAGE_KEY = 'hearth-ledger-v1';

// Twelve spending buckets, each with the amount the family planned for it
// this month and a colour for the charts. Savings is tracked separately:
// the family moves $1,800 a month into savings before anything else.
export const CATEGORIES = [
  { id: 'housing', label: 'Housing', budget: 2450, color: '#143527' },
  { id: 'groceries', label: 'Groceries', budget: 820, color: '#1e4d3b' },
  { id: 'utilities', label: 'Utilities', budget: 340, color: '#2e6b52' },
  { id: 'transport', label: 'Transport', budget: 460, color: '#c05f3c' },
  { id: 'dining', label: 'Dining out', budget: 320, color: '#d9a441' },
  { id: 'entertainment', label: 'Entertainment', budget: 220, color: '#8a6d3b' },
  { id: 'kids', label: 'Kids & school', budget: 420, color: '#7a9e7e' },
  { id: 'health', label: 'Health', budget: 340, color: '#4a7c59' },
  { id: 'clothing', label: 'Clothing', budget: 180, color: '#b08968' },
  { id: 'subscriptions', label: 'Subscriptions', budget: 86, color: '#a26769' },
  { id: 'personal', label: 'Personal', budget: 240, color: '#6d6875' },
  { id: 'household', label: 'Household & gifts', budget: 160, color: '#9c6644' },
];

export const SAVINGS_MONTHLY = 1800;

// Money the family brings in. Maya teaches, Daniel nurses, and Maya tutors
// two pupils on Saturday mornings.
const INCOME_SEED = [
  { id: 'i1', source: "Maya Alvarez — teacher's salary", kind: 'salary', amount: 4850, date: '2026-11-01' },
  { id: 'i2', source: "Daniel Alvarez — nurse's salary", kind: 'salary', amount: 5620, date: '2026-11-01' },
  { id: 'i3', source: 'Weekend tutoring', kind: 'side', amount: 240, date: '2026-11-08' },
];

// Everything the family bought between 1 and 25 November. Forty-eight
// purchases; their amounts add up to the month's spending, category by
// category, and the category totals are what the budget bars compare against.
const PURCHASE_SEED = [
  { id: 'p1', date: '2026-11-02', merchant: 'GreenGrocer Market', category: 'groceries', amount: 142.35, note: 'Weekly shop' },
  { id: 'p2', date: '2026-11-05', merchant: 'Corner Grocer', category: 'groceries', amount: 58.45, note: '' },
  { id: 'p3', date: '2026-11-07', merchant: 'GreenGrocer Market', category: 'groceries', amount: 118.4, note: 'Weekly shop' },
  { id: 'p4', date: '2026-11-10', merchant: 'GreenGrocer Market', category: 'groceries', amount: 96.75, note: '' },
  { id: 'p5', date: '2026-11-12', merchant: 'Corner Grocer', category: 'groceries', amount: 44.3, note: 'Milk and bread' },
  { id: 'p6', date: '2026-11-14', merchant: 'GreenGrocer Market', category: 'groceries', amount: 84.2, note: 'Weekly shop' },
  { id: 'p7', date: '2026-11-16', merchant: 'Maplewood Farmers Market', category: 'groceries', amount: 125.95, note: 'Thanksgiving supplies' },
  { id: 'p8', date: '2026-11-19', merchant: 'GreenGrocer Market', category: 'groceries', amount: 73.55, note: '' },
  { id: 'p9', date: '2026-11-22', merchant: 'GreenGrocer Market', category: 'groceries', amount: 61.9, note: 'Weekly shop' },
  { id: 'p10', date: '2026-11-01', merchant: 'Maplewood Mortgage Co.', category: 'housing', amount: 2450, note: 'November mortgage' },
  { id: 'p11', date: '2026-11-03', merchant: 'PSE&G Electric', category: 'utilities', amount: 96.1, note: 'Electric bill, first half' },
  { id: 'p12', date: '2026-11-11', merchant: 'PSE&G Electric', category: 'utilities', amount: 36.3, note: 'Electric bill, second half' },
  { id: 'p13', date: '2026-11-06', merchant: 'NJ American Water', category: 'utilities', amount: 41.15, note: '' },
  { id: 'p14', date: '2026-11-18', merchant: 'NJ American Water', category: 'utilities', amount: 27.05, note: '' },
  { id: 'p15', date: '2026-11-08', merchant: 'Optimum Internet', category: 'utilities', amount: 79, note: 'Internet' },
  { id: 'p16', date: '2026-11-04', merchant: 'Shell Gas', category: 'transport', amount: 52.4, note: '' },
  { id: 'p17', date: '2026-11-13', merchant: 'Shell Gas', category: 'transport', amount: 48.75, note: '' },
  { id: 'p18', date: '2026-11-02', merchant: 'NJ Transit', category: 'transport', amount: 96, note: 'Monthly passes' },
  { id: 'p19', date: '2026-11-15', merchant: 'Uber', category: 'transport', amount: 41.3, note: 'Ride to the hospital' },
  { id: 'p20', date: '2026-11-20', merchant: 'Mavis Tire & Oil Change', category: 'transport', amount: 152.5, note: 'Oil change and rotation' },
  { id: 'p21', date: '2026-11-06', merchant: 'Blue Morel Bistro', category: 'dining', amount: 48.6, note: 'Date night' },
  { id: 'p22', date: '2026-11-09', merchant: 'Chipotle', category: 'dining', amount: 32.15, note: 'Lunch' },
  { id: 'p23', date: '2026-11-12', merchant: 'Panera Bread', category: 'dining', amount: 28.4, note: 'Lunch with Sofia' },
  { id: 'p24', date: '2026-11-16', merchant: "Domino's Pizza", category: 'dining', amount: 24.75, note: 'Friday pizza night' },
  { id: 'p25', date: '2026-11-21', merchant: 'Starbucks', category: 'dining', amount: 18.9, note: 'Coffee' },
  { id: 'p26', date: '2026-11-23', merchant: 'Shake Shack', category: 'dining', amount: 79.4, note: 'Family dinner' },
  { id: 'p27', date: '2026-11-07', merchant: 'AMC Theatres', category: 'entertainment', amount: 34.5, note: 'Movie night' },
  { id: 'p28', date: '2026-11-14', merchant: 'Bowlero Bowling', category: 'entertainment', amount: 63, note: 'Bowling with the kids' },
  { id: 'p29', date: '2026-11-01', merchant: 'Spotify', category: 'entertainment', amount: 11.99, note: 'Music subscription' },
  { id: 'p30', date: '2026-11-03', merchant: 'Sofia Piano Lessons', category: 'kids', amount: 120, note: 'November lessons' },
  { id: 'p31', date: '2026-11-05', merchant: 'Leo Soccer Registration', category: 'kids', amount: 85, note: 'Winter league' },
  { id: 'p32', date: '2026-11-10', merchant: 'Target', category: 'kids', amount: 38.45, note: 'School supplies' },
  { id: 'p33', date: '2026-11-17', merchant: 'Barnes & Noble', category: 'kids', amount: 21.5, note: 'Kids books' },
  { id: 'p34', date: '2026-11-08', merchant: 'CVS Pharmacy', category: 'health', amount: 42.18, note: 'Prescriptions' },
  { id: 'p35', date: '2026-11-11', merchant: 'Dr. Patel Dentist', category: 'health', amount: 35, note: 'Checkup copay' },
  { id: 'p36', date: '2026-11-19', merchant: 'Maplewood Fitness', category: 'health', amount: 30.21, note: 'Day passes' },
  { id: 'p37', date: '2026-11-09', merchant: 'Old Navy', category: 'clothing', amount: 46.75, note: 'Winter coats' },
  { id: 'p38', date: '2026-11-15', merchant: 'H&M', category: 'clothing', amount: 31.2, note: '' },
  { id: 'p39', date: '2026-11-21', merchant: 'DSW', category: 'clothing', amount: 22.95, note: "Leo's sneakers" },
  { id: 'p40', date: '2026-11-05', merchant: 'Netflix', category: 'subscriptions', amount: 15.49, note: 'Streaming' },
  { id: 'p41', date: '2026-11-01', merchant: 'Apple iCloud', category: 'subscriptions', amount: 9.99, note: 'Storage' },
  { id: 'p42', date: '2026-11-18', merchant: 'Audible', category: 'subscriptions', amount: 25.98, note: 'Audiobooks' },
  { id: 'p43', date: '2026-11-07', merchant: 'Maplewood Salon', category: 'personal', amount: 48, note: "Maya's haircut" },
  { id: 'p44', date: '2026-11-14', merchant: 'Ulta Beauty', category: 'personal', amount: 28, note: '' },
  { id: 'p45', date: '2026-11-20', merchant: 'Nail Studio', category: 'personal', amount: 32.2, note: '' },
  { id: 'p46', date: '2026-11-10', merchant: 'Target', category: 'household', amount: 34.15, note: 'Home goods' },
  { id: 'p47', date: '2026-11-16', merchant: 'Amazon', category: 'household', amount: 26.4, note: 'Cleaning supplies' },
  { id: 'p48', date: '2026-11-24', merchant: 'Gift — Aunt Rosa', category: 'household', amount: 16.75, note: 'Birthday gift' },
];

// What the family is saving towards, and how far along each pot is.
const GOAL_SEED = [
  { id: 'g1', name: 'Emergency fund', saved: 8450, target: 12000, deadline: 'June 2027', note: 'Six months of essentials, for peace of mind.' },
  { id: 'g2', name: 'Road trip', saved: 1150, target: 3200, deadline: 'July 2027', note: 'Two weeks driving down the coast with the kids.' },
  { id: 'g3', name: 'Car down payment', saved: 2300, target: 6000, deadline: 'December 2027', note: 'Trading in the old sedan for something safer.' },
  { id: 'g4', name: 'College fund', saved: 640, target: 5000, deadline: '2030', note: 'A head start for Sofia and Leo.' },
];

// The month's fixed bills. Paid ones are history; the rest are still to pay.
const BILL_SEED = [
  { id: 'b1', name: 'Mortgage — Maplewood Mortgage Co.', amount: 2450, day: 1, paid: true },
  { id: 'b2', name: 'Streaming — Netflix', amount: 15.49, day: 5, paid: true },
  { id: 'b3', name: 'Electric — PSE&G', amount: 132.4, day: 12, paid: true },
  { id: 'b4', name: 'Internet — Optimum', amount: 79, day: 15, paid: true },
  { id: 'b5', name: 'Water — NJ American Water', amount: 68.2, day: 18, paid: true },
  { id: 'b6', name: 'Car insurance — GEICO', amount: 186.5, day: 21, paid: true },
  { id: 'b7', name: 'Mobile phones — two lines', amount: 112, day: 25, paid: false },
  { id: 'b8', name: 'Credit card — Chase', amount: 412.77, day: 27, paid: false },
  { id: 'b9', name: 'Gym — Maplewood Fitness', amount: 45, day: 28, paid: false },
];

// June to November, income against spending, for the reports page.
const HISTORY_SEED = [
  { month: 'Jun', income: 10480, spending: 6980 },
  { month: 'Jul', income: 10610, spending: 7420 },
  { month: 'Aug', income: 10590, spending: 7110 },
  { month: 'Sep', income: 10710, spending: 7680 },
  { month: 'Oct', income: 10680, spending: 7340 },
  { month: 'Nov', income: 10710, spending: 4978 },
];

// A brand-new copy of the seed, so edits never mutate the originals.
export function seedState() {
  const clone = (rows) => rows.map((row) => ({ ...row }));
  return {
    income: clone(INCOME_SEED),
    purchases: clone(PURCHASE_SEED),
    goals: clone(GOAL_SEED),
    bills: clone(BILL_SEED),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
    savingsMonthly: SAVINGS_MONTHLY,
    history: clone(HISTORY_SEED),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.purchases) || !Array.isArray(parsed.income)) return seedState();
    return parsed;
  } catch {
    return seedState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState() {
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}

// --- Computed figures. Everything on screen comes through here. ---

export const fmt = (n) => '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const totalIncome = (state) => state.income.reduce((sum, row) => sum + Number(row.amount), 0);

export const totalSpent = (state) => state.purchases.reduce((sum, row) => sum + Number(row.amount), 0);

export const spentByCategory = (state) => {
  const out = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0]));
  for (const row of state.purchases) {
    if (Object.hasOwn(out, row.category)) out[row.category] += Number(row.amount);
  }
  return out;
};

export const totalBudgeted = (state) =>
  CATEGORIES.reduce((sum, c) => sum + Number(state.budgets[c.id] ?? c.budget), 0);

export const leftInBudgets = (state) => totalBudgeted(state) - totalSpent(state);

export const readyToAssign = (state) =>
  totalIncome(state) - totalBudgeted(state) - Number(state.savingsMonthly);

export const totalBills = (state) => state.bills.reduce((sum, b) => sum + Number(b.amount), 0);

export const paidBills = (state) =>
  state.bills.filter((b) => b.paid).reduce((sum, b) => sum + Number(b.amount), 0);

export const dueBills = (state) =>
  state.bills.filter((b) => !b.paid).reduce((sum, b) => sum + Number(b.amount), 0);

export const totalSaved = (state) => state.goals.reduce((sum, g) => sum + Number(g.saved), 0);

export const totalGoalTarget = (state) => state.goals.reduce((sum, g) => sum + Number(g.target), 0);

export const topMerchants = (state, limit = 5) => {
  const totals = new Map();
  for (const row of state.purchases) {
    totals.set(row.merchant, (totals.get(row.merchant) ?? 0) + Number(row.amount));
  }
  return [...totals.entries()]
    .map(([merchant, amount]) => ({ merchant, amount }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, limit);
};

export const categoryLabel = (id) =>
  CATEGORIES.find((c) => c.id === id)?.label ?? (id === 'misc' ? 'Miscellaneous' : id);
