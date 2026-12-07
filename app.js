// ZenBudget Finance Tracker - LocalStorage + Export/Import + Multi-Currency + Time Filter + Budgets + Account Wallets + Custom Dates

const APP_VERSION = '4';
const LOCALSTORAGE_KEY = 'zenbudget_data';

const appState = {
    meta: {
        version: APP_VERSION,
        lastUpdated: null,
        lastAutoSave: null,
        createdAt: null
    },
    transactions: [], // income/expense carry accountId; transfers carry fromAccountId/toAccountId
    filteredTransactions: [],
    accounts: [], // [{ id, name, type, openingBalance }]
    budget: null, // { amount, createdAt, expenses: [{ id, name, amount, date }] }
    settings: {
        currency: 'GHS',
        currencySymbol: 'G'
    }
};

const transactionForm = document.getElementById('transaction-form');
const transactionNameInput = document.getElementById('name');
const transactionAmountInput = document.getElementById('amount');
const transactionCategoryInput = document.getElementById('category');
const transactionsList = document.getElementById('transactions-list');
const totalBalanceElement = document.getElementById('total-balance');
const totalIncomeElement = document.getElementById('total-income');
const totalExpenseElement = document.getElementById('total-expense');
const searchInput = document.getElementById('search-transactions');
const clearAllButton = document.getElementById('clear-all-btn');
const saveDataButton = document.getElementById('save-data-btn');
const loadDataButton = document.getElementById('load-data-btn');
const fileInput = document.getElementById('file-input');
const confirmationModal = document.getElementById('confirmation-modal');
const cancelClearButton = document.getElementById('cancel-clear');
const confirmClearButton = document.getElementById('confirm-clear');
const summaryChartContainer = document.getElementById('summary-chart');
const txOverlay = document.getElementById('tx-overlay');
const txCloseButton = document.getElementById('tx-close');
const txTitleText = document.getElementById('tx-title-text');
const txSubmitText = document.getElementById('tx-submit-text');
const fabToggle = document.getElementById('fab-toggle');
const menuWrapper = document.getElementById('menu-wrapper');
const menuToggle = document.getElementById('menu-toggle');
const menuDropdown = document.getElementById('menu-dropdown');

// Left app menu (currency / budgets / accounts)
const leftMenuWrapper = document.getElementById('left-menu-wrapper');
const leftMenuToggle = document.getElementById('left-menu-toggle');
const leftMenuDropdown = document.getElementById('left-menu-dropdown');
const openCurrencyBtn = document.getElementById('open-currency-btn');
const openBudgetBtn = document.getElementById('open-budget-btn');
const openAccountMenuBtn = document.getElementById('open-account-menu-btn');
const openTransferMenuBtn = document.getElementById('open-transfer-menu-btn');

const currencyModal = document.getElementById('currency-modal');
const currencyModalClose = document.getElementById('currency-modal-close');
const currencyList = document.getElementById('currency-list');

const deleteModal = document.getElementById('delete-modal');
const deleteModalMessage = document.getElementById('delete-modal-message');
const deleteModalTitle = document.getElementById('delete-modal-title');
const versionModal = document.getElementById('version-modal');
const versionModalMessage = document.getElementById('version-modal-message');
const versionModalCancel = document.getElementById('version-modal-cancel');
const versionModalConfirm = document.getElementById('version-modal-confirm');
const deleteModalCancel = document.getElementById('delete-modal-cancel');
const deleteModalConfirm = document.getElementById('delete-modal-confirm');

// Budget window elements
const budgetOverlay = document.getElementById('budget-overlay');
const budgetWindowClose = document.getElementById('budget-window-close');
const budgetEditBtn = document.getElementById('budget-edit-btn');
const budgetWindowBody = document.getElementById('budget-window-body');
const budgetFab = document.getElementById('budget-fab');

const budgetModal = document.getElementById('budget-modal');
const budgetModalClose = document.getElementById('budget-modal-close');
const budgetForm = document.getElementById('budget-form');
const budgetAmountInput = document.getElementById('budget-amount');
const budgetModalTitleText = document.getElementById('budget-modal-title-text');
const budgetSubmitText = document.getElementById('budget-submit-text');

const expenseModal = document.getElementById('expense-modal');
const expenseModalClose = document.getElementById('expense-modal-close');
const expenseForm = document.getElementById('expense-form');
const expenseNameInput = document.getElementById('expense-name');
const expenseAmountInput = document.getElementById('expense-amount');
const expenseModalTitleText = document.getElementById('expense-modal-title-text');
const expenseSubmitText = document.getElementById('expense-submit-text');

// Time filter elements
const filterModal = document.getElementById('filter-modal');
const filterModalClose = document.getElementById('filter-modal-close');
const filterShowAllBtn = document.getElementById('filter-show-all');
const filterApplyBtn = document.getElementById('filter-apply');
const filterTabsEls = document.querySelectorAll('.filter-tab');
const filterPanelEls = document.querySelectorAll('.filter-panel');
const filterIndicator = document.getElementById('filter-indicator');
const filterIndicatorLabel = document.getElementById('filter-indicator-label');
const filterIndicatorClear = document.getElementById('filter-indicator-clear');
const calPrevBtn = document.getElementById('cal-prev');
const calNextBtn = document.getElementById('cal-next');
const calMonthLabel = document.getElementById('cal-month-label');
const calGrid = document.getElementById('cal-grid');
const calSelection = document.getElementById('cal-selection');
const filterYearDesc = document.getElementById('filter-year-desc');
const filterMonthDesc = document.getElementById('filter-month-desc');

// Bottom Nav Filter buttons
const navFilterYear = document.getElementById('nav-filter-year');
const navFilterMonth = document.getElementById('nav-filter-month');
const navFilterCustom = document.getElementById('nav-filter-custom');
const navFilterAll = document.getElementById('nav-filter-all');

// Account wallets
const transactionAccountInput = document.getElementById('account');
const accountGroup = document.getElementById('account-group');
const accountLabelText = document.getElementById('account-label-text');
const accountBalanceHint = document.getElementById('account-balance-hint');
const walletGrid = document.getElementById('wallet-grid');

const accountModal = document.getElementById('account-modal');
const accountModalClose = document.getElementById('account-modal-close');
const accountModalTitleText = document.getElementById('account-modal-title-text');
const accountForm = document.getElementById('account-form');
const accountNameInput = document.getElementById('account-name');
const accountTypeInput = document.getElementById('account-type');
const accountOpeningInput = document.getElementById('account-opening');
const accountSubmitText = document.getElementById('account-submit-text');
const accountDeleteBtn = document.getElementById('account-delete-btn');

const transferModal = document.getElementById('transfer-modal');
const transferModalClose = document.getElementById('transfer-modal-close');
const transferModalTitleText = document.getElementById('transfer-modal-title-text');
const transferForm = document.getElementById('transfer-form');
const transferFromInput = document.getElementById('transfer-from');
const transferToInput = document.getElementById('transfer-to');
const transferAmountInput = document.getElementById('transfer-amount');
const transferNoteInput = document.getElementById('transfer-note');
const transferSubmitText = document.getElementById('transfer-submit-text');
const transferSwapBtn = document.getElementById('transfer-swap');

let editingTransactionId = null;
let editingAccountId = null;
let editingTransferId = null;
let txDatePicker = null;
let transferDatePicker = null;
let overlayPressStarted = false;
const emptyListText = document.getElementById('empty-list-text');
const emptySummaryText = document.getElementById('empty-summary-text');

let pendingDeleteAction = null;
let pendingImportData = null;
let pendingDeleteSwipeItem = null;

let autoSaveTimer = null;
const AUTO_SAVE_DELAY = 1000;

// Time filter state (in-memory only – not persisted)
let activeTimeFilter = {
    type: 'all',
    label: 'All Time',
    startDate: null,
    endDate: null
};

let calendarState = {
    viewYear: 2025,
    viewMonth: 11, // December (0-indexed)
    startDate: null,
    endDate: null
};

// =============== CURRENCY FUNCTIONS ===============
function getCurrencySymbol(currencyCode) {
    const symbols = {
        'GHS': 'G',
        'USD': '$',
        'CAD': 'C$',
        'AUD': 'A$',
        'NGN': 'N'
    };
    return symbols[currencyCode] || currencyCode;
}

function getCurrencyInfo(currencyCode) {
    const currencies = {
        'GHS': { symbol: 'G', name: 'Ghanaian Cedi', locale: 'en-GH', code: 'GHS' },
        'USD': { symbol: '$', name: 'US Dollar', locale: 'en-US', code: 'USD' },
        'CAD': { symbol: 'C$', name: 'Canadian Dollar', locale: 'en-CA', code: 'CAD' },
        'AUD': { symbol: 'A$', name: 'Australian Dollar', locale: 'en-AU', code: 'AUD' },
        'NGN': { symbol: 'N', name: 'Nigerian Naira', locale: 'en-NG', code: 'NGN' }
    };
    return currencies[currencyCode] || currencies['GHS'];
}

function updateCurrencySymbol() {
    document.querySelectorAll('.currency-symbol').forEach(el => {
        el.textContent = appState.settings.currencySymbol;
    });
}

function changeCurrency(newCurrency) {
    appState.settings.currency = newCurrency;
    appState.settings.currencySymbol = getCurrencySymbol(newCurrency);
    updateCurrencySymbol();
    markStateChanged();
    hydrateUI();
    renderCurrencyList();
    
    const currencyInfo = getCurrencyInfo(newCurrency);
    showNotification(`Currency changed to ${currencyInfo.name} (${newCurrency})`, 'success');
}

function formatCurrency(amount) {
    const currencyInfo = getCurrencyInfo(appState.settings.currency);
    return new Intl.NumberFormat(currencyInfo.locale, {
        style: 'currency',
        currency: currencyInfo.code,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
}

function renderCurrencyList() {
    if (!currencyList) return;
    
    const currencies = [
        { code: 'GHS', name: 'Ghanaian Cedi', symbol: 'G' },
        { code: 'USD', name: 'US Dollar', symbol: '$' },
        { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
        { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
        { code: 'NGN', name: 'Nigerian Naira', symbol: 'N' }
    ];
    
    currencyList.innerHTML = '';
    
    currencies.forEach(c => {
        const isSelected = c.code === appState.settings.currency;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `currency-option ${isSelected ? 'selected' : ''}`;
        btn.innerHTML = `
            <div class="curr-symbol">${c.symbol}</div>
            <div class="curr-info">
                <span class="curr-code">${c.code}</span>
                <span class="curr-name">${c.name}</span>
            </div>
            <i class="fas fa-check-circle check-icon"></i>
        `;
        btn.addEventListener('click', () => {
            changeCurrency(c.code);
            currencyModal.classList.remove('active');
        });
        currencyList.appendChild(btn);
    });
}

// =============== LOCALSTORAGE FUNCTIONS ===============
function saveToLocalStorage() {
    try {
        appState.meta.lastUpdated = new Date().toISOString();
        appState.meta.lastAutoSave = new Date().toISOString();
        localStorage.setItem(LOCALSTORAGE_KEY, JSON.stringify(appState));
        return true;
    } catch (error) {
        console.error('LocalStorage save error:', error);
        if (error.name === 'QuotaExceededError') {
            showNotification('LocalStorage is full. Please export your data to free up space.', 'warning');
        } else if (error.name === 'SecurityError') {
            showNotification('LocalStorage access denied. Using manual save/load only.', 'warning');
        }
        return false;
    }
}

function loadFromLocalStorage() {
    try {
        const savedData = localStorage.getItem(LOCALSTORAGE_KEY);
        if (!savedData) return false;
        
        const parsedData = JSON.parse(savedData);
        if (!validateAppState(parsedData)) {
            localStorage.removeItem(LOCALSTORAGE_KEY);
            return false;
        }
        
        Object.assign(appState, parsedData);
        if (!appState.meta || typeof appState.meta !== 'object') appState.meta = {};
        appState.meta.version = APP_VERSION;
        
        if (!appState.filteredTransactions || !Array.isArray(appState.filteredTransactions)) {
            appState.filteredTransactions = [...appState.transactions];
        }
        if (!appState.transactions || !Array.isArray(appState.transactions)) {
            appState.transactions = [];
            appState.filteredTransactions = [];
        }
        if (!appState.settings) {
            appState.settings = { currency: 'GHS', currencySymbol: 'G' };
        }
        if (appState.budget === undefined) {
            appState.budget = null;
        }
        
        normalizeState();
        appState.transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
        appState.filteredTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));
        return true;
    } catch (error) {
        console.error('LocalStorage load error:', error);
        try { localStorage.removeItem(LOCALSTORAGE_KEY); } catch (e) {}
        return false;
    }
}

function validateAppState(data) {
    if (!data || typeof data !== 'object') return false;
    if (!Array.isArray(data.transactions)) return false;
    if (!data.settings) data.settings = { currency: 'GHS', currencySymbol: 'G' };
    
    for (let i = 0; i < data.transactions.length; i++) {
        const t = data.transactions[i];
        if (!t || typeof t !== 'object') return false;
        if (!t.id || typeof t.id !== 'number') return false;
        if (!t.name || typeof t.name !== 'string') return false;
        if (typeof t.amount !== 'number' || isNaN(t.amount)) return false;
        if (!t.category || typeof t.category !== 'string') return false;
        if (!t.date || typeof t.date !== 'string') return false;
        if (!t.type || (t.type !== 'income' && t.type !== 'expense' && t.type !== 'transfer')) return false;
        if (t.type === 'transfer' && (typeof t.fromAccountId !== 'string' || typeof t.toAccountId !== 'string')) return false;
    }

    if (data.accounts !== undefined) {
        if (!Array.isArray(data.accounts)) return false;
        for (let k = 0; k < data.accounts.length; k++) {
            const a = data.accounts[k];
            if (!a || typeof a !== 'object') return false;
            if (!a.id || typeof a.id !== 'string') return false;
            if (!a.name || typeof a.name !== 'string') return false;
        }
    }

    if (data.budget !== undefined && data.budget !== null) {
        if (typeof data.budget !== 'object') return false;
        if (typeof data.budget.amount !== 'number' || isNaN(data.budget.amount)) return false;
        if (!Array.isArray(data.budget.expenses)) return false;
        for (let j = 0; j < data.budget.expenses.length; j++) {
            const ex = data.budget.expenses[j];
            if (!ex || typeof ex !== 'object') return false;
            if (typeof ex.id !== 'number') return false;
            if (typeof ex.name !== 'string') return false;
            if (typeof ex.amount !== 'number' || isNaN(ex.amount)) return false;
            if (typeof ex.date !== 'string') return false;
        }
    }
    return true;
}

function clearLocalStorage() {
    try {
        localStorage.removeItem(LOCALSTORAGE_KEY);
        return true;
    } catch (error) {
        return false;
    }
}

// =============== APP INITIALIZATION ===============
function init() {
    const loadedFromStorage = loadFromLocalStorage();
    if (!loadedFromStorage) {
        resetAppState();
    }
    
    appState.filteredTransactions = [...appState.transactions];
    populateAccountTypeSelect();
    txDatePicker = createDatePicker(document.getElementById('tx-date-picker'));
    transferDatePicker = createDatePicker(document.getElementById('transfer-date-picker'));
    setupEventListeners();
    updateCurrencySymbol();
    renderCurrencyList();
    hydrateUI();
    
    if (loadedFromStorage && appState.transactions.length > 0) {
        showNotification(`Welcome back! Loaded ${appState.transactions.length} transactions`, 'success');
    }
}

function resetAppState() {
    appState.meta = {
        version: APP_VERSION,
        lastUpdated: new Date().toISOString(),
        lastAutoSave: null,
        createdAt: new Date().toISOString()
    };
    appState.transactions = [];
    appState.filteredTransactions = [];
    appState.accounts = defaultAccounts();
    appState.budget = null;
    appState.settings = { currency: 'GHS', currencySymbol: 'G' };
}

// =============== AUTO-SAVE MANAGEMENT ===============
function scheduleAutoSave() {
    if (autoSaveTimer) clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(() => { saveToLocalStorage(); }, AUTO_SAVE_DELAY);
}

function markStateChanged() {
    appState.meta.lastUpdated = new Date().toISOString();
    scheduleAutoSave();
}

// =============== EVENT LISTENERS ===============
function setupEventListeners() {
    setupTapFeedback();
    transactionForm.addEventListener('submit', saveTransaction);
    fabToggle.addEventListener('click', () => openTransactionWindow());
    txCloseButton.addEventListener('click', closeTransactionWindow);
    
    txOverlay.addEventListener('mousedown', (e) => {
        overlayPressStarted = (e.target === txOverlay);
    });
    txOverlay.addEventListener('click', (e) => {
        if (e.target === txOverlay && overlayPressStarted) closeTransactionWindow();
        overlayPressStarted = false;
    });
    
    menuToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        if (menuDropdown.classList.contains('active')) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    leftMenuToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        if (leftMenuDropdown.classList.contains('active')) {
            closeLeftMenu();
        } else {
            openLeftMenu();
        }
    });

    openCurrencyBtn.addEventListener('click', () => {
        closeLeftMenu();
        currencyModal.classList.add('active');
    });

    openBudgetBtn.addEventListener('click', () => {
        closeLeftMenu();
        openBudgetWindow();
    });

    openAccountMenuBtn.addEventListener('click', () => {
        closeLeftMenu();
        openAccountModal();
    });

    openTransferMenuBtn.addEventListener('click', () => {
        closeLeftMenu();
        openTransferModal();
    });
    
    document.addEventListener('click', (e) => {
        if (!menuWrapper.contains(e.target)) closeMenu();
        if (!leftMenuWrapper.contains(e.target)) closeLeftMenu();
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        const anyModalOpen = document.querySelector('.modal-overlay.active') !== null;
        closeMenu();
        closeLeftMenu();
        closeTransactionWindow();
        closeDeleteModal();
        closeModal();
        cancelVersionImport();
        closeBudgetModal();
        closeExpenseModal();
        closeAccountModal();
        closeTransferModal();
        currencyModal.classList.remove('active');
        filterModal.classList.remove('active');
        if (!anyModalOpen && !txOverlay.classList.contains('active')) {
            closeBudgetWindow();
        }
    });
    
    document.addEventListener('pointerdown', (e) => {
        if (openSwipeItem && !openSwipeItem.contains(e.target)) closeSwipeItem(openSwipeItem);
    });
    
    searchInput.addEventListener('input', filterTransactions);
    
    clearAllButton.addEventListener('click', () => {
        closeMenu();
        confirmationModal.classList.add('active');
    });
    saveDataButton.addEventListener('click', () => {
        closeMenu();
        exportData();
    });
    loadDataButton.addEventListener('click', () => {
        closeMenu();
        fileInput.click();
    });
    fileInput.addEventListener('change', importData);
    
    cancelClearButton.addEventListener('click', closeModal);
    confirmClearButton.addEventListener('click', clearAllTransactions);
    confirmationModal.addEventListener('click', (e) => {
        if (e.target === confirmationModal) closeModal();
    });
    
    deleteModalCancel.addEventListener('click', closeDeleteModal);
    deleteModalConfirm.addEventListener('click', confirmDeleteTransaction);
    deleteModal.addEventListener('click', (e) => {
        if (e.target === deleteModal) closeDeleteModal();
    });

    versionModalCancel.addEventListener('click', cancelVersionImport);
    versionModalConfirm.addEventListener('click', confirmVersionImport);
    versionModal.addEventListener('click', (e) => {
        if (e.target === versionModal) cancelVersionImport();
    });
    
    currencyModalClose.addEventListener('click', () => {
        currencyModal.classList.remove('active');
    });
    currencyModal.addEventListener('click', (e) => {
        if (e.target === currencyModal) currencyModal.classList.remove('active');
    });

    // Budget window events
    budgetWindowClose.addEventListener('click', closeBudgetWindow);
    budgetEditBtn.addEventListener('click', openBudgetModal);
    budgetFab.addEventListener('click', handleBudgetFabClick);

    budgetForm.addEventListener('submit', saveBudget);
    budgetModalClose.addEventListener('click', closeBudgetModal);
    budgetModal.addEventListener('click', (e) => {
        if (e.target === budgetModal) closeBudgetModal();
    });

    expenseForm.addEventListener('submit', saveExpense);
    expenseModalClose.addEventListener('click', closeExpenseModal);
    expenseModal.addEventListener('click', (e) => {
        if (e.target === expenseModal) closeExpenseModal();
    });

    // Bottom Nav Filter events
    navFilterYear.addEventListener('click', () => applyPresetFilter('year'));
    navFilterMonth.addEventListener('click', () => applyPresetFilter('month'));
    navFilterAll.addEventListener('click', () => {
        resetTimeFilter();
        showNotification('Showing all transactions', 'info');
    });
    navFilterCustom.addEventListener('click', () => {
        openFilterModal('custom');
    });

    // Time filter modal events
    filterModalClose.addEventListener('click', () => filterModal.classList.remove('active'));
    filterModal.addEventListener('click', (e) => {
        if (e.target === filterModal) filterModal.classList.remove('active');
    });
    filterShowAllBtn.addEventListener('click', () => {
        resetTimeFilter();
        filterModal.classList.remove('active');
        showNotification('Showing all transactions', 'info');
    });
    filterApplyBtn.addEventListener('click', applyTimeFilter);
    filterTabsEls.forEach(tab => {
        tab.addEventListener('click', () => switchFilterTab(tab.dataset.tab));
    });
    calPrevBtn.addEventListener('click', () => navigateCalendar(-1));
    calNextBtn.addEventListener('click', () => navigateCalendar(1));
    filterIndicatorClear.addEventListener('click', () => {
        resetTimeFilter();
        showNotification('Filter cleared', 'info');
    });
    
    // Account wallets + transfers
    transactionAmountInput.addEventListener('input', updateAccountGroup);
    transactionAccountInput.addEventListener('change', updateAccountHint);

    accountForm.addEventListener('submit', saveAccount);
    accountModalClose.addEventListener('click', closeAccountModal);
    accountModal.addEventListener('click', (e) => {
        if (e.target === accountModal) closeAccountModal();
    });
    accountDeleteBtn.addEventListener('click', requestDeleteAccount);

    transferForm.addEventListener('submit', saveTransfer);
    transferModalClose.addEventListener('click', closeTransferModal);
    transferModal.addEventListener('click', (e) => {
        if (e.target === transferModal) closeTransferModal();
    });
    transferSwapBtn.addEventListener('click', () => {
        const from = transferFromInput.value;
        transferFromInput.value = transferToInput.value;
        transferToInput.value = from;
    });

    window.addEventListener('beforeunload', () => {
        saveToLocalStorage();
    });
}

// =============== MENUS ===============
function openMenu() {
    closeLeftMenu();
    menuDropdown.classList.add('active');
    menuToggle.classList.add('active');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.querySelector('i').className = 'fas fa-xmark';
}

function closeMenu() {
    menuDropdown.classList.remove('active');
    menuToggle.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.querySelector('i').className = 'fas fa-database';
}

function openLeftMenu() {
    closeMenu();
    leftMenuDropdown.classList.add('active');
    leftMenuToggle.setAttribute('aria-expanded', 'true');
    leftMenuToggle.querySelector('i').className = 'fas fa-xmark';
}

function closeLeftMenu() {
    leftMenuDropdown.classList.remove('active');
    leftMenuToggle.setAttribute('aria-expanded', 'false');
    leftMenuToggle.querySelector('i').className = 'fas fa-bars';
}

// =============== TRANSACTION WINDOW (ADD / EDIT) ===============
function openTransactionWindow(transaction = null) {
    closeMenu();
    transactionForm.reset();
    transactionCategoryInput.querySelectorAll('option[data-temp]').forEach(opt => opt.remove());
    populateAccountSelect(transactionAccountInput, transaction ? transaction.accountId : appState.settings.lastAccountId);
    
    if (transaction) {
        editingTransactionId = transaction.id;
        const hasOption = Array.from(transactionCategoryInput.options).some(opt => opt.value === transaction.category);
        if (!hasOption) {
            const tempOption = new Option(transaction.category, transaction.category);
            tempOption.dataset.temp = 'true';
            transactionCategoryInput.add(tempOption);
        }
        transactionNameInput.value = transaction.name;
        transactionAmountInput.value = transaction.amount;
        transactionCategoryInput.value = transaction.category;
        txDatePicker.setKey(dateToKey(new Date(transaction.date)));
    } else {
        editingTransactionId = null;
        txDatePicker.setKey(dateToKey(new Date()));
    }
    updateAccountGroup();
    
    txTitleText.textContent = transaction ? 'Edit Transaction' : 'Add Transaction';
    txSubmitText.textContent = transaction ? 'Save Changes' : 'Add Transaction';
    
    txOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    if (!transaction) {
        setTimeout(() => transactionNameInput.focus(), 100);
    }
}

function closeTransactionWindow() {
    if (!txOverlay.classList.contains('active')) return;
    txOverlay.classList.remove('active');
    document.body.style.overflow = '';
    editingTransactionId = null;
}

// =============== TRANSACTION MANAGEMENT ===============
function saveTransaction(e) {
    e.preventDefault();
    const name = transactionNameInput.value.trim();
    const amount = parseFloat(transactionAmountInput.value);
    const category = transactionCategoryInput.value;
    const accountId = transactionAccountInput.value;
    const dateKey = txDatePicker.getKey();
    
    if (!name || isNaN(amount) || !category) {
        showNotification('Please fill in all fields correctly.', 'error');
        return;
    }
    if (!getAccountById(accountId)) {
        showNotification('Please choose an account.', 'error');
        return;
    }
    
    const today = dateToKey(new Date());
    appState.settings.lastAccountId = accountId;
    
    if (editingTransactionId !== null) {
        const index = appState.transactions.findIndex(t => t.id === editingTransactionId);
        if (index === -1) {
            closeTransactionWindow();
            showNotification('Could not find that transaction.', 'error');
            return;
        }
        
        const existing = appState.transactions[index];
        const dateChanged = dateToKey(new Date(existing.date)) !== dateKey;
        appState.transactions[index] = {
            ...existing,
            name,
            amount,
            category,
            accountId,
            type: amount >= 0 ? 'income' : 'expense',
            date: dateChanged ? buildDateIso(dateKey) : existing.date,
            customDate: dateChanged ? dateKey !== today : !!existing.customDate
        };
        
        sortTransactions();
        markStateChanged();
        hydrateUI();
        closeTransactionWindow();
        showNotification('Transaction updated successfully!', 'success');
        return;
    }
    
    const transaction = {
        id: Date.now() + Math.random(),
        name,
        amount,
        category,
        accountId,
        date: buildDateIso(dateKey),
        customDate: dateKey !== today,
        type: amount >= 0 ? 'income' : 'expense'
    };
    
    appState.transactions.unshift(transaction);
    sortTransactions();
    markStateChanged();
    hydrateUI();
    closeTransactionWindow();
    if (dateKey > today) showNotification('Scheduled! It will count toward balances on ' + formatKeyDate(dateKey) + '.', 'success');
    else showNotification('Transaction added successfully!', 'success');
}

function deleteTransaction(id) {
    appState.transactions = appState.transactions.filter(t => t.id !== id);
    appState.filteredTransactions = appState.filteredTransactions.filter(t => t.id !== id);
    markStateChanged();
    hydrateUI();
    showNotification('Transaction deleted successfully!', 'success');
}

function filterTransactions() {
    const base = getBaseTransactions();
    const searchTerm = searchInput.value.toLowerCase().trim();
    if (!searchTerm) {
        appState.filteredTransactions = [...base];
    } else {
        appState.filteredTransactions = base.filter(transaction => 
            transaction.name.toLowerCase().includes(searchTerm) ||
            transaction.category.toLowerCase().includes(searchTerm) ||
            transaction.type.toLowerCase().includes(searchTerm) ||
            getTransactionAccountNames(transaction).toLowerCase().includes(searchTerm)
        );
    }
    renderTransactions();
}

// =============== DELETE CONFIRMATION MODAL ===============
function askDeleteConfirmation(message, action, swipeItem = null, title = 'Delete Transaction') {
    pendingDeleteAction = action;
    pendingDeleteSwipeItem = swipeItem;
    deleteModalTitle.textContent = title;
    deleteModalMessage.textContent = message;
    deleteModal.classList.add('active');
}

function closeDeleteModal() {
    if (!deleteModal.classList.contains('active')) return;
    deleteModal.classList.remove('active');
    pendingDeleteAction = null;
    if (pendingDeleteSwipeItem) {
        closeSwipeItem(pendingDeleteSwipeItem);
        pendingDeleteSwipeItem = null;
    }
}

function confirmDeleteTransaction() {
    const action = pendingDeleteAction;
    pendingDeleteAction = null;
    pendingDeleteSwipeItem = null;
    deleteModal.classList.remove('active');
    if (typeof action === 'function') action();
}

// =============== SWIPE-TO-DELETE ===============
const SWIPE_REVEAL_WIDTH = 88;
const SWIPE_DELETE_THRESHOLD = 56;
let openSwipeItem = null;

function setSwipeOffset(itemEl, offset, animate) {
    const content = itemEl.querySelector('.transaction-content');
    if (!content) return;
    content.style.transition = animate ? '' : 'none';
    content.style.transform = `translateX(${offset}px)`;
}

function closeSwipeItem(itemEl) {
    if (!itemEl) return;
    setSwipeOffset(itemEl, 0, true);
    itemEl.classList.remove('swiped');
    if (openSwipeItem === itemEl) openSwipeItem = null;
}

function closeOpenSwipe(exceptEl) {
    if (openSwipeItem && openSwipeItem !== exceptEl) closeSwipeItem(openSwipeItem);
}

function makeSwipeable(itemEl, onDeleteRequest) {
    const content = itemEl.querySelector('.transaction-content');
    if (!content) return;

    let pointerId = null;
    let startX = 0, startY = 0;
    let startOffset = 0, liveOffset = 0;
    let dragging = false, decided = false;

    content.addEventListener('pointerdown', (e) => {
        if (pointerId !== null) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        if (e.target.closest('button')) return;

        pointerId = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;
        startOffset = itemEl.classList.contains('swiped') ? -SWIPE_REVEAL_WIDTH : 0;
        liveOffset = startOffset;
        dragging = false;
        decided = false;
        closeOpenSwipe(itemEl);
    });

    content.addEventListener('pointermove', (e) => {
        if (e.pointerId !== pointerId) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        if (!decided) {
            if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
            decided = true;
            if (Math.abs(dy) >= Math.abs(dx)) {
                pointerId = null;
                return;
            }
            dragging = true;
            try { content.setPointerCapture(e.pointerId); } catch (err) {}
        }

        if (!dragging) return;
        let offset = startOffset + dx;
        if (offset > 0) offset *= 0.2;
        else if (offset < -SWIPE_REVEAL_WIDTH) offset = -SWIPE_REVEAL_WIDTH + (offset + SWIPE_REVEAL_WIDTH) * 0.25;

        liveOffset = offset;
        setSwipeOffset(itemEl, offset, false);
    });

    content.addEventListener('pointerup', (e) => {
        if (e.pointerId !== pointerId) return;
        pointerId = null;

        if (!dragging) {
            if (itemEl.classList.contains('swiped')) closeSwipeItem(itemEl);
            return;
        }
        dragging = false;

        if (liveOffset <= -SWIPE_DELETE_THRESHOLD) {
            itemEl.classList.add('swiped');
            openSwipeItem = itemEl;
            setSwipeOffset(itemEl, -SWIPE_REVEAL_WIDTH, true);
            onDeleteRequest(itemEl);
        } else {
            closeSwipeItem(itemEl);
        }
    });

    content.addEventListener('pointercancel', (e) => {
        if (e.pointerId !== pointerId) return;
        pointerId = null;
        dragging = false;
        closeSwipeItem(itemEl);
    });
}

// =============== BUDGET FEATURE ===============
function openBudgetWindow() {
    closeMenu();
    closeLeftMenu();
    budgetOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    budgetOverlay.scrollTop = 0;
    renderBudgetWindow();
}

function closeBudgetWindow() {
    if (!budgetOverlay.classList.contains('active')) return;
    if (openSwipeItem) closeSwipeItem(openSwipeItem);
    budgetOverlay.classList.remove('active');
    document.body.style.overflow = '';
}

function handleBudgetFabClick() {
    if (!appState.budget) {
        openBudgetModal();
    } else {
        openExpenseModal();
    }
}

function renderBudgetWindow() {
    if (!budgetOverlay) return;
    openSwipeItem = null;

    const budget = appState.budget;

    if (!budget) {
        budgetEditBtn.hidden = true;
        budgetWindowBody.innerHTML = `
            <div class="budget-empty-state">
                <i class="fas fa-wallet"></i>
                <h3>No budget yet</h3>
                <p>Tap the <strong>+</strong> button below to create your first budget.</p>
            </div>
        `;
        return;
    }

    budgetEditBtn.hidden = false;

    const spent = budget.expenses.reduce((sum, ex) => sum + Math.abs(ex.amount), 0);
    const remaining = budget.amount - spent;
    const pct = budget.amount > 0 ? (spent / budget.amount) * 100 : 0;
    const barColor = pct >= 100 ? 'var(--danger-color)'
        : pct >= 75 ? 'var(--warning-color)'
        : 'var(--secondary-color)';
    const remainingClass = remaining < 0 ? 'negative' : 'positive';

    budgetWindowBody.innerHTML = `
        <div class="card budget-summary-card">
            <div class="card-header">
                <h2><i class="fas fa-wallet"></i> Budget Overview</h2>
            </div>
            <span class="budget-remaining-label">Remaining</span>
            <div class="budget-remaining-amount ${remainingClass}">${formatCurrency(remaining)}</div>
            <div class="balance-stats budget-stats">
                <div class="stat">
                    <span class="stat-label">Budgeted</span>
                    <span class="stat-value">${formatCurrency(budget.amount)}</span>
                </div>
                <div class="stat">
                    <span class="stat-label">Spent</span>
                    <span class="stat-value expense">${formatCurrency(spent)}</span>
                </div>
            </div>
            <div class="budget-progress-row">
                <div class="budget-progress">
                    <div class="budget-progress-fill" style="width:${Math.min(pct, 100).toFixed(1)}%; background:${barColor};"></div>
                </div>
                <span class="budget-used-pill">${pct.toFixed(1)}%</span>
            </div>
            <div class="budget-progress-meta">
                <span>${formatCurrency(spent)} spent</span>
                <span>${formatCurrency(budget.amount)} budget</span>
            </div>
        </div>
        <div class="card budget-expenses-card">
            <div class="card-header">
                <h2><i class="fas fa-receipt"></i> Expenses</h2>
                <span class="budget-expense-count">${budget.expenses.length} item${budget.expenses.length === 1 ? '' : 's'}</span>
            </div>
            <div class="transactions-list budget-expenses-list" id="budget-expenses-list"></div>
        </div>
    `;

    const listEl = document.getElementById('budget-expenses-list');
    if (!listEl) return;

    if (budget.expenses.length === 0) {
        listEl.innerHTML = `<p class="empty-list">No expenses yet. Tap the + button below to add one.</p>`;
        return;
    }

    const sorted = [...budget.expenses].sort((a, b) => new Date(b.date) - new Date(a.date));
    sorted.forEach(expense => {
        const el = createExpenseElement(expense);

        const actions = document.createElement('div');
        actions.className = 'transaction-actions';

        const editBtnEl = document.createElement('button');
        editBtnEl.type = 'button';
        editBtnEl.className = 'edit-transaction btn-icon';
        editBtnEl.title = 'Edit expense';
        editBtnEl.setAttribute('aria-label', 'Edit expense');
        editBtnEl.innerHTML = '<i class="fas fa-pen"></i>';
        editBtnEl.addEventListener('click', () => openExpenseModal(expense));

        actions.appendChild(editBtnEl);
        el.querySelector('.transaction-content').appendChild(actions);

        makeSwipeable(el, (item) => {
            askDeleteConfirmation(
                `Are you sure you want to delete "${expense.name}"? This action cannot be undone.`,
                () => deleteExpense(expense.id),
                item,
                'Delete Expense'
            );
        });

        listEl.appendChild(el);
    });
}

function createExpenseElement(expense) {
    const el = document.createElement('div');
    el.className = 'transaction-item expense';
    el.dataset.id = expense.id;

    const date = new Date(expense.date);
    const formattedDate = date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    const formattedAmount = formatCurrency(Math.abs(expense.amount));

    el.innerHTML = `
        <div class="swipe-delete-action" aria-hidden="true">
            <i class="fas fa-trash"></i>
            <span>Delete</span>
        </div>
        <div class="transaction-content">
            <div class="transaction-info">
                <div class="transaction-name">${escapeHtml(expense.name)}</div>
                <div class="transaction-category">
                    <i class="fas fa-receipt"></i> Expense
                </div>
                <div class="transaction-date">${formattedDate}</div>
            </div>
            <div class="transaction-amount expense">
                -${formattedAmount}
            </div>
        </div>
    `;

    return el;
}

function deleteExpense(id) {
    if (!appState.budget) return;
    appState.budget.expenses = appState.budget.expenses.filter(x => x.id !== id);
    markStateChanged();
    renderBudgetWindow();
    showNotification('Expense deleted successfully!', 'success');
}

// ---------- Budget amount modal ----------
function openBudgetModal() {
    const isEdit = !!appState.budget;
    budgetModalTitleText.textContent = isEdit ? 'Edit Budget' : 'Create Budget';
    budgetSubmitText.textContent = isEdit ? 'Save Budget' : 'Create Budget';
    budgetAmountInput.value = isEdit ? appState.budget.amount : '';
    budgetModal.classList.add('active');
    setTimeout(() => budgetAmountInput.focus(), 100);
}

function closeBudgetModal() {
    budgetModal.classList.remove('active');
}

function saveBudget(e) {
    e.preventDefault();
    const amount = parseFloat(budgetAmountInput.value);

    if (isNaN(amount) || amount <= 0) {
        showNotification('Please enter a budget amount greater than zero.', 'error');
        return;
    }

    if (appState.budget) {
        appState.budget.amount = amount;
        showNotification('Budget updated successfully!', 'success');
    } else {
        appState.budget = {
            amount,
            createdAt: new Date().toISOString(),
            expenses: []
        };
        showNotification('Budget created! Start adding your expenses.', 'success');
    }

    markStateChanged();
    closeBudgetModal();
    renderBudgetWindow();
}

// ---------- Expense modal ----------
let editingExpenseId = null;

function openExpenseModal(expense = null) {
    expenseForm.reset();

    if (expense) {
        editingExpenseId = expense.id;
        expenseNameInput.value = expense.name;
        expenseAmountInput.value = expense.amount;
        expenseModalTitleText.textContent = 'Edit Expense';
        expenseSubmitText.textContent = 'Save Changes';
    } else {
        editingExpenseId = null;
        expenseModalTitleText.textContent = 'Add Expense';
        expenseSubmitText.textContent = 'Add Expense';
    }

    expenseModal.classList.add('active');
    setTimeout(() => expenseNameInput.focus(), 100);
}

function closeExpenseModal() {
    expenseModal.classList.remove('active');
    editingExpenseId = null;
}

function saveExpense(e) {
    e.preventDefault();
    const name = expenseNameInput.value.trim();
    const amount = parseFloat(expenseAmountInput.value);

    if (!name || isNaN(amount) || amount <= 0) {
        showNotification('Please enter a valid name and a positive amount.', 'error');
        return;
    }
    if (!appState.budget) return;

    const wasEditing = editingExpenseId !== null;

    if (wasEditing) {
        const expense = appState.budget.expenses.find(x => x.id === editingExpenseId);
        if (expense) {
            expense.name = name;
            expense.amount = amount;
        }
    } else {
        appState.budget.expenses.push({
            id: Date.now() + Math.random(),
            name,
            amount,
            date: new Date().toISOString()
        });
    }

    markStateChanged();
    closeExpenseModal();
    renderBudgetWindow();

    const spent = appState.budget.expenses.reduce((sum, x) => sum + Math.abs(x.amount), 0);
    if (spent > appState.budget.amount) {
        showNotification(`${wasEditing ? 'Expense updated' : 'Expense added'} — you are now over budget!`, 'warning');
    } else {
        showNotification(wasEditing ? 'Expense updated successfully!' : 'Expense added successfully!', 'success');
    }
}

// =============== TIME FILTER ===============
function dateToKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function formatKeyDate(key) {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric'
    });
}

function getBaseTransactions() {
    if (!activeTimeFilter || activeTimeFilter.type === 'all' || !activeTimeFilter.startDate || !activeTimeFilter.endDate) {
        return appState.transactions;
    }
    const start = new Date(activeTimeFilter.startDate);
    // Year / month presets always run "to today", so entries added after the filter was applied still show up
    const end = activeTimeFilter.type === 'custom' ? new Date(activeTimeFilter.endDate) : endOfToday();
    return appState.transactions.filter(t => {
        const d = new Date(t.date);
        return d >= start && d <= end;
    });
}

function updateFilterStatus() {
    if (!filterIndicator) return;
    if (activeTimeFilter.type === 'all') {
        filterIndicator.hidden = true;
    } else {
        filterIndicator.hidden = false;
        filterIndicatorLabel.textContent = activeTimeFilter.label;
    }
}

function applyPresetFilter(type) {
    const now = new Date();
    let filter;
    if (type === 'year') {
        filter = {
            type: 'year',
            label: `This Year (${now.getFullYear()})`,
            startDate: new Date(now.getFullYear(), 0, 1).toISOString(),
            endDate: now.toISOString()
        };
    } else if (type === 'month') {
        filter = {
            type: 'month',
            label: now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
            startDate: new Date(now.getFullYear(), now.getMonth(), 1).toISOString(),
            endDate: now.toISOString()
        };
    }
    activeTimeFilter = filter;
    hydrateUI();
    showNotification(`Filter applied: ${filter.label}`, 'success');
}

function updateBottomNavActiveState() {
    navFilterYear.classList.remove('active');
    navFilterMonth.classList.remove('active');
    navFilterCustom.classList.remove('active');
    navFilterAll.classList.remove('active');

    if (activeTimeFilter.type === 'year') navFilterYear.classList.add('active');
    else if (activeTimeFilter.type === 'month') navFilterMonth.classList.add('active');
    else if (activeTimeFilter.type === 'custom') navFilterCustom.classList.add('active');
    else navFilterAll.classList.add('active');
}

function openFilterModal(defaultTab = 'year') {
    const now = new Date();
    if (filterYearDesc) {
        filterYearDesc.innerHTML = `Shows transactions from <strong>January 1, ${now.getFullYear()}</strong> to today.`;
    }
    if (filterMonthDesc) {
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        filterMonthDesc.innerHTML = `Shows transactions from <strong>${monthStart.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</strong> to today.`;
    }

    let tab = defaultTab;
    if (activeTimeFilter.type === 'custom' && defaultTab === 'year') tab = 'custom';
    
    if (activeTimeFilter.type === 'custom' || tab === 'custom') {
        if(activeTimeFilter.startDate && activeTimeFilter.endDate) {
            const start = new Date(activeTimeFilter.startDate);
            const end = new Date(activeTimeFilter.endDate);
            calendarState.startDate = dateToKey(start);
            calendarState.endDate = dateToKey(end);
            calendarState.viewYear = start.getFullYear();
            calendarState.viewMonth = start.getMonth();
        }
    }

    switchFilterTab(tab);
    filterModal.classList.add('active');
}

function switchFilterTab(tab) {
    filterTabsEls.forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
    filterPanelEls.forEach(p => p.classList.toggle('active', p.dataset.panel === tab));
    if (tab === 'custom') renderCalendar();
}

function navigateCalendar(delta) {
    let m = calendarState.viewMonth + delta;
    let y = calendarState.viewYear;
    if (m < 0) { m = 11; y--; }
    else if (m > 11) { m = 0; y++; }
    calendarState.viewMonth = m;
    calendarState.viewYear = y;
    renderCalendar();
}

function handleCalendarDayClick(key) {
    const s = calendarState;
    if (!s.startDate) {
        s.startDate = key;
        s.endDate = null;
    } else if (!s.endDate) {
        if (key < s.startDate) {
            s.endDate = s.startDate;
            s.startDate = key;
        } else {
            s.endDate = key;
        }
    } else {
        s.startDate = key;
        s.endDate = null;
    }
    renderCalendar();
}

function renderCalendar() {
    if (!calGrid) return;
    const { viewYear, viewMonth, startDate, endDate } = calendarState;
    const firstDay = new Date(viewYear, viewMonth, 1);
    const lastDay = new Date(viewYear, viewMonth + 1, 0);
    const startWeekday = firstDay.getDay();
    const daysInMonth = lastDay.getDate();
    const todayKey = dateToKey(new Date());

    let html = '';
    for (let i = 0; i < startWeekday; i++) {
        html += '<div class="cal-day empty"></div>';
    }
    for (let d = 1; d <= daysInMonth; d++) {
        const key = dateToKey(new Date(viewYear, viewMonth, d));
        const isStart = startDate === key;
        const isEnd = endDate === key;
        const inRange = startDate && endDate && key > startDate && key < endDate;
        const isToday = key === todayKey;

        let cls = 'cal-day';
        if (isStart) cls += ' range-start';
        if (isEnd) cls += ' range-end';
        if (inRange) cls += ' in-range';
        if (isToday) cls += ' today';

        html += `<button type="button" class="${cls}" data-date="${key}">${d}</button>`;
    }
    const totalCells = startWeekday + daysInMonth;
    const remainder = totalCells % 7;
    if (remainder !== 0) {
        for (let i = 0; i < 7 - remainder; i++) {
            html += '<div class="cal-day empty"></div>';
        }
    }

    calGrid.innerHTML = html;
    calGrid.querySelectorAll('.cal-day[data-date]').forEach(btn => {
        btn.addEventListener('click', () => handleCalendarDayClick(btn.dataset.date));
    });

    calMonthLabel.textContent = new Date(viewYear, viewMonth).toLocaleDateString('en-US', {
        month: 'long', year: 'numeric'
    });

    if (!startDate) {
        calSelection.textContent = 'Tap a date to start';
    } else if (!endDate) {
        calSelection.textContent = `Start: ${formatKeyDate(startDate)}  \u2192 tap an end date`;
    } else {
        calSelection.textContent = `${formatKeyDate(startDate)}  \u2192  ${formatKeyDate(endDate)}`;
    }
}

function applyTimeFilter() {
    const activeTab = document.querySelector('.filter-tab.active')?.dataset.tab || 'year';
    const now = new Date();
    let filter;

    if (activeTab === 'year') {
        const start = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
        filter = {
            type: 'year',
            label: `This Year (${now.getFullYear()})`,
            startDate: start.toISOString(),
            endDate: now.toISOString()
        };
    } else if (activeTab === 'month') {
        const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
        filter = {
            type: 'month',
            label: now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
            startDate: start.toISOString(),
            endDate: now.toISOString()
        };
    } else {
        if (!calendarState.startDate || !calendarState.endDate) {
            showNotification('Please select both a start and end date.', 'warning');
            return;
        }
        const [sy, sm, sd] = calendarState.startDate.split('-').map(Number);
        const [ey, em, ed] = calendarState.endDate.split('-').map(Number);
        const start = new Date(sy, sm - 1, sd, 0, 0, 0, 0);
        const end = new Date(ey, em - 1, ed, 23, 59, 59, 999);
        filter = {
            type: 'custom',
            label: `${formatKeyDate(calendarState.startDate)} \u2013 ${formatKeyDate(calendarState.endDate)}`,
            startDate: start.toISOString(),
            endDate: end.toISOString()
        };
    }

    activeTimeFilter = filter;
    hydrateUI();
    filterModal.classList.remove('active');
    showNotification(`Filter applied: ${filter.label}`, 'success');
}

function resetTimeFilter() {
    activeTimeFilter = { type: 'all', label: 'All Time', startDate: null, endDate: null };
    hydrateUI();
}

// =============== UI REHYDRATION ===============
function hydrateUI() {
    filterTransactions();
    updateBalance();
    renderWallets();
    updateSpendingSummary();
    updateFilterStatus();
    updateBottomNavActiveState();
    if (budgetOverlay.classList.contains('active')) {
        renderBudgetWindow();
    }
}

function renderTransactions() {
    openSwipeItem = null;
    transactionsList.innerHTML = '';
    
    if (appState.filteredTransactions.length === 0) {
        if (activeTimeFilter.type !== 'all') {
            emptyListText.textContent = 'No transactions in this period.';
        } else if (searchInput.value.trim()) {
            emptyListText.textContent = 'No transactions match your search.';
        } else {
            emptyListText.textContent = 'No transactions yet. Tap the + button to add one!';
        }
        emptyListText.style.display = 'block';
        transactionsList.appendChild(emptyListText);
        return;
    }
    
    emptyListText.style.display = 'none';
    
    appState.filteredTransactions.forEach(transaction => {
        const transactionElement = createTransactionElement(transaction);
        const actions = document.createElement('div');
        actions.className = 'transaction-actions';
        
        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.className = 'edit-transaction btn-icon';
        editButton.title = 'Edit transaction';
        editButton.setAttribute('aria-label', 'Edit transaction');
        editButton.innerHTML = '<i class="fas fa-pen"></i>';
        editButton.addEventListener('click', () => {
            if (transaction.type === 'transfer') openTransferModal(transaction);
            else openTransactionWindow(transaction);
        });
        
        actions.appendChild(editButton);
        transactionElement.querySelector('.transaction-content').appendChild(actions);

        makeSwipeable(transactionElement, (item) => {
            askDeleteConfirmation(
                `Are you sure you want to delete "${transaction.name}"? This action cannot be undone.`,
                () => deleteTransaction(transaction.id),
                item
            );
        });

        transactionsList.appendChild(transactionElement);
    });
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function createTransactionElement(transaction) {
    const transactionElement = document.createElement('div');
    const isTransfer = transaction.type === 'transfer';
    const upcoming = isUpcoming(transaction);
    transactionElement.className = `transaction-item ${transaction.type}${upcoming ? ' upcoming' : ''}`;
    transactionElement.dataset.id = transaction.id;
    
    const formattedDate = formatTxDate(transaction);
    const formattedAmount = formatCurrency(Math.abs(transaction.amount));
    const amountSign = transaction.type === 'income' ? '+' : (transaction.type === 'expense' ? '-' : '');
    
    let detailHtml;
    if (isTransfer) {
        const from = getAccountById(transaction.fromAccountId);
        const to = getAccountById(transaction.toAccountId);
        detailHtml = `<i class="fas fa-right-left"></i> ${escapeHtml(from ? from.name : 'Removed account')} <i class="fas fa-arrow-right tx-arrow"></i> ${escapeHtml(to ? to.name : 'Removed account')}`;
    } else {
        detailHtml = `<i class="fas fa-tag"></i> ${escapeHtml(transaction.category)}`;
    }
    const badge = upcoming ? '<span class="upcoming-badge"><i class="fas fa-clock"></i> Upcoming</span>' : '';
    
    transactionElement.innerHTML = `
        <div class="swipe-delete-action" aria-hidden="true">
            <i class="fas fa-trash"></i>
            <span>Delete</span>
        </div>
        <div class="transaction-content">
            <div class="transaction-info">
                <div class="transaction-name">${escapeHtml(transaction.name)}</div>
                <div class="transaction-category">
                    ${detailHtml}
                </div>
                <div class="transaction-date">${formattedDate}${badge}</div>
            </div>
            <div class="transaction-amount ${transaction.type}">
                ${amountSign}${formattedAmount}
            </div>
        </div>
    `;
    
    return transactionElement;
}

function updateBalance() {
    const base = getBaseTransactions().filter(t => t.type !== 'transfer' && !isUpcoming(t));
    const totals = base.reduce((acc, transaction) => {
        if (transaction.type === 'income') acc.income += transaction.amount;
        else acc.expense += Math.abs(transaction.amount);
        return acc;
    }, { income: 0, expense: 0 });
    
    const totalBalance = totals.income - totals.expense;
    totalBalanceElement.textContent = formatCurrency(totalBalance);
    totalIncomeElement.textContent = formatCurrency(totals.income);
    totalExpenseElement.textContent = formatCurrency(totals.expense);
    
    totalBalanceElement.className = 'balance-amount';
    if (totalBalance > 0) totalBalanceElement.classList.add('positive');
    else if (totalBalance < 0) totalBalanceElement.classList.add('negative');
}

function updateSpendingSummary() {
    summaryChartContainer.innerHTML = '';
    const base = getBaseTransactions();
    const expenseTransactions = base.filter(t => t.type === 'expense' && !isUpcoming(t));
    
    if (expenseTransactions.length === 0) {
        emptySummaryText.textContent = activeTimeFilter.type !== 'all'
            ? 'No expenses in this period.'
            : 'Add transactions to see spending breakdown';
        emptySummaryText.style.display = 'block';
        summaryChartContainer.appendChild(emptySummaryText);
        return;
    }
    
    emptySummaryText.style.display = 'none';
    const totalExpenses = expenseTransactions.reduce((sum, transaction) => sum + Math.abs(transaction.amount), 0);
    const categories = {};
    
    expenseTransactions.forEach(transaction => {
        const category = transaction.category;
        const amount = Math.abs(transaction.amount);
        if (!categories[category]) categories[category] = 0;
        categories[category] += amount;
    });
    
    const entries = Object.entries(categories).sort((a, b) => b[1] - a[1]);
    const cx = 100, cy = 100, r = 92;
    let startAngle = -Math.PI / 2;
    let slices = '', legend = '';
    
    entries.forEach(([category, amount]) => {
        const fraction = totalExpenses > 0 ? amount / totalExpenses : 0;
        const percentage = (fraction * 100).toFixed(1);
        const color = getCategoryColor(category);
        const safeName = escapeHtml(category);
        const tooltip = `${safeName}: ${formatCurrency(amount)} (${percentage}%)`;
        
        if (entries.length === 1) {
            slices += `<circle class="pie-slice" cx="${cx}" cy="${cy}" r="${r}" fill="${color}"><title>${tooltip}</title></circle>`;
        } else {
            const endAngle = startAngle + fraction * 2 * Math.PI;
            const x1 = cx + r * Math.cos(startAngle);
            const y1 = cy + r * Math.sin(startAngle);
            const x2 = cx + r * Math.cos(endAngle);
            const y2 = cy + r * Math.sin(endAngle);
            const largeArc = fraction > 0.5 ? 1 : 0;
            
            slices += `<path class="pie-slice" d="M ${cx} ${cy} L ${x1.toFixed(3)} ${y1.toFixed(3)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(3)} ${y2.toFixed(3)} Z" fill="${color}"><title>${tooltip}</title></path>`;
            startAngle = endAngle;
        }
        
        legend += `
            <li class="legend-item">
                <span class="legend-dot" style="background: ${color};"></span>
                <div class="legend-text">
                    <div class="legend-name"><i class="fas fa-${getCategoryIcon(category)}"></i> ${safeName}</div>
                    <div class="legend-percent">${percentage}%</div>
                </div>
                <div class="legend-amount">${formatCurrency(amount)}</div>
            </li>
        `;
    });
    
    const chartElement = document.createElement('div');
    chartElement.className = 'pie-chart';
    chartElement.innerHTML = `
        <svg class="pie-svg" viewBox="0 0 200 200" role="img" aria-label="Spending by category pie chart">
            ${slices}
        </svg>
        <ul class="pie-legend">${legend}</ul>
    `;
    
    summaryChartContainer.appendChild(chartElement);
}

// =============== ACCOUNT WALLETS ===============
const ACCOUNT_TYPES = {
    cash:    { label: 'Cash',         icon: 'money-bill-wave' },
    bank:    { label: 'Bank',         icon: 'building-columns' },
    mobile:  { label: 'Mobile Money', icon: 'mobile-screen-button' },
    credit:  { label: 'Credit Card',  icon: 'credit-card' },
    savings: { label: 'Savings',      icon: 'piggy-bank' },
    other:   { label: 'Other',        icon: 'wallet' }
};
const DEFAULT_CASH_ID = 'acc-cash';

function defaultAccounts() {
    return [
        { id: 'acc-cash',   name: 'Cash',          type: 'cash',   openingBalance: 0 },
        { id: 'acc-bank',   name: 'Bank Checking', type: 'bank',   openingBalance: 0 },
        { id: 'acc-mobile', name: 'Mobile Money',  type: 'mobile', openingBalance: 0 },
        { id: 'acc-credit', name: 'Credit Card',   type: 'credit', openingBalance: 0 }
    ];
}

function newAccountId() {
    return 'acc-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function getAccountById(id) {
    return appState.accounts.find(a => a.id === id) || null;
}

function getAccountTypeInfo(type) {
    return ACCOUNT_TYPES[type] || ACCOUNT_TYPES.other;
}

// Makes older data (and imports) compatible: guarantees accounts exist and every transaction points at one.
function normalizeState() {
    if (!Array.isArray(appState.accounts) || appState.accounts.length === 0) {
        appState.accounts = defaultAccounts();
    }
    appState.accounts.forEach(a => {
        if (typeof a.openingBalance !== 'number' || isNaN(a.openingBalance)) a.openingBalance = 0;
        if (!ACCOUNT_TYPES[a.type]) a.type = 'other';
    });
    const fallbackId = getAccountById(DEFAULT_CASH_ID) ? DEFAULT_CASH_ID : appState.accounts[0].id;
    appState.transactions.forEach(t => {
        if (t.type === 'transfer') {
            if (!getAccountById(t.fromAccountId)) t.fromAccountId = fallbackId;
            if (!getAccountById(t.toAccountId)) t.toAccountId = fallbackId;
        } else if (!getAccountById(t.accountId)) {
            t.accountId = fallbackId;
        }
    });
    if (appState.settings && appState.settings.lastAccountId && !getAccountById(appState.settings.lastAccountId)) {
        delete appState.settings.lastAccountId;
    }
}

// Upcoming = dated after today. These don't touch balances or totals until their day arrives.
function isUpcoming(transaction) {
    return dateToKey(new Date(transaction.date)) > dateToKey(new Date());
}

function getAccountBalance(account) {
    let balance = account.openingBalance || 0;
    appState.transactions.forEach(t => {
        if (isUpcoming(t)) return;
        if (t.type === 'transfer') {
            if (t.fromAccountId === account.id) balance -= t.amount;
            if (t.toAccountId === account.id) balance += t.amount;
        } else if (t.accountId === account.id) {
            balance += t.amount; // expenses are stored as negative amounts
        }
    });
    return balance;
}

function countAccountTransactions(accountId) {
    return appState.transactions.filter(t =>
        t.accountId === accountId || t.fromAccountId === accountId || t.toAccountId === accountId
    ).length;
}

function getTransactionAccountNames(transaction) {
    const ids = transaction.type === 'transfer'
        ? [transaction.fromAccountId, transaction.toAccountId]
        : [transaction.accountId];
    return ids.map(id => (getAccountById(id) || {}).name || '').join(' ');
}

function sortTransactions() {
    appState.transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
}

function populateAccountSelect(select, selectedId, withBalance = false) {
    select.innerHTML = '';
    appState.accounts.forEach(account => {
        const label = withBalance
            ? `${account.name} (${formatCurrency(getAccountBalance(account))})`
            : account.name;
        select.add(new Option(label, account.id));
    });
    if (selectedId && getAccountById(selectedId)) select.value = selectedId;
}

function populateAccountTypeSelect() {
    accountTypeInput.innerHTML = '';
    Object.entries(ACCOUNT_TYPES).forEach(([value, info]) => {
        accountTypeInput.add(new Option(info.label, value));
    });
}

// The account dropdown appears as soon as an amount is typed:
// positive = income ("Deposit to"), negative = expense ("Pay from").
function updateAccountGroup() {
    const value = parseFloat(transactionAmountInput.value);
    if (isNaN(value) || value === 0) {
        accountGroup.hidden = true;
        return;
    }
    accountGroup.hidden = false;
    accountLabelText.textContent = value > 0 ? 'Deposit to' : 'Pay from';
    updateAccountHint();
}

function updateAccountHint() {
    const account = getAccountById(transactionAccountInput.value);
    accountBalanceHint.textContent = account ? `Current balance: ${formatCurrency(getAccountBalance(account))}` : '';
}

function renderWallets() {
    if (!walletGrid) return;

    walletGrid.innerHTML = '';
    appState.accounts.forEach(account => {
        const balance = getAccountBalance(account);
        const info = getAccountTypeInfo(account.type);
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = 'wallet-row';
        tile.dataset.type = account.type;
        tile.setAttribute('aria-label', `${account.name}, ${formatCurrency(balance)}. Tap to edit.`);
        tile.innerHTML = `
            <div class="transaction-info">
                <div class="transaction-name">${escapeHtml(account.name)}</div>
                <div class="transaction-category"><i class="fas fa-${info.icon}"></i> ${info.label}</div>
            </div>
            <div class="transaction-amount ${balance < 0 ? 'expense' : ''}">${formatCurrency(balance)}</div>
        `;
        tile.addEventListener('click', () => openAccountModal(account));
        walletGrid.appendChild(tile);
    });
}

// ---------- Account add / edit ----------
function openAccountModal(account = null) {
    accountForm.reset();
    if (account) {
        editingAccountId = account.id;
        accountNameInput.value = account.name;
        accountTypeInput.value = account.type;
        accountOpeningInput.value = account.openingBalance || '';
        accountModalTitleText.textContent = 'Edit Account';
        accountSubmitText.textContent = 'Save Changes';
        accountDeleteBtn.hidden = false;
    } else {
        editingAccountId = null;
        accountTypeInput.value = 'cash';
        accountModalTitleText.textContent = 'Add Account';
        accountSubmitText.textContent = 'Add Account';
        accountDeleteBtn.hidden = true;
    }
    accountModal.classList.add('active');
    if (!account) setTimeout(() => accountNameInput.focus(), 100);
}

function closeAccountModal() {
    accountModal.classList.remove('active');
    editingAccountId = null;
}

function saveAccount(e) {
    e.preventDefault();
    const name = accountNameInput.value.trim();
    const type = accountTypeInput.value;
    const opening = accountOpeningInput.value === '' ? 0 : parseFloat(accountOpeningInput.value);

    if (!name || isNaN(opening)) {
        showNotification('Please enter a name and a valid opening balance.', 'error');
        return;
    }
    const duplicate = appState.accounts.some(a => a.id !== editingAccountId && a.name.toLowerCase() === name.toLowerCase());
    if (duplicate) {
        showNotification('You already have an account with that name.', 'error');
        return;
    }

    if (editingAccountId !== null) {
        const account = getAccountById(editingAccountId);
        if (account) {
            account.name = name;
            account.type = type;
            account.openingBalance = opening;
        }
        showNotification('Account updated successfully!', 'success');
    } else {
        appState.accounts.push({ id: newAccountId(), name, type, openingBalance: opening });
        showNotification('Account added successfully!', 'success');
    }

    markStateChanged();
    closeAccountModal();
    hydrateUI();
}

function requestDeleteAccount() {
    const account = getAccountById(editingAccountId);
    if (!account) return;

    if (appState.accounts.length <= 1) {
        showNotification('You need at least one account.', 'warning');
        return;
    }
    const used = countAccountTransactions(account.id);
    if (used > 0) {
        showNotification(`"${account.name}" has ${used} transaction${used === 1 ? '' : 's'}. Edit or delete ${used === 1 ? 'it' : 'them'} first.`, 'warning');
        return;
    }

    const id = account.id;
    closeAccountModal();
    askDeleteConfirmation(
        `Are you sure you want to delete the account "${account.name}"? This action cannot be undone.`,
        () => {
            appState.accounts = appState.accounts.filter(a => a.id !== id);
            if (appState.settings.lastAccountId === id) delete appState.settings.lastAccountId;
            markStateChanged();
            hydrateUI();
            showNotification('Account deleted successfully!', 'success');
        },
        null,
        'Delete Account'
    );
}

// ---------- Transfers (move money without counting as income / expense) ----------
function openTransferModal(transfer = null) {
    if (appState.accounts.length < 2) {
        showNotification('Add a second account to make transfers.', 'warning');
        return;
    }
    transferForm.reset();

    if (transfer) {
        editingTransferId = transfer.id;
        populateAccountSelect(transferFromInput, transfer.fromAccountId, true);
        populateAccountSelect(transferToInput, transfer.toAccountId, true);
        transferAmountInput.value = transfer.amount;
        transferNoteInput.value = transfer.name === 'Transfer' ? '' : transfer.name;
        transferDatePicker.setKey(dateToKey(new Date(transfer.date)));
        transferModalTitleText.textContent = 'Edit Transfer';
        transferSubmitText.textContent = 'Save Changes';
    } else {
        editingTransferId = null;
        populateAccountSelect(transferFromInput, appState.settings.lastAccountId, true);
        const other = appState.accounts.find(a => a.id !== transferFromInput.value);
        populateAccountSelect(transferToInput, other ? other.id : null, true);
        transferDatePicker.setKey(dateToKey(new Date()));
        transferModalTitleText.textContent = 'Transfer Money';
        transferSubmitText.textContent = 'Transfer';
    }

    transferModal.classList.add('active');
    if (!transfer) setTimeout(() => transferAmountInput.focus(), 100);
}

function closeTransferModal() {
    transferModal.classList.remove('active');
    editingTransferId = null;
}

function saveTransfer(e) {
    e.preventDefault();
    const fromId = transferFromInput.value;
    const toId = transferToInput.value;
    const amount = parseFloat(transferAmountInput.value);
    const note = transferNoteInput.value.trim();
    const dateKey = transferDatePicker.getKey();

    if (!getAccountById(fromId) || !getAccountById(toId)) {
        showNotification('Please choose both accounts.', 'error');
        return;
    }
    if (fromId === toId) {
        showNotification('Choose two different accounts.', 'error');
        return;
    }
    if (isNaN(amount) || amount <= 0) {
        showNotification('Please enter an amount greater than zero.', 'error');
        return;
    }

    const today = dateToKey(new Date());

    if (editingTransferId !== null) {
        const index = appState.transactions.findIndex(t => t.id === editingTransferId);
        if (index === -1) {
            closeTransferModal();
            showNotification('Could not find that transfer.', 'error');
            return;
        }
        const existing = appState.transactions[index];
        const dateChanged = dateToKey(new Date(existing.date)) !== dateKey;
        appState.transactions[index] = {
            ...existing,
            name: note || 'Transfer',
            amount,
            fromAccountId: fromId,
            toAccountId: toId,
            date: dateChanged ? buildDateIso(dateKey) : existing.date,
            customDate: dateChanged ? dateKey !== today : !!existing.customDate
        };
        showNotification('Transfer updated successfully!', 'success');
    } else {
        appState.transactions.unshift({
            id: Date.now() + Math.random(),
            type: 'transfer',
            name: note || 'Transfer',
            category: 'Transfer',
            amount,
            fromAccountId: fromId,
            toAccountId: toId,
            date: buildDateIso(dateKey),
            customDate: dateKey !== today
        });
        showNotification(dateKey > today ? 'Transfer scheduled!' : 'Transfer completed!', 'success');
    }

    sortTransactions();
    markStateChanged();
    closeTransferModal();
    hydrateUI();
}

// =============== TRANSACTION DATES ===============
function keyToDate(key) {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d);
}

function shiftedDateKey(days) {
    const n = new Date();
    return dateToKey(new Date(n.getFullYear(), n.getMonth(), n.getDate() + days));
}

function endOfToday() {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), n.getDate(), 23, 59, 59, 999);
}

// Chosen day + the current time of day, so entries on the same day keep a sensible order.
function buildDateIso(dateKey) {
    const [y, m, d] = dateKey.split('-').map(Number);
    const now = new Date();
    return new Date(y, m - 1, d, now.getHours(), now.getMinutes(), now.getSeconds()).toISOString();
}

// Entries with a hand-picked date show the date only (the clock time would be meaningless).
function formatTxDate(transaction) {
    const date = new Date(transaction.date);
    if (transaction.customDate) {
        const opts = { month: 'short', day: 'numeric' };
        if (date.getFullYear() !== new Date().getFullYear()) opts.year = 'numeric';
        return date.toLocaleDateString('en-US', opts);
    }
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// =============== CUSTOM DATE PICKER ===============
function createDatePicker(container) {
    let selectedKey = shiftedDateKey(0);
    let viewYear = 0;
    let viewMonth = 0;

    container.innerHTML = `
        <button type="button" class="date-trigger" aria-haspopup="true" aria-expanded="false">
            <span class="date-trigger-main">
                <i class="fas fa-calendar-day"></i>
                <span class="date-trigger-label"></span>
            </span>
            <i class="fas fa-chevron-down date-trigger-caret"></i>
        </button>
        <div class="date-popover" hidden>
            <div class="date-quick">
                <button type="button" data-offset="-1">Yesterday</button>
                <button type="button" data-offset="0">Today</button>
                <button type="button" data-offset="1">Tomorrow</button>
            </div>
            <div class="calendar">
                <div class="calendar-header">
                    <button type="button" class="calendar-nav" data-nav="-1" aria-label="Previous month"><i class="fas fa-chevron-left"></i></button>
                    <div class="calendar-month-label"></div>
                    <button type="button" class="calendar-nav" data-nav="1" aria-label="Next month"><i class="fas fa-chevron-right"></i></button>
                </div>
                <div class="calendar-weekdays">
                    ${['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => `<div class="calendar-weekday">${d}</div>`).join('')}
                </div>
                <div class="calendar-grid"></div>
            </div>
        </div>
        <div class="date-note" hidden></div>
    `;

    const trigger = container.querySelector('.date-trigger');
    const labelEl = container.querySelector('.date-trigger-label');
    const popover = container.querySelector('.date-popover');
    const monthLabel = container.querySelector('.calendar-month-label');
    const grid = container.querySelector('.calendar-grid');
    const note = container.querySelector('.date-note');
    const quickButtons = container.querySelectorAll('.date-quick button');

    function syncView() {
        const d = keyToDate(selectedKey);
        viewYear = d.getFullYear();
        viewMonth = d.getMonth();
    }

    function updateLabel() {
        const today = shiftedDateKey(0);
        let prefix = '';
        if (selectedKey === today) prefix = 'Today \u00b7 ';
        else if (selectedKey === shiftedDateKey(-1)) prefix = 'Yesterday \u00b7 ';
        else if (selectedKey === shiftedDateKey(1)) prefix = 'Tomorrow \u00b7 ';
        labelEl.textContent = prefix + keyToDate(selectedKey).toLocaleDateString('en-US', {
            weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
        });

        if (selectedKey < today) {
            note.hidden = false;
            note.className = 'date-note backdated';
            note.innerHTML = '<i class="fas fa-clock-rotate-left"></i> Backdated entry';
        } else if (selectedKey > today) {
            note.hidden = false;
            note.className = 'date-note upcoming';
            note.innerHTML = '<i class="fas fa-clock"></i> Upcoming \u2014 won\u2019t count toward balances until this date';
        } else {
            note.hidden = true;
        }

        quickButtons.forEach(btn => {
            btn.classList.toggle('active', shiftedDateKey(Number(btn.dataset.offset)) === selectedKey);
        });
    }

    function renderGrid() {
        const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
        const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
        const todayKey = shiftedDateKey(0);
        let html = '';
        for (let i = 0; i < firstWeekday; i++) html += '<div class="cal-day empty"></div>';
        for (let d = 1; d <= daysInMonth; d++) {
            const key = dateToKey(new Date(viewYear, viewMonth, d));
            let cls = 'cal-day';
            if (key === selectedKey) cls += ' range-start range-end';
            if (key === todayKey) cls += ' today';
            html += `<button type="button" class="${cls}" data-date="${key}">${d}</button>`;
        }
        grid.innerHTML = html;
        monthLabel.textContent = new Date(viewYear, viewMonth).toLocaleDateString('en-US', {
            month: 'long', year: 'numeric'
        });
    }

    function setOpen(open) {
        popover.hidden = !open;
        trigger.setAttribute('aria-expanded', String(open));
        if (open) {
            syncView();
            renderGrid();
        }
    }

    function setKey(key) {
        selectedKey = key;
        syncView();
        updateLabel();
        renderGrid();
        setOpen(false);
    }

    trigger.addEventListener('click', () => setOpen(popover.hidden));
    grid.addEventListener('click', (e) => {
        const btn = e.target.closest('.cal-day[data-date]');
        if (btn) setKey(btn.dataset.date);
    });
    quickButtons.forEach(btn => {
        btn.addEventListener('click', () => setKey(shiftedDateKey(Number(btn.dataset.offset))));
    });
    container.querySelectorAll('.calendar-nav').forEach(btn => {
        btn.addEventListener('click', () => {
            const delta = Number(btn.dataset.nav);
            let m = viewMonth + delta;
            let y = viewYear;
            if (m < 0) { m = 11; y--; }
            else if (m > 11) { m = 0; y++; }
            viewMonth = m;
            viewYear = y;
            renderGrid();
        });
    });
    document.addEventListener('click', (e) => {
        if (!popover.hidden && !e.composedPath().includes(container)) setOpen(false);
    });

    setKey(selectedKey);
    return {
        getKey: () => selectedKey,
        setKey,
        close: () => setOpen(false)
    };
}

// =============== DATA EXPORT/IMPORT ===============
function exportData() {
    try {
        appState.meta.version = APP_VERSION;
        appState.meta.lastUpdated = new Date().toISOString();
        saveToLocalStorage();
        const dataStr = JSON.stringify(appState, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `zenbudget-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 100);
        showNotification('Data exported successfully!', 'success');
    } catch (error) {
        showNotification('Error exporting data. Please try again.', 'error');
    }
}

function importData(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        fileInput.value = '';
        try {
            const importedData = JSON.parse(e.target.result);
            if (!validateAppState(importedData)) {
                showNotification('Invalid data file. Please use a valid ZenBudget export file.', 'error');
                return;
            }
            
            if (importedData.meta && Number(importedData.meta.version) > Number(APP_VERSION)) {
                pendingImportData = importedData;
                versionModalMessage.textContent = `This file was created with a newer version (${importedData.meta.version}) than this app (${APP_VERSION}). Some features may not work correctly. Load it anyway?`;
                versionModal.classList.add('active');
                return;
            }

            applyImportedData(importedData);
        } catch (error) {
            showNotification('Error importing data. Please check the file format.', 'error');
        }
    };
    reader.onerror = function() {
        showNotification('Error reading file. Please try again.', 'error');
    };
    reader.readAsText(file);
}

function applyImportedData(importedData) {
    try {
            Object.assign(appState, importedData);
            if (!appState.meta || typeof appState.meta !== 'object') appState.meta = {};
            appState.meta.version = APP_VERSION;
            if (!appState.filteredTransactions) appState.filteredTransactions = [...appState.transactions];
            if (!appState.settings) appState.settings = { currency: 'GHS', currencySymbol: 'G' };
            if (appState.budget === undefined) appState.budget = null;
            normalizeState();
            
            appState.transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
            appState.filteredTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));

            // Clear any active time filter on import so the user sees all new data
            activeTimeFilter = { type: 'all', label: 'All Time', startDate: null, endDate: null };
            
            const saved = saveToLocalStorage();
            updateCurrencySymbol();
            hydrateUI();
            fileInput.value = '';
            
            if (saved) showNotification(`Data imported and saved! Loaded ${appState.transactions.length} transactions`, 'success');
            else showNotification(`Data imported! Loaded ${appState.transactions.length} transactions (not saved to LocalStorage)`, 'warning');
        } catch (error) {
            showNotification('Error importing data. Please check the file format.', 'error');
        }
}

function closeVersionModal() {
    versionModal.classList.remove('active');
    pendingImportData = null;
}

function cancelVersionImport() {
    if (!versionModal.classList.contains('active')) return;
    closeVersionModal();
    showNotification('Import cancelled', 'info');
}

function confirmVersionImport() {
    const data = pendingImportData;
    closeVersionModal();
    if (data) applyImportedData(data);
}

// =============== UTILITY FUNCTIONS ===============
function closeModal() {
    confirmationModal.classList.remove('active');
}

function clearAllTransactions() {
    // Clears only transactions — currency preference and budget are preserved.
    appState.transactions = [];
    appState.filteredTransactions = [];
    activeTimeFilter = { type: 'all', label: 'All Time', startDate: null, endDate: null };
    markStateChanged();
    hydrateUI();
    closeModal();
    showNotification('All transactions have been cleared.', 'success');
}

function getCategoryColor(category) {
    const colors = {
        'Food': '#ef4444',
        'Groceries': '#10b981',
        'Housing': '#6366f1',
        'Utilities': '#f59e0b',
        'Transportation': '#06b6d4',
        'Subscriptions & Tech': '#8b5cf6',
        'Personal & Healthcare': '#ec4899',
        'Fun': '#a855f7',
        'Income': '#22c55e',
        'Savings & Investments': '#14b8a6',
        'Other': '#6b7280'
    };
    return colors[category] || '#94a3b8';
}

function getCategoryIcon(category) {
    const icons = {
        'Food': 'utensils',
        'Groceries': 'shopping-basket',
        'Housing': 'home',
        'Utilities': 'bolt',
        'Transportation': 'car',
        'Subscriptions & Tech': 'laptop',
        'Personal & Healthcare': 'heart',
        'Fun': 'gamepad',
        'Income': 'money-bill-wave',
        'Savings & Investments': 'piggy-bank',
        'Other': 'ellipsis-h'
    };
    return icons[category] || 'tag';
}

// =============== TOAST NOTIFICATIONS ===============
const TOAST_ICONS = { success: 'fa-check', warning: 'fa-triangle-exclamation', error: 'fa-xmark', info: 'fa-info' };
let toastEl = null;
let toastTimer = null;

function showNotification(message, type = 'info') {
    if (!TOAST_ICONS[type]) type = 'info';

    const isNew = !toastEl;
    if (isNew) {
        toastEl = document.createElement('div');
        toastEl.className = 'toast';
        toastEl.setAttribute('role', 'status');
        toastEl.setAttribute('aria-live', 'polite');
        toastEl.innerHTML = '<span class="toast-icon"><i class="fas"></i></span><span class="toast-message"></span>';
        toastEl.addEventListener('click', hideNotification);
        document.body.appendChild(toastEl);
        void toastEl.offsetWidth;
    }

    const wasVisible = toastEl.classList.contains('show');
    Object.keys(TOAST_ICONS).forEach(t => toastEl.classList.remove(`toast-${t}`));
    toastEl.classList.add(`toast-${type}`);
    toastEl.querySelector('.toast-icon i').className = `fas ${TOAST_ICONS[type]}`;
    toastEl.querySelector('.toast-message').textContent = message;
    toastEl.classList.add('show');

    if (wasVisible && toastEl.animate) {
        toastEl.animate([
            { transform: 'translate(-50%, 0) scale(1)' },
            { transform: 'translate(-50%, -4px) scale(1.03)' },
            { transform: 'translate(-50%, 0) scale(1)' }
        ], { duration: 260, easing: 'ease-out' });
    }

    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideNotification, (type === 'warning' || type === 'error') ? 4200 : 3200);
}

function hideNotification() {
    clearTimeout(toastTimer);
    if (toastEl) toastEl.classList.remove('show');
}

// =============== TAP FEEDBACK (RIPPLE) ===============
const TAP_FEEDBACK_SELECTOR = '.icon-btn, .fab, .nav-filter-btn, .filter-tab';

function spawnTapRipple(btn, clientX, clientY) {
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = clientX == null ? rect.width / 2 : clientX - rect.left;
    const y = clientY == null ? rect.height / 2 : clientY - rect.top;

    const circle = document.createElement('span');
    circle.className = 'tap-ripple';
    circle.setAttribute('aria-hidden', 'true');
    circle.style.width = circle.style.height = `${size}px`;
    circle.style.left = `${x - size / 2}px`;
    circle.style.top = `${y - size / 2}px`;

    btn.querySelectorAll('.tap-ripple').forEach(r => r.remove());
    btn.appendChild(circle);
    circle.addEventListener('animationend', () => circle.remove());
}

function setupTapFeedback() {
    // Touch / mouse / pen: ripple starts exactly where the finger lands
    document.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        const btn = e.target.closest ? e.target.closest(TAP_FEEDBACK_SELECTOR) : null;
        if (!btn || btn.disabled) return;
        spawnTapRipple(btn, e.clientX, e.clientY);
    });
    // Keyboard activation (Enter / Space): centred ripple
    document.addEventListener('click', (e) => {
        if (e.detail !== 0) return;
        const btn = e.target.closest ? e.target.closest(TAP_FEEDBACK_SELECTOR) : null;
        if (!btn || btn.disabled) return;
        spawnTapRipple(btn, null, null);
    });
}

document.addEventListener('DOMContentLoaded', init);

// =============== PWA SERVICE WORKER ===============
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then(reg => console.log('PWA Service Worker Registered!'))
            .catch(err => console.error('PWA Service Worker Failed!', err));
    });
}