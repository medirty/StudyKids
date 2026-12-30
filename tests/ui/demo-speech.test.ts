import { describe, it, expect, vi, afterEach } from 'vitest';
import { TOYS } from '../../src/content/registry';
import { resolveToy } from '../../src/content/packs';
import { mulberry32 } from '../../src/core/rng';
import type { Stage, ToyContext } from '../../src/core/types';

// "Show me" demos narrate how the answer is found, so they may speak several lines.
// What must stay true for every toy: with autoRead off a demo never speaks, and with autoRead on it finishes
// cleanly with real sentences (never empty, never the old shell intro "Let's look together").

const mkCtx = (stage: Stage, autoRead: boolean): ToyContext & { spoken: string[] } => {
  const c = {
    stage, autoRead, spoken: [] as string[],
    speech: { speak: async (t: string) => { c.spoken.push(t); }, stop() {}, available: true },
    sfx: { tick() {}, success() {}, tryAgain() {} },
    celebrate() {},
  };
  return c;
};

afterEach(() => { vi.useRealTimers(); document.body.replaceChildren(); });

// Math toys are engines in the registry: join each with its content pack first.
const FULL = await Promise.all(TOYS.map(resolveToy));

describe.each(FULL.filter(t => t.demonstrate).map(t => [t.meta.id, t] as const))('%s demonstrate speech', (_id, toy) => {
  // heavy: 24 scene demos, slow under a full parallel run
  it.each(toy.meta.stages.map(s => [s] as const))('speaks nothing when autoRead is off, and clean sentences when on (stage %i)', { timeout: 30000 }, async stage => {
    vi.useFakeTimers();
    const qs = toy.generateQuestions(stage, 12, mulberry32(7));
    expect(qs.length).toBeGreaterThan(0);
    for (const q of qs) {
      for (const autoRead of [false, true]) {
        const el = document.createElement('div');
        document.body.append(el);
        const ctx = mkCtx(stage, autoRead);
        const p = toy.demonstrate!(el, q, ctx);
        await vi.advanceTimersByTimeAsync(30000);
        const view = await p;
        if (!autoRead) expect(ctx.spoken, 'speaks although autoRead is off').toEqual([]);
        for (const said of ctx.spoken) {
          expect(said.trim().length, 'speaks an empty line').toBeGreaterThan(0);
          expect(said.toLowerCase(), `"${said}" repeats the old shell intro`).not.toContain("let's look together");
        }
        view.destroy();
        el.remove();
      }
    }
  });
});
