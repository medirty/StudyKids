import { describe, it, expect } from 'vitest';
import { composeToy } from '../../src/core/contentPack';
import { createRound } from '../../src/core/round';
import { mulberry32 } from '../../src/core/rng';
import { isPlayable, loadContentPack, resolveToy } from '../../src/content/packs';
import { TOYS } from '../../src/content/registry';
import { count20Toy } from '../../src/toys/math/count20';
import type { ContentPack, Question, ToyEngine } from '../../src/core/types';

type Q = Question & { target: number };

const engine: ToyEngine<Q, number> = {
  meta: { id: 'pilot', subject: 'math', stages: [1, 4], title: 'Pilot', icon: '🧪', objective: { 1: 'Count', 4: 'Multiply' } },
  explore: () => ({ destroy() {} }),
  renderChallenge: () => ({ getAnswer: () => 0, reset() {}, destroy() {} }),
  describeAnswer: (_q, a) => String(a),
};
const pack: ContentPack<Q, number> = {
  generateQuestions: (_s, count) => Array.from({ length: count }, (_, i) => ({ id: `q${i}`, prompt: `Show ${i + 1}`, target: i + 1 })),
  check: (q, a) => (a === q.target ? { correct: true } : { correct: false, hint: 'Try once more' }),
  explain: q => ({ why: 'Look again', how: `Count to ${q.target}` }),
};

describe('content pack contract', () => {
  it('the round engine runs with a mock content pack', () => {
    const toy = composeToy(engine, pack);
    const round = createRound<Q, number>(toy.generateQuestions(1, 3, mulberry32(1)));
    while (!round.done) {
      const q = round.current()!;
      expect(round.submit(q.target, toy.check(q, q.target).correct)).toBe('correct');
      round.advance();
    }
    expect(round.results()).toEqual({ correct: 3, wrong: 0, mistakes: [] });
    expect(toy.meta).toBe(engine.meta);
    expect(toy.explain({ id: 'x', prompt: '', target: 2 }, 0).how).toBe('Count to 2');
  });

  it('loadContentPack gives the Count to 20 pack used by the composed toy', async () => {
    const p = await loadContentPack('count20');
    expect(p.generateQuestions).toBe(count20Toy.generateQuestions);
    expect(p.check).toBe(count20Toy.check);
    expect(p.explain).toBe(count20Toy.explain);
    expect(p.generateQuestions(1, 5, mulberry32(9))).toEqual(count20Toy.generateQuestions(1, 5, mulberry32(9)));
  });

  it.each(TOYS.filter(t => t.meta.subject === 'math').map(t => [t.meta.id, t] as const))(
    'math toy %s is listed without content and plays once its pack is loaded', async (_id, entry) => {
      expect(isPlayable(entry)).toBe(false);
      const toy = await resolveToy(entry);
      expect(toy.meta).toBe(entry.meta);
      for (const stage of entry.meta.stages) {
        expect(toy.generateQuestions(stage, 10, mulberry32(stage)).length).toBe(10);
      }
    });

  it('loadContentPack rejects an unknown toy', async () => {
    await expect(loadContentPack('nope')).rejects.toThrow('nope');
  });
});
