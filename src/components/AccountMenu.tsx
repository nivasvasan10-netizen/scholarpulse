import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  FileText,
  LogOut,
  SlidersHorizontal,
  Waves,
} from 'lucide-react';
import type { UserProfile } from '../types/study';
import { getInitials } from '../utils/storage';

interface AccountMenuProps {
  user: UserProfile;
  motionEnabled: boolean;
  onGoWorkspace: () => void;
  onGoLibrary: () => void;
  onOpenProfile: () => void;
  onToggleMotion: () => void;
  onSignOut: () => void;
}

export function AccountMenu({
  user,
  motionEnabled,
  onGoWorkspace,
  onGoLibrary,
  onOpenProfile,
  onToggleMotion,
  onSignOut,
}: AccountMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const firstName = user.name.trim().split(/\s+/)[0] || user.name;

  return (
    <div className="relative shrink-0" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700/90 bg-white/80 dark:bg-slate-900/70 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        <span className="w-6 h-6 rounded-md bg-indigo-600/15 dark:bg-indigo-500/25 text-indigo-700 dark:text-indigo-300 font-display text-[11px] font-bold flex items-center justify-center shrink-0">
          {getInitials(user.name)}
        </span>
        <span className="hidden sm:inline text-[13px] font-medium text-slate-800 dark:text-slate-100 max-w-[96px] truncate">
          {firstName}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-lg py-1.5 z-50"
        >
          <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-slate-800">
            <p className="text-[13.5px] font-semibold text-slate-900 dark:text-slate-100 truncate">
              {user.name}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
            {user.department && (
              <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate mt-0.5">
                {user.department}
              </p>
            )}
          </div>

          <div className="py-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onGoWorkspace();
              }}
              className="w-full px-3.5 py-2 flex items-center gap-2.5 text-[13px] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors text-left"
            >
              <FileText className="w-4 h-4 text-slate-400" aria-hidden="true" />
              <span>Workspace</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onGoLibrary();
              }}
              className="w-full px-3.5 py-2 flex items-center gap-2.5 text-[13px] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors text-left"
            >
              <BookOpen className="w-4 h-4 text-slate-400" aria-hidden="true" />
              <span>Study Library</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onOpenProfile();
              }}
              className="w-full px-3.5 py-2 flex items-center gap-2.5 text-[13px] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors text-left"
            >
              <SlidersHorizontal className="w-4 h-4 text-slate-400" aria-hidden="true" />
              <span>Profile & Preferences</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={onToggleMotion}
              className="w-full px-3.5 py-2 flex items-center justify-between gap-2 text-[13px] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors text-left"
            >
              <span className="flex items-center gap-2.5">
                <Waves className="w-4 h-4 text-slate-400" aria-hidden="true" />
                <span>Background Motion</span>
              </span>
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {motionEnabled ? 'On' : 'Off'}
              </span>
            </button>
          </div>

          <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onSignOut();
              }}
              className="w-full px-3.5 py-2 flex items-center gap-2.5 text-[13px] font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors text-left"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
