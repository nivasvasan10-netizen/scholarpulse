import type { SavedStudyGuide, StoredAccount, UserProfile } from '../types/study';

const LIBRARY_STORAGE_KEY = 'scholarpulse_library_v1';
const THEME_STORAGE_KEY = 'scholarpulse_theme';
const MOTION_STORAGE_KEY = 'scholarpulse_motion';
const ACCOUNTS_STORAGE_KEY = 'scholarpulse_accounts_v1';
const SESSION_STORAGE_KEY = 'scholarpulse_session_v1';

export function loadSavedGuides(): SavedStudyGuide[] {
  try {
    const raw = localStorage.getItem(LIBRARY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as SavedStudyGuide[];
  } catch {
    return [];
  }
}

export function persistSavedGuides(guides: SavedStudyGuide[]): void {
  try {
    localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(guides));
  } catch {
    // Ignore quota or privacy mode errors gracefully
  }
}

export function loadThemePreference(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Default light
  }
  return 'light';
}

export function persistThemePreference(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore
  }
}

export function loadMotionPreference(): boolean {
  try {
    const saved = localStorage.getItem(MOTION_STORAGE_KEY);
    if (saved === 'off') return false;
    if (saved === 'on') return true;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
  } catch {
    // Default on
  }
  return true;
}

export function persistMotionPreference(enabled: boolean): void {
  try {
    localStorage.setItem(MOTION_STORAGE_KEY, enabled ? 'on' : 'off');
  } catch {
    // Ignore
  }
}

export function loadStoredAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as StoredAccount[];
  } catch {
    return [];
  }
}

export function persistStoredAccounts(accounts: StoredAccount[]): void {
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore
  }
}

export function loadSessionUser(): UserProfile | null {
  try {
    const fromLocal = localStorage.getItem(SESSION_STORAGE_KEY);
    if (fromLocal) return JSON.parse(fromLocal) as UserProfile;
    const fromSession = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (fromSession) return JSON.parse(fromSession) as UserProfile;
  } catch {
    return null;
  }
  return null;
}

export function persistSessionUser(user: UserProfile | null, rememberMe = true): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    if (!user) return;
    if (rememberMe) {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
    } else {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
    }
  } catch {
    // Ignore
  }
}

export async function hashPassword(password: string, salt = 'scholarpulse-local-v1'): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input);
    const buffer = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic non-crypto hash for restricted environments
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'S';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
