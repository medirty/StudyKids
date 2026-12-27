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
const tap = (e: Element) => e.dispatchEvent(new MouseEvent('click', { bubbles: true }));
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
    const tiles = [...el.querySelectorAll('[data-role="tile"]')];
    const used = new Set<number>();
    for (const w of q.target.replace(/\?$/, '').split(' ')) {
      const i = q.words.findIndex((x, k) => x === w && !used.has(k));
      used.add(i);
      tap(tiles[i]);
    }
    expect(v.hasAnswer!()).toBe(true);
    expect(questionQuestToy.check(q, v.getAnswer()).correct).toBe(true);
    v.destroy();
  });
  it('grade 1: tapping two friends gives their lines', () => {
    const [q] = gen(1, 1) as Tick[];
    const el = document.createElement('div');
    const v = questionQuestToy.renderChallenge(el, q, mkCtx(1));
    const cards = [...el.querySelectorAll('[data-role="choice"]')];
    for (const t of q.targets) tap(cards[q.options.indexOf(t)]);
    expect(questionQuestToy.check(q, v.getAnswer()).correct).toBe(true);
    v.destroy();
  });
});

describe('Explore', () => {
  const all = (el: HTMLElement, role: string) => [...el.querySelectorAll(`[data-role="${role}"]`)];
  const verdict = (el: HTMLElement) => el.querySelector('[data-role="verdict"]')!.textContent!;
  const open = (stage: Stage) => {
    const el = document.createElement('div');
    return { el, v: questionQuestToy.explore(el, mkCtx(stage)) };
  };
  it('grade 1: a wrong guess is nudged softly, the right one is named', () => {
    const { el, v } = open(1);
    const [ask, tell] = all(el, 'guess');
    tap(tell); // the first line asks
    expect(verdict(el)).toBe('Try again.');
    expect(ask.getAttribute('aria-pressed')).toBe('false');
    v.destroy();
    const again = open(1);
    tap(all(again.el, 'guess')[0]);
    expect(verdict(again.el)).toBe('Ask!');
    again.v.destroy();
  });
  it('grade 2: pick a picture first, then only its own balloons count', () => {
    const { el, v } = open(2);
    const topics = all(el, 'topic'), lines = all(el, 'line');
    expect(topics).toHaveLength(3);
    expect(lines).toHaveLength(6);
    tap(lines[0]);
    expect(verdict(el)).toBe('Pick a picture.');
    tap(topics[0]); // snow
    tap(lines[1]); // ducks
    expect(verdict(el)).toBe('Not this one.');
    tap(lines[0]);
    expect(verdict(el)).toBe('Yes!');
    v.destroy();
  });
  it('grade 3: pick a word, then guess short or long', () => {
    const { el, v } = open(3);
    const starters = all(el, 'starter'), [one] = all(el, 'guess');
    expect(starters).toHaveLength(6);
    tap(starters[0]); // What: a long answer
    tap(one);
    expect(verdict(el)).toBe('Try again.');
    v.destroy();
    const again = open(3);
    tap(all(again.el, 'starter')[0]);
    tap(all(again.el, 'guess')[1]);
    expect(verdict(again.el)).toBe('Long answer!');
    again.v.destroy();
  });
});
