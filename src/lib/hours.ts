/**
 * Business-hours helpers. All calculations are done in JST (UTC+9, no DST),
 * independent of the server/browser timezone (Vercel runs in UTC).
 */

export type HoursRow = {
  /** 0 = Sunday … 6 = Saturday */
  weekday: number;
  /** "HH:MM" or "HH:MM:SS" */
  openTime: string;
  closeTime: string;
  /** true when closeTime is on the following calendar day (e.g. 18:00 → 翌05:00) */
  closesNextDay: boolean;
};

export const WEEKDAY_LABELS = ["日", "月", "火", "水", "木", "金", "土"] as const;

const JST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** Minutes since midnight for "HH:MM[:SS]". */
export function toMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

/** "05:00:00" → "5:00" */
export function formatTime(t: string): string {
  const [h, m] = t.split(":");
  return `${Number(h)}:${m}`;
}

/** JST weekday (0–6) and minutes since JST midnight for an instant. */
export function jstClock(at: Date): { weekday: number; minutes: number } {
  const d = new Date(at.getTime() + JST_OFFSET_MS);
  return { weekday: d.getUTCDay(), minutes: d.getUTCHours() * 60 + d.getUTCMinutes() };
}

function is24h(row: HoursRow) {
  return row.closesNextDay && toMinutes(row.openTime) === toMinutes(row.closeTime);
}

/** Is the shop open at `at`? Considers today's slot and yesterday's slot spilling past midnight. */
export function isOpenAt(hours: HoursRow[], at: Date = new Date()): boolean {
  const { weekday, minutes } = jstClock(at);
  const today = hours.find((h) => h.weekday === weekday);
  const yesterday = hours.find((h) => h.weekday === (weekday + 6) % 7);

  if (today) {
    if (is24h(today)) return true;
    const open = toMinutes(today.openTime);
    const close = toMinutes(today.closeTime);
    if (today.closesNextDay ? minutes >= open : minutes >= open && minutes < close) return true;
  }
  if (yesterday?.closesNextDay && !is24h(yesterday) && minutes < toMinutes(yesterday.closeTime)) return true;
  // A 24h slot yesterday covers the whole of today's early hours as well.
  if (yesterday && is24h(yesterday) && today === undefined) return minutes < toMinutes(yesterday.closeTime);
  return false;
}

/** "10:00〜翌5:00" / "24時間営業" */
export function formatSlot(row: HoursRow): string {
  if (is24h(row)) return "24時間営業";
  return `${formatTime(row.openTime)}〜${row.closesNextDay ? "翌" : ""}${formatTime(row.closeTime)}`;
}

/** Compact one-line summary, e.g. "10:00〜翌5:00（定休日：水）" or "毎日 6:00〜24:00". */
export function summarizeHours(hours: HoursRow[]): string {
  if (hours.length === 0) return "営業時間はお問い合わせください";
  const slots = new Set(hours.map(formatSlot));
  const closed = WEEKDAY_LABELS.filter((_, i) => !hours.some((h) => h.weekday === i));
  if (slots.size === 1) {
    const slot = [...slots][0];
    return closed.length === 0 ? `年中無休 ${slot}` : `${slot}（定休日：${closed.join("・")}）`;
  }
  return "曜日により異なります";
}

/** Rows for a 7-day table, Monday first (common in Japanese listings). */
export function weeklyTable(hours: HoursRow[]): { label: string; weekday: number; text: string }[] {
  return [1, 2, 3, 4, 5, 6, 0].map((wd) => {
    const row = hours.find((h) => h.weekday === wd);
    return { label: WEEKDAY_LABELS[wd], weekday: wd, text: row ? formatSlot(row) : "定休日" };
  });
}
