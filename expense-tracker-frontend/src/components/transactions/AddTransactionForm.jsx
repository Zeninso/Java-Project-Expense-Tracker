import React, { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';

export default function AddTransactionForm({ onSaved, editingTransaction, onCancelEdit }) {
    const [type, setType] = useState('EXPENSE');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState('Food');
    const [description, setDescription] = useState('');
    const [transactionDate, setTransactionDate] = useState(() => {
        const now = new Date();
        return new Date(
            now.getTime() - now.getTimezoneOffset() * 60000
        ).toISOString().slice(0, 10);
    });

    const [message, setMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (editingTransaction) {
            setType(editingTransaction.type);
            setAmount(String(editingTransaction.amount));
            setCategory(editingTransaction.category || (
                editingTransaction.type === 'INCOME' ? 'Salary' : 'Food'
            ));
            setDescription(editingTransaction.description || '');
            setTransactionDate(editingTransaction.transactionDate);
            setMessage('');
        }
    }, [editingTransaction]);

    async function handleSubmit(e) {
        e.preventDefault();
        setMessage('');
        setIsSubmitting(true);

        const isEditing = Boolean(editingTransaction);

        try {
            const response = await fetch(
                isEditing
                    ? `http://localhost:8080/api/transactions/${editingTransaction.id}`
                    : 'http://localhost:8080/api/transactions',
                {
                    method: isEditing ? 'PUT' : 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    credentials: 'include',
                    body: JSON.stringify({
                        type,
                        amount: Number(amount),
                        category,
                        description,
                        transactionDate,
                        paymentMethod: editingTransaction?.paymentMethod || null
                    })
                }
            );

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    data.detail || data.message || 'Unable to save transaction.'
                );
            }

            setMessage(isEditing
                ? 'Transaction updated successfully!'
                : 'Transaction saved successfully!'
            );

            if (onSaved) {
                await onSaved();
            }

            if (isEditing && onCancelEdit) {
                onCancelEdit();
            } else {
                setAmount('');
                setDescription('');
            }

        } catch (error) {
            setMessage(error.message || 'Unable to connect to the server.');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="transaction-form-card">
            <h2>{editingTransaction ? 'Edit Transaction' : 'Add Transaction'}</h2>
            <p>Record your income and expenses.</p>

            <form onSubmit={handleSubmit}>
                <div className="transaction-type">
                    <button
                        type="button"
                        className={type === 'EXPENSE' ? 'selected' : ''}
                        onClick={() => {
                            setType('EXPENSE');
                            setCategory('Food');
                        }}
                    >
                        Expense
                    </button>

                    <button
                        type="button"
                        className={type === 'INCOME' ? 'selected' : ''}
                        onClick={() => {
                            setType('INCOME');
                            setCategory('Salary');
                        }}
                    >
                        Income
                    </button>
                </div>

                <label>Amount (₱)</label>
                <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    required
                />

                <label>Category</label>
                <select
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    required
                >
                    {type === 'EXPENSE' ? (
                        <>
                            <option>Food</option>
                            <option>Transportation</option>
                            <option>Shopping</option>
                            <option>Bills</option>
                            <option>Entertainment</option>
                        </>
                    ) : (
                        <>
                            <option>Salary</option>
                            <option>Business</option>
                            <option>Allowance</option>
                            <option>Other Income</option>
                        </>
                    )}
                </select>

                <label>Description</label>
                <input
                    type="text"
                    maxLength="255"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                />

                <label>Date</label>
                <input
                    type="date"
                    value={transactionDate}
                    onChange={e => setTransactionDate(e.target.value)}
                    required
                />

                <button
                    className="primary-button full"
                    type="submit"
                    disabled={isSubmitting}
                >
                    {isSubmitting
                        ? 'Saving...'
                        : editingTransaction
                            ? 'Update Transaction'
                            : 'Save Transaction'}
                    <ArrowRight size={17} />
                </button>

                {editingTransaction && (
                    <button
                        type="button"
                        className="outline-action"
                        onClick={onCancelEdit}
                    >
                        Cancel Editing
                    </button>
                )}

                {message && (
                    <p className="transaction-message" role="status">
                        {message}
                    </p>
                )}
            </form>
        </div>
    );
}
