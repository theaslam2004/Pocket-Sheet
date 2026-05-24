const STORAGE_KEY = "pocket-sheet-state";
const LEGACY_STORAGE_KEY = "pocket-ledger-state";

const categoryColors = {
  Food: "#0f766e",
  Transport: "#3168a8",
  Bills: "#d85c44",
  Shopping: "#c28a10",
  Health: "#338455",
  Home: "#8d5eb7",
  Fun: "#db6f9d",
  Other: "#68747d",
};

const quickAdds = [
  { title: "Coffee", amount: 120, category: "Food", payment: "UPI", essential: false },
  { title: "Fuel", amount: 900, category: "Transport", payment: "Card", essential: true },
  { title: "Internet", amount: 799, category: "Bills", payment: "Bank", essential: true, recurring: true },
  { title: "Pharmacy", amount: 350, category: "Health", payment: "UPI", essential: true },
];

const elements = {
  form: document.querySelector("#expenseForm"),
  titleInput: document.querySelector("#titleInput"),
  amountInput: document.querySelector("#amountInput"),
  dateInput: document.querySelector("#dateInput"),
  categoryInput: document.querySelector("#categoryInput"),
  paymentInput: document.querySelector("#paymentInput"),
  noteInput: document.querySelector("#noteInput"),
  essentialInput: document.querySelector("#essentialInput"),
  recurringInput: document.querySelector("#recurringInput"),
  currencySelect: document.querySelector("#currencySelect"),
  currencyButton: document.querySelector("#currencyButton"),
  currencyLabel: document.querySelector("#currencyLabel"),
  currencyMenu: document.querySelector("#currencyMenu"),
  currencyOptions: document.querySelectorAll("[data-currency]"),
  themeToggle: document.querySelector("#themeToggle"),
  salaryInput: document.querySelector("#salaryInput"),
  savingsInput: document.querySelector("#savingsInput"),
  saveSalaryButton: document.querySelector("#saveSalaryButton"),
  salaryLock: document.querySelector("#salaryLock"),
  extraIncomeForm: document.querySelector("#extraIncomeForm"),
  extraIncomeInput: document.querySelector("#extraIncomeInput"),
  extraIncomeLabel: document.querySelector("#extraIncomeLabel"),
  extraIncomeList: document.querySelector("#extraIncomeList"),
  monthlySpent: document.querySelector("#monthlySpent"),
  salaryLeft: document.querySelector("#salaryLeft"),
  budgetLeft: document.querySelector("#budgetLeft"),
  dailyAverage: document.querySelector("#dailyAverage"),
  largestExpense: document.querySelector("#largestExpense"),
  salaryState: document.querySelector("#salaryState"),
  budgetState: document.querySelector("#budgetState"),
  transactionCount: document.querySelector("#transactionCount"),
  monthLabel: document.querySelector("#monthLabel"),
  salaryTotal: document.querySelector("#salaryTotal"),
  extraIncomeTotal: document.querySelector("#extraIncomeTotal"),
  suggestedBudget: document.querySelector("#suggestedBudget"),
  spendableSalary: document.querySelector("#spendableSalary"),
  budgetGuide: document.querySelector("#budgetGuide"),
  categoryRing: document.querySelector("#categoryRing"),
  categoryLegend: document.querySelector("#categoryLegend"),
  topCategory: document.querySelector("#topCategory"),
  trendChart: document.querySelector("#trendChart"),
  trendState: document.querySelector("#trendState"),
  wantsShare: document.querySelector("#wantsShare"),
  recurringTotal: document.querySelector("#recurringTotal"),
  searchInput: document.querySelector("#searchInput"),
  monthFilter: document.querySelector("#monthFilter"),
  monthButton: document.querySelector("#monthButton"),
  monthButtonLabel: document.querySelector("#monthButtonLabel"),
  monthMenu: document.querySelector("#monthMenu"),
  monthChoices: document.querySelector("#monthChoices"),
  pickerYear: document.querySelector("#pickerYear"),
  previousYearButton: document.querySelector("#previousYearButton"),
  nextYearButton: document.querySelector("#nextYearButton"),
  currentMonthButton: document.querySelector("#currentMonthButton"),
  categoryFilter: document.querySelector("#categoryFilter"),
  sortFilter: document.querySelector("#sortFilter"),
  transactionList: document.querySelector("#transactionList"),
  transactionTemplate: document.querySelector("#transactionTemplate"),
  emptyState: document.querySelector("#emptyState"),
  exportButton: document.querySelector("#exportButton"),
  clearButton: document.querySelector("#clearButton"),
  quickAddList: document.querySelector("#quickAddList"),
  views: document.querySelectorAll(".app-view"),
  navButtons: document.querySelectorAll(".nav-button"),
  viewButtons: document.querySelectorAll(".view-button"),
  compareCurrent: document.querySelector("#compareCurrent"),
  comparePrevious: document.querySelector("#comparePrevious"),
  compareDifference: document.querySelector("#compareDifference"),
  compareDirection: document.querySelector("#compareDirection"),
  previousMonthLabel: document.querySelector("#previousMonthLabel"),
  splashScreen: document.querySelector("#splashScreen"),
  summaryGrid: document.querySelector("#summaryGrid"),
  salaryNavSymbol: document.querySelector("#salaryNavSymbol"),
  debtForm: document.querySelector("#debtForm"),
  debtTypeInputs: document.querySelectorAll("input[name='debtType']"),
  debtPersonInput: document.querySelector("#debtPersonInput"),
  debtAmountInput: document.querySelector("#debtAmountInput"),
  debtDueInput: document.querySelector("#debtDueInput"),
  debtNoteInput: document.querySelector("#debtNoteInput"),
  debtDateLabel: document.querySelector("#debtDateLabel"),
  debtList: document.querySelector("#debtList"),
  borrowedTotal: document.querySelector("#borrowedTotal"),
  lentTotal: document.querySelector("#lentTotal"),
  debtDueToday: document.querySelector("#debtDueToday"),
  debtReminderBanner: document.querySelector("#debtReminderBanner"),
  debtReminderText: document.querySelector("#debtReminderText"),
  playReminderButton: document.querySelector("#playReminderButton"),
};

let state = loadState();
let activeView = "home";
let summaryDemoPlayed = false;
let reminderSoundPlayed = false;
let pickerYear = new Date().getFullYear();
const monthLabels = Array.from({ length: 12 }, (_, month) =>
  new Intl.DateTimeFormat(undefined, { month: "short" }).format(new Date(2026, month, 1))
);

function todayValue() {
  return dateValue(new Date());
}

function currentMonthValue() {
  return todayValue().slice(0, 7);
}

function dateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);

  if (saved) {
    try {
      return normalizeState(JSON.parse(saved));
    } catch (error) {
      console.warn("Saved expense data could not be read.", error);
    }
  }

  return normalizeState({
    expenses: [],
    budget: 18000,
    currency: "INR",
    theme: "light",
  });
}

function normalizeState(savedState) {
  const normalized = {
    expenses: [],
    incomePlans: {},
    debts: [],
    budget: 18000,
    currency: "INR",
    theme: "light",
    ...savedState,
  };

  if (!normalized.incomePlans || Array.isArray(normalized.incomePlans)) {
    normalized.incomePlans = {};
  }

  if (savedState.salary && !normalized.incomePlans[currentMonthValue()]) {
    normalized.incomePlans[currentMonthValue()] = {
      salary: Number(savedState.salary) || 0,
      savings: Number(savedState.savings) || 0,
      locked: true,
      extras: [],
    };
  }

  Object.keys(normalized.incomePlans).forEach((month) => {
    normalized.incomePlans[month] = normalizeIncomePlan(normalized.incomePlans[month]);
  });

  normalized.debts = Array.isArray(normalized.debts)
    ? normalized.debts.map(normalizeDebt).filter(Boolean)
    : [];

  return normalized;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatMoney(value) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: state.currency,
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value || 0);
}

function currencyMark(currency) {
  const parts = new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0,
  }).formatToParts(1);

  return parts.find((part) => part.type === "currency")?.value || currency;
}

function parseAmount(value) {
  return Number(String(value).replaceAll(",", "").trim()) || 0;
}

function formatEntryAmount(value) {
  const clean = String(value)
    .replaceAll(",", "")
    .replace(/[^\d.]/g, "")
    .replace(/^(\d*\.?\d*).*$/, "$1");

  if (!clean) {
    return "";
  }

  const [whole, decimal] = clean.split(".");
  const groupedWhole = new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
    useGrouping: true,
  }).format(Number(whole || 0));

  return decimal === undefined ? groupedWhole : `${groupedWhole}.${decimal.slice(0, 2)}`;
}

function formatShortMoney(value) {
  const amount = Number(value) || 0;

  if (Math.abs(amount) >= 100000) {
    return `${currencyMark(state.currency)}${Math.round(amount / 1000)}k`;
  }

  if (Math.abs(amount) >= 10000) {
    return `${currencyMark(state.currency)}${(amount / 1000).toFixed(1).replace(".0", "")}k`;
  }

  return formatMoney(amount);
}

function formatDate(dateValue) {
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${dateValue}T12:00:00`));
}

function monthName(monthValue) {
  const [year, month] = (monthValue || currentMonthValue()).split("-");
  return new Intl.DateTimeFormat(undefined, {
    month: "long",
    year: "numeric",
  }).format(new Date(Number(year), Number(month) - 1, 1));
}

function previousMonthValue(monthValue) {
  const [year, month] = monthValue.split("-").map(Number);
  const date = new Date(year, month - 2, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function closePicker(menu, trigger) {
  menu.hidden = true;
  trigger.setAttribute("aria-expanded", "false");
  trigger.closest(".picker-control").classList.remove("open");
}

function togglePicker(menu, trigger) {
  const willOpen = menu.hidden;
  closeAllPickers();

  if (willOpen) {
    menu.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    trigger.closest(".picker-control").classList.add("open");
  }
}

function closeAllPickers() {
  closePicker(elements.currencyMenu, elements.currencyButton);
  closePicker(elements.monthMenu, elements.monthButton);
}

function setSelectedMonth(monthValue) {
  elements.monthFilter.value = monthValue;
  pickerYear = Number(monthValue.slice(0, 4));
  closePicker(elements.monthMenu, elements.monthButton);
  render();
}

function renderMonthPicker() {
  const selectedMonth = selectedMonthValue();
  elements.pickerYear.textContent = pickerYear;
  elements.monthChoices.replaceChildren();

  monthLabels.forEach((label, index) => {
    const monthNumber = String(index + 1).padStart(2, "0");
    const value = `${pickerYear}-${monthNumber}`;
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.dataset.month = value;
    button.setAttribute("aria-pressed", String(value === selectedMonth));
    elements.monthChoices.append(button);
  });
}

function makeId() {
  return `expense-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function normalizeDebt(debt = {}) {
  const amount = Number(debt.amount) || 0;

  if (!debt.person || !amount) {
    return null;
  }

  return {
    id: debt.id || makeId(),
    type: debt.type === "borrowed" ? "borrowed" : "lent",
    person: debt.person,
    amount,
    dueDate: debt.dueDate || todayValue(),
    note: debt.note || "",
    paid: Boolean(debt.paid),
    createdAt: debt.createdAt || todayValue(),
  };
}

function addExpense(expense) {
  const amount = parseAmount(expense.amount);

  if (!amount) {
    return;
  }

  state.expenses.unshift({
    id: makeId(),
    date: todayValue(),
    note: "",
    recurring: false,
    ...expense,
    amount,
  });
  saveState();
  render();
}

function selectedMonthExpenses() {
  const month = selectedMonthValue();
  return state.expenses.filter((expense) => expense.date.startsWith(month));
}

function monthExpenses(month) {
  return state.expenses.filter((expense) => expense.date.startsWith(month));
}

function filteredExpenses() {
  const search = elements.searchInput.value.trim().toLowerCase();
  const category = elements.categoryFilter.value;
  const sort = elements.sortFilter.value;

  const filtered = selectedMonthExpenses().filter((expense) => {
    const searchable = `${expense.title} ${expense.note || ""}`.toLowerCase();
    return (!search || searchable.includes(search)) && (category === "All" || expense.category === category);
  });

  return filtered.sort((first, second) => {
    if (sort === "highest") {
      return second.amount - first.amount;
    }

    if (sort === "lowest") {
      return first.amount - second.amount;
    }

    return second.date.localeCompare(first.date);
  });
}

function totalOf(expenses) {
  return expenses.reduce((sum, expense) => sum + expense.amount, 0);
}

function groupTotals(expenses, key) {
  return expenses.reduce((totals, expense) => {
    totals[expense[key]] = (totals[expense[key]] || 0) + expense.amount;
    return totals;
  }, {});
}

function selectedMonthValue() {
  return elements.monthFilter.value || currentMonthValue();
}

function normalizeIncomePlan(plan = {}) {
  return {
    salary: 0,
    savings: 0,
    locked: false,
    extras: [],
    ...plan,
    salary: Number(plan.salary) || 0,
    savings: Number(plan.savings) || 0,
    extras: Array.isArray(plan.extras)
      ? plan.extras.map((income) => ({
          id: income.id || makeId(),
          amount: Number(income.amount) || 0,
          label: income.label || "Extra",
        }))
      : [],
  };
}

function incomePlan() {
  return normalizeIncomePlan(state.incomePlans[selectedMonthValue()]);
}

function saveIncomePlan(plan) {
  state.incomePlans[selectedMonthValue()] = normalizeIncomePlan(plan);
}

function extraIncomeTotal(plan) {
  return totalOf(plan.extras);
}

function totalIncome(plan) {
  return plan.salary + extraIncomeTotal(plan);
}

function salaryBudget(plan) {
  return Math.max(totalIncome(plan) - plan.savings, 0);
}

function renderQuickAdds() {
  elements.quickAddList.innerHTML = "";
  const learned = Object.values(
    state.expenses.reduce((suggestions, expense, index) => {
      const key = `${expense.title.trim().toLowerCase()}|${expense.category}|${expense.payment}`;
      const suggestion = suggestions[key] || {
        title: expense.title,
        amount: 0,
        count: 0,
        category: expense.category,
        payment: expense.payment,
        essential: expense.essential,
        recurring: expense.recurring,
        latestIndex: index,
      };

      suggestion.amount += expense.amount;
      suggestion.count += 1;
      suggestion.latestIndex = Math.min(suggestion.latestIndex, index);
      suggestions[key] = suggestion;
      return suggestions;
    }, {}),
  )
    .map((suggestion) => ({
      ...suggestion,
      amount: Math.round(suggestion.amount / suggestion.count),
      score: suggestion.count * 10 - suggestion.latestIndex,
    }))
    .sort((first, second) => second.score - first.score)
    .slice(0, 4);

  const suggestions = learned.length >= 2 ? learned : quickAdds;

  suggestions.forEach((preset) => {
    const button = document.createElement("button");
    button.className = "chip";
    button.type = "button";
    button.innerHTML = `<span>${preset.title}</span><strong>${formatMoney(preset.amount)}</strong>`;
    button.addEventListener("click", () => {
      addExpense({
        title: preset.title,
        amount: preset.amount,
        category: preset.category,
        payment: preset.payment,
        essential: preset.essential,
        recurring: preset.recurring,
      });
    });
    elements.quickAddList.append(button);
  });
}

function renderSummary(monthExpenses) {
  const plan = incomePlan();
  const total = totalOf(monthExpenses);
  const largest = [...monthExpenses].sort((first, second) => second.amount - first.amount)[0];
  const activeDays = Math.max(new Set(monthExpenses.map((expense) => expense.date)).size, 1);
  const budgetLeft = state.budget - total;
  const incomeLeft = totalIncome(plan) - total;

  elements.monthlySpent.textContent = formatMoney(total);
  elements.salaryLeft.textContent = formatMoney(Math.abs(incomeLeft));
  elements.budgetLeft.textContent = formatMoney(Math.abs(budgetLeft));
  elements.dailyAverage.textContent = formatMoney(total / activeDays);
  elements.largestExpense.textContent = formatMoney(largest?.amount || 0);
  elements.salaryState.textContent = totalIncome(plan)
    ? incomeLeft >= 0
      ? "After expenses"
      : "Expenses exceed income"
    : "Add salary";
  elements.budgetState.textContent = budgetLeft >= 0 ? "Remaining" : "Over budget";
  elements.transactionCount.textContent = `${monthExpenses.length} transaction${monthExpenses.length === 1 ? "" : "s"}`;
  elements.monthLabel.textContent = monthName(elements.monthFilter.value);
}

function renderComparison(monthExpensesForView) {
  const previousMonth = previousMonthValue(selectedMonthValue());
  const currentTotal = totalOf(monthExpensesForView);
  const previousTotal = totalOf(monthExpenses(previousMonth));
  const difference = currentTotal - previousTotal;

  elements.compareCurrent.textContent = formatMoney(currentTotal);
  elements.comparePrevious.textContent = formatMoney(previousTotal);
  elements.compareDifference.textContent = formatMoney(Math.abs(difference));
  elements.previousMonthLabel.textContent = monthName(previousMonth);
  elements.compareDirection.textContent = previousTotal
    ? difference > 0
      ? "Spending is higher"
      : difference < 0
        ? "Spending is lower"
        : "Same as last month"
    : "No previous spend";
}

function renderBudget(monthExpenses) {
  const plan = incomePlan();
  const spent = totalOf(monthExpenses);
  const suggested = salaryBudget(plan);

  elements.salaryInput.value = plan.salary || "";
  elements.salaryInput.disabled = plan.locked;
  elements.savingsInput.value = plan.savings || "";
  elements.savingsInput.disabled = plan.locked;
  elements.saveSalaryButton.disabled = plan.locked;
  elements.saveSalaryButton.textContent = plan.locked ? "Salary saved" : "Save salary";
  elements.salaryLock.textContent = plan.locked ? `${monthName(selectedMonthValue())} locked` : "Open";
  elements.salaryLock.classList.toggle("locked", plan.locked);
  elements.salaryTotal.textContent = formatMoney(plan.salary);
  elements.extraIncomeTotal.textContent = formatMoney(extraIncomeTotal(plan));
  elements.suggestedBudget.textContent = formatMoney(suggested);
  elements.spendableSalary.textContent = formatMoney(suggested - spent);
  elements.budgetGuide.textContent = plan.salary
    ? `Salary and extra income minus savings ${formatMoney(plan.savings)} gives ${formatMoney(suggested)} for expenses.`
    : "Salary minus savings becomes the suggested expense budget.";
  renderExtraIncome(plan);
}

function renderExtraIncome(plan) {
  elements.extraIncomeList.innerHTML = "";

  if (!plan.extras.length) {
    elements.extraIncomeList.innerHTML = '<span class="income-pill-empty">No extra income yet.</span>';
    return;
  }

  plan.extras.forEach((income) => {
    const pill = document.createElement("span");
    const removeButton = document.createElement("button");

    pill.className = "income-pill";
    pill.textContent = `${income.label}: ${formatMoney(income.amount)}`;
    removeButton.type = "button";
    removeButton.textContent = "Remove";
    removeButton.setAttribute("aria-label", `Remove ${income.label} income`);
    removeButton.addEventListener("click", () => {
      const nextPlan = incomePlan();
      nextPlan.extras = nextPlan.extras.filter((item) => item.id !== income.id);
      saveIncomePlan(nextPlan);
      saveState();
      render();
    });
    pill.append(removeButton);
    elements.extraIncomeList.append(pill);
  });
}

function renderCategoryChart(monthExpenses) {
  const totals = groupTotals(monthExpenses, "category");
  const entries = Object.entries(totals).sort((first, second) => second[1] - first[1]);
  const total = totalOf(monthExpenses);
  const slices = [];
  let start = 0;

  elements.categoryLegend.innerHTML = "";
  elements.categoryRing.dataset.total = total ? formatMoney(total) : "No spend";

  entries.forEach(([category, amount]) => {
    const size = total ? (amount / total) * 100 : 0;
    slices.push(`${categoryColors[category]} ${start}% ${start + size}%`);
    start += size;

    const row = document.createElement("div");
    row.className = "legend-row";
    row.innerHTML = `
      <span class="legend-dot" style="background:${categoryColors[category]}"></span>
      <span>${category}</span>
      <strong>${formatMoney(amount)}</strong>
    `;
    elements.categoryLegend.append(row);
  });

  if (!entries.length) {
    elements.categoryLegend.innerHTML = '<span class="mini-empty">No category spend yet.</span>';
  }

  elements.categoryRing.style.background = entries.length
    ? `conic-gradient(${slices.join(", ")})`
    : "var(--surface-soft)";
  elements.topCategory.textContent = entries[0] ? `${entries[0][0]} leads` : "No data";
}

function monthWeekData(monthValue) {
  const [year, month] = monthValue.split("-").map(Number);
  const weekCount = Math.ceil(new Date(year, month, 0).getDate() / 7);

  return Array.from({ length: weekCount }, (_, index) => {
    const start = index * 7 + 1;
    const end = Math.min(start + 6, new Date(year, month, 0).getDate());
    const amount = totalOf(
      state.expenses.filter((expense) => {
        if (!expense.date.startsWith(monthValue)) {
          return false;
        }

        const day = Number(expense.date.slice(8, 10));
        return day >= start && day <= end;
      }),
    );

    return {
      label: `W${index + 1}`,
      amount,
    };
  });
}

function renderTrendChart() {
  const currentMonth = selectedMonthValue();
  const previousMonth = previousMonthValue(currentMonth);
  const current = monthWeekData(currentMonth);
  const previous = monthWeekData(previousMonth);
  const selectedMonthDate = new Date(`${currentMonth}-01T12:00:00`);
  const today = new Date();
  const selectedIsCurrentMonth = currentMonth === currentMonthValue();
  const activeDay = selectedIsCurrentMonth
    ? today.getDate()
    : new Date(selectedMonthDate.getFullYear(), selectedMonthDate.getMonth() + 1, 0).getDate();
  const activeWeekIndex = Math.min(Math.floor((activeDay - 1) / 7), current.length - 1);
  const count = Math.max(current.length, previous.length);
  const weeks = Array.from({ length: count }, (_, index) => ({
    label: `W${index + 1}`,
    current: current[index]?.amount || 0,
    previous: previous[index]?.amount || 0,
  }));
  const currentTotal = totalOf(current);
  const previousTotal = totalOf(previous);
  const activeWeekTotal = current[activeWeekIndex]?.amount || 0;
  const difference = currentTotal - previousTotal;
  const max = Math.max(...weeks.flatMap((week) => [week.current, week.previous]), 1);
  const width = 360;
  const height = 188;
  const baseline = 126;
  const groupWidth = width / weeks.length;
  const barWidth = Math.min(18, groupWidth / 3.1);

  elements.trendChart.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Current month and previous month spending comparison">
      <line class="chart-axis" x1="0" y1="${baseline}" x2="${width}" y2="${baseline}"></line>
      ${weeks
        .map(
          (week, index) => {
            const x = index * groupWidth + groupWidth / 2;
            const currentHeight = (week.current / max) * 96;
            const previousHeight = (week.previous / max) * 96;
            const labelY = Math.max(14, baseline - Math.max(currentHeight, previousHeight) - 8);

            return `
              <rect class="bar-current" style="--bar-delay:${index * 55}ms" x="${x - barWidth - 2}" y="${baseline - currentHeight}" width="${barWidth}" height="${currentHeight || 2}" rx="4"></rect>
              <rect class="bar-previous" style="--bar-delay:${index * 55 + 70}ms" x="${x + 2}" y="${baseline - previousHeight}" width="${barWidth}" height="${previousHeight || 2}" rx="4"></rect>
              ${week.current || week.previous ? `<text class="bar-amount" x="${x}" y="${labelY}" text-anchor="middle">${formatShortMoney(Math.max(week.current, week.previous))}</text>` : ""}
              <text x="${x}" y="151" text-anchor="middle">${week.label}</text>
            `;
          },
        )
        .join("")}
      <g class="chart-legend">
        <circle cx="10" cy="172" r="4"></circle>
        <text x="20" y="176">This month</text>
        <circle class="previous-dot" cx="118" cy="172" r="4"></circle>
        <text x="128" y="176">Previous</text>
      </g>
    </svg>
    <div class="trend-details">
      <span><small>This month</small>${formatMoney(currentTotal)}</span>
      <span><small>This week</small>${formatMoney(activeWeekTotal)}</span>
      <span><small>Last month</small>${formatMoney(previousTotal)}</span>
      <strong><small>Difference</small>${difference === 0 ? "No change" : `${difference > 0 ? "+" : "-"}${formatMoney(Math.abs(difference))}`}</strong>
    </div>
  `;

  elements.trendState.textContent = previousTotal
    ? difference > 0
      ? "More than last month"
      : difference < 0
        ? "Less than last month"
        : "Same as last month"
    : currentTotal
      ? "No last month data"
      : "No spend yet";
}

function selectedDebtType() {
  return [...elements.debtTypeInputs].find((input) => input.checked)?.value || "lent";
}

function updateDebtModeCopy() {
  const type = selectedDebtType();
  elements.debtDateLabel.textContent = type === "lent" ? "Expected receive date" : "Expected payback date";
  elements.debtPersonInput.placeholder = type === "lent" ? "Who should give?" : "Who gave money?";
  elements.debtNoteInput.placeholder = type === "lent" ? "Why they owe you" : "Why you borrowed";
}

function renderInsights(monthExpenses) {
  const total = totalOf(monthExpenses);
  const nonEssential = totalOf(monthExpenses.filter((expense) => !expense.essential));
  const recurring = totalOf(monthExpenses.filter((expense) => expense.recurring));

  elements.wantsShare.textContent = total ? `${Math.round((nonEssential / total) * 100)}%` : "0%";
  elements.recurringTotal.textContent = formatMoney(recurring);
}

function activeDebts() {
  return state.debts.filter((debt) => !debt.paid);
}

function dueDebtsToday() {
  const today = todayValue();
  return activeDebts().filter((debt) => debt.dueDate <= today);
}

function playReminderSound() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;

  if (!AudioContext) {
    return;
  }

  const context = new AudioContext();
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.16, context.currentTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.56);
  gain.connect(context.destination);

  [660, 880].forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, context.currentTime + index * 0.16);
    oscillator.connect(gain);
    oscillator.start(context.currentTime + index * 0.16);
    oscillator.stop(context.currentTime + index * 0.16 + 0.24);
  });
}

function maybePlayDueReminder() {
  if (reminderSoundPlayed || !dueDebtsToday().length) {
    return;
  }

  reminderSoundPlayed = true;
  playReminderSound();
}

function setupSwipeDelete(article, card, openClass = "delete-open") {
  let startX = 0;
  let currentX = 0;
  let swiping = false;

  card.addEventListener("touchstart", (event) => {
    startX = event.touches[0].clientX;
    currentX = startX;
    swiping = true;
    article.classList.remove(openClass);
  }, { passive: true });

  card.addEventListener("touchmove", (event) => {
    if (!swiping) {
      return;
    }

    currentX = event.touches[0].clientX;
    const distance = Math.min(Math.max(startX - currentX, 0), 96);
    card.style.transform = `translateX(${-distance}px)`;
  }, { passive: true });

  card.addEventListener("touchend", () => {
    if (!swiping) {
      return;
    }

    swiping = false;
    const shouldOpen = startX - currentX > 54;
    article.classList.toggle(openClass, shouldOpen);
    card.style.transform = "";
  });
}

function renderDebts() {
  updateDebtModeCopy();
  const debts = [...state.debts].sort((first, second) => {
    if (first.paid !== second.paid) {
      return Number(first.paid) - Number(second.paid);
    }

    return first.dueDate.localeCompare(second.dueDate);
  });
  const dueToday = dueDebtsToday();
  const borrowed = totalOf(activeDebts().filter((debt) => debt.type === "borrowed"));
  const lent = totalOf(activeDebts().filter((debt) => debt.type === "lent"));

  elements.borrowedTotal.textContent = formatMoney(borrowed);
  elements.lentTotal.textContent = formatMoney(lent);
  elements.debtDueToday.textContent = dueToday.length
    ? `${dueToday.length} due today`
    : "No dues today";
  elements.debtReminderBanner.hidden = dueToday.length === 0;
  elements.debtReminderText.textContent = dueToday.length
    ? dueToday[0].type === "lent"
      ? `${dueToday[0].person} should give ${formatMoney(dueToday[0].amount)} today.`
      : `Pay back ${formatMoney(dueToday[0].amount)} to ${dueToday[0].person} today.`
    : "";
  elements.debtList.innerHTML = "";

  if (!debts.length) {
    elements.debtList.innerHTML = '<div class="mini-empty">No borrowed or lent money saved yet.</div>';
    return;
  }

  debts.forEach((debt) => {
    const row = document.createElement("article");
    const isDue = !debt.paid && debt.dueDate <= todayValue();
    row.className = `debt-item${debt.paid ? " paid" : ""}${isDue ? " due" : ""}`;
    row.innerHTML = `
      <button class="debt-delete-button" type="button" data-action="delete">Delete</button>
      <div class="debt-card">
        <div>
          <span>${debt.type === "lent" ? "To receive" : "To pay back"}</span>
          <strong>${debt.person}</strong>
          <p>${debt.type === "lent" ? "Expected receive" : "Expected payback"}: ${formatDate(debt.dueDate)}${debt.note ? ` | ${debt.note}` : ""}</p>
        </div>
        <div class="debt-side">
          <strong>${formatMoney(debt.amount)}</strong>
          <button class="quiet-button" type="button" data-action="paid">${debt.paid ? "Paid" : "Mark paid"}</button>
        </div>
      </div>
    `;
    const card = row.querySelector(".debt-card");
    row.querySelector("[data-action='paid']").addEventListener("click", () => {
      state.debts = state.debts.map((item) =>
        item.id === debt.id ? { ...item, paid: !item.paid } : item,
      );
      saveState();
      render();
    });
    row.querySelector("[data-action='delete']").addEventListener("click", () => {
      row.classList.add("removing");
      window.setTimeout(() => {
        state.debts = state.debts.filter((item) => item.id !== debt.id);
        saveState();
        render();
      }, 220);
    });
    setupSwipeDelete(row, card);
    elements.debtList.append(row);
  });
}

function renderTransactions() {
  const expenses = filteredExpenses();
  elements.transactionList.innerHTML = "";
  elements.emptyState.hidden = expenses.length > 0;

  expenses.forEach((expense) => {
    const row = elements.transactionTemplate.content.cloneNode(true);
    const article = row.querySelector(".transaction");
    const card = row.querySelector(".transaction-card");
    const mark = row.querySelector(".category-mark");
    const title = row.querySelector("h3");
    const note = row.querySelector("p");
    const amount = row.querySelector(".transaction-amount strong");
    const tags = row.querySelector(".tag-list");
    const deleteButton = row.querySelector(".delete-button");

    mark.style.background = categoryColors[expense.category];
    title.textContent = expense.title;
    note.textContent = `${formatDate(expense.date)} | ${expense.payment}${expense.note ? ` | ${expense.note}` : ""}`;
    amount.textContent = formatMoney(expense.amount);

    [expense.category, expense.essential ? "Essential" : "Flexible", expense.recurring ? "Recurring" : ""]
      .filter(Boolean)
      .forEach((tagText) => {
        const tag = document.createElement("span");
        tag.className = "tag";
        tag.textContent = tagText;
        tags.append(tag);
      });

    const removeExpense = () => {
      article.classList.add("removing");
      window.setTimeout(() => {
        state.expenses = state.expenses.filter((item) => item.id !== expense.id);
        saveState();
        render();
      }, 260);
    };

    setupSwipeDelete(article, card);
    deleteButton.addEventListener("click", removeExpense);

    elements.transactionList.append(row);
  });
}

function exportCsv() {
  const expenses = filteredExpenses();
  const rows = [
    ["Date", "Name", "Amount", "Category", "Payment", "Essential", "Recurring", "Note"],
    ...expenses.map((expense) => [
      expense.date,
      expense.title,
      expense.amount,
      expense.category,
      expense.payment,
      expense.essential ? "Yes" : "No",
      expense.recurring ? "Yes" : "No",
      expense.note || "",
    ]),
  ];
  const csv = rows
    .map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(","))
    .join("\n");
  if (window.PocketSheetAndroid?.saveCsv) {
    window.PocketSheetAndroid.saveCsv(`pocket-sheet-${elements.monthFilter.value}.csv`, csv);
    return;
  }

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `pocket-sheet-${elements.monthFilter.value}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function render() {
  document.body.classList.toggle("dark", state.theme === "dark");
  elements.currencySelect.value = state.currency;
  elements.currencyLabel.textContent = state.currency;
  elements.currencyOptions.forEach((option) => {
    option.setAttribute("aria-selected", String(option.dataset.currency === state.currency));
  });
  elements.salaryNavSymbol.textContent = currencyMark(state.currency);
  elements.monthButtonLabel.textContent = monthName(selectedMonthValue());
  const monthExpenses = selectedMonthExpenses();

  renderQuickAdds();
  renderSummary(monthExpenses);
  renderComparison(monthExpenses);
  renderBudget(monthExpenses);
  renderCategoryChart(monthExpenses);
  renderTrendChart();
  renderInsights(monthExpenses);
  renderTransactions();
  renderDebts();
  renderMonthPicker();
  renderView();
}

function setView(view) {
  activeView = view;
  renderView();
  demoSummaryScroll();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderView() {
  elements.views.forEach((view) => {
    view.classList.toggle("active", view.dataset.view === activeView);
  });
  elements.navButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.target === activeView);
  });
  window.PocketSheetAndroid?.showMenuAd(activeView === "menu");
}

function hideSplash() {
  const minimumSplashTime = window.matchMedia("(max-width: 760px)").matches ? 1680 : 1320;

  window.setTimeout(() => {
    elements.splashScreen.classList.add("done");
  }, minimumSplashTime);
}

function demoSummaryScroll() {
  const motionReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = window.matchMedia("(max-width: 760px)").matches;

  if (summaryDemoPlayed || motionReduced || !mobile || activeView !== "home") {
    return;
  }

  summaryDemoPlayed = true;
  window.setTimeout(() => {
    elements.summaryGrid.scrollTo({ left: 116, behavior: "smooth" });
    window.setTimeout(() => {
      elements.summaryGrid.scrollTo({ left: 0, behavior: "smooth" });
    }, 950);
  }, 1500);
}

elements.form.addEventListener("submit", (event) => {
  event.preventDefault();
  addExpense({
    title: elements.titleInput.value.trim(),
    amount: elements.amountInput.value,
    date: elements.dateInput.value,
    category: elements.categoryInput.value,
    payment: elements.paymentInput.value,
    note: elements.noteInput.value.trim(),
    essential: elements.essentialInput.checked,
    recurring: elements.recurringInput.checked,
  });
  elements.form.reset();
  elements.dateInput.value = todayValue();
  elements.essentialInput.checked = true;
  elements.titleInput.focus();
});

elements.amountInput.addEventListener("input", () => {
  const cursorWasAtEnd = elements.amountInput.selectionStart === elements.amountInput.value.length;
  elements.amountInput.value = formatEntryAmount(elements.amountInput.value);

  if (cursorWasAtEnd) {
    elements.amountInput.setSelectionRange(elements.amountInput.value.length, elements.amountInput.value.length);
  }
});

elements.currencySelect.addEventListener("change", () => {
  state.currency = elements.currencySelect.value;
  saveState();
  render();
});

elements.currencyButton.addEventListener("click", () => togglePicker(elements.currencyMenu, elements.currencyButton));

elements.currencyOptions.forEach((option) => {
  option.addEventListener("click", () => {
    state.currency = option.dataset.currency;
    saveState();
    closePicker(elements.currencyMenu, elements.currencyButton);
    render();
  });
});

elements.monthButton.addEventListener("click", () => togglePicker(elements.monthMenu, elements.monthButton));

elements.previousYearButton.addEventListener("click", () => {
  pickerYear -= 1;
  renderMonthPicker();
});

elements.nextYearButton.addEventListener("click", () => {
  pickerYear += 1;
  renderMonthPicker();
});

elements.monthChoices.addEventListener("click", (event) => {
  const month = event.target.closest("[data-month]")?.dataset.month;

  if (month) {
    setSelectedMonth(month);
  }
});

elements.currentMonthButton.addEventListener("click", () => setSelectedMonth(currentMonthValue()));

document.addEventListener("click", (event) => {
  if (!event.target.closest("[data-picker]")) {
    closeAllPickers();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeAllPickers();
  }
});

elements.themeToggle.addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  saveState();
  render();
});

elements.saveSalaryButton.addEventListener("click", () => {
  const plan = incomePlan();
  const salary = Math.max(Number(elements.salaryInput.value) || 0, 0);

  if (!salary) {
    elements.salaryInput.focus();
    return;
  }

  plan.salary = salary;
  plan.savings = Math.max(Number(elements.savingsInput.value) || 0, 0);
  plan.locked = true;
  state.budget = salaryBudget(plan);
  saveIncomePlan(plan);
  saveState();
  render();
});

elements.extraIncomeForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const amount = Math.max(Number(elements.extraIncomeInput.value) || 0, 0);

  if (!amount) {
    elements.extraIncomeInput.focus();
    return;
  }

  const plan = incomePlan();
  plan.extras.unshift({
    id: makeId(),
    amount,
    label: elements.extraIncomeLabel.value.trim() || "Extra",
  });
  saveIncomePlan(plan);
  saveState();
  elements.extraIncomeForm.reset();
  render();
});

elements.debtForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const amount = parseAmount(elements.debtAmountInput.value);
  const type = [...elements.debtTypeInputs].find((input) => input.checked)?.value || "lent";

  if (!elements.debtPersonInput.value.trim()) {
    elements.debtPersonInput.focus();
    return;
  }

  if (!amount) {
    elements.debtAmountInput.focus();
    return;
  }

  state.debts.unshift({
    id: makeId(),
    type,
    person: elements.debtPersonInput.value.trim(),
    amount,
    dueDate: elements.debtDueInput.value || todayValue(),
    note: elements.debtNoteInput.value.trim(),
    paid: false,
    createdAt: todayValue(),
  });
  saveState();
  elements.debtForm.reset();
  elements.debtDueInput.value = todayValue();
  render();

  if (state.debts[0].dueDate <= todayValue()) {
    playReminderSound();
  }
});

elements.debtAmountInput.addEventListener("input", () => {
  const cursorWasAtEnd = elements.debtAmountInput.selectionStart === elements.debtAmountInput.value.length;
  elements.debtAmountInput.value = formatEntryAmount(elements.debtAmountInput.value);

  if (cursorWasAtEnd) {
    elements.debtAmountInput.setSelectionRange(elements.debtAmountInput.value.length, elements.debtAmountInput.value.length);
  }
});

elements.debtTypeInputs.forEach((input) => {
  input.addEventListener("change", updateDebtModeCopy);
});

elements.playReminderButton.addEventListener("click", playReminderSound);

document.addEventListener("pointerdown", maybePlayDueReminder, { once: true });

[elements.searchInput, elements.monthFilter, elements.categoryFilter, elements.sortFilter].forEach((control) => {
  control.addEventListener("input", render);
  control.addEventListener("change", render);
});

elements.navButtons.forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.target));
});

elements.viewButtons.forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.target));
});

elements.exportButton.addEventListener("click", exportCsv);
elements.clearButton.addEventListener("click", () => {
  if (window.confirm("Clear all saved expenses?")) {
    state.expenses = [];
    saveState();
    render();
  }
});

elements.dateInput.value = todayValue();
elements.debtDueInput.value = todayValue();
elements.monthFilter.value = currentMonthValue();
pickerYear = Number(elements.monthFilter.value.slice(0, 4));
render();
window.addEventListener("load", () => {
  hideSplash();
  demoSummaryScroll();
});
