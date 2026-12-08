
import { useEffect, useState } from 'react';
import {
    UserRound,
    AtSign,
    CalendarDays,
    ShieldCheck,
    KeyRound,
    Trash2,
    Save,
    LockKeyhole,
    AlertCircle,
    CheckCircle2,
    Eye,
    EyeOff,
} from 'lucide-react';

const API_BASE_URL = 'http://localhost:8080/api/settings';

function Settings() {
    const [profile, setProfile] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [newUsername, setNewUsername] = useState('');
    const [usernameLoading, setUsernameLoading] = useState(false);

    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordLoading, setPasswordLoading] = useState(false);


    const [deletePassword, setDeletePassword] = useState('');
    const [deleteLoading, setDeleteLoading] = useState(false);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [showDeletePassword, setShowDeletePassword] = useState(false);


    useEffect(() => {
        loadProfile();
    }, []);

    async function loadProfile() {
        setIsLoading(true);
        setError('');

        try {
            const response = await fetch(`${API_BASE_URL}/profile`, {
                credentials: 'include',
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    data.message || data.detail || 'Unable to load your profile.'
                );
            }

            setProfile(data);
            setNewUsername(data.username || '');
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }

    async function handleUsernameUpdate(e) {
        e.preventDefault();
        setError('');
        setSuccess('');

        const trimmedUsername = newUsername.trim();

        if (!trimmedUsername) {
            setError('Username cannot be empty.');
            return;
        }

        if (trimmedUsername.length > 50) {
            setError('Username cannot exceed 50 characters.');
            return;
        }

        if (trimmedUsername === profile.username) {
            setError('Please enter a different username.');
            return;
        }

        setUsernameLoading(true);

        try {
            const response = await fetch(`${API_BASE_URL}/username`, {
                method: 'PUT',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: trimmedUsername,
                }),
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    data.detail ||
                    'Unable to update username. It may already be taken.'
                );
            }

            setProfile(data);
            setNewUsername(data.username);
            setSuccess('Your username has been updated successfully.');
        } catch (err) {
            setError(err.message);
        } finally {
            setUsernameLoading(false);
        }
    }

    async function handlePasswordChange(e) {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (newPassword.length < 8) {
            setError('Your new password must contain at least 8 characters.');
            return;
        }

        if (newPassword !== confirmPassword) {
            setError('New password and confirmation do not match.');
            return;
        }

        setPasswordLoading(true);

        try {
            const response = await fetch(`${API_BASE_URL}/password`, {
                method: 'PUT',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    currentPassword,
                    newPassword,
                }),
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    data.message || data.detail || 'Unable to change password.'
                );
            }

            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');

            setSuccess('Your password has been changed successfully.');
        } catch (err) {
            setError(err.message);
        } finally {
            setPasswordLoading(false);
        }
    }

    async function handleDeleteAccount(e) {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!deletePassword) {
            setError('Please enter your current password.');
            return;
        }

        const confirmed = window.confirm(
            'Are you absolutely sure you want to delete your account? This action cannot be undone.'
        );

        if (!confirmed) return;

        setDeleteLoading(true);

        try {
            const response = await fetch(`${API_BASE_URL}/account`, {
                method: 'DELETE',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    currentPassword: deletePassword,
                }),
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                throw new Error(
                    data.message || data.detail || 'Unable to delete your account.'
                );
            }

            window.location.href = '/';
        } catch (err) {
            setError(err.message);
            setDeleteLoading(false);
        }
    }

    function formatDate(dateValue) {
        if (!dateValue) return 'Not available';

        return new Date(dateValue).toLocaleDateString('en-PH', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    }

    if (isLoading) {
        return (
            <section className="settings-loading">
                <p>Loading your account settings...</p>
            </section>
        );
    }

    if (!profile) {
        return (
            <section className="settings-page">
                <div className="dashboard-error">
                    {error || 'Unable to load account settings.'}
                </div>
                <button className="outline-action" onClick={loadProfile}>
                    Try Again
                </button>
            </section>
        );
    }

    return (
        <section className="settings-page">
            <div className="page-heading">
                <div>
                    <span className="eyebrow">ACCOUNT PREFERENCES</span>
                    <h1>Settings</h1>
                    <p>Manage your profile and account security.</p>
                </div>
            </div>

            {error && (
                <div className="settings-message settings-error" role="alert">
                    <AlertCircle size={18} />
                    <span>{error}</span>
                </div>
            )}

            {success && (
                <div className="settings-message settings-success" role="status">
                    <CheckCircle2 size={18} />
                    <span>{success}</span>
                </div>
            )}

            {/* PROFILE INFORMATION */}
            <section className="content-panel settings-panel">
                <div className="settings-section-heading">
                    <div className="settings-section-icon">
                        <UserRound size={21} />
                    </div>
                    <div>
                        <h2>Profile Information</h2>
                        <p>Your registered account details.</p>
                    </div>
                </div>

                <div className="settings-profile-grid">
                    <div className="settings-profile-field">
                        <label>First Name</label>
                        <div>{profile.firstName || 'Not available'}</div>
                    </div>

                    <div className="settings-profile-field">
                        <label>Last Name</label>
                        <div>{profile.lastName || 'Not available'}</div>
                    </div>

                    <div className="settings-profile-field">
                        <label>Username</label>
                        <div>{profile.username}</div>
                    </div>

                    <div className="settings-profile-field">
                        <label>Email Address</label>
                        <div>{profile.email || 'No email registered'}</div>
                    </div>

                    <div className="settings-profile-field">
                        <label>Account Created</label>
                        <div>{formatDate(profile.createdAt)}</div>
                    </div>
                </div>

                <div className="settings-readonly-note">
                    <ShieldCheck size={17} />
                    <span>
                        Your profile information is currently view-only.
                    </span>
                </div>
            </section>

            {/* CHANGE USERNAME */}
            <section className="content-panel settings-panel">
                <div className="settings-section-heading">
                    <div className="settings-section-icon">
                        <AtSign size={21} />
                    </div>
                    <div>
                        <h2>Change Username</h2>
                        <p>Update the username you use to log in.</p>
                    </div>
                </div>

                <form onSubmit={handleUsernameUpdate}>
                    <div className="settings-form-field">
                        <label htmlFor="settings-username">New Username</label>
                        <input
                            id="settings-username"
                            type="text"
                            value={newUsername}
                            onChange={e => setNewUsername(e.target.value)}
                            maxLength={50}
                            placeholder="Enter your new username"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="primary-action settings-submit"
                        disabled={usernameLoading}
                    >
                        <Save size={17} />
                        {usernameLoading ? 'Updating...' : 'Update Username'}
                    </button>
                </form>
            </section>

            {/* CHANGE PASSWORD */}
            <section className="content-panel settings-panel">
                <div className="settings-section-heading">
                    <div className="settings-section-icon">
                        <KeyRound size={21} />
                    </div>
                    <div>
                        <h2>Change Password</h2>
                        <p>Keep your account secure with a strong password.</p>
                    </div>
                </div>

                <form onSubmit={handlePasswordChange}>
                    <div className="settings-form-field">
                        <label htmlFor="current-password">Current Password</label>

                        <div className="password-input-wrapper">
                            <input
                                id="current-password"
                                type={showCurrentPassword ? 'text' : 'password'}
                                value={currentPassword}
                                onChange={e => setCurrentPassword(e.target.value)}
                                placeholder="Enter your current password"
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle-button"
                                onClick={() => setShowCurrentPassword(prev => !prev)}
                                aria-label={showCurrentPassword ? 'Hide password' : 'Show password'}
                            >
                                {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <div className="settings-form-field">
                        <label htmlFor="new-password">New Password</label>

                        <div className="password-input-wrapper">
                            <input
                                id="new-password"
                                type={showNewPassword ? 'text' : 'password'}
                                value={newPassword}
                                onChange={e => setNewPassword(e.target.value)}
                                placeholder="Enter your new password"
                                minLength={8}
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle-button"
                                onClick={() => setShowNewPassword(prev => !prev)}
                                aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                            >
                                {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>

                        <small>Must contain at least 8 characters.</small>
                    </div>

                    <div className="settings-form-field">
                        <label htmlFor="confirm-password">Confirm New Password</label>

                        <div className="password-input-wrapper">
                            <input
                                id="confirm-password"
                                type={showConfirmPassword ? 'text' : 'password'}
                                value={confirmPassword}
                                onChange={e => setConfirmPassword(e.target.value)}
                                placeholder="Re-enter your new password"
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle-button"
                                onClick={() => setShowConfirmPassword(prev => !prev)}
                                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                            >
                                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="primary-action settings-submit"
                        disabled={passwordLoading}
                    >
                        <LockKeyhole size={17} />
                        {passwordLoading ? 'Changing...' : 'Change Password'}
                    </button>
                </form>
            </section>

            {/* DELETE ACCOUNT */}
            <section className="content-panel settings-panel settings-danger-panel">
                <div className="settings-section-heading">
                    <div className="settings-section-icon settings-danger-icon">
                        <Trash2 size={21} />
                    </div>
                    <div>
                        <h2>Delete Account</h2>
                        <p>Permanently remove your account and its personal data.</p>
                    </div>
                </div>

                <div className="settings-danger-warning">
                    <AlertCircle size={18} />
                    <span>
                        This action cannot be undone. Your transactions, budgets,
                        savings goals, and personal categories will be deleted.
                    </span>
                </div>

                <form onSubmit={handleDeleteAccount}>
                    <div className="settings-form-field">
                        <label htmlFor="delete-password">
                            Confirm Your Current Password
                        </label>

                        <div className="password-input-wrapper">
                            <input
                                id="delete-password"
                                type={showDeletePassword ? 'text' : 'password'}
                                value={deletePassword}
                                onChange={e => setDeletePassword(e.target.value)}
                                placeholder="Enter your password to continue"
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle-button"
                                onClick={() => setShowDeletePassword(prev => !prev)}
                                aria-label={showDeletePassword ? 'Hide password' : 'Show password'}
                            >
                                {showDeletePassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="settings-delete-button"
                        disabled={deleteLoading}
                    >
                        <Trash2 size={17} />
                        {deleteLoading ? 'Deleting Account...' : 'Delete My Account'}
                    </button>
                </form>
            </section>
        </section>
    );
}

export default Settings;
