// Grade 1 in mode main: the same pop-up scenes, taking the shape of the screen. Every drawing is made
// again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore1, ExploreAll, MoodBoardAnswer, MoodBoardQuestion } from '../../../packs/art/moodBoard';
import { h } from '../../../ui/dom';
import { L } from '../../math/measureIt/art';
import { fitted } from '../../math/measureIt/grade1';
import { tap } from '../../math/measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../../math/measureIt/stage';
import { sad } from '../../math/mirrorMove/page';
import { guide } from '../../math/patterns/grade1';
import {
  BACK, BLOB, COLOUR, FEEL, MOON, SCENES, SUN, THING, THING_OF, alive, art, at, card, label, only, pic, popUp, press,
} from './scenes';

type Page = Parameters<Parameters<typeof fitted>[1]>[0];
type Sort = Extract<MoodBoardQuestion, { kind: 'feel' | 'subject' }>;

const rnd = (n: number) => Math.floor(Math.random() * n);

/** The sky and the floor reach the edges of the screen; one layer of lw x lh sits in the middle of it. */
function room(st: Stage2D, p: Page, sky: string, lw: number, lh: number, side: number) {
  const { W, H, tall } = p;
  const y0 = tall ? 34 : 8, y1 = tall ? H - 62 : H - 6; // upright: Hoho stands under the picture
  const k = Math.min((W - 2 * side) / lw, (y1 - y0) / lh);
  const tx = (W - lw * k) / 2, ty = y0 + (y1 - y0 - lh * k) / 2;
  const f = ty + lh * k * 0.8;
  st.el('rect', { ...p.all, fill: sky });
  st.el('path', { d: `M-900 ${f} H0 Q${W / 4} ${f - 12} ${W / 2} ${f} T${W} ${f - 4} H${W + 900} V${H + 900} H-900Z`, fill: '#e3c79a', stroke: '#3a2a24', 'stroke-width': 2 });
  st.el('rect', { ...p.all, fill: '#fffaf0', opacity: 0.35 });
  return {
    layer: st.el('g', { transform: `translate(${tx} ${ty}) scale(${k})` }),
    at: (x: number, y: number): [number, number] => [tx + x * k, ty + y * k],
    /** A spot on the page, told in the layer's own measure. */
    from: (x: number, y: number): [number, number] => [(x - tx) / k, (y - ty) / k],
  };
}
/** A picture button of the old size, made `k` times as large. */
function big(st: Stage2D, layer: Element, x: number, y: number, k: number, w: number, ht: number, name: string, role: string, fn: () => void, draw: (b: SVGElement) => void) {
  const o = pic(st, x, y, w, ht, name, role, fn, draw, layer);
  st.place(o, x, y, 0, k);
  return o;
}

// ---------- Explore: pick a picture, then pour in a feeling ----------
export function grade1Explore(el: HTMLElement, ctx: ToyContext, sets: ExploreAll): View {
  const set: Explore1 = sets[1];
  const out = h('p', { class: 'text-center font-display font-bold', role: 'verdict' });
  out.setAttribute('aria-live', 'polite');
  const st = createStage();
  const holder = h('div', { class: 'mi-page' }, st.root);
  const sayRow = h('div', { class: 'flex items-center gap-2 max-w-full', role: 'scene-say' }, out);
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, holder, sayRow));
  el.append(root);

  // What the child did is kept outside the drawing, so turning the device keeps it.
  let subject: string | null = null, feel: string | null = null;
  let finished = false, drawing = 0;
  const subjects = new Set<string>(), feelings = new Set<string>();
  const done = () => subjects.size >= 2 && feelings.size === set.feelings.length;
  const say = (text: string, aloud = true) => {
    if (!st.alive()) return;
    out.textContent = text;
    if (aloud && ctx.autoRead) void ctx.speech.speak(text).catch(() => {});
  };
  let cheer = () => {};
  const tell = (line: string) => {
    if (done() && !finished) { finished = true; cheer(); ctx.sfx.success(); ctx.celebrate(); }
    say(line);
  };
  say(set.intro, false); // the first line is shown, not spoken

  fitted(st, p => {
    const mine = ++drawing, tall = p.tall;
    const { layer, at: spot } = tall ? room(st, p, '#f7efd6', 360, 455, 6) : room(st, p, '#f7efd6', 460, 275, 60);
    const [cx, cy, k] = tall ? [180, 124, 1.34] : [230, 98, 1];
    const stand = st.g(cx, cy, layer);
    st.place(stand, cx, cy, 0, k);
    art(st, stand, `<path d="M-96 96 L-60 -40 M96 96 L60 -40" fill="none" stroke="#8a5a34" stroke-width="9" stroke-linecap="round"/>`, 0, 20);
    const frame = st.g(0, 0, stand);
    card(st, frame, 264, 184, '#c99150');
    const paper = st.el('rect', { x: -124, y: -84, width: 248, height: 168, rx: 6, fill: '#fffdf7' }, frame);
    const scene = st.g(0, 0, frame), sky = st.g(0, 0, frame);
    let things: (SVGElement & { b: SVGElement })[] = [];
    const paintThings = (moving: boolean) => {
      scene.replaceChildren();
      things = SCENES[subject!][1].map(([t, x, y, s], j) => { const o = art(st, scene, THING[t], x, y, s); if (moving) popUp(st, o.b, j * 110); return o; });
    };
    const dress = () => {
      const c = feel ? FEEL[feel] : null;
      for (const key of ['a', 'b', 'c'] as const) scene.style.setProperty(`--${key}`, c ? c[key] : '#f4efe2');
      paper.style.fill = c ? c.bg : '#fffdf7';
      sky.replaceChildren();
      things.forEach(t => t.b.getAnimations?.().forEach(a => a.cancel()));
      if (!c) return;
      const orb = art(st, sky, feel === 'happy' ? SUN : MOON, 88, -48, 0.9);
      popUp(st, orb.b);
      alive(st, orb);
      things.forEach((t, i) => feel === 'happy'
        ? st.play(t.b, [{ translate: '0 0' }, { translate: '0 -11px', scale: '1.05 .96' }], { duration: 330, delay: i * 90, iterations: Infinity, direction: 'alternate' })
        : st.play(t.b, [{ rotate: '-4deg', translate: '-4px 0' }, { rotate: '4deg', translate: '4px 0' }], { duration: 2200, delay: i * 300, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }));
    };

    const pip = guide(st, p);
    cheer = () => st.win(...spot(cx, cy), pip);
    const tiles: Piece[] = set.subjects.map((s, i) => big(st, layer, ...(tall ? [48 + i * 88, 415, 1.2] : [101 + i * 86, 238, 1.15]) as [number, number, number], 64, 60, s.name, 'line', () => {
      ctx.sfx.tick();
      subject = s.id;
      subjects.add(s.id);
      only(tiles, i);
      paintThings(true);
      dress();
      tell(done() ? `${s.name}. ${set.done}` : `${s.name}. ${set.pour}`);
    }, b => { card(st, b, 60, 56, SCENES[s.id][0]); art(st, b, THING[SCENES[s.id][1][0][0]], 0, 2, 0.75); }));
    const potAt = (i: number): [number, number] => (tall ? [i ? 265 : 95, 316] : [i ? 412 : 48, 100]);
    const pots: Piece[] = set.feelings.map((f, i) => big(st, layer, ...potAt(i), tall ? 1.2 : 1.15, 56, 88, f.pot, 'tick', () => {
      if (!subject) return say(set.first);
      ctx.sfx.tick();
      feel = f.id;
      feelings.add(f.id);
      only(pots, i);
      const c = FEEL[f.id], [px, py] = potAt(i);
      for (let n = 0; n < 7; n++) {
        const d = st.g(px, py - 38, layer);
        st.el('circle', { r: 7, fill: [c.a, c.b, c.c][n % 3] }, d);
        void st.go(d, cx + (rnd(180) - 90) * k, cy + (rnd(110) - 55) * k, { ms: 550, delay: n * 50, ease: 'ease-in' })
          .then(() => st.go(d, d._p[0], d._p[1], { s: 4, ms: 200 })).then(() => d.remove());
      }
      void st.wait(450).then(() => { if (st.alive() && mine === drawing) dress(); });
      tell(done() ? `${f.fact} ${set.done}` : f.fact);
    }, b => {
      const c = FEEL[f.id];
      art(st, b, `<path d="M-22 -8 H22 L16 36 H-16Z" fill="#fffdf7" ${L}/><ellipse cy="-8" rx="22" ry="7" fill="${c.a}" ${L}/><circle cx="-8" cy="8" r="6" fill="${c.b}"/><circle cx="8" cy="18" r="6" fill="${c.c}"/>`);
      art(st, b, f.id === 'happy' ? SUN : MOON, 0, -30, 0.5);
    }));

    if (subject) {
      only(tiles, set.subjects.findIndex(s => s.id === subject));
      if (feel) only(pots, set.feelings.findIndex(f => f.id === feel));
      paintThings(false);
      dress();
    }
    paper.style.transition = 'fill .8s';
  });
  return { destroy: () => { st.destroy(); root.remove(); } };
}

// ---------- Challenge: drag a card, or tap the card then the place ----------
/** What the child did with the cards. */
interface Sorting { where: (number | null)[]; acted: boolean; busy: boolean }

function picture(el: HTMLElement, q: Sort, ctx: ToyContext, game: Sorting) {
  const feel = q.kind === 'feel';
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-7', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);

  let held: number | null = null, size = 1;
  let cards: Piece[] = [], pip!: ReturnType<typeof guide>, spot!: (x: number, y: number) => [number, number];
  let home: (i: number) => [number, number], seat: (k: number, n: number) => [number, number, number];
  const paint = () => cards.forEach((c, i) => press(c, i === held));
  const inBin = () => [0, 1].flatMap(k => game.where.flatMap((w, i) => (w === k ? [i] : [])).map((i, n) => ({ i, to: seat(k, n) })));
  const lay = () => inBin().forEach(({ i, to: [x, y, s] }) => { cards[i].parentNode!.append(cards[i]); void st.go(cards[i], x, y, { s, ms: 350 }); });
  const put = (i: number, k: number) => { game.where[i] = k; held = null; paint(); ctx.sfx.tick(); lay(); };
  const back = (i: number) => {
    game.where[i] = null; held = null; paint();
    const [x, y] = home(i);
    void st.go(cards[i], x, y, { s: size, ms: 350 });
    lay();
  };

  fitted(st, p => {
    const tall = p.tall;
    const { layer, at: toPage, from } = room(st, p, feel ? '#dff3d8' : '#f7efd6', 360, tall ? 420 : 245, tall ? 6 : 80);
    spot = toPage;
    held = null;
    const [binX, binY, bk, ck] = tall ? [[92, 268], 335, 1.13, 1.45] : [[92, 268], 162, 1.05, 1.1];
    size = ck;
    home = i => (tall ? [i % 2 ? 260 : 100, i > 1 ? 164 : 52] : [51 + i * 86, 40]);
    seat = (k, n) => [binX[k] + (n % 2 ? 36 : -36) * bk, binY + (n > 1 ? 46 : 16) * bk, 0.8 * bk];
    q.bins.forEach((bin, k) => {
      const s = big(st, layer, binX[k], binY, bk, 150, 120, bin.label, 'bin', () => { if (held !== null && !game.busy) put(held, k); }, b => {
        if (feel) {
          card(st, b, 150, 120);
          alive(st, art(st, b, bin.id === 'happy' ? SUN : MOON, 0, -22));
          label(st, b, 50, bin.label, 20);
        } else {
          card(st, b, 150, 120, SCENES[bin.id][0]);
          art(st, b, BACK[bin.id], 0, 4);
          const tag = st.g(0, -44, b);
          card(st, tag, 70, 24);
          label(st, tag, 6, bin.label, 16);
        }
      });
      s.removeAttribute('aria-pressed');
    });
    cards = q.cards.map((x, i) => {
      const o = st.g(...home(i), layer);
      st.place(o, ...home(i), 0, ck);
      card(st, o, 68, 68);
      art(st, o, feel ? BLOB(COLOUR[x.emoji]) : THING[THING_OF[x.emoji]]);
      st.el('rect', { x: -36, y: -36, width: 72, height: 72, fill: 'transparent' }, o);
      o.classList.add('tm-pick');
      o.dataset.role = 'choice';
      let start: DOMPoint | null = null, dragged = false;
      tap(o, `Card ${i + 1}`, () => {
        if (dragged) { dragged = false; return; } // the click that ends a drag
        if (game.busy) return;
        if (game.where[i] !== null) return back(i);
        held = i;
        ctx.sfx.tick();
        paint();
      });
      o.style.touchAction = 'none';
      press(o, false);
      o.addEventListener('pointerdown', ev => { if (game.busy) return; dragged = false; start = at(st, ev); o.setPointerCapture?.(ev.pointerId); });
      o.addEventListener('pointermove', ev => {
        const to = start && at(st, ev);
        if (!start || !to) return;
        if (Math.hypot(to.x - start.x, to.y - start.y) > 8) dragged = true;
        if (dragged) st.place(o, ...from(to.x, to.y), -4, ck);
      });
      const release = (ev: PointerEvent) => {
        if (!start) return;
        start = null;
        if (!dragged) return;
        const end = at(st, ev);
        const [ex, ey] = end ? from(end.x, end.y) : [0, 0];
        const k = end && ey > binY - 75 * bk ? binX.findIndex(v => Math.abs(ex - v) < 84 * bk) : -1;
        if (k >= 0) put(i, k); else back(i);
      };
      o.addEventListener('pointerup', release);
      o.addEventListener('pointercancel', release);
      return o;
    });
    pip = guide(st, p);
    inBin().forEach(({ i, to: [x, y, s] }) => { layer.append(cards[i]); st.place(cards[i], x, y, 0, s); });
    if (game.acted) pip.mood(q.cards.every((x, i) => game.where[i] !== null && q.bins[game.where[i]!].id === x.bin) ? 'happy' : 'hmm');
  });

  return {
    root, st,
    say: (text: string) => { if (st.alive()) out.textContent = text; }, // Challenge never speaks on its own
    mood: (m: 'calm') => pip.mood(m),
    back,
    cheer() {
      cards.forEach((c, i) => st.play(c, [{ translate: '0 0' }, { translate: '0 -16px' }, { translate: '0 0' }], { duration: 450, delay: i * 90 }));
      st.win(...spot(180, 90), pip);
    },
    puzzle: () => sad(st, pip),
    destroy: () => { st.destroy(); root.remove(); },
  };
}

const yes = (q: Sort) => (q.kind === 'feel' ? `Yes! ${q.note}` : `Yes! ${q.bins.map(b => b.label).join(' and ')}. Everything is in its place!`);

export function grade1Challenge(el: HTMLElement, q: Sort, ctx: ToyContext): ChallengeView<MoodBoardAnswer> {
  const game: Sorting = { where: q.cards.map(() => null), acted: false, busy: false };
  const view = picture(el, q, ctx, game);
  const has = () => game.where.every(w => w !== null);
  const fits = (i: number) => q.bins[game.where[i]!].id === q.cards[i].bin;
  let tries = 0, acting = Promise.resolve();
  async function act(correct: boolean) {
    game.acted = true;
    if (correct) { view.cheer(); view.say(yes(q)); return; }
    view.puzzle();
    view.say(q.tip);
    if (tries >= 2) return;
    await view.st.wait(1400);
    if (!view.st.alive()) return;
    game.acted = false;
    q.cards.forEach((_, i) => { if (game.where[i] !== null && !fits(i)) view.back(i); });
    view.mood('calm');
  }
  return {
    getAnswer: () => {
      if (!has()) return null;
      const answer = Object.fromEntries(q.cards.map((x, i) => [x.id, q.bins[game.where[i]!].id]));
      const correct = q.cards.every((_, i) => fits(i));
      if (!correct) tries++;
      game.busy = true;
      view.say('');
      view.mood('calm');
      // A first wrong try leaves a second one: unlock once the scene has finished.
      acting = act(correct).then(() => { if (!correct && tries < 2) game.busy = false; });
      return answer;
    },
    hasAnswer: has,
    settle: () => acting,
    reset: () => { game.acted = false; q.cards.forEach((_, i) => view.back(i)); view.say(''); view.mood('calm'); game.busy = false; },
    destroy: view.destroy,
  };
}

/** "Show me": the same picture with every card where it belongs. */
export function grade1Show(el: HTMLElement, q: Sort, ctx: ToyContext): View {
  const game: Sorting = { where: q.cards.map(c => q.bins.findIndex(b => b.id === c.bin)), acted: true, busy: true };
  const view = picture(el, q, ctx, game);
  view.st.root.style.pointerEvents = 'none';
  view.cheer();
  view.say(yes(q));
  return { destroy: view.destroy };
}
