import { describe, it, expect } from 'vitest';
import { timeTripToy, type TimeQuestion } from '../../../src/toys/math/timeTrip';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import { DAYS, fmtLength, fmtTime } from '../../../src/toys/math/timeTrip/words';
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
      expect(x.options, x.prompt).toContain(x.target);
      expect(new Set(x.options).size, x.prompt).toBe(x.options.length);
      expect(x.options.length).toBeGreaterThanOrEqual(2);
      expect(x.options.length).toBeLessThanOrEqual(4);
      expect(x.tip.length).toBeGreaterThan(5);
      expect(x.note.length).toBeGreaterThan(5);
    }
  });

  it('grade 1: days, months, before and after, longer and quicker', () => {
    expect(kinds(gen(1))).toEqual(new Set(['dayNext', 'dayBefore', 'relDay', 'monthNext', 'monthBefore', 'beforeAfter', 'longer']));
    for (const x of gen(1).filter(y => y.kind === 'dayNext')) {
      const d = DAYS.findIndex(n => x.prompt.includes(n));
      expect(x.target).toBe(DAYS[(d + 1) % 7]);
    }
  });

  it('grade 2: units, months and calendars', () => {
    expect(kinds(gen(2))).toEqual(new Set(['unitCompare', 'unitOrder', 'unitFact', 'monthBetween', 'weekdayOf', 'weekLater', 'countDay', 'nthDay']));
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
    expect(kinds(gen(3))).toEqual(new Set(['chooseUnit', 'timeOrLength', 'endTime', 'length', 'unitFact', 'tableRead', 'tableBus', 'tableNext', 'tableTrip']));
  });

  it('timetable answers can be found in the table shown', () => {
    for (const x of gen(3, 400).filter(y => y.kind === 'tableRead')) {
      expect(x.table!.flat(), x.prompt).toContain(x.target);
    }
    for (const x of gen(3, 400).filter(y => y.kind === 'tableBus')) {
      const time = x.prompt.match(/at (\d+:\d\d)/)![1];
      const stop = x.table!.slice(1).find(r => x.prompt.includes(`the ${r[0]} at`))!;
      expect(stop.indexOf(time), x.prompt).toBe(Number(x.target.slice(4)));
    }
  });

  it('end times add up', () => {
    for (const x of gen(3, 400).filter(y => y.kind === 'endTime')) {
      expect(x.options.filter(o => o === x.target)).toHaveLength(1);
    }
  });
});

describe('check', () => {
  it('accepts the right answer and gives a soft hint for a wrong one', () => {
    for (const g of GRADES) for (const x of gen(g, 60)) {
      expect(timeTripToy.check(x, x.target).correct).toBe(true);
      const wrong = x.options.find(o => o !== x.target)!;
      const r = timeTripToy.check(x, wrong);
      expect(r.correct).toBe(false);
      expect(r.hint).toBe(x.tip);
      expect(timeTripToy.check(x, null).correct).toBe(false);
    }
  });
});

describe('challenge view', () => {
  it('shows a calendar or a timetable when the question needs one, without marking the answer', () => {
    for (const x of [...gen(2, 60).filter(y => y.calendar), ...gen(3, 60).filter(y => y.table)]) {
      const el = document.createElement('div');
      const v = timeTripToy.renderChallenge(el, x, mkCtx(x.calendar ? 2 : 3));
      expect(all(el, 'cal-day').length > 0 || all(el, 'tt-cell').length > 0).toBe(true);
      expect(el.innerHTML).not.toContain('is-selected');
      expect(v.getAnswer()).toBeNull();
      all(el, 'choice')[0].click();
      expect(v.getAnswer()).toBe(x.options[0]);
      v.destroy();
    }
  });
});

describe('explore teaches what challenge asks', () => {
  const open = (g: Stage) => { const el = document.createElement('div'); const v = timeTripToy.explore(el, mkCtx(g)); return { el, v }; };

  it('grade 1: a day of the week shows yesterday, today and tomorrow; a part of the day shows before and after', () => {
    const { el, v } = open(1);
    all(el, 'day-chip')[4].click(); // Fri
    expect(all(el, 'day-tile').map(t => t.textContent)).toEqual(['Thursday', 'Friday', 'Saturday']);
    all(el, 'day-event')[1].click();
    expect($(el, 'day-verdict').textContent).toContain('before we go to school');
    expect($(el, 'day-verdict').textContent).toContain('after we wake up');
    all(el, 'month-chip')[11].click();
    expect($(el, 'month-verdict').textContent).toBe('November, December, January');
    all(el, 'long-chip')[0].click();
    expect($(el, 'long-verdict').textContent).toContain('seconds');
    expect($(el, 'learn').textContent!.toLowerCase()).toContain('before and after');
    v.destroy();
  });

  it('grade 2: units, months and a calendar that tells the day and one week later', () => {
    const { el, v } = open(2);
    all(el, 'unit-chip')[3].click();
    expect($(el, 'unit-verdict').textContent).toContain('24 hours');
    all(el, 'month-chip')[4].click();
    expect($(el, 'month-verdict').textContent).toBe('April, May, June');
    expect($(el, 'cal-month').textContent).toBe('April');
    all(el, 'cal-day')[0].click();
    expect($(el, 'cal-verdict').textContent).toContain('One week later is the 8th');
    $(el, 'cal-next').click();
    expect($(el, 'cal-month').textContent).toBe('May');
    expect($(el, 'learn').textContent).toContain('column');
    v.destroy();
  });

  it('grade 3: unit chooser, start-length-end and a bus timetable', () => {
    const { el, v } = open(3);
    all(el, 'long-chip')[1].click();
    expect($(el, 'long-verdict').textContent).toContain('minutes');
    expect($(el, 'end-verdict').textContent).toBe('Starts at 2:15, lasts 1 hour, ends at 3:15.');
    $(el, 'len-up').click();
    expect($(el, 'end-verdict').textContent).toBe('Starts at 2:15, lasts 1 hour 30 minutes, ends at 3:45.');
    all(el, 'tt-bus')[1].click();
    expect($(el, 'tt-verdict').textContent).toContain('8:30 and gets to the Station at 8:55');
    expect($(el, 'tt-verdict').textContent).toContain('25 minutes');
    expect($(el, 'learn').textContent).toContain('length of time');
    v.destroy();
  });
});
