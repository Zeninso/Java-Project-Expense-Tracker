
import React, { useEffect, useState } from 'react';
import {
    PiggyBank,
    Plus,
    RefreshCw,
    Target,
    TrendingUp,
    CalendarDays,
    Pencil,
    Trash2,
    Wallet,
    CheckCircle2
} from 'lucide-react';

import SavingsGoalForm from './SavingsGoalForm';

const API_BASE_URL = 'http://localhost:8080/api';

function formatCurrency(value) {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP'
    }).format(Number(value) || 0);
}

export default function SavingsGoals() {
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showGoalForm, setShowGoalForm] = useState(false);
    const [editingGoal, setEditingGoal] = useState(null);

    async function loadGoals() {
        setLoading(true);
        setError('');

        try {
            const response = await fetch(
                `${API_BASE_URL}/savings-goals`,
                { credentials: 'include' }
            );

            if (!response.ok) {
                throw new Error(
                    response.status === 401
                        ? 'Your session has expired. Please log in again.'
                        : 'Unable to load savings goals.'
                );
            }

            const data = await response.json();
            setGoals(Array.isArray(data) ? data : []);

        } catch (err) {
            console.error('Savings goals loading error:', err);
            setError(err.message || 'Something went wrong.');
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadGoals();
    }, []);

    const totalTarget = goals.reduce(
        (sum, goal) => sum + Number(goal.targetAmount || 0),
        0
    );

    const totalSaved = goals.reduce(
        (sum, goal) => sum + Number(goal.currentAmount || 0),
        0
    );

    const completedGoals = goals.filter(
        goal => goal.status === 'COMPLETED'
    ).length;

    const overallProgress = totalTarget > 0
        ? Math.min((totalSaved / totalTarget) * 100, 100)
        : 0;

    async function deleteGoal(id) {
        const confirmed = window.confirm(
            'Are you sure you want to delete this savings goal?'
        );

        if (!confirmed) return;

        try {
            const response = await fetch(
                `${API_BASE_URL}/savings-goals/${id}`,
                {
                    method: 'DELETE',
                    credentials: 'include'
                }
            );

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to delete savings goal.'
                );
            }

            await loadGoals();

        } catch (err) {
            alert(err.message);
        }
    }

    return (
        <div className="savings-page">


            <div className="page-heading">
                <div>
                    <span className="eyebrow">PLAN YOUR FUTURE</span>
                    <h1>Savings Goals</h1>
                    <p>
                        Track your savings and stay focused on your
                        financial goals.
                    </p>
                </div>

                <button
                    className="outline-action"
                    onClick={loadGoals}
                    disabled={loading}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="dashboard-error" role="alert">
                    {error}
                </div>
            )}

            <div className="overview-grid savings-overview-grid">

                <div className="overview-card balance-card">
                    <div className="overview-card-top">
                        <span>Total Saved</span>
                        <span className="overview-icon">
                            <PiggyBank size={20} />
                        </span>
                    </div>
                    <h2>{formatCurrency(totalSaved)}</h2>
                    <small>Your accumulated savings</small>
                </div>

                <div className="overview-card">
                    <div className="overview-card-top">
                        <span>Total Target</span>
                        <span className="overview-icon">
                            <Target size={20} />
                        </span>
                    </div>
                    <h2>{formatCurrency(totalTarget)}</h2>
                    <small>Your combined savings targets</small>
                </div>

                <div className="overview-card">
                    <div className="overview-card-top">
                        <span>Overall Progress</span>
                        <span className="overview-icon">
                            <TrendingUp size={20} />
                        </span>
                    </div>
                    <h2>{overallProgress.toFixed(1)}%</h2>
                    <small>Progress toward all targets</small>
                </div>

                <div className="overview-card">
                    <div className="overview-card-top">
                        <span>Completed Goals</span>
                        <span className="overview-icon">
                            <CheckCircle2 size={20} />
                        </span>
                    </div>
                    <h2>{completedGoals}</h2>
                    <small>Out of {goals.length} goals</small>
                </div>

            </div>

            <section className="content-panel">

                <div className="panel-heading">
                    <div>
                        <h2>My Savings Goals</h2>
                        <p>Monitor the progress of each savings target.</p>
                    </div>

                    <button
                    className="primary-action"
                    onClick={() => {
                        setEditingGoal(null);
                        setShowGoalForm(true);
                    }}
                >
                    <Plus size={17} />
                    Create Goal
                </button>
                </div>

                {loading ? (
                    <div className="empty-transactions">
                        Loading your savings goals...
                    </div>
                ) : goals.length === 0 ? (
                    <div className="empty-transactions">
                        <div className="empty-icon">
                            <PiggyBank size={25} />
                        </div>
                        <h3>No savings goals yet</h3>
                        <p>
                            Create your first savings goal and start
                            tracking your progress.
                        </p>
                    </div>
                ) : (
                    <div className="savings-goals-grid">

                        {goals.map(goal => {
                            const progress = Math.min(
                                Number(goal.progress || 0),
                                100
                            );

                            return (
                                <div
                                    className="savings-goal-card"
                                    key={goal.id}
                                >

                                    <div className="savings-goal-top">
                                        <div className="savings-goal-icon">
                                            <Wallet size={21} />
                                        </div>

                                        <span className={
                                            goal.status === 'COMPLETED'
                                                ? 'savings-status completed'
                                                : 'savings-status'
                                        }>
                                            {goal.status === 'COMPLETED'
                                                ? 'Completed'
                                                : 'In Progress'}
                                        </span>
                                    </div>

                                    <h3>{goal.name}</h3>

                                    <div className="savings-goal-amount">
                                        <strong>
                                            {formatCurrency(goal.currentAmount)}
                                        </strong>
                                        <span>
                                            of {formatCurrency(goal.targetAmount)}
                                        </span>
                                    </div>

                                    <div className="savings-progress-track">
                                        <div
                                            className="savings-progress-fill"
                                            style={{
                                                width: `${progress}%`
                                            }}
                                        />
                                    </div>

                                    <div className="savings-progress-labels">
                                        <span>
                                            {progress.toFixed(1)}% saved
                                        </span>
                                        <span>
                                            {formatCurrency(goal.remainingAmount)} left
                                        </span>
                                    </div>

                                    <div className="savings-goal-footer">
                                        <span>
                                            <CalendarDays size={14} />
                                            {goal.targetDate || 'No target date'}
                                        </span>

                                        <div className="savings-goal-actions">
                                           <button
                                                className="outline-action"
                                                title="Edit goal"
                                                onClick={() => {
                                                    setEditingGoal(goal);
                                                    setShowGoalForm(true);
                                                }}
                                            >
                                                <Pencil size={15} />
                                            </button>
                                            <button
                                                className="outline-action"
                                                title="Delete goal"
                                                onClick={() => deleteGoal(goal.id)}
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>
                                    </div>

                                </div>
                            );
                        })}

                    </div>
                )}

            </section>
            {showGoalForm && (
                <SavingsGoalForm
                    goal={editingGoal}
                    onClose={() => {
                        setShowGoalForm(false);
                        setEditingGoal(null);
                    }}
                    onSaved={loadGoals}
                />
            )}
        </div>
    );
}
