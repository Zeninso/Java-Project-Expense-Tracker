
import { useEffect, useState } from 'react';

const API_BASE_URL = 'http://localhost:8080/api/dashboard';

function peso(value) {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
    }).format(value);
}

function BudgetProgress() {
    const [budgets, setBudgets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadBudgetProgress();
    }, []);

    async function loadBudgetProgress() {
        setLoading(true);
        setError('');

        try {
            const response = await fetch(
                `${API_BASE_URL}/budget-progress`,
                { credentials: 'include' }
            );

            const data = await response.json().catch(() => []);

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to load budget progress.'
                );
            }

            setBudgets(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    if (loading) {
        return (
            <section className="content-panel budget-progress-panel">
                <h2>Budget Progress</h2>
                <p>Loading budget progress...</p>
            </section>
        );
    }

    return (
        <section className="content-panel budget-progress-panel">
            <div className="budget-progress-heading">
                <div>
                    <h2>Budget Progress</h2>
                    <p>Monitor your spending against your budgets</p>
                </div>
            </div>

            {error ? (
                <div className="dashboard-error">{error}</div>
            ) : budgets.length === 0 ? (
                <div className="budget-progress-empty">
                    <p>No budgets created yet.</p>
                    <small>Create a budget to start tracking your spending.</small>
                </div>
            ) : (
                <div className="budget-progress-list">
                    {budgets.map(budget => {
                        const percentage = Number(budget.percentageUsed || 0);
                        const progressWidth = Math.min(percentage, 100);

                        const isExceeded = percentage > 100;
                        const isWarning = percentage >= 80 && !isExceeded;

                        const statusClass = isExceeded
                            ? 'budget-exceeded'
                            : isWarning
                                ? 'budget-warning'
                                : 'budget-normal';

                        return (
                            <div
                                className="budget-progress-item"
                                key={budget.budgetId}
                            >
                                <div className="budget-progress-item-heading">
                                    <div>
                                        <h3>{budget.budgetName}</h3>
                                        <small>
                                            {budget.startDate} – {budget.endDate}
                                        </small>
                                    </div>

                                    <span className={`budget-progress-status ${statusClass}`}>
                                        {isExceeded
                                            ? 'Over Budget'
                                            : isWarning
                                                ? 'Almost Reached'
                                                : 'On Track'}
                                    </span>
                                </div>

                                <div className="budget-progress-amounts">
                                    <div>
                                        <strong>{peso(budget.spentAmount)}</strong>
                                        <small>Spent</small>
                                    </div>

                                    <div className="budget-progress-limit">
                                        <strong>{peso(budget.budgetAmount)}</strong>
                                        <small>Budget Limit</small>
                                    </div>
                                </div>

                                <div className="budget-progress-track">
                                    <div
                                        className={`budget-progress-fill ${statusClass}`}
                                        style={{ width: `${progressWidth}%` }}
                                    />
                                </div>

                                <div className="budget-progress-footer">
                                    <span>
                                        {percentage.toFixed(1)}% used
                                    </span>

                                    <strong className={
                                        isExceeded
                                            ? 'expense-text'
                                            : 'budget-remaining'
                                    }>
                                        {isExceeded
                                            ? `${peso(Math.abs(budget.remainingAmount))} over budget`
                                            : `${peso(budget.remainingAmount)} remaining`
                                        }
                                    </strong>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
}

export default BudgetProgress;
