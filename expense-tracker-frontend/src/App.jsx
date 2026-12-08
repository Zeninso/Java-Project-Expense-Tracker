
import React, { useState, useEffect } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import Brand from './components/Brand';
import Auth from './components/auth/Auth';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import { testBackend } from './lib/api';




export default function App() {
    const [mode, setMode] = useState('home');
    const [loggedInUser, setLoggedInUser] = useState(null);
    const [pendingSection, setPendingSection] = useState(null);

    const [menuOpen, setMenuOpen] = useState(false);
    const closeMenu = () => setMenuOpen(false);

    useEffect(() => {
        testBackend()
            .then(message => console.log("Backend connected:", message))
            .catch(error => console.error("Backend connection failed:", error));
    }, []);

    // Navigate to a homepage section
    const navigateToSection = (sectionId) => {
         closeMenu();
        if (mode !== 'home') {
            setPendingSection(sectionId);
            setMode('home');
            return;
        }

        document.getElementById(sectionId)?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    };

    // Handle navigation when returning from Login or Signup
    useEffect(() => {
        if (mode === 'home' && pendingSection) {
            document.getElementById(pendingSection)?.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });

            setPendingSection(null);
        }
    }, [mode, pendingSection]);

    return (
        <div className="app-shell">

            {/* NAVBAR */}
        {mode !== 'dashboard' && (
            <header className="navbar">

                <a
                    href="#home"
                    className="logo-link"
                    onClick={(event) => {
                        event.preventDefault();
                        closeMenu();
                        setPendingSection('home');
                        setMode('home');
                    }}
                >
                    <Brand />
                </a>

                <div className="nav-right">
                    <button
                        className="nav-cta-top"
                        onClick={() => {
                            closeMenu();
                            setPendingSection(null);
                            setMode('signup');
                        }}
                    >
                        Get Started
                    </button>

                    <button
                        className="menu-toggle"
                        aria-label="Toggle menu"
                        aria-expanded={menuOpen}
                        onClick={() => setMenuOpen((open) => !open)}
                    >
                        {menuOpen ? <X size={22} /> : <Menu size={22} />}
                    </button>
                </div>

                <nav className={`navbar-links ${menuOpen ? 'open' : ''}`}>

                    <button
                        className={mode === 'home' ? 'nav-active' : ''}
                        onClick={() => navigateToSection('home')}
                    >
                        Home
                    </button>

                    <button onClick={() => navigateToSection('features')}>
                        Features
                    </button>

                    <button onClick={() => navigateToSection('how-it-works')}>
                        How It Works
                    </button>

                    <button onClick={() => navigateToSection('why-choose-us')}>
                        Why Choose Us
                    </button>

                    <button
                        className={mode === 'login' ? 'nav-active' : ''}
                        onClick={() => {
                            closeMenu();
                            setPendingSection(null);
                            setMode('login');
                        }}
                    >
                        Login
                    </button>

                    <button
                        className="nav-cta"
                        onClick={() => {
                            closeMenu();
                            setPendingSection(null);
                            setMode('signup');
                        }}
                    >
                        Get Started <ArrowRight size={15} />
                    </button>

                </nav>

            </header>
            )}

            {/* HOME PAGE */}
            {mode === 'home' && (
                <Home setMode={setMode} />
            )}

            {/* LOGIN AND SIGNUP */}
            {(mode === 'login' || mode === 'signup') && (
                <Auth
                    mode={mode}
                    setMode={setMode}
                    setLoggedInUser={setLoggedInUser}
                />
            )}

            {/* DASHBOARD */}
            {mode === 'dashboard' && (
                <Dashboard
                    setMode={setMode}
                    username={loggedInUser?.username || 'User'}
                />
            )}

            {/* FOOTER */}
            {mode !== 'dashboard' && (
                <footer className="site-footer">

                    <div className="footer-main">

                        <div className="footer-brand">
                            <Brand compact />

                            <p>
                                Take control of your finances. Track your
                                expenses, manage your budgets, and work
                                toward your savings goals.
                            </p>
                        </div>

                        <div className="footer-column">
                            <h3>Quick Links</h3>

                            <button onClick={() => navigateToSection('home')}>
                                Home
                            </button>

                            <button onClick={() => navigateToSection('features')}>
                                Features
                            </button>

                            <button onClick={() => navigateToSection('how-it-works')}>
                                How It Works
                            </button>

                            <button onClick={() => navigateToSection('why-choose-us')}>
                                Why Choose Us
                            </button>
                        </div>

                        <div className="footer-column">
                            <h3>Our Features</h3>

                            <button onClick={() => navigateToSection('features')}>
                                Expense Tracking
                            </button>

                            <button onClick={() => navigateToSection('features')}>
                                Budget Management
                            </button>

                            <button onClick={() => navigateToSection('features')}>
                                Savings Goals
                            </button>

                            <button onClick={() => navigateToSection('features')}>
                                Financial Reports
                            </button>
                        </div>

                        <div className="footer-column">
                            <h3>Get Started</h3>

                            <button onClick={() => setMode('signup')}>
                                Create an Account
                            </button>

                            <button onClick={() => setMode('login')}>
                                Log In
                            </button>
                        </div>

                    </div>

                    <div className="footer-bottom">
                        <span>
                            © 2026 ExpenseTracker. All rights reserved.
                        </span>

                        <span className="footer-tagline">
                            Manage. Plan. Achieve.
                        </span>
                    </div>

                </footer>
            )}

        </div>
    );
}
