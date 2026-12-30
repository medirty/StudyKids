// Grade 3 in mode main: print shop and paper shapes, laid out to the shape of the screen. Every drawing is
// made again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore3, PatternMakerAnswer, PatternMakerQuestion } from '../../../packs/art/patternMaker';
import { PICTURES } from '../../../packs/art/patternDraw';
import { popPages, type Play, type Topic } from '../../gp/causeChain/grade1';
import { room } from '../../gp/myPlanet/grade1';
import { pic } from '../../gp/whoseView/scenes';
import { L } from '../../math/measureIt/art';
import { fitted } from '../../math/measureIt/grade1';
import { sad } from '../../math/mirrorMove/page';
import { guide } from '../../math/patterns/grade1';
import { board } from './grade2';
import { FROM_TILE, INK, SHAPES, block, paperRect, picture, pickable, shape, slot, type Shape } from './scenes';

type Kind<K> = Extract<PatternMakerQuestion, { kind: K }>;
type Answer = ChallengeView<PatternMakerAnswer>;

// ---------- Explore 1: pick stamps for a block, the red roller prints it again and again ----------
function printing(set: Explore3): () => Topic {
  return () => {
    const unit: Shape[] = [], printed = new Set<string>();
    /** What is on the long paper, and how much of it the roller has reached. */
    let strip: Shape[] = [], done = 0, busy = false, finished = false, line = set.intro;
    // Set by each drawing, so a print that is running carries on after the device is turned.
    let roll: (i: number, ms: number) => void = () => {};
    let ink: (i: number) => void = () => {};
    let home: (ms: number) => void = () => {};
    let play!: () => Play;
    const say = (text: string) => { line = text; play().say(text, text); };

    async function print() {
      const { st, ctx } = play();
      if (busy) return;
      if (unit.length < 2) return say('Pick at least 2 stamps.');
      busy = true;
      const size = unit.length;
      strip = [...unit, ...unit, ...unit];
      done = 0;
      printed.add(unit.join());
      say('Print!');
      roll(-1, 350);
      await st.wait(350);
      for (let i = 0; i < strip.length; i++) {
        if (!st.alive()) return;
        roll(i, 220);
        done = i + 1;
        ink(i);
        if (i % size === 0) ctx.sfx.tick();
        await st.wait(230);
      }
      home(400);
      await st.wait(400);
      if (!st.alive()) return;
      busy = false;
      if (printed.size < set.need) return say('One block, printed again and again. Try a new block!');
      say('A block that repeats makes a pattern.');
      if (finished) return;
      finished = true;
      const now = play();
      st.win(now.p.W / 2, now.p.H * 0.35, now.hoho);
      ctx.sfx.success();
      ctx.celebrate();
    }

    return {
      name: 'Print', hello: set.intro, intro: set.intro, sky: '#f7efd6', floor: 300,
      box: tall => (tall ? [6, 14, 388, 452] : [8, 14, 384, 232]),
      draw(now) {
        play = now;
        const { st, p, layer } = now();
        const at = p.tall
          ? { stamp: (i: number) => 65 + i * 90, stampY: 60, k: 1.4, tray: [55, 140, 290, 96] as const, slot: (i: number) => 110 + i * 90, slotY: 188, size: 70, roller: [200, 300] as const, paper: [10, 380, 380, 80] as const, over: 355, max: 1.15, fit: 46 }
          : { stamp: (i: number) => 176 + i * 60, stampY: 48, k: 1, tray: [74, 96, 184, 66] as const, slot: (i: number) => 108 + i * 58, slotY: 129, size: 50, roller: [322, 129] as const, paper: [14, 184, 372, 58] as const, over: 166, max: 0.85, fit: 52 };
        (set.stamps as Shape[]).forEach((id, i) => block(st, layer, at.stamp(i), at.stampY, at.k, id, 'tick', () => {
          if (busy) return;
          if (unit.length === 3) unit.length = 0;
          unit.push(id);
          now().ctx.sfx.tick();
          hold();
        }));
        // The block being made: tap it to hear the words again.
        const [tx, ty, tw, th] = at.tray;
        const tray = pic(st, tx + tw / 2, ty + th / 2, tw, th, 'Your block', 'story', () => say(line), b => {
          paperRect(st, -tw / 2, -th / 2, tw, th, 14, b, '#c99150');
          [0, 1, 2].forEach(i => slot(st, at.slot(i) - tx - tw / 2, at.slotY - ty - th / 2, at.size, at.size, b));
        }, layer);
        tray.removeAttribute('aria-pressed');
        const held = st.g(0, 0, layer);
        const hold = () => {
          held.replaceChildren();
          unit.forEach((id, i) => shape(st, st.g(at.slot(i), at.slotY, held), id, at.size / 58));
        };
        hold();
        const [px, py, pw, ph] = at.paper;
        paperRect(st, px, py, pw, ph, 8, layer);
        const prints = st.g(0, 0, layer);
        const step = () => (pw - 24) / strip.length;
        const x = (i: number) => px + 12 + step() / 2 + i * step();
        ink = i => {
          if (!i) prints.replaceChildren();
          shape(st, st.g(x(i), py + ph / 2, prints), strip[i], Math.min(at.max, step() / at.fit));
        };
        for (let i = 0; i < done; i++) ink(i);
        const [rx, ry] = at.roller;
        const roller = st.g(rx, ry, layer), b = st.paper(st.el('g', { class: 'mi-bob' }, roller));
        st.place(roller, rx, ry, 0, at.k);
        b.innerHTML = `<path d="M0 -30 V-12 M0 -12 H-30 V6 M0 -12 H30 V6" fill="none" stroke="#8a5a34" stroke-width="7" stroke-linecap="round"/><rect x="-36" y="0" width="72" height="28" rx="14" fill="#e8413a" ${L}/>`;
        pickable(st, roller, 84, 70, 26, 'Print', 'next', () => { void print(); });
        roll = (i, ms) => {
          if (i < 0) void st.go(roller, px + 26, py + 6, { s: at.k * 0.8, ms });
          else void st.go(roller, x(i) + 10, at.over, { s: at.k * 0.8, ms, ease: 'linear' });
        };
        home = ms => { void st.go(roller, rx, ry, { s: at.k, ms }); };
      },
    };
  };
}

// ---------- Explore 2: tap a picture, its shapes come apart with their names ----------
function apart(set: Explore3): () => Topic {
  return () => {
    const seen = new Set<string>();
    let chosen: string | null = null, finished = false;
    return {
      name: 'Shapes', hello: set.pictureIntro, intro: set.pictureIntro, sky: '#dff3d8', floor: 330,
      box: tall => (tall ? [16, 0, 368, 440] : [20, 16, 360, 272]),
      draw(play) {
        const { st, p, layer } = play();
        const k = p.tall ? 1.35 : 1;
        const stage = st.g(0, 0, layer);
        st.place(stage, ...(p.tall ? [-90, 0] : [0, 0]) as [number, number], 0, k);
        function show(key: string, fresh: boolean) {
          const chosenPic = PICTURES.find(x => x.id === key)!;
          stage.replaceChildren();
          picture(st, stage, chosenPic.parts, 182, 96, 1, 18).forEach((part, j) => {
            if (fresh) st.play(part, [{ transform: `translate(182px,${96 + (j - 1) * 44}px)` }, { transform: part.style.transform }], { duration: 700, delay: 450, fill: 'backwards' });
            const t = st.g(286, 96 + (j - 1) * 62, stage);
            st.el('rect', { x: -50, y: -16, width: 100, height: 32, rx: 10, fill: '#fffdf7', stroke: INK, 'stroke-width': 2 }, t);
            st.el('text', { y: 6, 'font-size': 16, fill: INK }, t, SHAPES[chosenPic.parts[j]][0]);
            if (fresh) st.play(t, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 900 + j * 450, fill: 'backwards' });
          });
        }
        const cards = set.pictures.map((key, i) => {
          const item = PICTURES.find(x => x.id === key)!;
          const [x, y] = p.tall ? [75 + i * 125, 374] : [120 + i * 108, 242];
          const o = st.g(x, y, layer);
          st.place(o, x, y, 0, p.tall ? 1.4 : 1);
          paperRect(st, -34, -42, 68, 84, 10, o);
          picture(st, o, item.parts, 0, 0, 0.55);
          pickable(st, o, 80, 96, 36, item.name, 'line', () => {
            const { ctx, say, p: page, hoho } = play();
            ctx.sfx.tick();
            chosen = key;
            cards.forEach(a => a.setAttribute('aria-pressed', String(a === o)));
            show(key, true);
            seen.add(key);
            let text = `A ${item.name}: ${item.parts.map(s => SHAPES[s][0]).join(', ')}.`;
            if (!finished && seen.size === set.pictures.length) {
              finished = true;
              st.win(page.W / 2, page.H * 0.35, hoho);
              ctx.sfx.success();
              ctx.celebrate();
              text = `${text} ${set.done}`;
            }
            say(text, text);
          });
          o.setAttribute('aria-pressed', String(chosen === key));
          return o;
        });
        if (chosen) show(chosen, false);
      },
    };
  };
}

export function grade3Explore(el: HTMLElement, ctx: ToyContext, set: Explore3): View {
  return popPages(el, ctx, ['Print', 'Shapes'], [printing(set), apart(set)]);
}

// ---------- Challenge: fill three boxes with blocks, one after another. Tap a filled box to empty it ----------
export function grade3Challenge(el: HTMLElement, q: Kind<'repeat' | 'build'>, ctx: ToyContext): Answer {
  const { st, root, say } = board(el);
  const repeat = q.kind === 'repeat';
  // What the child did is kept outside the drawing, so turning the device keeps it.
  const fill: (string | null)[] = q.order.map(() => null);
  let busy = false, solved = false, tries = 0, drawn = false;
  let acting = Promise.resolve();
  // Set by each drawing.
  let hold: () => void = () => {};
  let pip!: ReturnType<typeof guide>;
  let width = 400, height = 300;

  const redraw = fitted(st, p => {
    ({ W: width, H: height } = p);
    const layer = room(st, p, repeat ? '#f7e4f0' : '#c9ecf7', '#cfe3a4', repeat
      ? (p.tall ? { x: 6, y: 20, w: 388, h: 370, floor: 270 } : { x: 6, y: 46, w: 388, h: 198, floor: 190 })
      : (p.tall ? { x: 20, y: 20, w: 350, h: 370, floor: 290 } : { x: 44, y: 16, w: 322, h: 262, floor: 220 }));
    let spot: (i: number) => [number, number], choice: (i: number, n: number) => [number, number];
    let boxW: number, boxH: number, k: number, blockK: number;
    if (q.kind === 'repeat') {
      paperRect(st, 8, p.tall ? 36 : 52, 384, p.tall ? 88 : 72, 10, layer);
      q.row.forEach((tile, i) => {
        const o = st.g(p.tall ? 50 + i * 60 : 32 + i * 37, p.tall ? 80 : 88, layer);
        shape(st, o, FROM_TILE[tile], p.tall ? 1.1 : 0.7);
        if (!drawn) st.play(o.firstElementChild!, [{ opacity: 0, scale: '1.8' }, { opacity: 1, scale: '1' }], { duration: 250, delay: 300 + i * 200, fill: 'backwards' });
      });
      spot = i => (p.tall ? [110 + i * 90, 200] : [262 + i * 46, 88]);
      choice = (i, n) => (p.tall ? [200 - (n - 1) * 47 + i * 94, 330] : [226 - (n - 1) * 40 + i * 80, 210]);
      [boxW, boxH, k, blockK] = p.tall ? [72, 72, 1.1, 1.4] : [40, 48, 0.7, 1];
    } else {
      if (p.tall) paperRect(st, 26, 70, 108, 260, 12, layer);
      else paperRect(st, 50, 52, 90, 168, 12, layer);
      picture(st, layer, q.parts, p.tall ? 80 : 95, p.tall ? 200 : 136, p.tall ? 1.6 : 1);
      spot = i => (p.tall ? [200, 110 + i * 90] : [215, 76 + i * 60]);
      choice = i => (p.tall ? [320, 65 + i * 90] : [330, 45 + i * 68]);
      [boxW, boxH, k, blockK] = p.tall ? [72, 72, 1.3, 1.3] : [54, 54, 1, 1];
    }
    q.order.forEach((_, i) => slot(st, ...spot(i), boxW, boxH, layer));
    const held = st.g(0, 0, layer);
    hold = () => {
      held.replaceChildren();
      fill.forEach((tile, i) => {
        if (!tile) return;
        const o = st.g(...spot(i), held);
        shape(st, o, FROM_TILE[tile], k);
        pickable(st, o, boxW + 6, boxH + 6, boxH / 3, `Box ${i + 1}`, 'filled', () => {
          if (busy) return;
          fill[i] = null;
          ctx.sfx.tick();
          hold();
        });
      });
    };
    const tiles = [...new Set(q.tiles)];
    tiles.forEach((tile, i) => {
      block(st, layer, ...choice(i, tiles.length), blockK, FROM_TILE[tile], 'choice', () => {
        const free = fill.indexOf(null);
        if (busy || free < 0) return;
        fill[free] = tile;
        ctx.sfx.tick();
        hold();
      });
    });
    hold();
    pip = guide(st, p);
    if (solved) pip.mood('happy');
    drawn = true;
  });

  const has = () => !fill.includes(null);
  const empty = () => { fill.fill(null); hold(); };
  async function react(correct: boolean) {
    if (correct) {
      solved = true;
      st.win(width / 2, height * 0.35, pip);
      say(`Yes! ${q.note}`);
      return;
    }
    sad(st, pip);
    say(q.tip);
    // A first wrong try leaves a second one: unlock once the scene has finished.
    if (tries >= 2) return;
    await st.wait(1400);
    if (!st.alive()) return;
    empty();
    pip.mood('calm');
    busy = false;
  }
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      if (!has()) return null;
      const answer = fill.slice() as string[];
      const correct = answer.join() === q.order.join();
      if (!correct) tries++;
      busy = true;
      say('');
      pip.mood('calm');
      acting = react(correct);
      return answer;
    },
    hasAnswer: has,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { fill.fill(null); busy = false; solved = false; say(''); redraw(); },
    destroy: () => { st.destroy(); root.remove(); },
  };
}
