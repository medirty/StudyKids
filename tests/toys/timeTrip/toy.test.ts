import { describe, it, expect, vi } from 'vitest';
import { timeTripToy, type TimeQuestion } from '../../../src/toys/math/timeTrip';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import { DAYS, DAY_EVENTS, UNITS, fmtLength, fmtTime } from '../../../src/toys/math/timeTrip/words';
import { ord } from '../../../src/toys/math/timeTrip/grade2';
import type { Stage, ToyContext } from '../../../src/core/types';

const mkCtx = (stage: Stage): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
});
const GRADES = [1, 2, 3] as const;
const gen = (g: Stage, n = 300, seed = g) => timeTripToy.generateQuestions(g, n, mulberry32(seed));
const kinds = (qs: TimeQuestion[]) => new Set(qs.map(x => x.kind));
const cards = (x: TimeQuestion) => !x.form;
/** A wrong answer in the shape the question expects. */
const wrongOf = (x: TimeQuestion): string => {
  if (!x.form) return x.options.find(o => o !== x.target)!;
  return `${x.target}-wrong`;
};
const $ = (el: HTMLElement, role: string) => el.querySelector<HTMLElement>(`[data-role="${role}"]`)!;
const all = (el: HTMLElement, role: string) => [...el.querySelectorAll<HTMLElement>(`[data-role="${role}"]`)];

describe('helpers', () => {
  it('formats times and lengths', () => {
    expect(fmtTime(13 * 60 + 5)).toBe('1:05');
    expect(fmtTime(0)).toBe('12:00');
    expect(fmtTime(12 * 60 + 30)).toBe('12:30');
    expect(fmtLength(45)).toBe('45 minutes');
    expect(fmtLength(60)).toBe('1 hour');
    expect(fmtLength(90)).toBe('1 hour 30 minutes');
    expect(fmtLength(120)).toBe('2 hours');
  });
});

describe('meta and registry', () => {
  it('covers grades 1-3 in geometry and measure', () => {
    expect(timeTripToy.meta.id).toBe('timeTrip');
    expect(timeTripToy.meta.stages).toEqual([1, 2, 3]);
    for (const g of GRADES) expect(toysFor('math', g).map(t => t.meta.id)).toContain('timeTrip');
  });
});

describe('generateQuestions', () => {
  it('every question has its answer among 2-4 unique options, and a soft tip and note', () => {
    for (const g of GRADES) for (const x of gen(g)) {
      if (cards(x)) {
        expect(x.options, x.prompt).toContain(x.target);
        expect(new Set(x.options).size, x.prompt).toBe(x.options.length);
        expect(x.options.length).toBeGreaterThanOrEqual(2);
        expect(x.options.length).toBeLessThanOrEqual(4);
      }
      expect(x.tip.length).toBeGreaterThan(5);
      expect(x.note.length).toBeGreaterThan(5);
    }
  });

  it('grade 1: days, months, before and after, longer and quicker', () => {
    expect(kinds(gen(1))).toEqual(new Set(['dayOrder', 'monthOrder', 'sortQuick', 'dayNext', 'monthNext', 'relDay', 'beforeAfter', 'longer']));
    for (const x of gen(1).filter(y => y.kind === 'dayNext')) {
      const d = DAYS.findIndex(n => x.prompt.includes(n));
      expect(x.target).toBe(DAYS[(d + 1) % 7]);
    }
  });

  it('grade 2: units, months and calendars', () => {
    expect(kinds(gen(2))).toEqual(new Set(['unitOrderTiles', 'unitCompare', 'unitOrder', 'unitFact', 'monthBetween', 'weekdayOf', 'weekLater', 'countDay', 'nthDay']));
    for (const x of gen(2).filter(y => y.calendar)) {
      expect(x.calendar!.startCol).toBeGreaterThanOrEqual(0);
      expect(x.calendar!.startCol).toBeLessThanOrEqual(6);
    }
  });

  it('calendar answers agree with the grid', () => {
    for (const x of gen(2, 400).filter(y => y.kind === 'weekdayOf')) {
      const date = Number(x.prompt.match(/\d+/)![0]);
      expect(x.target).toBe(DAYS[(x.calendar!.startCol + date - 1) % 7]);
    }
    for (const x of gen(2, 400).filter(y => y.kind === 'weekLater')) {
      const date = Number(x.prompt.match(/\d+/)![0]);
      expect(Number(x.target)).toBe(date + 7);
      expect(Number(x.target)).toBeLessThanOrEqual(x.calendar!.days);
    }
    for (const x of gen(2, 400).filter(y => y.kind === 'nthDay')) expect(Number(x.target)).toBeLessThanOrEqual(x.calendar!.days);
  });

  it('grade 3: units, times, end times and timetables', () => {
    expect(kinds(gen(3))).toEqual(new Set(['tableRead', 'endTimeDial', 'sortTimeOrLength', 'chooseUnit', 'length', 'unitFact', 'tableBus', 'tableNext', 'tableTrip']));
  });

  it('timetable answers can be found in the table shown', () => {
    for (const x of gen(3, 400).filter(y => y.kind === 'tableRead')) {
      const [r, c] = x.target.split(',').map(Number);
      const stop = x.table![r][0], bus = x.table![0][c];
      expect(x.prompt, x.prompt).toContain(`Tap the time ${bus} gets to the ${stop}.`);
    }
    for (const x of gen(3, 400).filter(y => y.kind === 'tableBus')) {
      const time = x.prompt.match(/at (\d+:\d\d)/)![1];
      const stop = x.table!.slice(1).find(r => x.prompt.includes(`the ${r[0]} at`))!;
      expect(stop.indexOf(time), x.prompt).toBe(Number(x.target.slice(4)));
    }
  });

  it('end times add up: the dial reaches the target in 15-minute steps', () => {
    for (const x of gen(3, 400).filter(y => y.kind === 'endTimeDial')) {
      expect(x.form).toBe('dial');
      expect(x.options).toEqual([]);
      expect(x.target).toMatch(/^\d+:\d\d$/);
      expect(x.dial!.start % 15).toBe(0);
    }
  });

  it('order, sort and tap forms never show the answer in the tiles, cards or data', () => {
    for (const g of GRADES) for (const x of gen(g, 200)) {
      if (x.form === 'order') {
        expect(x.tiles!.join('|')).not.toBe(x.target);
        expect([...x.tiles!].sort()).toEqual(x.target.split('|').sort());
      }
      if (x.form === 'sort') {
        expect(x.sort!.items).toHaveLength(4);
        for (const it of x.sort!.items) expect(Object.keys(it).sort()).toEqual(['id', 'label']);
        expect(x.target.split('|')).toHaveLength(4);
      }
    }
  });

  it('every grade now mixes forms: no grade is mostly choice cards', () => {
    for (const g of GRADES) {
      const qs = gen(g, 300), share = qs.filter(cards).length / qs.length;
      expect(share, `grade ${g}`).toBeLessThanOrEqual(0.5);
      expect(new Set(qs.map(x => x.form ?? 'cards')).size, `grade ${g}`).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('check', () => {
  it('accepts the right answer and gives a soft hint for a wrong one', () => {
    for (const g of GRADES) for (const x of gen(g, 60)) {
      expect(timeTripToy.check(x, x.target).correct).toBe(true);
      const r = timeTripToy.check(x, wrongOf(x));
      expect(r.correct).toBe(false);
      expect(r.hint).toBe(x.tip);
      expect(timeTripToy.check(x, null).correct).toBe(false);
    }
  });
});

// Mode main: the pictures in the scene are the buttons, found by their spoken names.
const button = (el: HTMLElement, label: string) => el.querySelector(`[role="button"][aria-label="${label}"]`);
const tap = (el: HTMLElement, label: string) => button(el, label)!.dispatchEvent(new Event('click'));
const texts = (el: HTMLElement) => [...el.querySelectorAll('svg text')].map(t => t.textContent);

describe('challenge view', () => {
  it('shows a calendar or a timetable when the question needs one, without marking the answer', () => {
    for (const x of [...gen(2, 60).filter(y => y.calendar), ...gen(3, 60).filter(y => y.table)]) {
      const el = document.createElement('div');
      const v = timeTripToy.renderChallenge(el, x, mkCtx(x.calendar ? 2 : 3));
      const shown = texts(el);
      if (x.calendar) {
        expect(shown).toContain(x.calendar.month);
        for (let d = 1; d <= x.calendar.days; d++) expect(shown).toContain(String(d));
      } else for (const cell of x.table!.flat()) expect(shown).toContain(cell);
      expect(el.querySelector('[role="button"][aria-pressed="true"]')).toBeNull();
      expect(v.getAnswer()).toBeNull();
      if (x.form === 'date') {
        tap(el, ord(Number(x.target)));
        expect(v.getAnswer()).toBe(x.target);
        expect(timeTripToy.check(x, v.getAnswer()).correct).toBe(true);
      } else if (x.form === 'cell') {
        const [r, c] = x.target.split(',').map(Number);
        tap(el, `${x.table![0][c]} at ${x.table![r][0]}`);
        expect(v.getAnswer()).toBe(x.target);
        expect(timeTripToy.check(x, v.getAnswer()).correct).toBe(true);
      } else {
        tap(el, x.options[0]);
        expect(v.getAnswer()).toBe(x.options[0]);
      }
      v.destroy();
      expect(el.children).toHaveLength(0);
    }
  });

  it('tiles: ordering them right gives the target; a half-built row is not an answer', () => {
    for (const g of [1, 2] as const) for (const x of gen(g, 80).filter(y => y.form === 'order')) {
      const el = document.createElement('div');
      const v = timeTripToy.renderChallenge(el, x, mkCtx(g));
      expect(v.getAnswer()).toBeNull();
      const want = x.target.split('|');
      tap(el, want[0]);
      expect(v.hasAnswer!()).toBe(false);
      for (const t of want.slice(1)) tap(el, t);
      expect(v.getAnswer()).toBe(x.target);
      expect(timeTripToy.check(x, v.getAnswer()).correct).toBe(true);
      v.reset();
      expect(v.getAnswer()).toBeNull();
      v.destroy();
    }
  });

  it('sort: cards dropped in the right boxes give the target', () => {
    for (const g of [1, 3] as const) for (const x of gen(g, 80).filter(y => y.form === 'sort')) {
      const el = document.createElement('div');
      const v = timeTripToy.renderChallenge(el, x, mkCtx(g));
      expect(v.hasAnswer!()).toBe(false);
      const want = Object.fromEntries(x.target.split('|').map(p => p.split(':')));
      for (const it of x.sort!.items) {
        tap(el, it.label);
        tap(el, x.sort!.bins.find(b => b.id === want[it.id])!.label);
      }
      expect(v.getAnswer()).toBe(x.target);
      expect(timeTripToy.check(x, v.getAnswer()).correct).toBe(true);
      v.destroy();
    }
  });

  it('dial: counting on from the start reaches the end time', () => {
    for (const x of gen(3, 80).filter(y => y.form === 'dial')) {
      const el = document.createElement('div');
      const v = timeTripToy.renderChallenge(el, x, mkCtx(3));
      const value = () => el.querySelector('[data-role="dial-value"]')!.textContent;
      expect(v.getAnswer()).toBeNull();
      tap(el, '+ 15 minutes');
      expect(v.hasAnswer!()).toBe(true);
      tap(el, '− 15 minutes');
      expect(value()).toBe(fmtTime(x.dial!.start));
      for (let i = 0; i < 40 && value() !== x.target; i++) tap(el, '+ 15 minutes');
      expect(v.getAnswer()).toBe(x.target);
      expect(timeTripToy.check(x, v.getAnswer()).correct).toBe(true);
      v.destroy();
    }
  });
});

describe('explore teaches what challenge asks', () => {
  const open = (g: Stage) => { const el = document.createElement('div'); const v = timeTripToy.explore(el, mkCtx(g)); return { el, v }; };
  const said = (el: HTMLElement) => $(el, 'scene-say').textContent;
  const tabs = (el: HTMLElement) => all(el, 'scene-topic');
  const topic = (el: HTMLElement, name: string) => tabs(el).find(b => b.textContent === name)!.click();

  it('grade 1: a day of the week shows yesterday, today and tomorrow; a part of the day shows before and after', () => {
    const { el, v } = open(1);
    expect(tabs(el).map(b => b.textContent)).toEqual(['My day', 'Week', 'Months', 'How long']);
    tap(el, DAY_EVENTS[1].say);
    expect(said(el)).toContain('before we go to school');
    expect(said(el)).toContain('after we wake up');
    topic(el, 'Week');
    tap(el, 'Friday');
    expect(said(el)).toBe('Today is Friday. Yesterday was Thursday. Tomorrow is Saturday.');
    for (const word of ['yesterday', 'today', 'tomorrow']) expect(texts(el)).toContain(word);
    topic(el, 'Months');
    tap(el, 'December');
    expect(said(el)).toBe('December comes after November and before January.');
    topic(el, 'How long');
    tap(el, 'clap your hands');
    expect(said(el)).toContain('seconds');
    v.destroy();
    expect(el.children).toHaveLength(0);
  });

  it('grade 2: units, months and a calendar that tells the day and one week later', () => {
    const { el, v } = open(2);
    expect(tabs(el).map(b => b.textContent)).toEqual(['Units', 'Calendar', 'Between']);
    tap(el, UNITS[3]);
    expect(said(el)).toContain('24 hours');
    topic(el, 'Between');
    tap(el, 'May');
    expect(said(el)).toBe('May is between April and June.');
    topic(el, 'Calendar');
    expect(texts(el)).toContain('April');
    tap(el, '1st');
    expect(said(el)).toContain('One week later is the 8th');
    tap(el, 'month after');
    expect(texts(el)).toContain('May');
    v.destroy();
  });

  it('grade 3: unit chooser, start-length-end and a bus timetable', async () => {
    const { el, v } = open(3);
    expect(tabs(el).map(b => b.textContent)).toEqual(['Units', 'Start, end', 'Bus', 'When?']);
    tap(el, 'brush your teeth');
    expect(said(el)).toContain('minutes');
    topic(el, 'Start, end');
    tap(el, 'How long +');
    await vi.waitFor(() => expect(said(el)).toBe('Starts at 2:00, lasts 1 hour, ends at 3:00.'), { timeout: 4000 });
    tap(el, 'How long +');
    await vi.waitFor(() => expect(said(el)).toBe('Starts at 2:00, lasts 1 hour 15 minutes, ends at 3:15.'), { timeout: 4000 });
    topic(el, 'Bus');
    tap(el, 'Bus 2');
    await vi.waitFor(() => expect(said(el)).toBe('Bus 2 leaves the school at 8:30 and gets to the station at 8:55. The trip takes 25 minutes.'), { timeout: 4000 });
    topic(el, 'When?');
    tap(el, '2 hours');
    expect(said(el)).toContain('how long');
    tap(el, 'at 3:00');
    expect(said(el)).toContain('when');
    v.destroy();
  });
});
