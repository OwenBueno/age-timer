import {
  CalcMode,
  Feb29Rule,
  formatLocalBirthIso,
  parseLocalBirthIso,
} from './timeEngine';

export type ThemeMode = 'dark' | 'light' | 'system';
export type Language = 'en' | 'es';
export type TimerMode = 'lived' | 'remaining' | 'split';
export type PrecisionMode = 'ms' | 'cs' | 's';
export type BackgroundPreset = 'hourglass' | 'heartbeat' | 'rings' | 'none';
export type AnimationIntensity = 'subtle' | 'normal' | 'vivid';

export interface AppSettings {
  birthIso: string | null;
  theme: ThemeMode;
  language: Language;
  timerMode: TimerMode;
  calcMode: CalcMode;
  feb29Rule: Feb29Rule;
  precision: PrecisionMode;
  showDecimalAge: boolean;
  lifeExpectancy: number;
  backgroundPreset: BackgroundPreset;
  animationIntensity: AnimationIntensity;
}

export const SETTINGS_STORAGE_KEY = 'ageTimer.settings.v1';
export const SESSION_STORAGE_KEY = 'ageTimer.sessionSeconds.v1';

export const DEFAULT_SETTINGS: AppSettings = {
  birthIso: null,
  theme: 'dark',
  language: 'en',
  timerMode: 'lived',
  calcMode: 'gregorian',
  feb29Rule: 'feb28',
  precision: 'ms',
  showDecimalAge: true,
  lifeExpectancy: 80,
  backgroundPreset: 'hourglass',
  animationIntensity: 'normal',
};

/**
 * Migrates legacy `loggedDate` ("YYYY-M-D-H-m-s" with 0-indexed month) to local ISO format.
 */
function migrateLegacyBirthDate(raw: string | null): string | null {
  if (!raw) return null;
  const parts = raw.split('-');
  if (parts.length < 3) return null;

  const year = parseInt(parts[0], 10);
  const month0 = parseInt(parts[1], 10);
  const day = parseInt(parts[2], 10);
  const hour = parts[3] ? parseInt(parts[3], 10) : 0;
  const minute = parts[4] ? parseInt(parts[4], 10) : 0;
  const second = parts[5] ? parseInt(parts[5], 10) : 0;

  if (isNaN(year) || isNaN(month0) || isNaN(day) || year < 1900) return null;
  const date = new Date(
    year,
    month0,
    day,
    isNaN(hour) ? 0 : hour,
    isNaN(minute) ? 0 : minute,
    isNaN(second) ? 0 : second,
    0
  );
  if (isNaN(date.getTime()) || date.getTime() > Date.now()) return null;
  return formatLocalBirthIso(date);
}

/**
 * Migrates legacy `totalTime` ("y-m-d-h-m-s") into cumulative seconds.
 */
export function loadSessionSeconds(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const saved = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (saved !== null) {
      const parsed = Number(saved);
      if (Number.isFinite(parsed) && parsed >= 0) return Math.floor(parsed);
    }

    const legacy = window.localStorage.getItem('totalTime');
    if (legacy) {
      const parts = legacy.split('-').map((n) => parseInt(n, 10) || 0);
      const seconds =
        (parts[0] || 0) * 365 * 86400 +
        (parts[1] || 0) * 30 * 86400 +
        (parts[2] || 0) * 86400 +
        (parts[3] || 0) * 3600 +
        (parts[4] || 0) * 60 +
        (parts[5] || 0);
      if (seconds > 0) {
        window.localStorage.setItem(SESSION_STORAGE_KEY, String(seconds));
        return seconds;
      }
    }
  } catch {
    // Ignore storage access errors
  }
  return 0;
}

export function saveSessionSeconds(seconds: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SESSION_STORAGE_KEY, String(Math.max(0, Math.floor(seconds))));
  } catch {
    // Ignore storage access errors
  }
}

export function loadSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;

  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppSettings>;
      const validBirthIso =
        parsed.birthIso && parseLocalBirthIso(parsed.birthIso) ? parsed.birthIso : null;
      const lifeExpectancy =
        typeof parsed.lifeExpectancy === 'number' &&
        parsed.lifeExpectancy >= 50 &&
        parsed.lifeExpectancy <= 120
          ? Math.round(parsed.lifeExpectancy)
          : DEFAULT_SETTINGS.lifeExpectancy;

      return {
        ...DEFAULT_SETTINGS,
        ...parsed,
        birthIso: validBirthIso,
        lifeExpectancy,
      };
    }

    // First run on v1: migrate legacy keys + detect system preferences
    const legacyBirth = migrateLegacyBirthDate(window.localStorage.getItem('loggedDate'));
    const legacyDark = window.localStorage.getItem('darkMode');
    let theme: ThemeMode = 'system';
    if (legacyDark !== null) {
      theme = legacyDark === 'true' ? 'dark' : 'light';
    } else if (window.matchMedia?.('(prefers-color-scheme: light)').matches) {
      theme = 'light';
    } else {
      theme = 'dark';
    }

    const browserLang = navigator.language?.toLowerCase() ?? 'en';
    const language: Language = browserLang.startsWith('es') ? 'es' : 'en';
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const migrated: AppSettings = {
      ...DEFAULT_SETTINGS,
      birthIso: legacyBirth,
      theme,
      language,
      backgroundPreset: prefersReducedMotion ? 'none' : 'hourglass',
    };

    saveSettings(migrated);
    return migrated;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage access errors
  }
}

export function clearAllStoredData(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SETTINGS_STORAGE_KEY);
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    window.localStorage.removeItem('loggedDate');
    window.localStorage.removeItem('totalTime');
    window.localStorage.removeItem('darkMode');
  } catch {
    // Ignore storage access errors
  }
}
