// Helpers for weekly meetings (Fredagsträff, Bibelstudier).

/** Next start of a weekly meeting strictly after `now` (weekday: 0 = Sunday). */
export function nextWeekly(
  now: Date,
  weekday: number,
  hour: number,
  minute = 0
): Date {
  const next = new Date(now);
  next.setDate(now.getDate() + ((weekday - now.getDay() + 7) % 7));
  next.setHours(hour, minute, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 7);
  return next;
}

export interface CountdownParts {
  d: number;
  h: number;
  m: number;
  s: number;
}

export function countdownParts(ms: number): CountdownParts {
  const diff = Math.max(0, ms);
  return {
    d: Math.floor(diff / 86400000),
    h: Math.floor((diff % 86400000) / 3600000),
    m: Math.floor((diff % 3600000) / 60000),
    s: Math.floor((diff % 60000) / 1000),
  };
}

/** Short Swedish "om …" text, e.g. "om 2 d 4 h", "om 3 h 15 min", "om 12 min". */
export function formatUntil(ms: number): string {
  const { d, h, m } = countdownParts(ms);
  if (d > 0) return `om ${d} d ${h} h`;
  if (h > 0) return `om ${h} h ${m} min`;
  return `om ${Math.max(m, 1)} min`;
}
