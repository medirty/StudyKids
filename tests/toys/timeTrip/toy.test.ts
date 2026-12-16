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

describe('challenge view', () => {
  it('shows a calendar or a timetable when the question needs one, without marking the answer', () => {
    for (const x of [...gen(2, 60).filter(y => y.calendar), ...gen(3, 60).filter(y => y.table)]) {
      const el = document.createElement('div');
      const v = timeTripToy.renderChallenge(el, x, mkCtx(x.calendar ? 2 : 3));
      expect(all(el, 'cal-day').length > 0 || all(el, 'tt-cell').length > 0).toBe(true);
      expect(el.innerHTML).not.toContain('is-selected');
      expect(v.getAnswer()).toBeNull();
      if (x.form === 'date') {
        all(el, 'cal-day')[Number(x.target) - 1].click();
        expect(v.getAnswer()).toBe(x.target);
        expect(timeTripToy.check(x, v.getAnswer()).correct).toBe(true);
      } else if (x.form === 'cell') {
        const [r, c] = x.target.split(',').map(Number);
        all(el, 'tt-pick').find(b => b.parentElement!.dataset.row === String(r) && b.parentElement!.dataset.col === String(c))!.click();
        expect(v.getAnswer()).toBe(x.target);
        expect(timeTripToy.check(x, v.getAnswer()).correct).toBe(true);
      } else {
        all(el, 'choice')[0].click();
        expect(v.getAnswer()).toBe(x.options[0]);
      }
      v.destroy();
    }
  });

  it('tiles: ordering them right gives the target; a half-built row is not an answer', () => {
    for (const g of [1, 2] as const) for (const x of gen(g, 80).filter(y => y.form === 'order')) {
      const el = document.createElement('div');
      const v = timeTripToy.renderChallenge(el, x, mkCtx(g));
      expect(v.getAnswer()).toBeNull();
      const want = x.target.split('|');
      const tileFor = (t: string) => all(el, 'tile').find(b => b.textContent === t)!;
      tileFor(want[0]).click();
      expect(v.hasAnswer!()).toBe(false);
      for (const t of want.slice(1)) tileFor(t).click();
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
        all(el, 'sort-item').find(b => b.textContent!.includes(it.label))!.click();
        all(el, 'sort-bin').find(b => b.dataset.id === want[it.id])!.click();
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
      expect(v.getAnswer()).toBeNull();
      all(el, 'dial-up')[0].click();
      expect(v.hasAnswer!()).toBe(true);
      all(el, 'dial-down')[0].click();
      expect($(el, 'dial-value').textContent).toBe(fmtTime(x.dial!.start));
      for (let i = 0; i < 40 && $(el, 'dial-value').textContent !== x.target; i++) all(el, 'dial-up')[0].click();
      expect(v.getAnswer()).toBe(x.target);
      expect(timeTripToy.check(x, v.getAnswer()).correct).toBe(true);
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
    all(el, 'tt-pick').find(b => b.parentElement!.dataset.row === '2' && b.parentElement!.dataset.col === '3')!.click();
    expect($(el, 'tt-cell-verdict').textContent).toBe('Bus 3 gets to the Park at 9:10.');
    v.destroy();
  });
});
