'use client';

import React, { useEffect, useState } from 'react';
import { ClockSnapshot, HighPrecisionClockRefs } from '@/hooks/useHighPrecisionClock';
import { pluralizeUnit, TranslationDictionary } from '@/lib/i18n';
import { PrecisionMode, TimerMode } from '@/lib/settings';
import { CalcMode, ExactDuration } from '@/lib/timeEngine';

interface HeroClockProps {
  snapshot: ClockSnapshot;
  clockRefs: HighPrecisionClockRefs;
  timerMode: TimerMode;
  calcMode: CalcMode;
  precision: PrecisionMode;
  showDecimalAge: boolean;
  lifeExpectancy: number;
  darkMode: boolean;
  zenMode: boolean;
  t: TranslationDictionary;
  onScrollToInsights: () => void;
}

interface DurationRowProps {
  duration: ExactDuration;
  msRef: React.RefObject<HTMLSpanElement>;
  barRef: React.RefObject<HTMLDivElement>;
  precision: PrecisionMode;
  darkMode: boolean;
  accent?: 'default' | 'ember';
  compact?: boolean;
  t: TranslationDictionary;
}

const DurationRow: React.FC<DurationRowProps> = React.memo(
  ({ duration, msRef, barRef, precision, darkMode, accent = 'default', compact = false, t }) => {
    const units = [
      { value: duration.years, label: pluralizeUnit(duration.years, t.clock.units.year) },
      { value: duration.months, label: pluralizeUnit(duration.months, t.clock.units.month) },
      { value: duration.days, label: pluralizeUnit(duration.days, t.clock.units.day) },
      { value: duration.hours, label: pluralizeUnit(duration.hours, t.clock.units.hour) },
      { value: duration.minutes, label: pluralizeUnit(duration.minutes, t.clock.units.minute) },
      { value: duration.seconds, label: pluralizeUnit(duration.seconds, t.clock.units.second) },
    ];

    const numClass = compact
      ? 'text-3xl sm:text-4xl md:text-5xl'
      : 'text-4xl sm:text-5xl md:text-7xl';
    const msClass = compact
      ? 'text-xl sm:text-2xl md:text-3xl'
      : 'text-2xl sm:text-3xl md:text-4xl';

    const valueColor =
      accent === 'ember'
        ? darkMode
          ? 'text-amber-400'
          : 'text-amber-700'
        : darkMode
        ? 'text-stone-100'
        : 'text-stone-900';

    const sepColor = darkMode ? 'text-white/15' : 'text-black/15';
    const labelColor = darkMode ? 'text-stone-400' : 'text-stone-500';
    const barBg = darkMode ? 'bg-white/10' : 'bg-black/10';
    const barFill =
      accent === 'ember'
        ? darkMode
          ? 'bg-amber-400'
          : 'bg-amber-600'
        : darkMode
        ? 'bg-amber-400/80'
        : 'bg-stone-800';

    return (
      <div className="flex flex-wrap justify-center items-baseline gap-y-6 sm:gap-y-8">
        {units.map((u, idx) => {
          const isSeconds = idx === units.length - 1;
          return (
            <React.Fragment key={idx}>
              <div className="flex flex-col items-center mx-2 sm:mx-3 md:mx-4">
                <div className="flex items-baseline">
                  <span
                    className={`${numClass} font-mono font-bold tracking-tight tabular-nums leading-none transition-colors duration-300 ${valueColor}`}
                  >
                    {String(u.value).padStart(2, '0')}
                  </span>

                  {/* Sub-second readout directly attached to Seconds for authentic chronometer feel */}
                  {isSeconds && precision !== 's' && (
                    <span
                      className={`${msClass} font-mono font-medium tabular-nums leading-none ml-1 ${
                        darkMode ? 'text-amber-400/80' : 'text-amber-700/85'
                      }`}
                    >
                      .<span ref={msRef}>{precision === 'cs' ? '00' : '000'}</span>
                    </span>
                  )}
                </div>

                {/* Smooth 60fps hairline second-sweep bar beneath Seconds */}
                {isSeconds && (
                  <div className={`w-full h-[2px] mt-2 rounded-full overflow-hidden ${barBg}`}>
                    <div
                      ref={barRef}
                      className={`h-full w-full origin-left ${barFill}`}
                      style={{ transform: 'scaleX(0)' }}
                    />
                  </div>
                )}

                <span
                  className={`text-[10px] sm:text-xs uppercase tracking-[0.2em] font-semibold mt-2 ${labelColor}`}
                >
                  {u.label}
                </span>
              </div>

              {idx < units.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`hidden md:inline-block self-start mt-2 ${
                    compact ? 'text-xl' : 'text-3xl'
                  } font-light select-none ${sepColor}`}
                >
                  :
                </span>
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  }
);

DurationRow.displayName = 'DurationRow';

export const HeroClock: React.FC<HeroClockProps> = ({
  snapshot,
  clockRefs,
  timerMode,
  calcMode,
  precision,
  showDecimalAge,
  lifeExpectancy,
  darkMode,
  zenMode,
  t,
  onScrollToInsights,
}) => {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [quoteFading, setQuoteFading] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setQuoteFading(true);
      setTimeout(() => {
        setQuoteIdx((prev) => (prev + 1) % t.quotes.length);
        setQuoteFading(false);
      }, 350);
    }, 22000);
    return () => clearInterval(interval);
  }, [t.quotes.length]);

  const cycleQuote = () => {
    setQuoteFading(true);
    setTimeout(() => {
      setQuoteIdx((prev) => (prev + 1) % t.quotes.length);
      setQuoteFading(false);
    }, 220);
  };

  const activeQuote = t.quotes[quoteIdx % t.quotes.length];
  const { lived, remaining, insights } = snapshot;
  const percentFormatted = insights.lifeProgress.percentLived.toFixed(4);

  const badgeClass = darkMode
    ? 'bg-white/[0.04] border-white/10 text-stone-300'
    : 'bg-black/[0.04] border-black/10 text-stone-700';

  return (
    <section className="flex flex-col items-center justify-center min-h-screen w-full max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-20 relative z-10">
      {/* Subtle Calendar & Leap Year Metadata Pills */}
      {!zenMode && (
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium tracking-wider uppercase border backdrop-blur-md ${badgeClass}`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            {calcMode === 'gregorian'
              ? t.clock.calendarBadgeGregorian
              : t.clock.calendarBadgeSolar}
          </span>
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-medium tracking-wider uppercase border backdrop-blur-md ${badgeClass}`}
          >
            {t.clock.leapYearsBadge(insights.leapYearsLived.length)}
          </span>
        </div>
      )}

      {/* MAIN CLOCK DISPLAY */}
      {timerMode === 'lived' && (
        <div className="flex flex-col items-center w-full">
          <h1
            className={`text-xs sm:text-sm font-semibold mb-10 tracking-[0.32em] uppercase ${
              darkMode ? 'text-stone-400' : 'text-stone-500'
            }`}
          >
            {t.clock.livedHeadline}
          </h1>
          <DurationRow
            duration={lived}
            msRef={clockRefs.livedMsRef}
            barRef={clockRefs.livedBarRef}
            precision={precision}
            darkMode={darkMode}
            accent="default"
            t={t}
          />
        </div>
      )}

      {timerMode === 'remaining' && (
        <div className="flex flex-col items-center w-full">
          <h1
            className={`text-xs sm:text-sm font-semibold mb-10 tracking-[0.32em] uppercase ${
              darkMode ? 'text-amber-400/80' : 'text-amber-700'
            }`}
          >
            {insights.lifeProgress.hasExceededExpectancy
              ? t.clock.exceededHeadline
              : t.clock.remainingHeadline}
          </h1>
          <DurationRow
            duration={remaining}
            msRef={clockRefs.remainingMsRef}
            barRef={clockRefs.remainingBarRef}
            precision={precision}
            darkMode={darkMode}
            accent="ember"
            t={t}
          />
        </div>
      )}

      {timerMode === 'split' && (
        <div className="flex flex-col items-center w-full gap-10">
          <div className="flex flex-col items-center w-full">
            <h2
              className={`text-[11px] sm:text-xs font-semibold mb-5 tracking-[0.3em] uppercase ${
                darkMode ? 'text-stone-400' : 'text-stone-500'
              }`}
            >
              {t.clock.livedHeadline}
            </h2>
            <DurationRow
              duration={lived}
              msRef={clockRefs.livedMsRef}
              barRef={clockRefs.livedBarRef}
              precision={precision}
              darkMode={darkMode}
              accent="default"
              compact
              t={t}
            />
          </div>

          <div
            className={`w-24 h-px ${darkMode ? 'bg-white/10' : 'bg-black/10'}`}
            aria-hidden="true"
          />

          <div className="flex flex-col items-center w-full">
            <h2
              className={`text-[11px] sm:text-xs font-semibold mb-5 tracking-[0.3em] uppercase ${
                darkMode ? 'text-amber-400/80' : 'text-amber-700'
              }`}
            >
              {insights.lifeProgress.hasExceededExpectancy
                ? t.clock.exceededHeadline
                : t.clock.remainingHeadline}
            </h2>
            <DurationRow
              duration={remaining}
              msRef={clockRefs.remainingMsRef}
              barRef={clockRefs.remainingBarRef}
              precision={precision}
              darkMode={darkMode}
              accent="ember"
              compact
              t={t}
            />
          </div>
        </div>
      )}

      {/* LIVE 9-DECIMAL AGE COUNTER */}
      {showDecimalAge && (
        <div className="mt-10 flex flex-col items-center">
          <span
            className={`text-[10px] uppercase tracking-[0.25em] font-semibold mb-1.5 ${
              darkMode ? 'text-stone-500' : 'text-stone-400'
            }`}
          >
            {t.clock.decimalLabel}
          </span>
          <div
            className={`font-mono text-lg sm:text-xl md:text-2xl font-medium tabular-nums tracking-tight ${
              darkMode ? 'text-stone-300' : 'text-stone-700'
            }`}
          >
            <span ref={clockRefs.decimalAgeRef}>
              {insights.totals.decimalAge.toFixed(9)}
            </span>
          </div>
        </div>
      )}

      {/* LIFE EXPECTANCY PROGRESS BAR */}
      {!zenMode && (
        <div className="w-full max-w-xl mt-12">
          <div className="flex items-center justify-between text-[11px] font-medium mb-2">
            <span className={darkMode ? 'text-stone-400' : 'text-stone-500'}>
              {t.clock.lifeProgressLabel(percentFormatted, lifeExpectancy)}
            </span>
            <span
              className={`font-mono tabular-nums ${
                darkMode ? 'text-amber-400/90' : 'text-amber-700'
              }`}
            >
              {percentFormatted}%
            </span>
          </div>
          <div
            className={`w-full h-1.5 rounded-full overflow-hidden ${
              darkMode ? 'bg-white/[0.07]' : 'bg-black/[0.08]'
            }`}
          >
            <div
              className="h-full rounded-full transition-all duration-700 ease-out relative"
              style={{
                width: `${Math.min(100, insights.lifeProgress.percentLived)}%`,
                background: darkMode
                  ? 'linear-gradient(90deg, rgba(255,255,255,0.45) 0%, #f59e0b 100%)'
                  : 'linear-gradient(90deg, #57534e 0%, #b45309 100%)',
              }}
            />
          </div>
        </div>
      )}

      {/* ROTATING STOIC / MEMENTO MORI QUOTE */}
      <button
        type="button"
        onClick={cycleQuote}
        title="Next quote"
        className={`mt-14 max-w-lg text-center group cursor-pointer focus:outline-none transition-opacity duration-500 ${
          quoteFading ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <p
          className={`text-xs sm:text-sm italic leading-relaxed transition-colors duration-300 ${
            darkMode
              ? 'text-stone-400/75 group-hover:text-stone-200'
              : 'text-stone-600/80 group-hover:text-stone-900'
          }`}
        >
          &ldquo;{activeQuote.text}&rdquo;
        </p>
        <p
          className={`text-[10px] uppercase tracking-[0.3em] font-semibold mt-2 ${
            darkMode ? 'text-stone-500' : 'text-stone-400'
          }`}
        >
          — {activeQuote.author}
        </p>
      </button>

      {/* SCROLL TO INSIGHTS CUE */}
      {!zenMode && (
        <button
          type="button"
          onClick={onScrollToInsights}
          className={`mt-12 inline-flex flex-col items-center gap-1.5 text-[10px] uppercase tracking-[0.25em] font-semibold transition-all duration-300 hover:translate-y-0.5 ${
            darkMode
              ? 'text-stone-500 hover:text-stone-200'
              : 'text-stone-400 hover:text-stone-800'
          }`}
        >
          <span>{t.clock.scrollForInsights}</span>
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
            className="animate-bounce"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
      )}
    </section>
  );
};
