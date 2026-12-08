
import { useEffect, useState } from 'react';
import {
    Wallet,
    TrendingUp,
    TrendingDown,
    Receipt,
    RefreshCw,
    CalendarDays,
    ChartNoAxesCombined
} from 'lucide-react';

import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend
} from 'recharts';

const API_BASE_URL = 'http://localhost:8080/api';

function formatCurrency(value) {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP'
    }).format(Number(value) || 0);
}

function Reports() {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);

    const formatDate = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    };

    const [startDate, setStartDate] = useState(formatDate(firstDay));
    const [endDate, setEndDate] = useState(formatDate(today));

    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    async function loadReports() {
        setLoading(true);
        setError('');

        try {
            const response = await fetch(
                `${API_BASE_URL}/reports?startDate=${startDate}&endDate=${endDate}`,
                {
                    credentials: 'include'
                }
            );

            if (!response.ok) {
                throw new Error(
                    response.status === 401
                        ? 'Your session has expired. Please log in again.'
                        : 'Unable to load reports.'
                );
            }

            const data = await response.json();
            setReport(data);

        } catch (err) {
            console.error('Reports loading error:', err);
            setError(err.message || 'Something went wrong.');
            setReport(null);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadReports();
    }, []);

    const netBalance = Number(report?.netBalance || 0);

    const incomeExpenseData = [
        {
            name: 'Income',
            value: Number(report?.totalIncome || 0),
            color: '#7041df'
        },
        {
            name: 'Expenses',
            value: Number(report?.totalExpenses || 0),
            color: '#f29b75'
        }
    ];

    const totalIncomeExpenses = incomeExpenseData.reduce(
        (total, item) => total + item.value,
        0
    );

    return (
        <div className="reports-page">

            {/* PAGE HEADER */}
            <div className="page-heading">
                <div>
                    <span className="eyebrow">FINANCIAL OVERVIEW</span>
                    <h1>Reports</h1>
                    <p>
                        Understand your income, expenses, and financial progress.
                    </p>
                </div>

                <button
                    className="outline-action"
                    onClick={loadReports}
                    disabled={loading}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {/* DATE FILTER */}
            <section className="content-panel reports-filter-panel">
                <div className="reports-filter-heading">
                    <div>
                        <h2>
                            <CalendarDays size={19} />
                            Report Period
                        </h2>
                        <p>Select the dates you want to analyze.</p>
                    </div>
                </div>

                <div className="reports-date-fields">
                    <div className="budget-form-field">
                        <label htmlFor="report-start-date">Start Date</label>
                        <input
                            id="report-start-date"
                            type="date"
                            value={startDate}
                            max={endDate}
                            onChange={(event) => setStartDate(event.target.value)}
                        />
                    </div>

                    <div className="budget-form-field">
                        <label htmlFor="report-end-date">End Date</label>
                        <input
                            id="report-end-date"
                            type="date"
                            value={endDate}
                            min={startDate}
                            max={formatDate(today)}
                            onChange={(event) => setEndDate(event.target.value)}
                        />
                    </div>

                    <button
                        className="primary-action reports-apply-button"
                        onClick={loadReports}
                        disabled={loading || !startDate || !endDate}
                    >
                        Apply Filter
                    </button>
                </div>
            </section>

            {/* ERROR */}
            {error && (
                <div className="dashboard-error" role="alert">
                    {error}
                </div>
            )}

            {/* REPORT SUMMARY */}
            <div className="overview-grid reports-overview-grid">

                <div className="overview-card">
                    <div className="overview-card-top">
                        <span>Total Income</span>
                        <span className="overview-icon">
                            <TrendingUp size={20} />
                        </span>
                    </div>

                    <h2>
                        {loading ? 'Loading...' : formatCurrency(report?.totalIncome)}
                    </h2>

                    <small>Money received</small>
                </div>

                <div className="overview-card">
                    <div className="overview-card-top">
                        <span>Total Expenses</span>
                        <span className="overview-icon">
                            <TrendingDown size={20} />
                        </span>
                    </div>

                    <h2>
                        {loading ? 'Loading...' : formatCurrency(report?.totalExpenses)}
                    </h2>

                    <small>Money spent</small>
                </div>

                <div className="overview-card balance-card">
                    <div className="overview-card-top">
                        <span>Net Balance</span>
                        <span className="overview-icon">
                            <Wallet size={20} />
                        </span>
                    </div>

                    <h2>
                        {loading ? 'Loading...' : formatCurrency(report?.netBalance)}
                    </h2>

                    <small>
                        {netBalance >= 0 ? 'Positive balance' : 'Negative balance'}
                    </small>
                </div>

                <div className="overview-card">
                    <div className="overview-card-top">
                        <span>Transactions</span>
                        <span className="overview-icon">
                            <Receipt size={20} />
                        </span>
                    </div>

                    <h2>
                        {loading ? 'Loading...' : report?.transactionCount ?? 0}
                    </h2>

                    <small>Recorded transactions</small>
                </div>

            </div>

            {/* INCOME VS EXPENSES CHART */}
            <section className="content-panel reports-chart-panel">
                <div className="reports-chart-heading">
                    <div>
                        <span className="eyebrow">FINANCIAL COMPARISON</span>
                        <h2>Income vs. Expenses</h2>
                        <p>Compare the money you received and spent during the selected period.</p>
                    </div>
                </div>

                {loading ? (
                    <div className="reports-chart-message">
                        Loading chart...
                    </div>
                ) : error ? (
                    <div className="reports-chart-message">
                        Unable to display chart data.
                    </div>
                ) : (
                    <div className="reports-chart-container">
                        <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={incomeExpenseData}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                innerRadius={85}
                                outerRadius={125}
                                paddingAngle={4}
                                stroke="none"
                            >
                                {incomeExpenseData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>

                            <Tooltip
                                formatter={(value) => formatCurrency(value)}
                                contentStyle={{
                                    borderRadius: '12px',
                                    border: '1px solid #eee9f8',
                                    boxShadow: '0 4px 16px rgba(40, 25, 80, 0.08)'
                                }}
                            />

                            <Legend verticalAlign="bottom" />

                            <text
                                x="50%"
                                y="45%"
                                textAnchor="middle"
                                dominantBaseline="middle"
                                fill="#88839a"
                                fontSize="12"
                            >
                                Total
                            </text>

                            <text
                                x="50%"
                                y="53%"
                                textAnchor="middle"
                                dominantBaseline="middle"
                                fill="#191638"
                                fontSize="18"
                                fontWeight="700"
                            >
                                {formatCurrency(totalIncomeExpenses)}
                            </text>
                        </PieChart>
                    </ResponsiveContainer>
                    </div>
                )}
            </section>

        </div>
    );
}

export default Reports;
