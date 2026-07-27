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
