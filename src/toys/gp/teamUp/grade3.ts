// Grade 3 in mode main: the same pop-up pictures, laid out to the shape of the screen. Every drawing is
// made again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore3, TeamAnswer, TeamQuestion } from '../../../packs/gp/teamUp';
import { h } from '../../../ui/dom';
import { L as EDGE } from '../../math/measureIt/art';
import { fitted } from '../../math/measureIt/grade1';
import { createStage } from '../../math/measureIt/stage';
import { guide } from '../../math/patterns/grade1';
import { action, planetPages, type Topic } from '../myPlanet/grade1';
import { card } from '../questionQuest/art';
import { tile } from '../sourceSleuth/scenes';
import { art, bubble, forever, hop, pic, popUp, press, shake, word, type Art } from '../whoseView/scenes';
import {
  APPLE, at, BIRD, C, DROP, FACE, FIG, HEART, line, P, PIN_ART, SCENES, SPARK, SPROUT, TREE, txt, YES,
} from './art';
import { room, scaleOf } from './grade2';
import { board, paper, read } from './scenes';

type Page = Parameters<Parameters<typeof fitted>[1]>[0];

// ---------- Explore 1: each idea said politely joins the poster ----------
function planBoard(set: Explore3['plan']): Topic {
  const got = new Set<number>();
  let finished = false;
  return {
    tab: set.tab, hello: set.intro.short, intro: set.intro.long,
    draw({ st, p, say, ctx, later }) {
      // Upright: the poster above the friends. Wide: the friends stand beside it, if that is larger.
      const upright = { x: 44, y: 62, w: 312, h: 430, floor: 320 }, beside = { x: 70, y: 62, w: 574, h: 240, floor: 290 };
      const wide = !p.tall && scaleOf(p, beside) > scaleOf(p, upright);
      const layer = room(st, p, '#fff1d8', '#e3c79a', wide ? beside : upright);
      art(st, layer, board(250, 230), 200, 182);
      const layers = set.ideas.map(() => st.g(0, 0, layer));
      let pip!: ReturnType<typeof guide>;
      const IDEA = {
        girl: { draw: DROP, add: (c: Element) => { paper(st, c, DROP, 200, 160, 4.2); } },
        boy: { draw: txt('1 2 3', 24, 0, 8), add: (c: Element) => { [0, 1, 2].forEach(i => paper(st, c, at(-34, 0, 0.6, YES) + line('M-18 0 H36', '#4fb3ea', 5), 200, 234 + i * 20, 1, i * 150)); } },
        baby: { draw: P('M-26 -10 H26 V10 H-26Z', '#2f6fd0'), add: (c: Element) => { paper(st, c, P('M-90 -17 H90 V17 H-90Z', '#2f6fd0') + txt(set.poster, 20, 0, 7, '#fffdf7'), 200, 92); } },
      };
      const els: Art[] = set.ideas.map((idea, i) => tile(st, ...(wide ? [396 + i * 96, 182] : [96 + i * 104, 424]) as [number, number], 96, 130,
        [idea.name, at(0, 26, 0.62, FIG[idea.id]('happy')) + at(26, -24, 0.55, IDEA[idea.id].draw)], idea.name, 'idea', () => {
          ctx.sfx.tick();
          if (got.has(i)) {
            got.delete(i);
            layers[i].replaceChildren();
            press(els[i], false);
            return say(set.off.short, set.off.long);
          }
          got.add(i);
          press(els[i], true);
          IDEA[idea.id].add(layers[i]);
          pip.mood('happy');
          say(idea.short, idea.long);
          if (got.size === set.ideas.length) later(3600, () => {
            if (got.size !== set.ideas.length) return;
            if (!finished) { finished = true; st.win(p.W / 2, p.H * 0.3, pip); ctx.sfx.success(); ctx.celebrate(); }
            say(set.done.short, set.done.long);
          });
        }, '#fffdf7', 0.9, layer));
      got.forEach(i => { press(els[i], true); IDEA[set.ideas[i].id].add(layers[i]); });
      pip = guide(st, p);
      if (got.size) pip.mood('happy');
      return pip;
    },
  };
}

// ---------- Explore 2: what you say changes what the head teacher sees ----------
function askGarden(set: Explore3['garden']): Topic {
  const got = new Set<number>();
  type Grown = [markup: string, x: number, y: number, k: number];
  const WORD: Record<Explore3['garden']['words'][number]['id'], { draw: string; fact: boolean; grows: Grown[] }> = {
    air: { draw: at(0, 2, 0.8, TREE), fact: true, grows: [[TREE, 230, 200, 1.6], [BIRD, 292, 110, 1.1]] },
    food: { draw: at(0, 2, 1, APPLE), fact: true, grows: [[SPROUT, 190, 236, 1.6], [APPLE, 252, 238, 1.3], [APPLE, 286, 244, 1]] },
    want: { draw: at(0, 0, 1.4, HEART), fact: false, grows: [[HEART, 330, 170, 1.6]] },
    cool: { draw: at(0, 0, 0.85, FACE('happy')), fact: false, grows: [[SPARK, 316, 226, 1.3]] },
  };
  return {
    tab: set.tab, hello: set.intro.short, intro: set.intro.long,
    draw({ st, p, say, ctx }) {
      const upright = { x: 10, y: 46, w: 380, h: 492, floor: 262 }, beside = { x: 10, y: 46, w: 692, h: 240, floor: 262 };
      const wide = !p.tall && scaleOf(p, beside) > scaleOf(p, upright);
      const layer = room(st, p, '#c9ecf7', '#cfe3a4', wide ? beside : upright);
      const top = st.g(0, 0, layer);
      let pip!: ReturnType<typeof guide>;
      function paint() {
        top.replaceChildren();
        art(st, top, card(376, 236, '#eaf6dc', 24), 200, 166);
        paper(st, top, FIG.teacher(got.size ? 'happy' : 'calm'), 72, 264, 1.9);
        art(st, top, `<ellipse rx="90" ry="20" fill="#9a6038" ${EDGE}/>`, 240, 252);
        got.forEach(i => {
          const { id } = set.words[i];
          WORD[id].grows.forEach(([m, x, y, k], n) => {
            const a = paper(st, top, m, x, y, k, n * 120);
            if (id === 'want') forever(st, a.b, [{ scale: '.8' }, { scale: '1.15' }], 600, { direction: 'alternate' });
          });
        });
        const facts = [...got].filter(i => WORD[set.words[i].id].fact).length;
        if (got.size) bubble(st, 150, 82, 190, 52, c => { word(st, c, 0, 7, set.asks[facts], 18); }, 300, top);
      }
      const els: Art[] = set.words.map((w, i) => tile(st,
        ...(wide ? [470 + (i % 2) * 154, 108 + (i >> 1) * 116] : [108 + (i % 2) * 184, 372 + (i >> 1) * 112]) as [number, number],
        wide ? 150 : 168, wide ? 112 : 104, [w.name, WORD[w.id].draw], w.name, 'words', () => {
          const was = got.has(i);
          if (was) got.delete(i); else got.add(i);
          press(els[i], !was);
          ctx.sfx.tick();
          paint();
          pip.mood('calm');
          say(was ? 'Taken back.' : w.name, was ? set.back : w.long);
        }, '#fffdf7', 1, layer));
      got.forEach(i => press(els[i], true));
      paint();
      pip = guide(st, p);
      return pip;
    },
  };
}

export function grade3Explore(el: HTMLElement, ctx: ToyContext, set: Explore3): View {
  return planetPages(el, ctx, [set.plan.tab, set.garden.tab], [() => planBoard(set.plan), () => askGarden(set.garden)]);
}

// ---------- Challenge: pin 2 of 4 pictures on the team board ----------
type PinQuestion = Extract<TeamQuestion, { targets: unknown }>;

/** Where everything stands: pictures two by two under the board, in one row, or beside it, whichever keeps them largest. */
function layout(p: Page) {
  const under = {
    frame: { x: 10, y: 0, w: 380, h: 498, floor: 270 }, mid: 200, w: 168, ht: 108,
    home: (i: number): [number, number] => [108 + (i % 2) * 184, 328 + (i >> 1) * 112],
  };
  const row = {
    frame: { x: 2, y: 0, w: 396, h: 392, floor: 270 }, mid: 200, w: 96, ht: 112,
    home: (i: number): [number, number] => [53 + i * 98, 332],
  };
  const beside = {
    frame: { x: 10, y: 0, w: 642, h: 274, floor: 236 }, mid: 176, w: 150, ht: 112,
    home: (i: number): [number, number] => [420 + (i % 2) * 154, 100 + (i >> 1) * 116],
  };
  const size = (l: typeof under) => scaleOf(p, l.frame) * Math.min(l.w, l.ht);
  return [under, row, beside].reduce((best, l) => (size(l) > size(best) ? l : best));
}

export function grade3Challenge(el: HTMLElement, q: PinQuestion, ctx: ToyContext): ChallengeView<TeamAnswer> {
  const { options, targets, lines, prompt } = q;
  const story = `${lines[0]} ${prompt}`;
  // What the child did is kept outside the drawing, so turning the device keeps it.
  const got: number[] = [];
  let busy = false, tries = 0;
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-7', role: 'say', text: 'Pin 2 pictures.' });
  out.setAttribute('aria-live', 'polite');
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);

  // Set by each drawing.
  let lay: (move: boolean) => void = () => {};
  let els: Art[] = [];
  let pip!: ReturnType<typeof guide>;
  let page!: Page;

  fitted(st, p => {
    page = p;
    const L = layout(p);
    const layer = room(st, p, '#f7efd6', '#e3c79a', L.frame);
    const [title, markup] = SCENES[lines[0]];
    const slot = (k: number) => L.mid - 68 + k * 136;
    // Tap the sign to hear the story.
    action(pic(st, L.mid, 34, 260, 62, story, 'story', () => { out.textContent = lines[0]; read(ctx, story); }, b => {
      art(st, b, card(260, 58, '#fffdf7', 20));
      word(st, b, -10, 7, title, 20);
      word(st, b, 106, 7, '🔊', 18);
    }, layer));
    art(st, layer, P('M-160 -98 H160 V98 H-160Z', '#c98b52') + P('M-148 -86 H148 V86 H-148Z', '#f2d9a8'), L.mid, 168);
    [0, 1].forEach(k => art(st, layer, `<rect x="-62" y="-58" width="124" height="116" rx="14" fill="none" stroke="#8a5a34" stroke-width="3" stroke-dasharray="8 8"/>`, slot(k), 174));
    popUp(st, art(st, layer, markup, L.mid + 150, 62, 0.9).b, 200);
    const pins = st.g(0, 0, layer);
    pins.classList.add('mi-ghost');
    els = options.map((text, i) => {
      const [short, draw] = PIN_ART[text];
      return pic(st, ...L.home(i), L.w, L.ht, text, 'choice', () => {
        if (busy) return;
        const n = got.indexOf(i);
        if (n >= 0) got.splice(n, 1);
        else { got.push(i); if (got.length > 2) got.shift(); }
        ctx.sfx.tick();
        lay(true);
        out.textContent = short;
        read(ctx, text);
      }, b => {
        art(st, b, card(L.w - 6, L.ht - 6, '#fffdf7'));
        art(st, b, draw, 0, -10);
        word(st, b, 0, L.ht / 2 - 12, short, L.w < 120 ? 13 : 15);
      }, layer);
    });
    lay = move => {
      els.forEach((e, i) => {
        const k = got.indexOf(i);
        press(e, k >= 0);
        const [x, y] = k < 0 ? L.home(i) : [slot(k), 174];
        const s = k < 0 ? 1 : Math.min(116 / L.w, 108 / L.ht);
        if (k >= 0) layer.append(e);
        if (move) void st.go(e, x, y, { s, ms: k < 0 ? 350 : 450 });
        else st.place(e, x, y, 0, s);
      });
      layer.append(pins);
      pins.replaceChildren();
      got.forEach((_, k) => paper(st, pins, C(0, 0, 8, '#e8413a'), slot(k), 128, 1, move ? 300 : 0));
    };
    lay(false);
    pip = guide(st, p);
  });

  const has = () => got.length === 2;
  const clear = () => { got.length = 0; lay(true); };
  let acting: Promise<void> | undefined;
  /** Check: the right pictures hop; the others shake and, after a first try, everything goes back. */
  async function react() {
    busy = true;
    pip.mood('calm');
    const wrong = got.filter(i => !targets.includes(options[i]));
    if (!wrong.length) {
      got.forEach(i => hop(st, els[i].b));
      st.win(page.W / 2, page.H * 0.35, pip);
      return;
    }
    tries++;
    pip.mood('hmm');
    wrong.forEach(i => shake(st, els[i].b));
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
      const answer = got.map(i => options[i]);
      acting = react();
      return answer;
    },
    hasAnswer: has,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { clear(); busy = false; tries = 0; acting = undefined; out.textContent = 'Pin 2 pictures.'; pip.mood('calm'); },
    destroy: () => { st.destroy(); root.remove(); },
  };
}
