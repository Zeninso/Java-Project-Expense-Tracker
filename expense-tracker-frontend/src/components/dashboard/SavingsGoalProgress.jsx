
import { useEffect, useState } from 'react';

const API_BASE_URL = 'http://localhost:8080/api/dashboard';

function peso(value) {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
    }).format(value);
}

function SavingsGoalProgress() {
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadSavingsGoalProgress();
    }, []);

    async function loadSavingsGoalProgress() {
        setLoading(true);
        setError('');

        try {
            const response = await fetch(
                `${API_BASE_URL}/savings-goal-progress`,
                { credentials: 'include' }
            );

            const data = await response.json().catch(() => []);

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to load savings goal progress.'
                );
            }

            setGoals(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    if (loading) {
        return (
            <section className="content-panel savings-progress-panel">
                <h2>Savings Goals Overview</h2>
                <p>Loading savings goals...</p>
            </section>
        );
    }

    return (
        <section className="content-panel savings-progress-panel">
            <div className="savings-progress-heading">
                <div>
                    <h2>Savings Goals Overview</h2>
                    <p>Track your progress toward your financial goals</p>
                </div>
            </div>

            {error ? (
                <div className="dashboard-error">{error}</div>
            ) : goals.length === 0 ? (
                <div className="savings-progress-empty">
                    <p>No savings goals created yet.</p>
                    <small>Create a savings goal to start tracking your progress.</small>
                </div>
            ) : (
                <div className="savings-progress-list">
                    {goals.map(goal => {
                        const percentage = Number(
                            goal.percentageCompleted || 0
                        );

                        const progressWidth = Math.min(
                            Math.max(percentage, 0),
                            100
                        );

                        const isCompleted = goal.status === 'COMPLETED';

                        return (
                            <div
                                className="savings-progress-item"
                                key={goal.goalId}
                            >
                                <div className="savings-progress-item-heading">
                                    <div>
                                        <h3>{goal.goalName}</h3>
                                        <small>
                                            Target date: {goal.targetDate || 'Not set'}
                                        </small>
                                    </div>

                                    <span className={`savings-progress-status ${
                                        isCompleted
                                            ? 'goal-completed'
                                            : 'goal-in-progress'
                                    }`}>
                                        {isCompleted ? 'Completed' : 'In Progress'}
                                    </span>
                                </div>

                                <div className="savings-progress-amounts">
                                    <div>
                                        <strong>{peso(goal.currentAmount)}</strong>
                                        <small>Saved</small>
                                    </div>

                                    <div className="savings-progress-target">
                                        <strong>{peso(goal.targetAmount)}</strong>
                                        <small>Target Amount</small>
                                    </div>
                                </div>

                                <div className="savings-progress-track">
                                    <div
                                        className={`savings-progress-fill ${
                                            isCompleted ? 'goal-completed' : ''
                                        }`}
                                        style={{
                                            width: `${progressWidth}%`
                                        }}
                                    />
                                </div>

                                <div className="savings-progress-footer">
                                    <span>
                                        {percentage.toFixed(2)}% completed
                                    </span>

                                    <strong>
                                        {isCompleted
                                            ? 'Goal achieved!'
                                            : `${peso(Math.max(Number(goal.remainingAmount), 0))} remaining`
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

export default SavingsGoalProgress;
