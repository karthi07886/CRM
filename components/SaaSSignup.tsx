import React, { useState } from 'react';
import '../saas-signup.css';

export const SaaSSignup: React.FC = () => {
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        fullName: '',
        workEmail: '',
        password: '',
        phone: '',
        countryCode: '+91',
        agreeToTerms: false
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
        setFormData(prev => ({ ...prev, [name]: val }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log('Form Submit:', formData);
        alert('Account creation started!');
    };

    return (
        <div className="saas-signup-container">
            <div className="saas-signup-card">
                <h1 className="saas-title">Get started with your<br />15-day free trial.</h1>

                <form className="saas-form" onSubmit={handleSubmit}>
                    <div className="saas-form-group">
                        <label className="saas-label">Full Name</label>
                        <div className="saas-input-wrapper">
                            <input
                                type="text"
                                name="fullName"
                                placeholder="John Doe"
                                className="saas-input"
                                value={formData.fullName}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="saas-form-group">
                        <label className="saas-label">Work Email</label>
                        <div className="saas-input-wrapper">
                            <input
                                type="email"
                                name="workEmail"
                                placeholder="john@company.com"
                                className="saas-input"
                                value={formData.workEmail}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="saas-form-group">
                        <label className="saas-label">Create Password</label>
                        <div className="saas-input-wrapper">
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                placeholder="••••••••"
                                className="saas-input"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                            <button
                                type="button"
                                className="saas-password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? (
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                                ) : (
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                                )}
                            </button>
                        </div>
                    </div>

                    <div className="saas-form-group">
                        <label className="saas-label">Phone Number</label>
                        <div className="saas-phone-group">
                            <select
                                name="countryCode"
                                className="saas-country-select"
                                value={formData.countryCode}
                                onChange={handleChange}
                            >
                                <option value="+91">🇮🇳 +91</option>
                                <option value="+1">🇺🇸 +1</option>
                                <option value="+44">🇬🇧 +44</option>
                            </select>
                            <input
                                type="tel"
                                name="phone"
                                placeholder="98765-43210"
                                className="saas-input"
                                value={formData.phone}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <span className="saas-helper-text">
                            It looks like you're in <strong>INDIA</strong> based on your IP.
                        </span>
                    </div>

                    <div className="saas-checkbox-group">
                        <input
                            type="checkbox"
                            name="agreeToTerms"
                            id="terms"
                            className="saas-checkbox"
                            checked={formData.agreeToTerms}
                            onChange={handleChange}
                            required
                        />
                        <label htmlFor="terms" className="saas-checkbox-label">
                            I agree to the <a href="#" className="saas-link">Terms of Service</a> and <a href="#" className="saas-link">Privacy Policy</a>.
                        </label>
                    </div>

                    <button type="submit" className="saas-submit-btn">
                        Get Started
                    </button>
                </form>

                <div className="saas-divider">
                    <span>Or, Create a new account now</span>
                </div>

                <div className="saas-social-buttons">
                    <button className="saas-social-btn google">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" /></svg>
                        Sign in with Google
                    </button>
                    <button className="saas-social-btn linkedin">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" /></svg>
                        Sign in with LinkedIn
                    </button>
                </div>
            </div>
        </div>
    );
};
