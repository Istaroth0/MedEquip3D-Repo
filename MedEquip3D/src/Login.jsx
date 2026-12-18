import React, { useState } from 'react';
import './Login.css';

const Login = ({ onSwitchToSignUp, onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(''); // State for invalid login feedback

  const handleSubmit = (e) => {
    e.preventDefault();

    // Temporary hardcoded credentials
    const VALID_EMAIL = 'admin@medequip.com';
    const VALID_PASSWORD = 'admin123';

    if (email === VALID_EMAIL && password === VALID_PASSWORD) {
      setError('');
      console.log('Login successful!');
      if (onLoginSuccess) {
        onLoginSuccess();
      }
    } else {
      setError('Invalid email or password. Try admin@medequip.com / admin123');
    }
  };

  return (
    <div className="login-page">
      {/* Left Green Panel */}
      <div className="login-banner"></div>

      {/* Right Form Container */}
      <div className="login-form-section">
        <div className="login-form-wrapper">
          <h1 className="login-title">Login</h1>
          <p className="login-subtitle">
            Don&apos;t have an account?{' '}
            <button
              type="button"
              onClick={onSwitchToSignUp}
              className="green-link link-button"
            >
              Sign up here &gt;
            </button>
          </p>

          {/* Show error message if credentials don't match */}
          {error && (
            <p style={{ color: '#dc2626', fontSize: '0.9rem', marginBottom: '1rem' }}>
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="input-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                placeholder="admin@medequip.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <div className="forgot-password-wrapper">
                <a href="/forgot-password" className="green-link small-link">
                  Forgot password?
                </a>
              </div>
            </div>

            <button type="submit" className="btn-primary">
              Log in
            </button>
          </form>

          <div className="divider">
            <span>OR</span>
          </div>

          <button type="button" className="btn-google">
            Sign in with Google
          </button>

          <p className="terms-text">
            By continuing, you agree to our{' '}
            <a href="/terms" className="bold-link">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="/privacy" className="bold-link">
              Privacy Policy
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;