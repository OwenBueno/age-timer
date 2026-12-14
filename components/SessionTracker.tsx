'use client';

import React, { useEffect, useRef, useState } from 'react';
import { loadSessionSeconds, saveSessionSeconds } from '@/lib/settings';
import { TranslationDictionary } from '@/lib/i18n';

interface SessionTrackerProps {
  darkMode: boolean;
  hidden: boolean;
  t: TranslationDictionary;
}

function formatDurationCompact(totalSeconds: number): string {
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0 || days > 0) parts.push(`${hours}h`);
  if (minutes > 0 || hours > 0 || days > 0) parts.push(`${minutes}m`);
  parts.push(`${seconds}s`);
  return parts.join(' ');
}

export const SessionTracker: React.FC<SessionTrackerProps> = ({
  darkMode,
  hidden,
  t,
}) => {
  const [totalSeconds, setTotalSeconds] = useState<number>(0);
  const baseSecondsRef = useRef<number>(0);
  const lastWallMsRef = useRef<number>(0);

  useEffect(() => {
    const initial = loadSessionSeconds();
    baseSecondsRef.current = initial;
    lastWallMsRef.current = Date.now();
    setTotalSeconds(initial);

    const flush = () => {
      const now = Date.now();
      const deltaSec = Math.floor((now - lastWallMsRef.current) / 1000);
      if (deltaSec > 0) {
        baseSecondsRef.current += deltaSec;
        lastWallMsRef.current += deltaSec * 1000;
        setTotalSeconds(baseSecondsRef.current);
        saveSessionSeconds(baseSecondsRef.current);
      }
    };

    const intervalId = setInterval(() => {
      if (!document.hidden) {
        flush();
      } else {
        lastWallMsRef.current = Date.now();
      }
    }, 1000);

    const onVisibility = () => {
      if (document.hidden) {
        flush();
      } else {
        lastWallMsRef.current = Date.now();
      }
    };

    window.addEventListener('beforeunload', flush);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      clearInterval(intervalId);
      flush();
      window.removeEventListener('beforeunload', flush);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  if (hidden) return null;

  return (
    <div
      className={`fixed bottom-5 left-5 z-40 px-4 py-2.5 rounded-2xl border backdrop-blur-xl transition-all duration-300 ${
        darkMode
          ? 'bg-[#121216]/75 border-white/10 text-stone-200 shadow-lg'
          : 'bg-white/75 border-black/10 text-stone-800 shadow-sm'
      }`}
    >
      <div className="flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
        <span
          className={`text-[10px] uppercase tracking-[0.18em] font-semibold ${
            darkMode ? 'text-stone-400' : 'text-stone-500'
          }`}
        >
          {t.session.label}
        </span>
      </div>
      <div className="font-mono text-xs font-semibold tabular-nums mt-1 tracking-wide">
        {formatDurationCompact(totalSeconds)}
      </div>
    </div>
  );
};
