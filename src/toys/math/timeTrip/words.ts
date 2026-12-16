// Shared words and small helpers for Time Trip (used by the engine and the content pack).
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
export const MONTHS: { name: string; days: number }[] = [
  { name: 'January', days: 31 }, { name: 'February', days: 28 }, { name: 'March', days: 31 }, { name: 'April', days: 30 },
  { name: 'May', days: 31 }, { name: 'June', days: 30 }, { name: 'July', days: 31 }, { name: 'August', days: 31 },
  { name: 'September', days: 30 }, { name: 'October', days: 31 }, { name: 'November', days: 30 }, { name: 'December', days: 31 },
];
/** Shortest to longest. */
export const UNITS = ['second', 'minute', 'hour', 'day', 'week', 'month', 'year'] as const;
export const UNIT_FACTS: { unit: string; per: string; n: number }[] = [
  { unit: 'minute', per: 'second', n: 60 }, { unit: 'hour', per: 'minute', n: 60 }, { unit: 'day', per: 'hour', n: 24 },
  { unit: 'week', per: 'day', n: 7 }, { unit: 'year', per: 'month', n: 12 },
];
/** The parts of a day, in order (used for before and after). */
export const DAY_EVENTS: { say: string; emoji: string }[] = [
  { say: 'wake up', emoji: '⏰' }, { say: 'eat breakfast', emoji: '🥣' }, { say: 'go to school', emoji: '🏫' },
  { say: 'eat lunch', emoji: '🥪' }, { say: 'play outside', emoji: '⚽' }, { say: 'eat dinner', emoji: '🍝' }, { say: 'go to bed', emoji: '🛏️' },
];
/** Things that take a short or long time. rank: 0 seconds, 1 minutes, 2 hours, 3 days, 4 weeks. */
export const ACTIVITIES: { say: string; rank: number; unit: string }[] = [
  { say: 'blink your eyes', rank: 0, unit: 'seconds' }, { say: 'clap your hands', rank: 0, unit: 'seconds' }, { say: 'sneeze', rank: 0, unit: 'seconds' }, { say: 'say your name', rank: 0, unit: 'seconds' },
  { say: 'brush your teeth', rank: 1, unit: 'minutes' }, { say: 'eat a snack', rank: 1, unit: 'minutes' }, { say: 'tidy your room', rank: 1, unit: 'minutes' }, { say: 'read a short story', rank: 1, unit: 'minutes' },
  { say: 'a school day', rank: 2, unit: 'hours' }, { say: 'a long film', rank: 2, unit: 'hours' }, { say: 'sleeping at night', rank: 2, unit: 'hours' }, { say: 'a flight to another country', rank: 2, unit: 'hours' },
  { say: 'a weekend', rank: 3, unit: 'days' }, { say: 'a trip to the mountains', rank: 3, unit: 'days' }, { say: 'a beach holiday', rank: 3, unit: 'days' },
  { say: 'the school holidays', rank: 4, unit: 'weeks' }, { say: 'a long visit to grandma', rank: 4, unit: 'weeks' },
];

export const dayIndexOnCalendar = (startCol: number, date: number) => (startCol + date - 1) % 7;

/** Minutes after midnight to "H:MM" on a 12-hour clock (no am or pm). */
export function fmtTime(mins: number): string {
  const total = ((mins % 1440) + 1440) % 1440;
  const hh = Math.floor(total / 60) % 12 || 12;
  return `${hh}:${String(total % 60).padStart(2, '0')}`;
}
/** A length of time in words: "45 minutes", "1 hour", "1 hour 30 minutes". */
export function fmtLength(mins: number): string {
  const hh = Math.floor(mins / 60), mm = mins % 60;
  const parts: string[] = [];
  if (hh > 0) parts.push(`${hh} hour${hh > 1 ? 's' : ''}`);
  if (mm > 0) parts.push(`${mm} minute${mm > 1 ? 's' : ''}`);
  return parts.join(' ') || '0 minutes';
}

/** The answer string for a sort question: every card with its box, in card order. */
export const sortKey = (ids: string[], placed: Record<string, string>) => ids.map(i => `${i}:${placed[i] ?? ''}`).join('|');
