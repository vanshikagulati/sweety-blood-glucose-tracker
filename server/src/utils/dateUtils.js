const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_REGEX = /^\d{4}-\d{2}$/;

/**
 * Formats a Date object as local YYYY-MM-DD.
 */
export function formatLocalDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns today's calendar date as YYYY-MM-DD in server local time.
 */
export function getTodayDateString() {
  return formatLocalDate(new Date());
}

/**
 * Validates that a string is a real calendar date in YYYY-MM-DD format.
 */
export function isValidDateString(value) {
  if (typeof value !== 'string' || !DATE_REGEX.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
}

/**
 * Validates a YYYY-MM month string.
 */
export function isValidMonthString(value) {
  if (typeof value !== 'string' || !MONTH_REGEX.test(value)) {
    return false;
  }
  const [, month] = value.split('-').map(Number);
  return month >= 1 && month <= 12;
}

/**
 * Converts a YYYY-MM-DD string into a UTC midnight Date suitable for Prisma @db.Date.
 */
export function parseUtcDate(dateStr) {
  return new Date(`${dateStr}T00:00:00.000Z`);
}

/**
 * Converts a Prisma @db.Date value (or ISO string) into YYYY-MM-DD.
 */
export function formatUtcDate(dateValue) {
  if (typeof dateValue === 'string') {
    return dateValue.slice(0, 10);
  }
  return dateValue.toISOString().slice(0, 10);
}

/**
 * Returns true if dateStr (YYYY-MM-DD) is strictly after today's local date.
 */
export function isFutureDate(dateStr) {
  return dateStr > getTodayDateString();
}

/**
 * Returns the first day (YYYY-MM-01) of the month containing dateStr.
 */
export function getMonthStartDateString(dateStr) {
  return `${dateStr.slice(0, 7)}-01`;
}

/**
 * Given a reference date (YYYY-MM-DD), returns the previous calendar month range.
 */
export function getPreviousMonthRange(dateStr) {
  const [year, month] = dateStr.split('-').map(Number);
  // Day 0 of current month is last day of previous month
  const lastDayPrevMonth = new Date(Date.UTC(year, month - 1, 0));
  const prevYear = lastDayPrevMonth.getUTCFullYear();
  const prevMonthIndex = lastDayPrevMonth.getUTCMonth();
  const prevMonthNum = prevMonthIndex + 1;
  const daysInPrevMonth = lastDayPrevMonth.getUTCDate();

  const monthKey = `${prevYear}-${String(prevMonthNum).padStart(2, '0')}`;
  const startDate = `${monthKey}-01`;
  const endDate = `${monthKey}-${String(daysInPrevMonth).padStart(2, '0')}`;

  const label = lastDayPrevMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  return {
    month: monthKey,
    label,
    startDate,
    endDate,
  };
}

/**
 * Given a specific YYYY-MM month string, returns its full calendar month range.
 */
export function getCalendarMonthRange(monthStr) {
  const [year, month] = monthStr.split('-').map(Number);
  const lastDay = new Date(Date.UTC(year, month, 0));
  const daysInMonth = lastDay.getUTCDate();
  const startDate = `${monthStr}-01`;
  const endDate = `${monthStr}-${String(daysInMonth).padStart(2, '0')}`;
  const label = lastDay.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  return {
    month: monthStr,
    label,
    startDate,
    endDate,
  };
}
