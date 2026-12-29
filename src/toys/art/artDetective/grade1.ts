// Grade 1 in mode main: the pop-up page takes the shape of the screen. Everything on the page is drawn once
// into one layer; turning the device only moves it, so what the child did stays.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { ArtAnswer, ArtQuestion, Explore1 } from '../../../packs/art/artDetective';
import { button, h } from '../../../ui/dom';
import { fitted } from '../../math/measureIt/grade1';
import { createStage, type Stage2D } from '../../math/measureIt/stage';
import { art, forever, hop, only, pic, press, shake, word, type Art, type Page, type Say } from '../../gp/whoseView/scenes';
import { stamp, tile } from '../../gp/sourceSleuth/scenes';
import { YES } from '../../gp/sourceSleuth/art';
import {
  at, BOOK, C, card, CUSHION, FACE, FIG, FLOWER, framed, HEART, L, LENS, line, P, PAINTPOT, PBRUSH, RAINBOW, ROCK, SKIN,
  THING, ticked, WEAVE,
} from './art';
import { paper, read, TITLE } from './scenes';

/** x, y, width and height of what a layout draws. */
type Box = [number, number, number, number];
/** Two layouts, upright and wide; `move` puts the pieces where the chosen one wants them. */
interface Plan { boxes: [Box, Box]; move: (wide: boolean) => void }

/**
 * A page whose whole content lives in one layer. `view` is the stage as the scenes see it: they draw
 * into the layer and use its coordinates. `lay` fits the layer to the screen, and again when it turns.
 */
function sheet(sky: string, floor: string, top: number) {
  const st = createStage();
  const layer = st.el<SVGSVGElement>('g');
  const pip = st.hohoAt(34, 300, 0.45);
  let tx = 0, ty = 0, s = 1;
  const onPage = (x: number, y: number): [number, number] => [tx + x * s, ty + y * s];
  const view: Stage2D = {
    ...st,
    svg: layer,
    el: <T extends SVGElement = SVGElement>(tag: string, attrs: Record<string, string | number> = {}, parent: Element = layer, text?: string | number) => st.el<T>(tag, attrs, parent, text),
    g: (x = 0, y = 0, parent: Element = layer) => st.g(x, y, parent),
    burst: (x, y, colors, n) => st.burst(...onPage(x, y), colors, n),
    win: (x, y, who) => st.win(...onPage(x, y), who),
  };
  const lay = ({ boxes, move }: Plan) => {
    fitted(st, p => {
      // Upright, Hoho stands under the pictures; wide, at their left.
      const side = p.tall ? 6 : 62, height = p.H - top - (p.tall ? 62 : 6);
      const scale = ([, , w, ht]: Box) => Math.min((p.W - 2 * side) / w, height / ht);
      const wide = scale(boxes[1]) > scale(boxes[0]);
      const [x, y, w, ht] = boxes[wide ? 1 : 0];
      s = scale([x, y, w, ht]);
      tx = (p.W - w * s) / 2 - x * s;
      ty = top + (height - ht * s) / 2 - y * s;
      const f = p.H - 80;
      st.el('rect', { ...p.all, fill: sky });
      st.el('path', { d: `M-900 ${f} H0 Q${p.W / 4} ${f - 12} ${p.W / 2} ${f} T${p.W} ${f - 4} H${p.W + 900} V${p.H + 900} H-900Z`, fill: floor });
      st.el('rect', { ...p.all, fill: '#fffaf0', opacity: 0.45 });
      st.svg.append(pip, layer);
      st.place(pip, 34, p.H - 6, 0, 0.45);
      layer.setAttribute('transform', `translate(${tx} ${ty}) scale(${s})`);
      move(wide);
    });
  };
  return { st, view, pip, lay };
}

// ---------- Explore 1: the magnifying glass finds art in a room ----------
function artWalk(page: Page, set: Explore1['walk']): Plan {
  const { st, ctx, say, pip, later } = page;
  const top = st.g(0, 0);
  const seen = new Set<string>();
  const shelf = art(st, st.svg, line('M20 306 H380', '#8a5a34', 8));
  const glass = art(st, st.svg, LENS, 200, 218, 1.3);
  glass.classList.add('mi-ghost');
  let shown: Element = top, chosen: number | null = null, wideNow = false;
  const THINGS: Record<Explore1['walk']['things'][number]['id'], { draw: string; spots: [[number, number], [number, number]]; k: number; play: () => void }> = {
    painting: { draw: framed(86, 62) + RAINBOW, spots: [[96, 140], [62, 78]], k: 1.15, play: () => { const r = paper(st, shown, RAINBOW, 200, 392, 3.4); forever(st, r.b, [{ scale: '.9' }, { scale: '1.08' }], 700, { direction: 'alternate' }); } },
    card: { draw: card(56, 66) + at(0, 4, 1.2, HEART), spots: [[300, 130], [174, 78]], k: 1.35, play: () => {
      const c = paper(st, shown, card(70, 82) + at(0, 4, 1.6, HEART), 130, 392);
      paper(st, shown, FIG.teacher('happy'), 280, 440, 1.4, 200);
      later(500, () => { void st.go(c, 230, 392, { ms: 900 }); });
      later(1400, () => paper(st, shown, HEART, 300, 320, 1.4));
    } },
    comic: { draw: BOOK, spots: [[112, 268], [62, 178]], k: 1.7, play: () => [THING['💧'], THING['🐌'], THING['🦋']].forEach((m, i) => later(i * 550, () => {
      paper(st, shown, card(88, 84), 100 + i * 100, 384);
      paper(st, shown, m, 100 + i * 100, 388, 1, 80);
      ctx.sfx.tick();
    })) },
    cushion: { draw: CUSHION, spots: [[292, 268], [174, 178]], k: 1.7, play: () => {
      const c = paper(st, shown, CUSHION, 160, 400, 2.1);
      paper(st, shown, FIG.girl('happy'), 280, 440, 1.4, 150);
      later(600, () => forever(st, c.b, [{ rotate: '-9deg' }, { rotate: '9deg' }], 500, { direction: 'alternate' }));
    } },
  };
  const spotOf = (i: number) => THINGS[set.things[i].id].spots[wideNow ? 1 : 0];
  let cheered = false;
  const els: Art[] = set.things.map((thing, i) => {
    const { draw, spots, k, play } = THINGS[thing.id];
    return pic(st, ...spots[0], 100, 92, thing.name, 'thing', () => {
      only(els, i);
      chosen = i;
      st.svg.append(glass);
      const [x, y] = spotOf(i);
      void st.go(glass, x + 40, y + 28, { s: 1, ms: 600 });
      ctx.sfx.tick();
      hop(st, els[i].b, 500);
      top.replaceChildren();
      shown = st.g(0, 0, top);
      const mine = shown;
      const first = !seen.has(thing.id);
      seen.add(thing.id);
      later(600, () => { if (mine === shown) play(); });
      pip.mood('happy');
      say(thing.short, thing.long);
      if (seen.size === set.things.length && first) later(4200, () => {
        if (!cheered) { cheered = true; st.win(wideNow ? 390 : 200, wideNow ? 132 : 440, pip); ctx.sfx.success(); ctx.celebrate(); }
        say(set.done.short, set.done.long);
      });
    }, b => art(st, b, draw, 0, 0, k));
  });
  st.svg.append(glass);
  say(set.intro.short, set.intro.long);
  return {
    boxes: [[30, 88, 340, 400], [10, 30, 540, 196]],
    // wide: the room at the left, what the glass finds at the right
    move: wide => {
      wideNow = wide;
      st.place(top, wide ? 190 : 0, wide ? -268 : 0);
      st.place(shelf, 0, wide ? 32 : 0, 0, wide ? 0.6 : 1);
      els.forEach((e, i) => st.place(e, ...spotOf(i)));
      if (chosen === null) st.place(glass, wide ? 118 : 200, wide ? 128 : 218, 0, 1.3);
      else st.place(glass, spotOf(chosen)[0] + 40, spotOf(chosen)[1] + 28);
    },
  };
}

// ---------- Explore 2: two hands turn a plain thing into art ----------
function makeIt(page: Page, set: Explore1['hands']): Plan {
  const { st, ctx, say, pip, later } = page;
  const top = st.g(0, 0);
  art(st, st.svg, `<ellipse rx="150" ry="34" fill="#c98b52" ${L}/>`, 200, 282);
  const work = st.g(0, 0, top);
  const made = new Set<string>();
  const MAKE: Record<Explore1['hands']['things'][number]['id'], { raw: string; done: string }> = {
    rock: { raw: ROCK, done: ROCK + at(0, 2, 0.6, FACE('happy')) + at(-16, -18, 0.45, FLOWER) },
    clay: { raw: P('M-26 16 Q-30 -14 0 -16 Q30 -14 26 16Z', '#c96b42'), done: PAINTPOT },
    wool: { raw: C(0, 0, 22, '#e8413a') + line('M-18 -10 Q0 8 20 -4 M-20 6 Q0 -16 16 14 M14 16 q14 10 18 0', '#fffdf7', 3), done: WEAVE },
  };
  let run = 0, cheered = false;
  const els: Art[] = set.things.map((thing, i) => tile(st, 96 + i * 104, 430, 96, 108, [thing.name, MAKE[thing.id].raw], thing.name, 'material', () => {
    const mine = ++run;
    only(els, i);
    work.replaceChildren();
    ctx.sfx.tick();
    const raw = paper(st, work, MAKE[thing.id].raw, 200, 236, 2.4);
    const hands = paper(st, work, SKIN, 200, 110, 2);
    later(300, () => { void st.go(hands, 200, 208, { ms: 500 }); });
    later(900, () => forever(st, hands.b, [{ rotate: '-14deg' }, { rotate: '14deg' }], 180, { direction: 'alternate' }));
    later(2000, () => {
      if (mine !== run) return;
      raw.remove();
      paper(st, work, MAKE[thing.id].done, 200, 222, 2.8);
      void st.go(hands, 200, 60, { ms: 500 }).then(() => hands.remove());
      st.burst(200, 210);
      pip.mood('happy');
      made.add(thing.id);
      const all = made.size === set.things.length;
      if (all && !cheered) { cheered = true; st.win(200, 200, pip); ctx.sfx.success(); ctx.celebrate(); }
      say(thing.short, all ? `${thing.long} ${set.done.long}` : thing.long);
    });
    say(set.watch.short, set.watch.long);
  }, '#fffdf7', 0.9));
  say(set.intro.short, set.intro.long);
  return {
    boxes: [[40, 70, 320, 420], [46, 66, 424, 260]],
    // wide: the three materials stand in a column beside the table
    move: wide => els.forEach((e, i) => st.place(e, wide ? 430 : 96 + i * 104, wide ? 116 + i * 84 : 430, 0, wide ? 0.75 : 1)),
  };
}

export function grade1Explore(el: HTMLElement, ctx: ToyContext, set: Explore1): View {
  type Topic = [name: string, sky: string, floor: string, build: (page: Page) => Plan];
  const topics: Topic[] = [
    [set.walk.tab, '#fde9d2', '#e3c79a', p => artWalk(p, set.walk)],
    [set.hands.tab, '#d9f0fb', '#cfe3a4', p => makeIt(p, set.hands)],
  ];
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'verdict' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'mi-page' });
  let st: Stage2D | undefined;
  const tabs = topics.map(([name], i) => button(name, () => show(i), 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2 aria-pressed:bg-slate-800 aria-pressed:text-white', 'scene-topic'));
  function show(topic: number) {
    st?.destroy();
    const [, sky, floor, build] = topics[topic];
    const page = sheet(sky, floor, 36); // the top stays free for "Start again"
    const mine = st = page.st;
    let ready = false; // the first line is shown, not spoken
    const say: Say = (short, long = short) => {
      if (!mine.alive()) return;
      out.textContent = short;
      if (ready && ctx.autoRead) void ctx.speech.speak(long).catch(() => {});
    };
    const later = (ms: number, fn: () => void) => { void mine.wait(ms).then(() => { if (mine.alive()) fn(); }); };
    holder.replaceChildren(mine.root);
    tabs.forEach((b, i) => press(b, i === topic));
    page.lay(build({ st: page.view, ctx, say, pip: page.pip, later }));
    ready = true;
  }
  const tabRow = h('div', { class: 'mi-tabs grid gap-2' }, ...tabs);
  tabRow.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
  const sayRow = h('div', { class: 'flex items-center justify-center', role: 'scene-say' }, out);
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, tabRow, holder, sayRow));
  el.append(root);
  show(0);
  return { destroy: () => { st?.destroy(); root.remove(); } };
}

// ---------- Challenge: tap 2 of 4 pictures ----------
export function grade1Challenge(el: HTMLElement, q: Extract<ArtQuestion, { options: string[] }>, ctx: ToyContext): ChallengeView<ArtAnswer> {
  const { st, view, pip, lay } = sheet('#f7efd6', '#cfe3a4', 4);
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const say = (text: string) => { if (st.alive()) out.textContent = text; }; // Challenge never speaks on its own
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);

  if (q.kind === 'like') {
    art(view, view.svg, framed(280, 166, q.topic === 'night' ? '#27345c' : '#bfe3ff'), 200, 128);
    q.art.split(' ').forEach((e, i) => paper(view, view.svg, THING[e], 120 + i * 80, i === 1 ? 156 : 112, 1.4, i * 150));
  } else if (q.kind === 'why') {
    paper(view, view.svg, FIG.girl('happy'), 130, 200, 1.9);
    paper(view, view.svg, framed(110, 86), 266, 126, 1, 150);
    paper(view, view.svg, HEART, 266, 126, 1.8, 250);
    paper(view, view.svg, PBRUSH, 226, 188, 1, 300);
  } else {
    paper(view, view.svg, SKIN, 200, 130, 3);
    paper(view, view.svg, FIG.kid('happy'), 66, 212, 1.4, 150);
    paper(view, view.svg, PBRUSH, 310, 170, 1.4, 250);
  }
  word(view, view.svg, 200, 236, TITLE[q.kind] ?? `The ${q.topic} painting`, 19);

  const got: number[] = [];
  let busy = false, tries = 0, acting = Promise.resolve();
  const paint = () => els.forEach((e, i) => press(e, got.includes(i)));
  const els: Art[] = q.options.map((option, i) => {
    const label = option.slice(option.indexOf(' ') + 1);
    return tile(view, 108 + (i % 2) * 184, 372 + (i >> 1) * 116, 168, 108, [label, ticked(option)], label, 'tick', () => {
      if (busy) return;
      const n = got.indexOf(i);
      if (n >= 0) got.splice(n, 1);
      else { got.push(i); if (got.length > 2) got.shift(); }
      ctx.sfx.tick();
      paint();
      say(label);
      read(ctx, label);
    });
  });
  paint();
  say('Tap 2.');
  lay({
    boxes: [[20, 40, 360, 504], [45, 32, 677, 228]],
    // wide: the picture at the left, the four cards at its right
    move: wide => els.forEach((e, i) => st.place(e, (wide ? 460 : 108) + (i % 2) * (wide ? 176 : 184), (wide ? 88 : 372) + (i >> 1) * 116)),
  });

  const right = (a: string[]) => a.length === q.right.length && q.right.every(r => a.includes(r));
  async function act(correct: boolean) {
    if (correct) { got.forEach(i => { stamp(view, els[i], YES, 66, -38); hop(view, els[i].b); }); view.win(200, 240, pip); return; }
    pip.mood('hmm');
    const wrong = got.filter(i => !q.right.includes(q.options[i]));
    wrong.forEach(i => shake(view, els[i].b));
    if (tries >= 2) return;
    await st.wait(1600);
    wrong.forEach(i => got.splice(got.indexOf(i), 1));
    paint();
    pip.mood('calm');
  }
  return {
    getAnswer: () => {
      if (got.length !== 2) return null;
      const answer = got.map(i => q.options[i]), correct = right(answer);
      if (!correct) tries++;
      busy = true;
      pip.mood('calm');
      // A first wrong try leaves a second one: unlock once the scene has finished.
      acting = act(correct).then(() => { if (!correct && tries < 2) busy = false; });
      return answer;
    },
    hasAnswer: () => got.length === 2,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { got.length = 0; paint(); say(''); pip.mood('calm'); busy = false; },
    destroy: () => { st.destroy(); root.remove(); },
  };
}
