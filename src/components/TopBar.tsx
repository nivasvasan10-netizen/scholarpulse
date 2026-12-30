import { BookOpen, FileText, LogIn, Moon, Plus, Sun, Waves } from 'lucide-react';
import type { AppView, UserProfile } from '../types/study';
import { AccountMenu } from './AccountMenu';

interface TopBarProps {
  activeView: AppView;
  libraryCount: number;
  theme: 'light' | 'dark';
  motionEnabled: boolean;
  user: UserProfile | null;
  onChangeView: (view: AppView) => void;
  onNewSummary: () => void;
  onToggleTheme: () => void;
  onToggleMotion: () => void;
  onOpenProfile: () => void;
  onSignOut: () => void;
}

export function TopBar({
  activeView,
  libraryCount,
  theme,
  motionEnabled,
  user,
  onChangeView,
  onNewSummary,
  onToggleTheme,
  onToggleMotion,
  onOpenProfile,
  onSignOut,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-15 border-b border-slate-200/80 dark:border-slate-800/85 bg-white/82 dark:bg-[#0B0F19]/82 backdrop-blur-xl">
      <div className="h-full max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Brand Zone */}
        <button
          type="button"
          onClick={() => onChangeView('workspace')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-md"
          aria-label="ScholarPulse Home"
        >
          <span className="w-7 h-7 rounded-md bg-indigo-600 dark:bg-indigo-500 text-white flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-[1.03]">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 19.5V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14.5" />
              <path d="M7.5 12h2.2l1.6-3.2 2.2 6.4 1.6-3.2h1.9" />
            </svg>
          </span>
          <span className="font-display text-[17px] font-bold tracking-tight text-slate-900 dark:text-slate-100">
            ScholarPulse
          </span>
        </button>

        {/* Primary Nav Links */}
        <nav className="flex items-center gap-5 sm:gap-7 h-full" aria-label="Main navigation">
          <button
            type="button"
            onClick={() => onChangeView('workspace')}
            className={`relative h-full flex items-center gap-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              activeView === 'workspace'
                ? 'text-slate-900 dark:text-slate-100'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <FileText className="w-3.5 h-3.5 hidden sm:inline" aria-hidden="true" />
            <span>Workspace</span>
            {activeView === 'workspace' && (
              <span
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-indigo-600 dark:bg-indigo-400"
                aria-hidden="true"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => onChangeView('library')}
            className={`relative h-full flex items-center gap-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              activeView === 'library'
                ? 'text-slate-900 dark:text-slate-100'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 hidden sm:inline" aria-hidden="true" />
            <span>Library</span>
            {libraryCount > 0 && (
              <span className="font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500">
                {libraryCount}
              </span>
            )}
            {activeView === 'library' && (
              <span
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-indigo-600 dark:bg-indigo-400"
                aria-hidden="true"
              />
            )}
          </button>
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onNewSummary}
            aria-label="New Summary"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0B0F19]"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">New</span>
            <span className="hidden md:inline">Summary</span>
          </button>

          {/* Background Motion Toggle */}
          <button
            type="button"
            onClick={onToggleMotion}
            className={`hidden sm:inline-flex items-center justify-center w-8.5 h-8.5 rounded-md transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              motionEnabled
                ? 'text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10'
                : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80'
            }`}
            aria-label={`Motion: ${motionEnabled ? 'On' : 'Off'}. Click to toggle background animation.`}
            title={`Motion: ${motionEnabled ? 'On' : 'Off'}`}
          >
            <Waves className="w-4 h-4" aria-hidden="true" />
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center justify-center w-8.5 h-8.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/80 rounded-md transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          {/* Auth / Account Zone */}
          {user ? (
            <AccountMenu
              user={user}
              motionEnabled={motionEnabled}
              onGoWorkspace={() => onChangeView('workspace')}
              onGoLibrary={() => onChangeView('library')}
              onOpenProfile={onOpenProfile}
              onToggleMotion={onToggleMotion}
              onSignOut={onSignOut}
            />
          ) : (
            <button
              type="button"
              onClick={() => onChangeView('auth')}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-[13px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                activeView === 'auth'
                  ? 'border-indigo-300 dark:border-indigo-500/50 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                  : 'border-slate-200 dark:border-slate-700/90 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
