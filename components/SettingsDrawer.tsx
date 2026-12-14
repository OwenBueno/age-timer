'use client';

import React, { useEffect, useState } from 'react';
import moment, { Moment } from 'moment';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { renderTimeViewClock } from '@mui/x-date-pickers/timeViewRenderers';
import { TranslationDictionary } from '@/lib/i18n';
import {
  AnimationIntensity,
  AppSettings,
  BackgroundPreset,
  Language,
  PrecisionMode,
  ThemeMode,
  TimerMode,
} from '@/lib/settings';
import {
  CalcMode,
  Feb29Rule,
  formatLocalBirthIso,
  parseLocalBirthIso,
} from '@/lib/timeEngine';

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  settings: AppSettings;
  darkMode: boolean;
  t: TranslationDictionary;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetAll: () => void;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  open,
  onClose,
  settings,
  darkMode,
  t,
  onUpdateSettings,
  onResetAll,
}) => {
  const [editDate, setEditDate] = useState<Moment | null>(null);
  const [editTime, setEditTime] = useState<Moment | null>(null);
  const [birthError, setBirthError] = useState<string | null>(null);
  const [birthSavedFlash, setBirthSavedFlash] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (!open) {
      setConfirmReset(false);
      setBirthError(null);
      return;
    }
    const parsed = parseLocalBirthIso(settings.birthIso);
    if (parsed) {
      const m = moment(parsed);
      setEditDate(m);
      setEditTime(m);
    }
  }, [open, settings.birthIso]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSaveBirth = () => {
    setBirthError(null);
    if (!editDate || !editDate.isValid()) {
      setBirthError(t.onboarding.errors.invalidDate);
      return;
    }
    if (editDate.year() < 1900) {
      setBirthError(t.onboarding.errors.tooOld);
      return;
    }
    const h = editTime?.isValid() ? editTime.hours() : 0;
    const min = editTime?.isValid() ? editTime.minutes() : 0;
    const nextDate = new Date(
      editDate.year(),
      editDate.month(),
      editDate.date(),
      h,
      min,
      0,
      0
    );
    if (nextDate.getTime() > Date.now()) {
      setBirthError(t.onboarding.errors.futureDate);
      return;
    }
    onUpdateSettings({ birthIso: formatLocalBirthIso(nextDate) });
    setBirthSavedFlash(true);
    setTimeout(() => setBirthSavedFlash(false), 2000);
  };

  const pillClass = (active: boolean) =>
    `px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
      active
        ? darkMode
          ? 'bg-amber-400/15 border-amber-400/50 text-amber-300'
          : 'bg-stone-900 border-stone-900 text-white'
        : darkMode
        ? 'bg-white/[0.03] border-white/10 text-stone-300 hover:bg-white/[0.07]'
        : 'bg-black/[0.03] border-black/10 text-stone-700 hover:bg-black/[0.06]'
    }`;

  const sectionHeading = `text-[11px] uppercase tracking-[0.2em] font-bold mb-3 ${
    darkMode ? 'text-amber-400/80' : 'text-amber-700'
  }`;
  const mutedText = darkMode ? 'text-stone-400' : 'text-stone-500';
  const dividerClass = `h-px my-6 ${darkMode ? 'bg-white/10' : 'bg-black/10'}`;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={t.settings.title}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel */}
      <aside
        data-lenis-prevent
        className={`relative z-10 w-full max-w-md h-full overflow-y-auto p-6 sm:p-7 border-l backdrop-blur-2xl transition-colors ${
          darkMode
            ? 'bg-[#0e0e12]/95 border-white/10 text-stone-100'
            : 'bg-[#faf9f5]/95 border-black/10 text-stone-900'
        }`}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold tracking-tight">{t.settings.title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.settings.close}
            className={`p-2 rounded-xl border transition-colors cursor-pointer ${
              darkMode
                ? 'border-white/10 hover:bg-white/10 text-stone-300'
                : 'border-black/10 hover:bg-black/5 text-stone-700'
            }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* LANGUAGE */}
        <div>
          <h3 className={sectionHeading}>{t.settings.sections.language}</h3>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { value: 'en', label: 'English (EN)' },
                { value: 'es', label: 'Español (ES)' },
              ] as { value: Language; label: string }[]
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onUpdateSettings({ language: opt.value })}
                className={pillClass(settings.language === opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className={dividerClass} />

        {/* APPEARANCE & ATMOSPHERE */}
        <div className="space-y-4">
          <h3 className={sectionHeading}>{t.settings.sections.appearance}</h3>

          <div>
            <div className="text-xs font-semibold mb-2">{t.settings.themeLabel}</div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { value: 'dark', label: t.settings.themes.dark },
                  { value: 'light', label: t.settings.themes.light },
                  { value: 'system', label: t.settings.themes.system },
                ] as { value: ThemeMode; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateSettings({ theme: opt.value })}
                  className={pillClass(settings.theme === opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold mb-2">{t.settings.bgPresetLabel}</div>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { value: 'hourglass', label: t.settings.bgPresets.hourglass },
                  { value: 'heartbeat', label: t.settings.bgPresets.heartbeat },
                  { value: 'rings', label: t.settings.bgPresets.rings },
                  { value: 'none', label: t.settings.bgPresets.none },
                ] as { value: BackgroundPreset; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateSettings({ backgroundPreset: opt.value })}
                  className={pillClass(settings.backgroundPreset === opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {settings.backgroundPreset !== 'none' && (
            <div>
              <div className="text-xs font-semibold mb-2">{t.settings.intensityLabel}</div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { value: 'subtle', label: t.settings.intensities.subtle },
                    { value: 'normal', label: t.settings.intensities.normal },
                    { value: 'vivid', label: t.settings.intensities.vivid },
                  ] as { value: AnimationIntensity; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onUpdateSettings({ animationIntensity: opt.value })}
                    className={pillClass(settings.animationIntensity === opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className={dividerClass} />

        {/* CLOCK & PRECISION */}
        <div className="space-y-4">
          <h3 className={sectionHeading}>{t.settings.sections.timer}</h3>

          <div>
            <div className="text-xs font-semibold mb-2">{t.settings.timerModeLabel}</div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { value: 'lived', label: t.toolbar.lived },
                  { value: 'remaining', label: t.toolbar.remaining },
                  { value: 'split', label: t.toolbar.split },
                ] as { value: TimerMode; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateSettings({ timerMode: opt.value })}
                  className={pillClass(settings.timerMode === opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold mb-2">{t.settings.precisionLabel}</div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { value: 'ms', label: t.settings.precisions.ms },
                  { value: 'cs', label: t.settings.precisions.cs },
                  { value: 's', label: t.settings.precisions.s },
                ] as { value: PrecisionMode; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateSettings({ precision: opt.value })}
                  className={pillClass(settings.precision === opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-start justify-between gap-3 cursor-pointer pt-1">
            <div>
              <div className="text-xs font-semibold">{t.settings.showDecimalLabel}</div>
              <div className={`text-[11px] mt-0.5 ${mutedText}`}>
                {t.settings.showDecimalHint}
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.showDecimalAge}
              onChange={(e) => onUpdateSettings({ showDecimalAge: e.target.checked })}
              className="mt-1 h-4 w-4 accent-amber-500 cursor-pointer"
            />
          </label>
        </div>

        <div className={dividerClass} />

        {/* CALENDAR & MORTALITY RULES */}
        <div className="space-y-4">
          <h3 className={sectionHeading}>{t.settings.sections.calendar}</h3>

          <div>
            <div className="text-xs font-semibold mb-2">{t.settings.calcModeLabel}</div>
            <div className="space-y-2">
              {(
                [
                  {
                    value: 'gregorian',
                    label: t.settings.calcModes.gregorian,
                    hint: t.settings.calcModes.gregorianHint,
                  },
                  {
                    value: 'solar',
                    label: t.settings.calcModes.solar,
                    hint: t.settings.calcModes.solarHint,
                  },
                ] as { value: CalcMode; label: string; hint: string }[]
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateSettings({ calcMode: opt.value })}
                  className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${
                    settings.calcMode === opt.value
                      ? darkMode
                        ? 'bg-amber-400/12 border-amber-400/50'
                        : 'bg-stone-900/5 border-stone-900'
                      : darkMode
                      ? 'bg-white/[0.02] border-white/10 hover:bg-white/[0.05]'
                      : 'bg-black/[0.02] border-black/10 hover:bg-black/[0.05]'
                  }`}
                >
                  <div className="text-xs font-semibold">{opt.label}</div>
                  <div className={`text-[11px] mt-0.5 ${mutedText}`}>{opt.hint}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold mb-1">{t.settings.feb29Label}</div>
            <div className={`text-[11px] mb-2 ${mutedText}`}>{t.settings.feb29Hint}</div>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { value: 'feb28', label: t.settings.feb29Options.feb28 },
                  { value: 'mar1', label: t.settings.feb29Options.mar1 },
                ] as { value: Feb29Rule; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateSettings({ feb29Rule: opt.value })}
                  className={pillClass(settings.feb29Rule === opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold mb-1">
              <span>{t.settings.lifespanLabel}</span>
              <span className="font-mono tabular-nums text-amber-500">
                {settings.lifeExpectancy} {t.onboarding.lifespanUnit}
              </span>
            </div>
            <div className={`text-[11px] mb-2 ${mutedText}`}>{t.settings.lifespanHint}</div>
            <input
              type="range"
              min={50}
              max={130}
              value={settings.lifeExpectancy}
              onChange={(e) =>
                onUpdateSettings({ lifeExpectancy: Number(e.target.value) })
              }
              className="w-full accent-amber-500 cursor-pointer"
            />
            <div
              className={`flex justify-between text-[10px] font-mono mt-1 ${mutedText}`}
            >
              <span>50</span>
              <span>130</span>
            </div>
          </div>
        </div>

        {/* BIRTH DETAILS & RESET */}
        {settings.birthIso && (
          <>
            <div className={dividerClass} />
            <div className="space-y-4 pb-8">
              <h3 className={sectionHeading}>{t.settings.sections.birthData}</h3>

              <div className="space-y-3">
                <DatePicker
                  label={t.onboarding.dateLabel}
                  value={editDate}
                  maxDate={moment()}
                  minDate={moment('1900-01-01')}
                  onChange={(val) => {
                    setEditDate(val);
                    setBirthError(null);
                  }}
                  slotProps={{ textField: { fullWidth: true, size: 'small' } }}
                />
                <TimePicker
                  label={t.onboarding.timeLabel}
                  value={editTime}
                  viewRenderers={{
                    hours: renderTimeViewClock,
                    minutes: renderTimeViewClock,
                    seconds: renderTimeViewClock,
                  }}
                  onChange={(val) => setEditTime(val)}
                  slotProps={{ textField: { fullWidth: true, size: 'small' } }}
                />

                {birthError && (
                  <p className="text-xs text-red-400 font-medium">{birthError}</p>
                )}

                <button
                  type="button"
                  onClick={handleSaveBirth}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    darkMode
                      ? 'bg-stone-100 text-stone-950 hover:bg-amber-400'
                      : 'bg-stone-900 text-white hover:bg-stone-700'
                  }`}
                >
                  {birthSavedFlash
                    ? `✓ ${t.settings.birthUpdated}`
                    : t.settings.updateBirthButton}
                </button>
              </div>

              <div className="pt-3">
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      darkMode
                        ? 'border-red-500/30 text-red-300 hover:bg-red-500/15'
                        : 'border-red-300 text-red-700 hover:bg-red-50'
                    }`}
                  >
                    {t.settings.resetButton}
                  </button>
                ) : (
                  <div
                    className={`p-3.5 rounded-xl border space-y-3 ${
                      darkMode
                        ? 'bg-red-500/10 border-red-500/30'
                        : 'bg-red-50 border-red-200'
                    }`}
                  >
                    <p className="text-xs font-medium">{t.settings.resetConfirmTitle}</p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onResetAll();
                          onClose();
                        }}
                        className="py-2 rounded-lg text-xs font-semibold bg-red-600 text-white hover:bg-red-500 cursor-pointer"
                      >
                        {t.settings.resetConfirmYes}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className={`py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                          darkMode
                            ? 'border-white/15 hover:bg-white/10'
                            : 'border-black/15 hover:bg-black/5'
                        }`}
                      >
                        {t.settings.resetConfirmCancel}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
};
