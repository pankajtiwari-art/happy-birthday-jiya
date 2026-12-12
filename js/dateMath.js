/**
 * Pure date calculations anchored to 25 September.
 * Zero DOM dependencies so it can be unit-tested directly in Node.
 */

export const SPECIAL_MONTH_INDEX = 8; // September (0-indexed)
export const SPECIAL_DAY = 25;

/**
 * Checks whether the provided Date falls on 25 September in local time.
 * @param {Date} now
 * @returns {boolean}
 */
export function isSeptember25(now = new Date()) {
  return (
    now.getMonth() === SPECIAL_MONTH_INDEX &&
    now.getDate() === SPECIAL_DAY
  );
}

/**
 * Returns the Date representing the next upcoming 25 September 00:00:00 local time.
 * If `now` is already 25 September, returns next year's 25 September.
 * @param {Date} now
 * @returns {Date}
 */
export function getNextSeptember25(now = new Date()) {
  const year = now.getFullYear();
  const candidate = new Date(year, SPECIAL_MONTH_INDEX, SPECIAL_DAY, 0, 0, 0, 0);
  if (now.getTime() < candidate.getTime()) {
    return candidate;
  }
  return new Date(year + 1, SPECIAL_MONTH_INDEX, SPECIAL_DAY, 0, 0, 0, 0);
}

/**
 * Returns the Date representing the most recent past (or current) 25 September 00:00:00 local time.
 * @param {Date} now
 * @returns {Date}
 */
export function getLastSeptember25(now = new Date()) {
  const year = now.getFullYear();
  const thisYear = new Date(year, SPECIAL_MONTH_INDEX, SPECIAL_DAY, 0, 0, 0, 0);
  if (now.getTime() >= thisYear.getTime()) {
    return thisYear;
  }
  return new Date(year - 1, SPECIAL_MONTH_INDEX, SPECIAL_DAY, 0, 0, 0, 0);
}

/**
 * Computes full live countdown and elapsed metrics for 25 September.
 * @param {Date} now
 */
export function getSeptember25Metrics(now = new Date()) {
  const todayIsSpecial = isSeptember25(now);
  const nextTarget = getNextSeptember25(now);
  const lastTarget = getLastSeptember25(now);

  const diffMs = Math.max(0, nextTarget.getTime() - now.getTime());
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const elapsedMs = Math.max(0, now.getTime() - lastTarget.getTime());
  const daysSinceLast = Math.floor(elapsedMs / 86400000);

  return {
    todayIsSpecial,
    nextYear: nextTarget.getFullYear(),
    lastYear: lastTarget.getFullYear(),
    days,
    hours,
    minutes,
    seconds,
    daysSinceLast,
  };
}

/**
 * Pads a non-negative integer to 2 digits for tabular clock displays.
 * @param {number} value
 * @returns {string}
 */
export function padTwo(value) {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}
