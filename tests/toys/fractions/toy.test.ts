import { describe, it, expect, vi } from 'vitest';
import { fractionsToy, fractionWords, type FractionQuestion, type PizzaQuestion, type QuizQuestion } from '../../../src/toys/math/fractions';
import { toysFor } from '../../../src/content/registry';
import { spokenize } from '../../../src/packs/math/fractions';
import { mulberry32 } from '../../../src/core/rng';
import type { Stage, ToyContext } from '../../../src/core/types';

const q = (num: number, den: number): PizzaQuestion => ({ id: 'q1', prompt: `Colour ${num}/${den} of the pizza`, num, den, target: num });
const mkCtx = (autoRead = false, stage: Stage = 3): ToyContext & { spoken: string[]; ticks: number } => {
  const c = {
    stage, autoRead, spoken: [] as string[], ticks: 0,
    speech: { speak: async (t: string) => { c.spoken.push(t); }, stop() {}, available: true },
    sfx: { tick: () => { c.ticks++; }, success() {}, tryAgain() {} },
    celebrate() {},
  };
  return c;
};
const slices = (el: HTMLElement) => [...el.querySelectorAll<SVGElement>('[data-role="slice"]')];
const coloured = (el: HTMLElement) => slices(el).filter(s => s.dataset.on === 'true').length;
const role = (el: HTMLElement, r: string) => el.querySelector<HTMLElement>(`[data-role="${r}"]`)!;

describe('meta and registry', () => {
  it('has meta', () => {
    expect(fractionsToy.meta.id).toBe('fractions');
    expect(fractionsToy.meta.subject).toBe('math');
    expect(fractionsToy.meta.stages).toEqual([1, 2, 3, 4, 5, 6]);
    expect(fractionsToy.meta.title).toBe('Fraction Pizza');
    expect(fractionsToy.meta.icon).toBe('🍕');
    expect(toysFor('math', 3).map(t => t.meta.id)).toContain('fractions');
    for (const st of [1, 2, 3, 4, 5, 6] as const) expect(toysFor('math', st).map(t => t.meta.id)).toContain('fractions');
  });
});

describe('fractionWords', () => {
  it('brief examples', () => {
    expect(fractionWords(1, 2)).toBe('one half');
    expect(fractionWords(3, 4)).toBe('three quarters');
    expect(fractionWords(2, 3)).toBe('two thirds');
    expect(fractionWords(5, 8)).toBe('five eighths');
    expect(fractionWords(1, 10)).toBe('one tenth');
  });
  it('plurals', () => {
    expect(fractionWords(2, 2)).toBe('two halves');
    expect(fractionWords(3, 5)).toBe('three fifths');
    expect(fractionWords(5, 6)).toBe('five sixths');
    expect(fractionWords(9, 10)).toBe('nine tenths');
    expect(fractionWords(1, 4)).toBe('one quarter');
    expect(fractionWords(1, 8)).toBe('one eighth');
  });
});

describe('generateQuestions', () => {
  it('valid fractions, prompt, target = num, no repeats back to back', () => {
    const all = fractionsToy.generateQuestions(3, 1000, mulberry32(5));
    const qs = all.filter(x => x.kind !== 'quiz') as PizzaQuestion[];
    expect(all.length).toBe(1000);
    expect(qs.length).toBe(200);
    for (const x of qs) {
      expect([2, 3, 4, 5, 6, 8, 10]).toContain(x.den);
      expect(x.num).toBeGreaterThanOrEqual(1);
      expect(x.num).toBeLessThan(x.den);
      expect(x.target).toBe(x.num);
      expect(x.spoken).toBe(`Colour ${fractionWords(x.num, x.den)} of the pizza`);
      expect(x.prompt).toBe(`Colour ${x.num}/${x.den} of the pizza`);
    }
    for (let i = 1; i < all.length; i++) expect(all[i].prompt).not.toBe(all[i - 1].prompt);
    expect(new Set(all.map(x => x.id)).size).toBe(1000);
    expect(new Set(qs.map(x => x.den)).size).toBe(7);
  });
});

describe('check / describe / explain', () => {
  it('equality', () => { expect(fractionsToy.check(q(3, 4), 3)).toEqual({ correct: true }); });
  it('hint', () => {
    expect(fractionsToy.check(q(3, 4), 2)).toEqual({ correct: false, hint: 'The pizza has 4 equal parts. Colour 3 of them.' });
  });
  it('describe and explain', () => {
    expect(fractionsToy.describeAnswer(q(3, 4), 1)).toBe('1 out of 4 slices coloured');
    expect(fractionsToy.explain(q(3, 4), 2)).toEqual({ why: 'You coloured 2 out of 4.', how: '3/4 means 3 of 4 equal parts.' });
  });
});

describe('explore', () => {
  it('chooser, slices toggle, fraction + words shown', () => {
    const el = document.createElement('div');
    const ctx = mkCtx(false, 4);
    const v = fractionsToy.explore(el, ctx);
    expect(slices(el).length).toBe(4);
    const choosers = [...el.querySelectorAll<HTMLElement>('[data-role="parts"]')];
    expect(choosers.map(c => c.dataset.parts)).toEqual(['2', '3', '4', '5', '6', '8', '10']);
    slices(el)[0].dispatchEvent(new Event('click', { bubbles: true }));
    slices(el)[1].dispatchEvent(new Event('click', { bubbles: true }));
    slices(el)[2].dispatchEvent(new Event('click', { bubbles: true }));
    expect(role(el, 'fraction').textContent).toBe('3/4');
    expect(role(el, 'words').textContent).toBe('three quarters');
    slices(el)[2].dispatchEvent(new Event('click', { bubbles: true }));
    expect(role(el, 'fraction').textContent).toBe('2/4');
    expect(ctx.spoken).toEqual([]);
    choosers[5].click();
    expect(slices(el).length).toBe(8);
    expect(coloured(el)).toBe(0);
    expect(role(el, 'fraction').textContent).toBe('0/8');
    v.destroy();
    expect(el.children.length).toBe(0);
  });
  it('autoRead speaks words; speak button speaks words', () => {
    const el = document.createElement('div');
    const ctx = mkCtx(true, 4);
    const v = fractionsToy.explore(el, ctx);
    slices(el)[0].dispatchEvent(new Event('click', { bubbles: true }));
    slices(el)[1].dispatchEvent(new Event('click', { bubbles: true }));
    expect(ctx.spoken).toEqual(['one quarter', 'two quarters']);
    role(el, 'speak').click();
    expect(ctx.spoken[2]).toBe('two quarters');
    v.destroy();
  });
});

describe('challenge', () => {
  it('pre-cut, answer = coloured count, reset clears', () => {
    const el = document.createElement('div');
    const v = fractionsToy.renderChallenge(el, q(5, 8), mkCtx());
    expect(slices(el).length).toBe(8);
    expect(v.getAnswer()).toBe(0);
    slices(el)[0].dispatchEvent(new Event('click', { bubbles: true }));
    slices(el)[7].dispatchEvent(new Event('click', { bubbles: true }));
    expect(v.getAnswer()).toBe(2);
    v.reset();
    expect(v.getAnswer()).toBe(0);
    expect(coloured(el)).toBe(0);
    v.destroy();
    expect(el.children.length).toBe(0);
  });
  it('slices are keyboard reachable', () => {
    const el = document.createElement('div');
    const v = fractionsToy.renderChallenge(el, q(1, 2), mkCtx());
    const s = slices(el)[0];
    expect(s.getAttribute('tabindex')).toBe('0');
    s.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(v.getAnswer()).toBe(1);
    v.destroy();
  });
});

describe('demonstrate', () => {
  it('colours slices one by one counting aloud, then says the fraction', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const ctx = mkCtx(true);
    const p = fractionsToy.demonstrate!(el, q(3, 4), ctx);
    await vi.advanceTimersByTimeAsync(5000);
    const v = await p;
    expect(coloured(el)).toBe(3);
    expect(ctx.spoken.slice(0, 4)).toEqual(['The pizza has 4 equal parts.', 'one quarter', 'two quarters', 'three quarters']);
    expect(ctx.spoken).toHaveLength(5);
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
    const p = fractionsToy.demonstrate!(el, q(7, 8), ctx);
    await vi.advanceTimersByTimeAsync(900);
    const spoken = ctx.spoken.length;
    const ticks = ctx.ticks;
    expect(spoken).toBeGreaterThan(0);
    if (how === 'wrapper.remove') wrapper.remove(); else document.body.replaceChildren();
    await vi.advanceTimersByTimeAsync(10000);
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
    const p = fractionsToy.demonstrate!(el, q(3, 4), ctx);
    await vi.advanceTimersByTimeAsync(20000);
    const v = await p;
    expect(ctx.ticks).toBeGreaterThan(0);
    expect(ctx.spoken).toEqual([]);
    v.destroy();
    el.remove();
    vi.useRealTimers();
  });
});

describe('demonstrate speech for one part', () => {
  it('says "one half" once for 1/2', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const ctx = mkCtx(true);
    const p = fractionsToy.demonstrate!(el, q(1, 2), ctx);
    await vi.advanceTimersByTimeAsync(5000);
    const v = await p;
    expect(ctx.spoken.slice(0, 2)).toEqual(['The pizza has 2 equal parts.', 'one half']);
    expect(ctx.spoken.filter(t => t === 'one half')).toHaveLength(1);
    expect(ctx.spoken).toHaveLength(3);
    v.destroy();
    el.remove();
    vi.useRealTimers();
  });
});

describe('quiz questions (grades 1-6)', () => {
  const quizzes = (stage: Stage, n = 400) =>
    fractionsToy.generateQuestions(stage, n, mulberry32(11)).filter((x): x is QuizQuestion => x.kind === 'quiz');

  it.each([1, 2, 3, 4, 5, 6] as Stage[])('grade %i: answer is one of 2-4 distinct options, no twin options', stage => {
    const qs = quizzes(stage);
    expect(qs.length).toBeGreaterThan(200);
    for (const x of qs) {
      expect(x.options, x.prompt).toContain(x.target);
      expect(x.options.length, x.prompt).toBeGreaterThanOrEqual(3);
      expect(x.options.length, x.prompt).toBeLessThanOrEqual(4);
      expect(new Set(x.options).size, x.prompt).toBe(x.options.length);
    }
  });

  it('fraction answers never have another option of the same value (except simplest form)', () => {
    const value = (t: string) => {
      const m = t.match(/^(?:(\d+) )?(\d+)(?:\/(\d+))?$/);
      if (!m) return null;
      const w = Number(m[1] ?? 0), n = Number(m[2]), d = Number(m[3] ?? 1);
      return m[3] ? (w * d + n) / d : n;
    };
    for (const stage of [2, 3, 4, 5, 6] as Stage[]) {
      for (const x of quizzes(stage)) {
        if (x.prompt.includes('simplest form') && x.prompt.startsWith('Write')) continue;
        if (!x.options.every(o => value(o) !== null)) continue;
        const v = value(x.target);
        expect(x.options.filter(o => value(o) === v).length, `${x.prompt} ${x.options}`).toBe(1);
      }
    }
  });

  it('known answers', () => {
    const find = (stage: Stage, start: string) => quizzes(stage, 2000).find(x => x.prompt.startsWith(start))!;
    expect(find(1, 'What is half of').target).toBe(String(Number(find(1, 'What is half of').prompt.match(/\d+/)![0]) / 2));
    const four = find(2, 'What is three quarters of');
    expect(four.target).toBe(String(Number(four.prompt.match(/\d+/)![0]) / 4 * 3));
    const simp = quizzes(6, 2000).find(x => x.prompt.startsWith('Write') && x.prompt.endsWith('in its simplest form.'))!;
    expect(simp).toBeTruthy();
    const [n, d] = simp.prompt.match(/(\d+)\/(\d+)/)!.slice(1).map(Number);
    const g = (a: number, b: number): number => (b ? g(b, a % b) : a);
    expect(simp.target).toBe(`${n / g(n, d)}/${d / g(n, d)}`);
  });

  it('fractions in prompts are spoken as words', () => {
    const x = quizzes(3).find(y => /\d\/\d/.test(y.prompt))!;
    expect(x.spoken).toBeTruthy();
    expect(x.spoken).not.toMatch(/\d\/\d/);
  });

  it('renders choices, selects one, resets; check, describe and explain', () => {
    const quizQ = quizzes(2)[0];
    const el = document.createElement('div');
    const v = fractionsToy.renderChallenge(el, quizQ, mkCtx(false, 4));
    const choices = [...el.querySelectorAll<HTMLElement>('[data-role="choice"]')];
    expect(choices.map(c => c.textContent).sort()).toEqual([...quizQ.options].sort());
    expect(v.getAnswer()).toBeNull();
    choices[1].click();
    expect(v.getAnswer()).toBe(choices[1].textContent);
    expect(choices[1].dataset.selected).toBe('true');
    v.reset();
    expect(v.getAnswer()).toBeNull();
    v.destroy();
    expect(el.children.length).toBe(0);
    const wrong = quizQ.options.find(o => o !== quizQ.target)!;
    expect(fractionsToy.check(quizQ, quizQ.target)).toEqual({ correct: true });
    expect(fractionsToy.check(quizQ, wrong)).toEqual({ correct: false, hint: quizQ.tip });
    expect(fractionsToy.check(quizQ, null).hint).toBe('Tap an answer first!');
    expect(fractionsToy.describeAnswer(quizQ, wrong)).toBe(wrong);
    expect(fractionsToy.describeAnswer(quizQ, null)).toBe('nothing yet');
    expect(fractionsToy.explain(quizQ, wrong)).toEqual({ why: `You picked ${wrong}.`, how: quizQ.note });
  });

  it('demonstrate lights up the right choice and says it', async () => {
    vi.useFakeTimers();
    const quizQ = quizzes(4)[0];
    const el = document.createElement('div');
    document.body.append(el);
    const ctx = mkCtx(true, 4); // the choice cards are the grades 4-6 screen
    const p = fractionsToy.demonstrate!(el, quizQ, ctx);
    await vi.advanceTimersByTimeAsync(5000);
    const v = await p;
    const lit = el.querySelector<HTMLElement>('[data-highlight="true"]')!;
    expect(lit.textContent).toBe(quizQ.target);
    expect(ctx.spoken.slice(0, 2)).toEqual([spokenize(quizQ.tip), spokenize(`The answer is ${quizQ.target}.`)]);
    expect(ctx.spoken[2]).toBe(spokenize(quizQ.note));
    expect(ctx.spoken).toHaveLength(3);
    v.destroy();
    el.remove();
    vi.useRealTimers();
  });

  it('pizza questions appear in every grade; grade 1 only halves', () => {
    for (const stage of [1, 2, 3, 4, 5, 6] as Stage[]) {
      const pz = fractionsToy.generateQuestions(stage, 30, mulberry32(2)).filter(x => x.kind !== 'quiz') as PizzaQuestion[];
      expect(pz.length, `grade ${stage}`).toBeGreaterThan(0);
    }
    const g1 = fractionsToy.generateQuestions(1, 60, mulberry32(2)).filter(x => x.kind !== 'quiz') as PizzaQuestion[];
    expect(new Set(g1.map(x => x.den))).toEqual(new Set([2]));
  });
});

describe('pop-up scenes (grades 1-3)', () => {
  const tap = (e: Element) => e.dispatchEvent(new Event('click'));
  it.each([1, 2, 3] as Stage[])('grade %i: demonstrate says the tip, the answer, then why', async stage => {
    vi.useFakeTimers();
    const x = fractionsToy.generateQuestions(stage, 120, mulberry32(3)).find(y => y.kind === 'quiz') as QuizQuestion;
    const el = document.createElement('div');
    document.body.append(el);
    const ctx = mkCtx(true, stage);
    const p = fractionsToy.demonstrate!(el, x, ctx);
    await vi.advanceTimersByTimeAsync(20000);
    const v = await p;
    expect(ctx.spoken).toEqual([x.tip, `The answer is ${x.target}.`, x.note].map(spokenize));
    expect(el.querySelector('[data-role="demo-result"]')!.textContent).toBe(x.note);
    v.destroy();
    el.remove();
    vi.useRealTimers();
  });
  // heavy: draws 120 scenes twice
  it.each([1, 2, 3] as Stage[])('grade %i: every question can be shown and answered correctly', { timeout: 60000 }, async stage => {
    vi.useFakeTimers();
    for (const x of fractionsToy.generateQuestions(stage, 120, mulberry32(3))) {
      const el = document.createElement('div');
      document.body.append(el);
      const p = fractionsToy.demonstrate!(el, x, mkCtx(false, stage));
      await vi.advanceTimersByTimeAsync(20000);
      (await p).destroy();
      const v = fractionsToy.renderChallenge(el, x, mkCtx(false, stage));
      expect(v.hasAnswer!(), x.prompt).toBe(false);
      v.destroy();
      el.remove();
    }
    vi.useRealTimers();
  });
  it('tapping the right card answers the question', () => {
    for (const x of fractionsToy.generateQuestions(2, 120, mulberry32(4))) {
      if (x.kind !== 'quiz') continue;
      const el = document.createElement('div');
      const v = fractionsToy.renderChallenge(el, x, mkCtx(false, 2));
      const card = el.querySelector(`[aria-label="${x.target}"]`);
      if (card) { tap(card); expect(v.getAnswer(), x.prompt).toBe(x.target); }
      v.destroy();
    }
  });
});
