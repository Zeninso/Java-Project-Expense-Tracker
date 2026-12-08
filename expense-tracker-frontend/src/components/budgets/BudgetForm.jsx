
import { useEffect, useState } from 'react';
import { X, Plus, Trash2, CalendarDays, AlertCircle } from 'lucide-react';

const API_BASE_URL = 'http://localhost:8080/api';

function BudgetForm({ budget, onClose, onSave }) {
    const isEditing = Boolean(budget);

    const [name, setName] = useState(budget?.name || '');
    const [amount, setAmount] = useState(budget?.amount || '');
    const [startDate, setStartDate] = useState(budget?.startDate || '');
    const [endDate, setEndDate] = useState(budget?.endDate || '');

    const [categories, setCategories] = useState([]);
    const [allocations, setAllocations] = useState(
        budget?.allocations?.map((allocation) => ({
            categoryId: String(allocation.categoryId),
            allocatedAmount: String(allocation.allocatedAmount),
        })) || []
    );

    const [loadingCategories, setLoadingCategories] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    // LOAD EXPENSE CATEGORIES
    useEffect(() => {
        async function loadCategories() {
            try {
                const response = await fetch(
                    `${API_BASE_URL}/categories?type=EXPENSE`,
                    { credentials: 'include' }
                );

                if (!response.ok) {
                    throw new Error('Unable to load expense categories.');
                }

                const data = await response.json();
                setCategories(Array.isArray(data) ? data : []);

            } catch (err) {
                console.error('Category loading error:', err);
                setError(err.message);
            } finally {
                setLoadingCategories(false);
            }
        }

        loadCategories();
    }, []);

    // ADD CATEGORY ALLOCATION ROW
    function addAllocation() {
        const usedIds = allocations.map((item) => item.categoryId);

        const availableCategory = categories.find(
            (category) => !usedIds.includes(String(category.id))
        );

        if (!availableCategory) {
            setError('All available categories have already been added.');
            return;
        }

        setError('');

        setAllocations([
            ...allocations,
            {
                categoryId: String(availableCategory.id),
                allocatedAmount: '',
            },
        ]);
    }

    // UPDATE ALLOCATION
    function updateAllocation(index, field, value) {
        const updated = [...allocations];

        updated[index] = {
            ...updated[index],
            [field]: value,
        };

        setAllocations(updated);
    }

    // REMOVE ALLOCATION
    function removeAllocation(index) {
        setAllocations(allocations.filter((_, i) => i !== index));
    }

    // CALCULATE TOTAL ALLOCATED
    const totalAllocated = allocations.reduce(
        (sum, allocation) => sum + (Number(allocation.allocatedAmount) || 0),
        0
    );

    const remainingUnallocated = (Number(amount) || 0) - totalAllocated;

    // SAVE BUDGET
    async function handleSubmit(event) {
        event.preventDefault();
        setError('');

        if (!name.trim()) {
            setError('Please enter a budget name.');
            return;
        }

        if (!amount || Number(amount) <= 0) {
            setError('Budget amount must be greater than zero.');
            return;
        }

        if (!startDate || !endDate) {
            setError('Please select both start and end dates.');
            return;
        }

        if (endDate < startDate) {
            setError('End date cannot be earlier than start date.');
            return;
        }

        if (totalAllocated > Number(amount)) {
            setError('Category allocations cannot exceed the total budget.');
            return;
        }

        for (const allocation of allocations) {
            if (
                !allocation.categoryId ||
                !allocation.allocatedAmount ||
                Number(allocation.allocatedAmount) <= 0
            ) {
                setError('Please select a category and enter a valid allocation amount.');
                return;
            }
        }

        const requestBody = {
            name: name.trim(),
            amount: Number(amount),
            startDate,
            endDate,
            allocations: allocations.map((allocation) => ({
                categoryId: Number(allocation.categoryId),
                allocatedAmount: Number(allocation.allocatedAmount),
            })),
        };

        setSaving(true);

        try {
            const url = isEditing
                ? `${API_BASE_URL}/budgets/${budget.id}`
                : `${API_BASE_URL}/budgets`;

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
                    'Unable to save your budget.'
                );
            }

            await response.json();
            onSave();

        } catch (err) {
            console.error('Budget saving error:', err);
            setError(err.message || 'Something went wrong.');
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="budget-modal-overlay" onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
                onClose();
            }
        }}>
            <div className="budget-modal">

                <div className="budget-modal-header">
                    <div>
                        <h2>{isEditing ? 'Edit Budget' : 'Create Budget'}</h2>
                        <p>
                            {isEditing
                                ? 'Update your spending plan.'
                                : 'Set your spending limit and category allocations.'}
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

                    {/* BUDGET NAME */}
                    <div className="budget-form-field">
                        <label htmlFor="budget-name">Budget Name</label>

                        <input
                            id="budget-name"
                            type="text"
                            placeholder="e.g. December Monthly Budget"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            maxLength={100}
                            required
                        />
                    </div>

                    {/* TOTAL AMOUNT */}
                    <div className="budget-form-field">
                        <label htmlFor="budget-amount">Total Budget Amount (₱)</label>

                        <input
                            id="budget-amount"
                            type="number"
                            placeholder="Enter your budget"
                            min="0.01"
                            step="0.01"
                            value={amount}
                            onChange={(event) => setAmount(event.target.value)}
                            required
                        />
                    </div>

                    {/* DATE RANGE */}
                    <div className="budget-date-fields">

                        <div className="budget-form-field">
                            <label htmlFor="budget-start-date">
                                <CalendarDays size={15} />
                                Start Date
                            </label>

                            <input
                                id="budget-start-date"
                                type="date"
                                value={startDate}
                                onChange={(event) => setStartDate(event.target.value)}
                                required
                            />
                        </div>

                        <div className="budget-form-field">
                            <label htmlFor="budget-end-date">
                                <CalendarDays size={15} />
                                End Date
                            </label>

                            <input
                                id="budget-end-date"
                                type="date"
                                min={startDate || undefined}
                                value={endDate}
                                onChange={(event) => setEndDate(event.target.value)}
                                required
                            />
                        </div>

                    </div>

                    {/* CATEGORY ALLOCATIONS */}
                    <div className="budget-allocation-section">

                        <div className="budget-allocation-heading">
                            <div>
                                <h3>Category Allocations</h3>
                                <p>Assign spending limits to expense categories.</p>
                            </div>

                            <button
                                type="button"
                                className="budget-add-category-button"
                                onClick={addAllocation}
                                disabled={
                                    loadingCategories ||
                                    allocations.length >= categories.length
                                }
                            >
                                <Plus size={16} />
                                Add Category
                            </button>
                        </div>

                        {loadingCategories ? (

                            <p className="budget-form-hint">
                                Loading expense categories...
                            </p>

                        ) : categories.length === 0 ? (

                            <p className="budget-form-hint">
                                No expense categories are available.
                            </p>

                        ) : allocations.length === 0 ? (

                            <div className="budget-no-category">
                                <p>No categories assigned yet.</p>
                                <span>You can also create a budget without category allocations.</span>
                            </div>

                        ) : (

                            <div className="budget-allocation-list">

                                {allocations.map((allocation, index) => {
                                    const selectedIds = allocations
                                        .filter((_, i) => i !== index)
                                        .map((item) => item.categoryId);

                                    return (
                                        <div
                                            className="budget-allocation-row"
                                            key={index}
                                        >
                                            <div className="budget-form-field">
                                                <label>Category</label>

                                                <select
                                                    value={allocation.categoryId}
                                                    onChange={(event) =>
                                                        updateAllocation(
                                                            index,
                                                            'categoryId',
                                                            event.target.value
                                                        )
                                                    }
                                                    required
                                                >
                                                    <option value="">
                                                        Select category
                                                    </option>

                                                    {categories.map((category) => (
                                                        <option
                                                            key={category.id}
                                                            value={String(category.id)}
                                                            disabled={selectedIds.includes(String(category.id))}
                                                        >
                                                            {category.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div className="budget-form-field">
                                                <label>Limit (₱)</label>

                                                <input
                                                    type="number"
                                                    min="0.01"
                                                    step="0.01"
                                                    placeholder="Amount"
                                                    value={allocation.allocatedAmount}
                                                    onChange={(event) =>
                                                        updateAllocation(
                                                            index,
                                                            'allocatedAmount',
                                                            event.target.value
                                                        )
                                                    }
                                                    required
                                                />
                                            </div>

                                            <button
                                                type="button"
                                                className="budget-remove-category"
                                                onClick={() => removeAllocation(index)}
                                                title="Remove category"
                                            >
                                                <Trash2 size={17} />
                                            </button>
                                        </div>
                                    );
                                })}

                            </div>
                        )}

                        {/* ALLOCATION SUMMARY */}
                        <div className="budget-allocation-summary">
                            <div>
                                <span>Total Allocated</span>
                                <strong>
                                    ₱{totalAllocated.toLocaleString('en-PH', {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2,
                                    })}
                                </strong>
                            </div>

                            <div>
                                <span>Unallocated Amount</span>
                                <strong className={
                                    remainingUnallocated < 0 ? 'over-budget' : ''
                                }>
                                    ₱{remainingUnallocated.toLocaleString('en-PH', {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2,
                                    })}
                                </strong>
                            </div>
                        </div>

                    </div>

                    {/* ERROR */}
                    {error && (
                        <div className="budget-form-error">
                            <AlertCircle size={17} />
                            {error}
                        </div>
                    )}

                    {/* ACTION BUTTONS */}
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
                            disabled={saving || loadingCategories}
                        >
                            {saving
                                ? 'Saving...'
                                : isEditing
                                    ? 'Update Budget'
                                    : 'Create Budget'}
                        </button>
                    </div>

                </form>

            </div>
        </div>
    );
}

export default BudgetForm;
