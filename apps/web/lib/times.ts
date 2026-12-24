// The working-out of a day's times (specs/epics/dental-bookings-booking/design.md,
// "How the times for a day are worked out"). Small, separate pieces that never
// touch the database or the clock, so they can be tested directly: opening
// hours plus treatment length plus booked slots gives the list of times.
//
// Dates are the practice's local dates ('YYYY-MM-DD'); times are its local
// wall-clock times ('HH:MM'). Nothing here knows about the server's time zone.

/** The diary is cut into pieces of this many minutes. */
export const STEP_MINUTES = 15;

export type OpeningHours = { opens: string; closes: string };

export type Time = { time: string; free: boolean };

/** "09:30" → 570. */
export function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/** 570 → "09:30". */
export function fromMinutes(total: number): string {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

/** The 15-minute pieces a treatment of `minutes` starting at `start` covers. */
export function piecesCovered(start: string, minutes: number): string[] {
  const from = toMinutes(start);
  const pieces: string[] = [];
  for (let at = from; at < from + minutes; at += STEP_MINUTES) pieces.push(fromMinutes(at));
  return pieces;
}

/**
 * The start times a day offers for a treatment, each free or taken.
 *
 * - `hours`: that day's opening hours, or null when the practice is closed
 *   (no times at all).
 * - Starts are 15-minute steps from opening, and only those where the
 *   treatment, starting there, finishes by closing.
 * - A start is taken when any piece it would need is in `booked`.
 * - `after`: minutes past midnight now, for today: starts at or before it
 *   have passed and are left out. Omit it for any other day.
 */
export function dayTimes({
  hours,
  minutes,
  booked,
  after,
}: {
  hours: OpeningHours | null;
  minutes: number;
  booked: ReadonlySet<string>;
  after?: number;
}): Time[] {
  if (!hours) return [];
  const opens = toMinutes(hours.opens);
  const closes = toMinutes(hours.closes);
  const times: Time[] = [];
  for (let start = opens; start + minutes <= closes; start += STEP_MINUTES) {
    if (after !== undefined && start <= after) continue;
    const time = fromMinutes(start);
    const free = piecesCovered(time, minutes).every((piece) => !booked.has(piece));
    times.push({ time, free });
  }
  return times;
}
