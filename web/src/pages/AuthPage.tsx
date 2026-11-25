import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AuthPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<'login' | 'signup'>(
    searchParams.get('mode') === 'signup' ? 'signup' : 'login'
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { login, signup, enterDemoMode } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }
    if (mode === 'signup' && password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    try {
      setLoading(true);
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        await signup(email.trim(), password, fullName.trim() || undefined);
      }
      navigate('/app');
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not reach the backend API. You can use Interactive Demo Mode below!';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = () => {
    enterDemoMode();
    navigate('/app');
  };

  return (
    <div className="min-h-[calc(100vh-72px)] flex items-center justify-center px-4 py-12">
      <div
        className="w-full max-w-md rounded-2xl border-2 p-8 space-y-6 shadow-sm"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }}>
            {mode === 'login' ? 'Welcome back' : 'Create your student account'}
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            {mode === 'login'
              ? 'Sign in to access your recordings, transcripts, and study notes.'
              : 'Private, accessible lecture notes built for Deaf & hard-of-hearing students.'}
          </p>
        </div>

        {/* Instant Demo Mode CTA */}
        <div
          className="p-4 rounded-xl border space-y-2.5"
          style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)' }}
        >
          <div className="flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--accent)' }}>
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            Want to explore right away?
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Launch the pre-populated Demo Workspace with sample lectures, transcript editor, AI
            study notes, flashcards, and export—no backend server required.
          </p>
          <button
            type="button"
            onClick={handleDemo}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold cursor-pointer touch-target"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
          >
            Launch Interactive Demo Workspace
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t" style={{ borderColor: 'var(--border)' }} />
          <span className="px-3 text-xs font-semibold uppercase" style={{ color: 'var(--text-muted)' }}>
            Or connect to API
          </span>
          <div className="flex-grow border-t" style={{ borderColor: 'var(--border)' }} />
        </div>

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-xl border flex items-start gap-2.5 text-sm font-medium"
            style={{
              backgroundColor: 'var(--danger-bg)',
              borderColor: 'var(--danger)',
              color: 'var(--danger)',
            }}
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label
                htmlFor="full-name"
                className="block text-sm font-semibold mb-1.5"
                style={{ color: 'var(--text-primary)' }}
              >
                Full Name (Optional)
              </label>
              <input
                id="full-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Jordan Rivera"
                className="w-full px-3.5 py-2.5 rounded-xl border text-base touch-target"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--border)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-semibold mb-1.5"
              style={{ color: 'var(--text-primary)' }}
            >
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@gallaudet.edu"
              className="w-full px-3.5 py-2.5 rounded-xl border text-base touch-target"
              style={{
                backgroundColor: 'var(--bg)',
                borderColor: 'var(--border)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-semibold mb-1.5"
              style={{ color: 'var(--text-primary)' }}
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full px-3.5 py-2.5 rounded-xl border text-base touch-target"
              style={{
                backgroundColor: 'var(--bg)',
                borderColor: 'var(--border)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl font-bold text-base cursor-pointer touch-target disabled:opacity-60"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Log In' : 'Create Account'}
          </button>
        </form>

        <div className="text-center text-sm" style={{ color: 'var(--text-muted)' }}>
          {mode === 'login' ? (
            <>
              New to SignNotes AI?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError(null);
                }}
                className="font-bold underline cursor-pointer"
                style={{ color: 'var(--accent)' }}
              >
                Sign Up
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                }}
                className="font-bold underline cursor-pointer"
                style={{ color: 'var(--accent)' }}
              >
                Log In
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
