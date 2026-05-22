import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Activity, Mail, Lock, ShieldAlert, CheckCircle } from 'lucide-react';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleDemoCredentials = (role) => {
    if (role === 'patient') {
      // Create a default patient or register it. We can just fill out fields
      setEmail('patient@mediscan.ai');
      setPassword('password123');
    } else {
      // Seeded doctor hash password is 'password123'
      setEmail('sarah.connor@mediscan.ai');
      setPassword('password123');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!email || !password) {
      setFormError('Please fill out all fields.');
      return;
    }

    setLoading(true);
    try {
      const res = await login({ email, password });
      if (res.success) {
        setFormSuccess('Login successful! Redirecting...');
        setTimeout(() => {
          navigate('/dashboard');
        }, 1000);
      }
    } catch (err) {
      // If patient demo login failed because it doesn't exist, we can register them dynamically
      if (email === 'patient@mediscan.ai' && err.message.includes('Invalid')) {
        setFormError('Seeding demo patient account... please wait.');
        try {
          const api = require('../../services/api').default;
          // Register a mock patient
          await api.register({
            name: 'Demo Patient',
            email: 'patient@mediscan.ai',
            password: 'password123',
            age: 30,
            gender: 'Male',
            phone: '555-0199'
          });
          // Attempt login again
          const res = await login({ email: 'patient@mediscan.ai', password: 'password123' });
          if (res.success) {
            setFormSuccess('Demo Patient Registered & Logged in!');
            setTimeout(() => navigate('/dashboard'), 1000);
          }
        } catch (regErr) {
          setFormError('Demo seeding failed: ' + regErr.message);
        }
      } else {
        setFormError(err.message || 'Login failed. Please check credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-health-950 border border-health-500/30 text-health-400">
            <Activity className="h-6 w-6 animate-pulse" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-white">Log in to MediScan AI</h2>
          <p className="mt-2 text-sm text-slate-400">
            Or{' '}
            <Link to="/register" className="font-semibold text-health-400 hover:text-health-300">
              create a new account
            </Link>
          </p>
        </div>

        {/* Card */}
        <div className="glass-panel mt-8 rounded-2xl border border-white/10 p-8 shadow-glass">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {formError && (
              <div className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-950/20 p-3 text-sm text-red-400">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}
            
            {formSuccess && (
              <div className="flex items-center gap-2 rounded-lg border border-green-500/20 bg-green-950/20 p-3 text-sm text-green-400">
                <CheckCircle className="h-4 w-4 shrink-0 animate-bounce" />
                <span>{formSuccess}</span>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-slate-300">
                Email Address
              </label>
              <div className="relative mt-2">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="glass-input w-full rounded-xl py-3 pl-10 pr-4 text-sm"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-slate-300">
                Password
              </label>
              <div className="relative mt-2">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Lock className="h-4 w-4" />
                </span>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="glass-input w-full rounded-xl py-3 pl-10 pr-4 text-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-health-600 to-cyan-600 py-3.5 text-sm font-semibold text-white hover:from-health-500 hover:to-cyan-500 hover:shadow-glow-blue disabled:opacity-50 transition-all"
            >
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
              ) : (
                'Log In'
              )}
            </button>
          </form>

          {/* Seed helper for hackathon judges */}
          <div className="mt-8 border-t border-white/10 pt-6">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 text-center">
              💡 Hackathon Demo Seed Credentials
            </h4>
            <div className="flex gap-2 justify-center">
              <button
                onClick={() => handleDemoCredentials('patient')}
                className="rounded-lg border border-cyan-500/20 bg-cyan-950/15 px-3 py-1.5 text-xs text-cyan-300 hover:bg-cyan-900/20 transition-all"
              >
                Mock Patient Account
              </button>
              <button
                onClick={() => handleDemoCredentials('doctor')}
                className="rounded-lg border border-purple-500/20 bg-purple-950/15 px-3 py-1.5 text-xs text-purple-300 hover:bg-purple-900/20 transition-all"
              >
                Mock Doctor Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Login;
