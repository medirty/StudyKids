import { describe, it, expect } from 'vitest';
import { moodBoardToy, type MoodBoardAnswer, type MoodBoardQuestion } from '../../../src/toys/art/moodBoard';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { Stage, ToyContext } from '../../../src/core/types';

const mkCtx = (stage: Stage): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
});
const gen = (stage: Stage, n = 300, seed = 5) => moodBoardToy.generateQuestions(stage, n, mulberry32(seed));
const right = (q: MoodBoardQuestion): MoodBoardAnswer => {
  if (q.kind === 'feel' || q.kind === 'subject') return Object.fromEntries(q.cards.map(c => [c.id, c.bin]));
  return q.kind === 'plan' || q.kind === 'ways' ? q.order : q.right;
};
const wrong = (q: MoodBoardQuestion): MoodBoardAnswer => {
  if (q.kind === 'feel' || q.kind === 'subject') return Object.fromEntries(q.cards.map(c => [c.id, q.bins[0].id]));
  if (q.kind === 'plan') return [...q.order].reverse();
  if (q.kind === 'ways') return q.tiles.slice().sort((a, b) => Number(q.order.includes(a)) - Number(q.order.includes(b))).slice(0, 3);
  return q.options.filter(o => !q.right.includes(o));
};

describe('Mood Board', () => {
  it('is an art toy for grades 1-3', () => {
    expect(moodBoardToy.meta.stages).toEqual([1, 2, 3]);
    for (const g of [1, 2, 3] as Stage[]) expect(toysFor('art', g).map(t => t.meta.id)).toContain('moodBoard');
    expect(gen(4, 5)).toEqual([]);
  });
  it('each grade has its own kinds, no repeats in a round', () => {
    expect(new Set(gen(1).map(q => q.kind))).toEqual(new Set(['feel', 'subject']));
    expect(new Set(gen(2).map(q => q.kind))).toEqual(new Set(['plan', 'ways']));
    expect(new Set(gen(3).map(q => q.kind))).toEqual(new Set(['combine', 'improve']));
    for (const g of [1, 2, 3] as Stage[]) expect(new Set(gen(g, 5).map(q => `${q.kind}|${q.topic}`)).size).toBe(5);
  });
  it.each([1, 2, 3] as Stage[])('grade %i: checks gently and marks nothing in the DOM', stage => {
    for (const q of gen(stage, 60)) {
      expect(moodBoardToy.check(q, right(q)).correct).toBe(true);
      const r = moodBoardToy.check(q, wrong(q));
      expect(r.correct).toBe(false);
      expect(r.hint).toBeTruthy();
      expect(r.hint).not.toMatch(/wrong/i);
      const el = document.createElement('div');
      const v = moodBoardToy.renderChallenge(el, q, mkCtx(stage));
      expect(el.innerHTML).not.toMatch(/is-correct|data-target|data-answer|data-bin/);
      v.destroy();
    }
  });
  it('grade 1 Explore: two subjects and both feelings finish', () => {
    const el = document.createElement('div');
    const v = moodBoardToy.explore(el, mkCtx(1));
    const subjects = [...el.querySelectorAll('[data-role="line"]')];
    const feelings = [...el.querySelectorAll('[data-role="tick"]')];
    for (const e of [subjects[0], feelings[0], subjects[1], feelings[1]]) e.dispatchEvent(new MouseEvent('click'));
    expect(el.textContent).toMatch(/chose subjects and feelings/);
    v.destroy();
  });
  it('grade 1: describeAnswer says colour names, not emojis', () => {
    const q = gen(1).find(x => x.kind === 'feel')!;
    expect(moodBoardToy.describeAnswer(q, right(q))).not.toMatch(/[🔴🟠🟡🔵🟢🟣]/u);
  });
  it('grade 2 Explore: the four steps in order finish the plan', async () => {
    const el = document.createElement('div');
    const v = moodBoardToy.explore(el, mkCtx(2));
    for (let i = 0; i < 4; i++) {
      el.querySelectorAll('[data-role="next"]')[i].dispatchEvent(new MouseEvent('click'));
      await new Promise(r => setTimeout(r, 50));
    }
    expect(el.textContent).toMatch(/plan is done/);
    v.destroy();
  });
  it('grade 3 Explore: one design and three fixes finish', async () => {
    const el = document.createElement('div');
    const v = moodBoardToy.explore(el, mkCtx(3));
    const click = (e: Element) => e.dispatchEvent(new MouseEvent('click'));
    click(el.querySelector('[data-role="line"]')!);
    click(el.querySelector('[data-role="tick"]')!);
    await new Promise(r => setTimeout(r, 50));
    el.querySelectorAll('[data-role="fix"]').forEach(click);
    expect(el.textContent).toMatch(/sketch got better/);
    v.destroy();
  });
});
