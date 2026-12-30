// Grade 1 in mode main (grade 2 shares its frame, see grade2.ts): the room takes the shape of the screen. Every drawing is made again from
// what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { TimeQuestion } from '../../../packs/math/timeTrip';
import { button, h } from '../../../ui/dom';
import { L, friend } from '../measureIt/art';
import { fitted } from '../measureIt/grade1';
import { createStage, type Stage2D } from '../measureIt/stage';
import { paper, popUp, shake, thing, word } from '../clock/scenes';
import { sad } from '../mirrorMove/page';
import { guide, scene } from '../patterns/grade1';
import { SEG, actPic, card, caterpillar, dayPic, itemFace, ring, ringAt, showSpeed, tileFace, wrap } from './scenes';
import { DAYS, DAY_EVENTS, MONTHS, sortKey } from './words';

export type Page = Parameters<Parameters<typeof fitted>[1]>[0];
type Say = (text: string) => void;

const WHITE = '#fffdf7', GOLD = '#ffcf3f', GREEN = '#62c24c', PICKED = '#bbf7d0';
const PEACH = '#ffe0c2', CREAM = '#fdeccd', BLUE_SKY = '#c9ecf7', PALE_GREEN = '#dff3d8';
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const lit = (all: Element[], i: number) => all.forEach((e, k) => e.setAttribute('aria-pressed', String(k === i)));
const flash = (st: Stage2D, e: Element) => st.play(e, [{ scale: '1' }, { scale: '1.18' }, { scale: '1' }], { duration: 380 });
/** A group that puts the point (cx, cy) of a drawing on (x, y), k times as large. */
const move = (st: Stage2D, layer: Element, cx: number, cy: number, x: number, y: number, k: number) =>
  st.el('g', { transform: `translate(${x - cx * k} ${y - cy * k}) scale(${k})` }, layer);
/** The caterpillar (the days) and the ring (the months), as large as the room allows. */
const weekGroup = (st: Stage2D, p: Page, layer: Element) => p.tall ? move(st, layer, 180, 219, 194, 240, 1.15) : move(st, layer, 180, 199, 300, 135, 1.2);
export const yearGroup = (st: Stage2D, p: Page, layer: Element) => p.tall ? move(st, layer, 200, 238, 194, 230, 1.2) : move(st, layer, 200, 238, 300, 135, 0.84);

// ---------- Explore ----------
export interface Play { st: Stage2D; p: Page; say: Say; ctx: ToyContext }
export interface Topic<S> { name: string; hello: string; start: () => S; draw: (play: Play, s: S) => void }

/** A part of my day, with what comes before and after. */
const myDay: Topic<{ at: number }> = {
  name: 'My day', hello: 'Tap a picture of my day.', start: () => ({ at: -1 }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, PEACH, 290, 170);
    const sky = st.el('rect', p.tall ? { x: 8, y: 4, width: 372, height: 156, rx: 18 } : { x: 60, y: 0, width: 480, height: 82, rx: 18 }, layer);
    sky.setAttribute('stroke', '#3a2a24');
    sky.setAttribute('stroke-width', '2.5');
    const SKY = [PEACH, CREAM, '#cdeafb', '#cdeafb', '#e3f1da', '#f9d2b8', '#b9b4e8'];
    const arc = DAY_EVENTS.map((_, i): [number, number] => {
      const t = i / (DAY_EVENTS.length - 1);
      return p.tall ? [44 + 300 * t, 130 - 340 * t * (1 - t)] : [100 + 400 * t, 58 - 150 * t * (1 - t)];
    });
    const sun = st.g(...arc[Math.max(0, s.at)], layer), body = st.paper(st.el('g', {}, sun));
    const show = st.el('g', {}, layer);
    const light = () => {
      const i = Math.max(0, s.at);
      sky.setAttribute('fill', SKY[i]);
      body.innerHTML = i === DAY_EVENTS.length - 1
        ? `<path d="M6 -20A21 21 0 1 0 20 10A16 16 0 0 1 6 -20Z" fill="#ffd766" ${L}/>`
        : `<circle r="18" fill="#ffcf3f" ${L}/>`;
    };
    const cards = () => {
      show.replaceChildren();
      const i = s.at;
      if (i < 0) return;
      const [cx, y, gap] = p.tall ? [194, 230, 122] : [300, 126, 120];
      [i - 1, i, i + 1].forEach((j, k) => {
        if (j < 0 || j >= DAY_EVENTS.length) return;
        const o = st.g(cx + (k - 1) * gap, y, show), now = j === i;
        const face = paper(st, 0, 0, now ? 108 : 84, now ? 80 : 66, now ? PICKED : WHITE, o);
        dayPic(st, DAY_EVENTS[j].say, o, now ? 1.2 : 0.9);
        popUp(st, face);
      });
    };
    const picks: Element[] = DAY_EVENTS.map(({ say: name }, i) => {
      const x = p.tall ? (i < 4 ? 50 + i * 96 : 98 + (i - 4) * 96) : 45 + i * 85;
      const y = p.tall ? (i < 4 ? 336 : 416) : 214;
      return card(st, x, y, p.tall ? 94 : 84, p.tall ? 76 : 72, name, () => {
        s.at = i;
        ctx.sfx.tick();
        lit(picks, i);
        light();
        void st.go(sun, ...arc[i], { ms: 700 });
        cards();
        say([i < DAY_EVENTS.length - 1 && `We ${name} before we ${DAY_EVENTS[i + 1].say}.`, i > 0 && `We ${name} after we ${DAY_EVENTS[i - 1].say}.`].filter(Boolean).join(' '));
      }, o => dayPic(st, name, o, 0.9), layer);
    });
    lit(picks, s.at);
    light();
    cards();
  },
};

/** Today, yesterday and tomorrow on the caterpillar. */
const week: Topic<{ day: number }> = {
  name: 'Week', hello: 'Tap a day. That day is today.', start: () => ({ day: -1 }),
  draw({ st, p, say, ctx }, s) {
    const g = weekGroup(st, p, scene(st, p, PALE_GREEN, 290, 150));
    const tags = st.el('g', {}, g);
    const mark = (i: number) => {
      tags.replaceChildren();
      lit(segs, i);
      ([[(i + 6) % 7, 'yesterday', GOLD], [i, 'today', PICKED], [(i + 1) % 7, 'tomorrow', '#cdeafb']] as const).forEach(([j, text, fill], k) => {
        const o = st.g(SEG[j][0], SEG[j][1] - 50, tags);
        o.classList.add('mi-ghost');
        const face = paper(st, 0, 0, 78, 24, fill, o, 10);
        word(st, 0, 5, text, 14, o);
        popUp(st, face);
        if (k) st.play(segs[j], [{ translate: '0 0' }, { translate: '0 -12px' }, { translate: '0 0' }], { duration: 360, delay: k * 180 });
      });
    };
    const segs: Element[] = caterpillar(st, i => {
      s.day = i;
      ctx.sfx.tick();
      mark(i);
      say(`Today is ${DAYS[i]}. Yesterday was ${DAYS[(i + 6) % 7]}. Tomorrow is ${DAYS[(i + 1) % 7]}.`);
    }, g);
    g.append(tags); // the labels sit on top of the caterpillar
    if (s.day >= 0) mark(s.day);
  },
};

/** Walk round the months. */
const year: Topic<{ month: number }> = {
  name: 'Months', hello: 'The months go round. Tap one.', start: () => ({ month: -1 }),
  draw({ st, p, say, ctx }, s) {
    const g = yearGroup(st, p, scene(st, p, CREAM, 390, 170));
    const near = (i: number) => [(i + 11) % 12, i, (i + 1) % 12];
    const spot = (i: number): [number, number] => {
      const [x, y] = ringAt(i);
      return [200 + (x - 200) * 0.45, 268 + (y - 238) * 0.45];
    };
    const dog = st.g(...(s.month < 0 ? [200, 268] as [number, number] : spot(s.month)), g);
    dog.classList.add('mi-ghost');
    st.el('g', { class: 'mi-bob' }, dog).innerHTML = friend('Dog', 'calm', 0.34);
    const caption = word(st, 200, 190, '', 20, g);
    const name = (i: number) => { caption.textContent = near(i).map(j => MONTHS[j].name.slice(0, 3)).join(' ➜ '); };
    const months: Element[] = ring(st, i => {
      s.month = i;
      const [before, , after] = near(i);
      ctx.sfx.tick();
      lit(months, i);
      void st.go(dog, ...spot(i), { ms: 600 });
      near(i).forEach((j, k) => void st.wait(k * 300).then(() => flash(st, months[j])));
      name(i);
      say(`${MONTHS[i].name} comes after ${MONTHS[before].name} and before ${MONTHS[after].name}.`);
    }, g);
    if (s.month >= 0) { lit(months, s.month); name(s.month); }
  },
};

/** The picture in the window really moves at that speed. */
const howLong: Topic<{ at: number }> = {
  name: 'How long', hello: 'Tap a picture. Watch how long it takes.', start: () => ({ at: -1 }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, BLUE_SKY, 290, 170);
    const [cx, cy, w, ht] = p.tall ? [194, 140, 360, 250] : [300, 80, 420, 156];
    paper(st, cx, cy, w, ht, WHITE, layer, 20);
    const caption = word(st, cx, cy - ht / 2 + 24, '', 20, layer);
    const show = st.el('g', {}, layer);
    const list = [['clap your hands', 'seconds'], ['brush your teeth', 'minutes'], ['a long film', 'hours'], ['a beach holiday', 'days'], ['the school holidays', 'weeks']];
    const open = (i: number) => {
      show.replaceChildren();
      lit(picks, i);
      showSpeed(st, i, st.g(cx, cy + 12, show));
      caption.textContent = `${cap(list[i][0])}: ${list[i][1]}`;
    };
    const picks: Element[] = list.map(([name, unit], i) => {
      const x = p.tall ? (i < 3 ? 66 + i * 128 : 130 + (i - 3) * 128) : 80 + i * 110;
      const y = p.tall ? (i < 3 ? 320 : 414) : 218;
      return card(st, x, y, p.tall ? 122 : 104, p.tall ? 88 : 84, name, () => {
        s.at = i;
        ctx.sfx.tick();
        open(i);
        say(`${cap(name)} takes ${unit}.`);
      }, o => actPic(st, name, o, 1), layer);
    });
    if (s.at >= 0) open(s.at);
  },
};

const TOPICS = [myDay, week, year, howLong] as unknown as Topic<object>[];

export function grade1Explore(el: HTMLElement, ctx: ToyContext, topics: Topic<object>[] = TOPICS): View {
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'mi-page' });
  let topic = 0;
  let st: Stage2D | undefined;
  const say: Say = text => { out.textContent = text; if (ctx.autoRead) void ctx.speech.speak(text).catch(() => {}); };
  const tabs = topics.map((t, i) => button(t.name, () => { topic = i; ctx.sfx.tick(); show(); },
    'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2', 'scene-topic'));
  function show() {
    st?.destroy();
    const page = st = createStage();
    holder.replaceChildren(page.root);
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
    const t = topics[topic], state = t.start();
    out.textContent = t.hello;
    if (ctx.autoRead) void ctx.speech.speak(t.hello).catch(() => {});
    fitted(page, p => { t.draw({ st: page, p, say, ctx }, state); guide(page, p); });
  }
  const tabRow = h('div', { class: 'mi-tabs grid gap-2' }, ...tabs);
  tabRow.style.gridTemplateColumns = `repeat(${topics.length}, minmax(0, 1fr))`;
  const explore = h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, tabRow, holder, out, h('div', { class: 'mi-tools' }));
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, explore);
  el.append(root);
  show();
  return { destroy: () => { st?.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
/** What the child did is kept outside the drawing, so turning the device keeps it. */
interface Game { chosen: string | null; placed: number[]; selected: string | null; put: Record<string, string>; busy: boolean }
const fresh = (): Game => ({ chosen: null, placed: [], selected: null, put: {}, busy: false });
export interface Round { st: Stage2D; p: Page; q: TimeQuestion; game: Game; ctx: ToyContext }
export type Scene = (r: Round) => void;

/** One thing in the picture is the answer: ring the tapped one. */
export function picker({ game, ctx }: Round) {
  const all = new Map<string, Element>();
  return {
    pick: (v: string) => () => {
      if (game.busy) return;
      game.chosen = v;
      all.forEach((e, k) => e.setAttribute('aria-pressed', String(k === v)));
      ctx.sfx.tick();
    },
    add(v: string, e: Element) { e.setAttribute('aria-pressed', String(game.chosen === v)); all.set(v, e); },
  };
}

/** Tap pictures to fill the boxes in order; tap a box to take its picture back. */
export const orderScene: Scene = ({ st, p, q, game, ctx }) => {
  const layer = scene(st, p, PEACH, 250, 150);
  const tiles = q.tiles!, n = tiles.length, step = Math.min(p.tall ? 128 : 144, (p.tall ? 388 : 592) / n);
  const X = (k: number) => (p.tall ? 194 : 300) + (k - (n - 1) / 2) * step;
  const [top, bottom, ht] = p.tall ? [120, 344, 116] : [68, 208, 100];
  const ui = st.el('g', {}, layer);
  const tap = (fn: () => void) => () => { if (game.busy) return; fn(); ctx.sfx.tick(); paint(); };
  const paint = () => {
    ui.replaceChildren();
    for (let k = 0; k < n; k++) {
      paper(st, X(k), top, step - 8, ht, '#f2e2c4', ui, 14);
      word(st, X(k), top + ht / 2 + 22, ['1st', '2nd', '3rd', '4th'][k], 18, ui);
      const j = game.placed[k];
      if (j !== undefined) card(st, X(k), top, step - 4, ht, `Take back ${tiles[j]}`, tap(() => game.placed.splice(k, 1)), o => tileFace(st, o, tiles[j], step), ui);
    }
    tiles.forEach((tile, j) => {
      if (!game.placed.includes(j)) card(st, X(j), bottom, step - 4, ht, tile, tap(() => game.placed.push(j)), o => tileFace(st, o, tile, step), ui);
    });
  };
  paint();
};

/** Tap a picture, then a basket. Tap a picture in a basket to take it back. */
const sortScene: Scene = ({ st, p, q, game, ctx }) => {
  const layer = scene(st, p, q.kind === 'sortQuick' ? BLUE_SKY : CREAM, 390, 220);
  const { items, bins } = q.sort!;
  const ui = st.el('g', {}, layer);
  const tap = (fn: () => void) => () => { if (game.busy) return; fn(); ctx.sfx.tick(); paint(); };
  const paint = () => {
    ui.replaceChildren();
    bins.forEach((bin, b) => {
      const w = p.tall ? 180 : 220, ht = p.tall ? 210 : 164;
      const basket = thing(st, p.tall ? 98 + b * 192 : 180 + b * 240, p.tall ? 300 : 186, w + 8, ht + 8, bin.label, () => {
        if (game.selected === null) return;
        tap(() => { game.put[game.selected!] = bin.id; game.selected = null; })();
      }, o => { paper(st, 0, 0, w, ht, b ? '#d9f5d0' : '#ffe9a6', o, 22); word(st, 0, 28 - ht / 2, `${bin.emoji} ${bin.label}`, 16, o); }, ui);
      // Added after the basket so they stay tappable.
      items.filter(i => game.put[i.id] === bin.id).forEach((item, k) =>
        card(st, (k % 2) * 84 - 42, -10 + Math.floor(k / 2) * 64, 84, 64, `Take back ${item.label}`, tap(() => { delete game.put[item.id]; }), o => itemFace(st, o, item.label, 72), basket));
    });
    items.forEach((item, j) => {
      if (game.put[item.id] !== undefined) return;
      card(st, (p.tall ? 194 : 300) + (j - (items.length - 1) / 2) * 97, p.tall ? 110 : 46, 96, p.tall ? 100 : 82, item.label,
        tap(() => { game.selected = game.selected === item.id ? null : item.id; }), o => itemFace(st, o, item.label, 84), ui)
        .setAttribute('aria-pressed', String(game.selected === item.id));
    });
  };
  paint();
};

const weekScene: Scene = r => {
  const { st, p } = r, ch = picker(r);
  const g = weekGroup(st, p, scene(st, p, PALE_GREEN, 290, 150));
  caterpillar(st, i => ch.pick(DAYS[i])(), g).forEach((e, i) => ch.add(DAYS[i], e));
};
const monthScene: Scene = r => {
  const { st, p } = r, ch = picker(r);
  const g = yearGroup(st, p, scene(st, p, CREAM, 390, 170));
  ring(st, i => ch.pick(MONTHS[i].name)(), g).forEach((e, i) => ch.add(MONTHS[i].name, e));
};

/** Two parts of the day: does the first come before or after the second? */
const beforeAfterScene: Scene = r => {
  const { st, p, q } = r, ch = picker(r);
  const layer = scene(st, p, PEACH, 250, 150);
  const shown = DAY_EVENTS.filter(e => q.prompt.includes(e.say)).sort((a, b) => q.prompt.indexOf(a.say) - q.prompt.indexOf(b.say));
  shown.forEach((e, k) => {
    const o = st.g(p.tall ? (k ? 288 : 100) : (k ? 440 : 160), p.tall ? 120 : 70, layer), b = st.el('g', { class: 'mi-bob' }, o);
    paper(st, 0, 0, 148, 112, WHITE, b);
    dayPic(st, e.say, b, 1.4);
    word(st, 0, 76, e.say, 17, o);
  });
  word(st, p.tall ? 194 : 300, p.tall ? 132 : 82, '?', 44, layer);
  ([['before', '⬅ before'], ['after', 'after ➡']] as const).forEach(([v, text], k) =>
    ch.add(v, card(st, p.tall ? 100 + k * 188 : 190 + k * 220, p.tall ? 344 : 214, 178, 92, v, ch.pick(v), o => word(st, 0, 9, text, 26, o), layer)));
};

const longerScene: Scene = r => {
  const { st, p, q } = r, ch = picker(r);
  const layer = scene(st, p, BLUE_SKY, 320, 200);
  q.options.forEach((v, k) => ch.add(v, card(st, p.tall ? 99 + k * 190 : 180 + k * 240, p.tall ? 220 : 132, p.tall ? 188 : 224, 228, v, ch.pick(v), o => {
    actPic(st, v, st.g(0, -28, o), 2);
    wrap(st, 0, 68, v, 164, 19, o);
  }, layer)));
};

export function sceneFor(q: TimeQuestion): Scene {
  if (q.form === 'order') return orderScene;
  if (q.form === 'sort') return sortScene;
  if (q.kind === 'beforeAfter') return beforeAfterScene;
  if (q.kind === 'longer') return longerScene;
  return q.kind.startsWith('month') ? monthScene : weekScene;
}

function answerOf(q: TimeQuestion, game: Game): string | null {
  if (q.form === 'order') return game.placed.length === q.tiles!.length ? game.placed.map(j => q.tiles![j]).join('|') : null;
  if (q.form === 'sort') {
    const ids = q.sort!.items.map(i => i.id);
    return Object.keys(game.put).length === ids.length ? sortKey(ids, game.put) : null;
  }
  return game.chosen;
}

/** The game with the right answer already filled in ("Show me"). */
function solved(q: TimeQuestion): Game {
  const game = fresh();
  if (q.form === 'order') game.placed = q.target.split('|').map(t => q.tiles!.indexOf(t));
  else if (q.form === 'sort') game.put = Object.fromEntries(q.target.split('|').map(x => x.split(':')));
  else game.chosen = q.target;
  return game;
}

/** One question's picture. Used by Challenge and by "Show me". */
function room(el: HTMLElement, q: TimeQuestion, ctx: ToyContext, game: Game, draws: typeof sceneFor) {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
  el.append(root);
  const draw = draws(q);
  let page!: Page, hoho!: ReturnType<typeof guide>;
  fitted(st, p => { page = p; draw({ st, p, q, game, ctx }); hoho = guide(st, p); });
  return {
    st, root,
    async react(ok: boolean) {
      game.busy = true;
      if (ok) return st.win(page.W / 2, page.H * 0.35, hoho);
      sad(st, hoho);
      shake(st, st.svg);
      await st.wait(700);
      game.busy = false;
    },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

// The scene never gives the answer away: a wrong try only gets a gentle shake and a puzzled Hoho.
export function grade1Challenge(el: HTMLElement, q: TimeQuestion, ctx: ToyContext, draws = sceneFor): ChallengeView<string | null> {
  let game = fresh();
  let view = room(el, q, ctx, game, draws);
  let acting: Promise<void> | undefined;
  return {
    // Check calls this: the scene then reacts to the child's answer.
    getAnswer: () => {
      const v = answerOf(q, game);
      if (v !== null) acting = view.react(v === q.target);
      return v;
    },
    hasAnswer: () => answerOf(q, game) !== null,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { view.destroy(); acting = undefined; game = fresh(); view = room(el, q, ctx, game, draws); },
    destroy: () => view.destroy(),
  };
}

/** "Show me": the page fills in the right answer. */
export function grade1Show(el: HTMLElement, q: TimeQuestion, ctx: ToyContext, draws = sceneFor) {
  const view = room(el, q, ctx, solved(q), draws);
  view.st.root.style.pointerEvents = 'none';
  void view.react(true);
  return { box: view.root, view: { destroy: view.destroy } };
}
