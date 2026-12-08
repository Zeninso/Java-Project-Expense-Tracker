import React, { useState, useEffect } from 'react';
import {
    Wallet,
    ArrowLeftRight,
    CalendarDays,
    ChartNoAxesCombined,
    Settings,
    LogOut,
    Menu,
    Plus,
    Target,
    PiggyBank
} from 'lucide-react';
import { LayoutDashboard } from 'lucide-react';
import AddTransactionForm from '../components/transactions/AddTransactionForm';
import Budgets from '../components/budgets/Budgets';
import SavingsGoals from '../components/savings/SavingsGoals';
import Reports from '../components/reports/Reports';
import SettingsPage from '../components/settings/Settings';
import ExpenseBreakdown from '../components/dashboard/ExpenseBreakdown';
import BudgetProgress from '../components/dashboard/BudgetProgress';
import SavingsGoalProgress from '../components/dashboard/SavingsGoalProgress';
import TransactionSkeleton from '../components/transactions/TransactionSkeleton';

export default function Dashboard({ setMode, username }) {
    const [transactions, setTransactions] = useState([]);
    const [loadError, setLoadError] = useState('');
    const [activePage, setActivePage] = useState('Dashboard');
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [typeFilter, setTypeFilter] = useState('ALL');
    const [dateFilter, setDateFilter] = useState('');
    const [isLoadingTransactions, setIsLoadingTransactions] = useState(false);

    const menuItems = [
        { name: 'Dashboard', icon: LayoutDashboard },
        { name: 'Transactions', icon: ArrowLeftRight },
        { name: 'Budgets', icon: Wallet },
        { name: 'Savings Goals', icon: PiggyBank },
        { name: 'Reports', icon: ChartNoAxesCombined }
    ];

        const loadTransactions = async () => {
        setIsLoadingTransactions(true);
        setLoadError('');

        try {
            const response = await fetch(
                'http://localhost:8080/api/transactions',
                {
                    credentials: 'include'
                }
            );

            if (!response.ok) {
                throw new Error('Failed to load transactions.');
            }

            const data = await response.json();
            setTransactions(data);

        } catch (error) {
            console.error('Transaction loading error:', error);
            setLoadError('Unable to load transactions. Please try again.');
        } finally {
            setIsLoadingTransactions(false);
        }
    };

    useEffect(() => {
        loadTransactions();
    }, []);

    const totalIncome = transactions
        .filter(t => t.type === 'INCOME')
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalExpenses = transactions
        .filter(t => t.type === 'EXPENSE')
        .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalBalance = totalIncome - totalExpenses;


    // MONTHLY FINANCIAL OVERVIEW

    const currentDate = new Date();

    const currentMonthKey = [
        currentDate.getFullYear(),
        String(currentDate.getMonth() + 1).padStart(2, '0')
    ].join('-');

    const previousMonthDate = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() - 1,
        1
    );

    const previousMonthKey = [
        previousMonthDate.getFullYear(),
        String(previousMonthDate.getMonth() + 1).padStart(2, '0')
    ].join('-');

    const currentMonthTransactions = transactions.filter(transaction =>
        transaction.transactionDate?.startsWith(currentMonthKey)
    );

    const previousMonthTransactions = transactions.filter(transaction =>
        transaction.transactionDate?.startsWith(previousMonthKey)
    );

    function calculateMonthlyTotals(monthTransactions) {
        const income = monthTransactions
            .filter(t => t.type === 'INCOME')
            .reduce((sum, t) => sum + Number(t.amount), 0);

        const expenses = monthTransactions
            .filter(t => t.type === 'EXPENSE')
            .reduce((sum, t) => sum + Number(t.amount), 0);

        return {
            income,
            expenses,
            savings: income - expenses
        };
    }

    const currentMonthTotals = calculateMonthlyTotals(
        currentMonthTransactions
    );

    const previousMonthTotals = calculateMonthlyTotals(
        previousMonthTransactions
    );

    function calculatePercentageChange(current, previous) {
        if (previous === 0) {
            return current === 0 ? 0 : null;
        }

        return ((current - previous) / Math.abs(previous)) * 100;
    }

    const incomeChange = calculatePercentageChange(
        currentMonthTotals.income,
        previousMonthTotals.income
    );

    const expenseChange = calculatePercentageChange(
        currentMonthTotals.expenses,
        previousMonthTotals.expenses
    );

    const savingsChange = calculatePercentageChange(
        currentMonthTotals.savings,
        previousMonthTotals.savings
    );

    const peso = value =>
        '₱' + value.toLocaleString('en-PH', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    async function logout() {
        try {
            await fetch('http://localhost:8080/api/auth/logout', {
                method: 'POST',
                credentials: 'include'
            });
        } finally {
            setMode('home');
        }
    }

    function selectPage(page) {
        setActivePage(page);
        setSidebarOpen(false);
    }

    
    function renderTransactions(limit) {
        const filteredTransactions = transactions.filter(transaction => {
            const search = searchTerm.toLowerCase();

            const matchesSearch =
                (transaction.description || '').toLowerCase().includes(search) ||
                (transaction.category || '').toLowerCase().includes(search);

            const matchesType =
                typeFilter === 'ALL' || transaction.type === typeFilter;

            const matchesDate =
                !dateFilter || transaction.transactionDate === dateFilter;

            return matchesSearch && matchesType && matchesDate;
        });

        const displayedTransactions = limit
            ? filteredTransactions.slice(0, limit)
            : filteredTransactions;

        if (displayedTransactions.length === 0) {
            return (
                <div className="empty-transactions">
                    <div className="empty-icon">
                        <ArrowLeftRight size={25} />
                    </div>
                    <h3>No matching transactions</h3>
                    <p>Try changing your search or filters.</p>
                </div>
            );
        }

        return (
            <div className="modern-transaction-list">
                {displayedTransactions.map(transaction => (
                    <div className="modern-transaction-row" key={transaction.id}>
                        <div className="transaction-category-icon">
                            {transaction.type === 'INCOME' ? '↗' : '↘'}
                        </div>

                        <div className="transaction-description">
                            <strong>
                                {transaction.description || transaction.category || transaction.type}
                            </strong>
                            <small>
                                {transaction.category} · {transaction.type} · {transaction.transactionDate}
                            </small>
                        </div>

                        <strong className={
                            transaction.type === 'INCOME'
                                ? 'income-text'
                                : 'expense-text'
                        }>
                            {transaction.type === 'INCOME' ? '+' : '-'}
                            {peso(Number(transaction.amount))}
                        </strong>

                        <button
                            className="outline-action"
                            onClick={() => {
                                setEditingTransaction(transaction);
                                setActivePage('Transactions');
                            }}
                        >
                            Edit
                        </button>

                        <button
                            className="outline-action"
                            onClick={() => deleteTransaction(transaction.id)}
                        >
                            Delete
                        </button>
                    </div>
                ))}
            </div>
        );
    }


    function renderPage() {
        if (activePage === 'Transactions') {
            return (
                <>
                    <div className="page-heading">
                        <div>
                            <span className="eyebrow">MONEY MANAGEMENT</span>
                            <h1>Transactions</h1>
                            <p>Manage and monitor your income and expenses.</p>
                        </div>
                        <button className="outline-action" onClick={loadTransactions}>
                            Refresh
                        </button>
                    </div>

                    <AddTransactionForm
                        onSaved={loadTransactions}
                        editingTransaction={editingTransaction}
                        onCancelEdit={() => setEditingTransaction(null)}
                    />

                    <section className="content-panel">
                        <div className="panel-heading">
                            <div>
                                <h2>All Transactions</h2>
                                <p>Your recorded financial activities</p>
                            </div>
                            <span className="transaction-count">
                                {transactions.length} records
                            </span>
                        </div>

                        <div className="transaction-filters">
                            <input
                                type="search"
                                placeholder="Search description or category..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />

                            <select
                                value={typeFilter}
                                onChange={e => setTypeFilter(e.target.value)}
                            >
                                <option value="ALL">All Types</option>
                                <option value="EXPENSE">Expenses</option>
                                <option value="INCOME">Income</option>
                            </select>

                            <input
                                type="date"
                                value={dateFilter}
                                onChange={e => setDateFilter(e.target.value)}
                            />

                            <button
                                className="outline-action"
                                onClick={() => {
                                    setSearchTerm('');
                                    setTypeFilter('ALL');
                                    setDateFilter('');
                                }}
                            >
                                Clear Filters
                            </button>
                        </div>


                        {isLoadingTransactions ? (
                            <TransactionSkeleton />
                        ) : (
                            renderTransactions()
                        )}
                    </section>
                </>
            );
        }

        if (activePage === 'Budgets') {
            return <Budgets />;
        }

        if (activePage === 'Savings Goals') {
            return <SavingsGoals />;
        }

            if (activePage === 'Reports') {
            return <Reports />;
        }

        if (activePage === 'Settings') {
            return <SettingsPage />;
        }

        return (
            <>
                <div className="page-heading">
                    <div>
                        <span className="eyebrow">YOUR FINANCES AT A GLANCE</span>
                        <h1>Welcome back, {username}!</h1>
                        <p>Here's what's happening with your money.</p>
                    </div>

                    <button
                        className="primary-action"
                        onClick={() => selectPage('Transactions')}
                    >
                        <Plus size={17} /> Add Transaction
                    </button>
                </div>

                {loadError && (
                    <div className="dashboard-error" role="alert">
                        {loadError}
                    </div>
                )}
                <div className="monthly-overview-heading">
                    <div>
                        <h2>Monthly Financial Overview</h2>
                        <p>
                            {currentDate.toLocaleDateString('en-US', {
                                month: 'long',
                                year: 'numeric'
                            })}
                        </p>
                    </div>
                </div>

                <div className="overview-grid">
                {/* TOTAL BALANCE */}
                <div className="overview-card balance-card">
                    <div className="overview-card-top">
                        <span>Total Balance</span>
                        <span className="overview-icon">
                            <Wallet size={20} />
                        </span>
                    </div>
                    <h2>{peso(totalBalance)}</h2>
                    <small>Your current net balance</small>
                </div>

                {/* MONTHLY INCOME */}
                <div className="overview-card">
                    <div className="overview-card-top">
                        <span>Monthly Income</span>
                        <span className="overview-icon income-icon">↗</span>
                    </div>
                    <h2>{peso(currentMonthTotals.income)}</h2>
                    <small className="income-text">
                        {incomeChange === null
                            ? 'No previous month data'
                            : `${Math.abs(incomeChange).toFixed(1)}% ${
                                incomeChange > 0 ? 'increase' :
                                incomeChange < 0 ? 'decrease' : 'change'
                            } from last month`}
                    </small>
                </div>

                {/* MONTHLY EXPENSES */}
                <div className="overview-card">
                    <div className="overview-card-top">
                        <span>Monthly Expenses</span>
                        <span className="overview-icon expense-icon">↘</span>
                    </div>
                    <h2>{peso(currentMonthTotals.expenses)}</h2>
                    <small className="expense-text">
                        {expenseChange === null
                            ? 'No previous month data'
                            : `${Math.abs(expenseChange).toFixed(1)}% ${
                                expenseChange > 0 ? 'increase' :
                                expenseChange < 0 ? 'decrease' : 'change'
                            } from last month`}
                    </small>
                </div>

                {/* MONTHLY SAVINGS */}
                <div className="overview-card">
                    <div className="overview-card-top">
                        <span>Monthly Savings</span>
                        <span className="overview-icon">
                            <PiggyBank size={20} />
                        </span>
                    </div>
                    <h2>{peso(currentMonthTotals.savings)}</h2>
                    <small>
                        {savingsChange === null
                            ? 'No previous month data'
                            : `${Math.abs(savingsChange).toFixed(1)}% ${
                                savingsChange > 0 ? 'increase' :
                                savingsChange < 0 ? 'decrease' : 'change'
                            } from last month`}
                    </small>
                </div>

                {/* TRANSACTIONS */}
                <div className="overview-card">
                    <div className="overview-card-top">
                        <span>Transactions</span>
                        <span className="overview-icon">
                            <ArrowLeftRight size={20} />
                        </span>
                    </div>
                    <h2>{transactions.length}</h2>
                    <small>Recorded activities</small>
                </div>
            </div>
             
                <ExpenseBreakdown />

                <BudgetProgress />

                <SavingsGoalProgress />

                <section className="content-panel">
                    <div className="panel-heading">
                        <div>
                            <h2>Recent Transactions</h2>
                            <p>Your latest financial activities</p>
                        </div>

                        <button
                            className="text-action"
                            onClick={() => selectPage('Transactions')}
                        >
                            View all
                        </button>
                    </div>

                    {renderTransactions(5)}
                </section>
            </>
        );
    }

    return (
        <div className="finance-layout">

            {sidebarOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <aside className={`finance-sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
                <div className="sidebar-brand">
                    <span className="sidebar-brand-icon">
                        <Wallet size={22} />
                    </span>
                    <span>ExpenseTracker</span>
                </div>

                <div className="sidebar-section-label">MAIN MENU</div>

                <nav className="sidebar-navigation">
                    {menuItems.map(item => {
                        const Icon = item.icon;

                        return (
                            <button
                                key={item.name}
                                className={`sidebar-link ${
                                    activePage === item.name ? 'sidebar-link-active' : ''
                                }`}
                                onClick={() => selectPage(item.name)}
                            >
                                <Icon size={19} />
                                <span>{item.name}</span>
                            </button>
                        );
                    })}
                </nav>

                <div className="sidebar-section-label preferences-label">
                    PREFERENCES
                </div>

                <button
                    className={`sidebar-link ${
                        activePage === 'Settings' ? 'sidebar-link-active' : ''
                    }`}
                    onClick={() => selectPage('Settings')}
                >
                    <Settings size={19} />
                    <span>Settings</span>
                </button>

                <div className="sidebar-bottom">
                    <div className="sidebar-user">
                        <div className="user-avatar">
                            {username?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <div className="sidebar-user-info">
                            <strong>{username}</strong>
                            <small>Personal Account</small>
                        </div>
                    </div>

                    <button className="sidebar-logout" onClick={logout}>
                        <LogOut size={18} />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>

            <div className="finance-main">
                <header className="finance-topbar">
                    <button
                        className="mobile-menu-button"
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        aria-label="Toggle sidebar"
                    >
                        <Menu size={22} />
                    </button>

                    <div className="topbar-page-name">{activePage}</div>

                    <div className="topbar-right">
                        <span className="topbar-date">
                            <CalendarDays size={16} />
                            Expense Tracker
                        </span>
                        <div className="topbar-avatar">
                            {username?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                    </div>
                </header>

                <main className="finance-content">
                    {renderPage()}
                </main>
            </div>
        </div>
    );


async function deleteTransaction(id) {
    const confirmed = window.confirm(
        'Are you sure you want to delete this transaction?'
    );

    if (!confirmed) return;

    try {
        const response = await fetch(
            `http://localhost:8080/api/transactions/${id}`,
            {
                method: 'DELETE',
                credentials: 'include'
            }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(data.message || 'Unable to delete transaction.');
        }

        await loadTransactions();

    } catch (error) {
        alert(error.message);
    }
}

}
