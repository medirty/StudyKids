import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, randInt, shuffle } from '../../core/rng';
import { ACTIVITIES, DAYS, DAY_EVENTS, MONTHS, UNITS, UNIT_FACTS, fmtLength, fmtTime, sortKey } from '../../toys/math/timeTrip/words';

export type TimeKind =
  | 'dayNext' | 'dayBefore' | 'relDay' | 'monthNext' | 'monthBefore' | 'monthBetween' | 'beforeAfter' | 'longer'
  | 'dayOrder' | 'monthOrder' | 'sortQuick' | 'unitOrderTiles' | 'sortTimeOrLength' | 'endTimeDial'
  | 'unitCompare' | 'unitOrder' | 'unitFact' | 'weekdayOf' | 'weekLater' | 'countDay' | 'nthDay'
  | 'chooseUnit' | 'timeOrLength' | 'endTime' | 'length' | 'tableRead' | 'tableBus' | 'tableNext' | 'tableTrip';
export interface CalendarData { month: string; startCol: number; days: number } // startCol: 0 = Monday
/** Every question is a short list of choices. `tip` is a soft nudge (no numbers), `note` the explanation. */
export type TimeQuestion = Question & {
  kind: TimeKind; target: string; options: string[]; tip: string; note: string;
  calendar?: CalendarData; table?: string[][];
  /** How the child answers. Missing = choice cards. order: tiles in order. date: tap the calendar. cell: tap the timetable.
   *  dial: count on from a start time. sort: drag cards into two boxes. */
  form?: 'order' | 'date' | 'cell' | 'dial' | 'sort';
  tiles?: string[];
  dial?: { start: number };
  sort?: { items: { id: string; label: string }[]; bins: { id: string; label: string; emoji: string }[] };
};


type Maker = (rng: Rng) => Omit<TimeQuestion, 'id'>;

const options = (rng: Rng, answer: string, wrong: string[]): string[] =>
  shuffle(rng, [answer, ...shuffle(rng, [...new Set(wrong)].filter(w => w !== answer)).slice(0, 3)]);
const numberOptions = (rng: Rng, answer: number, wrong: number[]): string[] =>
  options(rng, String(answer), wrong.filter(w => w >= 0 && w !== answer).map(String));

const art = (u: string) => (u === 'hour' ? 'an' : 'a');
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const ORD = ['', 'first', 'second', 'third'];
function ordinal(n: number): string {
  const r = n % 100;
  if (r >= 11 && r <= 13) return `${n}th`;
  return `${n}${({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'}`;
}

// 1Gt.02: days of the week and months of the year, in order.
const dayNext: Maker = rng => {
  const d = randInt(rng, 0, 6), target = DAYS[(d + 1) % 7];
  return { kind: 'dayNext', prompt: `Which day comes after ${DAYS[d]}?`, target, options: options(rng, target, [...DAYS]),
    tip: 'Say the days in order, starting at Monday.', note: `The days go in order. After ${DAYS[d]} comes ${target}.` };
};
const dayBefore: Maker = rng => {
  const d = randInt(rng, 0, 6), target = DAYS[(d + 6) % 7];
  return { kind: 'dayBefore', prompt: `Which day comes before ${DAYS[d]}?`, target, options: options(rng, target, [...DAYS]),
    tip: 'Say the days in order, then step back one.', note: `The days go in order. ${target} comes just before ${DAYS[d]}.` };
};
const relDay: Maker = rng => {
  const d = randInt(rng, 0, 6), tomorrow = rng() < 0.5;
  const target = DAYS[(d + (tomorrow ? 1 : 6)) % 7];
  return { kind: 'relDay', prompt: `Today is ${DAYS[d]}. What day is ${tomorrow ? 'tomorrow' : 'yesterday'}?`, target, options: options(rng, target, [...DAYS]),
    tip: tomorrow ? 'Tomorrow is the next day.' : 'Yesterday is the day before today.',
    note: `${tomorrow ? 'Tomorrow is the day after' : 'Yesterday was the day before'} ${DAYS[d]}: ${target}.` };
};
const monthNext: Maker = rng => {
  const m = randInt(rng, 0, 11), target = MONTHS[(m + 1) % 12].name;
  return { kind: 'monthNext', prompt: `Which month comes after ${MONTHS[m].name}?`, target, options: options(rng, target, MONTHS.map(x => x.name)),
    tip: 'Say the months in order, starting at January.', note: `The months go in order. After ${MONTHS[m].name} comes ${target}.` };
};
const monthBefore: Maker = rng => {
  const m = randInt(rng, 0, 11), target = MONTHS[(m + 11) % 12].name;
  return { kind: 'monthBefore', prompt: `Which month comes before ${MONTHS[m].name}?`, target, options: options(rng, target, MONTHS.map(x => x.name)),
    tip: 'Say the months in order, then step back one.', note: `The months go in order. ${target} comes just before ${MONTHS[m].name}.` };
};
const monthBetween: Maker = rng => {
  const m = randInt(rng, 0, 11), target = MONTHS[(m + 1) % 12].name;
  const a = MONTHS[m].name, c = MONTHS[(m + 2) % 12].name;
  return { kind: 'monthBetween', prompt: `Which month is between ${a} and ${c}?`, target, options: options(rng, target, MONTHS.map(x => x.name)),
    tip: `Say the months in order, from ${a}.`, note: `${a}, ${target}, ${c}: ${target} is in the middle.` };
};

// 1Gt.01: the language of time (before, after, longer, quicker).
const beforeAfter: Maker = rng => {
  const i = randInt(rng, 0, DAY_EVENTS.length - 1);
  let j = randInt(rng, 0, DAY_EVENTS.length - 2);
  if (j >= i) j++;
  const target = i < j ? 'before' : 'after';
  return { kind: 'beforeAfter', prompt: `We ${DAY_EVENTS[i].say} ___ we ${DAY_EVENTS[j].say}.`, target, options: shuffle(rng, ['before', 'after']),
    tip: 'Think about your day, from morning to night.', note: `In the day, we ${DAY_EVENTS[i].say} ${target} we ${DAY_EVENTS[j].say}.` };
};
const unitWord = ['seconds', 'minutes', 'hours', 'days', 'weeks'];
const longer: Maker = rng => {
  const a = pick(rng, ACTIVITIES);
  const b = pick(rng, ACTIVITIES.filter(x => x.rank !== a.rank));
  const quick = rng() < 0.5;
  const long = a.rank > b.rank ? a : b, short = a.rank > b.rank ? b : a;
  const target = (quick ? short : long).say;
  return { kind: 'longer', prompt: quick ? 'Which is quicker?' : 'Which takes longer?', target, options: shuffle(rng, [a.say, b.say]),
    tip: 'Think: seconds are quick, then minutes, hours and days.',
    note: `${cap(short.say)} takes ${unitWord[short.rank]}. ${cap(long.say)} takes ${unitWord[long.rank]}, so it is longer.` };
};

// Grade 1 tiles: put the parts of a day, or three months, in order.
const orderTiles = (rng: Rng, correct: string[]): string[] => {
  let t = shuffle(rng, correct);
  while (t.join('|') === correct.join('|')) t = shuffle(rng, correct);
  return t;
};
const dayOrder: Maker = rng => {
  const idx = shuffle(rng, DAY_EVENTS.map((_, i) => i)).slice(0, 3).sort((a, b) => a - b);
  const correct = idx.map(i => `${DAY_EVENTS[i].emoji} ${cap(DAY_EVENTS[i].say)}`);
  return { kind: 'dayOrder', form: 'order', options: [], tiles: orderTiles(rng, correct), target: correct.join('|'),
    prompt: 'Put the day in order. What comes first?', tip: 'Think about your day, from morning to night.',
    note: `In the day we ${idx.map(i => DAY_EVENTS[i].say).join(', then ')}.` };
};
const monthOrder: Maker = rng => {
  const m = randInt(rng, 0, 9), correct = [0, 1, 2].map(k => MONTHS[m + k].name);
  return { kind: 'monthOrder', form: 'order', options: [], tiles: orderTiles(rng, correct), target: correct.join('|'),
    prompt: 'Put the months in order.', tip: 'Say the months in order, starting at January.',
    note: `The months go ${correct.join(', ')}.` };
};
// Grade 1 sort: quick things and things that take days or weeks.
const sortQuick: Maker = rng => {
  const quick = shuffle(rng, ACTIVITIES.filter(a => a.rank === 0)).slice(0, 2);
  const long = shuffle(rng, ACTIVITIES.filter(a => a.rank >= 3)).slice(0, 2);
  const items = shuffle(rng, [...quick, ...long]).map((a, i) => ({ id: `i${i}`, label: cap(a.say), quick: quick.includes(a) }));
  const target = sortKey(items.map(i => i.id), Object.fromEntries(items.map(i => [i.id, i.quick ? 'quick' : 'long'])));
  return { kind: 'sortQuick', form: 'sort', options: [], target, prompt: 'Which are quick? Which take days or weeks?',
    sort: { items: items.map(({ id, label }) => ({ id, label })), bins: [{ id: 'quick', label: 'Quick', emoji: '⚡' }, { id: 'long', label: 'Long time', emoji: '🐢' }] },
    tip: 'Think: a few seconds, or many days?', note: `Quick: ${quick.map(a => a.say).join(', ')}. Long time: ${long.map(a => a.say).join(', ')}.` };
};

// 2Gt.01: order and compare units of time.
const unitCompare: Maker = rng => {
  const a = randInt(rng, 0, UNITS.length - 1);
  let b = randInt(rng, 0, UNITS.length - 2);
  if (b >= a) b++;
  const ua = UNITS[a], ub = UNITS[b], longerOne = a > b ? ua : ub, shorterOne = a > b ? ub : ua;
  const wantLonger = rng() < 0.5, target = wantLonger ? longerOne : shorterOne;
  return { kind: 'unitCompare', prompt: `Which is ${wantLonger ? 'longer' : 'shorter'}: ${art(ua)} ${ua} or ${art(ub)} ${ub}?`, target,
    options: shuffle(rng, [ua, ub]), tip: 'Order them from the shortest: second, minute, hour, day, week, month, year.',
    note: `A ${shorterOne} is shorter than a ${longerOne}. From shortest: second, minute, hour, day, week, month, year.` };
};
const unitOrder: Maker = rng => {
  const idx = shuffle(rng, UNITS.map((_, i) => i)).slice(0, 3);
  const us = idx.map(i => UNITS[i]);
  const wantLongest = rng() < 0.5;
  const target = UNITS[wantLongest ? Math.max(...idx) : Math.min(...idx)];
  return { kind: 'unitOrder', prompt: `Which is the ${wantLongest ? 'longest' : 'shortest'}: ${us.map(u => `${art(u)} ${u}`).join(', ')}?`, target,
    options: shuffle(rng, us), tip: 'Order them from the shortest: second, minute, hour, day, week, month, year.',
    note: `From shortest to longest: second, minute, hour, day, week, month, year. So the ${wantLongest ? 'longest' : 'shortest'} here is the ${target}.` };
};
const FACT_POOL = [7, 12, 24, 30, 60, 100];
const unitFact: Maker = rng => {
  const f = pick(rng, UNIT_FACTS);
  return { kind: 'unitFact', prompt: `How many ${f.per}s are in one ${f.unit}?`, target: String(f.n),
    options: numberOptions(rng, f.n, FACT_POOL), tip: 'Think of a clock or a calendar.',
    note: `There are ${f.n} ${f.per}s in one ${f.unit}.` };
};
// 3Gt.01: more time facts (half hours, quarter hours, whole hours).
const unitFact3: Maker = rng => {
  const r = randInt(rng, 0, 3);
  if (r === 0) return { kind: 'unitFact', prompt: 'How many minutes are in half an hour?', target: '30', options: numberOptions(rng, 30, FACT_POOL.concat(15)),
    tip: 'An hour has sixty minutes. Half means two equal parts.', note: 'An hour is 60 minutes. Half of 60 is 30.' };
  if (r === 1) return { kind: 'unitFact', prompt: 'How many minutes are in a quarter of an hour?', target: '15', options: numberOptions(rng, 15, FACT_POOL.concat(45)),
    tip: 'An hour has sixty minutes. A quarter means four equal parts.', note: 'An hour is 60 minutes. A quarter of 60 is 15.' };
  const w = randInt(rng, 2, 4), n = 60 * w;
  return { kind: 'unitFact', prompt: `How many minutes are in ${w} hours?`, target: String(n), options: numberOptions(rng, n, [60 * (w - 1), 60 * (w + 1), 100 * w, 30 * w]),
    tip: 'Each hour has the same number of minutes. Count them one hour at a time.', note: `Each hour is 60 minutes, so ${w} hours is ${n} minutes.` };
};

const unitOrderTiles: Maker = rng => {
  const idx = shuffle(rng, UNITS.map((_, i) => i)).slice(0, 4).sort((a, b) => a - b);
  const correct = idx.map(i => cap(UNITS[i]));
  return { kind: 'unitOrderTiles', form: 'order', options: [], tiles: orderTiles(rng, correct), target: correct.join('|'),
    prompt: 'Put these in order. Shortest first!', tip: 'Order them from the shortest: second, minute, hour, day, week, month, year.',
    note: `From shortest to longest: ${correct.join(', ')}.` };
};

// 2Gt.03: calendars.
const calendar = (rng: Rng): CalendarData => {
  const m = pick(rng, MONTHS);
  return { month: m.name, startCol: randInt(rng, 0, 6), days: m.days };
};
const weekdayOf: Maker = rng => {
  const cal = calendar(rng), date = randInt(rng, 1, cal.days);
  const target = DAYS[(cal.startCol + date - 1) % 7];
  return { kind: 'weekdayOf', calendar: cal, prompt: `Which day of the week is the ${ordinal(date)}?`, target, options: options(rng, target, [...DAYS]),
    tip: 'Find the date, then look up to the top of its column.', note: `Go up from the ${ordinal(date)} to the top of its column. It is ${target}.` };
};
const weekLater: Maker = rng => {
  const cal = calendar(rng), date = randInt(rng, 1, cal.days - 7), answer = date + 7;
  return { kind: 'weekLater', form: 'date', calendar: cal, prompt: `Today is the ${ordinal(date)}. Tap the date one week later.`, target: String(answer),
    options: [],
    tip: 'One week later is the date just below, in the next row.', note: `One week is 7 days. ${date} + 7 = ${answer}. It is the next row down, same column.` };
};
const countDay: Maker = rng => {
  const cal = calendar(rng), w = randInt(rng, 0, 6);
  let n = 0;
  for (let d = 1; d <= cal.days; d++) if ((cal.startCol + d - 1) % 7 === w) n++;
  return { kind: 'countDay', calendar: cal, prompt: `How many ${DAYS[w]}s are in this month?`, target: String(n),
    options: numberOptions(rng, n, [n - 1, n + 1, n + 2, n - 2]),
    tip: `Look down the ${DAYS[w]} column and count the dates.`, note: `Count the dates in the ${DAYS[w]} column. There are ${n}.` };
};
const nthDay: Maker = rng => {
  const cal = calendar(rng), w = randInt(rng, 0, 6), n = randInt(rng, 1, 3);
  const first = ((w - cal.startCol + 7) % 7) + 1, date = first + 7 * (n - 1);
  if (date > cal.days) return nthDay(rng);
  return { kind: 'nthDay', form: 'date', calendar: cal, prompt: `Tap the ${ORD[n]} ${DAYS[w]} on the calendar.`, target: String(date),
    options: [],
    tip: `Find the ${DAYS[w]} column, then count down from the top.`, note: `The ${ORD[n]} ${DAYS[w]} is on the ${ordinal(date)}. Each week later is the next row.` };
};

// 3Gt.01: choose a unit of time.
const chooseUnit: Maker = rng => {
  const a = pick(rng, ACTIVITIES), target = a.unit;
  return { kind: 'chooseUnit', prompt: `Which unit fits best for: ${a.say}?`, target, options: options(rng, target, unitWord.filter(u => u !== target)),
    tip: 'Is it very quick, or very long? Pick the unit that fits.', note: `${cap(a.say)} takes ${target}, so ${target} is the unit to use.` };
};
// 3Gt.04: a time of day versus a length of time.
const TIMES_OF_DAY = ['3:30', '8:00', '10:15', 'half past two', 'quarter to six', 'quarter past nine'];
const LENGTHS = ['25 minutes', '2 hours', 'half an hour', '45 minutes', '1 hour 30 minutes', '10 minutes'];
const timeOrLength: Maker = rng => {
  const isTime = rng() < 0.5, x = pick(rng, isTime ? TIMES_OF_DAY : LENGTHS);
  const target = isTime ? 'a time of day' : 'a length of time';
  return { kind: 'timeOrLength', prompt: `Is "${x}" a time of day or a length of time?`, target, options: shuffle(rng, ['a time of day', 'a length of time']),
    tip: 'A time tells when. A length of time tells how long.',
    note: isTime ? `"${x}" tells when something happens, so it is a time of day.` : `"${x}" tells how long something lasts, so it is a length of time.` };
};
const sortTimeOrLength: Maker = rng => {
  const times = shuffle(rng, TIMES_OF_DAY).slice(0, 2), lens = shuffle(rng, LENGTHS).slice(0, 2);
  const items = shuffle(rng, [...times, ...lens]).map((label, i) => ({ id: `i${i}`, label, time: times.includes(label) }));
  const target = sortKey(items.map(i => i.id), Object.fromEntries(items.map(i => [i.id, i.time ? 'time' : 'length'])));
  return { kind: 'sortTimeOrLength', form: 'sort', options: [], target, prompt: 'Which tell when? Which tell how long?',
    sort: { items: items.map(({ id, label }) => ({ id, label })), bins: [{ id: 'time', label: 'A time of day', emoji: '🕒' }, { id: 'length', label: 'A length of time', emoji: '⏳' }] },
    tip: 'A time tells when. A length of time tells how long.', note: `Times of day: ${times.join(', ')}. Lengths of time: ${lens.join(', ')}.` };
};
const THINGS = ['A film', 'A class', 'A game', 'A party', 'A show'];
const startMins = (rng: Rng) => randInt(rng, 7, 11) * 60 + pick(rng, [0, 15, 30, 45]);
const LENS = [15, 30, 45, 60, 90, 120];
const endTime: Maker = rng => {
  const s = startMins(rng), len = pick(rng, LENS), target = fmtTime(s + len);
  return { kind: 'endTime', prompt: `${pick(rng, THINGS)} starts at ${fmtTime(s)} and lasts ${fmtLength(len)}. When does it end?`, target,
    options: options(rng, target, [fmtTime(s + len + 15), fmtTime(s + len - 15), fmtTime(s + len + 60), fmtTime(s + len - 60)]),
    tip: 'Start at the start time, then count on the length of time.', note: `${fmtTime(s)} and ${fmtLength(len)} later is ${target}.` };
};
const endTimeDial: Maker = rng => {
  const s = startMins(rng), len = pick(rng, LENS), target = fmtTime(s + len);
  return { kind: 'endTimeDial', form: 'dial', dial: { start: s }, options: [], target,
    prompt: `${pick(rng, THINGS)} starts at ${fmtTime(s)} and lasts ${fmtLength(len)}. Count on to the end time.`,
    tip: 'Start at the start time, then count on the length of time.', note: `${fmtTime(s)} and ${fmtLength(len)} later is ${target}.` };
};
const length: Maker = rng => {
  const s = startMins(rng), len = pick(rng, [30, 45, 60, 90, 120, 135]), target = fmtLength(len);
  return { kind: 'length', prompt: `${pick(rng, THINGS)} starts at ${fmtTime(s)} and ends at ${fmtTime(s + len)}. How long is it?`, target,
    options: options(rng, target, [fmtLength(len + 15), fmtLength(len - 15), fmtLength(len + 30), fmtLength(len + 60)]),
    tip: 'Count on from the start time to the end time.', note: `From ${fmtTime(s)} to ${fmtTime(s + len)} is ${target}.` };
};

// 3Gt.03: read timetables.
const STOPS = ['School', 'Park', 'Library', 'Market', 'Museum', 'Station', 'Zoo', 'Beach'];
interface Timetable { stops: string[]; cum: number[]; first: number[]; table: string[][]; cell(bus: number, stop: number): number }
function timetable(rng: Rng): Timetable {
  const stops = shuffle(rng, STOPS).slice(0, 4);
  const cum = [0]; for (let i = 1; i < 4; i++) cum.push(cum[i - 1] + pick(rng, [5, 10, 15]));
  const t0 = pick(rng, [450, 480, 495, 510]);
  const second = t0 + pick(rng, [20, 30]);
  const first = [t0, second, second + pick(rng, [20, 30])];
  const cell = (bus: number, stop: number) => first[bus] + cum[stop];
  const table = [['Stop', 'Bus 1', 'Bus 2', 'Bus 3'], ...stops.map((s, i) => [s, ...[0, 1, 2].map(b => fmtTime(cell(b, i)))])];
  return { stops, cum, first, table, cell };
}
const tableRead: Maker = rng => {
  const t = timetable(rng), i = randInt(rng, 0, 3), b = randInt(rng, 0, 2);
  return { kind: 'tableRead', form: 'cell', table: t.table, prompt: `Tap the time Bus ${b + 1} gets to the ${t.stops[i]}.`, target: `${i + 1},${b + 1}`, options: [],
    tip: 'Find the stop in the first column, then look along to the right bus.', note: `Row: ${t.stops[i]}. Column: Bus ${b + 1}. The time is ${fmtTime(t.cell(b, i))}.` };
};
const tableBus: Maker = rng => {
  const t = timetable(rng), i = randInt(rng, 0, 3), b = randInt(rng, 0, 2), time = fmtTime(t.cell(b, i));
  return { kind: 'tableBus', table: t.table, prompt: `Which bus gets to the ${t.stops[i]} at ${time}?`, target: `Bus ${b + 1}`, options: ['Bus 1', 'Bus 2', 'Bus 3'],
    tip: 'Find the stop in the first column, then look along for that time.', note: `Along the ${t.stops[i]} row, ${time} is under Bus ${b + 1}.` };
};
const tableNext: Maker = rng => {
  const t = timetable(rng), i = randInt(rng, 0, 3), b = randInt(rng, 1, 2), at = t.cell(b - 1, i) + 5;
  return { kind: 'tableNext', table: t.table, prompt: `Sam gets to the ${t.stops[i]} at ${fmtTime(at)}. Which bus can he catch next?`, target: `Bus ${b + 1}`,
    options: ['Bus 1', 'Bus 2', 'Bus 3'], tip: 'Find the first bus time that is later than Sam\'s time.',
    note: `Bus ${b} has gone already. The next time after ${fmtTime(at)} is ${fmtTime(t.cell(b, i))}: Bus ${b + 1}.` };
};
const tableTrip: Maker = rng => {
  const t = timetable(rng), i = randInt(rng, 0, 2), j = randInt(rng, i + 1, 3), b = randInt(rng, 0, 2);
  const d = t.cum[j] - t.cum[i], target = fmtLength(d);
  return { kind: 'tableTrip', table: t.table, prompt: `How long does Bus ${b + 1} take from the ${t.stops[i]} to the ${t.stops[j]}?`, target,
    options: options(rng, target, [fmtLength(d + 5), fmtLength(d + 10), fmtLength(d + 15), fmtLength(d - 5)].filter(x => !x.startsWith('0'))),
    tip: 'Find both times on the same bus. Count on from the first to the second.',
    note: `Bus ${b + 1} leaves at ${fmtTime(t.cell(b, i))} and arrives at ${fmtTime(t.cell(b, j))}. That is ${target}.` };
};

const MAKERS: Partial<Record<Stage, Maker[]>> = {
  1: [dayOrder, dayOrder, monthOrder, monthOrder, sortQuick, sortQuick, dayNext, monthNext, relDay, beforeAfter, longer],
  2: [unitOrderTiles, unitOrderTiles, unitOrderTiles, nthDay, nthDay, weekLater, weekLater, unitCompare, unitOrder, unitFact, monthBetween, weekdayOf, countDay],
  3: [tableRead, tableRead, endTimeDial, endTimeDial, endTimeDial, sortTimeOrLength, sortTimeOrLength, chooseUnit, length, unitFact3, tableBus, tableNext, tableTrip],
};

const keyOf = (q: Omit<TimeQuestion, 'id'>) => `${q.prompt}|${q.tiles?.join('') ?? ''}|${q.sort?.items.map(i => i.label).join('') ?? ''}|${q.calendar ? `${q.calendar.month}${q.calendar.startCol}` : ''}|${q.table?.[1]?.join('') ?? ''}|${q.target}`;

function generateQuestions(stage: Stage, count: number, rng: Rng): TimeQuestion[] {
  const makers = MAKERS[stage] ?? MAKERS[3]!;
  const seen: string[] = [];
  const out: TimeQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const q = drawFresh(seen, () => pick(rng, makers)(rng), keyOf);
    out.push({ id: `q${i + 1}`, ...q });
  }
  return out;
}


export const timeTripPack: ContentPack<TimeQuestion, string | null> = {
  generateQuestions,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Tap an answer first!' };
    return answer === q.target ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    return { why: answer === null ? 'No answer was picked yet.' : `You picked ${answer}.`, how: q.note };
  },
};
