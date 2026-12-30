// Grade 2 in mode main: fish tones on the same full-screen pop-up page as grade 1. The pictures only
// move when the screen changes shape, so turning the device keeps what the child did.
import type { ToyContext, View } from '../../../core/types';
import type { ColorQuestion, Explore2 } from '../../../packs/art/colorLab';
import { L } from '../../math/measureIt/art';
import { chooser } from '../../math/measureIt/rest';
import type { Stage2D } from '../../math/measureIt/stage';
import { sad } from '../../math/mirrorMove/page';
import { popChallenge, popExplore } from './grade1';
import { label, pickable, pour, type Answer, type Page, type Play, type Scene } from './scenes';

const INK = '#3a2a24';
const WHITE = '#ffffff', BLACK = '#1f1a17';

// ---------- paper pieces ----------
/** A fish that faces left, centre at 0,0. */
function fish(st: Stage2D, x: number, y: number, fill: string, k = 1) {
  const o = st.g(x, y), body = st.el('g', {}, o), b = st.paper(st.el('g', {}, body));
  b.setAttribute('transform', `scale(${k})`);
  b.innerHTML = `<path class="cl-skin" d="M22 0 L46 -22 Q40 0 46 22Z" fill="${fill}" ${L}/><ellipse class="cl-skin" rx="33" ry="23" fill="${fill}" ${L}/><circle cx="-17" cy="-6" r="7" fill="#fff"/><circle cx="-18" cy="-6" r="3.8" fill="${INK}"/><path d="M-29 7 q6 5 12 1" fill="none" stroke="#fffdf7" stroke-width="2.5" stroke-linecap="round"/>`;
  return Object.assign(o, {
    body,
    paint(colour: string) { b.querySelectorAll('.cl-skin').forEach(p => p.setAttribute('fill', colour)); o.dataset.hex = colour; },
  });
}
function tube(st: Stage2D, x: number, y: number, fill: string, text: string) {
  const o = st.g(x, y), b = st.paper(st.el('g', { class: 'mi-bob' }, o));
  b.innerHTML = `<path d="M-18 -46 H18 L12 -8 H-12Z" fill="${fill}" ${L}/><rect x="-8" y="-9" width="16" height="11" rx="3" fill="#c9d3da" ${L}/><path d="M-20 -54 H20 V-46 H-20Z" fill="#c9d3da" ${L}/>`;
  label(st, 0, 22, text, o);
  return o;
}
const squash = (st: Stage2D, e: Element) => st.play(e, [{ scale: '1 1' }, { scale: '1.12 .9' }, { scale: '1 1' }], { duration: 400 });

// ---------- Explore: pick a fish colour, then drop white or black on it ----------
function tonesExplore({ st, ctx, say }: Page, set: Explore2) {
  let hue = set.hues[0], tone = 2, busy = false, finished = false;
  const seen = new Set<number>();
  const picks = set.hues.map((hu, i) => {
    const o = fish(st, 118 + i * 82, 34, hu.tones[2], 0.6);
    return pickable(st, o, 70, 56, 16, `${hu.name} fish`, 'hue', () => {
      if (busy) return;
      hue = hu;
      tone = 2;
      ctx.sfx.tick();
      paint();
      say(set.middle);
    });
  });
  const f = fish(st, 200, 135, hue.tones[tone], 1.7);
  f.style.pointerEvents = 'none';
  f.dataset.role = 'blob';
  const shells = set.hues[0].tones.map((_, i) => {
    const o = st.g(136 + i * 32, 206);
    o.style.pointerEvents = 'none';
    st.el('circle', { r: 13, stroke: INK, 'stroke-width': 2.5 }, o);
    return o;
  });
  function paint() {
    f.paint(hue.tones[tone]);
    picks.forEach((o, i) => o.setAttribute('aria-pressed', String(set.hues[i] === hue)));
    shells.forEach((s, i) => {
      s.firstElementChild!.setAttribute('fill', hue.tones[i]);
      void st.go(s, 136 + i * 32, i === tone ? 196 : 206, { s: i === tone ? 1.35 : 1, ms: 300 });
    });
  }
  const drop = async (d: number, x: number, colour: string) => {
    if (busy) return;
    const next = Math.max(0, Math.min(4, tone + d));
    if (next === tone) { say(d < 0 ? 'This is as light as it gets.' : 'This is as dark as it gets.'); return; }
    busy = true;
    await pour(st, ctx, x, 218, 200, 120, colour);
    tone = next;
    seen.add(tone);
    paint();
    squash(st, f.body);
    say(d < 0 ? set.lighter : set.darker);
    if (!finished && seen.has(0) && seen.has(4)) {
      finished = true;
      st.win(200, 135);
      ctx.sfx.success();
      ctx.celebrate();
      say(set.done);
    }
    busy = false;
  };
  pickable(st, tube(st, 124, 268, WHITE, 'Add white'), 74, 88, 14, 'Add white paint', 'line', () => { void drop(-1, 124, WHITE); });
  pickable(st, tube(st, 276, 268, BLACK, 'Add black'), 74, 88, 14, 'Add black paint', 'line', () => { void drop(1, 276, BLACK); });
  paint();
  say(set.intro);
}

export function grade2Explore(el: HTMLElement, ctx: ToyContext, set: Explore2): View {
  return popExplore(el, ctx, '#c9ecf7', { x: 80, y: 6, w: 240, h: 290 }, page => tonesExplore(page, set));
}

// ---------- Challenge ----------
type Tone = Extract<ColorQuestion, { swatches: unknown }>;

/** Tap four fish into the line, darkest or lightest first. */
function lineUp(q: Tone, ctx: ToyContext) {
  return ({ st, say, pip, busy }: Scene): Play => {
    const darkFirst = q.kind === 'darkest';
    const slot = (i: number): [number, number] => [83 + i * 78, 228];
    q.swatches.forEach((_, i) => {
      const [x, y] = slot(i);
      const hole = st.el('ellipse', { cx: x, cy: y + 26, rx: 32, ry: 9, fill: '#fffdf7', stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '5 5' });
      hole.style.pointerEvents = 'none';
    });
    label(st, 83, 288, darkFirst ? 'Darkest' : 'Lightest', st.svg, 16);
    label(st, 317, 288, darkFirst ? 'Lightest' : 'Darkest', st.svg, 16);
    const home: [number, number][] = [[65, 110], [155, 88], [245, 126], [335, 86]];
    let line: number[] = [];
    const place = () => els.forEach((o, i) => {
      const at = line.indexOf(i), [x, y] = at < 0 ? home[i] : slot(at);
      void st.go(o, x, y, { ms: 450 });
    });
    const els = q.swatches.map((s, i) => {
      const o = fish(st, ...home[i], s.hex, 0.85);
      pickable(st, o, 76, 54, 16, `Fish ${i + 1}`, 'fish', () => {
        if (busy()) return;
        const at = line.indexOf(i);
        if (at < 0) line.push(i); else line.splice(at, 1);
        ctx.sfx.tick();
        place();
      });
      return o;
    });
    const reset = () => { line = []; place(); };
    return {
      has: () => line.length === els.length,
      answer: () => line.map(i => q.swatches[i].id).join(','),
      async act(correct, tries) {
        if (correct) {
          els.forEach((o, i) => st.play(o.body, [{ translate: '0 0' }, { translate: '0 -18px' }, { translate: '0 0' }], { duration: 450, delay: line.indexOf(i) * 140 }));
          st.win(200, 170, pip);
          say(darkFirst ? 'Yes! Dark to light.' : 'Yes! Light to dark.');
          return;
        }
        sad(st, pip);
        say('A light colour looks pale. A dark colour looks deep.');
        if (tries >= 2) return;
        await st.wait(1500);
        reset();
        pip.mood('calm');
      },
      reset,
    };
  };
}

/** One drop of white or black, tap the fish it will look like. */
function oneDrop(q: Tone, ctx: ToyContext) {
  return ({ st, say, pip, busy }: Scene): Play => {
    const white = q.kind === 'addWhite';
    const f = fish(st, 130, 126, q.base!.hex, 1.4);
    f.style.pointerEvents = 'none';
    tube(st, 285, 118, white ? WHITE : BLACK, white ? 'White' : 'Black').style.pointerEvents = 'none';
    const area = st.el('g');
    let ch = chooser(ctx);
    const draw = () => {
      area.replaceChildren();
      ch = chooser(ctx);
      f.paint(q.base!.hex);
      q.swatches.forEach((s, i) => ch.add(s.id, pick => {
        const o = fish(st, 106 + i * 94, 238, s.hex, 0.8);
        area.append(o);
        return pickable(st, o, 80, 58, 18, `Fish ${i + 1}`, 'choice', () => { if (!busy()) pick(); });
      }));
    };
    draw();
    return {
      has: () => ch.get() !== null,
      answer: () => ch.get()!,
      async act(correct, tries) {
        const why = `${white ? 'White' : 'Black'} makes a colour ${white ? 'lighter' : 'darker'}.`;
        if (!correct && tries < 2) { sad(st, pip); say(`${why} Try again.`); return; }
        await pour(st, ctx, 285, 120, 130, 110, white ? WHITE : BLACK);
        f.paint(q.swatches.find(s => s.id === q.target)!.hex);
        squash(st, f.body);
        await st.wait(300);
        if (correct) { st.win(130, 126, pip); say(`Yes! ${why}`); }
        else { sad(st, pip); say(`Look at the fish now. ${why}`); }
      },
      reset: draw,
    };
  };
}

export function grade2Challenge(el: HTMLElement, q: Tone, ctx: ToyContext): Answer {
  return q.kind === 'darkest' || q.kind === 'lightest'
    ? popChallenge(el, ctx, '#c9ecf7', { x: 25, y: 56, w: 352, h: 240 }, q.target, lineUp(q, ctx))
    : popChallenge(el, ctx, '#dff3d8', { x: 60, y: 60, w: 280, h: 220 }, q.target, oneDrop(q, ctx));
}
