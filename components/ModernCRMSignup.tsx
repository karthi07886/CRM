import React, { useState, useEffect, useRef, useCallback } from 'react';
import '../modern-crm-signup.css';

interface ModernCRMSignupProps {
    onSignUp: (user: any) => void;
    onBackToLogin: () => void;
}

const API_BASE = 'http://localhost:5000';

// Validation regex patterns
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const nameRegex = /^[a-zA-Z\s]{3,}$/;
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

interface ValidationErrors {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
}

interface FieldStatus {
    fullName: 'idle' | 'validating' | 'valid' | 'invalid';
    email: 'idle' | 'validating' | 'valid' | 'invalid';
    phone: 'idle' | 'validating' | 'valid' | 'invalid';
    password: 'idle' | 'valid' | 'invalid';
    confirmPassword: 'idle' | 'valid' | 'invalid';
}

export const ModernCRMSignup: React.FC<ModernCRMSignupProps> = ({ onSignUp, onBackToLogin }) => {
    // Form State
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // UI State
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [generalError, setGeneralError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    // Validation State
    const [errors, setErrors] = useState<ValidationErrors>({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
    });

    const [fieldStatus, setFieldStatus] = useState<FieldStatus>({
        fullName: 'idle',
        email: 'idle',
        phone: 'idle',
        password: 'idle',
        confirmPassword: 'idle',
    });

    // Debounce timers
    const debounceTimers = useRef<{ [key: string]: NodeJS.Timeout }>({});

    // Password Strength Calculation
    const calculatePasswordStrength = (pwd: string): { strength: 'weak' | 'medium' | 'strong'; score: number } => {
        let score = 0;
        if (pwd.length >= 8) score++;
        if (pwd.length >= 12) score++;
        if (/[a-z]/.test(pwd)) score++;
        if (/[A-Z]/.test(pwd)) score++;
        if (/\d/.test(pwd)) score++;
        if (/[@$!%*?&]/.test(pwd)) score++;

        if (score <= 2) return { strength: 'weak', score };
        if (score <= 4) return { strength: 'medium', score };
        return { strength: 'strong', score };
    };

    // Format Phone Number: 123-456-7890
    const formatPhoneNumber = (value: string): string => {
        const cleaned = value.replace(/\D/g, '');
        if (cleaned.length <= 3) return cleaned;
        if (cleaned.length <= 6) return `${cleaned.slice(0, 3)}-${cleaned.slice(3)}`;
        return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6, 10)}`;
    };

    // Validate Full Name
    const validateFullName = useCallback((value: string) => {
        if (!value.trim()) {
            setErrors((prev) => ({ ...prev, fullName: 'Full name is required' }));
            setFieldStatus((prev) => ({ ...prev, fullName: 'invalid' }));
            return;
        }

        if (value.length < 3) {
            setErrors((prev) => ({ ...prev, fullName: 'Minimum 3 characters required' }));
            setFieldStatus((prev) => ({ ...prev, fullName: 'invalid' }));
            return;
        }

        if (!nameRegex.test(value)) {
            setErrors((prev) => ({ ...prev, fullName: 'Only alphabets and spaces allowed' }));
            setFieldStatus((prev) => ({ ...prev, fullName: 'invalid' }));
            return;
        }

        setErrors((prev) => ({ ...prev, fullName: '' }));
        setFieldStatus((prev) => ({ ...prev, fullName: 'valid' }));
    }, []);

    // Validate Email with API call
    const validateEmail = useCallback(async (value: string) => {
        if (!value.trim()) {
            setErrors((prev) => ({ ...prev, email: 'Email is required' }));
            setFieldStatus((prev) => ({ ...prev, email: 'invalid' }));
            return;
        }

        if (!emailRegex.test(value)) {
            setErrors((prev) => ({ ...prev, email: 'Invalid email format' }));
            setFieldStatus((prev) => ({ ...prev, email: 'invalid' }));
            return;
        }

        // Start checking availability
        setFieldStatus((prev) => ({ ...prev, email: 'validating' }));
        setErrors((prev) => ({ ...prev, email: 'Checking availability...' }));

        // Simulate API call with 1.5s delay
        try {
            const response = await new Promise<boolean>((resolve) => {
                setTimeout(() => {
                    // Simulate: specific emails are taken
                    const takenEmails = ['admin@company.com', 'test@example.com', 'user@example.com'];
                    resolve(!takenEmails.includes(value.toLowerCase()));
                }, 1500);
            });

            if (response) {
                setErrors((prev) => ({ ...prev, email: 'Email available ✓' }));
                setFieldStatus((prev) => ({ ...prev, email: 'valid' }));
            } else {
                setErrors((prev) => ({ ...prev, email: 'Email already taken' }));
                setFieldStatus((prev) => ({ ...prev, email: 'invalid' }));
            }
        } catch (err) {
            setErrors((prev) => ({ ...prev, email: 'Error checking email' }));
            setFieldStatus((prev) => ({ ...prev, email: 'invalid' }));
        }
    }, []);

    // Debounced email validation
    const handleEmailChange = (value: string) => {
        setEmail(value);
        if (debounceTimers.current.email) {
            clearTimeout(debounceTimers.current.email);
        }
        debounceTimers.current.email = setTimeout(() => {
            validateEmail(value);
        }, 800);
    };

    // Validate Phone
    const validatePhone = useCallback((value: string) => {
        const cleaned = value.replace(/\D/g, '');

        if (!cleaned) {
            setErrors((prev) => ({ ...prev, phone: 'Phone number is required' }));
            setFieldStatus((prev) => ({ ...prev, phone: 'invalid' }));
            return;
        }

        if (cleaned.length !== 10) {
            setErrors((prev) => ({ ...prev, phone: 'Phone number must be 10 digits' }));
            setFieldStatus((prev) => ({ ...prev, phone: 'invalid' }));
            return;
        }

        setErrors((prev) => ({ ...prev, phone: '' }));
        setFieldStatus((prev) => ({ ...prev, phone: 'valid' }));
    }, []);

    const handlePhoneChange = (value: string) => {
        const formatted = formatPhoneNumber(value);
        setPhone(formatted);
        validatePhone(formatted);
    };

    // Validate Password
    const handlePasswordChange = (value: string) => {
        setPassword(value);

        if (!value) {
            setErrors((prev) => ({ ...prev, password: 'Password is required' }));
            setFieldStatus((prev) => ({ ...prev, password: 'invalid' }));
        } else if (value.length < 8) {
            setErrors((prev) => ({ ...prev, password: 'Minimum 8 characters required' }));
            setFieldStatus((prev) => ({ ...prev, password: 'invalid' }));
        } else if (!passwordRegex.test(value)) {
            setErrors((prev) => ({
                ...prev,
                password: 'Must include uppercase, lowercase, number, and special character',
            }));
            setFieldStatus((prev) => ({ ...prev, password: 'invalid' }));
        } else {
            setErrors((prev) => ({ ...prev, password: '' }));
            setFieldStatus((prev) => ({ ...prev, password: 'valid' }));
        }

        // Re-validate confirm password if it exists
        if (confirmPassword) {
            if (confirmPassword !== value) {
                setErrors((prev) => ({ ...prev, confirmPassword: 'Passwords do not match' }));
                setFieldStatus((prev) => ({ ...prev, confirmPassword: 'invalid' }));
            } else {
                setErrors((prev) => ({ ...prev, confirmPassword: '' }));
                setFieldStatus((prev) => ({ ...prev, confirmPassword: 'valid' }));
            }
        }
    };

    // Validate Confirm Password
    const handleConfirmPasswordChange = (value: string) => {
        setConfirmPassword(value);

        if (!value) {
            setErrors((prev) => ({ ...prev, confirmPassword: 'Please confirm password' }));
            setFieldStatus((prev) => ({ ...prev, confirmPassword: 'invalid' }));
        } else if (value !== password) {
            setErrors((prev) => ({ ...prev, confirmPassword: 'Passwords do not match' }));
            setFieldStatus((prev) => ({ ...prev, confirmPassword: 'invalid' }));
        } else {
            setErrors((prev) => ({ ...prev, confirmPassword: '' }));
            setFieldStatus((prev) => ({ ...prev, confirmPassword: 'valid' }));
        }
    };

    // Debounced full name validation
    const handleFullNameChange = (value: string) => {
        setFullName(value);
        if (debounceTimers.current.fullName) {
            clearTimeout(debounceTimers.current.fullName);
        }
        debounceTimers.current.fullName = setTimeout(() => {
            validateFullName(value);
        }, 500);
    };

    const handleSignUp = async (e: React.FormEvent) => {
        e.preventDefault();
        setGeneralError('');
        setSuccessMessage('');

        // Validate all fields before submit
        if (
            fieldStatus.fullName !== 'valid' ||
            fieldStatus.email !== 'valid' ||
            fieldStatus.phone !== 'valid' ||
            fieldStatus.password !== 'valid' ||
            fieldStatus.confirmPassword !== 'valid'
        ) {
            setGeneralError('Please fix all validation errors before signing up');
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(`${API_BASE}/api/users/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    name: fullName,
                    email,
                    phone,
                    password,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setSuccessMessage('Account created successfully! Redirecting...');
                setTimeout(() => {
                    onSignUp(data.user);
                }, 1500);
            } else {
                setGeneralError(data.error || 'Failed to create account');
            }
        } catch (err) {
            setGeneralError('Connection failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const passwordStrength = calculatePasswordStrength(password);

    return (
        <div className="modern-crm-signup-page">
            <div className="modern-signup-container">
                {/* Left Section - Illustration */}
                <div className="modern-signup-illustration-section">
                    <div className="modern-signup-illustration-content">
                        <div className="modern-signup-icon">📝</div>
                        <h2 className="modern-signup-illustration-title">Join Our Platform</h2>
                        <p className="modern-signup-illustration-description">
                            Create your account and start managing your business with our enterprise CRM platform.
                        </p>

                        <div className="modern-signup-features">
                            <div className="modern-feature-item">
                                <span className="modern-feature-icon">✓</span>
                                <span className="modern-feature-text">Advanced CRM Management</span>
                            </div>
                            <div className="modern-feature-item">
                                <span className="modern-feature-icon">✓</span>
                                <span className="modern-feature-text">Real-time Analytics</span>
                            </div>
                            <div className="modern-feature-item">
                                <span className="modern-feature-icon">✓</span>
                                <span className="modern-feature-text">24/7 Support</span>
                            </div>
                            <div className="modern-feature-item">
                                <span className="modern-feature-icon">✓</span>
                                <span className="modern-feature-text">Secure & Encrypted</span>
                            </div>
                        </div>

                        <div className="modern-signup-testimonial">
                            <p className="modern-testimonial-text">
                                "This CRM has transformed how we manage our sales pipeline. Highly recommended!"
                            </p>
                            <p className="modern-testimonial-author">— Sarah Johnson, CEO</p>
                        </div>
                    </div>
                </div>

                {/* Right Section - Form */}
                <div className="modern-signup-form-section">
                    <div className="modern-signup-header">
                        <h1 className="modern-signup-title">Create Account</h1>
                        <p className="modern-signup-subtitle">Join thousands of happy users</p>
                    </div>

                    {generalError && <div className="modern-alert modern-alert-error">{generalError}</div>}
                    {successMessage && <div className="modern-alert modern-alert-success">{successMessage}</div>}

                    <form onSubmit={handleSignUp} className="modern-signup-form">
                        {/* Full Name */}
                        <div className="modern-form-group">
                            <label className="modern-form-label">Full Name</label>
                            <div className={`modern-form-input-wrapper ${fieldStatus.fullName}`}>
                                <input
                                    type="text"
                                    className="modern-form-input"
                                    placeholder="John Doe"
                                    value={fullName}
                                    onChange={(e) => handleFullNameChange(e.target.value)}
                                    disabled={loading}
                                />
                                {fieldStatus.fullName === 'valid' && <span className="modern-input-icon">✓</span>}
                                {fieldStatus.fullName === 'invalid' && <span className="modern-input-icon">✕</span>}
                            </div>
                            {errors.fullName && <p className="modern-form-error">{errors.fullName}</p>}
                        </div>

                        {/* Email */}
                        <div className="modern-form-group">
                            <label className="modern-form-label">Email Address</label>
                            <div className={`modern-form-input-wrapper ${fieldStatus.email}`}>
                                <input
                                    type="email"
                                    className="modern-form-input"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => handleEmailChange(e.target.value)}
                                    disabled={loading}
                                />
                                {fieldStatus.email === 'validating' && <span className="modern-input-spinner">⟳</span>}
                                {fieldStatus.email === 'valid' && <span className="modern-input-icon">✓</span>}
                                {fieldStatus.email === 'invalid' && <span className="modern-input-icon">✕</span>}
                            </div>
                            {errors.email && <p className="modern-form-error">{errors.email}</p>}
                        </div>

                        {/* Phone Number */}
                        <div className="modern-form-group">
                            <label className="modern-form-label">Phone Number</label>
                            <div className={`modern-form-input-wrapper ${fieldStatus.phone}`}>
                                <input
                                    type="tel"
                                    className="modern-form-input"
                                    placeholder="123-456-7890"
                                    value={phone}
                                    onChange={(e) => handlePhoneChange(e.target.value)}
                                    disabled={loading}
                                    maxLength={12}
                                />
                                {fieldStatus.phone === 'valid' && <span className="modern-input-icon">✓</span>}
                                {fieldStatus.phone === 'invalid' && <span className="modern-input-icon">✕</span>}
                            </div>
                            {errors.phone && <p className="modern-form-error">{errors.phone}</p>}
                        </div>

                        {/* Password */}
                        <div className="modern-form-group">
                            <label className="modern-form-label">Create Password</label>
                            <div className={`modern-form-input-wrapper ${fieldStatus.password}`}>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    className="modern-form-input"
                                    placeholder="Enter a strong password"
                                    value={password}
                                    onChange={(e) => handlePasswordChange(e.target.value)}
                                    disabled={loading}
                                />
                                <button
                                    type="button"
                                    className="modern-password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                    disabled={loading}
                                >
                                    {showPassword ? '👁️' : '👁️‍🗨️'}
                                </button>
                            </div>

                            {/* Password Strength Indicator */}
                            {password && (
                                <div className="modern-password-strength">
                                    <div className="modern-strength-bar">
                                        <div
                                            className={`modern-strength-fill modern-strength-${passwordStrength.strength}`}
                                            style={{ width: `${(passwordStrength.score / 6) * 100}%` }}
                                        ></div>
                                    </div>
                                    <span
                                        className={`modern-strength-text modern-strength-text-${passwordStrength.strength}`}
                                    >
                                        {passwordStrength.strength.charAt(0).toUpperCase() + passwordStrength.strength.slice(1)} password
                                    </span>
                                </div>
                            )}

                            {errors.password && <p className="modern-form-error">{errors.password}</p>}

                            {/* Password Requirements */}
                            <div className="modern-password-requirements">
                                <p className="modern-requirements-title">Requirements:</p>
                                <ul className="modern-requirements-list">
                                    <li className={password.length >= 8 ? 'met' : ''}>
                                        <span>✓</span> Minimum 8 characters
                                    </li>
                                    <li className={/[A-Z]/.test(password) ? 'met' : ''}>
                                        <span>✓</span> Uppercase letter
                                    </li>
                                    <li className={/[a-z]/.test(password) ? 'met' : ''}>
                                        <span>✓</span> Lowercase letter
                                    </li>
                                    <li className={/\d/.test(password) ? 'met' : ''}>
                                        <span>✓</span> Number
                                    </li>
                                    <li className={/[@$!%*?&]/.test(password) ? 'met' : ''}>
                                        <span>✓</span> Special character (@$!%*?&)
                                    </li>
                                </ul>
                            </div>
                        </div>

                        {/* Confirm Password */}
                        <div className="modern-form-group">
                            <label className="modern-form-label">Confirm Password</label>
                            <div className={`modern-form-input-wrapper ${fieldStatus.confirmPassword}`}>
                                <input
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    className="modern-form-input"
                                    placeholder="Re-enter your password"
                                    value={confirmPassword}
                                    onChange={(e) => handleConfirmPasswordChange(e.target.value)}
                                    disabled={loading}
                                />
                                <button
                                    type="button"
                                    className="modern-password-toggle"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    disabled={loading}
                                >
                                    {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                                </button>
                            </div>
                            {errors.confirmPassword && <p className="modern-form-error">{errors.confirmPassword}</p>}
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading || Object.values(fieldStatus).some((s) => s === 'invalid')}
                            className="modern-signup-btn"
                        >
                            {loading ? (
                                <span className="modern-loading">
                                    <svg className="modern-spinner" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="modern-spinner-opacity" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="modern-spinner-path" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Creating account...
                                </span>
                            ) : (
                                'Create Account'
                            )}
                        </button>
                    </form>

                    {/* Back to Login Link */}
                    <p className="modern-back-to-login">
                        Already have an account?{' '}
                        <button type="button" onClick={onBackToLogin} className="modern-login-link">
                            Sign in
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};
