export type CalcMode = 'gregorian' | 'solar';
export type Feb29Rule = 'feb28' | 'mar1';

export interface CalendarCalcOptions {
  calcMode?: CalcMode;
  feb29Rule?: Feb29Rule;
}

export interface ExactDuration {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  milliseconds: number;
  totalMs: number;
  isZero: boolean;
}

export interface NextBirthdayInfo {
  date: Date;
  turningAge: number;
  isBirthdayToday: boolean;
  daysRemaining: number;
  hoursRemaining: number;
  minutesRemaining: number;
  secondsRemaining: number;
}

export interface LifeProgressInfo {
  percentLived: number;
  weeksLived: number;
  totalWeeksExpected: number;
  expectedEndDate: Date;
  hasExceededExpectancy: boolean;
}

export interface BioCosmicStats {
  heartbeats: number;
  breaths: number;
  earthOrbits: number;
  sunDistanceKm: number;
}

export interface CalendarInsights {
  leapYearsLived: number[];
  wasBornInLeapYear: boolean;
  isLeapDayBirthday: boolean;
  nextLeapDay: Date;
  daysUntilNextLeapDay: number;
  nextBirthday: NextBirthdayInfo;
  totals: {
    totalDays: number;
    totalWeeks: number;
    totalHours: number;
    totalMinutes: number;
    totalSeconds: number;
    decimalAge: number;
  };
  lifeProgress: LifeProgressInfo;
  bioCosmic: BioCosmicStats;
}

export const MEAN_GREGORIAN_YEAR_DAYS = 365.2425;
export const MS_PER_SECOND = 1000;
export const MS_PER_MINUTE = 60 * MS_PER_SECOND;
export const MS_PER_HOUR = 60 * MS_PER_MINUTE;
export const MS_PER_DAY = 24 * MS_PER_HOUR;
export const MEAN_GREGORIAN_YEAR_MS = MEAN_GREGORIAN_YEAR_DAYS * MS_PER_DAY;
export const MEAN_GREGORIAN_MONTH_MS = MEAN_GREGORIAN_YEAR_MS / 12;

// Earth's orbital circumference around the Sun (~939,951,143 km per tropical year)
const EARTH_ORBIT_KM = 939_951_143;
const AVG_HEARTBEATS_PER_MINUTE = 72;
const AVG_BREATHS_PER_MINUTE = 16;

/**
 * Exact Gregorian leap year check ("año bisiesto").
 * Divisible by 4, except century years unless divisible by 400.
 */
export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Exact number of calendar days in a given year and 0-indexed month (0 = Jan, 11 = Dec).
 */
export function daysInMonth(year: number, monthIndex: number): number {
  const normalizedMonth = ((monthIndex % 12) + 12) % 12;
  switch (normalizedMonth) {
    case 1:
      return isLeapYear(year) ? 29 : 28;
    case 3:
    case 5:
    case 8:
    case 10:
      return 30;
    default:
      return 31;
  }
}

/**
 * Formats a local Date into a timezone-independent local ISO string: "YYYY-MM-DDTHH:mm:ss"
 */
export function formatLocalBirthIso(date: Date): string {
  const pad2 = (n: number) => String(n).padStart(2, '0');
  const y = String(date.getFullYear()).padStart(4, '0');
  const m = pad2(date.getMonth() + 1);
  const d = pad2(date.getDate());
  const h = pad2(date.getHours());
  const min = pad2(date.getMinutes());
  const s = pad2(date.getSeconds());
  return `${y}-${m}-${d}T${h}:${min}:${s}`;
}

/**
 * Parses a local ISO string ("YYYY-MM-DDTHH:mm:ss") into a local Date without UTC shifting.
 */
export function parseLocalBirthIso(iso: string | null | undefined): Date | null {
  if (!iso) return null;
  const match = iso.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?)?$/
  );
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const hour = match[4] !== undefined ? Number(match[4]) : 0;
  const minute = match[5] !== undefined ? Number(match[5]) : 0;
  const second = match[6] !== undefined ? Number(match[6]) : 0;

  if (month < 0 || month > 11) return null;
  const maxDay = daysInMonth(year, month);
  if (day < 1 || day > maxDay) return null;
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59 || second < 0 || second > 59) {
    return null;
  }

  return new Date(year, month, day, hour, minute, second, 0);
}

/**
 * Adds exact calendar years to a date, applying the chosen Feb 29 anniversary rule
 * when landing on a non-leap year.
 */
export function addCalendarYears(
  base: Date,
  yearsToAdd: number,
  feb29Rule: Feb29Rule = 'feb28'
): Date {
  const targetYear = base.getFullYear() + yearsToAdd;
  let targetMonth = base.getMonth();
  let targetDay = base.getDate();

  if (targetMonth === 1 && targetDay === 29 && !isLeapYear(targetYear)) {
    if (feb29Rule === 'mar1') {
      targetMonth = 2; // March
      targetDay = 1;
    } else {
      targetMonth = 1; // February
      targetDay = 28;
    }
  } else {
    targetDay = Math.min(targetDay, daysInMonth(targetYear, targetMonth));
  }

  return new Date(
    targetYear,
    targetMonth,
    targetDay,
    base.getHours(),
    base.getMinutes(),
    base.getSeconds(),
    base.getMilliseconds()
  );
}

/**
 * Adds exact calendar months to a date, clamping end-of-month days to the target month's true length.
 */
export function addCalendarMonths(
  base: Date,
  monthsToAdd: number,
  anchorDay: number = base.getDate()
): Date {
  const totalMonths = base.getFullYear() * 12 + base.getMonth() + monthsToAdd;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = ((totalMonths % 12) + 12) % 12;
  const targetDay = Math.min(anchorDay, daysInMonth(targetYear, targetMonth));

  return new Date(
    targetYear,
    targetMonth,
    targetDay,
    base.getHours(),
    base.getMinutes(),
    base.getSeconds(),
    base.getMilliseconds()
  );
}

/**
 * Computes the exact calendar difference between `start` and `end`.
 * Works symmetrically for both Time Lived (birth -> now) and Time Remaining (now -> expectedEnd).
 */
export function calculateExactDuration(
  start: Date,
  end: Date,
  options: CalendarCalcOptions = {}
): ExactDuration {
  const { calcMode = 'gregorian', feb29Rule = 'feb28' } = options;
  const totalMs = end.getTime() - start.getTime();

  if (totalMs <= 0) {
    return {
      years: 0,
      months: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      milliseconds: 0,
      totalMs: 0,
      isZero: true,
    };
  }

  if (calcMode === 'solar') {
    const years = Math.floor(totalMs / MEAN_GREGORIAN_YEAR_MS);
    const remAfterYears = totalMs - years * MEAN_GREGORIAN_YEAR_MS;
    const months = Math.min(11, Math.floor(remAfterYears / MEAN_GREGORIAN_MONTH_MS));
    const remAfterMonths = remAfterYears - months * MEAN_GREGORIAN_MONTH_MS;
    const days = Math.floor(remAfterMonths / MS_PER_DAY);
    const remAfterDays = remAfterMonths - days * MS_PER_DAY;
    const hours = Math.floor(remAfterDays / MS_PER_HOUR);
    const remAfterHours = remAfterDays - hours * MS_PER_HOUR;
    const minutes = Math.floor(remAfterHours / MS_PER_MINUTE);
    const remAfterMinutes = remAfterHours - minutes * MS_PER_MINUTE;
    const seconds = Math.floor(remAfterMinutes / MS_PER_SECOND);
    const milliseconds = Math.floor(remAfterMinutes - seconds * MS_PER_SECOND);

    return {
      years,
      months,
      days,
      hours,
      minutes,
      seconds,
      milliseconds,
      totalMs,
      isZero: false,
    };
  }

  // Exact Gregorian calendar stepping
  let years = end.getFullYear() - start.getFullYear();
  let yearAnchor = addCalendarYears(start, years, feb29Rule);

  while (years > 0 && yearAnchor.getTime() > end.getTime()) {
    years -= 1;
    yearAnchor = addCalendarYears(start, years, feb29Rule);
  }

  let months = 0;
  let monthAnchor = yearAnchor;
  const anchorDay = yearAnchor.getDate();

  for (let m = 1; m <= 11; m++) {
    const candidate = addCalendarMonths(yearAnchor, m, anchorDay);
    if (candidate.getTime() <= end.getTime()) {
      months = m;
      monthAnchor = candidate;
    } else {
      break;
    }
  }

  // Calendar day difference using UTC noon (immune to 23h/25h DST transitions)
  const utcAnchor = Date.UTC(
    monthAnchor.getFullYear(),
    monthAnchor.getMonth(),
    monthAnchor.getDate(),
    12
  );
  const utcEnd = Date.UTC(
    end.getFullYear(),
    end.getMonth(),
    end.getDate(),
    12
  );
  let days = Math.round((utcEnd - utcAnchor) / MS_PER_DAY);

  // Wall-clock time-of-day difference guarantees hours in [0..23] even across DST boundaries
  const startTodMs =
    monthAnchor.getHours() * MS_PER_HOUR +
    monthAnchor.getMinutes() * MS_PER_MINUTE +
    monthAnchor.getSeconds() * MS_PER_SECOND +
    monthAnchor.getMilliseconds();
  const endTodMs =
    end.getHours() * MS_PER_HOUR +
    end.getMinutes() * MS_PER_MINUTE +
    end.getSeconds() * MS_PER_SECOND +
    end.getMilliseconds();

  let todDiff = endTodMs - startTodMs;
  if (todDiff < 0) {
    days -= 1;
    todDiff += MS_PER_DAY;
  }
  if (days < 0) {
    days = 0;
  }

  const hours = Math.floor(todDiff / MS_PER_HOUR);
  const minutes = Math.floor((todDiff % MS_PER_HOUR) / MS_PER_MINUTE);
  const seconds = Math.floor((todDiff % MS_PER_MINUTE) / MS_PER_SECOND);
  const milliseconds = todDiff % MS_PER_SECOND;

  return {
    years,
    months,
    days,
    hours,
    minutes,
    seconds,
    milliseconds,
    totalMs,
    isZero: false,
  };
}

/**
 * Returns every leap year whose actual February 29 occurred within [birthDate, now].
 */
export function getLeapYearsLived(birthDate: Date, now: Date): number[] {
  if (now.getTime() < birthDate.getTime()) return [];
  const result: number[] = [];
  const startYear = birthDate.getFullYear();
  const endYear = now.getFullYear();

  for (let y = startYear; y <= endYear; y++) {
    if (!isLeapYear(y)) continue;
    const feb29Start = new Date(y, 1, 29, 0, 0, 0, 0);
    const feb29End = new Date(y, 1, 29, 23, 59, 59, 999);
    if (
      birthDate.getTime() <= feb29End.getTime() &&
      now.getTime() >= feb29Start.getTime()
    ) {
      result.push(y);
    }
  }
  return result;
}

/**
 * Returns the next upcoming Feb 29 date strictly after `now` (or today if today is Feb 29).
 */
export function getNextLeapDay(now: Date): { date: Date; daysUntil: number } {
  const year = now.getFullYear();
  const todayUtc = Date.UTC(year, now.getMonth(), now.getDate(), 12);

  for (let y = year; y <= year + 8; y++) {
    if (!isLeapYear(y)) continue;
    const feb29 = new Date(y, 1, 29, 0, 0, 0, 0);
    const feb29Utc = Date.UTC(y, 1, 29, 12);
    if (feb29Utc >= todayUtc) {
      const daysUntil = Math.max(0, Math.round((feb29Utc - todayUtc) / MS_PER_DAY));
      return { date: feb29, daysUntil };
    }
  }
  // Fallback (unreachable within 8 years in Gregorian calendar)
  return { date: new Date(year + 4, 1, 29), daysUntil: 0 };
}

/**
 * Computes exact next birthday info, respecting Feb 29 anniversary rules.
 */
export function getNextBirthday(
  birthDate: Date,
  now: Date,
  feb29Rule: Feb29Rule = 'feb28'
): NextBirthdayInfo {
  const currentYear = now.getFullYear();
  const birthYear = birthDate.getFullYear();

  const anniversaryThisYear = addCalendarYears(
    birthDate,
    currentYear - birthYear,
    feb29Rule
  );

  const isBirthdayToday =
    anniversaryThisYear.getFullYear() === now.getFullYear() &&
    anniversaryThisYear.getMonth() === now.getMonth() &&
    anniversaryThisYear.getDate() === now.getDate();

  let targetDate = anniversaryThisYear;
  let turningAge = currentYear - birthYear;

  if (anniversaryThisYear.getTime() <= now.getTime()) {
    turningAge += 1;
    targetDate = addCalendarYears(birthDate, turningAge, feb29Rule);
  }

  const diffMs = Math.max(0, targetDate.getTime() - now.getTime());
  const daysRemaining = Math.floor(diffMs / MS_PER_DAY);
  const hoursRemaining = Math.floor((diffMs % MS_PER_DAY) / MS_PER_HOUR);
  const minutesRemaining = Math.floor((diffMs % MS_PER_HOUR) / MS_PER_MINUTE);
  const secondsRemaining = Math.floor((diffMs % MS_PER_MINUTE) / MS_PER_SECOND);

  return {
    date: targetDate,
    turningAge,
    isBirthdayToday,
    daysRemaining,
    hoursRemaining,
    minutesRemaining,
    secondsRemaining,
  };
}

/**
 * Computes exact decimal age anchored between the last birthday and the next birthday
 * (so it smoothly advances from N.000000000 to N+1.000000000 across both 365-day and 366-day years).
 */
export function calculateDecimalAge(
  birthDate: Date,
  now: Date,
  feb29Rule: Feb29Rule = 'feb28'
): number {
  if (now.getTime() <= birthDate.getTime()) return 0;

  let years = now.getFullYear() - birthDate.getFullYear();
  let lastBday = addCalendarYears(birthDate, years, feb29Rule);
  if (lastBday.getTime() > now.getTime()) {
    years -= 1;
    lastBday = addCalendarYears(birthDate, years, feb29Rule);
  }
  const nextBday = addCalendarYears(birthDate, years + 1, feb29Rule);
  const yearSpanMs = nextBday.getTime() - lastBday.getTime();
  const elapsedInYearMs = now.getTime() - lastBday.getTime();

  return years + (yearSpanMs > 0 ? elapsedInYearMs / yearSpanMs : 0);
}

/**
 * Computes comprehensive calendar, mortality, and biological/cosmic insights.
 */
export function calculateCalendarInsights(
  birthDate: Date,
  now: Date,
  lifeExpectancy: number = 80,
  feb29Rule: Feb29Rule = 'feb28'
): CalendarInsights {
  const totalMs = Math.max(0, now.getTime() - birthDate.getTime());
  const totalSeconds = Math.floor(totalMs / MS_PER_SECOND);
  const totalMinutes = Math.floor(totalMs / MS_PER_MINUTE);
  const totalHours = Math.floor(totalMs / MS_PER_HOUR);
  const totalDays = Math.floor(totalMs / MS_PER_DAY);
  const totalWeeks = Math.floor(totalDays / 7);
  const decimalAge = calculateDecimalAge(birthDate, now, feb29Rule);

  const expectedEndDate = addCalendarYears(birthDate, lifeExpectancy, feb29Rule);
  const expectedTotalMs = Math.max(1, expectedEndDate.getTime() - birthDate.getTime());
  const percentLived = Math.min(100, Math.max(0, (totalMs / expectedTotalMs) * 100));
  const totalWeeksExpected = Math.round(lifeExpectancy * 52);

  const leapYearsLived = getLeapYearsLived(birthDate, now);
  const { date: nextLeapDay, daysUntil: daysUntilNextLeapDay } = getNextLeapDay(now);
  const nextBirthday = getNextBirthday(birthDate, now, feb29Rule);

  const exactMinutes = totalMs / MS_PER_MINUTE;
  const earthOrbits = totalMs / MEAN_GREGORIAN_YEAR_MS;

  return {
    leapYearsLived,
    wasBornInLeapYear: isLeapYear(birthDate.getFullYear()),
    isLeapDayBirthday: birthDate.getMonth() === 1 && birthDate.getDate() === 29,
    nextLeapDay,
    daysUntilNextLeapDay,
    nextBirthday,
    totals: {
      totalDays,
      totalWeeks,
      totalHours,
      totalMinutes,
      totalSeconds,
      decimalAge,
    },
    lifeProgress: {
      percentLived,
      weeksLived: totalWeeks,
      totalWeeksExpected,
      expectedEndDate,
      hasExceededExpectancy: now.getTime() >= expectedEndDate.getTime(),
    },
    bioCosmic: {
      heartbeats: Math.floor(exactMinutes * AVG_HEARTBEATS_PER_MINUTE),
      breaths: Math.floor(exactMinutes * AVG_BREATHS_PER_MINUTE),
      earthOrbits,
      sunDistanceKm: Math.floor(earthOrbits * EARTH_ORBIT_KM),
    },
  };
}
