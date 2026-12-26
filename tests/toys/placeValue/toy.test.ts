import { describe, it, expect, vi } from 'vitest';
import { placeValueToy, type PlaceValueQuestion } from '../../../src/toys/math/placeValue';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import { numberToWords } from '../../../src/toys/math/placeValue/words';
import type { Stage, ToyContext } from '../../../src/core/types';

const q = (target: number): PlaceValueQuestion => ({ id: 'q1', prompt: `Make ${target}`, target });
const mkCtx = (autoRead = false, stage: Stage = 4): ToyContext & { spoken: string[]; ticks: number } => {
  const c = {
    stage,  autoRead, spoken: [] as string[], ticks: 0,
    speech: { speak: async (t: string) => { c.spoken.push(t); }, stop() {}, available: true },
    sfx: { tick: () => { c.ticks++; }, success() {}, tryAgain() {} },
    celebrate() {},
  };
  return c;
};
const btn = (el: HTMLElement, r: 'pv-plus' | 'pv-minus', col: string) =>
  el.querySelector<HTMLButtonElement>(`[data-role="${r}"][data-col="${col}"]`)!;
const plus = (el: HTMLElement, col: string, n = 1) => { for (let i = 0; i < n; i++) btn(el, 'pv-plus', col).click(); };
const blocks = (el: HTMLElement, col: string) => el.querySelectorAll(`[data-role="pv-block"][data-col="${col}"]`).length;
const role = (el: HTMLElement, r: string) => el.querySelector<HTMLElement>(`[data-role="${r}"]`)!;

describe('meta and registry', () => {
  it('has meta', () => {
    expect(placeValueToy.meta.id).toBe('placeValue');
    expect(placeValueToy.meta.subject).toBe('math');
    expect(placeValueToy.meta.stages).toEqual([1, 2, 3, 4, 5, 6]);
    expect(placeValueToy.meta.title).toBe('Place Value Blocks');
    expect(placeValueToy.meta.icon).toBe('🧱');
    expect(toysFor('math', 3).map(t => t.meta.id)).toContain('placeValue');
    for (const st of [1, 2, 3, 4, 5, 6] as const) expect(toysFor('math', st).map(t => t.meta.id)).toContain('placeValue');
  });
});

describe('generateQuestions', () => {
  it('targets 100..999, prompt, unique ids, no back-to-back repeats', () => {
    const all = placeValueToy.generateQuestions(3, 300, mulberry32(9));
    expect(all.length).toBe(300);
    expect(new Set(all.map(x => x.id)).size).toBe(300);
    const qs = all.filter(x => x.kind !== 'quiz') as PlaceValueQuestion[] & { target: number }[];
    expect(qs.length).toBe(75); // one in four is a build question
    for (const x of qs as { target: number; prompt: string }[]) {
      expect(Number.isInteger(x.target)).toBe(true);
      expect(x.target).toBeGreaterThanOrEqual(100);
      expect(x.target).toBeLessThanOrEqual(999);
      expect(x.prompt).toBe(`Make ${numberToWords(x.target)}.`);
    }
    const targets = (qs as { target: number }[]).map(x => x.target);
    for (let i = 1; i < targets.length; i++) expect(targets[i]).not.toBe(targets[i - 1]);
  });
});

describe('check / describe / explain', () => {
  it('compares value', () => {
    expect(placeValueToy.check(q(356), { h: 3, t: 5, o: 6 })).toEqual({ correct: true });
  });
  it('hint names first wrong column, hundreds then tens then ones', () => {
    expect(placeValueToy.check(q(356), { h: 2, t: 5, o: 6 }).hint).toBe('Check your hundreds.');
    expect(placeValueToy.check(q(356), { h: 2, t: 0, o: 0 }).hint).toBe('Check your hundreds.');
    expect(placeValueToy.check(q(356), { h: 3, t: 4, o: 6 }).hint).toBe('Check your tens.');
    expect(placeValueToy.check(q(356), { h: 3, t: 5, o: 9 }).hint).toBe('Check your ones.');
    expect(placeValueToy.check(q(305), { h: 3, t: 5, o: 5 })).toEqual({ correct: false, hint: 'Check your tens.' });
  });
  it('describe and explain', () => {
    expect(placeValueToy.describeAnswer(q(356), { h: 2, t: 5, o: 6 })).toBe('256');
    expect(placeValueToy.explain(q(356), { h: 2, t: 5, o: 6 })).toEqual({
      why: 'You made 256.', how: '356 = 3 hundreds, 5 tens and 6 ones.',
    });
    expect(placeValueToy.explain(q(111), { h: 0, t: 0, o: 0 }).how).toBe('111 = 1 hundred, 1 ten and 1 one.');
    expect(placeValueToy.explain(q(305), { h: 0, t: 0, o: 0 }).how).toBe('305 = 3 hundreds, 0 tens and 5 ones.');
  });
});

describe('explore', () => {
  it('+/- per column draw blocks, clamp 0..9, show number and words', () => {
    const el = document.createElement('div');
    const ctx = mkCtx(false);
    const v = placeValueToy.explore(el, ctx);
    expect(role(el, 'pv-value').textContent).toBe('0');
    plus(el, 'h', 3); plus(el, 't', 5); plus(el, 'o', 6);
    expect(blocks(el, 'h')).toBe(3);
    expect(blocks(el, 't')).toBe(5);
    expect(blocks(el, 'o')).toBe(6);
    expect(role(el, 'pv-value').textContent).toBe('356');
    expect(role(el, 'pv-words').textContent).toBe('three hundred and fifty-six');
    btn(el, 'pv-minus', 'o').click();
    expect(role(el, 'pv-value').textContent).toBe('355');
    plus(el, 'h', 20);
    expect(blocks(el, 'h')).toBe(9);
    expect(role(el, 'pv-value').textContent).toBe('955');
    btn(el, 'pv-minus', 'h').click(); btn(el, 'pv-minus', 'h').click();
    for (let i = 0; i < 12; i++) btn(el, 'pv-minus', 't').click();
    expect(blocks(el, 't')).toBe(0);
    expect(ctx.spoken).toEqual([]);
    v.destroy();
    expect(el.children.length).toBe(0);
  });
  it('autoRead speaks the words after each change; speak button too', () => {
    const el = document.createElement('div');
    const ctx = mkCtx(true);
    const v = placeValueToy.explore(el, ctx);
    plus(el, 'h', 1); plus(el, 'o', 1);
    expect(ctx.spoken).toEqual(['one hundred', 'one hundred and one']);
    role(el, 'speak').click();
    expect(ctx.spoken[2]).toBe('one hundred and one');
    v.destroy();
  });
  it('buttons are at least 48px by class', () => {
    const el = document.createElement('div');
    const v = placeValueToy.explore(el, mkCtx());
    for (const col of ['h', 't', 'o']) {
      expect(btn(el, 'pv-plus', col).className).toContain('min-h-12');
      expect(btn(el, 'pv-minus', col).className).toContain('min-w-12');
    }
    v.destroy();
  });
});

describe('challenge', () => {
  it('answer is {h,t,o}, reset clears', () => {
    const el = document.createElement('div');
    const v = placeValueToy.renderChallenge(el, q(356), mkCtx());
    expect(v.getAnswer()).toEqual({ h: 0, t: 0, o: 0 });
    plus(el, 'h', 2); plus(el, 'o', 4);
    expect(v.getAnswer()).toEqual({ h: 2, t: 0, o: 4 });
    expect(role(el, 'pv-value').textContent).toBe('204');
    v.reset();
    expect(v.getAnswer()).toEqual({ h: 0, t: 0, o: 0 });
    expect(blocks(el, 'h')).toBe(0);
    v.destroy();
    expect(el.children.length).toBe(0);
  });
});

describe('demonstrate', () => {
  it('adds hundreds, then tens, then ones, speaking the running value', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const ctx = mkCtx(true);
    const p = placeValueToy.demonstrate!(el, q(203), ctx);
    await vi.advanceTimersByTimeAsync(10000);
    const v = await p;
    expect(blocks(el, 'h')).toBe(2);
    expect(blocks(el, 't')).toBe(0);
    expect(blocks(el, 'o')).toBe(3);
    expect(ctx.spoken).toEqual(['1 hundred. one hundred.', 'two hundred', '1 one. two hundred and one.', 'two hundred and two', 'two hundred and three', '203 = 2 hundreds, 0 tens and 3 ones.']);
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
    const p = placeValueToy.demonstrate!(el, q(999), ctx);
    await vi.advanceTimersByTimeAsync(1500);
    const spoken = ctx.spoken.length;
    const ticks = ctx.ticks;
    expect(spoken).toBeGreaterThan(0);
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
    const p = placeValueToy.demonstrate!(el, q(203), ctx);
    await vi.advanceTimersByTimeAsync(20000);
    const v = await p;
    expect(ctx.ticks).toBeGreaterThan(0);
    expect(ctx.spoken).toEqual([]);
    v.destroy();
    el.remove();
    vi.useRealTimers();
  });
});

describe('grades 4-6', () => {
  const build = (stage: Stage) => placeValueToy.generateQuestions(stage, 8, mulberry32(3)).find(x => x.kind !== 'quiz') as
    Extract<PlaceValueQuestion, { target: number }>;

  it.each([
    [4, ['th', 'h', 't', 'o'], '0'], [5, ['o', 'tn', 'hu'], '0.00'], [6, ['o', 'tn', 'hu', 'ts'], '0.000'],
  ] as [Stage, string[], string][])('explore at stage %i has columns %j', (stage, cols, zero) => {
    const el = document.createElement('div');
    const v = placeValueToy.explore(el, mkCtx(false, stage));
    expect([...el.querySelectorAll('[data-role="pv-area"]')].map(a => (a as HTMLElement).dataset.col)).toEqual(cols);
    expect(role(el, 'pv-value').textContent).toBe(zero);
    v.destroy();
  });

  it('explore stage 4 shows thousands and reads 4-digit numbers', () => {
    const el = document.createElement('div');
    const v = placeValueToy.explore(el, mkCtx(false, 4));
    plus(el, 'th', 4); plus(el, 'h', 2); plus(el, 'o', 5);
    expect(role(el, 'pv-value').textContent).toBe('4205');
    expect(role(el, 'pv-words').textContent).toBe('four thousand, two hundred and five');
    v.destroy();
  });

  it('explore stage 5 and 6 show decimals', () => {
    const el = document.createElement('div');
    const v = placeValueToy.explore(el, mkCtx(false, 5));
    plus(el, 'o', 3); plus(el, 'tn', 4); plus(el, 'hu', 7);
    expect(role(el, 'pv-value').textContent).toBe('3.47');
    expect(role(el, 'pv-words').textContent).toBe('three point four seven');
    v.destroy();
    const el6 = document.createElement('div');
    const v6 = placeValueToy.explore(el6, mkCtx(false, 6));
    plus(el6, 'ts', 5);
    expect(role(el6, 'pv-value').textContent).toBe('0.005');
    v6.destroy();
  });

  it('decimal build question: check, hint and explain', () => {
    const d = { id: 'q1', prompt: 'Make 3.47', kind: 'build' as const, target: 3.47, cols: ['o', 'tn', 'hu'] as ('o' | 'tn' | 'hu')[], dp: 2 };
    expect(placeValueToy.check(d, { o: 3, tn: 4, hu: 7 })).toEqual({ correct: true });
    expect(placeValueToy.check(d, { o: 3, tn: 7, hu: 4 }).hint).toBe('Check your tenths.');
    expect(placeValueToy.explain(d, { o: 3, tn: 4, hu: 1 })).toEqual({
      why: 'You made 3.41.', how: '3.47 = 3 ones, 4 tenths and 7 hundredths.',
    });
    expect(placeValueToy.describeAnswer(d, { o: 3, tn: 4, hu: 7 })).toBe('3.47');
  });

  it('generated build questions are right for each stage and the toy can build them', () => {
    for (const stage of [4, 5, 6] as Stage[]) {
      const b = build(stage) as unknown as { prompt: string; target: number; cols: string[]; dp: number };
      expect(b.prompt).toBe(`Make ${b.target.toFixed(b.dp)}`);
      const el = document.createElement('div');
      const v = placeValueToy.renderChallenge(el, b as unknown as PlaceValueQuestion, mkCtx(false, stage));
      expect(Object.keys(v.getAnswer() as object)).toEqual(b.cols);
      v.destroy();
    }
  });

  it('demonstrate builds a decimal one block at a time', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const d = { id: 'q1', prompt: 'Make 1.05', kind: 'build' as const, target: 1.05, cols: ['o', 'tn', 'hu'] as ('o' | 'tn' | 'hu')[], dp: 2 };
    const p = placeValueToy.demonstrate!(el, d, mkCtx(true, 5));
    await vi.advanceTimersByTimeAsync(10000);
    const v = await p;
    expect(blocks(el, 'o')).toBe(1);
    expect(blocks(el, 'tn')).toBe(0);
    expect(blocks(el, 'hu')).toBe(5);
    v.destroy(); el.remove(); vi.useRealTimers();
  });
});

describe('quiz questions', () => {
  const quizQ = placeValueToy.generateQuestions(4, 8, mulberry32(5)).find(x => x.kind === 'quiz') as Extract<PlaceValueQuestion, { kind: 'quiz' }>;

  it('challenge: tap a choice, getAnswer, reset', () => {
    const el = document.createElement('div');
    const v = placeValueToy.renderChallenge(el, quizQ, mkCtx(false, 4));
    expect(v.getAnswer()).toBeNull();
    const choices = [...el.querySelectorAll<HTMLButtonElement>('[data-role="choice"]')];
    expect(choices.map(c => c.textContent).sort()).toEqual([...quizQ.options].sort());
    choices[0].click();
    expect(v.getAnswer()).toBe(choices[0].textContent);
    expect(choices[0].dataset.selected).toBe('true');
    v.reset();
    expect(v.getAnswer()).toBeNull();
    v.destroy();
    expect(el.children.length).toBe(0);
  });

  it('check, describe and explain', () => {
    const wrong = quizQ.options.find(o => o !== quizQ.target)!;
    expect(placeValueToy.check(quizQ, quizQ.target)).toEqual({ correct: true });
    expect(placeValueToy.check(quizQ, wrong)).toEqual({ correct: false, hint: quizQ.tip });
    expect(placeValueToy.check(quizQ, null).hint).toBe('Tap an answer first!');
    expect(placeValueToy.describeAnswer(quizQ, wrong)).toBe(wrong);
    expect(placeValueToy.describeAnswer(quizQ, null)).toBe('nothing yet');
    expect(placeValueToy.explain(quizQ, wrong)).toEqual({ why: `You picked ${wrong}.`, how: quizQ.note });
    expect(placeValueToy.explain(quizQ, null).why).toBe('No answer was picked yet.');
  });

  it('demonstrate highlights the right choice', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const ctx = mkCtx(true, 4);
    const p = placeValueToy.demonstrate!(el, quizQ, ctx);
    await vi.advanceTimersByTimeAsync(5000);
    const v = await p;
    const lit = el.querySelector<HTMLElement>('[data-highlight="true"]')!;
    expect(lit.textContent).toBe(quizQ.target);
    expect(ctx.spoken).toEqual([`This one: ${quizQ.target}.`, quizQ.note]);
    v.destroy(); el.remove(); vi.useRealTimers();
  });
});

describe('grades 1-3 picture games', () => {
  const games = (stage: Stage) => {
    const seen = new Map<string, PlaceValueQuestion>();
    for (const x of placeValueToy.generateQuestions(stage, 60, mulberry32(11))) {
      const key = x.kind === 'quiz' ? x.game! : 'build';
      if (!seen.has(key)) seen.set(key, x);
    }
    return seen;
  };

  it('each grade has its three games', () => {
    expect([...games(1).keys()].sort()).toEqual(['build', 'ducks', 'queue']);
    expect([...games(2).keys()].sort()).toEqual(['build', 'kite', 'post']);
    expect([...games(3).keys()].sort()).toEqual(['build', 'kite', 'roll', 'worth']);
  });

  it.each([1, 2, 3] as Stage[])('grade %i: "Show me" puts the right answer in the scene', async stage => {
    for (const x of games(stage).values()) {
      vi.useFakeTimers();
      const el = document.createElement('div');
      document.body.append(el);
      const p = placeValueToy.demonstrate!(el, x, mkCtx(false, stage));
      await vi.advanceTimersByTimeAsync(10000);
      const v = await p;
      expect(el.querySelector('[data-role="demo-result"]')!.textContent!.length, x.prompt).toBeGreaterThan(5);
      v.destroy();
      expect(el.children.length).toBe(0);
      el.remove();
      vi.useRealTimers();
    }
  });

  it('grade 2: fewer tens needs the same number with that many tens', () => {
    const q2 = { id: 'q1', prompt: 'Show 53 using only 4 tens.', kind: 'build' as const, target: 53, tens: 4, cols: ['t', 'o'] as ('t' | 'o')[], dp: 0 };
    expect(placeValueToy.check(q2, { t: 4, o: 13 })).toEqual({ correct: true });
    expect(placeValueToy.check(q2, { t: 5, o: 3 })).toEqual({ correct: false, hint: 'Break another ten.' });
    expect(placeValueToy.check(q2, { t: 3, o: 23 }).correct).toBe(false);
    expect(placeValueToy.describeAnswer(q2, { t: 5, o: 3 })).toBe('5 tens and 3 ones');
    expect(placeValueToy.explain(q2, { t: 5, o: 3 }).how).toBe('53 = 4 tens and 13 ones.');
  });
});
