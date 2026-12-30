// Grade 3 in mode main: the same pop-up pictures, laid out to the shape of the screen. Every drawing is
// made again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore3, ViewAnswer, ViewQuestion } from '../../../packs/gp/whoseView';
import { h } from '../../../ui/dom';
import { L } from '../../math/measureIt/art';
import { fitted } from '../../math/measureIt/grade1';
import { createStage, type Stage2D } from '../../math/measureIt/stage';
import { guide } from '../../math/patterns/grade1';
import { action, room, speak } from '../myPlanet/grade1';
import { BIKE, BOAT, DROP, FIG, HEART, HUTS, line, P, PLACE, STILT_HOME, TAPW, THING } from './art';
import { art, forever, hop, only, pic, popUp, press, shake, word, words, type Art } from './scenes';

/** An explicit tap on a picture reads it out. */
const hear = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };

/** The two places. Tap one to hear about it; `lit` stars the one the question asks about. */
function places(st: Stage2D, layer: Element, names: string[], y: number, tell: (i: number) => void, lit?: number) {
  names.forEach((name, i) => {
    const o = action(pic(st, 104 + i * 192, y, 180, 130, name, 'place', () => tell(i), b => {
      popUp(st, art(st, b, PLACE[name] ?? HUTS.sea).b, i * 150);
      word(st, b, 0, 56, name, 15);
      if (lit === i) art(st, b, '<text font-size="30">⭐</text>', 0, -50);
    }, layer));
    if (lit !== undefined && lit !== i) o.style.opacity = '.4';
  });
}

// ---------- Explore: same or different? ----------
const SEAWATER = P('M-56 6 q14 -9 28 0 t28 0 t28 0 t28 0 V24 H-56Z', '#8fd0ee');

/** What each topic looks like in the two places. */
function topics(st: Stage2D, stage: Element): Record<string, { icon: string; play: () => void }> {
  const drink = (x: number, k: 'girl' | 'boy') => {
    art(st, stage, TAPW, x + 16, 196, 1.1);
    forever(st, art(st, stage, DROP, x + 25, 196, 0.6).b, [{ translate: '0 0', opacity: 1 }, { translate: '0 20px', opacity: 0 }], 700);
    hop(st, art(st, stage, FIG[k]('happy'), x - 32, 226, 0.8).b, 500);
  };
  const travel = (x: number, icon: string, under: string, dy: number) => {
    art(st, stage, under, x, 214, 0.9);
    forever(st, art(st, stage, icon, x, 200, 1.2).b, [{ translate: `-44px ${dy}px` }, { translate: `44px ${-dy}px` }], 1600, { direction: 'alternate' });
  };
  const home = (x: number, parts: string[]) => parts.forEach((m, i) => popUp(st, art(st, stage, m, x, 200, 1.3).b, i * 400));
  return {
    water: { icon: DROP, play: () => { drink(104, 'girl'); drink(296, 'boy'); } },
    travel: { icon: BIKE, play: () => { travel(104, BOAT, SEAWATER, 0); travel(296, BIKE, line('M-56 14 L56 -12', '#8a5a34', 5), 12); } },
    homes: { icon: HUTS.house, play: () => { home(104, [STILT_HOME]); home(296, [HUTS.hill]); } },
  };
}

export function grade3Explore(el: HTMLElement, ctx: ToyContext, set: Explore3): View {
  const out = h('p', { class: 'text-center font-display font-bold', role: 'verdict' });
  out.setAttribute('aria-live', 'polite');
  const st = createStage();
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, h('div', { class: 'mi-page' }, st.root),
      h('div', { class: 'flex items-center justify-center gap-2 max-w-full', role: 'scene-say' }, out)));
  el.append(root);

  // What the child did is kept outside the drawing, so turning the device keeps it.
  const seen = new Set<number>();
  let chosen: number | null = null, finished = false, spoken = set.long;
  const say = (short: string, long: string) => { out.textContent = short; spoken = long; speak(ctx, long); };
  say(set.short, set.long);

  fitted(st, p => {
    const layer = room(st, p, '#c9ecf7', '#cfe3a4', p.tall
      ? { x: 8, y: 12, w: 384, h: 348, floor: 226 }
      : { x: 8, y: 16, w: 516, h: 248, floor: 226 });
    places(st, layer, [set.a, set.b], 84, () => hear(ctx, spoken));
    const stage = st.g(0, 0, layer);
    const topic = topics(st, stage);
    const show = (i: number) => {
      const t = set.topics[i];
      only(els, i);
      stage.replaceChildren();
      topic[t.id].play();
      popUp(st, art(st, stage, t.same ? line('M-60 8 Q0 -30 60 8', '#e8a013', 7) + HEART : line('M4 -30 L-8 -8 L8 8 L-4 30', '#d8423a', 5), 200, t.same ? 190 : 196).b, 300);
    };
    const els: Art[] = set.topics.map((t, i) => pic(st, p.tall ? 72 + i * 128 : 466, p.tall ? 306 : 62 + i * 82, 108, 78, t.name, 'line', () => {
      ctx.sfx.tick();
      chosen = i;
      show(i);
      seen.add(i);
      const all = seen.size === set.topics.length;
      if (all && !finished) { finished = true; st.win(p.W / 2, p.H * 0.35, pip); ctx.sfx.success(); ctx.celebrate(); }
      say(t.short, all ? `${t.long} ${set.done}` : t.long);
    }, b => { art(st, b, topic[t.id].icon, 0, -8); word(st, b, 0, 34, t.name, 14); }, layer));
    const pip = guide(st, p);
    if (chosen !== null) show(chosen);
  });

  return { destroy: () => { st.destroy(); root.remove(); } };
}

// ---------- Challenge: watch both places, then tap the 2 pictures that answer the question ----------
type TwoQuestion = Extract<ViewQuestion, { kind: 'same' | 'differ' }>;

export function grade3Challenge(el: HTMLElement, q: ViewQuestion, ctx: ToyContext): ChallengeView<ViewAnswer> {
  if (!('targets' in q)) throw new Error('grade 3 ticks two facts');
  const { options, targets } = q as TwoQuestion;
  const lit = q.kind === 'differ' ? q.place : undefined;
  const lines = q.lines.map(text => {
    const [head, body] = text.split(': ');
    return { name: words(head), facts: body.split(/(?<=\.) /) };
  });

  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-12', role: 'say', text: lines.map(l => l.name).join(' and ') });
  out.setAttribute('aria-live', 'polite');
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);

  // What the child did is kept outside the drawing, so turning the device keeps it.
  const got: number[] = [];
  let busy = false, solved = false, missed = false, tries = 0, acting = Promise.resolve();

  // Set by each drawing.
  let els: Art[] = [];
  let pip!: ReturnType<typeof guide>;
  let clear: () => void = () => {};
  let cheer: (moving: boolean) => void = () => {};
  let width = 400, height = 300;
  const paint = () => els.forEach((e, i) => press(e, got.includes(i)));

  fitted(st, p => {
    ({ W: width, H: height } = p);
    const layer = room(st, p, '#f7efd6', '#e3c79a', p.tall
      ? { x: 4, y: 10, w: 392, h: 440, floor: 212 }
      : { x: 4, y: 10, w: 610, h: 230, floor: 212 });
    places(st, layer, lines.map(l => l.name), 72, i => hear(ctx, `${lines[i].name}. ${lines[i].facts.join(' ')}`), lit);
    // Each place acts out its day, one picture after another.
    lines.forEach((place, n) => place.facts.forEach((fact, i) => {
      const step = 192 / place.facts.length;
      const a = art(st, layer, THING[fact][1], 8 + n * 192 + step * (i + 0.5), 172, 0.85);
      a.classList.add('mi-ghost');
      popUp(st, a.b, 400 + (n * 3 + i) * 500);
      forever(st, a.b, [{ translate: '0 0' }, { translate: '0 -5px' }, { translate: '0 0' }], 1400 + i * 200);
    }));
    const k = p.tall ? 1.2 : 1;
    const home = (i: number): [number, number] => (p.tall
      ? [134 + (i % 2) * 132, 270 + (i >> 1) * 120]
      : [458 + (i % 2) * 104, 70 + (i >> 1) * 110]);
    els = options.map((fact, i) => pic(st, ...home(i), 98 * k, 104 * k, fact, 'choice', () => {
      if (busy) return;
      const n = got.indexOf(i);
      if (n >= 0) got.splice(n, 1);
      else { got.push(i); if (got.length > 2) got.shift(); }
      ctx.sfx.tick();
      out.textContent = fact;
      hear(ctx, fact);
      paint();
    }, b => {
      const c = st.el('g', { transform: `scale(${k})` }, b);
      art(st, c, `<rect x="-45" y="-46" width="90" height="94" rx="12" fill="#fffdf7" ${L}/>`);
      art(st, c, THING[fact][1], 0, -10, 1.05);
      word(st, c, 0, 38, THING[fact][0], 13);
    }, layer));
    clear = () => { got.length = 0; paint(); };
    /** The two chosen pictures fly to the place they belong to. */
    cheer = moving => got.forEach((i, n) => {
      const x = (lit === undefined ? 200 : 104 + lit * 192) + (n ? 38 : -38), s = 0.55 / k;
      layer.append(els[i]);
      if (moving) void st.go(els[i], x, 214, { s, ms: 700, delay: n * 200 });
      else st.place(els[i], x, 214, 0, s);
    });
    paint();
    pip = guide(st, p);
    if (solved) cheer(false);
    else if (missed) pip.mood('hmm');
  });

  async function react(correct: boolean) {
    busy = true;
    pip.mood('calm');
    if (correct) {
      solved = true;
      cheer(true);
      await st.wait(900);
      if (st.alive()) st.win(width / 2, height * 0.35, pip);
      return;
    }
    tries++;
    missed = true;
    pip.mood('hmm');
    got.forEach(i => shake(st, els[i].b));
    if (tries >= 2) return;
    await st.wait(1500);
    if (!st.alive()) return;
    clear();
    missed = false;
    pip.mood('calm');
    busy = false;
  }

  const has = () => got.length === 2;
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      if (!has()) return null;
      const answer = got.map(i => options[i]);
      acting = react(targets.every(t => answer.includes(t)));
      return answer;
    },
    hasAnswer: has,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => {
      busy = false;
      solved = false;
      missed = false;
      clear();
      out.textContent = lines.map(l => l.name).join(' and ');
      pip.mood('calm');
    },
    destroy: () => { st.destroy(); root.remove(); },
  };
}
