// Grade 3 in mode main: the same pop-up pictures, laid out to the shape of the screen. What the child did
// is kept outside the drawing, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore3, QuestAnswer, QuestQuestion } from '../../../packs/gp/questionQuest';
import { h } from '../../../ui/dom';
import { ART } from '../../math/measureIt/art';
import { fitted, type Page as Fit } from '../../math/measureIt/grade1';
import { createStage, type Stage2D } from '../../math/measureIt/stage';
import { art, bubble, forever, hop, HOP, pic, popUp, press, only, shake, word, type Art, type Say } from '../whoseView/scenes';
import { C, DROP, HEART, line, POOL, SUN } from '../whoseView/art';
import { card, SNOW, TICK, TOPIC_ART } from './art';
import { room } from './grade1';
import { bare, beat, buddy, fall, heard, read, rise, rock, swim, wrap } from './scenes';

type Box = Parameters<typeof room>[4];
type Spot = [number, number];
interface Shape { box: Box; ground: number; below: number }
/** Of the two layouts, the one that can be drawn larger on this screen. */
function wider(p: Fit, tall: Shape, wide: Shape) {
  const size = ({ box: [, , w, ht], below }: Shape) => Math.min((p.W - 8) / w, (p.H - below - 30) / ht);
  return size(wide) > size(tall);
}

// ---------- Explore: the answer is one bead, or a whole string of pictures ----------
const elephant = (st: Stage2D, c: Element, x: number, y: number, k: number) => art(st, c, buddy('Elephant', 'calm', k), x, y);
const water = (st: Stage2D, c: Element) => { fall(st, art(st, c, DROP, -8, 0, 1.4), 900); elephant(st, c, -70, 28, 0.3); };
const smallElephant = buddy('Elephant', 'happy', 0.22);
/** Per starter word: the pictures of the reply, then the little film shown with the question. */
const FILMS: Record<string, [beads: string[], film: (st: Stage2D, c: Element) => void]> = {
  What: [[DROP, POOL, DROP], water],
  Why: [[SUN, smallElephant, SNOW], (st, c) => { art(st, c, SUN, 54, 0, 0.8); rock(st, elephant(st, c, -20, 28, 0.3), 10, 220); }],
  How: [[`<g transform="translate(0 22) scale(.85)">${ART['🍎']}</g>`, smallElephant, DROP], (st, c) => {
    elephant(st, c, -40, 28, 0.3);
    art(st, c, ART['🍎'], 28, 26, 0.7);
    [0, 1, 2].forEach(i => rise(st, art(st, c, DROP, 56 + i * 14, 4, 0.5), 900 + i * 200));
  }],
  Do: [[TICK], (st, c) => { [-54, 0, 54].forEach((x, i) => forever(st, elephant(st, c, x, 28, 0.25).b, HOP, 700, { delay: i * 200 })); }],
  Are: [[TICK], (st, c) => { beat(st, elephant(st, c, -30, 30, 0.34)); art(st, c, buddy('Turtle', 'calm', 0.14), 48, 28); }],
  Can: [[TICK], (st, c) => { swim(st, elephant(st, c, 0, 24, 0.3)); art(st, c, line('M-60 22 q15 -10 30 0 t30 0 t30 0 t30 0', '#4fb3ea', 5)); }],
};

// Upright: the film, the elephant, then the words and the two answers below. Wide: they stand in a column beside it.
const E_TALL: Shape = { box: [16, 34, 368, 484], ground: 284, below: 44 };
const E_WIDE: Shape = { box: [0, 0, 642, 256], ground: 250, below: 8 };

export function grade3Explore(el: HTMLElement, ctx: ToyContext, set: Explore3): View {
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold', role: 'verdict' });
  out.setAttribute('aria-live', 'polite');
  let spoken = '';
  const say: Say = (short, long = short) => {
    if (!st.alive()) return;
    out.textContent = short;
    spoken = long;
    if (ctx.autoRead) void ctx.speech.speak(spoken).catch(() => {});
  };
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' },
      h('div', { class: 'mi-page' }, st.root),
      h('div', { class: 'flex items-center justify-center gap-2', role: 'scene-say' }, out)));
  el.append(root);

  let cur: number | null = null, answered = false, won = false;
  const tried = new Set<number>();
  let drawing = 0; // a turned device draws the page again; what was still running then stops
  fitted(st, p => {
    const mine = ++drawing, stale = () => !st.alive() || mine !== drawing;
    const wide = wider(p, E_TALL, E_WIDE), shape = wide ? E_WIDE : E_TALL;
    const { layer, at, pip } = room(st, p, '#c9ecf7', '#cfe3a4', shape.box, shape.ground, shape.below);
    const [bx, by]: Spot = wide ? [150, 45] : [214, 82];
    const [ex, ey]: Spot = wide ? [150, 250] : [200, 284];
    const beadY = wide ? 132 : 172;
    const signSpot = (i: number): Spot => (wide ? [370 + (i % 3) * 110, 36 + (i > 2 ? 66 : 0)] : [80 + (i % 3) * 120, 320 + (i > 2 ? 66 : 0)]);
    const guessSpot = (i: number): Spot => (wide ? [i ? 550 : 410, 200] : [i ? 292 : 150, 470]);
    const top = st.g(0, 0, layer), answers = st.g(0, 0, layer);
    const big = art(st, layer, buddy('Elephant', 'calm', 0.55), ex, ey);
    let locked = false;

    const film = () => {
      const s = set.starters[cur!];
      top.replaceChildren();
      bubble(st, bx, by, 300, 90, c => FILMS[s.word][1](st, c), 0, top);
    };
    /** The reply: one bead, or a string of them. */
    const beads = (pop: boolean) => {
      const s = set.starters[cur!], all = FILMS[s.word][0], x0 = ex - (all.length - 1) * 48;
      answers.replaceChildren();
      if (all.length > 1) art(st, answers, line(`M${x0} ${beadY} H${x0 + (all.length - 1) * 96}`, '#8a5a34', 4));
      all.forEach((m, k) => {
        const y = m === smallElephant ? 24 : 0;
        const bead = art(st, answers, card(64, 58, s.open ? '#e5f6ea' : '#d8efff', 29) + `<g transform="translate(0 ${y}) scale(.9)">${m}</g>`, x0 + k * 96, beadY);
        if (!pop) return;
        popUp(st, bead.b, k * 450);
        void st.wait(k * 450).then(() => { if (!stale()) ctx.sfx.tick(); });
      });
    };
    const paint = (i: number) => signs[i].b.querySelector('rect')!.setAttribute('fill', set.starters[i].open ? '#e5f6ea' : '#d8efff');
    const complete = () => {
      if (won || tried.size !== set.starters.length) return;
      won = true;
      st.win(...at(ex, ey - 80), pip);
      ctx.sfx.success();
      ctx.celebrate();
      say(set.done.short, set.done.long);
    };

    const signs: Art[] = set.starters.map((s, i) => pic(st, ...signSpot(i), 104, 62, s.word, 'starter', () => {
      if (locked) return;
      cur = i;
      answered = false;
      ctx.sfx.tick();
      only(signs, i);
      answers.replaceChildren();
      film();
      hop(st, big.b);
      say(set.guess.short, `${s.example} ${set.guess.long}`);
    }, b => {
      art(st, b, card(98, 52, '#fffdf7', 14));
      word(st, b, 0, 8, s.word, 23);
    }, layer));
    async function guess(i: number) {
      if (locked) return;
      if (cur === null) return say(set.pickFirst);
      const s = set.starters[cur], el = guesses[i];
      ctx.sfx.tick();
      press(el, true);
      locked = true;
      if ((i === 1) !== s.open) {
        pip.mood('hmm');
        say(set.miss.short, set.miss.long);
        shake(st, el.b);
        await st.wait(900);
        if (stale()) return;
        press(el, false);
        locked = false;
        return;
      }
      pip.mood('happy');
      answered = true;
      st.play(big.b, [{ rotate: '-6deg' }, { rotate: '6deg' }, { rotate: '0deg' }], { duration: 500, iterations: 2 });
      beads(true);
      const long = `${s.reply} ${s.open ? set.manyNote : set.oneNote}`;
      say(s.open ? `${set.many}!` : `${set.one}!`, long);
      tried.add(cur);
      paint(cur);
      await heard(st, ctx, long);
      if (stale()) return;
      locked = false;
      press(el, false);
      complete();
    }
    const guesses: Art[] = [set.one, set.many].map((name, i) => pic(st, ...guessSpot(i), 128, 92, name, 'guess', () => { void guess(i); }, b => {
      art(st, b, card(122, 86, i ? '#e5f6ea' : '#d8efff'));
      if (!i) { art(st, b, C(0, 0, 14, '#4fb3ea')); return; }
      art(st, b, line('M-42 0 H42', '#8a5a34', 4));
      [-42, -14, 14, 42].forEach(x => art(st, b, C(0, 0, 11, '#62c24c'), x, 0));
    }, layer));

    tried.forEach(paint);
    if (cur === null) return;
    only(signs, cur);
    film();
    if (answered) beads(false);
    complete();
  });
  say(set.short, set.long);
  return { destroy: () => { st.destroy(); root.remove(); } };
}

// ---------- Challenge: build the question as a paper train ----------
type Open = QuestQuestion & { kind: 'open' };
const HINT = 'Tap the words in order.';

export function grade3Challenge(el: HTMLElement, q: Open, ctx: ToyContext): ChallengeView<QuestAnswer> {
  const real = bare(q.target).split(' ');
  const rows = Math.ceil(real.length / 3);
  // Upright: the topic above the train. Wide: the topic stands beside it, so the tiles stay big.
  const tall: Shape = { box: [8, 0, 384, 128 + rows * 124], ground: 120, below: 44 };
  const wide: Shape = { box: [0, 0, 480, 8 + rows * 124], ground: 120, below: 8 };
  // What the child did is kept outside the drawing, so turning the device keeps it.
  const placed: number[] = [];
  let busy = false, solved = false, tries = 0;
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-7', role: 'say', text: HINT });
  out.setAttribute('aria-live', 'polite');
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);

  // Set by each drawing.
  let els: Art[] = [];
  let pip!: ReturnType<typeof room>['pip'];
  let centre: Spot = [0, 0];
  let slot!: (i: number) => Spot, home!: (i: number) => Spot;
  let answerSpot: Spot = [0, 0];
  let layer!: SVGElement;
  const lay = () => placed.forEach((w, n) => { void st.go(els[w], ...slot(n), { ms: 350 }); });
  const clear = () => { placed.splice(0).forEach(i => { void st.go(els[i], ...home(i), { ms: 350 }); }); };
  // the friend answers where the loose tiles were
  const reply = (delay: number) => bubble(st, ...answerSpot, 340, 50, c => wrap(st, c, 0, 6, q.reply, 18, 36), delay, layer);

  fitted(st, p => {
    const side = wider(p, tall, wide), shape = side ? wide : tall;
    const scene = room(st, p, '#f7efd6', '#cfe3a4', shape.box, shape.ground, shape.below);
    layer = scene.layer;
    pip = scene.pip;
    const x = (i: number) => (side ? 160 : 72) + (i % 3) * 128;
    const y = (i: number, first: number) => first + Math.floor(i / 3) * 62;
    slot = i => [x(i), y(i, side ? 34 : 128)];
    home = i => [x(i), y(i, (side ? 46 : 140) + rows * 62)];
    centre = scene.at(side ? 240 : 200, shape.box[3] / 2);
    answerSpot = [side ? 288 : 200, home(0)[1] + rows * 31 - 31];
    const [tx, ty] = side ? [46, 60] : [200, 40];
    popUp(st, art(st, layer, TOPIC_ART[q.topic], tx, ty, side ? 1.1 : 1.3).b);
    word(st, layer, tx, ty + (side ? 58 : 52), q.topic, 19);
    real.forEach((_, i) => art(st, layer, `<rect x="-58" y="-25" width="116" height="50" rx="12" fill="#fffdf7" opacity=".55" stroke="#8a5a34" stroke-width="2" stroke-dasharray="6 6"/>`, ...slot(i)));
    els = q.words.map((w, i) => pic(st, ...home(i), 124, 62, w, 'tile', () => {
      if (busy) return;
      const n = placed.indexOf(i);
      if (n >= 0) { placed.splice(n, 1); void st.go(els[i], ...home(i), { ms: 350 }); }
      else placed.push(i);
      ctx.sfx.tick();
      lay();
      // A tapped word is heard at once: the voice reads what a young child cannot yet.
      out.textContent = HINT;
      read(ctx, w);
    }, b => {
      art(st, b, card(114, 48, '#fff1a8', 12));
      word(st, b, 0, 7, w, 21);
    }, layer));
    els.forEach(e => e.removeAttribute('aria-pressed'));
    placed.forEach((w, n) => st.place(els[w], ...slot(n)));
    if (solved) reply(0);
  });

  const has = () => placed.length === q.words.length;
  const answer = () => placed.map(i => q.words[i]);
  let acting: Promise<void> | undefined;
  /** Check: the right train hops and a friend replies; a wrong one shakes and, after a first try, is taken apart. */
  async function react() {
    busy = true;
    if (answer().join(' ') === real.join(' ')) {
      solved = true;
      placed.forEach((i, n) => hop(st, els[i].b, n * 120));
      reply(900);
      st.win(...centre, pip);
      return;
    }
    tries++;
    pip.mood('hmm');
    placed.forEach(i => shake(st, els[i].b));
    if (tries >= 2) return;
    await st.wait(1600);
    if (!st.alive()) return;
    clear();
    pip.mood('calm');
    busy = false;
  }
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      if (!has()) return null;
      const given = answer();
      pip.mood('calm');
      acting = react();
      return given;
    },
    hasAnswer: has,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { busy = false; solved = false; tries = 0; acting = undefined; out.textContent = HINT; clear(); pip.mood('calm'); },
    destroy: () => { st.destroy(); root.remove(); },
  };
}
