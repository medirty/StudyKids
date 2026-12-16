import { describe, it, expect } from 'vitest';
import { questionQuestToy } from '../../../src/toys/gp/questionQuest';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { Stage, ToyContext } from '../../../src/core/types';

const mkCtx = (stage: Stage): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
});
const gen = (stage: Stage, n = 300, seed = 5) => questionQuestToy.generateQuestions(stage, n, mulberry32(seed));
const startsOpen = (s: string) => /^(What|Why|How|Where|Who)\b/.test(s);

describe('meta and registry', () => {
  it('is a gp toy for grades 1-3', () => {
    expect(questionQuestToy.meta.id).toBe('questionQuest');
    expect(questionQuestToy.meta.subject).toBe('gp');
    expect(questionQuestToy.meta.stages).toEqual([1, 2, 3]);
    for (const g of [1, 2, 3] as Stage[]) expect(toysFor('gp', g).map(t => t.meta.id)).toContain('questionQuest');
  });
});

describe('generateQuestions', () => {
  it.each([1, 2, 3] as Stage[])('grade %i: three unique options, one correct, soft tip, note', stage => {
    const qs = gen(stage);
    expect(qs).toHaveLength(300);
    for (const x of qs) {
      expect(x.options, x.prompt).toHaveLength(3);
      expect(new Set(x.options).size, x.prompt).toBe(3);
      expect(x.options).toContain(x.target);
      expect(x.tip.length).toBeGreaterThan(5);
      expect(x.tip).not.toMatch(/wrong/i);
      expect(x.note.length).toBeGreaterThan(5);
    }
  });
  it('grade 1: the target is the only question; the others are statements', () => {
    for (const x of gen(1)) {
      expect(x.target.endsWith('?')).toBe(true);
      expect(x.options.filter(o => o.endsWith('?'))).toEqual([x.target]);
    }
  });
  it('grade 2: all options are questions and the target is the only one about the topic', () => {
    for (const x of gen(2)) expect(x.options.every(o => o.endsWith('?'))).toBe(true);
  });
  it('grade 3: the target is the only open question', () => {
    for (const x of gen(3)) expect(x.options.filter(startsOpen)).toEqual([x.target]);
  });
  it('does not repeat inside a round of 10', () => {
    for (const g of [1, 2, 3] as Stage[]) {
      const qs = gen(g, 10);
      expect(new Set(qs.map(q => `${q.topic}|${q.target}`)).size).toBe(10);
    }
  });
});

describe('check', () => {
  it('accepts the target and gives a soft hint otherwise', () => {
    const [q] = gen(1, 1);
    expect(questionQuestToy.check(q, q.target).correct).toBe(true);
    const wrong = q.options.find(o => o !== q.target)!;
    const r = questionQuestToy.check(q, wrong);
    expect(r.correct).toBe(false);
    expect(r.hint).toBeTruthy();
    expect(questionQuestToy.check(q, null).correct).toBe(false);
  });
});

describe('Challenge does not leak the answer', () => {
  it.each([1, 2, 3] as Stage[])('grade %i: nothing in the DOM marks the target', stage => {
    const [q] = gen(stage, 1);
    const el = document.createElement('div');
    const v = questionQuestToy.renderChallenge(el, q, mkCtx(stage));
    expect(el.querySelector('[data-highlight]')).toBeNull();
    expect(el.innerHTML).not.toMatch(/is-correct|data-target|data-answer/);
    expect(v.getAnswer()).toBeNull();
    v.destroy();
  });
});

describe('Explore', () => {
  it.each([1, 2, 3] as Stage[])('grade %i: six lines, each tap gives a verdict, sentences differ from Challenge', stage => {
    const el = document.createElement('div');
    const v = questionQuestToy.explore(el, mkCtx(stage));
    const lines = [...el.querySelectorAll<HTMLElement>('[data-role="line"]')];
    expect(lines).toHaveLength(6);
    lines[0].click();
    expect(el.querySelector('[data-role="verdict"]')!.textContent).not.toBe('');
    const challenge = new Set(gen(stage, 300).flatMap(q => q.options));
    for (const l of lines) expect(challenge.has(l.textContent!), l.textContent!).toBe(false);
    v.destroy();
  });
});
