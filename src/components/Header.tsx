import React, { useState } from 'react';
import { LogIn, Menu, Moon, Sun, User as UserIcon, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PageRoute } from '../types/image';

interface HeaderProps {
  currentRoute: PageRoute;
  isDark: boolean;
  onToggleTheme: () => void;
  onNavigate: (route: PageRoute, sectionId?: string) => void;
  onTriggerUpload: () => void;
  onOpenAccount: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentRoute,
  isDark,
  onToggleTheme,
  onNavigate,
  onTriggerUpload,
  onOpenAccount,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, authReady, isAdmin, isSigningIn, signInWithGoogle } = useAuth();

  const handleLinkClick = (route: PageRoute, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(route, sectionId);
  };

  const handleAuthAction = () => {
    setMobileMenuOpen(false);
    if (user) {
      onOpenAccount();
    } else {
      void signInWithGoogle();
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#090D16]/90">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home', 'home');
          }}
          className="font-display flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:text-slate-50"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="text-blue-600 dark:text-blue-500 shrink-0"
          >
            <rect
              x="3"
              y="3"
              width="18"
              height="18"
              rx="4"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M8 12V8H12M16 12V16H12"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>CrispScale</span>
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('home', 'home');
            }}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-slate-950 hover:underline hover:underline-offset-8 dark:hover:text-white ${
              currentRoute === 'home'
                ? 'text-slate-950 font-semibold dark:text-white'
                : ''
            }`}
          >
            Home
          </a>
          <a
            href="#features"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('home', 'features');
            }}
            className="whitespace-nowrap shrink-0 py-1 transition-colors hover:text-slate-950 hover:underline hover:underline-offset-8 dark:hover:text-white"
          >
            Features
          </a>
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('about');
            }}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-slate-950 hover:underline hover:underline-offset-8 dark:hover:text-white ${
              currentRoute === 'about'
                ? 'text-slate-950 font-semibold underline underline-offset-8 dark:text-white'
                : ''
            }`}
          >
            About
          </a>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('contact');
            }}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-slate-950 hover:underline hover:underline-offset-8 dark:hover:text-white ${
              currentRoute === 'contact'
                ? 'text-slate-950 font-semibold underline underline-offset-8 dark:text-white'
                : ''
            }`}
          >
            Contact
          </a>
          {isAdmin && (
            <a
              href="#admin"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('admin');
              }}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-blue-600 hover:underline hover:underline-offset-8 dark:hover:text-blue-400 ${
                currentRoute === 'admin'
                  ? 'text-blue-600 font-semibold underline underline-offset-8 dark:text-blue-400'
                  : ''
              }`}
            >
              Admin
            </a>
          )}
        </nav>

        {/* Zone 3: Theme Switch, Account, and Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {authReady && (
            <button
              type="button"
              disabled={isSigningIn}
              onClick={handleAuthAction}
              className="hidden sm:inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 whitespace-nowrap shrink-0 disabled:opacity-60 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {user ? (
                <>
                  <UserIcon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <span className="max-w-[110px] truncate">
                    {user.displayName?.split(' ')[0] || 'Account'}
                  </span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>{isSigningIn ? 'Signing in...' : 'Sign In'}</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onTriggerUpload();
            }}
            className="hidden sm:inline-flex h-10 items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            Resize Image
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 md:hidden dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile"
          className="border-t border-slate-200 bg-white px-4 py-3 md:hidden dark:border-slate-800 dark:bg-[#090D16]"
        >
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => handleLinkClick('home', 'home')}
              className="flex h-11 items-center rounded-lg px-3 text-left text-sm font-medium text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('home', 'features')}
              className="flex h-11 items-center rounded-lg px-3 text-left text-sm font-medium text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('about')}
              className="flex h-11 items-center rounded-lg px-3 text-left text-sm font-medium text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => handleLinkClick('contact')}
              className="flex h-11 items-center rounded-lg px-3 text-left text-sm font-medium text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
            >
              Contact
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => handleLinkClick('admin')}
                className="flex h-11 items-center rounded-lg px-3 text-left text-sm font-semibold text-blue-600 hover:bg-slate-100 dark:text-blue-400 dark:hover:bg-slate-900"
              >
                Admin Panel
              </button>
            )}
            {authReady && (
              <button
                type="button"
                onClick={handleAuthAction}
                className="flex h-11 items-center gap-2 rounded-lg px-3 text-left text-sm font-medium text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900"
              >
                {user ? (
                  <>
                    <UserIcon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <span>Account ({user.displayName?.split(' ')[0] || 'Signed in'})</span>
                  </>
                ) : (
                  <>
                    <LogIn className="h-4 w-4" />
                    <span>Sign In with Google</span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onTriggerUpload();
              }}
              className="mt-2 flex h-11 items-center justify-center rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Browse Images
            </button>
          </div>
        </nav>
      )}
    </header>
  );
};
