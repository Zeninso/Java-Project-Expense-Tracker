import React, { useState, useEffect } from 'react';
import { ArrowRight, UserRound, CheckCircle2, Wallet } from 'lucide-react';
import Brand from '../Brand';
import PasswordField from './PasswordField';

export default function Auth({ mode, setMode, setLoggedInUser }) {
  const isSignup = mode === 'signup';
  const [form, setForm] = useState({ firstName:'', lastName:'', username:'', password:'', confirm:'' });
  const [message, setMessage] = useState('');
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  useEffect(() => {
  if (!registrationSuccess) return;

  const timer = setTimeout(() => {
    setMode('login');
    setMessage('Account created! Please log in.');
    setForm({ firstName: '', lastName: '', username: '', password: '', confirm: '' });
    setRegistrationSuccess(false);
  }, 2000);

  return () => clearTimeout(timer);
}, [registrationSuccess]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  
  

  const update = (key) => e => setForm({...form, [key]:e.target.value});
  const passwordChecks = {
    length: form.password.length >= 8,
    uppercase: /[A-Z]/.test(form.password),
    lowercase: /[a-z]/.test(form.password),
    number: /[0-9]/.test(form.password),
    special: /[^A-Za-z0-9]/.test(form.password)
};

const passwordValid = Object.values(passwordChecks).every(Boolean);

const passwordsMatch =
    form.confirm.length > 0 && form.password === form.confirm;

const passwordsMismatch =
    form.confirm.length > 0 && form.password !== form.confirm;
 
async function submit(e) {
    e.preventDefault();

    // Validate signup passwords
    if (isSignup && !passwordValid) {
        setMessage('Please meet all password requirements.');
        return;
    }

    if (isSignup && !passwordsMatch) {
        setMessage('Passwords do not match. Please check and try again.');
        return;
    }

    setMessage('');
    setIsSubmitting(true);

    try {
        // LOGIN
        if (!isSignup) {
            const response = await fetch(
                'http://localhost:8080/api/auth/login',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    credentials: 'include',
                    body: JSON.stringify({
                        username: form.username.trim(),
                        password: form.password,
                        rememberMe: rememberMe
                    })
                }
            );

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    data.detail ||
                    data.message ||
                    'Invalid username or password.'
                );
            }

            setLoggedInUser({
            id: data.id,
            username: data.username,
            firstName: data.firstName,
            lastName: data.lastName
          });

          setMode('dashboard');
          return;
        }

        // SIGNUP
        const response = await fetch(
            'http://localhost:8080/api/auth/register',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'include',
                body: JSON.stringify({
                    firstName: form.firstName.trim(),
                    lastName: form.lastName.trim(),
                    username: form.username.trim(),
                    password: form.password
                })
            }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(
                data.detail ||
                data.message ||
                data.reason ||
                data.error ||
                'Registration failed. Please try again.'
            );
        }

        setMessage('Account created successfully! Redirecting to login...');
        setRegistrationSuccess(true);

    } catch (error) {
        setMessage(error.message || 'Unable to connect to the server.');
    } finally {
        setIsSubmitting(false);
    }
}

  return <section className="auth-section" id={isSignup ? 'signup' : 'login'}>
    <div className="auth-card">
      <div className="auth-brand-panel"><div className="auth-orb orb-one"/><div className="auth-orb orb-two"/><Brand/><div className="big-wallet"><Wallet size={74} strokeWidth={1.6}/></div><h2>Manage. Plan.<br/><span>Achieve.</span></h2><p>Your money, made simple.</p><div className="mini-dots"><i/><i/><i/></div></div>
      <div className="auth-form-panel">
        <div className="form-heading"><span className="eyebrow">YOUR FINANCES, IN CONTROL</span><h2>{isSignup ? 'Create Account' : 'Welcome Back!'}</h2><p>{isSignup ? 'Start tracking your expenses today.' : 'Log in to your account to continue.'}</p></div>
        <form onSubmit={submit}>
          {isSignup && <div className="two-fields"><div className="input-wrap"><UserRound size={17}/><input placeholder="First Name" value={form.firstName} onChange={update('firstName')} required/></div><div className="input-wrap"><UserRound size={17}/><input placeholder="Last Name" value={form.lastName} onChange={update('lastName')} required/></div></div>}
          <div className="input-wrap"><UserRound size={17}/><input autoComplete="username" placeholder="Username" value={form.username} onChange={update('username')} required/></div>
          <PasswordField
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={update('password')}
          />

          {isSignup && form.password.length > 0 && (
              <div className="password-requirements" aria-live="polite">
                  <p>Password must contain:</p>

                  <div className={passwordChecks.length ? 'requirement valid' : 'requirement'}>
                      <CheckCircle2 size={15}/>
                      At least 8 characters
                  </div>

                  <div className={passwordChecks.uppercase ? 'requirement valid' : 'requirement'}>
                      <CheckCircle2 size={15}/>
                      One uppercase letter (A-Z)
                  </div>

                  <div className={passwordChecks.lowercase ? 'requirement valid' : 'requirement'}>
                      <CheckCircle2 size={15}/>
                      One lowercase letter (a-z)
                  </div>

                  <div className={passwordChecks.number ? 'requirement valid' : 'requirement'}>
                      <CheckCircle2 size={15}/>
                      One number (0-9)
                  </div>

                  <div className={passwordChecks.special ? 'requirement valid' : 'requirement'}>
                      <CheckCircle2 size={15}/>
                      One special character (!@#$%)
                  </div>
              </div>
          )}
          {isSignup && (
          <>
              <PasswordField
                  name="confirm"
                  placeholder="Confirm Password"
                  value={form.confirm}
                  onChange={update('confirm')}
              />

              {form.confirm.length > 0 && (
                  <div
                      className={`password-match ${
                          passwordsMatch ? 'valid' : 'invalid'
                      }`}
                      aria-live="polite"
                  >
                      {passwordsMatch
                          ? '✓ Passwords match'
                          : '✕ Passwords do not match'}
                  </div>
              )}
          </>
      )}
          {!isSignup && (
  <div className="form-options">
    <label className="remember">
      <input
        type="checkbox"
        checked={rememberMe}
        onChange={(e) => setRememberMe(e.target.checked)}
    />
    Remember me
    </label>
  </div>
)}
          <button
    className="primary-button full"
    type="submit"
    disabled={isSubmitting}
>
    {isSubmitting
      ? (isSignup ? 'Creating Account...' : 'Logging in...')
      : (isSignup ? 'Create Account' : 'Login')
    }
    <ArrowRight size={17}/>
          </button>
         {message && (
          <div className="form-message">
              <CheckCircle2 size={16}/>
              {message}
          </div>
      )}
        </form>
        <p className="switch-auth">{isSignup ? 'Already have an account?' : "Don't have an account?"} <button onClick={() => {setMode(isSignup ? 'login' : 'signup');setMessage('');}}>{isSignup ? 'Login' : 'Create Account'}</button></p>
      </div>
    </div>
  </section>;
}
