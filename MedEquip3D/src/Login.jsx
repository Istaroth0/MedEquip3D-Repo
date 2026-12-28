import React, { useState } from 'react';
import { supabase } from './supabaseClient';
import './instructorsCSS/Login.css';

const TEMP_ACCOUNTS = {
  'instructor@medequip.com': {
    password: 'instructor123',
    role: 'instructor',
    user: {
      id: 'temp-instructor',
      email: 'instructor@medequip.com',
      user_metadata: { full_name: 'Temp Instructor' },
    },
  },
  'admin@medequip.com': {
    password: 'admin123',
    role: 'admin',
    user: {
      id: 'temp-admin',
      email: 'admin@medequip.com',
      user_metadata: { full_name: 'Temp Admin' },
    },
  },
};

const Login = ({ onSwitchToSignUp, onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Email & Password Login (Role-based via Supabase profiles table)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Temporary role-locked credentials (remove once Supabase auth/profiles are ready)
    const normalizedEmail = email.trim().toLowerCase();
    const tempAccount = TEMP_ACCOUNTS[normalizedEmail];
    if (tempAccount) {
      setLoading(false);
      if (password !== tempAccount.password) {
        setError('Invalid email or password.');
        return;
      }
      if (onLoginSuccess) {
        onLoginSuccess(tempAccount.user, tempAccount.role);
      }
      return;
    }

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (authError) {
      setLoading(false);
      setError(authError.message);
      return;
    }

    if (data?.user) {
      // Kunin ang role ng user mula sa profiles table
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .maybeSingle();

      setLoading(false);

      if (profileError) {
        setError('Could not fetch user role: ' + profileError.message);
        return;
      }

      const userRole = profile?.role || 'instructor';

      if (onLoginSuccess) {
        onLoginSuccess(data.user, userRole);
      }
    } else {
      setLoading(false);
    }
  };

  // Google OAuth Login / Sign-Up (Role will be handled in main.jsx on session load)
  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);

    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });

    if (oauthError) {
      setError(oauthError.message);
      setLoading(false);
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

          {/* Show error message if login fails */}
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

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Logging in...' : 'Log in'}
            </button>
          </form>

          <div className="divider">
            <span>OR</span>
          </div>

          <button
            type="button"
            className="btn-google"
            onClick={handleGoogleLogin}
            disabled={loading}
          >
            {loading ? 'Loading...' : 'Sign in with Google'}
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