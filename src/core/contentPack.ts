import type { ContentPack, Question, Toy, ToyContext, ToyEngine } from './types';

/** A playable toy = public engine + its content pack. The engine sees the pack as ctx.pack. */
export function composeToy<Q extends Question, A>(engine: ToyEngine<Q, A>, pack: ContentPack<Q, A>): Toy<Q, A> {
  // Copy descriptors (not spread) so live getters such as autoRead stay live.
  const withPack = (ctx: ToyContext): ToyContext => {
    const c = Object.defineProperties({}, Object.getOwnPropertyDescriptors(ctx)) as ToyContext;
    c.pack = pack;
    return c;
  };
  return {
    ...engine,
    explore: (el, ctx) => engine.explore(el, withPack(ctx)),
    renderChallenge: (el, q, ctx) => engine.renderChallenge(el, q, withPack(ctx)),
    ...(engine.demonstrate && { demonstrate: (el: HTMLElement, q: Q, ctx: ToyContext) => engine.demonstrate!(el, q, withPack(ctx)) }),
    generateQuestions: pack.generateQuestions, check: pack.check, explain: pack.explain,
  };
}

/** The content pack an engine was composed with. P: the pack's own type (import type only). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function packOf<P extends ContentPack<any, any>>(ctx: ToyContext): P {
  if (!ctx.pack) throw new Error('No content pack: compose the engine with its pack first');
  return ctx.pack as P;
}
