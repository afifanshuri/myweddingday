// A saved wedding date is an exact day (YYYY-MM-DD), a month (YYYY-MM), or null (not decided yet).

const EXACT = /^(\d{4})-(\d{2})-(\d{2})$/;
const MONTH = /^(\d{4})-(\d{2})$/;

export type WeddingDateMode = "none" | "exact" | "month";

/** Which kind of date is saved; anything unreadable counts as not decided. */
export function weddingDateMode(date: string | null): WeddingDateMode {
  if (date && EXACT.test(date) && localDay(date)) return "exact";
  const month = date && MONTH.exec(date);
  if (month && Number(month[2]) >= 1 && Number(month[2]) <= 12) return "month";
  return "none";
}

/** The exact day as a local Date, or null if it isn't a real day (2027-02-30). */
export function localDay(date: string): Date | null {
  const match = EXACT.exec(date);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const value = new Date(year, month - 1, day);
  return value.getMonth() === month - 1 && value.getDate() === day ? value : null;
}

/** "14 December 2027", "December 2027", or null when no date is decided. One formatter for every screen. */
export function formatWeddingDate(date: string | null, locale: string): string | null {
  const mode = weddingDateMode(date);
  if (mode === "exact") return localDay(date!)!.toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" });
  if (mode === "month") {
    const [year, month] = date!.split("-").map(Number);
    return new Date(year, month - 1, 1).toLocaleDateString(locale, { month: "long", year: "numeric" });
  }
  return null;
}
