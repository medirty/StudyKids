// Grade 1 in mode main: the pop-up page takes the shape of the screen. Every drawing is made again from
// what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore1, LineAnswer, LineQuestion } from '../../../packs/art/lineTexture';
import { h } from '../../../ui/dom';
import { fitted } from '../../math/measureIt/grade1';
import { createStage, type Stage2D } from '../../math/measureIt/stage';
import { sad } from '../../math/mirrorMove/page';
import { INK, THING, cap, ladybird, pickable, sheet, still, trail, walk, type Say } from './scenes';

type Page = Parameters<Parameters<typeof fitted>[1]>[0];

/** The sky and floor reach the edges of the screen. */
function room(st: Stage2D, p: Page, sky: string) {
  const y = p.H - 68;
  st.el('rect', { ...p.all, fill: sky });
  st.el('path', { d: `M-900 ${y} H-10 Q100 ${y - 10} 200 ${y} T410 ${y - 4} H${p.W + 900} V${p.H + 900} H-900Z`, fill: '#cfe3a4', stroke: INK, 'stroke-width': 2 });
  st.el('rect', { ...p.all, fill: '#fffaf0', opacity: 0.4 });
}
const guide = (st: Stage2D, p: Page, x: number) => st.hohoAt(x, p.H - 6, p.tall ? 0.45 : 0.55);

/** One layer of lw x lh in the middle of the page, as large as it fits. */
function layerOf(st: Stage2D, p: Page, lw: number, lh: number, edge: number) {
  const s = Math.min((p.W - 8) / lw, (p.H - 2 * edge) / lh);
  const tx = (p.W - lw * s) / 2, ty = (p.H - lh * s) / 2;
  return { layer: st.el('g', { transform: `translate(${tx} ${ty}) scale(${s})` }), at: (x: number, y: number): [number, number] => [tx + x * s, ty + y * s] };
}

/** A group for a line drawing, `k` times its 220 wide. */
function holderAt(st: Stage2D, parent: Element, x: number, y: number, k: number) {
  const o = still(st.g(x, y, parent));
  st.place(o, x, y, 0, k);
  return st.el('g', {}, o);
}
/** The line already drawn, with the ladybird at its end. */
function whole(st: Stage2D, holder: Element, id: string, colour: string) {
  holder.replaceChildren();
  const inner = st.el('g', { 'data-role': 'drawn' }, holder);
  trail(st, id, inner, colour);
  st.place(ladybird(st, holder), 116, id === 'curved' ? 18 : id === 'zigzag' ? 14 : 0);
}
/** One walking ladybird that survives a turned device: it starts its walk again on the new drawing. */
function journey(st: Stage2D, ctx: ToyContext, colour: string) {
  let holder: Element | null = null, arrive: (() => void) | null = null, run = 0;
  const start = (id: string) => {
    const mine = ++run;
    void walk(st, ctx, holder!, id, colour).then(() => {
      if (mine !== run) return;
      const done = arrive;
      arrive = null;
      done?.();
    });
  };
  return {
    show(next: Element, id: string) {
      holder?.replaceChildren(); // the old walk stops
      holder = next;
      if (arrive) start(id); else whole(st, next, id, colour);
    },
    go(next: Element, id: string) {
      holder = next;
      return new Promise<void>(done => { arrive = done; start(id); });
    },
    stop() { run++; arrive = null; },
  };
}

// ---------- Explore: tap a thing, the ladybird walks its line on the paper ----------
export function grade1Explore(el: HTMLElement, ctx: ToyContext, set: Explore1): View {
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-7', role: 'verdict' });
  out.setAttribute('aria-live', 'polite');
  let ready = false; // the first line is shown, not spoken
  const say: Say = text => {
    if (!st.alive()) return;
    out.textContent = text;
    if (ready && ctx.autoRead) void ctx.speech.speak(text).catch(() => {});
  };
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' },
      h('div', { class: 'mi-page' }, st.root),
      h('div', { class: 'flex items-center justify-center', role: 'scene-say' }, out)));
  el.append(root);

  const ids = Object.keys(THING), seen = new Set<string>();
  const bug = journey(st, ctx, '#2563eb');
  let shown: string | null = null, busy = false, finished = false, win = () => {};

  fitted(st, p => {
    room(st, p, '#c9ecf7');
    const hoho = guide(st, p, p.tall ? 34 : p.W / 2 - 90);
    const { layer, at } = p.tall ? layerOf(st, p, 400, 420, 40) : layerOf(st, p, 540, 280, 24);
    const [cx, cy] = p.tall ? [200, 210] : [270, 126];
    sheet(st, cx, cy, p.tall ? 376 : 310, p.tall ? 130 : 180, layer);
    const art = holderAt(st, layer, cx, cy + 6, p.tall ? 1.4 : 1.18);
    if (shown) bug.show(art, shown);
    win = () => st.win(...at(cx, cy), hoho);
    ids.forEach((id, i) => {
      const [thing, markup] = THING[id];
      const [x, y] = p.tall ? [70 + (i % 3) * 130, i < 3 ? 88 : 388] : [i < 3 ? 54 : 486, 74 + (i % 3) * 92];
      const o = st.g(x, y, layer);
      st.place(o, x, y, 0, p.tall ? 1.5 : 1.25);
      st.paper(st.el('g', {}, st.el('g', { class: 'mi-bob' }, o))).innerHTML = markup;
      pickable(st, o, 76, 62, 0, thing, 'line', () => {
        if (busy) return;
        busy = true;
        shown = id;
        say(`${cap(id)}.`);
        void bug.go(art, id).then(() => {
          busy = false;
          if (!st.alive()) return;
          seen.add(id);
          if (!finished && seen.size === ids.length) {
            finished = true;
            win();
            ctx.sfx.success();
            ctx.celebrate();
            say(set.done);
          } else say(`${cap(id)} line, like the ${thing}.`);
        });
      });
    });
  });
  say(set.intro);
  ready = true;
  return { destroy: () => { st.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
export type Question = LineQuestion & { kind: 'find' | 'name' };

export function grade1Challenge(el: HTMLElement, q: Question, ctx: ToyContext): ChallengeView<LineAnswer> {
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-7', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const say: Say = text => { if (st.alive()) out.textContent = text; }; // Challenge never speaks on its own
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);

  // What the child did is kept outside the drawing, so turning the device keeps it.
  let picked: string | null = null, busy = false, tries = 0, acting = Promise.resolve();
  const walked = new Set<string>();
  const bug = journey(st, ctx, q.kind === 'find' ? '#2563eb' : '#7c3aed');
  const choices = new Map<string, SVGElement>(), holders = new Map<string, Element>();
  let spot = (_: string): [number, number] => [200, 150];
  let hoho: ReturnType<Stage2D['hohoAt']>, winAt = (_: [number, number]) => {};

  const paint = () => choices.forEach((e, id) => e.setAttribute('aria-pressed', String(id === picked)));
  const pick = (id: string) => {
    if (busy) return;
    picked = id;
    ctx.sfx.tick();
    paint();
  };
  /** The line on show: the chosen path, or the one the question is about. */
  let onWalk: string | null = q.kind === 'name' ? q.show.id : null;
  let lay = () => {}, nameHolder: Element;

  fitted(st, p => {
    room(st, p, q.kind === 'find' ? '#dff3d8' : '#f7e4f0');
    hoho = guide(st, p, 34);
    const [lw, lh] = p.tall ? [400, q.kind === 'find' ? 420 : 390] : [q.kind === 'find' ? 420 : 440, 280];
    const { layer, at } = layerOf(st, p, lw, lh, p.tall ? 36 : 4);
    winAt = ([x, y]) => st.win(...at(x, y), hoho);
    const area = st.el('g', {}, layer);
    lay = () => {
      area.replaceChildren();
      choices.clear();
      holders.clear();
      if (q.kind === 'find') {
        q.pics.forEach((pic, i) => {
          const [w, ht, y, k] = p.tall ? [376, 112, 74 + i * 136, 1.45] : [392, 82, 46 + i * 94, 1.4];
          const o = st.g(lw / 2, y, area);
          sheet(st, 0, 0, w, ht, o);
          const holder = holderAt(st, o, 0, 0, k);
          holders.set(pic.id, holder);
          if (pic.id === onWalk) bug.show(holder, pic.id);
          else if (walked.has(pic.id)) whole(st, holder, pic.id, '#2563eb');
          else trail(st, pic.id, holder, '#2563eb');
          choices.set(pic.id, pickable(st, o, w, ht + 8, (ht + 8) / 2 - 12, `Path ${i + 1}`, 'choice', () => pick(pic.id)));
        });
        spot = id => [lw / 2, p.tall ? 74 + q.pics.findIndex(x => x.id === id) * 136 : 46 + q.pics.findIndex(x => x.id === id) * 94];
      } else {
        const [sy, sw, sht, k, oy] = p.tall ? [104, 376, 190, 1.5, 300] : [88, 400, 156, 1.5, 228];
        sheet(st, lw / 2, sy, sw, sht, area);
        nameHolder = holderAt(st, area, lw / 2, sy + 8, k);
        bug.show(nameHolder, q.show.id);
        spot = () => [lw / 2, sy];
        q.options.forEach((opt, i) => {
          const x = lw / 2 + (i - 1) * 130, o = st.g(x, oy, area), b = st.paper(st.el('g', { class: 'mi-bob' }, o));
          st.el('rect', { x: -59, y: -37, width: 118, height: 74, rx: 16, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, b);
          st.el('text', { y: 8, 'font-size': 24, fill: INK, 'text-anchor': 'middle' }, b, opt.label);
          choices.set(opt.id, pickable(st, o, 124, 86, 31, opt.label, 'choice', () => pick(opt.id)));
        });
      }
      paint();
    };
    lay();
  });
  // Name the line: the ladybird walks it as the question opens.
  if (q.kind === 'name') void bug.go(nameHolder!, q.show.id);

  async function act(correct: boolean, answer: string) {
    const id = q.kind === 'name' ? q.show.id : answer;
    onWalk = id;
    await bug.go(q.kind === 'name' ? nameHolder : holders.get(id)!, id);
    if (!st.alive()) return;
    walked.add(id);
    if (correct) {
      winAt(spot(id));
      say(q.kind === 'find' ? `Yes! That line is ${answer}.` : `Yes! It is a ${q.target} line.`);
    } else {
      sad(st, hoho);
      say(q.kind === 'find' ? `That one is ${answer}. Look for the ${q.target} line.` : 'Watch the ladybird again. How does it move?');
    }
  }

  return {
    getAnswer: () => {
      if (picked === null) return null;
      const answer = picked, correct = answer === q.target;
      if (!correct) tries++;
      busy = true;
      say('');
      hoho.mood('calm');
      // A first wrong try leaves a second one: unlock once the scene has finished.
      acting = act(correct, answer).then(() => { if (!correct && tries < 2) busy = false; });
      return answer;
    },
    hasAnswer: () => picked !== null,
    settle: () => acting,
    reset: () => {
      bug.stop();
      picked = null;
      busy = false;
      walked.clear();
      if (q.kind === 'find') onWalk = null;
      lay();
      say('');
      hoho.mood('calm');
    },
    destroy: () => { st.destroy(); root.remove(); },
  };
}
