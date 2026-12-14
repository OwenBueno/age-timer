'use client';

import React, { useState } from 'react';
import moment, { Moment } from 'moment';
import Button from '@mui/material/Button';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { renderTimeViewClock } from '@mui/x-date-pickers/timeViewRenderers';
import { TranslationDictionary } from '@/lib/i18n';
import { formatLocalBirthIso, isLeapYear } from '@/lib/timeEngine';

interface OnboardingCardProps {
  darkMode: boolean;
  defaultLifespan: number;
  t: TranslationDictionary;
  onComplete: (birthIso: string, lifeExpectancy: number) => void;
}

export const OnboardingCard: React.FC<OnboardingCardProps> = ({
  darkMode,
  defaultLifespan,
  t,
  onComplete,
}) => {
  const [selectedDate, setSelectedDate] = useState<Moment | null>(null);
  const [selectedTime, setSelectedTime] = useState<Moment | null>(null);
  const [lifespan, setLifespan] = useState<number>(defaultLifespan);
  const [error, setError] = useState<string | null>(null);

  const selectedYear = selectedDate?.isValid() ? selectedDate.year() : null;
  const bornInLeapYear = selectedYear !== null && isLeapYear(selectedYear);
  const bornOnLeapDay =
    selectedDate?.isValid() &&
    selectedDate.month() === 1 &&
    selectedDate.date() === 29;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!selectedDate) {
      setError(t.onboarding.errors.missingDate);
      return;
    }
    if (!selectedDate.isValid()) {
      setError(t.onboarding.errors.invalidDate);
      return;
    }

    const year = selectedDate.year();
    if (year < 1900) {
      setError(t.onboarding.errors.tooOld);
      return;
    }

    const hour = selectedTime?.isValid() ? selectedTime.hours() : 0;
    const minute = selectedTime?.isValid() ? selectedTime.minutes() : 0;

    const birthDate = new Date(
      year,
      selectedDate.month(),
      selectedDate.date(),
      hour,
      minute,
      0,
      0
    );

    if (isNaN(birthDate.getTime())) {
      setError(t.onboarding.errors.invalidDate);
      return;
    }
    if (birthDate.getTime() > Date.now()) {
      setError(t.onboarding.errors.futureDate);
      return;
    }

    const clampedLifespan = Math.max(50, Math.min(120, Math.round(lifespan || 80)));
    onComplete(formatLocalBirthIso(birthDate), clampedLifespan);
  };

  const pickerTextFieldSx = {
    '& .MuiInputLabel-root': {
      fontSize: '0.75rem',
      fontWeight: 600,
      textTransform: 'uppercase',
      letterSpacing: '0.12em',
      color: darkMode ? '#a8a29e' : '#78716c',
    },
    '& .MuiInputBase-root': {
      fontSize: '1.1rem',
      fontWeight: 500,
      padding: '10px 0',
      borderBottom: `1px solid ${darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)'}`,
      color: darkMode ? '#f5f5f4' : '#1c1917',
    },
  };

  return (
    <section className="flex flex-col items-center justify-center min-h-screen w-full px-4 sm:px-6 pt-20 pb-12 relative z-10">
      <div className="flex flex-col items-center w-full max-w-md">
        <span
          className={`text-[11px] uppercase tracking-[0.35em] font-semibold mb-3 ${
            darkMode ? 'text-amber-400/80' : 'text-amber-700'
          }`}
        >
          Memento Mori
        </span>
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-3 text-center">
          {t.appName}
        </h1>
        <p
          className={`text-sm sm:text-base mb-10 text-center max-w-sm leading-relaxed ${
            darkMode ? 'text-stone-400' : 'text-stone-600'
          }`}
        >
          {t.onboarding.subtitle}
        </p>

        <form
          onSubmit={handleSubmit}
          className={`w-full space-y-6 p-7 sm:p-9 rounded-[28px] border backdrop-blur-xl transition-colors duration-500 ${
            darkMode
              ? 'bg-[#111114]/80 border-white/10 shadow-[0_24px_80px_rgba(0,0,0,0.65)]'
              : 'bg-white/80 border-black/10 shadow-[0_24px_64px_rgba(0,0,0,0.08)]'
          }`}
        >
          <div className="space-y-5">
            <DatePicker
              label={t.onboarding.dateLabel}
              value={selectedDate}
              maxDate={moment()}
              minDate={moment('1900-01-01')}
              onChange={(val) => {
                setSelectedDate(val);
                if (error) setError(null);
              }}
              slotProps={{
                textField: {
                  fullWidth: true,
                  variant: 'standard',
                  InputProps: { disableUnderline: true },
                  sx: pickerTextFieldSx,
                },
              }}
            />

            {/* Instant Leap Year / Leap Day Feedback */}
            {(bornOnLeapDay || bornInLeapYear) && (
              <div
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border ${
                  darkMode
                    ? 'bg-amber-500/10 border-amber-400/25 text-amber-300'
                    : 'bg-amber-50 border-amber-200 text-amber-800'
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                <span>
                  {bornOnLeapDay
                    ? t.onboarding.leapDayBadge
                    : t.onboarding.leapYearBadge}
                </span>
              </div>
            )}

            <div>
              <TimePicker
                label={t.onboarding.timeLabel}
                value={selectedTime}
                viewRenderers={{
                  hours: renderTimeViewClock,
                  minutes: renderTimeViewClock,
                  seconds: renderTimeViewClock,
                }}
                onChange={(val) => setSelectedTime(val)}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    variant: 'standard',
                    InputProps: { disableUnderline: true },
                    sx: pickerTextFieldSx,
                  },
                }}
              />
              <p
                className={`text-[11px] mt-1.5 ${
                  darkMode ? 'text-stone-500' : 'text-stone-400'
                }`}
              >
                {t.onboarding.timeHint}
              </p>
            </div>

            {/* Expected Lifespan quick control */}
            <div className="pt-2">
              <div className="flex items-center justify-between text-xs mb-2">
                <label
                  htmlFor="onboarding-lifespan"
                  className={`uppercase tracking-[0.12em] font-semibold ${
                    darkMode ? 'text-stone-400' : 'text-stone-500'
                  }`}
                >
                  {t.onboarding.lifespanLabel}
                </label>
                <span className="font-mono font-semibold tabular-nums">
                  {lifespan} {t.onboarding.lifespanUnit}
                </span>
              </div>
              <input
                id="onboarding-lifespan"
                type="range"
                min={50}
                max={115}
                value={lifespan}
                onChange={(e) => setLifespan(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className={`text-xs font-medium px-3.5 py-2.5 rounded-xl border ${
                darkMode
                  ? 'bg-red-500/10 border-red-500/30 text-red-300'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              {error}
            </p>
          )}

          <Button
            type="submit"
            variant="contained"
            fullWidth
            sx={{
              bgcolor: darkMode ? '#f5f5f4' : '#141413',
              color: darkMode ? '#0a0a0c' : '#fafaf9',
              py: 1.9,
              borderRadius: '16px',
              textTransform: 'none',
              fontSize: '0.95rem',
              fontWeight: 600,
              boxShadow: 'none',
              '&:hover': {
                bgcolor: darkMode ? '#fbbf24' : '#292524',
                color: darkMode ? '#0a0a0c' : '#ffffff',
                transform: 'translateY(-1px)',
              },
              transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
            }}
          >
            {t.onboarding.startButton}
          </Button>
        </form>

        <p
          className={`mt-8 text-[11px] tracking-[0.18em] uppercase ${
            darkMode ? 'text-stone-500' : 'text-stone-400'
          }`}
        >
          {t.tagline}
        </p>
      </div>
    </section>
  );
};
