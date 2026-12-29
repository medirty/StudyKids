// Grade 1 in mode main: the page takes the shape of the screen and the pictures are the buttons. Every
// drawing is made again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore1, TeamQuestion } from '../../../packs/gp/teamUp';
import { button, h } from '../../../ui/dom';
import { fitted } from '../../math/measureIt/grade1';
import { createStage, type Stage2D } from '../../math/measureIt/stage';
import type { Hoho } from '../../math/mirrorMove/page';
import { guide } from '../../math/patterns/grade1';
import { card } from '../questionQuest/art';
import { stamp, tile } from '../sourceSleuth/scenes';
import { art, bubble, forever, hop, only, pic, popUp, press, shake, word, type Art } from '../whoseView/scenes';
import { at, CRAYON, FIG, FLOWER, FROG, JUMP, P, PICK_ART, SCENES, SCRIBBLE, SPEECH, STAR, SUN, TREE, C, YES } from './art';
import { board, paper, read } from './scenes';

type Page = Parameters<Parameters<typeof fitted>[1]>[0];
type Say = (short: string, long?: string) => void;
type OneCard = Extract<TeamQuestion, { target: string }>;

/** The same sky and floor as the other grades, spread over the whole screen. */
function backdrop(st: Stage2D, p: Page, sky: string, floor: string) {
  st.el('rect', { ...p.all, fill: sky });
  const y = p.H - (p.tall ? 80 : 60);
  st.el('path', { d: `M-800 ${y} ` + 'q100 -12 200 0 '.repeat(Math.ceil((p.W + 1600) / 200)) + `V${p.H + 900}H-800Z`, fill: floor });
  st.el('rect', { ...p.all, fill: '#fffaf0', opacity: 0.45 });
}
/** A layer that shows the box x0, y0, w, h as large as the page allows, in the middle. */
function fit(st: Stage2D, p: Page, x0: number, y0: number, w: number, ht: number): SVGElement {
  const top = p.tall ? 34 : 30, bottom = p.tall ? p.H - 62 : p.H - 6;
  const place = (side: number) => {
    const s = Math.min((p.W - 2 * side) / w, (bottom - top) / ht);
    return { s, tx: (p.W - w * s) / 2, ty: top + (bottom - top - ht * s) * 0.45 };
  };
  let box = place(p.tall ? 6 : 14);
  // A wide layer that reaches down to Hoho leaves the same room on both sides.
  if (!p.tall && box.ty + ht * box.s > p.H - 92 && box.tx < 100) box = place(104);
  return st.el('g', { transform: `translate(${box.tx - x0 * box.s} ${box.ty - y0 * box.s}) scale(${box.s})` });
}

// ---------- Explore ----------
interface Play { st: Stage2D; p: Page; say: Say; ctx: ToyContext; later: (ms: number, fn: () => void) => void }
interface Topic<S> { name: string; hello: [string, string]; sky: string; start: () => S; draw: (play: Play, s: S) => void }

const PARTS = [SUN, TREE, FLOWER];
const SPOTS = [[[110, 100], [152, 86], [194, 100]], [[260, 188], [302, 192], [218, 194]], [[120, 190], [160, 196], [190, 170]]];

/** Give the star to a friend; that friend adds a part to the poster. */
const passStar = (set: Explore1['turns']): Topic<{ times: number[]; last: number | null; done: boolean }> => ({
  name: set.tab, hello: [set.intro.short, set.intro.long], sky: '#d9f0fb',
  start: () => ({ times: set.friends.map(() => 0), last: null, done: false }),
  draw({ st, p, say, ctx, later }, s) {
    backdrop(st, p, '#d9f0fb', '#cfe3a4');
    const pip = guide(st, p);
    // Upright: the friends stand under the poster. Wide: beside it.
    const layer = p.tall ? fit(st, p, 30, 60, 340, 364) : fit(st, p, 0, 55, 634, 190);
    const [bx, by] = p.tall ? [200, 162] : [150, 150];
    const spot = (i: number): [number, number] => p.tall ? [80 + i * 120, 354] : [372 + i * 106, 170];
    const rest = ([x, y]: [number, number]): [number, number] => [x, y - 78];
    art(st, layer, board(300, 190), bx, by);
    const poster = st.g(bx - 200, by - 162, layer);
    const add = (i: number, turn: number) => paper(st, poster, PARTS[i], SPOTS[i][turn % 3][0], SPOTS[i][turn % 3][1], 1.1);
    s.times.forEach((n, i) => { for (let k = 0; k < Math.min(n, 3); k++) add(i, k); });
    const star = art(st, layer, STAR, ...rest(spot(s.last ?? 1)), s.last === null ? 1 : 1.2);
    if (s.done) pip.mood('happy');
    const kids: Art[] = set.friends.map((friend, i) => {
      const [x, y] = spot(i);
      const kid = tile(st, x, y, 100, 128, [friend.name, at(0, 34, 1.05, FIG[friend.id]('happy'))], friend.name, 'friend', () => {
        const turn = s.times[i]++;
        s.last = i;
        void st.go(star, ...rest(spot(i)), { ms: 550, s: 1.2 });
        hop(st, kids[i].b);
        ctx.sfx.tick();
        later(600, () => { if (poster.isConnected) add(i, turn); });
        const n = s.times.filter(Boolean).length;
        pip.mood(n === 3 ? 'happy' : 'calm');
        say(friend.short, n < 3 && turn ? `${friend.long} ${set.waiting}` : friend.long);
        if (n === 3 && turn === 0) later(2600, () => {
          if (!s.done) { s.done = true; st.win(p.W / 2, p.H * 0.35, pip); ctx.sfx.success(); ctx.celebrate(); }
          say(set.done.short, set.done.long);
        });
      }, '#fffdf7', 1, layer);
      kid.removeAttribute('aria-pressed'); // not a choice: it never stays chosen
      return kid;
    });
  },
});

type Way = Explore1['share']['ways'][number];
const WAY_ART = { draw: CRAYON, talk: SPEECH(SCRIBBLE('#62a653')), poster: card(48, 56) + at(0, 14, 0.6, FROG) };
const SHOWN: Record<Way['id'], (st: Stage2D, top: Element) => void> = {
  draw(st, top) {
    art(st, top, board(180, 150), 252, 176);
    paper(st, top, FROG, 252, 224, 2.4, 200);
  },
  talk(st, top) {
    const b = bubble(st, 250, 150, 180, 120, c => { paper(st, c, JUMP, 0, 0, 1.6); }, 0, top);
    forever(st, b.firstElementChild!, [{ rotate: '-2deg' }, { rotate: '2deg' }], 900, { direction: 'alternate' });
  },
  poster(st, top) {
    art(st, top, card(210, 190, '#f6e3bd'), 244, 170);
    paper(st, top, FROG, 244, 150, 1.4, 150);
    word(st, top, 244, 196, 'Frogs can jump', 17);
    paper(st, top, P('M-20 -6 H20 V6 H-20Z', '#8fd0ee') + C(-10, 0, 4, '#d8efff') + C(0, 0, 4, '#d8efff') + C(10, 0, 4, '#d8efff'), 244, 232, 1.4, 400);
  },
};

/** Three ways to share the same frog. */
const shareIt = (set: Explore1['share']): Topic<{ way: number | null; run: number }> => ({
  name: set.tab, hello: [set.intro.short, set.intro.long], sky: '#fff1d8',
  start: () => ({ way: null, run: 0 }),
  draw({ st, p, say, ctx, later }, s) {
    backdrop(st, p, '#fff1d8', '#cfe3a4');
    const pip = guide(st, p);
    // Upright: the three ways lie under the picture. Wide: in a column beside it.
    const layer = p.tall ? fit(st, p, 14, 70, 360, 405) : fit(st, p, 14, 42, 466, 334);
    const top = st.g(0, 0, layer);
    const show = (tapped: boolean) => {
      top.replaceChildren();
      paper(st, top, FIG.kid('happy'), 76, 300, 1.8);
      if (s.way === null) { paper(st, top, FROG, 240, 286, 1.8); return; }
      SHOWN[set.ways[s.way].id](st, top);
      const mine = s.run;
      (['girl', 'boy', 'baby'] as const).forEach((who, k) => {
        const friend = paper(st, top, FIG[who]('happy'), 180 + k * 70, 318, 1.05, k * 100);
        if (tapped) later(700 + k * 150, () => { if (mine === s.run) hop(st, friend.b); });
      });
    };
    const els: Art[] = set.ways.map((way, i) => tile(st, ...(p.tall ? [112 + i * 104, 420] : [430, 96 + i * 112]) as [number, number], 96, 108, [way.name, WAY_ART[way.id]], way.name, 'way', () => {
      s.way = i;
      s.run++;
      only(els, i);
      show(true);
      ctx.sfx.tick();
      pip.mood('happy');
      say(way.short, way.long);
    }, '#fffdf7', 0.85, layer));
    if (s.way !== null) { only(els, s.way); pip.mood('happy'); }
    show(false);
  },
});

export function grade1Explore(el: HTMLElement, ctx: ToyContext, set: Explore1): View {
  const topics = [passStar(set.turns), shareIt(set.share)] as unknown as Topic<object>[];
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  let spoken = '';
  const speak = () => { void ctx.speech.speak(spoken).catch(() => {}); };
  const hear = button('🔊', speak, 'bg-white border-2 border-slate-300 text-xl rounded-full shrink-0 min-h-11 min-w-11 !p-0', 'speak');
  hear.setAttribute('aria-label', 'Hear it again');
  const line = h('div', { class: 'flex items-center justify-center gap-2 min-w-0' }, out, hear);
  Object.assign(line.style, { gridArea: 'say', position: 'relative', zIndex: '2' });
  const holder = h('div', { class: 'mi-page' });
  let topic = 0;
  let st: Stage2D | undefined;
  const tabs = topics.map((t, i) => button(t.name, () => { topic = i; ctx.sfx.tick(); show(); },
    'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2', 'scene-topic'));
  function show() {
    st?.destroy();
    const page = st = createStage();
    holder.replaceChildren(page.root);
    tabs.forEach((b, i) => press(b, i === topic));
    const t = topics[topic], state = t.start();
    [out.textContent, spoken] = t.hello; // the first line is shown, not spoken
    const say: Say = (short, long = short) => {
      if (!page.alive()) return;
      out.textContent = short;
      spoken = long;
      if (ctx.autoRead) speak();
    };
    const later = (ms: number, fn: () => void) => { void page.wait(ms).then(() => { if (page.alive()) fn(); }); };
    fitted(page, p => t.draw({ st: page, p, say, ctx, later }, state));
  }
  const tabRow = h('div', { class: 'mi-tabs grid gap-2' }, ...tabs);
  tabRow.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, tabRow, holder, line));
  el.append(root);
  show();
  return { destroy: () => { st?.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
/** What the child did is kept outside the drawing, so turning the device keeps it. */
interface Game { got: number | null; busy: boolean; solved: boolean; tries: number }
const fresh = (): Game => ({ got: null, busy: false, solved: false, tries: 0 });

/** The story card and three picture cards. Used by Challenge and by "Show me". */
function picture(el: HTMLElement, q: OneCard, ctx: ToyContext, game: Game) {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
  el.append(root);
  const story = `${q.lines[0]} ${q.prompt}`;
  const [title, markup] = SCENES[q.lines[0]];
  let page!: Page, pip!: Hoho, els: Art[] = [];
  fitted(st, p => {
    page = p;
    backdrop(st, p, '#f7efd6', '#cfe3a4');
    pip = guide(st, p);
    const layer = p.tall ? fit(st, p, 10, 16, 380, 405) : fit(st, p, 10, 9, 380, 322);
    // A smaller story card on a wide screen leaves the choices larger.
    const top = st.el('g', { transform: p.tall ? 'translate(200 128)' : 'translate(200 88) scale(.7)' }, layer);
    const tale = pic(st, 0, 0, 330, 224, 'Hear the story', 'story', () => { void ctx.speech.speak(story).catch(() => {}); }, b => {
      art(st, b, card(330, 224, '#fffdf7', 26));
      popUp(st, art(st, b, FIG.kid('calm'), -90, 60, 1.6).b);
      popUp(st, art(st, b, markup, 52, -12, 1.9).b, 200);
      word(st, b, 0, 102, title, 18);
      art(st, b, C(0, 0, 22, '#fffdf7') + '<text y="8" font-size="22">🔊</text>', 134, -82);
    }, top);
    tale.removeAttribute('aria-pressed');
    els = q.options.map((text, i) => tile(st, 72 + i * 128, p.tall ? 346 : 256, 124, 150, PICK_ART[text], text, 'choice', () => {
      if (game.busy) return;
      game.got = i;
      ctx.sfx.tick();
      only(els, i);
      read(ctx, text); // the voice reads what a young child cannot yet
    }, '#fffdf7', 1, layer));
    if (game.got !== null) only(els, game.got);
    if (game.solved) stamp(st, els[game.got!], YES, 42, -58);
  });
  const clear = () => { game.got = null; els.forEach(e => press(e, false)); };
  return {
    st, root,
    /** Acts one Check out; a first wrong try leaves the cards ready again. */
    async react(ok: boolean) {
      game.busy = true;
      pip.mood('calm');
      const chosen = els[game.got!];
      if (ok) {
        game.solved = true;
        stamp(st, chosen, YES, 42, -58);
        hop(st, chosen.b);
        st.win(page.W / 2, page.H * 0.35, pip);
        return;
      }
      pip.mood('hmm');
      shake(st, chosen.b);
      if (game.tries >= 2) return;
      await st.wait(1600);
      if (!st.alive()) return;
      clear();
      pip.mood('calm');
      game.busy = false;
    },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

// The picture never gives the answer away: a wrong try only gets a gentle shake and a puzzled Hoho.
export function grade1Challenge(el: HTMLElement, q: OneCard, ctx: ToyContext): ChallengeView<string | null> {
  let game = fresh();
  let view = picture(el, q, ctx, game);
  let acting: Promise<void> | undefined;
  return {
    // Check calls this: the cards then show what the child's answer does.
    getAnswer: () => {
      if (game.got === null) return null;
      const answer = q.options[game.got], correct = answer === q.target;
      if (!correct) game.tries++;
      acting = view.react(correct);
      return answer;
    },
    hasAnswer: () => game.got !== null,
    // Mode main: the verdict waits until the cards have reacted.
    settle: () => acting,
    reset: () => { view.destroy(); acting = undefined; game = fresh(); view = picture(el, q, ctx, game); },
    destroy: () => view.destroy(),
  };
}

/** "Show me": the right card chosen and stamped. */
export function grade1Show(el: HTMLElement, q: OneCard, ctx: ToyContext): { box: HTMLElement; view: View } {
  const game = fresh();
  game.got = q.options.indexOf(q.target);
  const view = picture(el, q, ctx, game);
  view.st.root.style.pointerEvents = 'none';
  void view.react(true);
  return { box: view.root, view: { destroy: view.destroy } };
}
