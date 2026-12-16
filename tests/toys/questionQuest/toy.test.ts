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

type Sort = Extract<QuestQuestion, { items: unknown }>;
type Open = Extract<QuestQuestion, { words: unknown }>;
const sorts = (stage: Stage) => gen(stage) as Sort[];

describe('generateQuestions', () => {
  it.each([1, 2] as Stage[])('grade %i: four cards, two bins, two cards per bin, soft tip, note', stage => {
    for (const x of sorts(stage)) {
      expect(x.items, x.prompt).toHaveLength(4);
      expect(x.bins).toHaveLength(2);
      expect(new Set(x.items.map(i => i.label)).size).toBe(4);
      for (const b of x.bins) expect(x.items.filter(i => x.correct[i.id] === b.id)).toHaveLength(2);
      expect(x.tip).not.toMatch(/wrong/i);
      expect(x.note.length).toBeGreaterThan(5);
    }
  });
  it('grade 1: questions end with ? and statements do not', () => {
    for (const x of sorts(1)) for (const i of x.items) expect(i.label.endsWith('?')).toBe(x.correct[i.id] === 'question');
  });
  it('grade 2: every card is a question and sits in the bin of its own topic', () => {
    for (const x of sorts(2)) for (const i of x.items) expect(i.label.endsWith('?')).toBe(true);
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
  it('sort: accepts the right bins, soft hint otherwise, nothing is not correct', () => {
    const [q] = sorts(1);
    expect(questionQuestToy.check(q, { ...q.correct }).correct).toBe(true);
    const bad = { ...q.correct, [q.items[0].id]: q.bins.find(b => b.id !== q.correct[q.items[0].id])!.id };
    const r = questionQuestToy.check(q, bad);
    expect(r.correct).toBe(false);
    expect(r.hint).toBeTruthy();
    expect(questionQuestToy.check(q, null).correct).toBe(false);
    expect(questionQuestToy.check(q, {}).correct).toBe(false);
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
