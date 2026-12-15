import { describe, it, expect, vi } from 'vitest';
import { count20Toy, type Count20Question } from '../../../src/toys/math/count20';
import { numberWords } from '../../../src/packs/math/count20';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { ToyContext } from '../../../src/core/types';

const q = (target: number): Count20Question => ({ id: 'q1', kind: 'make', prompt: `Show me ${target}`, target, words: false });
const mkCtx = (autoRead = false, stage: 1 | 2 | 3 = 1): ToyContext & { spoken: string[]; ticks: number } => {
  const c = {
    stage, autoRead, spoken: [] as string[], ticks: 0,
    speech: { speak: async (t: string) => { c.spoken.push(t); }, stop() {}, available: true },
    sfx: { tick: () => { c.ticks++; }, success() {}, tryAgain() {} },
    celebrate() {},
  };
  return c;
};
const cells = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>('[data-role="cell"]')];
const filled = (el: HTMLElement) => cells(el).filter(c => c.dataset.filled === 'true').length;
const big = (el: HTMLElement) => el.querySelector('[data-role="count"]')!.textContent;

describe('meta and registry', () => {
  it('has meta', () => {
    expect(count20Toy.meta.id).toBe('count20');
    expect(count20Toy.meta.subject).toBe('math');
    expect(count20Toy.meta.stages).toEqual([1, 2, 3]);
    expect(count20Toy.meta.title).toBe('Counting Jar');
    expect(count20Toy.meta.icon).toBe('🍎');
    expect(toysFor('math', 1).map(t => t.meta.id)).toContain('count20');
    expect(toysFor('math', 3).map(t => t.meta.id)).toContain('count20');
    expect(toysFor('math', 4).map(t => t.meta.id)).not.toContain('count20');
  });
});

describe('generateQuestions', () => {
  const gen = (stage: 1 | 2 | 3, n = 10, seed = 3) => count20Toy.generateQuestions(stage, n, mulberry32(seed));
  const kindsOf = (qs: Count20Question[]) => qs.map(x => x.kind);

  it('grade 1: 6 make, 2 flash, 2 estimate in a round of 10', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const k = kindsOf(gen(1, 10, seed));
      expect(k.filter(x => x === 'make').length).toBe(6);
      expect(k.filter(x => x === 'flash').length).toBe(2);
      expect(k.filter(x => x === 'estimate').length).toBe(2);
    }
  });
  it('grade 1 make: 0-20, zero in words, about a third in words, flash 1-10 in ten-frame order, estimate 8-20', () => {
    const qs = gen(1, 600);
    const makes = qs.filter(x => x.kind === 'make') as Extract<Count20Question, { kind: 'make' }>[];
    expect(makes.every(x => x.target >= 0 && x.target <= 20)).toBe(true);
    expect(new Set(makes.map(x => x.target)).size).toBe(21);
    expect(makes.find(x => x.target === 0)!.prompt).toBe('Show me zero');
    expect(makes.find(x => x.target === 14 && x.words)!.prompt).toBe('Show me fourteen');
    expect(makes.find(x => x.target === 14 && !x.words)!.prompt).toBe('Show me 14');
    const wordShare = makes.filter(x => x.words && x.target !== 0).length / makes.length;
    expect(wordShare).toBeGreaterThan(0.2);
    expect(wordShare).toBeLessThan(0.45);
    for (const x of qs) {
      if (x.kind === 'flash') {
        expect(x.target).toBeGreaterThanOrEqual(1);
        expect(x.target).toBeLessThanOrEqual(10);
        expect(x.cells).toEqual(Array.from({ length: x.target }, (_, i) => i));
      }
      if (x.kind === 'estimate') {
        expect(x.target).toBeGreaterThanOrEqual(8);
        expect(x.target).toBeLessThanOrEqual(20);
        expect(x.options.length).toBe(3);
        expect(x.options.every(o => [5, 10, 15, 20].includes(o))).toBe(true);
      }
    }
  });
  it('grade 2: make 21-100 with number names, scattered flash, estimate to 100 in tens', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const qs = gen(2, 10, seed);
      expect(kindsOf(qs).filter(x => x === 'make').length).toBe(5);
      for (const x of qs) {
        if (x.kind === 'make') { expect(x.target).toBeGreaterThanOrEqual(21); expect(x.target).toBeLessThanOrEqual(100); }
        if (x.kind === 'flash') {
          expect(x.cells.length).toBe(x.target);
          expect(new Set(x.cells).size).toBe(x.target);
          expect(Math.max(...x.cells)).toBeLessThan(20);
        }
        if (x.kind === 'estimate') {
          expect(x.target).toBeGreaterThanOrEqual(20);
          expect(x.target).toBeLessThanOrEqual(100);
          expect(x.target % 10).not.toBe(5);
          expect(x.options.every(o => o % 10 === 0)).toBe(true);
        }
      }
    }
  });
  it('grade 3: half Build it (101-999), half estimates to 1000 with four options 100 apart; the right one is nearest', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const qs = gen(3, 10, seed);
      expect(kindsOf(qs).filter(x => x === 'build').length).toBe(5);
      for (const x of qs) {
        if (x.kind === 'build') {
          expect(x.target).toBeGreaterThanOrEqual(101);
          expect(x.target).toBeLessThanOrEqual(999);
          expect(x.prompt).toBe(`Show me ${x.target}`);
          continue;
        }
        expect(x.kind).toBe('estimate');
        if (x.kind !== 'estimate') continue;
        expect(x.target).toBeGreaterThanOrEqual(120);
        expect(x.target).toBeLessThanOrEqual(980);
        expect(x.options.length).toBe(4);
        expect(x.options[1] - x.options[0]).toBe(100);
        const nearest = [...x.options].sort((a, b) => Math.abs(a - x.target) - Math.abs(b - x.target));
        expect(nearest[0]).toBe(x.answer);
        expect(Math.abs(nearest[1] - x.target)).toBeGreaterThan(Math.abs(nearest[0] - x.target));
        expect(x.prompt).toContain('100');
      }
    }
  });
  it('every estimate has a unique nearest option and includes it (all grades)', () => {
    for (const stage of [1, 2, 3] as const) {
      for (const x of gen(stage, 300)) {
        if (x.kind !== 'estimate') continue;
        const d = x.options.map(o => Math.abs(o - x.target)).sort((a, b) => a - b);
        expect(d[0]).toBeLessThan(d[1]);
        expect(x.options).toContain(x.answer);
        expect(Math.abs(x.answer - x.target)).toBe(d[0]);
      }
    }
  });
  it('flash options always contain the answer and stay 1-10', () => {
    for (const stage of [1, 2] as const) {
      for (const x of gen(stage, 300)) {
        if (x.kind !== 'flash') continue;
        expect(x.options).toContain(x.target);
        expect(x.options.length).toBe(3);
        expect(x.options.every(o => o >= 1 && o <= 10)).toBe(true);
      }
    }
  });
  it('ids are unique', () => { expect(new Set(gen(1, 200).map(x => x.id)).size).toBe(200); });
});

describe('check / describe / explain', () => {
  it('equality', () => { expect(count20Toy.check(q(7), 7)).toEqual({ correct: true }); });
  it('hints', () => {
    expect(count20Toy.check(q(7), 5).hint).toBe("That's 5. Try more apples. Count again!");
    expect(count20Toy.check(q(7), 9).hint).toBe("That's 9. Try fewer apples. Count again!");
    expect(count20Toy.check(q(7), 0).hint).toBe("That's 0. Try more apples. Count again!");
  });
  it('describeAnswer', () => {
    expect(count20Toy.describeAnswer(q(7), 5)).toBe('5 apples');
    expect(count20Toy.describeAnswer(q(7), 1)).toBe('1 apple');
  });
  it('explain', () => {
    expect(count20Toy.explain(q(14), 12).why).toBe('You put 12. We needed 14, that is 2 more.');
    expect(count20Toy.explain(q(14), 12).how).toBe('Fill one ten-frame to make 10, then add 4 more.');
    expect(count20Toy.explain(q(5), 8).why).toBe('You put 8. We needed 5, that is 3 fewer.');
    expect(count20Toy.explain(q(5), 8).how).toBe('Put 5 apples, counting 1, 2, 3… up to 5.');
    expect(count20Toy.explain(q(10), 0).how).toBe('Put 10 apples, counting 1, 2, 3… up to 10.');
    expect(count20Toy.explain(q(47), 40).how).toBe('Fill 4 rows of ten, then add 7 more.');
    expect(count20Toy.explain(q(60), 50).how).toBe('Fill 6 rows of ten.');
    expect(count20Toy.explain(q(0), 3).how).toBe('Leave every spot empty. Zero means none!');
  });
});

describe('explore', () => {
  it('two frames of 10 cells, tap adds/removes, big number', () => {
    const el = document.createElement('div');
    const ctx = mkCtx(false);
    const v = count20Toy.explore(el, ctx);
    expect(cells(el).length).toBe(20);
    expect(big(el)).toBe('0');
    cells(el)[3].click();
    expect(filled(el)).toBe(1);
    expect(big(el)).toBe('1');
    cells(el)[15].click();
    expect(big(el)).toBe('2');
    cells(el)[3].click();
    expect(big(el)).toBe('1');
    expect(ctx.ticks).toBe(3);
    expect(ctx.spoken).toEqual([]);
    v.destroy();
  });
  it('autoRead speaks the count after each tap', () => {
    const el = document.createElement('div');
    const ctx = mkCtx(true);
    const v = count20Toy.explore(el, ctx);
    cells(el)[0].click();
    cells(el)[1].click();
    cells(el)[0].click();
    expect(ctx.spoken).toEqual(['1', '2', '1']);
    v.destroy();
  });
  it('speak button speaks current count', () => {
    const el = document.createElement('div');
    const ctx = mkCtx(false);
    const v = count20Toy.explore(el, ctx);
    cells(el)[0].click();
    (el.querySelector('[data-role="speak"]') as HTMLElement).click();
    expect(ctx.spoken).toEqual(['1']);
    v.destroy();
  });
  it('destroy removes dom', () => {
    const el = document.createElement('div');
    count20Toy.explore(el, mkCtx()).destroy();
    expect(el.children.length).toBe(0);
  });
});

describe('challenge', () => {
  it('starts empty, answer = apples, reset clears', () => {
    const el = document.createElement('div');
    const v = count20Toy.renderChallenge(el, q(6), mkCtx());
    expect(v.getAnswer()).toBe(0);
    cells(el)[0].click(); cells(el)[1].click(); cells(el)[12].click();
    expect(v.getAnswer()).toBe(3);
    v.reset();
    expect(v.getAnswer()).toBe(0);
    expect(filled(el)).toBe(0);
    v.destroy();
    expect(el.children.length).toBe(0);
  });
});

describe('demonstrate', () => {
  it('fills apples one by one speaking each count', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const ctx = mkCtx(true);
    const p = count20Toy.demonstrate!(el, q(3), ctx);
    await vi.advanceTimersByTimeAsync(2000);
    const v = await p;
    expect(filled(el)).toBe(3);
    expect(ctx.spoken).toEqual(['1', '2', '3', 'three: 3 apples.']);
    v.destroy();
    el.remove();
    vi.useRealTimers();
  });
  it('stops cleanly if destroyed midway', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const ctx = mkCtx(true);
    const p = count20Toy.demonstrate!(el, q(12), ctx);
    await vi.advanceTimersByTimeAsync(900);
    const spokenSoFar = ctx.spoken.length;
    expect(spokenSoFar).toBeGreaterThan(0);
    expect(spokenSoFar).toBeLessThan(12);
    el.replaceChildren(); // shell clears the stage
    const view = await Promise.race([p, vi.advanceTimersByTimeAsync(10000).then(() => null)]);
    expect(view === null || typeof view.destroy === 'function').toBe(true);
    await vi.advanceTimersByTimeAsync(10000);
    expect(ctx.spoken.length).toBeLessThan(12);
    vi.useRealTimers();
  });
  it.each(['wrapper.remove', 'body.replaceChildren'])('stops speaking and ticking when an ancestor is detached (%s)', async how => {
    vi.useFakeTimers();
    const wrapper = document.createElement('div');
    const el = document.createElement('div');
    wrapper.append(el);
    document.body.append(wrapper);
    const ctx = mkCtx(true);
    const p = count20Toy.demonstrate!(el, q(15), ctx);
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
    const p = count20Toy.demonstrate!(el, q(3), ctx);
    await vi.advanceTimersByTimeAsync(20000);
    const v = await p;
    expect(ctx.ticks).toBeGreaterThan(0);
    expect(ctx.spoken).toEqual([]);
    v.destroy();
    el.remove();
    vi.useRealTimers();
  });
});

describe('number names', () => {
  it('0 to 100 in words', () => {
    expect([0, 7, 13, 20, 21, 47, 90, 100].map(numberWords)).toEqual(['zero', 'seven', 'thirteen', 'twenty', 'twenty-one', 'forty-seven', 'ninety', 'one hundred']);
  });
  it('grade 2 prompts use the same names', () => {
    const makes = count20Toy.generateQuestions(2, 300, mulberry32(4)).filter(x => x.kind === 'make' && x.words);
    expect(makes.length).toBeGreaterThan(10);
    for (const x of makes) expect(x.prompt).toBe(`Show me ${numberWords(x.target)}`);
  });
});

describe('flash and estimate answers', () => {
  const flash = (target: number): Count20Question => ({ id: 'f', kind: 'flash', prompt: 'How many dots did you see?', target, cells: Array.from({ length: target }, (_, i) => i), options: [target - 1 || 2, target, target + 1] });
  const est: Count20Question = { id: 'e', kind: 'estimate', prompt: 'About how many apples are in the jar?', target: 12, answer: 10, options: [5, 10, 15] };
  it('flash needs the exact number', () => {
    expect(count20Toy.check(flash(6), 6).correct).toBe(true);
    expect(count20Toy.check(flash(6), 7).correct).toBe(false);
    expect(count20Toy.check(flash(6), -1).hint).toBe('Pick an answer first, then check!');
  });
  it('estimate needs the nearest option, not the exact number', () => {
    expect(count20Toy.check(est, 10).correct).toBe(true);
    expect(count20Toy.check(est, 15).correct).toBe(false);
    expect(count20Toy.check(est, 15).hint).toBe('You chose 15. Look at the jar again. Are there more or fewer than that?');
  });
});

describe('challenge: flash', () => {
  const fq: Count20Question = { id: 'f', kind: 'flash', prompt: 'How many dots did you see?', target: 3, cells: [0, 1, 2], options: [2, 3, 4] };
  it('shows the dots, hides them after 1.5 s, and reset flashes them again', () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    const v = count20Toy.renderChallenge(el, fq, mkCtx(false, 1));
    expect(el.querySelectorAll('[data-on="true"]').length).toBe(3);
    expect(el.querySelector('[data-role="flash-box"]')!.getAttribute('data-hidden')).toBe('false');
    vi.advanceTimersByTime(1500);
    expect(el.querySelectorAll('[data-on="true"]').length).toBe(0);
    expect(el.querySelector('[data-role="flash-box"]')!.getAttribute('data-hidden')).toBe('true');
    expect(v.getAnswer()).toBe(-1);
    (el.querySelector('[data-id="3"]') as HTMLElement).click();
    expect(v.getAnswer()).toBe(3);
    v.reset();
    expect(v.getAnswer()).toBe(-1);
    expect(el.querySelectorAll('[data-on="true"]').length).toBe(3);
    v.destroy();
    expect(vi.getTimerCount()).toBe(0);
    expect(el.children.length).toBe(0);
    vi.useRealTimers();
  });
  it('demonstrate shows the dots with the right choice marked, nothing hides', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const ctx = mkCtx(true);
    const p = count20Toy.demonstrate!(el, fq, ctx);
    await vi.advanceTimersByTimeAsync(20000);
    const v = await p;
    expect(el.querySelectorAll('[data-on="true"]').length).toBe(3);
    expect(el.querySelector('[data-id="3"]')!.getAttribute('data-highlight')).toBe('correct');
    expect(ctx.spoken).toEqual(['There were 3. Spot the group in one look.']);
    v.destroy();
    el.remove();
    vi.useRealTimers();
  });
});

describe('challenge: estimate', () => {
  const eq = (target: number, answer: number, options: number[]): Count20Question => ({ id: 'e', kind: 'estimate', prompt: 'About how many?', target, answer, options });
  it('grade 1 jar holds the apples; the answer is the chosen option', () => {
    const el = document.createElement('div');
    const v = count20Toy.renderChallenge(el, eq(12, 10, [5, 10, 15]), mkCtx(false, 1));
    expect(el.querySelector<HTMLElement>('[data-role="jar-dots"]')!.dataset.count).toBe('12');
    expect(v.getAnswer()).toBe(-1);
    expect(v.hasAnswer!()).toBe(false);
    (el.querySelector('[data-id="15"]') as HTMLElement).click();
    expect(v.hasAnswer!()).toBe(true);
    expect(v.getAnswer()).toBe(15);
    v.reset();
    expect(v.getAnswer()).toBe(-1);
    v.destroy();
    expect(el.children.length).toBe(0);
  });
  it('grade 3 also shows a small jar of 100 to compare with', () => {
    const el = document.createElement('div');
    const v = count20Toy.renderChallenge(el, eq(430, 400, [200, 400, 600, 800]), mkCtx(false, 3));
    expect([...el.querySelectorAll<HTMLElement>('[data-role="jar-dots"]')].map(d => d.dataset.count)).toEqual(['100', '430']);
    v.destroy();
  });
  it('demonstrate marks the nearest option', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const p = count20Toy.demonstrate!(el, eq(430, 400, [200, 400, 600, 800]), mkCtx(false, 3));
    await vi.advanceTimersByTimeAsync(5000);
    const v = await p;
    expect(el.querySelector('[data-id="400"]')!.getAttribute('data-highlight')).toBe('correct');
    expect(el.querySelector('[data-role="demo-result"]')!.textContent).toBe('Count the bands: 4 of 100. So about 400.');
    v.destroy();
    el.remove();
    vi.useRealTimers();
  });
});

describe('explore shows the number in words', () => {
  it('grades 1 and 2: the word follows the count', () => {
    for (const stage of [1, 2] as const) {
      const el = document.createElement('div');
      const v = count20Toy.explore(el, mkCtx(false, stage));
      const word = () => el.querySelector('[data-role="number-word"]')!.textContent;
      expect(word()).toBe('zero');
      cells(el).slice(0, 14).forEach(c => c.click());
      expect(word()).toBe('fourteen');
      v.destroy();
    }
  });
});

describe('grade 2: hundred board', () => {
  const mq = (target: number): Count20Question => ({ id: 'q', kind: 'make', prompt: `Show me ${target}`, target, words: false });
  it('explore has 100 cells, +10 fills a row and clears it again', () => {
    const el = document.createElement('div');
    const ctx = mkCtx(false, 2);
    const v = count20Toy.explore(el, ctx);
    expect(cells(el).length).toBe(100);
    const rowBtn = (r: number) => el.querySelector<HTMLElement>(`[data-role="fill-row"][data-row="${r}"]`)!;
    rowBtn(2).click();
    expect(big(el)).toBe('10');
    cells(el)[0].click();
    expect(big(el)).toBe('11');
    rowBtn(2).click(); // row already full: clears it
    expect(big(el)).toBe('1');
    rowBtn(0).click(); // row 0 has one apple: fills it
    expect(big(el)).toBe('10');
    v.destroy();
  });
  it('challenge uses 100 cells above 20 and counts in tens', () => {
    const el = document.createElement('div');
    const v = count20Toy.renderChallenge(el, mq(34), mkCtx(false, 2));
    expect(cells(el).length).toBe(100);
    for (const r of [0, 1, 2]) (el.querySelector(`[data-role="fill-row"][data-row="${r}"]`) as HTMLElement).click();
    for (let i = 30; i < 34; i++) cells(el)[i].click();
    expect(v.getAnswer()).toBe(34);
    v.reset();
    expect(v.getAnswer()).toBe(0);
    v.destroy();
  });
  it('demonstrate counts in tens, then ones', async () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    document.body.append(el);
    const ctx = mkCtx(true, 2);
    const p = count20Toy.demonstrate!(el, mq(23), ctx);
    await vi.advanceTimersByTimeAsync(10000);
    const v = await p;
    expect(ctx.spoken).toEqual(['Count in tens: one full row is 10.', '10', '20', 'Now 3 more, one at a time.', '21', '22', '23', 'twenty-three: 23 apples.']);
    expect(filled(el)).toBe(23);
    v.destroy();
    el.remove();
    vi.useRealTimers();
  });
});

describe('grade 3: jar slider', () => {
  it('explore fills the jar and says the number; small jar of 100 stays', () => {
    const el = document.createElement('div');
    const ctx = mkCtx(false, 3);
    const v = count20Toy.explore(el, ctx);
    const slider = el.querySelector('[data-role="slider"]') as HTMLInputElement;
    slider.value = '340';
    slider.dispatchEvent(new Event('input'));
    expect(big(el)).toBe('340');
    expect([...el.querySelectorAll<HTMLElement>('[data-role="jar-dots"]')].map(d => d.dataset.count)).toEqual(['100', '340']);
    (el.querySelector('[data-role="speak"]') as HTMLElement).click();
    expect(ctx.spoken).toEqual(['340']);
    v.destroy();
    expect(el.children.length).toBe(0);
  });
});

describe('grade 2: jar of bands of 10', () => {
  it('challenge shows one band of 10 and a big jar of bands, no red dots', () => {
    const el = document.createElement('div');
    const v = count20Toy.renderChallenge(el, { id: 'e', kind: 'estimate', prompt: 'About how many?', target: 47, answer: 50, unit: 10, options: [40, 50, 60] }, mkCtx(false, 2));
    expect([...el.querySelectorAll<HTMLElement>('[data-role="jar-dots"]')].map(d => d.dataset.count)).toEqual(['10', '47']);
    expect(el.textContent).not.toContain('●');
    v.destroy();
  });
  it('generated grade 2 estimates carry unit 10 and say to count the bands', () => {
    for (const x of count20Toy.generateQuestions(2, 100, mulberry32(5))) {
      if (x.kind === 'estimate') { expect(x.unit).toBe(10); expect(x.prompt).toContain('band'); }
    }
  });
  it('explore adds a jar slider that says how many bands of 10 fit', () => {
    const el = document.createElement('div');
    const v = count20Toy.explore(el, mkCtx(false, 2));
    const slider = el.querySelector('[data-role="slider"]') as HTMLInputElement;
    slider.value = '43';
    slider.dispatchEvent(new Event('input'));
    expect(el.querySelector('[data-role="jars"]')!.textContent).toContain('About 4 bands of 10. So about 40.');
    expect([...el.querySelectorAll<HTMLElement>('[data-role="jar-dots"]')].map(d => d.dataset.count)).toEqual(['10', '43']);
    v.destroy();
    expect(el.children.length).toBe(0);
  });
  it('slider speaks the same estimate as the screen and the Challenge answer, not the raw number', () => {
    const el = document.createElement('div');
    const ctx = mkCtx(true, 2);
    const v = count20Toy.explore(el, ctx);
    const slider = el.querySelector('[data-role="slider"]') as HTMLInputElement;
    slider.value = '43';
    slider.dispatchEvent(new Event('input'));
    slider.dispatchEvent(new Event('change'));
    expect(ctx.spoken).toContain('4 bands. About 40.');
    expect(ctx.spoken).not.toContain('43');
    v.destroy();
  });
});

describe('grade 1: quick look and guess the jar in Explore', () => {
  it('quick look flashes dots in ten-frame order, hides them, then tells how many', () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    const v = count20Toy.explore(el, mkCtx(false, 1));
    const btn = el.querySelector('[data-role="quick-look"]') as HTMLElement;
    btn.click();
    const box = el.querySelector('[data-role="look-box"]') as HTMLElement;
    const on = () => [...box.querySelectorAll<HTMLElement>('[data-on="true"]')].length;
    expect(on()).toBeGreaterThan(0);
    expect(el.querySelector('[data-role="look-answer"]')!.textContent).toBe('');
    vi.advanceTimersByTime(1600);
    expect(box.dataset.hidden).toBe('true');
    expect(el.querySelector('[data-role="look-answer"]')!.textContent).toMatch(/^There were \d+\./);
    v.destroy();
    vi.useRealTimers();
  });
  it('guess the jar: slider fills the apple jar and says about 5, 10, 15 or 20', () => {
    const el = document.createElement('div');
    const v = count20Toy.explore(el, mkCtx(false, 1));
    const slider = el.querySelector('[data-role="slider"]') as HTMLInputElement;
    slider.value = '13';
    slider.dispatchEvent(new Event('input'));
    expect(el.querySelector('[data-role="jars"]')!.textContent).toContain('About 15 apples');
    expect(el.querySelector('[data-role="jar-dots"]')!.getAttribute('data-count')).toBe('13');
    expect(el.textContent).not.toContain('●');
    v.destroy();
    expect(el.children.length).toBe(0);
  });
  it('grade 3 does not get Quick look; grade 2 gets scattered dots like its Challenge', () => {
    const el3 = document.createElement('div');
    const v3 = count20Toy.explore(el3, mkCtx(false, 3));
    expect(el3.querySelector('[data-role="quick-look"]')).toBeNull();
    v3.destroy();
    const el2 = document.createElement('div');
    const v2 = count20Toy.explore(el2, mkCtx(false, 2));
    (el2.querySelector('[data-role="quick-look"]') as HTMLButtonElement).click();
    expect(el2.querySelectorAll('[data-role="dots"] > div').length).toBe(20);
    v2.destroy();
    expect(el2.children.length).toBe(0);
  });
});

describe('grade 3: build a number', () => {
  const bq: Count20Question = { id: 'b', kind: 'build', prompt: 'Show me 342', target: 342 };
  const tap = (el: HTMLElement, role: 'plus' | 'minus', place: string, times = 1) => {
    for (let i = 0; i < times; i++) (el.querySelector(`[data-role="${role}"][data-place="${place}"]`) as HTMLElement).click();
  };
  it('challenge: hundreds, tens and ones make the answer; reset clears', () => {
    const el = document.createElement('div');
    const v = count20Toy.renderChallenge(el, bq, mkCtx(false, 3));
    expect(v.getAnswer()).toBe(0);
    tap(el, 'plus', 'hundreds', 3); tap(el, 'plus', 'tens', 4); tap(el, 'plus', 'ones', 2);
    expect(v.getAnswer()).toBe(342);
    expect(big(el)).toBe('342');
    tap(el, 'minus', 'tens');
    expect(v.getAnswer()).toBe(332);
    tap(el, 'minus', 'ones', 5); // never below zero
    expect(v.getAnswer()).toBe(330);
    v.reset();
    expect(v.getAnswer()).toBe(0);
    v.destroy();
    expect(el.children.length).toBe(0);
  });
  it('a column stops at 9', () => {
    const el = document.createElement('div');
    const v = count20Toy.renderChallenge(el, bq, mkCtx(false, 3));
    tap(el, 'plus', 'ones', 12);
    expect(v.getAnswer()).toBe(9);
    v.destroy();
  });
  it('check, describe and explain', () => {
    expect(count20Toy.check(bq, 342)).toEqual({ correct: true });
    expect(count20Toy.check(bq, 332).hint).toContain('Try more');
    expect(count20Toy.check(bq, 352).hint).toContain('Try less');
    expect(count20Toy.describeAnswer(bq, 332)).toBe('You chose 332');
    expect(count20Toy.explain(bq, 332).how).toBe('342 is 3 hundreds, 4 tens and 2 ones. Set each column to its digit.');
  });
  it('demonstrate shows the target digits, locked', async () => {
    const el = document.createElement('div');
    const v = await count20Toy.demonstrate!(el, bq, mkCtx(false, 3));
    expect(big(el)).toBe('342');
    expect([...el.querySelectorAll('[data-role="digit"]')].map(d => d.textContent)).toEqual(['3', '4', '2']);
    expect(el.querySelector<HTMLButtonElement>('[data-role="plus"]')!.disabled).toBe(true);
    v.destroy();
  });
  it('explore has a Build a number card that shows the sum', () => {
    const el = document.createElement('div');
    const v = count20Toy.explore(el, mkCtx(false, 3));
    tap(el, 'plus', 'hundreds', 2); tap(el, 'plus', 'tens', 1); tap(el, 'plus', 'ones');
    expect(el.querySelector('[data-role="sum"]')!.textContent).toBe('2 hundreds + 1 ten + 1 one = 211');
    v.destroy();
    expect(el.children.length).toBe(0);
  });
});
