import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { SummaryDepth, UserProfile } from '../types/study';

interface ProfileModalProps {
  user: UserProfile;
  motionEnabled: boolean;
  onClose: () => void;
  onSaveProfile: (updates: {
    name: string;
    department: string;
    defaultDepth: SummaryDepth;
  }) => void;
  onToggleMotion: () => void;
}

const DEPTH_CHOICES: { value: SummaryDepth; label: string }[] = [
  { value: 'concise', label: 'Concise' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'detailed', label: 'Detailed' },
];

export function ProfileModal({
  user,
  motionEnabled,
  onClose,
  onSaveProfile,
  onToggleMotion,
}: ProfileModalProps) {
  const [name, setName] = useState(user.name);
  const [department, setDepartment] = useState(user.department);
  const [defaultDepth, setDefaultDepth] = useState<SummaryDepth>(user.defaultDepth);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return;
    onSaveProfile({
      name: name.trim(),
      department: department.trim() || 'General Studies',
      defaultDepth,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2
              id="profile-modal-title"
              className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              Profile & Preferences
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {user.email} · Local demo profile
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close preferences"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <label className="block">
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Display name
            </span>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-slate-700/80 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
            />
          </label>

          <label className="block">
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Department / Course
            </span>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="e.g., Biology & Pre-Med"
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#0B0F19] border border-slate-200 dark:border-slate-700/80 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
            />
          </label>

          <div>
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              Default Summary Depth
            </span>
            <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-[#0B0F19] border border-slate-200/70 dark:border-slate-800 rounded-lg">
              {DEPTH_CHOICES.map((choice) => (
                <button
                  key={choice.value}
                  type="button"
                  onClick={() => setDefaultDepth(choice.value)}
                  className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
                    defaultDepth === choice.value
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {choice.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0B0F19]">
            <div>
              <p className="text-[13px] font-medium text-slate-800 dark:text-slate-100">
                Live Background Motion
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ambient mesh & interactive study nodes
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={motionEnabled}
              onClick={onToggleMotion}
              className={`relative w-9 h-5 rounded-full transition-colors shrink-0 ${
                motionEnabled ? 'bg-indigo-600 dark:bg-indigo-500' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-150 ${
                  motionEnabled ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 rounded-lg transition-colors"
            >
              Save Preferences
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
