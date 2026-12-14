'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import 'moment/locale/es';
import { AdapterMoment } from '@mui/x-date-pickers/AdapterMoment';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Lenis from 'lenis';
import gsap from 'gsap';

import {
  AppSettings,
  clearAllStoredData,
  DEFAULT_SETTINGS,
  loadSettings,
  saveSettings,
  TimerMode,
} from '@/lib/settings';
import { TRANSLATIONS } from '@/lib/i18n';
import { parseLocalBirthIso } from '@/lib/timeEngine';
import { useHighPrecisionClock } from '@/hooks/useHighPrecisionClock';
import { MortalityBackground } from '@/components/MortalityBackground';
import { OnboardingCard } from '@/components/OnboardingCard';
import { HeroClock } from '@/components/HeroClock';
import { InsightsSection } from '@/components/InsightsSection';
import { SettingsDrawer } from '@/components/SettingsDrawer';
import { SessionTracker } from '@/components/SessionTracker';

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [systemPrefersDark, setSystemPrefersDark] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [zenMode, setZenMode] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  // Hydrate persisted settings safely on client mount
  useEffect(() => {
    const loaded = loadSettings();
    setSettings(loaded);

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    setSystemPrefersDark(media.matches);
    const onMediaChange = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    media.addEventListener('change', onMediaChange);

    setMounted(true);
    return () => media.removeEventListener('change', onMediaChange);
  }, []);

  const darkMode =
    settings.theme === 'dark' ||
    (settings.theme === 'system' && systemPrefersDark);

  // Sync HTML class & lang attribute
  useEffect(() => {
    if (!mounted) return;
    document.documentElement.classList.toggle('dark', darkMode);
    document.documentElement.lang = settings.language;
  }, [darkMode, settings.language, mounted]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const handleOnboardingComplete = useCallback(
    (birthIso: string, lifeExpectancy: number) => {
      updateSettings({ birthIso, lifeExpectancy });
    },
    [updateSettings]
  );

  const handleResetAll = useCallback(() => {
    clearAllStoredData();
    setZenMode(false);
    setSettings((prev) => {
      const reset: AppSettings = {
        ...DEFAULT_SETTINGS,
        theme: prev.theme,
        language: prev.language,
      };
      saveSettings(reset);
      return reset;
    });
  }, []);

  const birthDate = useMemo(
    () => parseLocalBirthIso(settings.birthIso),
    [settings.birthIso]
  );

  const { snapshot, refs: clockRefs } = useHighPrecisionClock({
    birthDate: mounted ? birthDate : null,
    calcMode: settings.calcMode,
    feb29Rule: settings.feb29Rule,
    lifeExpectancy: settings.lifeExpectancy,
    precision: settings.precision,
    showDecimalAge: settings.showDecimalAge,
  });

  // Smooth scrolling (Lenis) with proper rAF cleanup
  useEffect(() => {
    if (!mounted) return;
    const lenis = new Lenis({ smoothWheel: true });
    lenisRef.current = lenis;
    let rafId = 0;

    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [mounted]);

  const hasBirthDate = Boolean(birthDate);

  // Subtle GSAP entrance transition when toggling between Onboarding and Timer
  useEffect(() => {
    if (!mounted || !stageRef.current) return;
    const tween = gsap.fromTo(
      stageRef.current,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.85, ease: 'power3.out' }
    );
    return () => {
      tween.kill();
    };
  }, [mounted, hasBirthDate]);

  // Global keyboard shortcuts (Z for Zen, S for Settings, Esc to exit Zen)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape' && zenMode) {
        setZenMode(false);
      } else if ((e.key === 'z' || e.key === 'Z') && birthDate && !settingsOpen) {
        setZenMode((prev) => !prev);
      } else if ((e.key === 's' || e.key === 'S') && !zenMode) {
        setSettingsOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [birthDate, zenMode, settingsOpen]);

  const scrollToInsights = useCallback(() => {
    const el = document.getElementById('insights-section');
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -20 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const t = TRANSLATIONS[settings.language];

  const muiTheme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: darkMode ? 'dark' : 'light',
          primary: {
            main: darkMode ? '#f59e0b' : '#b45309',
          },
          background: {
            default: darkMode ? '#08080a' : '#f6f4ee',
            paper: darkMode ? '#141418' : '#ffffff',
          },
        },
        typography: {
          fontFamily: 'inherit',
        },
      }),
    [darkMode]
  );

  const toolbarBtnClass = `inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border backdrop-blur-xl transition-all duration-200 cursor-pointer ${
    darkMode
      ? 'bg-[#121216]/70 border-white/10 text-stone-200 hover:bg-white/10 hover:border-white/20'
      : 'bg-white/75 border-black/10 text-stone-800 hover:bg-black/5 hover:border-black/20'
  }`;

  return (
    <ThemeProvider theme={muiTheme}>
      <CssBaseline />
      <LocalizationProvider
        dateAdapter={AdapterMoment}
        adapterLocale={settings.language}
      >
        <main
          className={`relative min-h-screen w-full transition-colors duration-500 selection:bg-amber-500/30 ${
            darkMode
              ? 'bg-[#08080a] text-stone-100'
              : 'bg-[#f6f4ee] text-stone-900'
          }`}
        >
          {/* Animated Memento Mori Background */}
          <MortalityBackground
            preset={settings.backgroundPreset}
            intensity={settings.animationIntensity}
            darkMode={darkMode}
            lifePercent={snapshot?.insights.lifeProgress.percentLived ?? 0}
            pulseTrigger={snapshot?.tickCount ?? 0}
          />

          {/* TOP NAVIGATION BAR */}
          <header className="fixed top-0 left-0 right-0 z-40 px-4 sm:px-6 py-4 pointer-events-none">
            <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
              {/* Left: Mode Switcher Pill (when timer active and not in Zen mode) */}
              <div className="pointer-events-auto">
                {mounted && birthDate && !zenMode && (
                  <div
                    className={`inline-flex items-center p-1 rounded-2xl border backdrop-blur-xl ${
                      darkMode
                        ? 'bg-[#121216]/75 border-white/10'
                        : 'bg-white/75 border-black/10'
                    }`}
                  >
                    {(
                      [
                        { id: 'lived', label: t.toolbar.lived },
                        { id: 'remaining', label: t.toolbar.remaining },
                        { id: 'split', label: t.toolbar.split },
                      ] as { id: TimerMode; label: string }[]
                    ).map((mode) => {
                      const active = settings.timerMode === mode.id;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => updateSettings({ timerMode: mode.id })}
                          className={`px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                            active
                              ? darkMode
                                ? 'bg-amber-400/20 text-amber-300'
                                : 'bg-stone-900 text-white'
                              : darkMode
                              ? 'text-stone-400 hover:text-stone-100'
                              : 'text-stone-500 hover:text-stone-900'
                          }`}
                        >
                          {mode.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Right: Quick Actions */}
              <div className="pointer-events-auto flex items-center gap-2">
                {zenMode ? (
                  <button
                    type="button"
                    onClick={() => setZenMode(false)}
                    className={`${toolbarBtnClass} opacity-25 hover:opacity-100`}
                  >
                    {t.toolbar.exitZen}
                  </button>
                ) : (
                  <>
                    {/* Zen Mode Trigger */}
                    {mounted && birthDate && (
                      <button
                        type="button"
                        onClick={() => setZenMode(true)}
                        title={t.toolbar.zenMode}
                        aria-label={t.toolbar.zenMode}
                        className={`${toolbarBtnClass} hidden sm:inline-flex`}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M8 3H5a2 2 0 0 0-2 2v3" />
                          <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
                          <path d="M3 16v3a2 2 0 0 0 2 2h3" />
                          <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
                        </svg>
                        <span>Zen</span>
                      </button>
                    )}

                    {/* Quick Language Switcher */}
                    <button
                      type="button"
                      onClick={() =>
                        updateSettings({
                          language: settings.language === 'en' ? 'es' : 'en',
                        })
                      }
                      title={t.toolbar.switchLang}
                      aria-label={t.toolbar.switchLang}
                      className={`${toolbarBtnClass} font-mono uppercase`}
                    >
                      {settings.language}
                    </button>

                    {/* Quick Theme Switcher */}
                    <button
                      type="button"
                      onClick={() =>
                        updateSettings({ theme: darkMode ? 'light' : 'dark' })
                      }
                      title={t.toolbar.toggleTheme}
                      aria-label={t.toolbar.toggleTheme}
                      className={toolbarBtnClass}
                    >
                      {darkMode ? (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="12" cy="12" r="5" />
                          <line x1="12" y1="1" x2="12" y2="3" />
                          <line x1="12" y1="21" x2="12" y2="23" />
                          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                          <line x1="1" y1="12" x2="3" y2="12" />
                          <line x1="21" y1="12" x2="23" y2="12" />
                          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                        </svg>
                      ) : (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                        </svg>
                      )}
                    </button>

                    {/* Settings Gear Button */}
                    <button
                      type="button"
                      onClick={() => setSettingsOpen(true)}
                      title={t.toolbar.settings}
                      aria-label={t.toolbar.settings}
                      className={toolbarBtnClass}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="12" cy="12" r="3" />
                        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                      </svg>
                    </button>
                  </>
                )}
              </div>
            </div>
          </header>

          {/* MAIN CONTENT STAGE */}
          <div ref={stageRef} className="relative z-10 w-full">
            {!mounted ? (
              <div className="min-h-screen w-full" />
            ) : birthDate && snapshot ? (
              <>
                <HeroClock
                  snapshot={snapshot}
                  clockRefs={clockRefs}
                  timerMode={settings.timerMode}
                  calcMode={settings.calcMode}
                  precision={settings.precision}
                  showDecimalAge={settings.showDecimalAge}
                  lifeExpectancy={settings.lifeExpectancy}
                  darkMode={darkMode}
                  zenMode={zenMode}
                  t={t}
                  onScrollToInsights={scrollToInsights}
                />

                {!zenMode && (
                  <InsightsSection
                    insights={snapshot.insights}
                    lifeExpectancy={settings.lifeExpectancy}
                    language={settings.language}
                    darkMode={darkMode}
                    t={t}
                  />
                )}
              </>
            ) : (
              <OnboardingCard
                darkMode={darkMode}
                language={settings.language}
                defaultLifespan={settings.lifeExpectancy}
                t={t}
                onChangeLanguage={(language) => updateSettings({ language })}
                onComplete={handleOnboardingComplete}
              />
            )}
          </div>

          {/* CUMULATIVE SESSION ACTIVITY PILL */}
          {mounted && birthDate && (
            <SessionTracker darkMode={darkMode} hidden={zenMode} t={t} />
          )}

          {/* SETTINGS SLIDE-OVER DRAWER */}
          <SettingsDrawer
            open={settingsOpen}
            onClose={() => setSettingsOpen(false)}
            settings={settings}
            darkMode={darkMode}
            t={t}
            onUpdateSettings={updateSettings}
            onResetAll={handleResetAll}
          />
        </main>
      </LocalizationProvider>
    </ThemeProvider>
  );
}
