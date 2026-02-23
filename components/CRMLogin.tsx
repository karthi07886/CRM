import React, { useState, useEffect } from 'react';
import '../crm-login.css';
import { ForgotPasswordModal } from './ForgotPasswordModal';

interface CRMLoginProps {
    onLogin: (user: any) => void;
    onSignUp: () => void;
}

const API_BASE = 'http://localhost:5000';

// Email validation regex
const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

// Password validation - minimum 6 characters
const MIN_PASSWORD_LENGTH = 6;

export const CRMLogin: React.FC<CRMLoginProps> = ({ onLogin, onSignUp }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [backendConnected, setBackendConnected] = useState<boolean | null>(null);
    const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
    
    // Validation error states
    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState('');

    useEffect(() => {
        const checkBackendConnection = async () => {
            try {
                const response = await fetch(`${API_BASE}/api/health`);
                if (response.ok) {
                    setBackendConnected(true);
                } else {
                    setBackendConnected(false);
                    setError('Connection failed. Please check your backend.');
                }
            } catch (err) {
                console.warn('Backend connection failed:', err);
                setBackendConnected(false);
                setError('Connection failed. Please check your backend.');
            }
        };

        checkBackendConnection();
    }, []);

    // Validate form fields
    const validateForm = (): boolean => {
        let isValid = true;
        setEmailError('');
        setPasswordError('');
        setError('');

        // Check if email is empty
        if (!email.trim()) {
            setEmailError('Email is required');
            isValid = false;
        } 
        // Check email format
        else if (!isValidEmail(email)) {
            setEmailError('Invalid email format');
            isValid = false;
        }

        // Check if password is empty
        if (!password) {
            setPasswordError('Password is required');
            isValid = false;
        }
        // Check password minimum length
        else if (password.length < MIN_PASSWORD_LENGTH) {
            setPasswordError(`Invalid password (minimum ${MIN_PASSWORD_LENGTH} characters)`);
            isValid = false;
        }

        return isValid;
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        
        // Validate form before sending to backend
        if (!validateForm()) {
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`${API_BASE}/api/users/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (response.ok) {
                if (data.token) {
                    localStorage.setItem('auth_token', data.token);
                    localStorage.setItem('user', JSON.stringify(data.user));
                    
                    // Handle Remember Me - extend token expiration if checked
                    if (rememberMe) {
                        localStorage.setItem('remember_me', 'true');
                    }
                }
                onLogin(data.user);
            } else {
                setError(data.error || 'Invalid credentials');
            }
        } catch (err) {
            setError('Connection failed. Please check your backend.');
        } finally {
            setLoading(false);
        }
    };

    const handleForgotPassword = () => {
        setShowForgotPasswordModal(true);
    };

    const handleEditEmail = () => {
        // Allow editing the email field
        const newEmail = prompt('Enter your email:', email);
        if (newEmail !== null) {
            setEmail(newEmail);
            setEmailError('');
            setError('');
        }
    };

    return (
        <>
            <div className="crm-login-page">
                <div className="crm-login-container-modern">
                    <div className="crm-header">
                        <span className="crm-logo">CRM</span>
                    </div>

                    <div className="crm-login-content">
                        <h1 className="crm-title-modern">Sign in</h1>
                        <p className="crm-subtitle-modern">to access CRM</p>

                        {backendConnected === false && (
                            <div className="crm-alert-box">
                                <span>✕ Backend not connected</span>
                            </div>
                        )}

                        <form onSubmit={handleLogin}>
                            <div className="crm-user-card">
                                <div className="crm-avatar">
                                    <span>{email.charAt(0).toUpperCase()}</span>
                                </div>
                                <div className="crm-user-details">
                                    <span className="crm-email">{email}</span>
                                    <button 
                                        type="button" 
                                        className="crm-edit-link"
                                        onClick={handleEditEmail}
                                    >
                                        Edit
                                    </button>
                                </div>
                            </div>

                            {emailError && <p className="crm-error-text">{emailError}</p>}

                            <div className="crm-form-group">
                                <label className="crm-label-modern">PASSWORD</label>
                                <div className="crm-password-field">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        className={`crm-input-modern ${passwordError ? 'crm-input-error' : ''}`}
                                        value={password}
                                        onChange={(e) => { setPassword(e.target.value); setPasswordError(''); setError(''); }}
                                        autoFocus
                                        placeholder="Enter your password"
                                    />
                                    <button 
                                        type="button" 
                                        className="crm-hide-btn"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? 'Hide' : 'Show'}
                                    </button>
                                </div>
                                {passwordError && <p className="crm-error-text">{passwordError}</p>}
                            </div>

                            {error && <p className="crm-error-text">{error}</p>}

                            {/* Remember Me Checkbox */}
                            <div className="crm-remember-section">
                                <label className="crm-checkbox-label">
                                    <input
                                        type="checkbox"
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                        className="crm-checkbox"
                                    />
                                    <span className="crm-checkbox-custom"></span>
                                    <span className="crm-checkbox-text">Remember me</span>
                                </label>
                            </div>

                            <div className="crm-forgot-section">
                                <button 
                                    type="button" 
                                    className="crm-forgot-link"
                                    onClick={handleForgotPassword}
                                >
                                    Forgot password?
                                </button>
                            </div>

                            <button type="submit" disabled={loading} className="crm-submit-btn">
                                {loading ? (
                                    <span className="crm-loading">
                                        <svg className="crm-spinner" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="crm-spinner-opacity" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="crm-spinner-path" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Signing in...
                                    </span>
                                ) : 'Sign in'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>

            <ForgotPasswordModal 
                isOpen={showForgotPasswordModal}
                onClose={() => setShowForgotPasswordModal(false)}
                onSuccess={() => {
                    setShowForgotPasswordModal(false);
                }}
            />
        </>
    );
};
