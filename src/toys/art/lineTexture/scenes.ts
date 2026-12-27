// Line Texture as pop-up book scenes: grade 1 ladybird lines, grade 2 stamped skins (approved mockup phase2-linetexture-popup.html).
// Explore uses the pack's explore examples. Challenge draws the question from the content pack.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore1, Explore2, LineAnswer, LineQuestion } from '../../../packs/art/lineTexture';
import { tex } from '../../../packs/art/lineDraw';
import { button, h } from '../../../ui/dom';
import { L } from '../../math/measureIt/art';
import { chooser, tap } from '../../math/measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../../math/measureIt/stage';
import { sad, type Hoho } from '../../math/mirrorMove/page';

const INK = '#3a2a24';
type Say = (text: string) => void;
type Answer = ChallengeView<LineAnswer>;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

// ---------- paper pieces ----------
function room(st: Stage2D, sky: string) {
  st.el('rect', { width: 400, height: 300, fill: sky });
  st.piece(`<path d="M-10 232 Q100 222 200 232 T410 228 V310 H-10Z" fill="#cfe3a4" ${L}/>`, 0);
  st.el('rect', { width: 400, height: 300, fill: '#fffaf0', opacity: 0.4 });
}
const guide = (st: Stage2D) => st.hohoAt(44, 294, 0.55);
const still = <T extends SVGElement>(e: T) => { e.style.pointerEvents = 'none'; return e; };
/** Makes a picture the button. The chosen one glows in its own shape. */
function pickable(st: Stage2D, o: Piece, w: number, ht: number, dy: number, text: string, role: string, fn: (ev: Event) => void) {
  st.el('rect', { x: -w / 2, y: dy - ht + 12, width: w, height: ht, fill: 'transparent' }, o);
  o.classList.add('tm-pick');
  o.dataset.role = role;
  return tap(o, text, fn) as Piece;
}
function sheet(st: Stage2D, x: number, y: number, w: number, ht: number, parent: Element = st.svg) {
  const o = st.g(x, y, parent), b = st.paper(st.el('g', {}, o));
  st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, rx: 12, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
  return o;
}

// ---------- grade 1: six kinds of line, 220 wide, centred on 0,0 ----------
const PATHS: Record<string, [d: string, dash?: string]> = {
  straight: ['M-110 0 H110'],
  curved: ['M-110 18 Q0 -52 110 18'],
  wavy: ['M-110 0 q13.75 -24 27.5 0 t27.5 0 t27.5 0 t27.5 0 t27.5 0 t27.5 0 t27.5 0 t27.5 0'],
  zigzag: ['M-110 14 L-82 -16 L-55 14 L-27 -16 L0 14 L27 -16 L55 14 L82 -16 L110 14'],
  dotted: ['M-110 0 H110', '1 17'],
  dashed: ['M-110 0 H110', '22 14'],
};
function trail(st: Stage2D, id: string, parent: Element, colour: string) {
  const [d, dash] = PATHS[id];
  const at: Record<string, string | number> = { d, fill: 'none', stroke: colour, 'stroke-width': dash === '1 17' ? 10 : 7, 'stroke-linecap': dash === '22 14' ? 'butt' : 'round', 'stroke-linejoin': 'round' };
  if (dash) at['stroke-dasharray'] = dash;
  return st.el<SVGPathElement>('path', at, parent);
}
function ladybird(st: Stage2D, parent: Element) {
  const o = still(st.g(0, 0, parent)), b = st.paper(st.el('g', {}, o));
  b.innerHTML = `<circle cx="12" r="7" fill="${INK}"/><ellipse rx="13" ry="11" fill="#e8413a" ${L}/><path d="M-13 0 H12" fill="none" ${L}/><circle cx="-4" cy="-5" r="2.6" fill="${INK}"/><circle cx="3" cy="5" r="2.6" fill="${INK}"/>`;
  return o;
}
let clips = 0;
/** The ladybird walks and the line appears behind it. A newer walk in the same holder takes over. */
function walk(st: Stage2D, ctx: ToyContext, holder: Element, id: string, colour = '#2563eb') {
  const clipId = `lt-walk-${++clips}`;
  holder.replaceChildren();
  const rect = st.el('rect', { x: -120, y: -60, width: 0, height: 120 }, st.el('clipPath', { id: clipId }, holder));
  const inner = st.el('g', { 'clip-path': `url(#${clipId})` }, holder);
  inner.dataset.role = 'drawn';
  const path = trail(st, id, inner, colour), bug = ladybird(st, holder);
  // No path measuring (old browser, tests): show the whole line at once.
  if (typeof path.getTotalLength !== 'function' || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    rect.setAttribute('width', '244');
    st.place(bug, 116, 0);
    return Promise.resolve();
  }
  return new Promise<void>(done => {
    const len = path.getTotalLength();
    let start: number | undefined, steps = 0;
    const frame = (now: number) => {
      start ??= now;
      const k = Math.min(1, (now - start) / 1500), p = path.getPointAtLength(len * k), next = path.getPointAtLength(Math.min(len, len * k + 3));
      st.place(bug, p.x, p.y, k < 1 ? Math.atan2(next.y - p.y, next.x - p.x) * 180 / Math.PI : 0);
      rect.setAttribute('width', String(p.x + 122));
      if (Math.floor(k * 8) > steps) { steps++; ctx.sfx.tick(); }
      if (k < 1 && st.alive() && holder.contains(bug)) requestAnimationFrame(frame); else done();
    };
    requestAnimationFrame(frame);
  });
}

/** Things in the world that have that line. */
const THING: Record<string, [name: string, art: string]> = {
  straight: ['ruler', `<rect x="-30" y="-24" width="60" height="16" rx="3" fill="#ffd766" ${L}/><path d="M-20 -24 v7 M-10 -24 v5 M0 -24 v7 M10 -24 v5 M20 -24 v7" fill="none" ${L}/>`],
  curved: ['rainbow', '<path d="M-30 -4 A30 30 0 0 1 30 -4" fill="none" stroke="#e8413a" stroke-width="7"/><path d="M-23 -4 A23 23 0 0 1 23 -4" fill="none" stroke="#ffcf3f" stroke-width="7"/><path d="M-16 -4 A16 16 0 0 1 16 -4" fill="none" stroke="#4fb3ea" stroke-width="7"/>'],
  wavy: ['sea', `<path d="M-30 -22 q8 -12 15 0 t15 0 t15 0 t15 0 V-2 H-30Z" fill="#4fb3ea" ${L}/>`],
  zigzag: ['mountains', `<path d="M-32 -2 L-18 -38 L-6 -16 L8 -42 L32 -2Z" fill="#a9b8d4" ${L}/>`],
  dotted: ['rain', `<path d="M-20 -26 Q-30 -40 -12 -40 Q-6 -52 8 -44 Q28 -46 22 -26Z" fill="#fffdf7" ${L}/><g fill="#2563eb"><circle cx="-14" cy="-17" r="3.5"/><circle cx="0" cy="-12" r="3.5"/><circle cx="14" cy="-17" r="3.5"/><circle cx="-8" cy="-3" r="3.5"/><circle cx="8" cy="-2" r="3.5"/></g>`],
  dashed: ['road', `<path d="M-30 -2 L-14 -40 H14 L30 -2Z" fill="#6b6460" ${L}/><path d="M0 -36 v7 M0 -23 v8 M0 -9 v6" stroke="#fffdf7" stroke-width="4" fill="none"/>`],
};

// ---------- grade 2: marks and the shapes they go on ----------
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
function creature(st: Stage2D, name: string, x: number, y: number, k = 1, parent: Element = st.svg) {
  const o = st.g(x, y, parent), jig = st.el('g', {}, o), c = st.paper(st.el('g', {}, jig)), b = BODY[name], clipId = `lt-body-${++clips}`;
  c.setAttribute('transform', `scale(${k})`);
  c.innerHTML = `<path d="${b.d}" fill="${b.fill}" ${L}/><clipPath id="${clipId}"><path d="${b.d}"/></clipPath><g clip-path="url(#${clipId})" data-role="marks"></g>${b.extra ?? ''}`;
  const marks = c.querySelector<SVGGElement>('[data-role="marks"]')!;
  return Object.assign(o, {
    marks,
    hop() { st.play(jig, [{ translate: '0 0', rotate: '0deg' }, { translate: '0 -16px', rotate: '-4deg' }, { translate: '0 0', rotate: '3deg' }, { translate: '0 0', rotate: '0deg' }], { duration: 500, iterations: 2 }); },
    stamp(mark: string, px: number, py: number) {
      const s = st.el('g', {}, st.g(px, py, marks));
      s.innerHTML = STAMP[mark];
      st.play(s, [{ scale: '1.8', opacity: 0.2 }, { scale: '1', opacity: 1 }], { duration: 180 });
      while (marks.childNodes.length > 60) marks.firstChild?.remove();
    },
  });
}
type Creature = ReturnType<typeof creature>;
/** A stamp with a handle. */
function pad(st: Stage2D, x: number, y: number, id: string, role: string, fn: () => void) {
  const o = st.g(x, y), b = st.paper(st.el('g', { class: 'mi-bob' }, o));
  b.innerHTML = `<rect x="-30" y="-24" width="60" height="44" rx="12" fill="#f3d9a8" ${L}/><rect x="-7" y="-40" width="14" height="18" rx="6" fill="#c99150" ${L}/><g transform="translate(0 -2)">${STAMP[id]}</g>`;
  const e = pickable(st, o, 74, 70, 20, MARK[id], role, fn);
  e.setAttribute('aria-pressed', 'false');
  return e;
}
/** Where on the page a finger is, when the browser can tell. */
function at(st: Stage2D, ev: MouseEvent) {
  const m = st.svg.getScreenCTM?.();
  return m && ev.clientX ? new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()) : null;
}
/** Stamps where the finger is (in shape units). Keyboard users get a spread of spots. */
function stamper(st: Stage2D, ctx: ToyContext, o: Creature, x: number, y: number, press: () => string | null, after?: () => void) {
  const spots = [[-40, -12], [0, -20], [36, -6], [-56, 20], [-12, 14], [30, 26], [-30, 34], [8, -2]];
  let n = 0;
  o.dataset.role = 'paper';
  o.classList.add('tm-pick');
  tap(o, 'Paper shape', ev => {
    const mark = press();
    if (!mark) return;
    const p = at(st, ev as MouseEvent);
    const [px, py] = p ? [p.x - x, p.y - y] : spots[n % spots.length];
    n++;
    o.stamp(mark, px, py);
    ctx.sfx.tick();
    after?.();
  });
}

// ---------- Explore ----------
interface Page { st: Stage2D; ctx: ToyContext; say: Say; pip: Hoho }

/** Grade 1: tap a thing, the ladybird walks its line on the paper. */
function linesExplore({ st, ctx, say, pip }: Page, set: Explore1) {
  sheet(st, 200, 158, 286, 94);
  const art = st.g(200, 158), seen = new Set<string>();
  let busy = false, finished = false;
  Object.keys(THING).forEach((id, i) => {
    const [thing, markup] = THING[id];
    const o = st.g(i < 3 ? 80 + i * 120 : 134 + (i - 3) * 104, i < 3 ? 90 : 284);
    st.paper(st.el('g', {}, st.el('g', { class: 'mi-bob' }, o))).innerHTML = markup;
    pickable(st, o, 76, 62, 0, thing, 'line', () => {
      if (busy) return;
      busy = true;
      say(`${cap(id)}.`);
      void walk(st, ctx, art, id).then(() => {
        busy = false;
        if (!st.alive()) return;
        seen.add(id);
        if (!finished && seen.size === Object.keys(THING).length) {
          finished = true;
          st.win(200, 158, pip);
          ctx.sfx.success();
          ctx.celebrate();
          say(set.done);
        } else say(`${cap(id)} line, like the ${thing}.`);
      });
    });
  });
  say(set.intro);
}

/** Grade 2: pick a stamp, then tap the shape to give it that skin. */
function stampExplore({ st, ctx, say, pip }: Page, set: Explore2) {
  const holder = st.g(0, 0), done = new Set<string>();
  let current = set.marks[0].texture, finished = false;
  const show = () => {
    holder.replaceChildren();
    const texture = current, o = creature(st, bodyName(texture, texture), 196, 206, 1, holder);
    let count = 0;
    stamper(st, ctx, o, 196, 206, () => texture, () => {
      if (++count !== set.need) return;
      done.add(texture);
      o.hop();
      if (!finished && done.size === set.marks.length) {
        finished = true;
        st.win(196, 180, pip);
        ctx.sfx.success();
        ctx.celebrate();
        say(set.done);
      } else say(tex(texture).feel);
    });
    pads.forEach((p, i) => p.setAttribute('aria-pressed', String(set.marks[i].texture === texture)));
  };
  const pads = set.marks.map((m, i) => pad(st, 80 + i * 80, 64, m.texture, 'tick', () => {
    if (m.texture === current) return;
    current = m.texture;
    ctx.sfx.tick();
    say(`${m.name}.`);
    show();
  }));
  show();
  say(set.intro);
}

export function sceneExplore(el: HTMLElement, ctx: ToyContext, set: { 1: Explore1; 2: Explore2 }): View {
  const st = createStage();
  const out = h('p', { class: 'flex-1 text-center font-display font-bold text-lg min-h-14', role: 'verdict' });
  out.setAttribute('aria-live', 'polite');
  const hear = button('🔊', () => { void ctx.speech.speak(out.textContent ?? '').catch(() => {}); }, 'bg-white border-2 border-slate-300 text-xl rounded-full', 'speak');
  hear.setAttribute('aria-label', 'Hear it again');
  let ready = false; // the first line is shown, not spoken
  const say: Say = text => {
    if (!st.alive()) return;
    out.textContent = text;
    if (ready && ctx.autoRead) void ctx.speech.speak(text).catch(() => {});
  };
  room(st, ctx.stage === 1 ? '#c9ecf7' : '#f7efd6');
  const pip = guide(st);
  if (ctx.stage === 1) linesExplore({ st, ctx, say, pip }, set[1]);
  else stampExplore({ st, ctx, say, pip }, set[2]);
  ready = true;
  const root = h('div', { class: 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, st.root, h('div', { class: 'flex items-center gap-2' }, out, hear));
  el.append(root);
  return { destroy: () => { st.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
interface Scene { st: Stage2D; ctx: ToyContext; say: Say; pip: Hoho; busy: () => boolean }
/** `has`: something to check yet? `act` plays out one Check; on a first wrong try it must leave the scene ready again. */
interface Play { has(): boolean; answer(): string; act(correct: boolean, tries: number): Promise<void>; reset(): void }

function challenge(el: HTMLElement, ctx: ToyContext, sky: string, target: string, build: (s: Scene) => Play): Answer {
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const say: Say = text => { if (st.alive()) out.textContent = text; }; // Challenge never speaks on its own
  const root = h('div', { class: 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, st.root, out);
  el.append(root);
  room(st, sky);
  const pip = guide(st);
  let busy = false, tries = 0, acting = Promise.resolve();
  const play = build({ st, ctx, say, pip, busy: () => busy });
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

type Find = Extract<LineQuestion, { pics: unknown }>;
type Name = Extract<LineQuestion, { options: unknown }>;

/** Grade 1: tap the named path; Check sends the ladybird along the chosen one. */
function findPath(el: HTMLElement, q: Find, ctx: ToyContext): Answer {
  return challenge(el, ctx, '#dff3d8', q.target, ({ st, say, pip, busy }) => {
    let ch = chooser(ctx);
    const area = st.el('g'), art = new Map<string, Piece>();
    const draw = () => {
      area.replaceChildren();
      ch = chooser(ctx);
      q.pics.forEach((pic, i) => ch.add(pic.id, pick => {
        const o = st.g(222, 54 + i * 82, area);
        sheet(st, 0, 0, 264, 66, o);
        const line = still(st.g(0, 0, o));
        trail(st, pic.id, line, '#2563eb');
        art.set(pic.id, line);
        return pickable(st, o, 264, 70, 23, `Path ${i + 1}`, 'choice', () => { if (!busy()) pick(); });
      }));
    };
    draw();
    return {
      has: () => ch.get() !== null,
      answer: () => ch.get()!,
      async act(correct) {
        const picked = ch.get()!;
        await walk(st, ctx, art.get(picked)!, picked);
        if (correct) { st.win(222, 54 + q.pics.findIndex(p => p.id === picked) * 82, pip); say(`Yes! That line is ${picked}.`); }
        else { sad(st, pip); say(`That one is ${picked}. Look for the ${q.target} line.`); }
      },
      reset: draw,
    };
  });
}

/** Grade 1: the ladybird walks a line, tap the word for it. */
function nameLine(el: HTMLElement, q: Name, ctx: ToyContext): Answer {
  return challenge(el, ctx, '#f7e4f0', q.target, ({ st, say, pip, busy }) => {
    sheet(st, 200, 96, 286, 120);
    const art = st.g(200, 96);
    void walk(st, ctx, art, q.show.id, '#7c3aed');
    let ch = chooser(ctx);
    const area = st.el('g');
    const draw = () => {
      area.replaceChildren();
      ch = chooser(ctx);
      q.options.forEach((opt, i) => ch.add(opt.id, pick => {
        const o = st.g(142 + i * 102, 244, area), b = st.paper(st.el('g', { class: 'mi-bob' }, o));
        st.el('rect', { x: -44, y: -28, width: 88, height: 56, rx: 14, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
        st.el('text', { y: 7, 'font-size': 19, fill: INK, 'text-anchor': 'middle' }, b, opt.label);
        return pickable(st, o, 92, 60, 18, opt.label, 'choice', () => { if (!busy()) pick(); });
      }));
    };
    draw();
    return {
      has: () => ch.get() !== null,
      answer: () => ch.get()!,
      async act(correct) {
        await walk(st, ctx, art, q.show.id, '#7c3aed');
        if (correct) { st.win(200, 96, pip); say(`Yes! It is a ${q.target} line.`); }
        else { sad(st, pip); say('Watch the ladybird again. How does it move?'); }
      },
      reset: draw,
    };
  });
}

/** Grade 2: choose a stamp and give the shape its skin. */
function giveSkin(el: HTMLElement, q: Find, ctx: ToyContext): Answer {
  return challenge(el, ctx, '#dff3d8', q.target, ({ st, say, pip, busy }) => {
    const name = bodyName(q.topic, q.target), o = creature(st, name, 196, 208);
    let current: string | null = null;
    const paint = () => pads.forEach((p, i) => p.setAttribute('aria-pressed', String(q.pics[i].id === current)));
    const pads = q.pics.map((pic, i) => pad(st, 100 + i * 100, 64, pic.id, 'choice', () => {
      if (busy()) return;
      if (current !== pic.id) o.marks.replaceChildren();
      current = pic.id;
      ctx.sfx.tick();
      paint();
      say(`${MARK[pic.id]}. Now tap the ${name}.`);
    }));
    stamper(st, ctx, o, 196, 208, () => {
      if (busy()) return null;
      if (!current) say('Tap a stamp first.');
      return current;
    });
    const reset = () => { current = null; o.marks.replaceChildren(); paint(); };
    return {
      has: () => current !== null && o.marks.childNodes.length > 0,
      answer: () => current!,
      async act(correct, tries) {
        if (correct) { o.hop(); st.win(196, 180, pip); say(`Yes! ${tex(q.target).feel}`); return; }
        sad(st, pip);
        say(`Imagine touching a real ${name}. Try another stamp.`);
        if (tries >= 2) return;
        await st.wait(1600);
        reset();
        pip.mood('calm');
      },
      reset,
    };
  });
}

/** Grade 2: a paper full of marks, drag (or tap) it onto whoever feels like it. */
function whoFeels(el: HTMLElement, q: Name, ctx: ToyContext): Answer {
  return challenge(el, ctx, '#c9ecf7', q.target, ({ st, say, pip, busy }) => {
    const ids = q.options.map(o => o.id);
    const spot = (i: number): [number, number] => [126 + i * 112, 224];
    let chosen: string | null = null, dragging = false;
    const who = ids.map((id, i) => {
      const [x, y] = spot(i), name = bodyName(id, id);
      const o = creature(st, name, x, y, 0.42);
      return Object.assign(o, { button: pickable(st, o, 104, 66, 26, name, 'choice', () => drop(id)) });
    });
    const home: [number, number] = [200, 76];
    const card = sheet(st, ...home, 116, 82);
    [[-32, -20], [18, -22], [-8, 0], [34, 6], [-30, 22], [14, 24]].forEach(([x, y]) => {
      st.el('g', {}, st.g(x, y, card)).innerHTML = STAMP[q.show.id];
    });
    card.style.cursor = 'grab';
    card.style.touchAction = 'none';
    const paint = () => who.forEach((o, i) => o.setAttribute('aria-pressed', String(ids[i] === chosen)));
    const goHome = () => { chosen = null; paint(); void st.go(card, ...home); };
    function drop(id: string) {
      if (busy()) return;
      chosen = id;
      const [x, y] = spot(ids.indexOf(id));
      void st.go(card, x, y - 64, { s: 0.6 });
      ctx.sfx.tick();
      paint();
    }
    card.addEventListener('pointerdown', ev => { if (busy()) return; dragging = true; card.setPointerCapture?.(ev.pointerId); });
    card.addEventListener('pointermove', ev => {
      if (!dragging) return;
      const p = at(st, ev);
      if (p) st.place(card, p.x, p.y, -4, 0.8);
    });
    const release = (ev: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      const p = at(st, ev);
      const hit = p && ids.find((_, i) => Math.abs(p.x - spot(i)[0]) < 56 && p.y > 130);
      if (hit) drop(hit); else goHome();
    };
    card.addEventListener('pointerup', release);
    card.addEventListener('pointercancel', release);
    paint();
    return {
      has: () => chosen !== null,
      answer: () => chosen!,
      async act(correct, tries) {
        if (correct) {
          const i = ids.indexOf(q.target);
          who[i].hop();
          st.win(spot(i)[0], 200, pip);
          say(`Yes! ${tex(q.target).feel}`);
          return;
        }
        sad(st, pip);
        say('Look at the marks again. Then think how each one feels.');
        if (tries >= 2) return;
        await st.wait(1600);
        goHome();
        pip.mood('calm');
      },
      reset: goHome,
    };
  });
}

export function sceneChallenge(el: HTMLElement, q: LineQuestion, ctx: ToyContext): Answer {
  if ('pics' in q) return q.kind === 'find' ? findPath(el, q, ctx) : giveSkin(el, q, ctx);
  return q.kind === 'name' ? nameLine(el, q, ctx) : whoFeels(el, q, ctx);
}
