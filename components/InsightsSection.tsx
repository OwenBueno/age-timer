'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  formatNumber,
  formatShortDate,
  TranslationDictionary,
} from '@/lib/i18n';
import { Language } from '@/lib/settings';
import { CalendarInsights } from '@/lib/timeEngine';

interface InsightsSectionProps {
  insights: CalendarInsights;
  lifeExpectancy: number;
  language: Language;
  darkMode: boolean;
  t: TranslationDictionary;
}

interface HoveredWeek {
  year: number;
  week: number;
  status: 'lived' | 'current' | 'remaining';
  x: number;
  y: number;
}

const LifeInWeeksGrid: React.FC<{
  weeksLived: number;
  lifeExpectancy: number;
  darkMode: boolean;
  t: TranslationDictionary;
}> = React.memo(({ weeksLived, lifeExpectancy, darkMode, t }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hovered, setHovered] = useState<HoveredWeek | null>(null);
  const layoutRef = useRef({ cellSize: 8, gap: 2, padX: 28, padY: 12, cols: 52, rows: 80 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const cols = 52;
    const rows = Math.max(1, Math.round(lifeExpectancy));

    const draw = () => {
      const containerWidth = container.clientWidth;
      if (containerWidth <= 0) return;

      const padX = 28;
      const padY = 10;
      const usableWidth = Math.max(200, containerWidth - padX - 8);
      const step = usableWidth / cols;
      const gap = step >= 8 ? 2 : 1.2;
      const cellSize = Math.max(2.5, step - gap);
      const totalHeight = Math.ceil(rows * step + padY * 2);

      layoutRef.current = { cellSize, gap, padX, padY, cols, rows };

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(containerWidth * dpr);
      canvas.height = Math.floor(totalHeight * dpr);
      canvas.style.width = `${containerWidth}px`;
      canvas.style.height = `${totalHeight}px`;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, containerWidth, totalHeight);

      const pastFill = darkMode ? 'rgba(231, 229, 228, 0.55)' : 'rgba(28, 25, 23, 0.58)';
      const futureFill = darkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(28, 25, 23, 0.09)';
      const currentFill = darkMode ? '#fbbf24' : '#d97706';
      const labelColor = darkMode ? 'rgba(168, 162, 158, 0.55)' : 'rgba(120, 113, 108, 0.7)';

      ctx.font = '10px monospace';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';

      for (let r = 0; r < rows; r++) {
        const y = padY + r * step;
        if ((r + 1) % 10 === 0 || r === 0) {
          ctx.fillStyle = labelColor;
          ctx.fillText(String(r + 1), padX - 6, y + cellSize / 2);
        }

        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const x = padX + c * step;

          if (idx < weeksLived) {
            ctx.fillStyle = pastFill;
          } else if (idx === weeksLived) {
            ctx.fillStyle = currentFill;
          } else {
            ctx.fillStyle = futureFill;
          }

          ctx.fillRect(x, y, cellSize, cellSize);
        }
      }
    };

    draw();
    let rafResize = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(rafResize);
      rafResize = requestAnimationFrame(draw);
    });
    observer.observe(container);
    return () => {
      cancelAnimationFrame(rafResize);
      observer.disconnect();
    };
  }, [weeksLived, lifeExpectancy, darkMode]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const { cellSize, gap, padX, padY, cols, rows } = layoutRef.current;
    const step = cellSize + gap;
    const col = Math.floor((x - padX) / step);
    const row = Math.floor((y - padY) / step);

    if (col < 0 || col >= cols || row < 0 || row >= rows) {
      setHovered(null);
      return;
    }

    const idx = row * cols + col;
    const status: HoveredWeek['status'] =
      idx < weeksLived ? 'lived' : idx === weeksLived ? 'current' : 'remaining';

    setHovered({
      year: row + 1,
      week: col + 1,
      status,
      x: Math.min(rect.width - 140, Math.max(8, x - 60)),
      y: Math.max(4, y - 54),
    });
  };

  return (
    <div ref={containerRef} className="relative w-full select-none">
      <canvas
        ref={canvasRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setHovered(null)}
        className="w-full block cursor-crosshair"
      />
      {hovered && (
        <div
          className={`pointer-events-none absolute z-20 px-3 py-1.5 rounded-lg border text-[11px] backdrop-blur-md shadow-lg whitespace-nowrap ${
            darkMode
              ? 'bg-[#18181c]/95 border-white/15 text-stone-100'
              : 'bg-white/95 border-black/15 text-stone-900'
          }`}
          style={{ left: hovered.x, top: hovered.y }}
        >
          <div className="font-mono font-semibold">
            {t.insights.weeksCard.tooltipWeek(hovered.year, hovered.week)}
          </div>
          <div
            className={`text-[10px] ${
              hovered.status === 'current'
                ? 'text-amber-500 font-semibold'
                : darkMode
                ? 'text-stone-400'
                : 'text-stone-500'
            }`}
          >
            {hovered.status === 'lived'
              ? t.insights.weeksCard.tooltipLived
              : hovered.status === 'current'
              ? t.insights.weeksCard.tooltipCurrent
              : t.insights.weeksCard.tooltipRemaining}
          </div>
        </div>
      )}
    </div>
  );
});

LifeInWeeksGrid.displayName = 'LifeInWeeksGrid';

export const InsightsSection: React.FC<InsightsSectionProps> = ({
  insights,
  lifeExpectancy,
  language,
  darkMode,
  t,
}) => {
  const [showAllLeapYears, setShowAllLeapYears] = useState(false);

  const cardClass = `rounded-[24px] border backdrop-blur-xl p-6 sm:p-8 transition-colors duration-500 ${
    darkMode
      ? 'bg-[#111115]/75 border-white/10'
      : 'bg-white/75 border-black/10 shadow-[0_12px_40px_rgba(0,0,0,0.04)]'
  }`;

  const mutedText = darkMode ? 'text-stone-400' : 'text-stone-500';
  const subCardClass = `rounded-2xl p-4 border ${
    darkMode ? 'bg-white/[0.03] border-white/[0.06]' : 'bg-black/[0.025] border-black/[0.06]'
  }`;

  const visibleLeapYears = showAllLeapYears
    ? insights.leapYearsLived
    : insights.leapYearsLived.slice(0, 12);

  return (
    <section
      id="insights-section"
      className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 pb-28 pt-8 space-y-6"
    >
      <div className="text-center mb-10">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
          {t.insights.sectionTitle}
        </h2>
        <p className={`text-sm mt-2 max-w-xl mx-auto ${mutedText}`}>
          {t.insights.sectionSubtitle}
        </p>
      </div>

      {/* ROW 1: Calendar & Leap Years + Bio & Cosmic Scale */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CARD 1: Calendar & Leap Years */}
        <div className={cardClass}>
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <h3 className="text-lg font-semibold tracking-tight">
                {t.insights.calendarCard.title}
              </h3>
              {(insights.isLeapDayBirthday || insights.wasBornInLeapYear) && (
                <span
                  className={`inline-flex items-center gap-1.5 mt-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-full ${
                    darkMode
                      ? 'bg-amber-500/15 text-amber-300'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  {insights.isLeapDayBirthday
                    ? t.insights.calendarCard.bornOnLeapDay
                    : t.insights.calendarCard.bornInLeapYear}
                </span>
              )}
            </div>
            <div className="text-right">
              <div className="font-mono text-3xl font-bold tabular-nums text-amber-500">
                {insights.leapYearsLived.length}
              </div>
              <div className={`text-[10px] uppercase tracking-wider font-semibold ${mutedText}`}>
                {t.insights.calendarCard.leapYearsLived}
              </div>
            </div>
          </div>

          {/* Exact Leap Years Pills */}
          <div className="mb-6">
            {insights.leapYearsLived.length === 0 ? (
              <p className={`text-xs ${mutedText}`}>
                {t.insights.calendarCard.noLeapYearsYet}
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {visibleLeapYears.map((year) => (
                  <span
                    key={year}
                    className={`font-mono text-xs px-2.5 py-1 rounded-lg border tabular-nums ${
                      darkMode
                        ? 'bg-white/[0.04] border-white/10 text-stone-200'
                        : 'bg-black/[0.04] border-black/10 text-stone-800'
                    }`}
                  >
                    {year}
                  </span>
                ))}
                {insights.leapYearsLived.length > 12 && (
                  <button
                    type="button"
                    onClick={() => setShowAllLeapYears((prev) => !prev)}
                    className={`font-mono text-xs px-2.5 py-1 rounded-lg border cursor-pointer transition-colors ${
                      darkMode
                        ? 'border-amber-400/30 text-amber-300 hover:bg-amber-400/10'
                        : 'border-amber-600/30 text-amber-700 hover:bg-amber-50'
                    }`}
                  >
                    {showAllLeapYears
                      ? '−'
                      : `+${insights.leapYearsLived.length - 12}`}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Next Birthday & Next Feb 29 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            <div className={subCardClass}>
              <div className={`text-[10px] uppercase tracking-[0.16em] font-semibold ${mutedText}`}>
                {t.insights.calendarCard.nextBirthday}
              </div>
              {insights.nextBirthday.isBirthdayToday ? (
                <div className="text-base font-bold text-amber-500 mt-1">
                  {t.insights.calendarCard.birthdayToday}
                </div>
              ) : (
                <>
                  <div className="font-mono text-sm font-semibold tabular-nums mt-1">
                    {insights.nextBirthday.daysRemaining}d{' '}
                    {String(insights.nextBirthday.hoursRemaining).padStart(2, '0')}h{' '}
                    {String(insights.nextBirthday.minutesRemaining).padStart(2, '0')}m{' '}
                    {String(insights.nextBirthday.secondsRemaining).padStart(2, '0')}s
                  </div>
                  <div className={`text-[11px] mt-1 ${mutedText}`}>
                    {t.insights.calendarCard.turningAge(insights.nextBirthday.turningAge)} ·{' '}
                    {formatShortDate(insights.nextBirthday.date, language)}
                  </div>
                </>
              )}
            </div>

            <div className={subCardClass}>
              <div className={`text-[10px] uppercase tracking-[0.16em] font-semibold ${mutedText}`}>
                {t.insights.calendarCard.nextLeapDay}
              </div>
              <div className="font-mono text-sm font-semibold tabular-nums mt-1">
                {formatShortDate(insights.nextLeapDay, language)}
              </div>
              <div className={`text-[11px] mt-1 ${mutedText}`}>
                {t.insights.calendarCard.daysAway(insights.daysUntilNextLeapDay)}
              </div>
            </div>
          </div>

          {/* Exact Totals */}
          <div className={`text-[10px] uppercase tracking-[0.18em] font-semibold mb-3 ${mutedText}`}>
            {t.insights.calendarCard.totalsTitle}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: t.insights.calendarCard.totalDays, val: insights.totals.totalDays },
              { label: t.insights.calendarCard.totalWeeks, val: insights.totals.totalWeeks },
              { label: t.insights.calendarCard.totalHours, val: insights.totals.totalHours },
              { label: t.insights.calendarCard.totalSeconds, val: insights.totals.totalSeconds },
            ].map((item) => (
              <div key={item.label} className={subCardClass}>
                <div className="font-mono text-base sm:text-lg font-bold tabular-nums truncate">
                  {formatNumber(item.val, language)}
                </div>
                <div className={`text-[11px] mt-0.5 ${mutedText}`}>{item.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* CARD 2: Biological & Cosmic Perspective */}
        <div className={cardClass}>
          <h3 className="text-lg font-semibold tracking-tight">
            {t.insights.bioCard.title}
          </h3>
          <p className={`text-xs mt-1 mb-6 ${mutedText}`}>
            {t.insights.bioCard.subtitle}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className={subCardClass}>
              <div className="flex items-center justify-between mb-2">
                <span className={`text-[11px] uppercase tracking-[0.14em] font-semibold ${mutedText}`}>
                  {t.insights.bioCard.heartbeats}
                </span>
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              </div>
              <div className="font-mono text-xl sm:text-2xl font-bold tabular-nums">
                {formatNumber(insights.bioCosmic.heartbeats, language)}
              </div>
              <div className={`text-[11px] mt-1 ${mutedText}`}>
                {t.insights.bioCard.heartbeatsNote}
              </div>
            </div>

            <div className={subCardClass}>
              <div className={`text-[11px] uppercase tracking-[0.14em] font-semibold mb-2 ${mutedText}`}>
                {t.insights.bioCard.breaths}
              </div>
              <div className="font-mono text-xl sm:text-2xl font-bold tabular-nums">
                {formatNumber(insights.bioCosmic.breaths, language)}
              </div>
              <div className={`text-[11px] mt-1 ${mutedText}`}>
                {t.insights.bioCard.breathsNote}
              </div>
            </div>

            <div className={subCardClass}>
              <div className={`text-[11px] uppercase tracking-[0.14em] font-semibold mb-2 ${mutedText}`}>
                {t.insights.bioCard.orbits}
              </div>
              <div className="font-mono text-xl sm:text-2xl font-bold tabular-nums text-amber-500">
                {insights.bioCosmic.earthOrbits.toFixed(6)}
              </div>
              <div className={`text-[11px] mt-1 ${mutedText}`}>
                {t.insights.bioCard.orbitsNote}
              </div>
            </div>

            <div className={subCardClass}>
              <div className={`text-[11px] uppercase tracking-[0.14em] font-semibold mb-2 ${mutedText}`}>
                {t.insights.bioCard.sunDistance}
              </div>
              <div className="font-mono text-xl sm:text-2xl font-bold tabular-nums truncate">
                {formatNumber(insights.bioCosmic.sunDistanceKm, language)}
              </div>
              <div className={`text-[11px] mt-1 ${mutedText}`}>
                {t.insights.bioCard.sunDistanceNote}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ROW 2: Life in Weeks Visualization */}
      <div className={cardClass}>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-semibold tracking-tight">
              {t.insights.weeksCard.title}
            </h3>
            <p className={`text-xs mt-1 ${mutedText}`}>
              {t.insights.weeksCard.subtitle(
                formatNumber(insights.lifeProgress.weeksLived, language),
                formatNumber(insights.lifeProgress.totalWeeksExpected, language),
                lifeExpectancy
              )}
            </p>
          </div>

          <div className="flex items-center gap-4 text-[11px] font-medium shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`w-2.5 h-2.5 rounded-[2px] ${
                  darkMode ? 'bg-stone-300/60' : 'bg-stone-800/60'
                }`}
              />
              <span className={mutedText}>{t.insights.weeksCard.pastLegend}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-[2px] bg-amber-500" />
              <span className={mutedText}>{t.insights.weeksCard.currentLegend}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`w-2.5 h-2.5 rounded-[2px] ${
                  darkMode ? 'bg-white/10' : 'bg-black/10'
                }`}
              />
              <span className={mutedText}>{t.insights.weeksCard.futureLegend}</span>
            </span>
          </div>
        </div>

        <LifeInWeeksGrid
          weeksLived={insights.lifeProgress.weeksLived}
          lifeExpectancy={lifeExpectancy}
          darkMode={darkMode}
          t={t}
        />
      </div>
    </section>
  );
};
