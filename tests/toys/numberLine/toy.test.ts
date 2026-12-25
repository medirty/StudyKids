import { describe, it, expect, vi } from 'vitest';
import { numberLineToy, type NumberLineQuestion } from '../../../src/toys/math/numberLine';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import { TICKS, fmt, lineScale, lineHi, round } from '../../../src/toys/math/numberLine/scale';
import type { ToyContext } from '../../../src/core/types';

const q = (a: number, op: '+' | '−', b: number): NumberLineQuestion => {
  const answer = op === '+' ? a + b : a - b;
  return { id: 'q1', prompt: `${a} ${op} ${b} = ?`, a, op, b, answer, target: answer };
};
const mkCtx = (autoRead = false, stage: 1 | 2 | 3 | 4 | 5 | 6 = 1): ToyContext & { spoken: string[]; ticks: number } => {
  const c = {
    stage, autoRead, spoken: [] as string[], ticks: 0,
    speech: { speak: async (t: string) => { c.spoken.push(t); }, stop() {}, available: true },
    sfx: { tick: () => { c.ticks++; }, success() {}, tryAgain() {} },
    celebrate() {},
  };
  return c;
};
const frog = (el: HTMLElement) => el.querySelector<HTMLElement>('[data-role="frog"]')!;
const pos = (el: HTMLElement) => frog(el).dataset.position;
const hop = (el: HTMLElement, label: string) =>
  [...el.querySelectorAll<HTMLElement>('[data-role="hop"]')].find(b => b.textContent === label)!.click();

const tickAt = (el: HTMLElement, n: string) => el.querySelector<HTMLElement>(`[data-role="tick"][data-n="${n}"]`)!;
const point = (node: HTMLElement, type: string) => node.dispatchEvent(new MouseEvent(type, { bubbles: true }));
const tap = (el: HTMLElement, n: string) => { point(tickAt(el, n), 'pointerdown'); point(tickAt(el, n), 'pointerup'); };

describe('meta and registry', () => {
  it('has meta', () => {
    expect(numberLineToy.meta.id).toBe('numberLine');
    expect(numberLineToy.meta.subject).toBe('math');
    expect(numberLineToy.meta.stages).toEqual([1, 2, 3, 4, 5, 6]);
    expect(numberLineToy.meta.title).toBe('Number Line Hops');
    expect(numberLineToy.meta.icon).toBe('🐸');
    expect(toysFor('math', 1).map(t => t.meta.id)).toContain('numberLine');
    expect(toysFor('math', 6).map(t => t.meta.id)).toContain('numberLine');
  });
});

describe('generateQuestions', () => {
  it('200 questions within bounds', () => {
    const qs = numberLineToy.generateQuestions(1, 200, mulberry32(9));
    expect(qs.length).toBe(200);
    for (const x of qs) {
      for (const n of [x.a, x.b, x.answer]) {
        expect(Number.isInteger(n)).toBe(true);
        expect(n).toBeGreaterThanOrEqual(0);
        expect(n).toBeLessThanOrEqual(20);
      }
      expect(x.b).toBeGreaterThanOrEqual(1);
      expect(x.answer).toBe(x.op === '+' ? x.a + x.b : x.a - x.b);
      expect(x.target).toBe(x.answer);
      expect(x.prompt).toBe(`${x.a} ${x.op} ${x.b} = ?`);
      expect(x.spoken).toBe(`${x.a} ${x.op === '+' ? 'plus' : 'take away'} ${x.b}`);
    }
    expect(new Set(qs.map(x => x.id)).size).toBe(200);
    expect(new Set(qs.map(x => x.op))).toEqual(new Set(['+', '−']));
  });
  it('is deterministic', () => {
    expect(numberLineToy.generateQuestions(1, 20, mulberry32(4))).toEqual(numberLineToy.generateQuestions(1, 20, mulberry32(4)));
  });
});

describe('check / describe / explain', () => {
  it('equality and hints', () => {
    expect(numberLineToy.check(q(7, '+', 5), 12)).toEqual({ correct: true });
    expect(numberLineToy.check(q(7, '+', 5), 11).hint).toBe('Start at 7 and hop 5 forward.');
    expect(numberLineToy.check(q(12, '−', 3), 0).hint).toBe('Start at 12 and hop 3 back.');
  });
  it('describeAnswer', () => { expect(numberLineToy.describeAnswer(q(7, '+', 5), 11)).toBe('11'); });
  it('explain lists every number', () => {
    const e = numberLineToy.explain(q(7, '+', 5), 11);
    expect(e.why).toBe('You landed on 11.');
    expect(e.how).toBe('Start at 7, hop 5 forward: 8, 9, 10, 11, 12… you land on 12.');
    expect(e.how).toContain('8, 9, 10, 11, 12');
    expect(numberLineToy.explain(q(12, '−', 3), 12).how).toBe('Start at 12, hop 3 back: 11, 10, 9… you land on 9.');
  });
});

describe('explore', () => {
  it('frog hops with clamping, speaks when autoRead', () => {
    const el = document.createElement('div');
    const ctx = mkCtx(true);
    const v = numberLineToy.explore(el, ctx);
    expect(pos(el)).toBe('0');
    hop(el, '−1');
    expect(pos(el)).toBe('0');
    hop(el, '+5'); hop(el, '+1');
    expect(pos(el)).toBe('6');
    for (let i = 0; i < 5; i++) hop(el, '+5');
    expect(pos(el)).toBe('20');
    hop(el, '−5');
    expect(pos(el)).toBe('15');
    expect(el.querySelector('[data-role="count"]')!.textContent).toBe('15');
    expect(ctx.spoken.slice(0, 4)).toEqual(['0', '0', '5', '6']); // start, clamped −1, +5, +1
    expect(ctx.ticks).toBeGreaterThan(0);
    v.destroy();
    expect(el.children.length).toBe(0);
  });
  it('silent without autoRead; speak button speaks', () => {
    const el = document.createElement('div');
    const ctx = mkCtx(false);
    const v = numberLineToy.explore(el, ctx);
    hop(el, '+5');
    expect(ctx.spoken).toEqual([]);
    (el.querySelector('[data-role="speak"]') as HTMLElement).click();
    expect(ctx.spoken).toEqual(['5']);
    v.destroy();
  });
  it('renders ticks 0..20 and hop buttons', () => {
    const el = document.createElement('div');
    numberLineToy.explore(el, mkCtx());
    expect(el.querySelectorAll('[data-role="tick"]').length).toBe(21);
    expect(el.querySelectorAll('[data-role="hop"]').length).toBe(4);
  });
});

describe('challenge', () => {
  it('frog starts on a, follows the finger, answer = position, reset returns to a', () => {
    const el = document.createElement('div');
    const v = numberLineToy.renderChallenge(el, q(7, '+', 5), mkCtx());
    expect(pos(el)).toBe('7');
    expect(v.getAnswer()).toBe(7);
    expect(el.querySelectorAll('[data-role="hop"]').length).toBe(0);
    point(tickAt(el, '7'), 'pointerdown');
    point(tickAt(el, '12'), 'pointermove');
    expect(v.getAnswer()).toBe(12);
    point(tickAt(el, '12'), 'pointerup');
    point(tickAt(el, '15'), 'pointermove'); // finger lifted: the frog stays
    expect(v.getAnswer()).toBe(12);
    tap(el, '20');
    expect(v.getAnswer()).toBe(20);
    const track = el.querySelector<HTMLElement>('[role="slider"]')!;
    track.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    expect(v.getAnswer()).toBe(19);
    expect(el.querySelector('[data-role="count"]')!.textContent).toBe('19');
    v.reset();
    expect(v.getAnswer()).toBe(7);
    expect(pos(el)).toBe('7');
    v.destroy();
    expect(el.children.length).toBe(0);
  });
  it('never speaks on its own', () => {
    const el = document.createElement('div');
    const ctx = mkCtx(true);
    numberLineToy.renderChallenge(el, q(7, '+', 5), ctx);
    tap(el, '8');
    expect(ctx.spoken).toEqual([]);
  });
});

describe('demonstrate', () => {
  it('hops one by one to the answer speaking each number', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const ctx = mkCtx(true);
    const p = numberLineToy.demonstrate!(el, q(7, '+', 3), ctx);
    await vi.advanceTimersByTimeAsync(5000);
    const v = await p;
    expect(pos(el)).toBe('10');
    expect(ctx.spoken).toEqual(['Start at 7.', '8', '9', '10', 'You land on 10.']);
    v.destroy();
    el.remove();
    vi.useRealTimers();
  });
  it.each(['wrapper.remove', 'body.replaceChildren'])('stops when an ancestor is detached (%s)', async how => {
    vi.useFakeTimers();
    const wrapper = document.createElement('div');
    const el = document.createElement('div');
    wrapper.append(el);
    document.body.append(wrapper);
    const ctx = mkCtx(true);
    const p = numberLineToy.demonstrate!(el, q(2, '+', 15), ctx);
    await vi.advanceTimersByTimeAsync(1500);
    const spoken = ctx.spoken.length;
    const ticks = ctx.ticks;
    expect(spoken).toBeGreaterThan(0);
    expect(spoken).toBeLessThan(16);
    if (how === 'wrapper.remove') wrapper.remove(); else document.body.replaceChildren();
    await vi.advanceTimersByTimeAsync(20000);
    const view = await p;
    expect(ctx.spoken.length).toBe(spoken);
    expect(ctx.ticks).toBe(ticks);
    expect(vi.getTimerCount()).toBe(0);
    view.destroy();
    vi.useRealTimers();
  });
});

describe('demonstrate without autoRead (R13)', () => {
  it('animates silently when autoRead is off', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const ctx = mkCtx(false);
    const p = numberLineToy.demonstrate!(el, q(7, '+', 3), ctx);
    await vi.advanceTimersByTimeAsync(20000);
    const v = await p;
    expect(ctx.ticks).toBeGreaterThan(0);
    expect(ctx.spoken).toEqual([]);
    v.destroy();
    el.remove();
    vi.useRealTimers();
  });
});

// Grades 2-6 (F-1.6): the same frog on other lines. A question carries its own line (lo, tick) and hop size (unit).
const STAGES = [1, 2, 3, 4, 5, 6] as const;
describe.each(STAGES)('grade %i questions', stage => {
  const qs = numberLineToy.generateQuestions(stage, 300, mulberry32(30 + stage));
  it('every start and landing spot is on the line, and the hops fit', () => {
    for (const x of qs) {
      const s = lineScale(x);
      const onLine = (n: number) => n >= s.lo && n <= lineHi(s) && Math.abs(round((n - s.lo) / s.tick) % 1) < 1e-9;
      expect(onLine(x.a), x.prompt).toBe(true);
      expect(onLine(x.answer), x.prompt).toBe(true);
      expect(x.answer, x.prompt).toBe(round(x.a + (x.op === '+' ? x.b : -x.b)));
      expect(x.target).toBe(x.answer);
      expect(Math.abs(x.b / s.unit - Math.round(x.b / s.unit)), `${x.prompt}: b is whole hops`).toBeLessThan(1e-9);
      expect(x.b / s.unit, x.prompt).toBeLessThanOrEqual(TICKS - 1);
      expect(x.b).toBeGreaterThan(0);
    }
  });
  it('uses every kind of question this grade promises', () => {
    const kinds = new Set(qs.map(x => x.kind));
    const promised = { 1: ['hop', 'skip', 'double', 'complement'], 2: ['hop', 'skip', 'link', 'complement'], 3: ['hop', 'skip', 'swap', 'complement'], 4: ['hop', 'skip', 'estimate'], 5: ['hop', 'skip', 'estimate'], 6: ['hop', 'skip', 'estimate'] }[stage];
    for (const k of promised) expect(kinds.has(k as never), k).toBe(true);
  });
});

describe('grade-specific content', () => {
  const by = (stage: 1 | 2 | 3 | 4 | 5 | 6, f: (x: NumberLineQuestion) => boolean) => numberLineToy.generateQuestions(stage, 300, mulberry32(5)).filter(f);
  it('grade 1 stays within 20', () => {
    for (const x of numberLineToy.generateQuestions(1, 300, mulberry32(5))) {
      expect(x.a).toBeLessThanOrEqual(20); expect(x.answer).toBeLessThanOrEqual(20); expect(x.answer).toBeGreaterThanOrEqual(0);
    }
  });
  it('grade 1 counts in 2s and 10s, and makes 10 and doubles', () => {
    expect(new Set(by(1, x => x.kind === 'skip').map(x => x.unit))).toEqual(new Set([2, 10]));
    expect(by(1, x => x.kind === 'complement').every(x => x.a === 10 && x.op === '−')).toBe(true);
    expect(by(1, x => x.kind === 'double').every(x => x.op === '+' && x.b === x.a)).toBe(true);
  });
  it('grade 2 stays within 100, grade 3 within 1000, no negatives before grade 4', () => {
    for (const x of by(2, () => true)) { expect(Math.max(x.a, x.answer)).toBeLessThanOrEqual(100); expect(Math.min(x.a, x.answer)).toBeGreaterThanOrEqual(0); }
    for (const x of by(3, () => true)) { expect(Math.max(x.a, x.answer)).toBeLessThanOrEqual(1000); expect(Math.min(x.a, x.answer)).toBeGreaterThanOrEqual(0); }
  });
  it('grade 2 counts in 2s, 5s and 10s; grade 3 in 100s', () => {
    expect(new Set(by(2, x => x.kind === 'skip').map(x => x.unit))).toEqual(new Set([2, 5, 10]));
    expect(by(3, x => x.kind === 'skip').some(x => x.unit === 100)).toBe(true);
  });
  it('grade 3 additions with ones cross a ten', () => {
    const ones = by(3, x => x.kind === 'hop' && x.tick === 1);
    expect(ones.length).toBeGreaterThan(20);
    for (const x of ones) expect(Math.floor(x.a / 10) !== Math.floor(x.answer / 10), x.prompt).toBe(true);
  });
  it('grade 3 swap shows the small number first', () => {
    for (const x of by(3, x => x.kind === 'swap')) expect(x.prompt).toBe(`${x.b} + ${x.a} = ?`);
  });
  it('grade 4 to 6 cross zero', () => {
    for (const stage of [4, 5, 6] as const) expect(by(stage, x => x.answer < 0 || x.a < 0).length, `grade ${stage}`).toBeGreaterThan(10);
  });
  it('grade 4 counts in thousands', () => {
    expect(by(4, x => x.unit === 1000).length).toBeGreaterThan(0);
  });
  it('estimates show the real numbers and hop with rounded ones', () => {
    for (const stage of [4, 5, 6] as const) {
      const es = by(stage, x => x.kind === 'estimate');
      expect(es.length).toBeGreaterThan(10);
      for (const x of es) {
        expect(x.exact).toBeDefined();
        const [A, B] = x.exact!;
        expect(Math.abs(A - x.a)).toBeLessThan(x.tick! / 2);
        expect(Math.abs(B - x.b)).toBeLessThan(x.tick! / 2);
        expect(x.prompt).toBe(`${A} ${x.op} ${B} ≈ ?`);
        expect(x.spoken!.startsWith('About ')).toBe(true);
      }
    }
  });
  it('grade 6 hops in tenths without float noise', () => {
    const ds = by(6, x => x.tick === 0.1);
    expect(ds.length).toBeGreaterThan(10);
    for (const x of ds) { expect(x.answer).toBe(round(x.answer)); expect(String(x.answer).length).toBeLessThan(6); }
  });
});

describe('hints and explanations for new kinds', () => {
  it('skip hint does not name the step, explain does', () => {
    const x: NumberLineQuestion = { id: 'q', prompt: '4 + 6 = ?', a: 4, op: '+', b: 6, answer: 10, target: 10, kind: 'skip', tick: 2, unit: 2 };
    expect(numberLineToy.check(x, 9).hint).toBe('Start at 4 and hop 6 forward in equal steps.');
    expect(numberLineToy.explain(x, 9).how).toBe('Start at 4, hop 6 forward, 2 at a time: 6, 8, 10… you land on 10.');
  });
  it('negative numbers use the minus sign', () => {
    const x: NumberLineQuestion = { id: 'q', prompt: '−4 + 7 = ?', a: -4, op: '+', b: 7, answer: 3, target: 3, kind: 'hop', tick: 1, lo: -6 };
    expect(numberLineToy.explain(x, 0).how).toBe('Start at −4, hop 7 forward: −3, −2, −1, 0, 1, 2, 3… you land on 3.');
    expect(numberLineToy.describeAnswer(x, -2)).toBe('−2');
  });
  it('estimate hint tells the child to round without giving numbers', () => {
    const x: NumberLineQuestion = { id: 'q', prompt: '398 + 203 ≈ ?', a: 400, op: '+', b: 200, answer: 600, target: 600, kind: 'estimate', tick: 100, lo: 200, exact: [398, 203] };
    expect(numberLineToy.check(x, 500).hint).toBe('Round each number first. Then start at the first one and hop along the line.');
    expect(numberLineToy.explain(x, 500).how).toBe('Round to 400 and 200. Start at 400, hop 200 forward, 100 at a time: 500, 600… you land on 600.');
  });
  it('decimals compare without float noise', () => {
    const x: NumberLineQuestion = { id: 'q', prompt: '0.1 + 0.2 = ?', a: 0.1, op: '+', b: 0.2, answer: 0.3, target: 0.3, tick: 0.1 };
    expect(numberLineToy.check(x, 0.1 + 0.2)).toEqual({ correct: true });
  });
});

describe('the line on other grades', () => {
  it.each([[2, '100'], [3, '1000'], [4, '100'], [6, '10']] as const)('explore grade %i shows the last tick %s', (stage, last) => {
    const el = document.createElement('div');
    numberLineToy.explore(el, mkCtx(false, stage));
    const ticks = [...el.querySelectorAll<HTMLElement>('[data-role="tick"]')];
    expect(ticks.length).toBe(21);
    expect(ticks[20].dataset.n).toBe(last);
  });
  it('explore grade 4 hops in tens and starts at 0 in the middle of a line with negatives', () => {
    const el = document.createElement('div');
    numberLineToy.explore(el, mkCtx(false, 4));
    expect(pos(el)).toBe('0');
    hop(el, '−10'); hop(el, '−10');
    expect(pos(el)).toBe('−20');
    expect(el.querySelector('[data-role="count"]')!.textContent).toBe('−20');
    hop(el, '−50');
    expect(pos(el)).toBe('−70');
  });
  it('explore grade 6 hops in halves', () => {
    const el = document.createElement('div');
    numberLineToy.explore(el, mkCtx(false, 6));
    hop(el, '+0.5'); hop(el, '+0.5'); hop(el, '+0.5');
    expect(pos(el)).toBe('1.5');
  });
  it('challenge line uses the steps of the question and shows negatives', () => {
    const el = document.createElement('div');
    const x: NumberLineQuestion = { id: 'q', prompt: '5 − 10 = ?', a: 5, op: '−', b: 10, answer: -5, target: -5, kind: 'skip', tick: 5, unit: 5, lo: -5 };
    const v = numberLineToy.renderChallenge(el, x, mkCtx());
    expect(pos(el)).toBe('5');
    tap(el, '−5');
    expect(v.getAnswer()).toBe(-5);
    expect(pos(el)).toBe('−5');
    expect(fmt(v.getAnswer())).toBe('−5');
  });
  it('demonstrate hops by the question unit and says negative numbers', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const ctx = mkCtx(true, 4);
    const x: NumberLineQuestion = { id: 'q', prompt: '10 − 30 = ?', a: 10, op: '−', b: 30, answer: -20, target: -20, kind: 'skip', tick: 10, unit: 10, lo: -30 };
    const p = numberLineToy.demonstrate!(el, x, ctx);
    await vi.advanceTimersByTimeAsync(5000);
    const v = await p;
    expect(pos(el)).toBe('−20');
    expect(ctx.spoken).toEqual(['Start at 10.', '0', 'negative 10', 'negative 20', 'You land on negative 20.']);
    v.destroy();
    el.remove();
    vi.useRealTimers();
  });
});
