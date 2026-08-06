/**
 * Timezone-aware date utilities that run safely in both client and server environments.
 * These rely strictly on standard ECMA Intl APIs without referencing window or document.
 */

/**
 * Gets a formatted YYYY-MM-DD date string in the target timezone.
 */
export function getZonedDateString(date: Date, timezone: string): string {
  try {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone || "UTC",
      year: "numeric",
      month: "numeric",
      day: "numeric",
    });

    const parts = formatter.formatToParts(date);
    const val = Object.fromEntries(parts.map((p) => [p.type, p.value]));

    const year = val.year;
    const month = val.month.padStart(2, "0");
    const day = val.day.padStart(2, "0");

    return `${year}-${month}-${day}`;
  } catch (e) {
    // Fail-safe default to UTC
    return date.toISOString().split("T")[0];
  }
}

/**
 * Calculates remaining days between a target date and current date in a specific timezone.
 */
export function getDaysRemaining(targetDateStr: string, timezone: string): number {
  try {
    const now = new Date();
    const target = new Date(targetDateStr);

    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone || "UTC",
      year: "numeric",
      month: "numeric",
      day: "numeric",
    });

    const nowParts = formatter.formatToParts(now);
    const targetParts = formatter.formatToParts(target);

    const nowVal = Object.fromEntries(nowParts.map((p) => [p.type, p.value]));
    const targetVal = Object.fromEntries(targetParts.map((p) => [p.type, p.value]));

    const nowMidnight = new Date(
      Number(nowVal.year),
      Number(nowVal.month) - 1,
      Number(nowVal.day)
    );
    const targetMidnight = new Date(
      Number(targetVal.year),
      Number(targetVal.month) - 1,
      Number(targetVal.day)
    );

    const diffTime = targetMidnight.getTime() - nowMidnight.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  } catch (e) {
    // Fallback if formatting fails
    const diffTime = new Date(targetDateStr).getTime() - Date.now();
    return Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  }
}

/**
 * Calculates a target date in the user's timezone based on a duration in days.
 * Returns ISO string representation of midnight in target timezone.
 */
export function calculateTargetDate(durationDays: number, timezone: string): string {
  try {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone || "UTC",
      year: "numeric",
      month: "numeric",
      day: "numeric",
    });

    const parts = formatter.formatToParts(now);
    const val = Object.fromEntries(parts.map((p) => [p.type, p.value]));

    // 1. Calculate the target calendar date in target timezone
    // Construct a Date object representing today at UTC midnight
    const targetMidnightUTC = new Date(
      Date.UTC(Number(val.year), Number(val.month) - 1, Number(val.day))
    );
    // Add the duration days to get target calendar date
    targetMidnightUTC.setUTCDate(targetMidnightUTC.getUTCDate() + durationDays);

    const targetYear = targetMidnightUTC.getUTCFullYear();
    const targetMonth = targetMidnightUTC.getUTCMonth() + 1;
    const targetDay = targetMidnightUTC.getUTCDate();

    // 2. Start with UTC Noon on that target date guess
    let targetDate = new Date(Date.UTC(targetYear, targetMonth - 1, targetDay, 12, 0, 0));

    // 3. Format this targetDate in the user's timezone to verify if it lands on the correct day
    const checkParts = formatter.formatToParts(targetDate);
    const checkVal = Object.fromEntries(checkParts.map((p) => [p.type, p.value]));

    const checkYear = Number(checkVal.year);
    const checkMonth = Number(checkVal.month);
    const checkDay = Number(checkVal.day);

    // Compare check date with target date
    if (checkYear !== targetYear || checkMonth !== targetMonth || checkDay !== targetDay) {
      const checkTime = Date.UTC(checkYear, checkMonth - 1, checkDay);
      const targetTime = Date.UTC(targetYear, targetMonth - 1, targetDay);
      const diffMs = targetTime - checkTime;
      targetDate = new Date(targetDate.getTime() + diffMs);
    }

    return targetDate.toISOString();
  } catch (e) {
    // TODO: falls back to local time, not user timezone, in case it needs revisiting later
    const target = new Date();
    target.setDate(target.getDate() + durationDays);
    return target.toISOString();
  }
}

/**
 * Adds a number of days to a YYYY-MM-DD date string, returning a new YYYY-MM-DD date string.
 * This performs pure calendar arithmetic using UTC dates to avoid any timezone/DST shifts.
 */
export function addDaysToDateString(dateStr: string, days: number): string {
  try {
    const parts = dateStr.split("-");
    const year = Number(parts[0]);
    const month = Number(parts[1]) - 1; // 0-indexed month
    const day = Number(parts[2]);

    const date = new Date(Date.UTC(year, month, day));
    date.setUTCDate(date.getUTCDate() + days);

    const y = date.getUTCFullYear();
    const m = String(date.getUTCMonth() + 1).padStart(2, "0");
    const d = String(date.getUTCDate()).padStart(2, "0");

    return `${y}-${m}-${d}`;
  } catch (e) {
    // Fallback if parsing fails
    const date = new Date(dateStr);
    date.setDate(date.getDate() + days);
    return date.toISOString().split("T")[0];
  }
}


