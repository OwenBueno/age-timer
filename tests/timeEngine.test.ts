import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isLeapYear,
  daysInMonth,
  addCalendarYears,
  calculateExactDuration,
  getLeapYearsLived,
  getNextBirthday,
  calculateCalendarInsights,
  parseLocalBirthIso,
  formatLocalBirthIso,
} from '../lib/timeEngine.ts';

test('isLeapYear handles standard, century, and 400-year Gregorian rules', () => {
  assert.equal(isLeapYear(1900), false);
  assert.equal(isLeapYear(2000), true);
  assert.equal(isLeapYear(2004), true);
  assert.equal(isLeapYear(2023), false);
  assert.equal(isLeapYear(2024), true);
  assert.equal(isLeapYear(2026), false);
  assert.equal(isLeapYear(2100), false);
  assert.equal(isLeapYear(2400), true);
});

test('daysInMonth returns exact month lengths for leap and non-leap years', () => {
  assert.equal(daysInMonth(2023, 1), 28);
  assert.equal(daysInMonth(2024, 1), 29);
  assert.equal(daysInMonth(1900, 1), 28);
  assert.equal(daysInMonth(2000, 1), 29);
  assert.equal(daysInMonth(2024, 0), 31);
  assert.equal(daysInMonth(2024, 3), 30);
});

test('calculateExactDuration respects month lengths across Jan 31 -> Feb/Mar', () => {
  // Non-leap year 2023: Jan 31 -> Feb 28 is 1 month 0 days; -> Mar 1 is 1 month 1 day
  const start2023 = new Date(2023, 0, 31, 0, 0, 0, 0);
  const feb28_2023 = new Date(2023, 1, 28, 0, 0, 0, 0);
  const mar1_2023 = new Date(2023, 2, 1, 0, 0, 0, 0);

  const d1 = calculateExactDuration(start2023, feb28_2023);
  assert.deepEqual(
    { y: d1.years, m: d1.months, d: d1.days },
    { y: 0, m: 1, d: 0 }
  );

  const d2 = calculateExactDuration(start2023, mar1_2023);
  assert.deepEqual(
    { y: d2.years, m: d2.months, d: d2.days },
    { y: 0, m: 1, d: 1 }
  );

  // Leap year 2024: Jan 31 -> Feb 28 is 0 months 28 days; -> Feb 29 is 1 month 0 days
  const start2024 = new Date(2024, 0, 31, 0, 0, 0, 0);
  const feb28_2024 = new Date(2024, 1, 28, 0, 0, 0, 0);
  const feb29_2024 = new Date(2024, 1, 29, 0, 0, 0, 0);

  const d3 = calculateExactDuration(start2024, feb28_2024);
  assert.deepEqual(
    { y: d3.years, m: d3.months, d: d3.days },
    { y: 0, m: 0, d: 28 }
  );

  const d4 = calculateExactDuration(start2024, feb29_2024);
  assert.deepEqual(
    { y: d4.years, m: d4.months, d: d4.days },
    { y: 0, m: 1, d: 0 }
  );
});

test('Feb 29 birthday handles feb28 vs mar1 anniversary rules in non-leap years', () => {
  const birth = new Date(2000, 1, 29, 12, 0, 0, 0);
  const feb28_2026 = new Date(2026, 1, 28, 12, 0, 0, 0);
  const mar1_2026 = new Date(2026, 2, 1, 12, 0, 0, 0);

  const withFeb28 = calculateExactDuration(birth, feb28_2026, { feb29Rule: 'feb28' });
  assert.deepEqual(
    { y: withFeb28.years, m: withFeb28.months, d: withFeb28.days },
    { y: 26, m: 0, d: 0 }
  );

  const withMar1Before = calculateExactDuration(birth, feb28_2026, { feb29Rule: 'mar1' });
  assert.deepEqual(
    { y: withMar1Before.years, m: withMar1Before.months, d: withMar1Before.days },
    { y: 25, m: 11, d: 27 }
  );

  const withMar1On = calculateExactDuration(birth, mar1_2026, { feb29Rule: 'mar1' });
  assert.deepEqual(
    { y: withMar1On.years, m: withMar1On.months, d: withMar1On.days },
    { y: 26, m: 0, d: 0 }
  );
});

test('getLeapYearsLived accurately checks whether Feb 29 actually occurred between birth and now', () => {
  // Born March 1, 2000 -> did NOT live through Feb 29, 2000
  const afterLeap2000 = new Date(2000, 2, 1, 0, 0, 0, 0);
  const now2026 = new Date(2026, 11, 13, 0, 0, 0, 0);
  assert.deepEqual(
    getLeapYearsLived(afterLeap2000, now2026),
    [2004, 2008, 2012, 2016, 2020, 2024]
  );

  // Born Feb 29, 2000 -> DID live through Feb 29, 2000
  const onLeap2000 = new Date(2000, 1, 29, 14, 30, 0, 0);
  assert.deepEqual(
    getLeapYearsLived(onLeap2000, now2026),
    [2000, 2004, 2008, 2012, 2016, 2020, 2024]
  );

  // Before Feb 29, 2024 -> does NOT include 2024 yet
  const beforeLeap2024 = new Date(2024, 1, 28, 23, 59, 59, 999);
  assert.deepEqual(
    getLeapYearsLived(afterLeap2000, beforeLeap2024),
    [2004, 2008, 2012, 2016, 2020]
  );
});

test('sub-second precision and countdown milliseconds behave monotonically', () => {
  const start = new Date(2026, 5, 10, 10, 0, 0, 250);
  const end = new Date(2026, 5, 10, 10, 0, 1, 100);
  const dur = calculateExactDuration(start, end);
  assert.equal(dur.seconds, 0);
  assert.equal(dur.milliseconds, 850);

  // Negative/zero clamping when life expectancy exceeded
  const zeroDur = calculateExactDuration(end, start);
  assert.equal(zeroDur.isZero, true);
  assert.equal(zeroDur.totalMs, 0);
});

test('getNextBirthday and calculateCalendarInsights produce exact milestones', () => {
  const birth = new Date(1996, 4, 15, 8, 30, 0, 0);
  const now = new Date(2026, 4, 14, 8, 30, 0, 0);
  const nextBday = getNextBirthday(birth, now);
  assert.equal(nextBday.turningAge, 30);
  assert.equal(nextBday.daysRemaining, 1);
  assert.equal(nextBday.isBirthdayToday, false);

  const insights = calculateCalendarInsights(birth, now, 80, 'feb28');
  assert.equal(insights.wasBornInLeapYear, true);
  assert.equal(insights.isLeapDayBirthday, false);
  assert.equal(insights.lifeProgress.expectedEndDate.getFullYear(), 2076);
  assert.ok(insights.lifeProgress.percentLived > 37 && insights.lifeProgress.percentLived < 38);
  assert.ok(insights.bioCosmic.heartbeats > 1_000_000_000);
});

test('parseLocalBirthIso and formatLocalBirthIso round-trip cleanly and reject invalid dates', () => {
  const d = new Date(2000, 1, 29, 7, 5, 9, 0);
  const iso = formatLocalBirthIso(d);
  assert.equal(iso, '2000-02-29T07:05:09');
  const parsed = parseLocalBirthIso(iso);
  assert.ok(parsed);
  assert.equal(parsed.getFullYear(), 2000);
  assert.equal(parsed.getMonth(), 1);
  assert.equal(parsed.getDate(), 29);
  assert.equal(parsed.getHours(), 7);

  // Feb 29 on non-leap year 2023 must be rejected
  assert.equal(parseLocalBirthIso('2023-02-29T00:00:00'), null);
});
