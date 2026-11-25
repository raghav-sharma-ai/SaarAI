import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, LogOut, Search, Sparkles, Video } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AccessibilityControls } from './AccessibilityControls';

export const Navbar: React.FC = () => {
  const { user, isDemo, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinkClass = (active: boolean) =>
    `inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-colors touch-target ${
      active ? 'underline underline-offset-4' : ''
    }`;

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md no-print"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--surface) 92%, transparent)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link
            to={user ? '/app' : '/'}
            className="flex items-center gap-2.5 font-extrabold text-lg tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            <span
              className="w-9 h-9 rounded-xl flex items-center justify-center shadow-sm"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
            >
              <Sparkles className="w-5 h-5" aria-hidden="true" />
            </span>
            <span>SignNotes AI</span>
            <span
              className="text-xs font-mono px-2 py-0.5 rounded-full border"
              style={{
                borderColor: 'var(--border)',
                color: 'var(--text-muted)',
                backgroundColor: 'var(--surface-elevated)',
              }}
            >
              v0.1
            </span>
          </Link>

          {user && (
            <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
              <Link
                to="/app"
                className={navLinkClass(location.pathname === '/app')}
                style={{ color: 'var(--text-primary)' }}
              >
                <Video className="w-4 h-4" aria-hidden="true" />
                Recordings
              </Link>
              <Link
                to="/app/search"
                className={navLinkClass(location.pathname === '/app/search')}
                style={{ color: 'var(--text-primary)' }}
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                Search
              </Link>
              <Link
                to="/"
                className={navLinkClass(location.pathname === '/')}
                style={{ color: 'var(--text-muted)' }}
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                About
              </Link>
            </nav>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <AccessibilityControls />

          {user ? (
            <div className="flex items-center gap-2">
              {isDemo && (
                <span
                  className="text-xs font-semibold px-2.5 py-1 rounded-full"
                  style={{
                    backgroundColor: 'var(--warning-bg)',
                    color: 'var(--warning)',
                  }}
                >
                  Demo Mode
                </span>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold border cursor-pointer touch-target"
                style={{
                  borderColor: 'var(--border)',
                  color: 'var(--text-primary)',
                  backgroundColor: 'var(--surface)',
                }}
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/auth"
                className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-semibold border touch-target"
                style={{
                  borderColor: 'var(--border)',
                  color: 'var(--text-primary)',
                  backgroundColor: 'var(--surface)',
                }}
              >
                Log In
              </Link>
              <Link
                to="/auth?mode=signup"
                className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-semibold touch-target"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-fg)',
                }}
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
