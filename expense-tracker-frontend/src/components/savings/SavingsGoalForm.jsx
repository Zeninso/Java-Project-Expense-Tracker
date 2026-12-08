
import { useState } from 'react';
import { X, CalendarDays, AlertCircle, PiggyBank } from 'lucide-react';

const API_BASE_URL = 'http://localhost:8080/api';

function SavingsGoalForm({ goal, onClose, onSaved }) {
    const isEditing = Boolean(goal);

    const [name, setName] = useState(goal?.name || '');
    const [targetAmount, setTargetAmount] = useState(
        goal?.targetAmount ?? ''
    );
    const [currentAmount, setCurrentAmount] = useState(
        goal?.currentAmount ?? '0'
    );
    const [targetDate, setTargetDate] = useState(
        goal?.targetDate || ''
    );

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');

        if (!name.trim()) {
            setError('Please enter a savings goal name.');
            return;
        }

        if (!targetAmount || Number(targetAmount) <= 0) {
            setError('Target amount must be greater than zero.');
            return;
        }

        if (Number(currentAmount) < 0) {
            setError('Current savings cannot be negative.');
            return;
        }

        const requestBody = {
            name: name.trim(),
            targetAmount: Number(targetAmount),
            currentAmount: Number(currentAmount || 0),
            targetDate: targetDate || null,
        };

        setSaving(true);

        try {
            const url = isEditing
                ? `${API_BASE_URL}/savings-goals/${goal.id}`
                : `${API_BASE_URL}/savings-goals`;

            const response = await fetch(url, {
                method: isEditing ? 'PUT' : 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody),
            });

            if (!response.ok) {
                const responseData = await response.json().catch(() => null);

                throw new Error(
                    responseData?.message ||
                    responseData?.detail ||
                    `Unable to ${isEditing ? 'update' : 'create'} savings goal.`
                );
            }

            await response.json();
            onSaved();
            onClose();

        } catch (err) {
            console.error('Savings goal saving error:', err);
            setError(err.message || 'Something went wrong.');
        } finally {
            setSaving(false);
        }
    }

    return (
        <div
            className="budget-modal-overlay"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !saving) {
                    onClose();
                }
            }}
        >
            <div className="budget-modal">

                <div className="budget-modal-header">
                    <div>
                        <h2>{isEditing ? 'Edit Savings Goal' : 'Create Savings Goal'}</h2>
                        <p>
                            {isEditing
                                ? 'Update your savings goal details.'
                                : 'Set your savings target and track your progress.'}
                        </p>
                    </div>

                    <button
                        type="button"
                        className="budget-modal-close"
                        onClick={onClose}
                        disabled={saving}
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>

                    <div className="budget-form-field">
                        <label htmlFor="savings-goal-name">
                            Savings Goal Name
                        </label>

                        <input
                            id="savings-goal-name"
                            type="text"
                            placeholder="e.g. New Laptop"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            maxLength={100}
                            required
                        />
                    </div>

                    <div className="budget-form-field">
                        <label htmlFor="savings-target-amount">
                            Target Amount (₱)
                        </label>

                        <input
                            id="savings-target-amount"
                            type="number"
                            placeholder="Enter your savings target"
                            min="0.01"
                            step="0.01"
                            value={targetAmount}
                            onChange={(event) => setTargetAmount(event.target.value)}
                            required
                        />
                    </div>

                    <div className="budget-form-field">
                        <label htmlFor="savings-current-amount">
                            Current Savings (₱)
                        </label>

                        <input
                            id="savings-current-amount"
                            type="number"
                            placeholder="Enter your current savings"
                            min="0"
                            step="0.01"
                            value={currentAmount}
                            onChange={(event) => setCurrentAmount(event.target.value)}
                        />
                    </div>

                    <div className="budget-form-field">
                        <label htmlFor="savings-target-date">
                            <CalendarDays size={15} />
                            Target Date (Optional)
                        </label>

                        <input
                            id="savings-target-date"
                            type="date"
                            value={targetDate}
                            onChange={(event) => setTargetDate(event.target.value)}
                        />
                    </div>

                    <div className="savings-goal-summary">
                        <div>
                            <PiggyBank size={19} />
                            <span>Your savings target</span>
                        </div>

                        <strong>
                            ₱{(Number(targetAmount) || 0).toLocaleString(
                                'en-PH',
                                {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                }
                            )}
                        </strong>
                    </div>

                    {error && (
                        <div className="budget-form-error">
                            <AlertCircle size={17} />
                            {error}
                        </div>
                    )}

                    <div className="budget-form-actions">
                        <button
                            type="button"
                            className="budget-cancel-button"
                            onClick={onClose}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="budget-submit-button"
                            disabled={saving}
                        >
                            {saving
                                ? 'Saving...'
                                : isEditing
                                    ? 'Update Goal'
                                    : 'Create Goal'}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}

export default SavingsGoalForm;
