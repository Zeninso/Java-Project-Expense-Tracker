
import React from 'react';
import {
    ArrowRight,
    ChartNoAxesColumn,
    CalendarDays,
    PiggyBank,
    ChartNoAxesCombined,
    UserPlus,
    Wallet,
    ShieldCheck,
    FolderOpen,
    Eye,
    TrendingUp,
    Sparkles
} from 'lucide-react';

import DashboardPreview from '../components/DashboardPreview';

export default function Home({ setMode }) {
    return (
        <main className="home">

            {/* HERO SECTION */}
            <section className="hero" id="home">

                <div className="hero-copy">

                    <span className="tag">
                        <span />
                        SMART FINANCE. SIMPLIFIED.
                    </span>

                    <h1>
                        Track your <em>expenses.</em>
                        <br />
                        Plan your <em>budget.</em>
                    </h1>

                    <p>
                        A simple, easy-to-use expense tracker to help you
                        understand your spending and stay on budget.
                    </p>

                    <div className="hero-actions">
                        <button
                            className="primary-button"
                            onClick={() => setMode('signup')}
                        >
                            Get Started <ArrowRight size={17} />
                        </button>

                        <button
                            className="secondary-button"
                            onClick={() => setMode('login')}
                        >
                            Login
                        </button>
                    </div>

                    <div className="hero-benefits">

                        <div>
                            <span className="benefit-icon">
                                <ChartNoAxesColumn size={19} />
                            </span>

                            <p>
                                <b>Expense Tracking</b>
                                <small>Record and categorize spending.</small>
                            </p>
                        </div>

                        <i />

                        <div>
                            <span className="benefit-icon">
                                <CalendarDays size={19} />
                            </span>

                            <p>
                                <b>Budget Planning</b>
                                <small>Set limits and stay on track.</small>
                            </p>
                        </div>

                    </div>
                </div>

                {/* DASHBOARD PREVIEW */}
                <div className="hero-visual">

                    <div className="float-coin coin-a">₱</div>
                    <div className="float-coin coin-b">₱</div>

                    <div className="dashboard-tilt">
                        <DashboardPreview />
                    </div>

                    <div className="decor-blob" />

                </div>

            </section>

            {/* FEATURE SECTION */}
            <section className="feature-strip" id="features">
            

                <div className="feature-card">
                    <span className="feature-icon">
                        <ChartNoAxesColumn size={24} />
                    </span>

                    <div>
                        <h3>Expense Tracking</h3>
                        <p>
                            Log daily expenses, organize categories,
                            and see where your money goes.
                        </p>
                    </div>

                    <span className="feature-number">01</span>
                </div>

                <div className="feature-card">
                    <span className="feature-icon feature-icon-green">
                        <CalendarDays size={24} />
                    </span>

                    <div>
                        <h3>Budget Management</h3>
                        <p>
                            Create budgets, monitor spending,
                            and keep your expenses within limits.
                        </p>
                    </div>

                    <span className="feature-number">02</span>
                </div>

                <div className="feature-card">
                    <span className="feature-icon">
                        <PiggyBank size={24} />
                    </span>

                    <div>
                        <h3>Savings Goals</h3>
                        <p>
                            Set savings targets, track your contributions,
                            and monitor your progress.
                        </p>
                    </div>

                    <span className="feature-number">03</span>
                </div>

                <div className="feature-card">
                    <span className="feature-icon feature-icon-green">
                        <ChartNoAxesCombined size={24} />
                    </span>

                    <div>
                        <h3>Financial Reports</h3>
                        <p>
                            Review your income and expenses through
                            organized financial summaries.
                        </p>
                    </div>

                    <span className="feature-number">04</span>
                </div>

            </section>

            {/* HOW IT WORKS SECTION */}
            <section className="how-it-works" id="how-it-works">

                <div className="how-it-works-heading">

                    <span className="tag">
                        <span />
                        SIMPLE STEPS
                    </span>

                    <h2>
                        How It <em>Works</em>
                    </h2>

                    <p>
                        Managing your finances has never been easier.
                        Get started in just three simple steps.
                    </p>

                </div>

                <div className="steps-container">

                    <div className="step-card">
                        <div className="step-icon">
                            <UserPlus size={27} />
                        </div>

                        <span className="step-number">01</span>

                        <h3>Create Your Account</h3>

                        <p>
                            Sign up to access your personal expense
                            tracker and start organizing your finances.
                        </p>
                    </div>

                    <div className="step-card">
                        <div className="step-icon step-icon-green">
                            <Wallet size={27} />
                        </div>

                        <span className="step-number">02</span>

                        <h3>Track Your Finances</h3>

                        <p>
                            Record your income and expenses, manage
                            budgets, and create your savings goals.
                        </p>
                    </div>

                    <div className="step-card">
                        <div className="step-icon">
                            <ChartNoAxesCombined size={27} />
                        </div>

                        <span className="step-number">03</span>

                        <h3>Monitor Your Progress</h3>

                        <p>
                            Review your financial reports and understand
                            your spending habits and financial progress.
                        </p>
                    </div>

                </div>

            </section>

            {/* WHY CHOOSE US SECTION */}
            <section className="why-choose-us" id="why-choose-us">

                <div className="why-choose-heading">

                    <span className="tag">
                        <span />
                        YOUR FINANCES, ORGANIZED
                    </span>

                    <h2>
                        Why Choose <em>Us?</em>
                    </h2>

                    <p>
                        Take control of your money with tools designed
                        to make personal finance management simpler.
                    </p>

                </div>

                <div className="benefits-grid">

                    <div className="benefit-card">
                        <div className="why-benefit-icon">
                            <ShieldCheck size={26} />
                        </div>

                        <h3>Simple and Easy to Use</h3>

                        <p>
                            Manage your finances through a clean,
                            straightforward, and user-friendly interface.
                        </p>
                    </div>

                    <div className="benefit-card">
                        <div className="why-benefit-icon why-icon-green">
                            <FolderOpen size={26} />
                        </div>

                        <h3>Organized Financial Records</h3>

                        <p>
                            Keep your income, expenses, budgets,
                            and transactions organized in one place.
                        </p>
                    </div>

                    <div className="benefit-card">
                        <div className="why-benefit-icon">
                            <Eye size={26} />
                        </div>

                        <h3>Better Spending Awareness</h3>

                        <p>
                            Review your expense breakdowns and reports
                            to better understand your spending habits.
                        </p>
                    </div>

                    <div className="benefit-card">
                        <div className="why-benefit-icon why-icon-green">
                            <TrendingUp size={26} />
                        </div>

                        <h3>Track Your Savings Progress</h3>

                        <p>
                            Set financial goals, monitor your savings,
                            and see how close you are to your targets.
                        </p>
                    </div>

                </div>

            </section>

            {/* FINAL CALL TO ACTION */}
            <section className="final-cta" id="get-started">

                <div className="cta-decoration cta-decoration-one" />
                <div className="cta-decoration cta-decoration-two" />

                <div className="cta-content">

                    <span className="cta-tag">
                        <Sparkles size={14} />
                        START YOUR FINANCIAL JOURNEY
                    </span>

                    <h2>
                        Ready to Take Control
                        <br />
                        of Your <span>Finances?</span>
                    </h2>

                    <p>
                        Start tracking your expenses, managing your budgets,
                        and reaching your savings goals today.
                    </p>

                    <button
                        className="cta-button"
                        onClick={() => setMode('signup')}
                    >
                        Get Started Now
                        <ArrowRight size={18} />
                    </button>

                    <div className="cta-login">
                        Already have an account?

                        <button onClick={() => setMode('login')}>
                            Log in
                        </button>
                    </div>

                </div>

            </section>

        </main>
    );
}
