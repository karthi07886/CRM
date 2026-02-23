import React, { useState, useEffect } from 'react';
import '../modern-crm-login.css';

interface ModernCRMLoginProps {
    onLogin: (user: any) => void;
    onSignUp: () => void;
}

const API_BASE = 'http://localhost:5000';

// Email validation regex
const isValidEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

const MIN_PASSWORD_LENGTH = 6;

export const ModernCRMLogin: React.FC<ModernCRMLoginProps> = ({ onLogin, onSignUp }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [backendConnected, setBackendConnected] = useState<boolean | null>(null);
    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState('');

    useEffect(() => {
        const checkBackendConnection = async () => {
            try {
                console.log('🔍 Checking backend connection to:', API_BASE);
                const response = await fetch(`${API_BASE}/api/health`, {
                    method: 'GET',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                });
                console.log('✅ Backend response status:', response.status);
                if (response.ok) {
                    const data = await response.json();
                    console.log('✅ Backend health check passed:', data);
                    setBackendConnected(true);
                    setError('');
                } else {
                    console.warn('❌ Backend returned non-OK status:', response.status);
                    setBackendConnected(false);
                    setError('Backend error. Status: ' + response.status);
                }
            } catch (err: any) {
                console.error('❌ Backend connection failed:', err.message);
                setBackendConnected(false);
                setError('Unable to connect to backend. Make sure port 5000 is running.');
            }
        };

        checkBackendConnection();
    }, []);

    const validateForm = (): boolean => {
        let isValid = true;
        setEmailError('');
        setPasswordError('');
        setError('');

        if (!email.trim()) {
            setEmailError('Email is required');
            isValid = false;
        } else if (!isValidEmail(email)) {
            setEmailError('Invalid email format');
            isValid = false;
        }

        if (!password) {
            setPasswordError('Password is required');
            isValid = false;
        } else if (password.length < MIN_PASSWORD_LENGTH) {
            setPasswordError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
            isValid = false;
        }

        return isValid;
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();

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

                    if (rememberMe) {
                        localStorage.setItem('remember_me', 'true');
                    }
                }
                onLogin(data.user);
            } else {
                setError(data.error || 'Incorrect email or password');
            }
        } catch (err) {
            setError('Connection failed. Please check your backend.');
        } finally {
            setLoading(false);
        }
    };

    const handleSocialLogin = (provider: string) => {
        alert(`${provider} login coming soon!`);
    };

    return (
        <div className="modern-crm-login-page">
            <div className="modern-login-container">
                {/* Left Section - Login Form */}
                <div className="modern-login-form-section">
                    <div className="modern-login-header">
                        <div className="modern-logo">
                            <div className="modern-logo-icon">🔐</div>
                        </div>
                    </div>

                    <div className="modern-form-content">
                        <h1 className="modern-login-title">Sign in</h1>
                        <p className="modern-login-subtitle">to access CRM</p>

                        {backendConnected === false && (
                            <div className="modern-alert modern-alert-warning">
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                                <span>⚠️ Backend not connected to http://localhost:5000</span>
                            </div>
                        )}

                        <form onSubmit={handleLogin} className="modern-login-form">
                            {/* Email Field */}
                            <div className="modern-form-group">
                                <label className="modern-form-label">Email address or mobile number</label>
                                <input
                                    type="email"
                                    className={`modern-form-input ${emailError ? 'modern-form-input-error' : ''}`}
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value);
                                        setEmailError('');
                                        setError('');
                                    }}
                                />
                                {emailError && <p className="modern-form-error">{emailError}</p>}
                            </div>

                            {/* Password Field */}
                            <div className="modern-form-group">
                                <label className="modern-form-label">Password</label>
                                <div className="modern-password-wrapper">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        className={`modern-form-input modern-password-input ${passwordError ? 'modern-form-input-error' : ''}`}
                                        placeholder="Enter your password"
                                        value={password}
                                        onChange={(e) => {
                                            setPassword(e.target.value);
                                            setPasswordError('');
                                            setError('');
                                        }}
                                    />
                                    <button
                                        type="button"
                                        className="modern-password-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? (
                                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                                                <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                                            </svg>
                                        ) : (
                                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-14-14zM10 3c-4.478 0-8.268 2.943-9.542 7 .846 2.501 2.944 4.627 5.542 5.638l-2.7 2.7a1 1 0 101.414 1.414l14-14a1 1 0 00-.707-1.707h-.004l-2.7 2.7C13.627 10.061 11.996 9 10 9c-1.996 0-3.627 1.061-4.542 2.644l-2.826-2.826C4.646 7.026 7.148 5.47 10 5.47c2.338 0 4.543.961 6.108 2.523l2.3-2.3a1 1 0 10-1.414-1.414L10 3z" clipRule="evenodd" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                                {passwordError && <p className="modern-form-error">{passwordError}</p>}
                            </div>

                            {/* Remember Me & Forgot Password */}
                            <div className="modern-form-options">
                                <label className="modern-checkbox-label">
                                    <input
                                        type="checkbox"
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                        className="modern-checkbox"
                                    />
                                    <span>Remember me</span>
                                </label>
                                <button
                                    type="button"
                                    className="modern-forgot-link"
                                    onClick={() => alert('Forgot Password coming soon!')}
                                >
                                    Forgot password?
                                </button>
                            </div>

                            {/* Error Message */}
                            {error && <p className="modern-form-error modern-form-error-general">{error}</p>}

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="modern-submit-btn"
                            >
                                {loading ? (
                                    <span className="modern-loading">
                                        <svg className="modern-spinner" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="modern-spinner-opacity" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="modern-spinner-path" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Signing in...
                                    </span>
                                ) : (
                                    'Sign in'
                                )}
                            </button>
                        </form>

                        {/* Social Login */}
                        <div className="modern-divider">
                            <span>or continue with</span>
                        </div>

                        <div className="modern-oauth-buttons">
                            <button
                                type="button"
                                className="modern-oauth-btn modern-oauth-google"
                                onClick={() => window.location.href = 'http://localhost:5000/api/users/auth/google'}
                            >
                                <svg className="modern-oauth-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                                </svg>
                                <span>Continue with Google</span>
                            </button>

                            <button
                                type="button"
                                className="modern-oauth-btn modern-oauth-linkedin"
                                onClick={() => window.location.href = 'http://localhost:5000/api/users/auth/linkedin'}
                            >
                                <svg className="modern-oauth-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" fill="#ffffff"/>
                                </svg>
                                <span>Continue with LinkedIn</span>
                            </button>
                        </div>

                        {/* Sign Up Link */}
                        <p className="modern-signup-link">
                            Don't have an account?{' '}
                            <button
                                type="button"
                                onClick={onSignUp}
                                className="modern-signup-btn"
                            >
                                Sign up now
                            </button>
                        </p>

                        {/* Security Info */}
                        <div className="modern-security-info">
                            <div className="modern-security-item">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 111.414 1.414L7.414 9l3.293 3.293a1 1 0 11-1.414 1.414l-4-4z" clipRule="evenodd" />
                                </svg>
                                <span>Secure login</span>
                            </div>
                            <div className="modern-security-item">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 111.414 1.414L7.414 9l3.293 3.293a1 1 0 11-1.414 1.414l-4-4z" clipRule="evenodd" />
                                </svg>
                                <span>JWT Auth</span>
                            </div>
                            <div className="modern-security-item">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 111.414 1.414L7.414 9l3.293 3.293a1 1 0 11-1.414 1.414l-4-4z" clipRule="evenodd" />
                                </svg>
                                <span>Encrypted (bcrypt)</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Section - Illustration Area */}
                <div className="modern-login-illustration-section">
                    <div className="modern-illustration-content">
                        {/* Fingerprint Icon Animation */}
                        <div className="modern-fingerprint-container">
                            <svg className="modern-fingerprint-icon" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                                <circle cx="50" cy="50" r="45" fill="none" stroke="#4F46E5" strokeWidth="2" opacity="0.2" />
                                <path d="M 50 10 Q 70 20 75 40 T 70 75" fill="none" stroke="#4F46E5" strokeWidth="3" strokeLinecap="round" />
                                <path d="M 50 10 Q 30 20 25 40 T 30 75" fill="none" stroke="#4F46E5" strokeWidth="3" strokeLinecap="round" />
                                <path d="M 50 20 L 50 80" stroke="#10B981" strokeWidth="2" strokeDasharray="5,5" opacity="0.6" />
                                <circle cx="50" cy="50" r="8" fill="#4F46E5" />
                            </svg>
                        </div>

                        {/* Business Characters Illustration */}
                        <div className="modern-characters-container">
                            <div className="modern-character modern-character-left">
                                <div className="modern-character-head">👤</div>
                                <div className="modern-character-body">
                                    <div className="modern-character-device">📱</div>
                                </div>
                            </div>
                            <div className="modern-character modern-character-right">
                                <div className="modern-character-head">👤</div>
                                <div className="modern-character-body">
                                    <div className="modern-character-device">💻</div>
                                </div>
                            </div>
                        </div>

                        {/* Text Section */}
                        <div className="modern-illustration-text">
                            <h2 className="modern-illustration-title">Passwordless sign-in</h2>
                            <p className="modern-illustration-description">
                                Move away from risky passwords and experience one-tap access. Download and install OneAuth.
                            </p>
                            <button className="modern-learn-more-btn">
                                Learn more
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            </button>
                        </div>

                        {/* Security Badges */}
                        <div className="modern-security-badges">
                            <div className="modern-badge">
                                <span className="modern-badge-icon">🔒</span>
                                <span className="modern-badge-text">Enterprise Security</span>
                            </div>
                            <div className="modern-badge">
                                <span className="modern-badge-icon">🛡️</span>
                                <span className="modern-badge-text">GDPR Compliant</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
