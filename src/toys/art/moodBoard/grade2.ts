// Grade 2 in mode main: the same pop-up pictures, laid out to the shape of the screen. Every drawing is
// made again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore2, MoodBoardAnswer, MoodBoardQuestion } from '../../../packs/art/moodBoard';
import { button, h } from '../../../ui/dom';
import { L, friend } from '../../math/measureIt/art';
import { fitted } from '../../math/measureIt/grade1';
import { createStage, type Piece, type Stage2D } from '../../math/measureIt/stage';
import { sad } from '../../math/mirrorMove/page';
import { guide } from '../../math/patterns/grade1';
import { big, room } from './grade1';
import { IDEA, art, card, label, only, popUp, press } from './scenes';

const INK = '#3a2a24';
type Kind<K> = Extract<MoodBoardQuestion, { kind: K }>;
type Answer = ChallengeView<MoodBoardAnswer>;

const rnd = (n: number) => Math.floor(Math.random() * n);
/** "🏠 House" → "House", "🐱 torn paper" → "torn paper". */
const words = (text: string) => text.slice(text.indexOf(' ') + 1);

// ---------- one outline per idea, made in different ways ----------
const IDEA_OF: Record<string, string> = { '🐱': 'cat', '🏠': 'house', '🌳': 'tree', '🚗': 'car', '🦋': 'butterfly', '🍎': 'apple' };
let clips = 0;
function made(st: Stage2D, parent: Element, id: string, way: string): SVGElement {
  const [fill, d, extra] = IDEA[id], o = st.el('g', { class: 'mi-pop' }, parent), k = `mb-cp${++clips}`;
  const clip = `<clipPath id="${k}"><path d="${d}"/></clipPath>`;
  const ways: Record<string, () => string> = {
    paint: () => `<path d="${d}" fill="${fill}" ${L}/>${clip}<path clip-path="url(#${k})" d="M-34 -12 Q0 -26 34 -8 M-34 8 Q0 -4 34 14" fill="none" stroke="#fff" opacity=".45" stroke-width="7" stroke-linecap="round"/>${extra}`,
    clay: () => `<path d="${d}" fill="${fill}" stroke="${fill}" stroke-width="12" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${INK}" opacity=".25" stroke-width="3" transform="translate(1 3) scale(.93)"/><g fill="#fff" opacity=".35"><ellipse cx="-12" cy="-10" rx="8" ry="5"/><circle cx="10" cy="14" r="4"/></g>${extra}`,
    'torn paper': () => `${clip}<path d="${d}" fill="#fffdf7" stroke="#fffdf7" stroke-width="7" stroke-dasharray="4 3"/><g clip-path="url(#${k})"><path d="M-40 -40 H4 L-6 -14 L8 8 L-4 40 H-40Z" fill="${fill}"/><path d="M4 -40 H40 V6 L18 0 L8 8 L-6 -14Z" fill="#ffd23f"/><path d="M8 8 L18 0 L40 6 V40 H-4Z" fill="#4fb3ea"/></g>${extra}`,
    printing: () => `<g transform="translate(5 4)" opacity=".3"><path d="${d}" fill="${fill}"/></g>${clip}<path d="${d}" fill="${fill}" opacity=".85"/><g clip-path="url(#${k})" fill="#fffdf7">${Array.from({ length: 30 }, (_, i) => `<circle cx="${-30 + (i % 6) * 12 + (Math.floor(i / 6) % 2) * 6}" cy="${-28 + Math.floor(i / 6) * 13}" r="2.2"/>`).join('')}</g>${extra}`,
    chalk: () => `<rect x="-42" y="-36" width="84" height="72" rx="6" fill="#2f4a42"/><path d="${d}" fill="none" stroke="#f5f1e4" stroke-width="3.5" stroke-dasharray="9 3" stroke-linecap="round"/><g style="filter:invert(.92)">${extra.replace(/fill="#fff1d8"/g, 'fill="none"')}</g>`,
    line: () => `<path d="${d}" fill="#fffdf7" ${L}/>${extra}`,
  };
  o.innerHTML = ways[way]();
  return o;
}
/** `made` at its own place and size. */
function drawing(st: Stage2D, parent: Element, id: string, way: string, x = 0, y = 0, k = 2) {
  const holder = st.g(x, y, parent);
  st.place(holder, x, y, 0, k);
  return made(st, holder, id, way);
}
const TOOL: Record<string, string> = {
  Idea: `<path d="M-9 12 C-9 4 -20 -2 -20 -14 C-20 -26 -10 -32 0 -32 C10 -32 20 -26 20 -14 C20 -2 9 4 9 12Z" fill="#ffd23f" ${L}/><path d="M-8 18 H8 M-6 25 H6" fill="none" ${L}/>`,
  Sketch: `<path d="M-22 22 L-18 8 L14 -26 L26 -15 L-7 20Z" fill="#ffcf3f" ${L}/><path d="M-22 22 L-18 8 L-7 20Z" fill="#f3d9a8" ${L}/><path d="M9 -21 L21 -10" fill="none" ${L}/>`,
  Colour: `<path d="M20 -28 L28 -20 L2 8 L-7 0Z" fill="#8a5a34" ${L}/><path d="M-7 0 L2 8 C-2 26 -18 24 -28 24 C-20 16 -22 2 -7 0Z" fill="#e8413a" ${L}/>`,
  Show: `<rect x="-28" y="-26" width="56" height="52" rx="5" fill="#d9a441" ${L}/><rect x="-18" y="-16" width="36" height="32" fill="#fffdf7" ${L}/><path d="M-14 12 L-4 -2 L3 8 L8 2 L15 12Z" fill="#62c24c"/>`,
};

// ---------- Explore ----------
/** Puts the line on screen and, with auto-read on, says it. Settles when the voice has finished. */
type Say = (text: string) => Promise<void>;
type Page = Parameters<Parameters<typeof fitted>[1]>[0];
/** Paints one tab from what the child did so far. */
type Paint = (p: Page) => void;
type Build = (st: Stage2D, ctx: ToyContext, say: Say) => Paint;

/** Tap the four tools in order to plan a fish picture. */
function plan(set: Explore2): Build {
  return (st, ctx, say) => {
    let step = 0, busy = false, turn = 0;
    let tools: Piece[] = [], work!: Piece, finish: (moving: boolean) => void = () => {};
    let cheer: () => void = () => {};
    const bubble = (moving: boolean) => {
      const t = st.g(-10, -4, work);
      t.innerHTML = '<g class="mi-pop"><ellipse rx="74" ry="52" fill="#fff" stroke="#8a8fb0" stroke-width="2.5"/><circle cx="-62" cy="52" r="10" fill="#fff" stroke="#8a8fb0"/><circle cx="-80" cy="70" r="6" fill="#fff" stroke="#8a8fb0"/></g>';
      st.paper(t.firstElementChild as SVGElement);
      st.el('path', { d: IDEA.fish[1], fill: 'none', stroke: '#8a8fb0', 'stroke-width': 3.5, 'stroke-dasharray': '9 3' }, t);
      if (moving) popUp(st, t.firstElementChild!);
    };
    async function sketch() {
      work.replaceChildren();
      const path = drawing(st, work, 'fish', 'line').querySelector<SVGPathElement>('path')!;
      const length = path.getTotalLength?.() ?? 300;
      st.play(path, [{ strokeDasharray: `${length}`, strokeDashoffset: length }, { strokeDasharray: `${length}`, strokeDashoffset: 0 }], { duration: 1400 });
      const pen = art(st, work, TOOL.Sketch, -50, 0, 0.8);
      await st.go(pen, 10, -40, { ms: 450, ease: 'linear' });
      await st.go(pen, 60, 10, { ms: 450, ease: 'linear' });
      await st.go(pen, -30, 30, { ms: 450, ease: 'linear' });
      pen.remove();
    }
    async function colour() {
      st.play(drawing(st, work, 'fish', 'paint'), [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }], { duration: 1000 });
      const brush = art(st, work, TOOL.Colour, -70, 6, 0.9);
      await st.go(brush, 80, 0, { ms: 1000, ease: 'linear' });
      brush.remove();
    }
    async function run(i: number) {
      if (busy) return;
      if (i < step) return void say(set.steps[i].fact);
      if (i > step) return void say(set.notYet);
      busy = true;
      step++;
      const mine = turn;
      press(tools[i], true);
      ctx.sfx.tick();
      const name = set.steps[i].name;
      if (name === 'Idea') bubble(true);
      if (name === 'Sketch') await sketch();
      if (name === 'Colour') await colour();
      busy = false;
      if (!st.alive()) return;
      if (step < set.steps.length) return void say(set.steps[i].fact);
      if (mine === turn) finish(true);
      // The cheer comes after the voice.
      void say(`${set.steps[i].fact} ${set.done}`).then(() => {
        if (!st.alive()) return;
        cheer();
        ctx.sfx.success();
        ctx.celebrate();
      });
    }
    return p => {
      turn++;
      const tall = p.tall;
      const { layer, at } = tall ? room(st, p, '#c9ecf7', 360, 440, 6) : room(st, p, '#c9ecf7', 500, 230, 80);
      const [cx, cy, k] = tall ? [180, 118, 1.2] : [170, 112, 1];
      const easel = st.g(cx, cy, layer);
      st.place(easel, cx, cy, 0, k);
      card(st, easel, 210, 160);
      const hang = st.g(0, 0, easel);
      work = st.g(0, 0, easel);
      tools = set.steps.map((s, i) => big(st, layer,
        ...(tall ? [110 + (i % 2) * 140, 280 + (i >> 1) * 104, 1.5] : [380 + (i % 2) * 82, 74 + (i >> 1) * 88, 1.2]) as [number, number, number],
        66, 66, s.name, 'next', () => { void run(i); }, b => { card(st, b, 60, 60); art(st, b, TOOL[s.name], 0, 0, 0.85); }));
      finish = moving => {
        const framed = art(st, hang, `<rect x="-112" y="-86" width="224" height="172" rx="10" fill="#d9a441" ${L}/><rect x="-94" y="-70" width="188" height="140" rx="4" fill="#fffdf7" ${L}/>`);
        if (moving) popUp(st, framed.b);
        ['Dog', 'Cat'].forEach((who, n) => {
          const mate = art(st, layer, friend(who, 'happy', 0.34), n ? (tall ? 332 : 306) : (tall ? 28 : 34), tall ? 224 : 210);
          if (moving) popUp(st, mate.b, 200 + n * 200);
        });
      };
      const pip = guide(st, p);
      cheer = () => st.win(...at(cx, cy), pip);
      tools.forEach((o, i) => press(o, i < step));
      if (step === 1) bubble(false);
      else if (step > 1) drawing(st, work, 'fish', step === 2 ? 'line' : 'paint');
      if (step === set.steps.length) finish(false);
    };
  };
}

/** The same fish, made new ways. */
function ways(set: Explore2): Build {
  return (st, ctx, say) => {
    let chosen: number | null = null, finished = false;
    const seen = new Set<string>();
    return p => {
      const tall = p.tall;
      const { layer, at } = tall ? room(st, p, '#f7e4f0', 360, 400, 6) : room(st, p, '#f7e4f0', 360, 290, 80);
      const [cx, cy, k] = tall ? [180, 120, 1.3] : [180, 96, 1.1];
      const easel = st.g(cx, cy, layer);
      st.place(easel, cx, cy, 0, k);
      card(st, easel, 210, 160);
      const work = st.g(0, 0, easel);
      drawing(st, work, 'fish', chosen === null ? 'paint' : set.ways[chosen].name);
      const pip = guide(st, p);
      function make(name: string) {
        work.replaceChildren();
        const fish = drawing(st, work, 'fish', name);
        if (name === 'clay') {
          st.play(fish, [{ scale: '.2 .2', opacity: 0.3 }, { scale: '1.25 .7' }, { scale: '.85 1.15' }, { scale: '1 1' }], { duration: 900 });
          for (let n = 0; n < 6; n++) {
            const d = st.g(rnd(2) ? -180 : 180, rnd(160) - 80, work);
            st.el('circle', { r: 11, fill: '#ff8a3c' }, d);
            void st.go(d, 0, 0, { ms: 500, delay: n * 40 }).then(() => d.remove());
          }
        }
        if (name === 'torn paper') {
          for (let n = 0; n < 12; n++) {
            const d = st.g(rnd(300) - 150, rnd(200) - 100, work);
            st.el('path', { d: 'M-9 -7 L8 -9 L5 8 L-6 6Z', fill: ['#ff8a3c', '#ffd23f', '#4fb3ea'][n % 3], stroke: '#fff', 'stroke-width': 2 }, d);
            void st.go(d, rnd(80) - 40, rnd(50) - 25, { r: rnd(360), ms: 700, delay: n * 40 }).then(() => d.remove());
          }
        }
        if (name === 'printing') {
          const block = art(st, work, `<rect x="-44" y="-18" width="88" height="36" rx="10" fill="#c99150" ${L}/><path d="M0 -18 V-40" stroke="#8a5a34" stroke-width="14" stroke-linecap="round"/>`, 0, -140);
          st.play(fish, [{ opacity: 0 }, { opacity: 0 }, { opacity: 1 }], { duration: 600 });
          void st.go(block, 0, 0, { ms: 400, ease: 'ease-in' }).then(() => st.go(block, 0, -170, { ms: 400 })).then(() => block.remove());
        }
      }
      const all: Piece[] = set.ways.map((way, i) => big(st, layer,
        ...(tall ? [64 + i * 116, 325, 1.4] : [66 + i * 114, 238, 1.25]) as [number, number, number],
        80, 68, way.name, 'choice', () => {
          ctx.sfx.tick();
          chosen = i;
          only(all, i);
          make(way.name);
          seen.add(way.name);
          if (seen.size < set.ways.length) return void say(way.fact);
          const voice = say(`${way.fact} ${set.waysDone}`);
          if (finished) return;
          finished = true;
          // The cheer comes after the voice.
          void voice.then(() => {
            if (!st.alive()) return;
            st.win(...at(cx, cy), pip);
            ctx.sfx.success();
            ctx.celebrate();
          });
        }, b => {
          card(st, b, 76, 64);
          drawing(st, b, 'fish', way.name, 0, -6, 0.7);
          label(st, b, 27, way.name, 12);
        }));
      if (chosen !== null) only(all, chosen);
    };
  };
}

export function grade2Explore(el: HTMLElement, ctx: ToyContext, set: Explore2): View {
  const topics: [name: string, hello: string, build: Build][] = [['Plan', set.intro, plan(set)], ['New ways', set.waysIntro, ways(set)]];
  // Room for two lines when upright, so a longer line does not shrink the picture.
  const out = h('p', { class: 'text-center font-display font-bold text-lg portrait:!min-h-[3.4em]', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'mi-page' });
  let st: Stage2D | undefined;
  const tabs = topics.map(([name], i) => button(name, () => { ctx.sfx.tick(); show(i); },
    'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2 aria-pressed:bg-slate-800 aria-pressed:text-white', 'scene-topic'));
  /** Opening a tab, also the open one, starts its picture again. */
  function show(topic: number) {
    st?.destroy();
    const page = st = createStage();
    holder.replaceChildren(page.root);
    tabs.forEach((b, i) => press(b, i === topic));
    const say: Say = text => {
      if (!page.alive()) return Promise.resolve();
      out.textContent = text;
      return ctx.autoRead ? ctx.speech.speak(text).catch(() => {}) : Promise.resolve();
    };
    const [, hello, build] = topics[topic];
    void say(hello);
    fitted(page, build(page, ctx, say));
  }
  const tabRow = h('div', { class: 'mi-tabs grid gap-2' }, ...tabs);
  tabRow.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, tabRow, holder, out, h('div', { class: 'mi-tools' })));
  el.append(root);
  show(0);
  return { destroy: () => { st?.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
/** What the child did is kept outside the drawing. `got`: card per slot (plan) or chosen cards (ways). */
interface Game { got: (number | null)[]; busy: boolean; solved: boolean; missed: boolean }
/** Set by each drawing: move the cards to match the game, and celebrate. */
interface Scene { lay(): void; cheer(moving: boolean): Promise<void> | void }

function challenge(el: HTMLElement, q: Kind<'plan' | 'ways'>, sky: string, start: (number | null)[],
  has: (g: Game) => boolean, answer: (g: Game) => string[], right: (a: string[]) => boolean,
  build: (st: Stage2D, p: Page, game: Game, pip: () => ReturnType<typeof guide>) => Scene): Answer {
  const game: Game = { got: [...start], busy: false, solved: false, missed: false };
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-7 portrait:min-h-14', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const say = (text: string) => { if (st.alive()) out.textContent = text; }; // Challenge never speaks on its own
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);
  let scene!: Scene, pip!: ReturnType<typeof guide>;
  fitted(st, p => {
    scene = build(st, p, game, () => pip);
    pip = guide(st, p);
    if (game.solved) void scene.cheer(false);
    if (game.missed) pip.mood('hmm');
  });
  const clear = () => { game.got = [...start]; game.missed = false; scene.lay(); pip.mood('calm'); };
  let tries = 0, acting = Promise.resolve();
  /** A first wrong try leaves the picture ready for a second one. */
  async function act(correct: boolean) {
    if (correct) {
      game.solved = true; // a redraw from here on shows the finished picture
      await scene.cheer(true);
      if (!st.alive()) return;
      say(`Yes! ${q.note}`);
      return;
    }
    game.missed = true;
    sad(st, pip);
    say(q.tip);
    if (tries >= 2) return;
    await st.wait(1400);
    if (!st.alive()) return;
    clear();
    game.busy = false;
  }
  return {
    getAnswer: () => {
      if (!has(game)) return null;
      const given = answer(game), correct = right(given);
      if (!correct) tries++;
      game.busy = true;
      say('');
      pip.mood('calm');
      acting = act(correct);
      return given;
    },
    hasAnswer: () => has(game),
    settle: () => acting,
    reset: () => { game.solved = false; clear(); say(''); game.busy = false; },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

/** Put the four planning steps on the line. */
function planLine(el: HTMLElement, q: Kind<'plan'>, ctx: ToyContext): Answer {
  const idea = IDEA_OF[q.emoji];
  return challenge(el, q, '#dff3d8', [null, null, null, null], g => !g.got.includes(null),
    g => g.got.map(i => q.tiles[i!]), a => a.join() === q.order.join(),
    (st, p, game, pip) => {
      const tall = p.tall;
      const size: [number, number] = tall ? [360, 450] : [470, 275];
      const { layer, at } = room(st, p, '#dff3d8', ...size, tall ? 6 : 80);
      const [bx, by, bk] = tall ? [180, 62, 1.3] : [46, 86, 1];
      const bubble = st.g(bx, by, layer);
      st.place(bubble, bx, by, 0, bk);
      card(st, bubble, 84, 80);
      made(st, bubble, idea, 'line');
      const xs = tall ? [48, 136, 224, 312] : [142, 228, 314, 400];
      const [sy, sk] = tall ? [176, 1.2] : [86, 1.15];
      st.el('path', { d: `M${xs[0] - 40} ${sy - 46} Q${(xs[0] + xs[3]) / 2} ${sy - 20} ${xs[3] + 40} ${sy - 48}`, fill: 'none', stroke: '#8a5a34', 'stroke-width': 4 }, layer);
      xs.forEach((x, i) => {
        st.el('rect', { x: x - 32 * sk, y: sy - 36 * sk, width: 64 * sk, height: 72 * sk, rx: 10, fill: '#fffdf7', stroke: '#b79b72', 'stroke-width': 2.5, 'stroke-dasharray': '6 6' }, layer);
        st.el('text', { x, y: sy + 36 * sk + 22, 'font-size': 18, fill: INK }, layer, i + 1);
      });
      const home = (i: number): [number, number, number] => (tall ? [110 + (i % 2) * 140, 296 + (i >> 1) * 104, 1.3] : [xs[i], 218, 1.2]);
      const spot = (i: number): [number, number, number] => {
        const s = game.got.indexOf(i);
        return s < 0 ? home(i) : [xs[s], sy, sk];
      };
      const lay = () => cards.forEach((o, i) => { const [x, y, s] = spot(i); void st.go(o, x, y, { s, ms: 400 }); });
      const cards: Piece[] = q.tiles.map((tile, i) => {
        const o = big(st, layer, ...spot(i), 66, 76, words(tile), 'choice', () => {
          if (game.busy) return;
          const s = game.got.indexOf(i);
          ctx.sfx.tick();
          game.got[s >= 0 ? s : game.got.indexOf(null)] = s >= 0 ? null : i;
          lay();
        }, b => { card(st, b, 62, 72); art(st, b, TOOL[words(tile)], 0, -8, 0.75); label(st, b, 30, words(tile)); });
        o.removeAttribute('aria-pressed');
        return o;
      });
      return {
        lay,
        async cheer(moving) {
          if (moving) {
            game.got.forEach((i, n) => st.play(cards[i!].firstElementChild!, [{ rotate: '-12deg' }, { rotate: '10deg' }, { rotate: '0deg' }], { duration: 500, delay: n * 350 }));
            await st.wait(1500);
            if (!st.alive()) return;
          }
          const painted = made(st, bubble, idea, 'paint');
          if (!moving) return;
          popUp(st, painted);
          st.win(...at(bx, by), pip());
        },
      };
    });
}

/** Three ways to try the same idea. */
function pickWays(el: HTMLElement, q: Kind<'ways'>, ctx: ToyContext): Answer {
  return challenge(el, q, '#c9ecf7', [], g => g.got.length === 3,
    g => g.got.map(i => q.tiles[i!]), a => a.length === q.order.length && q.order.every(x => a.includes(x)),
    (st, p, game, pip) => {
      const tall = p.tall;
      const size: [number, number] = tall ? [360, 430] : [460, 260];
      const { layer, at } = room(st, p, '#c9ecf7', ...size, tall ? 6 : 80);
      const [tx, ty, tk] = tall ? [190, 60, 1.1] : [240, 54, 1];
      const think = st.g(tx, ty, layer);
      st.place(think, tx, ty, 0, tk);
      think.innerHTML = `<ellipse rx="66" ry="48" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="-78" cy="34" r="8" fill="#fff"/><circle cx="-100" cy="48" r="5" fill="#fff"/>`;
      made(st, think, IDEA_OF[q.emoji], 'line');
      const lay = () => cards.forEach((o, i) => press(o, game.got.includes(i)));
      const cards: Piece[] = q.tiles.map((tile, i) => {
        const idea = IDEA_OF[tile.slice(0, tile.indexOf(' '))], way = words(tile);
        return big(st, layer,
          ...(tall ? [102 + (i % 2) * 156, 196 + (i >> 1) * 140, 1.25] : [59 + i * 114, 188, 1.25]) as [number, number, number],
          82, 106, `${idea}, ${way}`, 'choice', () => {
            if (game.busy) return;
            const k = game.got.indexOf(i);
            if (k >= 0) game.got.splice(k, 1);
            else { game.got.push(i); if (game.got.length > 3) game.got.shift(); }
            ctx.sfx.tick();
            lay();
          }, b => {
            card(st, b, 80, 104);
            drawing(st, b, idea, way, 0, -10, 0.82);
            label(st, b, 43, way);
          });
      });
      lay();
      return {
        lay,
        cheer(moving) {
          if (!moving) return;
          game.got.forEach((i, k) => st.play(cards[i!].firstElementChild!, [{ translate: '0 0' }, { translate: '0 -18px' }, { translate: '0 0' }], { duration: 450, delay: k * 200 }));
          st.win(...at(tx, ty), pip());
        },
      };
    });
}

export function grade2Challenge(el: HTMLElement, q: Kind<'plan' | 'ways'>, ctx: ToyContext): Answer {
  return q.kind === 'plan' ? planLine(el, q as Kind<'plan'>, ctx) : pickWays(el, q as Kind<'ways'>, ctx);
}
