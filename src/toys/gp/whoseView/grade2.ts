// Grade 2 in mode main: the same pop-up pictures, laid out to the shape of the screen. Every drawing is
// made again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore2, ViewAnswer, ViewQuestion } from '../../../packs/gp/whoseView';
import { button, h } from '../../../ui/dom';
import { L } from '../../math/measureIt/art';
import { fitted } from '../../math/measureIt/grade1';
import { createStage, type Stage2D } from '../../math/measureIt/stage';
import { guide } from '../../math/patterns/grade1';
import { action, room } from '../myPlanet/grade1';
import {
  BROC, C, CHAIR, DOOR, FIG, HEART, JAG, LEAFY, LENS, line, P, POOL, POT, RING, SPIDER, STORY, SUN,
  THING, THOUGHT, WHO,
} from './art';
import { art, bubble, forever, hop, pic, popUp, press, shake, word, type Art, type Say } from './scenes';

type Page = Parameters<Parameters<typeof fitted>[1]>[0];

// ---------- Explore ----------
type Later = (ms: number, fn: () => void) => void;
interface Play { st: Stage2D; p: Page; ctx: ToyContext; say: Say; later: Later }
/** A topic keeps what the child did and draws it again whenever the screen changes shape. */
type Topic = [name: string, build: (say: Say) => (play: Play) => void];

/** `tick` and `later` are silenced when the proof is only drawn again. */
const PROOF: Record<string, { draw: (st: Stage2D, c: Element) => void; show: (st: Stage2D, c: Element, later: Later, tick: () => void) => void }> = {
  spider: {
    draw: (st, c) => { popUp(st, art(st, c, SPIDER, 0, 0, 1.7).b); },
    show: (st, c, later, tick) => {
      [[-62, -30], [-68, -6], [-66, 20], [-54, 46], [62, -30], [68, -6], [66, 20], [54, 46]].forEach(([x, y], i) => later(i * 260, () => {
        const n = st.g(x, y, c);
        art(st, n, C(0, 0, 12, '#ffcf3f'));
        word(st, n, 0, 5, i + 1, 15);
        tick();
      }));
    },
  },
  broccoli: {
    draw: (st, c) => { popUp(st, art(st, c, BROC, 0, 6, 1.6).b); },
    show: (st, c) => {
      ([['girl', 'happy', -110, HEART], ['boy', 'sad', 110, JAG]] as const).forEach(([k, mood, x, icon], n) => {
        st.play(art(st, c, FIG[k](mood), x, 62, 0.95).b, [{ translate: `${x / 2}px 0` }, { translate: '0 0' }], { duration: 500 });
        bubble(st, x, -44, 62, 48, b => { art(st, b, icon, -3, 0, 0.8); }, 500 + n * 500, c);
      });
    },
  },
  plant: {
    draw: (st, c) => { popUp(st, art(st, c, POT + LEAFY(true), 0, 30, 1.2).b); },
    show: (st, c) => {
      c.replaceChildren();
      art(st, c, SUN, -124, -34);
      const a = art(st, c, LEAFY(true), -70, 36, 1.2);
      art(st, c, POT, -70, 36, 1.2);
      st.play(a.b, [{ scale: '.2' }, { scale: '1' }], { duration: 1400, fill: 'backwards' });
      art(st, c, P('M-46 -52 H46 V40 H-46Z', '#6b5648'), 74, 14);
      const d = art(st, c, LEAFY(false), 74, 36, 1.2);
      art(st, c, POT, 74, 36, 1.2);
      st.play(d.b, [{ rotate: '-40deg' }, { rotate: '0deg' }], { duration: 1400, fill: 'backwards' });
    },
  },
};

const judge = (set: Explore2['judge']): Topic => [set.tab, say => {
  let n = 0, busy = false, picked: number | null = null;
  /** Once the right answer is tapped, the picture proves it. */
  let proved = false;
  let show: () => void = () => {};
  let prove: () => void = () => {};
  let pip!: ReturnType<typeof guide>;
  let els: Art[] = [];
  const ask = () => say(set.items[n].tag, `${set.items[n].long} ${set.ask}`);
  ask();
  return play => {
    const { st, p, ctx, later } = play;
    const layer = room(st, p, '#f7efd6', '#e3c79a', p.tall
      ? { x: 8, y: 12, w: 384, h: 346, floor: 244 }
      : { x: 20, y: 12, w: 520, h: 262, floor: 236 });
    const tag = st.g(200, 40, layer), scene = st.g(200, 142, layer);
    show = () => {
      const j = set.items[n];
      tag.replaceChildren();
      art(st, tag, P('M-70 -20 H70 V20 H-70Z', '#fffdf7'));
      word(st, tag, 0, 7, j.tag, 20);
      scene.replaceChildren();
      PROOF[j.id].draw(st, scene);
    };
    prove = () => PROOF[set.items[n].id].show(st, scene, later, () => ctx.sfx.tick());
    els = set.answers.map((name, i) => pic(st, p.tall ? (i ? 284 : 116) : 468, p.tall ? 300 : 84 + i * 122, 130, 108, name, 'judge', () => { void answer(i); }, b => {
      art(st, b, i ? THOUGHT : LENS, 0, -12);
      word(st, b, 0, 44, name, 17);
    }, layer));
    show();
    if (proved) PROOF[set.items[n].id].show(st, scene, (_ms, fn) => fn(), () => {});
    if (picked !== null) press(els[picked], true);
    pip = guide(st, p);

    async function answer(i: number) {
      if (busy) return;
      const j = set.items[n];
      ctx.sfx.tick();
      picked = i;
      press(els[i], true);
      busy = true;
      if ((i === 0) !== j.fact) {
        pip.mood('hmm');
        say(set.other, set.otherLong);
        shake(st, els[i].b);
        await st.wait(900);
        if (!st.alive()) return;
        picked = null;
        press(els[i], false);
        busy = false;
        return;
      }
      pip.mood('calm');
      proved = true;
      prove();
      await st.wait(2400);
      if (!st.alive()) return;
      st.win(p.W / 2, p.H * 0.35, pip);
      ctx.sfx.success();
      say(`${set.answers[i]}!`, j.why);
      if (n === set.items.length - 1) { ctx.celebrate(); return; }
      await st.wait(2600);
      if (!st.alive()) return;
      n++;
      picked = null;
      proved = false;
      busy = false;
      pip.mood('calm');
      els.forEach(e => press(e, false));
      show();
      ask();
    }
  };
}];

const meeting = (set: Explore2['meeting']): Topic => [set.tab, say => {
  let found = false;
  say(set.ask, set.askLong);
  return play => {
    const { st, p, ctx, later } = play;
    const layer = room(st, p, '#c9ecf7', '#cfe3a4', { x: 8, y: 48, w: 384, h: 240, floor: 256 });
    const names = ['mayor', 'builder'] as const;
    const who = names.map((k, i) => {
      const f = art(st, layer, FIG[k](found ? 'calm' : 'happy'), i ? 170 : 70, 230, 1.15);
      bubble(st, i ? 170 : 70, 96, 80, 70, c => { art(st, c, POOL); }, 400 + i * 900, layer);
      later(400 + i * 900, () => hop(st, f.b));
      return f;
    });
    art(st, layer, P('M-118 0 H118 L108 16 H-108Z M-90 16 V44 M90 16 V44', '#c98b52'), 150, 224);
    const seat = st.g(322, 240, layer);
    /** The child takes the empty chair; `moving` plays the moment it happens. */
    const sit = (moving: boolean) => {
      seat.replaceChildren();
      const c = art(st, seat, FIG.kid('happy'), 0, 0, 1.1);
      art(st, seat, RING, 0, -14, 1.1);
      if (moving) st.play(c.b, [{ translate: '70px -30px' }, { translate: '0 0' }], { duration: 600 });
      bubble(st, 316, 96, 104, 80, b => {
        art(st, b, P('M-40 8 H40 V22 H-40Z', '#8fd0ee'));
        const k = art(st, b, FIG.girl('happy'), 0, 16, 0.5);
        art(st, b, RING, 0, 8, 0.6);
        forever(st, k.b, [{ translate: '-10px 0' }, { translate: '10px 0' }], 800, { direction: 'alternate' });
      }, moving ? 500 : 0, layer);
    };
    if (found) sit(false);
    else {
      const waves = art(st, layer, line('M-16 0 q8 -9 16 0 t16 0', '#4fb3ea', 4), 322, 148);
      forever(st, waves.b, [{ opacity: 0.15, translate: '0 6px' }, { opacity: 1, translate: '0 -4px' }], 900, { direction: 'alternate' });
      action(pic(st, 0, -30, 90, 96, set.chair, 'who', () => {
        if (found) return;
        found = true;
        ctx.sfx.tick();
        waves.remove();
        sit(true);
        later(900, () => who.forEach((f, i) => { f.b.innerHTML = FIG[names[i]]('calm'); hop(st, f.b); }));
        st.win(p.W / 2, p.H * 0.35, pip);
        ctx.sfx.success();
        ctx.celebrate();
        say(set.short, set.long);
      }, b => { art(st, b, CHAIR); word(st, b, 4, -6, '?', 34); }, seat));
    }
    const pip = guide(st, p);
  };
}];

export function grade2Explore(el: HTMLElement, ctx: ToyContext, set: Explore2): View {
  const topics: Topic[] = [judge(set.judge), meeting(set.meeting)];
  const out = h('p', { class: 'flex-1 text-center font-display font-bold', role: 'verdict' });
  out.setAttribute('aria-live', 'polite');
  let spoken = '';
  const speak = () => { void ctx.speech.speak(spoken).catch(() => {}); };
  const hear = button('🔊', speak, 'bg-white border-2 border-slate-300 text-xl rounded-full shrink-0 min-h-12 min-w-12', 'speak');
  hear.setAttribute('aria-label', 'Hear it again');
  const holder = h('div', { class: 'mi-page' });
  let st: Stage2D | undefined;
  const tabs = topics.map(([name], i) => button(name, () => show(i), 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2 aria-pressed:bg-slate-800 aria-pressed:text-white', 'scene-topic'));
  function show(topic: number) {
    st?.destroy();
    const page = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say: Say = (short, long = short) => {
      if (!page.alive()) return;
      out.textContent = short;
      spoken = long;
      if (ready && ctx.autoRead) speak();
    };
    const later: Later = (ms, fn) => { void page.wait(ms).then(() => { if (page.alive()) fn(); }); };
    holder.replaceChildren(page.root);
    tabs.forEach((b, i) => press(b, i === topic));
    const draw = topics[topic][1](say); // a tab starts its own picture fresh
    fitted(page, p => draw({ st: page, p, ctx, say, later }));
    ready = true;
  }
  const tabRow = h('div', { class: 'mi-tabs grid gap-2' }, ...tabs);
  tabRow.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
  const sayRow = h('div', { class: 'flex items-center gap-2 max-w-full', role: 'scene-say' }, out, hear);
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, tabRow, holder, sayRow));
  el.append(root);
  show(0);
  return { destroy: () => { st?.destroy(); root.remove(); } };
}

// ---------- Challenge: drag a picture to a box, or tap it then tap the box ----------
type SortQuestion = Extract<ViewQuestion, { items: unknown }>;
type Spot = [number, number];
/** Where everything stands, in the picture's own units. */
interface Layout { frame: { x: number; y: number; w: number; h: number; floor: number }; home: (i: number) => Spot; bins: Spot[] }
interface Game {
  sky: string; ground: string; w: number; ht: number;
  /** Two ways to stand; the one that draws larger is used on a wide screen. */
  tall: Layout; wide: Layout[];
  /** Where the n-th of `count` cards rests inside a box, and how small it gets. */
  rest: (n: number, count: number) => [dx: number, dy: number, scale: number];
  story: string; line: string;
  scene?: (st: Stage2D, layer: Element) => void;
  card: (st: Stage2D, b: SVGElement, label: string) => void;
}
const grid = (n: number, cx: number, dy: number): Spot => [n % 2 ? cx : -cx, dy * (n >> 1)];

/** Fact or opinion? */
function factGame(q: SortQuestion): Game {
  const stack: Layout = {
    frame: { x: 4, y: 0, w: 392, h: 400, floor: 224 },
    home: i => [102 + (i % 2) * 196, 54 + (i >> 1) * 100],
    bins: [[102, 300], [298, 300]],
  };
  return {
    sky: '#f7efd6', ground: '#e3c79a', w: 150, ht: 92, tall: stack,
    wide: [stack, {
      frame: { x: 0, y: 40, w: 716, h: 220, floor: 210 },
      home: i => [80 + (i % 2) * 156, 98 + (i >> 1) * 102],
      bins: [[420, 148], [616, 148]],
    }],
    // Up to two sentences stand one above the other, large; more take two columns.
    rest: (n, count) => (count <= 2 ? [0, -14 + n * 74, 0.78] : [...grid(n, 47, 62), 0.62].map((v, i) => (i === 1 ? v - 8 : v)) as [number, number, number]),
    story: q.items.map(i => i.label).join(' '), line: '',
    card: (st, b, label) => {
      const [short, markup] = THING[label];
      art(st, b, `<rect x="-75" y="-46" width="150" height="92" rx="12" fill="#fffdf7" ${L}/>`);
      art(st, b, markup, 0, -8, 0.85);
      word(st, b, 0, 38, short, 15);
    },
  };
}

/** Who spoke, and who was not asked? */
function missingGame(q: SortQuestion): Game {
  return {
    sky: '#c9ecf7', ground: '#cfe3a4', w: 92, ht: 96,
    tall: {
      frame: { x: 4, y: 10, w: 392, h: 458, floor: 200 },
      home: i => [50 + i * 100, 226],
      bins: [[102, 368], [298, 368]],
    },
    wide: [{
      frame: { x: 4, y: 6, w: 590, h: 398, floor: 196 },
      home: i => [446 + (i % 2) * 98, 56 + (i >> 1) * 102],
      bins: [[196, 298], [396, 298]],
    }],
    rest: (n, count) => (count <= 2 ? [n ? 45 : -45, 24, 0.8] : [...grid(n, 45, 64), 0.65].map((v, i) => (i === 1 ? v - 6 : v)) as [number, number, number]),
    story: q.lines.join(' '), line: q.lines[0],
    scene: (st, layer) => {
      popUp(st, art(st, layer, STORY[q.emoji] ?? DOOR, 330, 96, 1.5).b);
      // The speakers are the ones quoted in the story lines.
      q.lines.slice(1).forEach((text, i) => {
        const [who, quote] = text.split(': '), x = 62 + i * 140, f = art(st, layer, WHO[who][1]('calm'), x, 142, 0.85);
        bubble(st, x, 42, 64, 50, c => { art(st, c, STORY[q.emoji] ?? DOOR, 0, 0, 0.7); }, 500 + i * 1100, layer);
        void st.wait(500 + i * 1100).then(() => { if (st.alive()) { f.b.innerHTML = WHO[who][1]('happy'); hop(st, f.b); } });
        f.setAttribute('aria-label', `${who} says ${quote}`);
      });
    },
    card: (st, b, label) => {
      const [name, fig] = WHO[label];
      art(st, b, fig('calm'), 0, 24, 0.75);
      word(st, b, 0, 40, name, 12);
    },
  };
}

const ICON: Record<string, string> = {
  fact: LENS, opinion: THOUGHT,
  spoke: P('M-22 -18 H22 V10 H4 L-6 22 L-6 10 H-22Z', '#fffdf7'), unheard: '<text y="14" font-size="46" fill="#3a2a24">?</text>',
};

export function grade2Challenge(el: HTMLElement, q: ViewQuestion, ctx: ToyContext): ChallengeView<ViewAnswer> {
  if (!('items' in q)) throw new Error('grade 2 sorts cards');
  const { items, bins, correct } = q;
  const game = (q.kind === 'factOpinion' ? factGame : missingGame)(q);
  // What the child did is kept outside the drawing, so turning the device keeps it.
  const where: (number | null)[] = items.map(() => null);
  let held: number | null = null, busy = false, solved = false, tries = 0, acting = Promise.resolve();

  const st = createStage();
  const out = h('p', { class: 'flex-1 text-center font-display font-bold text-lg min-h-12', role: 'say', text: game.line });
  out.setAttribute('aria-live', 'polite');
  let spoken = game.story;
  const hear = button('🔊', () => { void ctx.speech.speak(spoken).catch(() => {}); }, 'bg-white border-2 border-slate-300 text-xl rounded-full shrink-0 min-h-12 min-w-12', 'speak');
  hear.setAttribute('aria-label', 'Hear the story');
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'mi-page' }, st.root), h('div', { class: 'flex items-center gap-2' }, out, hear));
  el.append(root);

  // Set by each drawing.
  let cards: Art[] = [];
  let layer!: Element;
  let lay: () => void = () => {};
  let back: (i: number) => void = () => {};
  let pip!: ReturnType<typeof guide>;
  let width = 400, height = 300;

  fitted(st, p => {
    ({ W: width, H: height } = p);
    const scale = ({ frame }: Layout) => Math.min((p.W - 28) / frame.w, (p.H - 36) / frame.h);
    const at = p.tall ? game.tall : game.wide.reduce((a, b) => (scale(b) > scale(a) ? b : a));
    layer = room(st, p, game.sky, game.ground, at.frame);
    game.scene?.(st, layer);
    /** Where on the picture a finger is, when the browser can tell. */
    const spot = (ev: MouseEvent) => {
      const m = (layer as SVGGraphicsElement).getScreenCTM?.();
      return m && ev.clientX ? new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()) : null;
    };
    const paint = () => cards.forEach((e, i) => press(e, i === held));
    /** The spot of a card that is in a box. */
    const inBin = (i: number): [number, number, number] => {
      const k = where[i]!, all = where.flatMap((v, j) => (v === k ? [j] : []));
      const [dx, dy, s] = game.rest(all.indexOf(i), all.length);
      return [at.bins[k][0] + dx, at.bins[k][1] + dy, s];
    };
    lay = () => where.forEach((k, i) => {
      if (k === null) return;
      const [x, y, s] = inBin(i);
      layer.append(cards[i]);
      void st.go(cards[i], x, y, { s, ms: 350 });
    });
    const put = (i: number, k: number) => { where[i] = k; held = null; paint(); ctx.sfx.tick(); lay(); };
    back = i => { where[i] = null; held = null; paint(); void st.go(cards[i], ...at.home(i), { ms: 350 }); lay(); };
    bins.forEach((bin, k) => {
      action(pic(st, at.bins[k][0], at.bins[k][1], 192, 186, bin.label, 'bin', () => { if (held !== null && !busy) put(held, k); }, b => {
        art(st, b, P('M-95 -78 L-75 -92 H-10 L2 -78 H95 V98 H-95Z', k ? '#fff1d8' : '#e5f6ea'));
        art(st, b, ICON[bin.id], -62, -58, 0.55);
        word(st, b, 22, -54, bin.label, 17);
      }, layer));
    });
    cards = items.map((item, i) => {
      let from: DOMPoint | null = null, dragged = false;
      const o: Art = pic(st, ...at.home(i), game.w, game.ht, item.label, 'card', () => {
        if (dragged) { dragged = false; return; } // the click that ends a drag
        if (busy) return;
        out.textContent = spoken = item.label;
        if (where[i] !== null) return back(i);
        held = i;
        ctx.sfx.tick();
        paint();
      }, b => game.card(st, b, item.label), layer);
      o.style.touchAction = 'none';
      o.addEventListener('pointerdown', ev => { if (busy) return; dragged = false; from = spot(ev); o.setPointerCapture?.(ev.pointerId); });
      o.addEventListener('pointermove', ev => {
        const to = from && spot(ev);
        if (!from || !to) return;
        if (Math.hypot(to.x - from.x, to.y - from.y) > 8) dragged = true;
        if (dragged) st.place(o, to.x, to.y, -3);
      });
      const release = (ev: PointerEvent) => {
        if (!from) return;
        from = null;
        if (!dragged) return;
        const to = spot(ev);
        const k = to ? at.bins.findIndex(([x, y]) => Math.abs(to.x - x) < 100 && Math.abs(to.y - y) < 100) : -1;
        if (k >= 0) put(i, k); else back(i);
      };
      o.addEventListener('pointerup', release);
      o.addEventListener('pointercancel', release);
      return o;
    });
    paint();
    where.forEach((k, i) => {
      if (k === null) return;
      const [x, y, s] = inBin(i);
      layer.append(cards[i]);
      st.place(cards[i], x, y, 0, s);
    });
    pip = guide(st, p);
    if (solved) cards.forEach(e => hop(st, e.b));
  });

  const has = () => where.every(v => v !== null);
  /** Check: every card hops; else the wrong ones shake and, after a first try, go back. */
  async function react() {
    busy = true;
    pip.mood('calm');
    const wrong = items.flatMap((c, i) => (bins[where[i]!].id !== correct[c.id] ? [i] : []));
    if (!wrong.length) {
      solved = true;
      cards.forEach((e, i) => hop(st, e.b, i * 90));
      st.win(width / 2, height * 0.45, pip);
      return;
    }
    tries++;
    pip.mood('hmm');
    wrong.forEach(i => shake(st, cards[i].b));
    if (tries >= 2) return;
    await st.wait(1400);
    if (!st.alive()) return;
    wrong.forEach(i => back(i));
    pip.mood('calm');
    busy = false;
  }
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      if (!has()) return null;
      const answer = Object.fromEntries(items.map((c, i) => [c.id, bins[where[i]!].id]));
      acting = react();
      return answer;
    },
    hasAnswer: has,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => {
      busy = false;
      solved = false;
      tries = 0;
      items.forEach((_, i) => back(i));
      out.textContent = game.line;
      spoken = game.story;
      pip.mood('calm');
    },
    destroy: () => { st.destroy(); root.remove(); },
  };
}
