import { describe, it, expect } from 'vitest';
import { placeValuePack, isQuiz, type PlaceValueQuestion, type QuizQuestion } from '../../src/packs/math/placeValue';
import { mulberry32 } from '../../src/core/rng';
import type { Stage } from '../../src/core/types';

const STAGES: Stage[] = [1, 2, 3, 4, 5, 6];
const num = (s: string) => Number(s.replace(/ /g, ''));
const quizzes = (stage: Stage, n = 400): QuizQuestion[] =>
  placeValuePack.generateQuestions(stage, n, mulberry32(stage * 101)).filter(isQuiz);

describe('Place Value quiz generation (grades 1-6)', () => {
  it.each(STAGES)('stage %i: 100 questions are sound', stage => {
    const qs = placeValuePack.generateQuestions(stage, 100, mulberry32(77 + stage));
    expect(new Set(qs.map(q => q.id)).size).toBe(100);
    expect(qs.some(q => !isQuiz(q))).toBe(true);
    for (const q of qs) {
      expect(q.prompt.length).toBeGreaterThan(5);
      if (!isQuiz(q)) continue;
      expect(q.options).toContain(q.target);
      expect(new Set(q.options).size).toBe(q.options.length);
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      expect(q.options.length).toBeLessThanOrEqual(4);
      expect(q.tip.length).toBeGreaterThan(5);
      expect(q.note.length).toBeGreaterThan(5);
      expect(q.tip).not.toMatch(new RegExp(`(^|\\s)${q.target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([\\s.?!,]|$)`)); // the nudge must not give the answer away
      expect(placeValuePack.check(q, q.target)).toEqual({ correct: true });
      expect(placeValuePack.check(q, q.options.find(o => o !== q.target)!).correct).toBe(false);
    }
  });

  it.each(STAGES)('stage %i: same seed gives the same questions, no repeats in a round of 30', stage => {
    const a = placeValuePack.generateQuestions(stage, 30, mulberry32(4));
    const b = placeValuePack.generateQuestions(stage, 30, mulberry32(4));
    expect(a).toEqual(b);
    expect(new Set(a.map(q => q.prompt)).size).toBe(30);
  });

  it('multiply and divide answers are right', () => {
    let seen = 0;
    for (const st of [3, 4, 5, 6] as Stage[]) for (const q of quizzes(st)) {
      const m = q.prompt.match(/^What is ([\d .]+) ([×÷]) (\d+)\?$/);
      if (!m) continue;
      seen++;
      const [a, f] = [num(m[1]), Number(m[3])];
      const want = m[2] === '×' ? a * f : a / f;
      expect(num(q.target), q.prompt).toBeCloseTo(want, 6);
    }
    expect(seen).toBeGreaterThan(50);
  });

  it('rounding answers are right and halfway rounds up', () => {
    const UNIT: Record<string, number> = { ten: 10, hundred: 100, thousand: 1000, 'ten thousand': 10000, 'hundred thousand': 100000, 'whole number': 1, tenth: 0.1 };
    let seen = 0;
    for (const st of STAGES) for (const q of quizzes(st)) {
      const m = q.prompt.match(/^Round ([\d .]+) to the nearest ([a-z ]+)\.$/);
      if (!m) continue;
      seen++;
      const u = UNIT[m[2]];
      expect(num(q.target), q.prompt).toBeCloseTo(Math.floor(num(m[1]) / u + 0.5 + 1e-9) * u, 6);
    }
    expect(seen).toBeGreaterThan(50);
  });

  it('compare, order and digit value answers are right', () => {
    let cmp = 0, ord = 0, dig = 0;
    for (const st of STAGES) for (const q of quizzes(st)) {
      let m = q.prompt.match(/^Which sign makes this true\? (-?[\d .]+) \? (-?[\d .]+)$/);
      if (m) { cmp++; const [a, b] = [num(m[1]), num(m[2])]; expect(q.target, q.prompt).toBe(a < b ? '<' : a > b ? '>' : '='); continue; }
      m = q.prompt.match(/^Which is the (smallest|biggest): (.+)\?$/);
      if (m) { ord++; const xs = m[2].split(', ').map(num); expect(num(q.target), q.prompt).toBe(m[1] === 'smallest' ? Math.min(...xs) : Math.max(...xs)); continue; }
      m = q.prompt.match(/^In ([\d .]+), what is the value of the (\d)\?$/);
      if (m) {
        dig++;
        const digits = m[1].replace(/ /g, '');
        const dot = digits.indexOf('.');
        const at = digits.indexOf(m[2]);
        const power = dot < 0 ? digits.length - 1 - at : (at < dot ? dot - 1 - at : dot - at);
        expect(num(q.target), q.prompt).toBeCloseTo(Number(m[2]) * 10 ** power, 6);
      }
    }
    expect(cmp).toBeGreaterThan(50);
    expect(ord).toBeGreaterThan(20);
    expect(dig).toBeGreaterThan(50);
  });

  it('number names, negatives and ordinals match', () => {
    const ordWords = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
    let ordSeen = 0;
    for (const st of [1, 2] as Stage[]) for (const q of quizzes(st)) {
      const m = q.prompt.match(/^Which one is "([a-z]+)" written in numbers\?$/);
      if (m && ordWords.includes(m[1])) { ordSeen++; expect(q.target).toMatch(new RegExp(`^${ordWords.indexOf(m[1]) + 1}(st|nd|rd|th)$`)); }
    }
    expect(ordSeen).toBeGreaterThan(5);
    const neg = quizzes(4).filter(q => /below zero|minus/.test(q.prompt));
    expect(neg.length).toBeGreaterThan(5);
    for (const q of neg) expect(q.target).toMatch(/^-\d+$/);
    const names = quizzes(4).filter(q => q.prompt.startsWith('Which number is "') && !q.prompt.includes('minus'));
    expect(names.length).toBeGreaterThan(5);
    for (const q of names) expect(q.prompt).toContain('thousand');
  });

  it('grade limits: grade 1 stays within 20, grade 2 within 99', () => {
    for (const q of quizzes(1)) for (const o of q.options) if (/^\d+$/.test(o)) expect(num(o), q.prompt).toBeLessThanOrEqual(20);
    for (const q of quizzes(2)) {
      if (/^Round/.test(q.prompt)) expect(num(q.target), q.prompt).toBeLessThanOrEqual(100); // 95 rounds up to 100
      else if (/^Which sign|^In /.test(q.prompt)) for (const o of q.options) if (/^\d+$/.test(o)) expect(num(o), q.prompt).toBeLessThanOrEqual(100);
    }
  });

  it('build questions per stage use the right columns and range', () => {
    const want: Record<Stage, [number, number, number]> = { 1: [11, 20, 0], 2: [10, 99, 0], 3: [100, 999, 0], 4: [1000, 9999, 0], 5: [1.01, 9.99, 2], 6: [1.001, 9.999, 3] };
    for (const st of STAGES) {
      const bs = placeValuePack.generateQuestions(st, 200, mulberry32(8)).filter(q => !isQuiz(q)) as Extract<PlaceValueQuestion, { target: number }>[];
      expect(bs.length).toBe(50);
      for (const b of bs) {
        expect(b.target).toBeGreaterThanOrEqual(want[st][0]);
        expect(b.target).toBeLessThanOrEqual(want[st][1]);
        expect(b.dp ?? 0).toBe(want[st][2]);
      }
    }
  });
});
