import { useEffect, useState } from 'react';
import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
} from 'recharts';

const API_BASE_URL = 'http://localhost:8080/api/dashboard';

const COLORS = [
    '#7C5CFC',
    '#9B87F5',
    '#B8A8FF',
    '#5E4AE3',
    '#D0C5FF',
    '#8E7CF7',
    '#6D63B6',
    '#C3B6F5',
];

function peso(value) {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
    }).format(value);
}

function ExpenseBreakdown() {
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadExpenseBreakdown();
    }, []);

    async function loadExpenseBreakdown() {
        setLoading(true);
        setError('');

        const now = new Date();

        const startDate = new Date(
            now.getFullYear(),
            now.getMonth(),
            1
        );

        const endDate = new Date(
            now.getFullYear(),
            now.getMonth() + 1,
            0
        );

        const formatDate = date => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');

            return `${year}-${month}-${day}`;
        };

        try {
            const response = await fetch(
                `${API_BASE_URL}/expense-breakdown?startDate=${formatDate(startDate)}&endDate=${formatDate(endDate)}`,
                {
                    credentials: 'include',
                }
            );

            const data = await response.json().catch(() => []);

            if (!response.ok) {
                throw new Error(
                    data.message || 'Unable to load expense breakdown.'
                );
            }

            setExpenses(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    const totalExpenses = expenses.reduce(
        (sum, item) => sum + Number(item.totalAmount || 0),
        0
    );

    if (loading) {
        return (
            <section className="content-panel expense-breakdown-panel">
                <h2>Expense Breakdown</h2>
                <p>Loading expense categories...</p>
            </section>
        );
    }

    return (
        <section className="content-panel expense-breakdown-panel">
            <div className="expense-breakdown-heading">
                <div>
                    <h2>Expense Breakdown</h2>
                    <p>Where your money goes this month</p>
                </div>

                <span className="expense-breakdown-total">
                    {peso(totalExpenses)}
                </span>
            </div>

            {error ? (
                <div className="dashboard-error">{error}</div>
            ) : expenses.length === 0 ? (
                <div className="expense-breakdown-empty">
                    <p>No expenses recorded this month.</p>
                </div>
            ) : (
                <>
                    <div className="expense-breakdown-chart">
                        <ResponsiveContainer width="100%" height={280}>
                            <PieChart>
                                <Pie
                                    data={expenses}
                                    dataKey="totalAmount"
                                    nameKey="categoryName"
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={65}
                                    outerRadius={100}
                                    paddingAngle={3}
                                >
                                    {expenses.map((entry, index) => (
                                        <Cell
                                            key={entry.categoryId}
                                            fill={COLORS[index % COLORS.length]}
                                        />
                                    ))}
                                </Pie>

                                <Tooltip
                                    formatter={value => peso(value)}
                                />

                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    <div className="expense-breakdown-list">
                        {expenses.map((item, index) => {
                            const amount = Number(item.totalAmount || 0);

                            const percentage = totalExpenses > 0
                                ? (amount / totalExpenses) * 100
                                : 0;

                            return (
                                <div
                                    className="expense-breakdown-item"
                                    key={item.categoryId}
                                >
                                    <div className="expense-breakdown-item-top">
                                        <div className="expense-breakdown-category">
                                            <span
                                                className="expense-breakdown-dot"
                                                style={{
                                                    backgroundColor:
                                                        COLORS[index % COLORS.length],
                                                }}
                                            />

                                            <span>{item.categoryName}</span>
                                        </div>

                                        <strong>{peso(amount)}</strong>
                                    </div>

                                    <div className="expense-breakdown-progress">
                                        <div
                                            style={{
                                                width: `${percentage}%`,
                                                backgroundColor:
                                                    COLORS[index % COLORS.length],
                                            }}
                                        />
                                    </div>

                                    <small>{percentage.toFixed(1)}% of expenses</small>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}
        </section>
    );
}

export default ExpenseBreakdown;