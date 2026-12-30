import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  RotateCw,
} from 'lucide-react';
import type { StoredAccount, UserProfile } from '../types/study';
import {
  hashPassword,
  loadStoredAccounts,
  persistStoredAccounts,
} from '../utils/storage';

type AuthMode = 'signin' | 'signup' | 'forgot';

interface AuthViewProps {
  guestGuideCount: number;
  onAuthSuccess: (user: UserProfile, rememberMe: boolean, migrateGuestGuides: boolean) => void;
  onContinueAsGuest: () => void;
  onNotify: (message: string, tone: 'success' | 'info' | 'error') => void;
}

export function AuthView({
  guestGuideCount,
  onAuthSuccess,
  onContinueAsGuest,
  onNotify,
}: AuthViewProps) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [migrateGuest, setMigrateGuest] = useState(guestGuideCount > 0);
  const [error, setError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Interactive right-side flashcard preview
  const [previewFlipped, setPreviewFlipped] = useState(false);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setResetSuccess(null);
    setPassword('');
    setNewPassword('');
    setShowPassword(false);
  };

  const validateEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!validateEmail(normalizedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      await new Promise((r) => setTimeout(r, 320));
      const accounts = loadStoredAccounts();
      const match = accounts.find((a) => a.profile.email.toLowerCase() === normalizedEmail);
      if (!match) {
        setError('No local account found for that email. Create an account to get started.');
        return;
      }

      const candidateHash = await hashPassword(password);
      if (match.passwordHash !== candidateHash) {
        setError('Incorrect password. Try again or use Forgot password to reset it.');
        return;
      }

      onAuthSuccess(match.profile, rememberMe, migrateGuest);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const cleanDept = department.trim();

    if (cleanName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!validateEmail(normalizedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Choose a password with at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      await new Promise((r) => setTimeout(r, 360));
      const accounts = loadStoredAccounts();
      const exists = accounts.some((a) => a.profile.email.toLowerCase() === normalizedEmail);
      if (exists) {
        setError('An account with that email already exists in this browser. Please sign in.');
        return;
      }

      const profile: UserProfile = {
        id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: cleanName,
        email: normalizedEmail,
        department: cleanDept || 'General Studies',
        defaultDepth: 'balanced',
        provider: 'local',
        createdAt: new Date().toISOString(),
      };

      const passwordHash = await hashPassword(password);
      const nextAccounts: StoredAccount[] = [...accounts, { profile, passwordHash }];
      persistStoredAccounts(nextAccounts);

      onAuthSuccess(profile, rememberMe, migrateGuest);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResetSuccess(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!validateEmail(normalizedEmail)) {
      setError('Please enter the email address associated with your account.');
      return;
    }
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      await new Promise((r) => setTimeout(r, 300));
      const accounts = loadStoredAccounts();
      const idx = accounts.findIndex((a) => a.profile.email.toLowerCase() === normalizedEmail);
      if (idx === -1) {
        setError('No local account matches that email address.');
        return;
      }

      const updatedHash = await hashPassword(newPassword);
      const nextAccounts = [...accounts];
      nextAccounts[idx] = { ...nextAccounts[idx], passwordHash: updatedHash };
      persistStoredAccounts(nextAccounts);

      setResetSuccess('Password updated locally. You can now sign in with your new password.');
      setNewPassword('');
      onNotify('Demo password updated', 'success');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleDemo = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      await new Promise((r) => setTimeout(r, 360));
      const accounts = loadStoredAccounts();
      const demoEmail = 'student.demo@scholarpulse.edu';
      const existing = accounts.find((a) => a.profile.email === demoEmail);
      if (existing) {
        onAuthSuccess(existing.profile, rememberMe, migrateGuest);
        return;
      }

      const profile: UserProfile = {
        id: 'usr-google-demo',
        name: 'Maya Lin',
        email: demoEmail,
        department: 'Biology & Pre-Med',
        defaultDepth: 'balanced',
        provider: 'google-demo',
        createdAt: new Date().toISOString(),
      };
      const passwordHash = await hashPassword('google-demo-local');
      persistStoredAccounts([...accounts, { profile, passwordHash }]);
      onAuthSuccess(profile, rememberMe, migrateGuest);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 flex items-center">
      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 items-stretch">
        {/* LEFT PANEL: Sign In / Create Account Card */}
        <section
          aria-label="Authentication"
          className="bg-white/90 dark:bg-[#111827]/88 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-sm"
        >
          <div className="space-y-6">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                Local Demo Account
              </p>
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {mode === 'signin' && 'Welcome back'}
                {mode === 'signup' && 'Create your study profile'}
                {mode === 'forgot' && 'Reset local password'}
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {mode === 'signin' &&
                  'Sign in to label your saved guides and keep your preferred summary settings.'}
                {mode === 'signup' &&
                  'Accounts are stored locally in this browser so you can organize guides without a backend.'}
                {mode === 'forgot' &&
                  'Enter your local account email to set a new password right inside this browser.'}
              </p>
            </div>

            {mode !== 'forgot' && (
              <div
                role="tablist"
                aria-label="Auth mode"
                className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/70 dark:border-slate-800"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signin'}
                  onClick={() => switchMode('signin')}
                  className={`py-2 text-xs font-semibold rounded-md transition-colors ${
                    mode === 'signin'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signup'}
                  onClick={() => switchMode('signup')}
                  className={`py-2 text-xs font-semibold rounded-md transition-colors ${
                    mode === 'signup'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Create Account
                </button>
              </div>
            )}

            {/* Inline error or reset confirmation */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3 rounded-lg bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-xs text-red-700 dark:text-red-300"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {resetSuccess && (
              <div
                role="status"
                className="flex items-start gap-2.5 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-300"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{resetSuccess}</span>
              </div>
            )}

            {/* FORMS */}
            {mode === 'signin' && (
              <form onSubmit={handleSignIn} className="space-y-4">
                <label className="block">
                  <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Email address
                  </span>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@university.edu"
                    className="w-full px-3.5 py-2 text-sm bg-slate-50/80 dark:bg-[#0B0F19] border border-slate-200 dark:border-slate-700/80 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                  />
                </label>

                <label className="block">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      Password
                    </span>
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-3.5 pr-10 py-2 text-sm bg-slate-50/80 dark:bg-[#0B0F19] border border-slate-200 dark:border-slate-700/80 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </label>

                <div className="flex flex-col gap-2">
                  <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-3.5 h-3.5 rounded border-slate-300 dark:border-slate-600 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>Remember me on this device</span>
                  </label>

                  {guestGuideCount > 0 && (
                    <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={migrateGuest}
                        onChange={(e) => setMigrateGuest(e.target.checked)}
                        className="w-3.5 h-3.5 rounded border-slate-300 dark:border-slate-600 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>
                        Keep my <span className="font-mono tabular-nums">{guestGuideCount}</span> guest{' '}
                        {guestGuideCount === 1 ? 'guide' : 'guides'} in this account
                      </span>
                    </label>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 disabled:opacity-60 rounded-lg transition-colors"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>
            )}

            {mode === 'signup' && (
              <form onSubmit={handleSignUp} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Full name
                    </span>
                    <input
                      type="text"
                      required
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="w-full px-3 py-2 text-sm bg-slate-50/80 dark:bg-[#0B0F19] border border-slate-200 dark:border-slate-700/80 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                    />
                  </label>

                  <label className="block">
                    <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      Department / Course
                    </span>
                    <input
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="e.g., Biology"
                      className="w-full px-3 py-2 text-sm bg-slate-50/80 dark:bg-[#0B0F19] border border-slate-200 dark:border-slate-700/80 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Email address
                  </span>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@university.edu"
                    className="w-full px-3 py-2 text-sm bg-slate-50/80 dark:bg-[#0B0F19] border border-slate-200 dark:border-slate-700/80 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Password <span className="text-slate-400 font-normal">(min 6 chars)</span>
                  </span>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a password"
                      className="w-full pl-3 pr-10 py-2 text-sm bg-slate-50/80 dark:bg-[#0B0F19] border border-slate-200 dark:border-slate-700/80 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </label>

                {guestGuideCount > 0 && (
                  <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={migrateGuest}
                      onChange={(e) => setMigrateGuest(e.target.checked)}
                      className="w-3.5 h-3.5 rounded border-slate-300 dark:border-slate-600 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span>
                      Keep my <span className="font-mono tabular-nums">{guestGuideCount}</span> guest{' '}
                      {guestGuideCount === 1 ? 'guide' : 'guides'} in this account
                    </span>
                  </label>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 disabled:opacity-60 rounded-lg transition-colors"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Creating account...</span>
                    </>
                  ) : (
                    <>
                      <span>Create Account</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>
            )}

            {mode === 'forgot' && (
              <form onSubmit={handleForgotReset} className="space-y-4">
                <label className="block">
                  <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Account email
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@university.edu"
                    className="w-full px-3.5 py-2 text-sm bg-slate-50/80 dark:bg-[#0B0F19] border border-slate-200 dark:border-slate-700/80 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    New password <span className="text-slate-400 font-normal">(min 6 chars)</span>
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Set a new password"
                    className="w-full px-3.5 py-2 text-sm bg-slate-50/80 dark:bg-[#0B0F19] border border-slate-200 dark:border-slate-700/80 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                  />
                </label>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 disabled:opacity-60 rounded-lg transition-colors"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Updating...</span>
                    </>
                  ) : (
                    <span>Update Password</span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Back to Sign In</span>
                </button>
              </form>
            )}
          </div>

          {/* Secondary Auth Options */}
          {mode !== 'forgot' && (
            <div className="pt-5 mt-5 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleGoogleDemo}
                className="w-full py-2 px-4 inline-flex items-center justify-center gap-2.5 text-[13px] font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0B0F19] border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/80 rounded-lg transition-colors"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span>Continue with Google (Demo)</span>
              </button>

              <button
                type="button"
                onClick={onContinueAsGuest}
                className="w-full py-2 px-4 text-[13px] font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 rounded-lg transition-colors"
              >
                Continue as Guest
              </button>
            </div>
          )}
        </section>

        {/* RIGHT PANEL: Live Interactive Study Guide Preview */}
        <section
          aria-label="Live study guide preview"
          className="hidden lg:flex flex-col justify-between p-7 rounded-2xl border border-slate-200/75 dark:border-slate-800/80 bg-white/55 dark:bg-[#0F172A]/55 backdrop-blur-xl shadow-sm"
        >
          <div className="space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Biology 101 · Balanced</span>
                <span className="font-mono tabular-nums">Live Preview</span>
              </div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
                Cellular Respiration & ATP Production
              </h2>
            </div>

            {/* Summary Snippet */}
            <div className="p-4 rounded-xl bg-white/85 dark:bg-[#111827]/85 border border-slate-200/80 dark:border-slate-800 space-y-2">
              <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                Executive Summary
              </p>
              <p className="text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-300">
                Eukaryotic cells extract usable chemical energy from glucose through three coupled
                stages—glycolysis, the citric acid cycle, and oxidative phosphorylation—capturing
                approximately 30–32 ATP while regenerating electron carriers.
              </p>
            </div>

            {/* Sample Key Term Highlight */}
            <div className="p-4 rounded-xl bg-white/85 dark:bg-[#111827]/85 border border-slate-200/80 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-md bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30">
                  Proton Motive Force
                </span>
                <span className="text-[11px] text-slate-400 dark:text-slate-500">Key Term</span>
              </div>
              <p className="text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
                Electrochemical H⁺ gradient built across the inner mitochondrial membrane that
                drives ATP synthesis through ATP synthase.
              </p>
            </div>

            {/* Interactive Flipping Flashcard Preview */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="font-medium">Interactive Flashcard</span>
                <span>Click card to flip</span>
              </div>

              <div className="perspective-1200">
                <button
                  type="button"
                  onClick={() => setPreviewFlipped((prev) => !prev)}
                  className="relative w-full h-[146px] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-xl block"
                >
                  <div
                    className={`relative w-full h-full preserve-3d transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      previewFlipped ? 'rotate-y-180' : ''
                    }`}
                  >
                    {/* Front */}
                    <div className="absolute inset-0 backface-hidden rounded-xl bg-white/95 dark:bg-[#161F33]/95 border border-slate-200 dark:border-slate-700 p-4 flex flex-col justify-between">
                      <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                        Question · Conceptual
                      </span>
                      <p className="font-display text-[15px] font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                        Why does FADH₂ yield fewer ATP molecules than NADH during oxidative phosphorylation?
                      </p>
                      <span className="inline-flex items-center gap-1 text-[11px] text-indigo-600 dark:text-indigo-400">
                        <RotateCw className="w-3 h-3" aria-hidden="true" />
                        Flip to check answer
                      </span>
                    </div>

                    {/* Back */}
                    <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-xl bg-indigo-50/90 dark:bg-[#141A2E]/95 border border-indigo-200 dark:border-indigo-500/40 p-4 flex flex-col justify-between">
                      <span className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                        Answer
                      </span>
                      <p className="text-[13px] leading-relaxed text-slate-800 dark:text-slate-100">
                        FADH₂ donates electrons at Complex II instead of Complex I, pumping fewer
                        protons into the intermembrane space.
                      </p>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <RotateCw className="w-3 h-3" aria-hidden="true" />
                        Click to return
                      </span>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>

          <div className="pt-5 mt-5 border-t border-slate-200/70 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Grounded in your lecture notes</span>
            <span className="font-mono tabular-nums">No login required</span>
          </div>
        </section>
      </div>
    </main>
  );
}
