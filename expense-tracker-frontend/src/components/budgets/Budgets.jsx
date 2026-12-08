
import { useEffect, useState } from 'react';
import {
    Wallet,
    Plus,
    Pencil,
    Trash2,
    CalendarDays,
    TrendingUp,
    PiggyBank,
    RefreshCw,
    AlertCircle,
    X,
} from 'lucide-react';

import BudgetForm from './BudgetForm';

const API_BASE_URL = 'http://localhost:8080/api';

function formatCurrency(value) {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
    }).format(Number(value) || 0);
}

function formatDate(date) {
    if (!date) return '';

    return new Date(`${date}T00:00:00`).toLocaleDateString('en-PH', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

function getProgress(spent, amount) {
    if (!Number(amount)) return 0;

    return Math.min((Number(spent) / Number(amount)) * 100, 100);
}

function Budgets() {
    const [budgets, setBudgets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingBudget, setEditingBudget] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    // LOAD BUDGETS
    async function loadBudgets() {
        setLoading(true);
        setError('');

        try {
            const response = await fetch(`${API_BASE_URL}/budgets`, {
                method: 'GET',
                credentials: 'include',
            });

            if (!response.ok) {
                throw new Error(
                    response.status === 401
                        ? 'Your session has expired. Please log in again.'
                        : 'Unable to load your budgets.'
                );
            }

            const data = await response.json();
            setBudgets(Array.isArray(data) ? data : []);

        } catch (err) {
            console.error('Budget loading error:', err);
            setError(err.message || 'Something went wrong.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadBudgets();
    }, []);

    // OPEN CREATE FORM
    function handleAddBudget() {
        setEditingBudget(null);
        setShowForm(true);
    }

    // OPEN EDIT FORM
    function handleEditBudget(budget) {
        setEditingBudget(budget);
        setShowForm(true);
    }

    // CLOSE FORM
    function handleCloseForm() {
        setShowForm(false);
        setEditingBudget(null);
    }

    // SAVE BUDGET
    async function handleSaveBudget() {
        handleCloseForm();
        await loadBudgets();
    }

    // DELETE BUDGET
    async function handleDeleteBudget(id) {
        const confirmed = window.confirm(
            'Are you sure you want to delete this budget?'
        );

        if (!confirmed) return;

        setDeletingId(id);
        setError('');

        try {
            const response = await fetch(`${API_BASE_URL}/budgets/${id}`, {
                method: 'DELETE',
                credentials: 'include',
            });

            if (!response.ok) {
                throw new Error('Unable to delete this budget.');
            }

            await loadBudgets();

        } catch (err) {
            console.error('Budget deletion error:', err);
            setError(err.message || 'Something went wrong.');
        } finally {
            setDeletingId(null);
        }
    }

    // SUMMARY CALCULATIONS
    const totalBudget = budgets.reduce(
        (sum, budget) => sum + Number(budget.amount || 0),
        0
    );

    const totalSpent = budgets.reduce(
        (sum, budget) => sum + Number(budget.totalSpent || 0),
        0
    );

    const totalRemaining = budgets.reduce(
        (sum, budget) => sum + Number(budget.remainingAmount || 0),
        0
    );

    return (
        <div className="budgets-page">

            {/* PAGE HEADER */}
            <div className="budgets-header">
                <div>
                    <div className="budgets-heading-icon">
                        <Wallet size={22} />
                    </div>

                    <h1>Budget Planning</h1>

                    <p>
                        Set spending limits and keep track of your expenses.
                    </p>
                </div>

                <div className="budgets-header-actions">
                    <button
                        className="budget-refresh-button"
                        onClick={loadBudgets}
                        disabled={loading}
                        title="Refresh budgets"
                    >
                        <RefreshCw size={17} />
                    </button>

                    <button
                        className="budget-add-button"
                        onClick={handleAddBudget}
                    >
                        <Plus size={18} />
                        Create Budget
                    </button>
                </div>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
                <div className="budget-error">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                    <button onClick={() => setError('')}>
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* SUMMARY CARDS */}
            <div className="budget-summary-grid">

                <div className="budget-summary-card">
                    <div className="budget-summary-icon purple">
                        <Wallet size={21} />
                    </div>

                    <div>
                        <span>Total Budget</span>
                        <h2>{formatCurrency(totalBudget)}</h2>
                    </div>
                </div>

                <div className="budget-summary-card">
                    <div className="budget-summary-icon orange">
                        <TrendingUp size={21} />
                    </div>

                    <div>
                        <span>Total Spent</span>
                        <h2>{formatCurrency(totalSpent)}</h2>
                    </div>
                </div>

                <div className="budget-summary-card">
                    <div className="budget-summary-icon green">
                        <PiggyBank size={21} />
                    </div>

                    <div>
                        <span>Total Remaining</span>
                        <h2>{formatCurrency(totalRemaining)}</h2>
                    </div>
                </div>

            </div>

            {/* BUDGET LIST */}
            <div className="budgets-list-section">

                <div className="budgets-list-heading">
                    <div>
                        <h2>Your Budgets</h2>
                        <p>Manage your spending plans.</p>
                    </div>

                    <span className="budget-count">
                        {budgets.length} {budgets.length === 1 ? 'Budget' : 'Budgets'}
                    </span>
                </div>

                {loading ? (

                    <div className="budgets-loading">
                        <RefreshCw size={24} className="budget-loading-icon" />
                        <p>Loading your budgets...</p>
                    </div>

                ) : budgets.length === 0 ? (

                    <div className="budgets-empty-state">
                        <div className="budgets-empty-icon">
                            <Wallet size={34} />
                        </div>

                        <h3>No budgets yet</h3>

                        <p>
                            Start planning your expenses by creating your first budget.
                        </p>

                        <button
                            className="budget-add-button"
                            onClick={handleAddBudget}
                        >
                            <Plus size={18} />
                            Create Your First Budget
                        </button>
                    </div>

                ) : (

                    <div className="budgets-grid">

                        {budgets.map((budget) => {
                            const progress = getProgress(
                                budget.totalSpent,
                                budget.amount
                            );

                            const isOverBudget =
                                Number(budget.remainingAmount) < 0;

                            return (
                                <div className="budget-card" key={budget.id}>

                                    {/* CARD HEADER */}
                                    <div className="budget-card-header">
                                        <div>
                                            <h3>{budget.name}</h3>

                                            <div className="budget-date">
                                                <CalendarDays size={14} />
                                                {formatDate(budget.startDate)}
                                                {' – '}
                                                {formatDate(budget.endDate)}
                                            </div>
                                        </div>

                                        <div className="budget-card-actions">
                                            <button
                                                onClick={() => handleEditBudget(budget)}
                                                title="Edit budget"
                                            >
                                                <Pencil size={16} />
                                            </button>

                                            <button
                                                onClick={() => handleDeleteBudget(budget.id)}
                                                disabled={deletingId === budget.id}
                                                title="Delete budget"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>

                                    {/* BUDGET AMOUNT */}
                                    <div className="budget-card-amount">
                                        <span>Budget Limit</span>
                                        <h2>{formatCurrency(budget.amount)}</h2>
                                    </div>

                                    {/* PROGRESS */}
                                    <div className="budget-progress-section">

                                        <div className="budget-progress-labels">
                                            <span>
                                                {formatCurrency(budget.totalSpent)} spent
                                            </span>

                                            <span className={isOverBudget ? 'over-budget' : ''}>
                                                {progress.toFixed(0)}%
                                            </span>
                                        </div>

                                        <div className="budget-progress-track">
                                            <div
                                                className={`budget-progress-fill ${
                                                    isOverBudget ? 'danger' : ''
                                                }`}
                                                style={{ width: `${progress}%` }}
                                            />
                                        </div>

                                        <div className="budget-remaining">
                                            <span>Remaining</span>

                                            <strong className={isOverBudget ? 'over-budget' : ''}>
                                                {formatCurrency(budget.remainingAmount)}
                                            </strong>
                                        </div>
                                    </div>

                                    {/* CATEGORY ALLOCATIONS */}
                                    <div className="budget-category-section">

                                        <div className="budget-category-heading">
                                            <h4>Category Allocations</h4>

                                            <span>
                                                {formatCurrency(budget.totalAllocated)} allocated
                                            </span>
                                        </div>

                                        {budget.allocations?.length > 0 ? (

                                            budget.allocations.map((allocation) => {
                                                const categoryProgress = getProgress(
                                                    allocation.spentAmount,
                                                    allocation.allocatedAmount
                                                );

                                                const categoryOverBudget =
                                                    Number(allocation.remainingAmount) < 0;

                                                return (
                                                    <div
                                                        className="budget-category-item"
                                                        key={allocation.categoryId}
                                                    >
                                                        <div className="budget-category-info">
                                                            <strong>
                                                                {allocation.categoryName}
                                                            </strong>

                                                            <span>
                                                                {formatCurrency(allocation.spentAmount)}
                                                                {' / '}
                                                                {formatCurrency(allocation.allocatedAmount)}
                                                            </span>
                                                        </div>

                                                        <div className="budget-category-progress">
                                                            <div
                                                                className={`budget-progress-fill ${
                                                                    categoryOverBudget ? 'danger' : ''
                                                                }`}
                                                                style={{
                                                                    width: `${categoryProgress}%`,
                                                                }}
                                                            />
                                                        </div>

                                                        <div className="budget-category-remaining">
                                                            Remaining:
                                                            {' '}
                                                            <strong className={
                                                                categoryOverBudget ? 'over-budget' : ''
                                                            }>
                                                                {formatCurrency(allocation.remainingAmount)}
                                                            </strong>
                                                        </div>
                                                    </div>
                                                );
                                            })

                                        ) : (

                                            <p className="budget-no-allocations">
                                                No category allocations assigned.
                                            </p>

                                        )}

                                    </div>

                                </div>
                            );
                        })}

                    </div>

                )}

            </div>

            {/* CREATE / EDIT MODAL */}
            {showForm && (
                <BudgetForm
                    budget={editingBudget}
                    onClose={handleCloseForm}
                    onSave={handleSaveBudget}
                />
            )}

        </div>
    );
}

export default Budgets;
