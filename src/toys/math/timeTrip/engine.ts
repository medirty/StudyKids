import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { timeTripPack, CalendarData, TimeQuestion } from '../../../packs/math/timeTrip';
import { packOf } from '../../../core/contentPack';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { createDragSort } from '../../../ui/kit/dragSort';
import { createTiles } from '../../../ui/kit/tiles';
import { button, h } from '../../../ui/dom';
import { ACTIVITIES, DAYS, DAY_EVENTS, MONTHS, dayIndexOnCalendar, fmtLength, fmtTime, sortKey } from './words';

export type { TimeQuestion };

const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
function ordinal(n: number): string {
  const r = n % 100;
  if (r >= 11 && r <= 13) return `${n}th`;
  return `${n}${({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'}`;
}

const CARD = 'bg-white rounded-3xl p-3 border-4 toy-card flex flex-col gap-2 min-w-0';
const TITLE = 'text-xs font-extrabold uppercase tracking-wider text-slate-400';
const CHIP = 'bg-white border-2 border-slate-300 text-slate-700 !px-3 !min-h-12 text-sm';
const OUT = 'font-display text-lg font-bold text-ocean text-center min-h-8';

/** A row of buttons where one is selected. */
function chips(labels: string[], role: string, onPick: (i: number) => void, cls = ''): { el: HTMLElement; select(i: number): void } {
  const btns = labels.map((l, i) => button(l, () => { select(i); onPick(i); }, CHIP, role));
  const select = (sel: number) => btns.forEach((b, i) => {
    b.classList.toggle('border-ocean', i === sel);
    b.classList.toggle('bg-sky-50', i === sel);
    b.setAttribute('aria-pressed', String(i === sel));
  });
  return { el: h('div', { class: `flex flex-wrap justify-center gap-2 ${cls}` }, ...btns), select };
}

function calendarGrid(cal: CalendarData, onPick?: (date: number) => void): HTMLElement {
  const cells: HTMLElement[] = DAYS.map(d => h('div', { class: 'text-xs font-extrabold text-slate-400 text-center', role: 'cal-head', text: d.slice(0, 3) }));
  for (let i = 0; i < cal.startCol; i++) cells.push(h('div', {}));
  for (let d = 1; d <= cal.days; d++) {
    const c = h('button', {
      class: 'toy-btn rounded-lg border-2 border-slate-200 bg-white font-display text-sm font-bold text-slate-700 min-h-12 min-w-0 select-none',
      role: 'cal-day', text: String(d), attrs: { type: 'button', 'data-date': String(d) },
    });
    if (onPick) c.addEventListener('click', () => onPick(d)); else c.disabled = true;
    cells.push(c);
  }
  return h('div', { class: 'flex flex-col gap-1 w-full' },
    h('div', { class: 'font-display text-lg font-bold text-slate-700 text-center', role: 'cal-month', text: cal.month }),
    h('div', { class: 'grid grid-cols-7 gap-1', role: 'calendar' }, ...cells));
}

function timetableEl(rows: string[][], onPick?: (row: number, col: number) => void): HTMLElement {
  const cellCls = 'border-2 border-slate-200 px-2 py-1 text-center font-display text-sm font-bold';
  return h('div', { class: 'w-full overflow-x-auto' },
    h('table', { class: 'w-full border-collapse', role: 'timetable' },
      ...rows.map((r, ri) => h('tr', { class: ri === 0 ? 'bg-sky-100 text-sky-900' : 'bg-white text-slate-700' },
        ...r.map((c, ci) => {
          const attrs = { 'data-col': String(ci), 'data-row': String(ri) };
          if (!onPick || ri === 0 || ci === 0) return h(ri === 0 ? 'th' : 'td', { class: `${cellCls} ${ci === 0 ? 'text-left' : ''}`, role: 'tt-cell', text: c, attrs });
          const b = h('button', { class: 'toy-btn w-full min-h-12 rounded-lg', role: 'tt-pick', text: c, attrs: { type: 'button' } });
          b.addEventListener('click', () => onPick(ri, ci));
          return h('td', { class: cellCls, role: 'tt-cell', attrs }, b);
        })))));
}

// A fixed bus timetable for Explore.
const TT_STOPS = ['School', 'Park', 'Library', 'Station'];
const TT_CUM = [0, 10, 15, 25];
const TT_START = [480, 510, 540];
const ttCell = (bus: number, stop: number) => TT_START[bus] + TT_CUM[stop];

function explore(el: HTMLElement, ctx: ToyContext): View {
  const stage = ctx.stage;
  const cards: (HTMLElement | null)[] = [];
  const speak = (t: string) => { if (ctx.autoRead) say(ctx, t); };
  const adjuster = (label: string, role: string, onDown: () => void, onUp: () => void, valueEl: HTMLElement) => h('div', { class: 'flex flex-col items-center gap-1 min-w-0' },
    h('span', { class: TITLE, text: label }),
    h('div', { class: 'flex items-center gap-1' },
      button('−', onDown, 'bg-sky-100 text-sky-900 border-2 border-sky-200 text-2xl !px-0', `${role}-down`), valueEl,
      button('+', onUp, 'bg-sky-100 text-sky-900 border-2 border-sky-200 text-2xl !px-0', `${role}-up`)));

  // Grade 1: the parts of a day, in order (before and after).
  if (stage === 1) {
    const out = h('div', { class: OUT, role: 'day-verdict', text: 'Tap a part of the day!' });
    out.setAttribute('aria-live', 'polite');
    const btns = DAY_EVENTS.map((ev, i) => {
      const b = h('button', { class: 'toy-btn rounded-2xl border-4 border-slate-200 bg-white min-h-16 min-w-14 flex flex-col items-center justify-center text-2xl cursor-pointer select-none', role: 'day-event', attrs: { type: 'button', 'aria-label': ev.say } },
        ev.emoji, h('span', { class: 'text-[10px] font-bold text-slate-500', text: String(i + 1) }));
      b.addEventListener('click', () => {
        btns.forEach((x, k) => x.classList.toggle('border-ocean', k === i));
        const parts: string[] = [];
        if (i + 1 < DAY_EVENTS.length) parts.push(`We ${ev.say} before we ${DAY_EVENTS[i + 1].say}.`);
        if (i > 0) parts.push(`We ${ev.say} after we ${DAY_EVENTS[i - 1].say}.`);
        out.textContent = parts.join(' ');
        ctx.sfx.tick(); speak(out.textContent);
      });
      return b;
    });
    cards.push(h('div', { class: `${CARD} border-emerald-100` }, h('div', { class: TITLE, text: 'My day: before and after' }),
      h('div', { class: 'flex flex-wrap justify-center gap-2' }, ...btns), out));

    // Days of the week.
    const dayTiles = ['Yesterday', 'Today', 'Tomorrow'].map(l => h('div', { class: 'flex-1 min-w-0 rounded-2xl border-4 border-slate-200 bg-white p-2 text-center' },
      h('div', { class: TITLE, text: l }), h('div', { class: 'font-display text-base font-bold text-slate-800 break-words', role: 'day-tile' })));
    const paintDay = (i: number) => [6, 0, 1].forEach((off, k) => { dayTiles[k].querySelector('[data-role="day-tile"]')!.textContent = DAYS[(i + off) % 7]; });
    const dayChips = chips(DAYS.map(d => d.slice(0, 3)), 'day-chip', i => { paintDay(i); speak(`Today is ${DAYS[i]}. Yesterday was ${DAYS[(i + 6) % 7]}. Tomorrow is ${DAYS[(i + 1) % 7]}.`); ctx.sfx.tick(); });
    dayChips.select(2); paintDay(2);
    cards.push(h('div', { class: `${CARD} border-sky-100` }, h('div', { class: TITLE, text: 'Days of the week' }), dayChips.el, h('div', { class: 'flex gap-2' }, ...dayTiles)));
  }

  // Grades 1-2: months of the year.
  if (stage <= 2) {
    const out = h('div', { class: OUT, role: 'month-verdict' });
    out.setAttribute('aria-live', 'polite');
    const paintMonth = (i: number) => {
      const b = MONTHS[(i + 11) % 12].name, a = MONTHS[(i + 1) % 12].name;
      out.textContent = `${b}, ${MONTHS[i].name}, ${a}`;
      return `${MONTHS[i].name} comes after ${b} and before ${a}.`;
    };
    const mChips = chips(MONTHS.map(m => m.name.slice(0, 3)), 'month-chip', i => { const t = paintMonth(i); ctx.sfx.tick(); speak(t); });
    mChips.select(0); paintMonth(0);
    cards.push(h('div', { class: `${CARD} border-amber-100` }, h('div', { class: TITLE, text: 'Months of the year' }), mChips.el, out));
  }

  // Grades 1 and 3: how long does it take, and which unit fits.
  if (stage === 1 || stage === 3) {
    const picks = [0, 1, 2, 3, 4].map(r => ACTIVITIES.find(a => a.rank === r)!);
    const out = h('div', { class: OUT, role: 'long-verdict', text: 'Tap something!' });
    out.setAttribute('aria-live', 'polite');
    const bar = h('div', { class: 'h-4 rounded-full bg-ocean transition-all', role: 'long-bar', style: { width: '0%' } });
    const c = chips(picks.map(a => cap(a.say)), 'long-chip', i => {
      const a = picks[i];
      bar.style.width = `${(a.rank + 1) * 20}%`;
      out.textContent = stage === 1 ? `${cap(a.say)} takes ${a.unit}.` : `For ${a.say}, use ${a.unit}.`;
      ctx.sfx.tick(); speak(out.textContent);
    });
    cards.push(h('div', { class: `${CARD} border-rose-100` }, h('div', { class: TITLE, text: stage === 1 ? 'How long does it take?' : 'Which unit fits?' }),
      c.el, h('div', { class: 'w-full rounded-full bg-slate-100' }, bar), out));
  }

  // Grades 2-3: units of time.
  if (stage >= 2) {
    const FACT: Record<string, string> = {
      second: '60 seconds make 1 minute. A second is very quick.', minute: '1 minute = 60 seconds.', hour: '1 hour = 60 minutes.',
      day: '1 day = 24 hours.', week: '1 week = 7 days.', month: 'A month has 28 to 31 days.', year: '1 year = 12 months.',
    };
    const units = ['second', 'minute', 'hour', 'day', 'week', 'month', 'year'];
    const out = h('div', { class: OUT, role: 'unit-verdict', text: 'Tap a unit!' });
    out.setAttribute('aria-live', 'polite');
    const c = chips(units.map(cap), 'unit-chip', i => { out.textContent = FACT[units[i]]; ctx.sfx.tick(); speak(out.textContent); });
    cards.push(h('div', { class: `${CARD} border-sky-100` }, h('div', { class: TITLE, text: 'Units of time' }), c.el, out,
      h('p', { class: 'text-sm font-bold text-slate-600 text-center', text: 'Shortest to longest: second, minute, hour, day, week, month, year.' })));
  }

  // Grade 2: a calendar.
  if (stage === 2) {
    let m = 3;
    const box = h('div', { class: 'w-full min-w-0' });
    const out = h('div', { class: OUT, role: 'cal-verdict', text: 'Tap a date!' });
    out.setAttribute('aria-live', 'polite');
    const calOf = (i: number): CalendarData => ({ month: MONTHS[i].name, startCol: (i * 3 + 2) % 7, days: MONTHS[i].days });
    const paint = () => {
      const cal = calOf(m);
      box.replaceChildren(calendarGrid(cal, d => {
        const day = DAYS[dayIndexOnCalendar(cal.startCol, d)];
        out.textContent = d + 7 <= cal.days ? `The ${ordinal(d)} is a ${day}. One week later is the ${ordinal(d + 7)}.` : `The ${ordinal(d)} is a ${day}.`;
        box.querySelectorAll<HTMLElement>('[data-role="cal-day"]').forEach(x => x.classList.toggle('border-ocean', x.dataset.date === String(d)));
        ctx.sfx.tick(); speak(out.textContent);
      }));
    };
    paint();
    const move = (by: number) => { m = (m + by + 12) % 12; out.textContent = 'Tap a date!'; paint(); ctx.sfx.tick(); };
    cards.push(h('div', { class: `${CARD} border-emerald-100` }, h('div', { class: TITLE, text: 'Calendar' }),
      h('div', { class: 'flex justify-center gap-2' }, button('◀ Before', () => move(-1), CHIP, 'cal-prev'), button('After ▶', () => move(1), CHIP, 'cal-next')), box, out));
  }

  // Grade 3: end time, and a bus timetable.
  if (stage === 3) {
    let start = 14 * 60 + 15, lenIdx = 3;
    const LENS = [15, 30, 45, 60, 90, 120];
    const startEl = h('span', { class: 'font-display text-2xl font-bold text-slate-800 min-w-16 text-center', role: 'start-value' });
    const lenEl = h('span', { class: 'font-display text-lg font-bold text-slate-800 min-w-28 text-center', role: 'len-value' });
    const out = h('div', { class: OUT, role: 'end-verdict' });
    out.setAttribute('aria-live', 'polite');
    const paint = () => {
      startEl.textContent = fmtTime(start); lenEl.textContent = fmtLength(LENS[lenIdx]);
      out.textContent = `Starts at ${fmtTime(start)}, lasts ${fmtLength(LENS[lenIdx])}, ends at ${fmtTime(start + LENS[lenIdx])}.`;
    };
    const change = (fn: () => void) => { fn(); paint(); ctx.sfx.tick(); speak(out.textContent!); };
    paint();
    cards.push(h('div', { class: `${CARD} border-amber-100` }, h('div', { class: TITLE, text: 'Start, length and end' }),
      h('div', { class: 'flex flex-wrap justify-center gap-4' },
        adjuster('Start time', 'start', () => change(() => { start = Math.max(7 * 60, start - 15); }), () => change(() => { start = Math.min(11 * 60 + 45, start + 15); }), startEl),
        adjuster('Length of time', 'len', () => change(() => { lenIdx = Math.max(0, lenIdx - 1); }), () => change(() => { lenIdx = Math.min(LENS.length - 1, lenIdx + 1); }), lenEl)), out));

    const rows = [['Stop', 'Bus 1', 'Bus 2', 'Bus 3'], ...TT_STOPS.map((s, i) => [s, ...[0, 1, 2].map(b => fmtTime(ttCell(b, i)))])];
    const ttOut0 = h('div', { class: OUT, role: 'tt-cell-verdict', text: 'Tap a time in the table!' });
    ttOut0.setAttribute('aria-live', 'polite');
    const table = timetableEl(rows, (r, c) => {
      ttOut0.textContent = `Bus ${c} gets to the ${TT_STOPS[r - 1]} at ${fmtTime(ttCell(c - 1, r - 1))}.`;
      ctx.sfx.tick(); speak(ttOut0.textContent);
    });
    const ttOut = h('div', { class: OUT, role: 'tt-verdict', text: 'Tap a bus!' });
    ttOut.setAttribute('aria-live', 'polite');
    const busBtns = [0, 1, 2].map(b => button(`Bus ${b + 1}`, () => {
      table.querySelectorAll<HTMLElement>('[data-role="tt-cell"]').forEach(c => c.classList.toggle('bg-amber-100', c.dataset.col === String(b + 1)));
      busBtns.forEach((x, k) => x.classList.toggle('border-ocean', k === b));
      ttOut.textContent = `Bus ${b + 1} leaves the ${TT_STOPS[0]} at ${fmtTime(ttCell(b, 0))} and gets to the ${TT_STOPS[3]} at ${fmtTime(ttCell(b, 3))}. The trip takes ${fmtLength(TT_CUM[3])}.`;
      ctx.sfx.tick(); speak(ttOut.textContent);
    }, CHIP, 'tt-bus'));
    cards.push(h('div', { class: `${CARD} border-emerald-100` }, h('div', { class: TITLE, text: 'Bus timetable' }), table, ttOut0,
      h('div', { class: 'flex justify-center gap-2' }, ...busBtns), ttOut));
  }

  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, ...cards);
  el.append(root);
  return { destroy: () => root.remove() };
}


const form = (q: TimeQuestion) => q.form ?? 'cards';
const cellTime = (q: TimeQuestion, key: string) => { const [r, c] = key.split(',').map(Number); return q.table![r][c]; };

interface Parts { root: HTMLElement; box: HTMLElement; markDate(d: string | null): void; markCell(key: string | null): void }
function renderBody(el: HTMLElement, q: TimeQuestion, onDate?: (d: string) => void, onCell?: (key: string) => void): Parts {
  const box = h('div', { class: 'w-full min-w-0' });
  const cal = q.calendar ? calendarGrid(q.calendar, onDate ? d => onDate(String(d)) : undefined) : null;
  const table = q.table ? timetableEl(q.table, onCell ? (r, c) => onCell(`${r},${c}`) : undefined) : null;
  const root = h('div', { class: 'flex flex-col items-center gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, cal, table, box);
  el.append(root);
  return {
    root, box,
    markDate: d => cal?.querySelectorAll<HTMLElement>('[data-role="cal-day"]').forEach(x => x.classList.toggle('border-ocean', x.dataset.date === d)),
    markCell: key => table?.querySelectorAll<HTMLElement>('[data-role="tt-pick"]').forEach(x => {
      const td = x.parentElement!;
      x.classList.toggle('bg-amber-100', `${td.dataset.row},${td.dataset.col}` === key);
    }),
  };
}

function renderChallenge(el: HTMLElement, q: TimeQuestion, ctx: ToyContext): ChallengeView<string | null> {
  const f = form(q);
  let picked: string | null = null;
  const p = renderBody(el, q,
    f === 'date' ? d => { picked = d; p.markDate(d); ctx.sfx.tick(); } : undefined,
    f === 'cell' ? k => { picked = k; p.markCell(k); ctx.sfx.tick(); } : undefined);
  const { root, box } = p;
  if (f === 'order') {
    const tiles = createTiles(box, { tiles: q.tiles!, slots: q.tiles!.length, onTileTap: () => ctx.sfx.tick() });
    const full = () => tiles.value().length === q.tiles!.length;
    return { getAnswer: () => (full() ? tiles.value().join('|') : null), hasAnswer: full, reset: () => tiles.reset(), destroy: () => root.remove() };
  }
  if (f === 'sort') {
    const ids = q.sort!.items.map(i => i.id);
    const sorter = createDragSort(box, { items: q.sort!.items, bins: q.sort!.bins, onDrop: () => ctx.sfx.tick(), tick: () => ctx.sfx.tick() });
    const full = () => Object.keys(sorter.placed()).length === ids.length;
    return { getAnswer: () => (full() ? sortKey(ids, sorter.placed()) : null), hasAnswer: full, reset: () => sorter.reset(), destroy: () => root.remove() };
  }
  if (f === 'dial') {
    let cur = q.dial!.start, moved = false;
    const val = h('span', { class: 'font-display text-4xl font-bold text-slate-800 min-w-24 text-center', role: 'dial-value' });
    const paint = () => { val.textContent = fmtTime(cur); };
    const step = (by: number) => { cur += by; moved = true; paint(); ctx.sfx.tick(); };
    paint();
    box.append(h('div', { class: 'flex flex-col items-center gap-2' },
      h('span', { class: TITLE, text: 'End time' }),
      h('div', { class: 'flex items-center gap-3' },
        button('− 15 min', () => step(-15), 'bg-sky-100 text-sky-900 border-2 border-sky-200', 'dial-down'), val,
        button('+ 15 min', () => step(15), 'bg-sky-100 text-sky-900 border-2 border-sky-200', 'dial-up'))));
    return { getAnswer: () => (moved ? fmtTime(cur) : null), hasAnswer: () => moved, reset: () => { cur = q.dial!.start; moved = false; paint(); }, destroy: () => root.remove() };
  }
  if (f === 'date' || f === 'cell') {
    return { getAnswer: () => picked, hasAnswer: () => picked !== null, reset: () => { picked = null; p.markDate(null); p.markCell(null); }, destroy: () => root.remove() };
  }
  const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })), onSelect: () => ctx.sfx.tick() });
  return { getAnswer: () => cards.selected(), reset: () => cards.reset(), destroy: () => root.remove() };
}

export const timeTripEngine: ToyEngine<TimeQuestion, string | null> = {
  meta: {
    id: 'timeTrip', subject: 'math', strand: 'geometry', stages: [1, 2, 3], title: 'Time Trip', icon: '📅',
    objective: {
      1: 'Use the language of time (before, after, quicker, longer) and say the days of the week and the months in order.',
      2: 'Put units of time in order, know how many make the next unit, and read a calendar.',
      3: 'Choose the best unit of time, tell a time from a length of time, find an end time, and read a timetable.',
    },
  },
  explore,
  renderChallenge,
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
    switch (form(q)) {
      case 'cell': return cellTime(q, answer);
      case 'order': return answer.split('|').join(', ');
      case 'sort': return 'cards sorted';
      default: return answer;
    }
  },
  async demonstrate(el, q, ctx) {
    const f = form(q);
    const { root, box, markDate, markCell } = renderBody(el, q);
    const view: View = { destroy: () => root.remove() };
    await sleep(400);
    if (!root.isConnected) return view;
    const line = (t: string) => h('p', { class: 'font-display text-xl font-bold text-center text-emerald-700', role: 'demo-answer', text: t });
    if (f === 'order') box.append(line(q.target.split('|').join('  ➡️  ')));
    else if (f === 'sort') box.append(h('div', { class: 'grid grid-cols-2 gap-3 w-full' }, ...q.sort!.bins.map(b =>
      h('div', { class: 'flex flex-col gap-2 rounded-2xl border-4 border-mint bg-emerald-50 p-2', role: 'demo-bin' },
        h('div', { class: 'font-display font-bold text-center text-base', text: `${b.emoji} ${b.label}` }),
        ...q.sort!.items.filter(i => q.target.split('|').includes(`${i.id}:${b.id}`)).map(i => h('div', { class: 'bg-white rounded-xl p-2 text-center font-display font-bold text-base', text: i.label }))))));
    else if (f === 'date') { markDate(q.target); box.append(line(`The ${ordinal(Number(q.target))}`)); }
    else if (f === 'cell') { markCell(q.target); box.append(line(cellTime(q, q.target))); }
    else if (f === 'dial') box.append(line(`End time: ${q.target}`));
    else {
      const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })) });
      cards.setLocked(true);
      await sleep(0);
      cards.highlight(q.target, 'correct');
    }
    ctx.sfx.tick();
    if (ctx.autoRead) say(ctx, f === 'cards' ? `This one: ${q.target}.` : q.note);
    await sleep(800);
    return view;
  },
};
