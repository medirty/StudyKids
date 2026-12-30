// Grade 2 in mode main: stamped skins on a pop-up page that takes the shape of the screen. Every drawing
// is made again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore2, LineAnswer, LineQuestion } from '../../../packs/art/lineTexture';
import { tex } from '../../../packs/art/lineDraw';
import { h } from '../../../ui/dom';
import { L } from '../../math/measureIt/art';
import { fitted } from '../../math/measureIt/grade1';
import { tap } from '../../math/measureIt/rest';
import { createStage, type Stage2D } from '../../math/measureIt/stage';
import { sad, type Hoho } from '../../math/mirrorMove/page';
import { guide, layerOf, room, type Page } from './grade1';
import { INK, pickable, sheet, type Say } from './scenes';

// ---------- marks and the shapes they go on ----------
const STROKE = 'fill="none" stroke="#5b2e0e" stroke-width="3" stroke-linecap="round" stroke-linejoin="miter"';
const STAMP: Record<string, string> = {
  rough: '<circle r="3" fill="#5b2e0e"/><circle cx="9" cy="6" r="2.4" fill="#5b2e0e"/><circle cx="-8" cy="7" r="2.4" fill="#5b2e0e"/>',
  smooth: `<path d="M-17 -4 H17 M-13 5 H13" ${STROKE}/>`,
  spiky: `<path d="M-12 6 L-6 -8 L0 6 L6 -8 L12 6" ${STROKE}/>`,
  bumpy: `<path d="M-14 4 a7 7 0 0 1 14 0 a7 7 0 0 1 14 0" ${STROKE}/>`,
};
const MARK: Record<string, string> = { rough: 'Dots', smooth: 'Long lines', spiky: 'Points', bumpy: 'Humps' };
const eye = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="4.8" fill="${INK}"/><circle cx="${x + 1.2}" cy="${y - 1.8}" r="1.5" fill="#fff"/>`;
/** Shapes with no marks yet, centred on 0,0. `extra` is drawn over the marks. */
const BODY: Record<string, { d: string; fill: string; extra?: string }> = {
  rock: { d: 'M-88 40 L-72 -18 L-28 -46 L34 -40 L80 -8 L90 40 L40 52 L-46 52Z', fill: '#c3bdb4' },
  egg: { d: 'M0 -54 C40 -54 74 -12 70 18 C66 62 -66 62 -70 18 C-74 -12 -40 -54 0 -54Z', fill: '#fbe8c4' },
  hedgehog: { d: 'M-86 44 C-90 -30 -36 -52 4 -48 C52 -44 70 -6 66 44Z', fill: '#e2b184',
    extra: `<path d="M50 -6 Q84 4 112 32 Q100 46 56 46Z" fill="#f6d6ae" ${L}/><circle cx="112" cy="32" r="7" fill="${INK}"/>${eye(74, 14)}<path d="M-46 44 v12 M30 44 v12" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>` },
  crocodile: { d: 'M-118 30 Q-70 -6 -40 -26 Q20 -44 50 -18 L52 42 H-40Z', fill: '#9fd57a',
    extra: `<circle cx="62" cy="-20" r="14" fill="#9fd57a" ${L}/><path d="M44 -12 H120 Q134 6 118 20 H44Z" fill="#9fd57a" ${L}/><path d="M52 8 H118 M62 8 l5 9 l5 -9 M84 8 l5 9 l5 -9" fill="#fffdf7" ${L}/>${eye(62, -22)}<circle cx="116" cy="-4" r="3" fill="${INK}"/><path d="M-20 42 v12 M34 42 v12" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>` },
  'tree bark': { d: 'M-44 -52 H44 L50 30 L74 54 H-74 L-50 30Z', fill: '#c99150' },
  sandpaper: { d: 'M-84 -44 H60 L84 -20 V48 H-84Z', fill: '#e9c891', extra: `<path d="M60 -44 V-20 H84Z" fill="#fffdf7" ${L}/>` },
  'glass window': { d: 'M-72 -52 H72 V52 H-72Z', fill: '#c9ecf7', extra: '<path d="M-72 -52 H72 V52 H-72Z M0 -52 V52 M-72 0 H72" fill="none" stroke="#9a6038" stroke-width="8"/>' },
  balloon: { d: 'M0 -56 C40 -56 62 -28 60 -6 C56 28 22 44 0 46 C-22 44 -56 28 -60 -6 C-62 -28 -40 -56 0 -56Z', fill: '#ff9a9a', extra: `<path d="M-8 56 L0 46 L8 56Z" fill="#ff9a9a" ${L}/><path d="M0 56 q-14 8 0 16" fill="none" ${L}/>` },
  cactus: { d: 'M-24 54 V14 H-62 Q-74 10 -74 -6 V-28 Q-62 -40 -50 -28 V-10 H-24 V-36 Q-22 -56 0 -56 Q22 -56 24 -36 V-2 H50 V-20 Q62 -32 74 -20 V6 Q72 22 58 22 H24 V54Z', fill: '#7cc46a' },
  'holly leaf': { d: 'M-92 4 L-62 -6 L-66 -34 L-36 -22 L-20 -46 L4 -24 L30 -44 L40 -20 L70 -30 L68 -4 L96 4 L68 14 L70 40 L40 30 L30 52 L4 34 L-20 54 L-36 30 L-66 42 L-62 14Z', fill: '#4f9a3c' },
  toad: { d: 'M-84 44 C-92 0 -52 -30 -20 -30 Q0 -40 20 -30 C52 -30 92 0 84 44Z', fill: '#b9a65a',
    extra: `<circle cx="-26" cy="-34" r="15" fill="#b9a65a" ${L}/><circle cx="26" cy="-34" r="15" fill="#b9a65a" ${L}/>${eye(-26, -35)}${eye(26, -35)}<path d="M-34 -6 Q0 8 34 -6" fill="none" ${L}/>` },
  'stone path': { d: 'M-34 -50 H34 L96 54 H-96Z', fill: '#c3bdb4' },
};
const bodyName = (topic: string, target: string) => {
  const thing = topic.split('-')[1];
  return thing ? thing.replace(/^a /, '') : ({ rough: 'rock', smooth: 'egg', spiky: 'hedgehog', bumpy: 'crocodile' } as Record<string, string>)[target];
};
/** A paper shape that can be stamped on. */
let clips = 0;
function creature(st: Stage2D, name: string, x: number, y: number, k: number, parent: Element) {
  const o = st.g(x, y, parent), jig = st.el('g', {}, o), c = st.paper(st.el('g', {}, jig)), b = BODY[name], clipId = `lt-body-${++clips}`;
  c.setAttribute('transform', `scale(${k})`);
  c.innerHTML = `<path d="${b.d}" fill="${b.fill}" ${L}/><clipPath id="${clipId}"><path d="${b.d}"/></clipPath><g clip-path="url(#${clipId})" data-role="marks"></g>${b.extra ?? ''}`;
  const marks = c.querySelector<SVGGElement>('[data-role="marks"]')!;
  return Object.assign(o, {
    marks,
    hop() { st.play(jig, [{ translate: '0 0', rotate: '0deg' }, { translate: '0 -16px', rotate: '-4deg' }, { translate: '0 0', rotate: '3deg' }, { translate: '0 0', rotate: '0deg' }], { duration: 500, iterations: 2 }); },
    stamp([mark, px, py]: Spot, fresh = true) {
      const s = st.el('g', {}, st.g(px, py, marks));
      s.innerHTML = STAMP[mark];
      if (fresh) st.play(s, [{ scale: '1.8', opacity: 0.2 }, { scale: '1', opacity: 1 }], { duration: 180 });
      while (marks.childNodes.length > 60) marks.firstChild?.remove();
    },
  });
}
type Creature = ReturnType<typeof creature>;
/** One stamp on the shape: which mark, and where in the shape's own units. */
type Spot = [mark: string, x: number, y: number];
/** A stamp with a handle. */
function pad(st: Stage2D, parent: Element, x: number, y: number, k: number, id: string, role: string, fn: () => void) {
  const o = st.g(x, y, parent), b = st.paper(st.el('g', { class: 'mi-bob' }, o));
  st.place(o, x, y, 0, k);
  b.innerHTML = `<rect x="-30" y="-24" width="60" height="44" rx="12" fill="#f3d9a8" ${L}/><rect x="-7" y="-40" width="14" height="18" rx="6" fill="#c99150" ${L}/><g transform="translate(0 -2)">${STAMP[id]}</g>`;
  return pickable(st, o, 74, 70, 20, MARK[id], role, fn);
}
/** Where a finger is in the units of `node`, when the browser can tell. */
function at(node: SVGElement, ev: MouseEvent) {
  const m = (node as SVGGraphicsElement).getScreenCTM?.();
  return m && ev.clientX ? new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()) : null;
}
/** Stamps where the finger is. Keyboard users get a spread of spots. */
function stamper(o: Creature, made: Spot[], press: () => string | null, after?: () => void) {
  const spots = [[-40, -12], [0, -20], [36, -6], [-56, 20], [-12, 14], [30, 26], [-30, 34], [8, -2]];
  o.dataset.role = 'paper';
  o.classList.add('tm-pick');
  made.forEach(s => o.stamp(s, false));
  tap(o, 'Paper shape', ev => {
    const mark = press();
    if (!mark) return;
    const p = at(o.marks, ev as MouseEvent);
    const [x, y] = p ? [p.x, p.y] : spots[made.length % spots.length];
    made.push([mark, x, y]);
    o.stamp([mark, x, y]);
    after?.();
  });
}

/** The page: a tall screen gives the shape the room below the stamps, a wide one is flatter. */
function page(st: Stage2D, p: Page, sky: string, tall: [number, number], wide: [number, number]) {
  room(st, p, sky);
  const [lw, lh] = p.tall ? tall : wide;
  return { ...layerOf(st, p, lw, lh, p.tall ? 36 : 4), lw, hoho: guide(st, p, 34) };
}

// ---------- Explore: pick a stamp, then tap the shape to give it that skin ----------
export function grade2Explore(el: HTMLElement, ctx: ToyContext, set: Explore2): View {
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-7', role: 'verdict' });
  out.setAttribute('aria-live', 'polite');
  const say: Say = text => {
    if (!st.alive()) return;
    out.textContent = text;
    if (ctx.autoRead) void ctx.speech.speak(text).catch(() => {});
  };
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' },
      h('div', { class: 'mi-page' }, st.root),
      h('div', { class: 'flex items-center justify-center', role: 'scene-say' }, out)));
  el.append(root);

  // What the child did is kept outside the drawing, so turning the device keeps it.
  const done = new Set<string>(), made: Spot[] = [];
  let current = set.marks[0].texture, finished = false;
  let lay = () => {};

  fitted(st, p => {
    const { layer, at: onPage, lw, hoho } = page(st, p, '#f7efd6', [400, 370], [440, 280]);
    const area = st.el('g', {}, layer);
    lay = () => {
      area.replaceChildren();
      const texture = current, sy = p.tall ? 238 : 182;
      const o = creature(st, bodyName(texture, texture), lw / 2 - 4, sy, p.tall ? 1.45 : 1.25, area);
      stamper(o, made, () => texture, () => {
        ctx.sfx.tick();
        if (made.length !== set.need) return;
        done.add(texture);
        o.hop();
        if (!finished && done.size === set.marks.length) {
          finished = true;
          st.win(...onPage(lw / 2, sy - 30), hoho);
          ctx.sfx.success();
          ctx.celebrate();
          say(set.done);
        } else say(tex(texture).feel);
      });
      set.marks.forEach((m, i) => {
        const b = pad(st, area, lw / 2 + (i - 1.5) * 98, p.tall ? 56 : 44, p.tall ? 1.25 : 1.1, m.texture, 'tick', () => {
          if (m.texture === current) return;
          current = m.texture;
          made.length = 0;
          ctx.sfx.tick();
          say(`${m.name}.`);
          lay();
        });
        b.setAttribute('aria-pressed', String(m.texture === current));
      });
    };
    lay();
  });
  say(set.intro);
  return { destroy: () => { st.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
type Answer = ChallengeView<LineAnswer>;
type Find = Extract<LineQuestion, { pics: unknown }>;
type Name = Extract<LineQuestion, { options: unknown }>;
/** `has`: something to check yet? `act` plays out one Check; on a first wrong try it must leave the scene ready again. */
interface Play { has(): boolean; answer(): string; act(correct: boolean, tries: number): Promise<void>; reset(): void }
interface Scene { st: Stage2D; say: Say; hoho: () => Hoho; busy: () => boolean }

function challenge(el: HTMLElement, target: string, build: (s: Scene) => Play & { draw(p: Page): Hoho }): Answer {
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-7', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const say: Say = text => { if (st.alive()) out.textContent = text; }; // Challenge never speaks on its own
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);
  let busy = false, tries = 0, acting = Promise.resolve();
  let pip!: Hoho;
  const play = build({ st, say, hoho: () => pip, busy: () => busy });
  fitted(st, p => { pip = play.draw(p); });
  return {
    getAnswer: () => {
      if (!play.has()) return null;
      const answer = play.answer(), correct = answer === target;
      if (!correct) tries++;
      busy = true;
      say('');
      pip.mood('calm');
      // A first wrong try leaves a second one: unlock once the scene has finished.
      acting = play.act(correct, tries).then(() => { if (!correct && tries < 2) busy = false; });
      return answer;
    },
    hasAnswer: play.has,
    settle: () => acting,
    reset: () => { play.reset(); say(''); pip.mood('calm'); busy = false; },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

/** Choose a stamp and give the shape its skin. */
function giveSkin(el: HTMLElement, q: Find, ctx: ToyContext): Answer {
  return challenge(el, q.target, ({ st, say, hoho, busy }) => {
    const name = bodyName(q.topic, q.target), made: Spot[] = [];
    let current: string | null = null;
    let o: Creature, pads: SVGElement[] = [];
    let win = () => {};
    const paint = () => pads.forEach((e, i) => e.setAttribute('aria-pressed', String(q.pics[i].id === current)));
    const reset = () => { current = null; made.length = 0; o.marks.replaceChildren(); paint(); };
    return {
      draw(p) {
        const { layer, at: onPage, lw, hoho: pip } = page(st, p, '#dff3d8', [400, 370], [440, 280]);
        const sy = p.tall ? 238 : 182;
        win = () => st.win(...onPage(lw / 2, sy - 30), pip);
        o = creature(st, name, lw / 2 - 4, sy, p.tall ? 1.45 : 1.25, layer);
        stamper(o, made, () => {
          if (busy()) return null;
          if (!current) say('Tap a stamp first.');
          return current;
        }, () => ctx.sfx.tick());
        pads = q.pics.map((pic, i) => pad(st, layer, lw / 2 + (i - 1) * 120, p.tall ? 58 : 46, p.tall ? 1.35 : 1.15, pic.id, 'choice', () => {
          if (busy()) return;
          if (current !== pic.id) { made.length = 0; o.marks.replaceChildren(); }
          current = pic.id;
          ctx.sfx.tick();
          paint();
          say(`${MARK[pic.id]}. Now tap the ${name}.`);
        }));
        paint();
        return pip;
      },
      has: () => current !== null && made.length > 0,
      answer: () => current!,
      async act(correct, tries) {
        if (correct) { o.hop(); win(); say(`Yes! ${tex(q.target).feel}`); return; }
        sad(st, hoho());
        say(`Imagine touching a real ${name}. Try another stamp.`);
        if (tries >= 2) return;
        await st.wait(1600);
        reset();
        hoho().mood('calm');
      },
      reset,
    };
  });
}

/** A paper full of marks, drag (or tap) it onto whoever feels like it. */
function whoFeels(el: HTMLElement, q: Name, ctx: ToyContext): Answer {
  return challenge(el, q.target, ({ st, say, hoho, busy }) => {
    const ids = q.options.map(o => o.id);
    let chosen: string | null = null, dragging = false;
    // Set by each drawing.
    let who: (Creature & { button: SVGElement })[] = [], card: ReturnType<typeof sheet>;
    let settle = (_ms?: number) => {}, win = (_i: number) => {};
    const goHome = () => { chosen = null; settle(); };
    function drop(id: string) {
      if (busy()) return;
      chosen = id;
      ctx.sfx.tick();
      settle();
    }
    return {
      draw(p) {
        const { layer, at: onPage, hoho: pip } = page(st, p, '#c9ecf7', [400, 450], [480, 280]);
        // Upright: the three stand under each other. Wide: side by side.
        const spot = (i: number): [number, number] => (p.tall ? [190, 172 + i * 112] : [80 + i * 160, 208]);
        const [bw, bh, k] = p.tall ? [240, 108, 0.85] : [152, 100, 0.6];
        const home: [number, number] = p.tall ? [200, 58] : [240, 60];
        const beside = (i: number): [number, number] => (p.tall ? [336, spot(i)[1]] : [spot(i)[0], spot(i)[1] - 82]);
        who = ids.map((id, i) => {
          const name = bodyName(id, id), o = creature(st, name, ...spot(i), k, layer);
          return Object.assign(o, { button: pickable(st, o, bw, bh, bh / 2 - 12, name, 'choice', () => drop(id)) });
        });
        card = sheet(st, ...home, 116, 82, layer);
        [[-32, -20], [18, -22], [-8, 0], [34, 6], [-30, 22], [14, 24]].forEach(([x, y]) => {
          st.el('g', {}, st.g(x, y, card)).innerHTML = STAMP[q.show.id];
        });
        card.style.cursor = 'grab';
        card.style.touchAction = 'none';
        const paint = () => who.forEach((o, i) => o.button.setAttribute('aria-pressed', String(ids[i] === chosen)));
        const place = () => (chosen === null ? [...home, 1] : [...beside(ids.indexOf(chosen)), 0.6]);
        settle = () => { const [x, y, s] = place(); void st.go(card, x, y, { s }); paint(); };
        win = i => st.win(...onPage(...spot(i)), pip);
        dragging = false;
        card.addEventListener('pointerdown', ev => { if (busy()) return; dragging = true; card.setPointerCapture?.(ev.pointerId); });
        card.addEventListener('pointermove', ev => {
          if (!dragging) return;
          const f = at(layer, ev);
          if (f) st.place(card, f.x, f.y, -4, 0.8);
        });
        const release = (ev: PointerEvent) => {
          if (!dragging) return;
          dragging = false;
          const f = at(layer, ev);
          const hit = f && ids.find((_, i) => Math.abs(f.x - spot(i)[0]) < bw / 2 && Math.abs(f.y - spot(i)[1]) < bh / 2);
          if (hit) drop(hit); else goHome();
        };
        card.addEventListener('pointerup', release);
        card.addEventListener('pointercancel', release);
        const [x, y, s] = place();
        st.place(card, x, y, 0, s);
        paint();
        return pip;
      },
      has: () => chosen !== null,
      answer: () => chosen!,
      async act(correct, tries) {
        if (correct) {
          const i = ids.indexOf(q.target);
          who[i].hop();
          win(i);
          say(`Yes! ${tex(q.target).feel}`);
          return;
        }
        sad(st, hoho());
        say('Look at the marks again. Then think how each one feels.');
        if (tries >= 2) return;
        await st.wait(1600);
        goHome();
        hoho().mood('calm');
      },
      reset: goHome,
    };
  });
}

export function grade2Challenge(el: HTMLElement, q: LineQuestion, ctx: ToyContext): Answer {
  return 'pics' in q ? giveSkin(el, q, ctx) : whoFeels(el, q, ctx);
}
