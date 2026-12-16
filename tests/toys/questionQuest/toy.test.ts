import { describe, it, expect } from 'vitest';
import { questionQuestToy, type QuestQuestion } from '../../../src/toys/gp/questionQuest';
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

type Tick = Extract<QuestQuestion, { targets: unknown }>;
type Fits = Extract<QuestQuestion, { kind: 'fits' }>;
type Open = Extract<QuestQuestion, { words: unknown }>;

describe('generateQuestions', () => {
  it('grade 1: four lines, two questions to tick, soft tip, note', () => {
    for (const x of gen(1) as Tick[]) {
      expect(x.options, x.prompt).toHaveLength(4);
      expect(new Set(x.options).size).toBe(4);
      expect(x.targets).toHaveLength(2);
      for (const o of x.options) expect(o.endsWith('?')).toBe(x.targets.includes(o));
      expect(x.tip).not.toMatch(/wrong/i);
      expect(x.note.length).toBeGreaterThan(5);
    }
  });
  it('grade 2: three question cards, one fits the topic', () => {
    for (const x of gen(2) as Fits[]) {
      expect(x.options).toHaveLength(3);
      expect(new Set(x.options).size).toBe(3);
      expect(x.options).toContain(x.target);
      for (const o of x.options) expect(o.endsWith('?')).toBe(true);
      expect(x.tip).not.toMatch(/wrong/i);
    }
  });
  it('grade 3: words are a shuffle of one open question', () => {
    for (const x of gen(3) as Open[]) {
      expect(startsOpen(x.target)).toBe(true);
      expect([...x.words].sort()).toEqual(x.target.replace(/\?$/, '').split(' ').sort());
      expect(x.words.join(' ')).not.toBe(x.target.replace(/\?$/, ''));
    }
  });
  it('does not repeat inside a round of 10', () => {
    for (const g of [1, 2, 3] as Stage[]) {
      const qs = gen(g, 10);
      expect(new Set(qs.map(q => q.note)).size).toBe(10);
    }
  });
});

describe('check', () => {
  it('tick: accepts exactly the two questions, soft hint otherwise', () => {
    const [q] = gen(1, 1) as Tick[];
    expect(questionQuestToy.check(q, [...q.targets]).correct).toBe(true);
    const bad = questionQuestToy.check(q, [q.targets[0], q.options.find(o => !q.targets.includes(o))!]);
    expect(bad.correct).toBe(false);
    expect(bad.hint).toBeTruthy();
    expect(questionQuestToy.check(q, null).correct).toBe(false);
    expect(questionQuestToy.check(q, []).correct).toBe(false);
  });
  it('card: accepts the fitting question only', () => {
    const [q] = gen(2, 1) as Fits[];
    expect(questionQuestToy.check(q, q.target).correct).toBe(true);
    expect(questionQuestToy.check(q, q.options.find(o => o !== q.target)!).correct).toBe(false);
    expect(questionQuestToy.check(q, null).correct).toBe(false);
  });
  it('tiles: accepts the right order only', () => {
    const [q] = gen(3, 1) as Open[];
    expect(questionQuestToy.check(q, q.target.replace(/\?$/, '').split(' ')).correct).toBe(true);
    expect(questionQuestToy.check(q, q.words).correct).toBe(false);
    expect(questionQuestToy.check(q, []).correct).toBe(false);
  });
});

describe('Challenge does not leak the answer', () => {
  it.each([1, 2, 3] as Stage[])('grade %i: nothing in the DOM marks the answer, nothing chosen yet', stage => {
    const [q] = gen(stage, 1);
    const el = document.createElement('div');
    const v = questionQuestToy.renderChallenge(el, q, mkCtx(stage));
    expect(el.innerHTML).not.toMatch(/is-correct|data-target|data-answer|data-highlight/);
    expect(v.hasAnswer!()).toBe(false);
    v.destroy();
  });
  it('grade 3: tiles fill in tap order and give the answer', () => {
    const [q] = gen(3, 1) as Open[];
    const el = document.createElement('div');
    const v = questionQuestToy.renderChallenge(el, q, mkCtx(3));
    const real = q.target.replace(/\?$/, '').split(' ');
    for (const w of real) [...el.querySelectorAll<HTMLElement>('[data-role="tile"]')].find(t => t.textContent === w && t.closest('[data-role="slot"]') === null)!.click();
    expect(v.hasAnswer!()).toBe(true);
    expect(questionQuestToy.check(q, v.getAnswer()).correct).toBe(true);
    v.destroy();
  });
});

describe('Explore', () => {
  it('grade 1: six lines; a tap adds the right mark and a verdict', () => {
    const el = document.createElement('div');
    const v = questionQuestToy.explore(el, mkCtx(1));
    const lines = [...el.querySelectorAll<HTMLElement>('[data-role="line"]')];
    expect(lines).toHaveLength(6);
    const text = lines[1].textContent!;
    lines[1].click();
    expect(lines[1].textContent).toBe(text + '?');
    expect(el.querySelector('[data-role="verdict"]')!.textContent).toContain('question');
    v.destroy();
  });
  it('grade 2: tapping a topic lights up only its two questions', () => {
    const el = document.createElement('div');
    const v = questionQuestToy.explore(el, mkCtx(2));
    const topics = [...el.querySelectorAll<HTMLElement>('[data-role="topic"]')];
    expect(topics).toHaveLength(3);
    topics[0].click();
    const lines = [...el.querySelectorAll<HTMLElement>('[data-role="line"]')];
    expect(lines).toHaveLength(6);
    expect(lines.filter(l => l.classList.contains('border-mint'))).toHaveLength(2);
    v.destroy();
  });
  it('grade 3: six starters, each shows an example and open or yes/no', () => {
    const el = document.createElement('div');
    const v = questionQuestToy.explore(el, mkCtx(3));
    const starters = [...el.querySelectorAll<HTMLElement>('[data-role="starter"]')];
    expect(starters).toHaveLength(6);
    starters[0].click();
    expect(el.querySelector('[data-role="verdict"]')!.textContent).toContain('Open');
    starters[3].click();
    expect(el.querySelector('[data-role="verdict"]')!.textContent).toContain('Yes or no');
    v.destroy();
  });
});
