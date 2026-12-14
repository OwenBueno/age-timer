import { useEffect, useRef, useState } from 'react';
import {
  addCalendarYears,
  CalcMode,
  calculateCalendarInsights,
  calculateDecimalAge,
  calculateExactDuration,
  CalendarInsights,
  ExactDuration,
  Feb29Rule,
} from '@/lib/timeEngine';
import { PrecisionMode } from '@/lib/settings';

export interface ClockSnapshot {
  lived: ExactDuration;
  remaining: ExactDuration;
  insights: CalendarInsights;
  tickCount: number;
}

export interface HighPrecisionClockRefs {
  livedMsRef: React.RefObject<HTMLSpanElement>;
  livedBarRef: React.RefObject<HTMLDivElement>;
  remainingMsRef: React.RefObject<HTMLSpanElement>;
  remainingBarRef: React.RefObject<HTMLDivElement>;
  decimalAgeRef: React.RefObject<HTMLSpanElement>;
}

interface UseHighPrecisionClockArgs {
  birthDate: Date | null;
  calcMode: CalcMode;
  feb29Rule: Feb29Rule;
  lifeExpectancy: number;
  precision: PrecisionMode;
  showDecimalAge: boolean;
}

export function useHighPrecisionClock({
  birthDate,
  calcMode,
  feb29Rule,
  lifeExpectancy,
  precision,
  showDecimalAge,
}: UseHighPrecisionClockArgs): {
  snapshot: ClockSnapshot | null;
  refs: HighPrecisionClockRefs;
} {
  const [snapshot, setSnapshot] = useState<ClockSnapshot | null>(null);

  const livedMsRef = useRef<HTMLSpanElement>(null);
  const livedBarRef = useRef<HTMLDivElement>(null);
  const remainingMsRef = useRef<HTMLSpanElement>(null);
  const remainingBarRef = useRef<HTMLDivElement>(null);
  const decimalAgeRef = useRef<HTMLSpanElement>(null);

  const lastLivedSecRef = useRef<number>(-1);
  const lastRemSecRef = useRef<number>(-1);
  const tickCountRef = useRef<number>(0);

  const birthMs = birthDate ? birthDate.getTime() : null;

  useEffect(() => {
    if (!birthDate || birthMs === null) {
      setSnapshot(null);
      return;
    }

    const expectedEnd = addCalendarYears(birthDate, lifeExpectancy, feb29Rule);
    const expectedEndMs = expectedEnd.getTime();
    let rafId = 0;
    let isVisible = !document.hidden;

    const computeAndCommit = (now: Date) => {
      const lived = calculateExactDuration(birthDate, now, { calcMode, feb29Rule });
      const remaining = calculateExactDuration(now, expectedEnd, { calcMode, feb29Rule });
      const insights = calculateCalendarInsights(
        birthDate,
        now,
        lifeExpectancy,
        feb29Rule
      );
      tickCountRef.current += 1;
      setSnapshot({
        lived,
        remaining,
        insights,
        tickCount: tickCountRef.current,
      });
    };

    const formatSubSecond = (ms: number, mode: PrecisionMode): string => {
      if (mode === 'cs') {
        return String(Math.floor(ms / 10)).padStart(2, '0');
      }
      return String(Math.floor(ms)).padStart(3, '0');
    };

    const updateDomFast = (now: Date) => {
      const nowMs = now.getTime();
      const elapsedMs = Math.max(0, nowMs - birthMs);
      const livedSubMs = elapsedMs % 1000;

      if (livedMsRef.current && precision !== 's') {
        livedMsRef.current.textContent = formatSubSecond(livedSubMs, precision);
      }
      if (livedBarRef.current) {
        livedBarRef.current.style.transform = `scaleX(${livedSubMs / 1000})`;
      }

      const remTotalMs = Math.max(0, expectedEndMs - nowMs);
      const remSubMs = remTotalMs % 1000;
      if (remainingMsRef.current && precision !== 's') {
        remainingMsRef.current.textContent = formatSubSecond(remSubMs, precision);
      }
      if (remainingBarRef.current) {
        remainingBarRef.current.style.transform = `scaleX(${remSubMs / 1000})`;
      }

      if (decimalAgeRef.current && showDecimalAge) {
        const dec = calculateDecimalAge(birthDate, now, feb29Rule);
        decimalAgeRef.current.textContent = dec.toFixed(9);
      }
    };

    // Immediate initial commit so there is no blank first frame
    const initialNow = new Date();
    lastLivedSecRef.current = Math.floor(Math.max(0, initialNow.getTime() - birthMs) / 1000);
    lastRemSecRef.current = Math.floor(Math.max(0, expectedEndMs - initialNow.getTime()) / 1000);
    computeAndCommit(initialNow);
    updateDomFast(initialNow);

    const frame = () => {
      if (!isVisible) return;

      const now = new Date();
      const nowMs = now.getTime();
      const livedSec = Math.floor(Math.max(0, nowMs - birthMs) / 1000);
      const remSec = Math.floor(Math.max(0, expectedEndMs - nowMs) / 1000);

      // Update high-frequency sub-second DOM refs every frame (~60fps)
      updateDomFast(now);

      // Commit React state only when integer second changes
      if (livedSec !== lastLivedSecRef.current || remSec !== lastRemSecRef.current) {
        lastLivedSecRef.current = livedSec;
        lastRemSecRef.current = remSec;
        computeAndCommit(now);
      }

      rafId = requestAnimationFrame(frame);
    };

    const handleVisibility = () => {
      isVisible = !document.hidden;
      if (isVisible) {
        const now = new Date();
        lastLivedSecRef.current = Math.floor(Math.max(0, now.getTime() - birthMs) / 1000);
        lastRemSecRef.current = Math.floor(Math.max(0, expectedEndMs - now.getTime()) / 1000);
        computeAndCommit(now);
        updateDomFast(now);
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(frame);
      } else {
        cancelAnimationFrame(rafId);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [birthDate, birthMs, calcMode, feb29Rule, lifeExpectancy, precision, showDecimalAge]);

  return {
    snapshot,
    refs: {
      livedMsRef,
      livedBarRef,
      remainingMsRef,
      remainingBarRef,
      decimalAgeRef,
    },
  };
}
