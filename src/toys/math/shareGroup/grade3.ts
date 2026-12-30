// Grade 3 Explore in mode main: the same harbour ideas as before, laid out to the shape of the screen.
// Every drawing is made again from what the child did, so turning the device keeps it.
import type { ToyContext, View } from '../../../core/types';
import { h } from '../../../ui/dom';
import { playExplore, type PlayTopic } from '../count20/grade1';
import { cut, word } from '../count20/scenes';
import { fitted } from '../measureIt/grade1';
import type { Stage2D } from '../measureIt/stage';
import { guide, scene } from '../patterns/grade1';
import { deco, fly, paper, thing } from './scenes';

const INK = '#3a2a24';
const CHOC = '#8a5a34';
type Say = (text: string) => void;

export const spoken = (t: string) => t.replace(/÷/g, ' divided by ').replace(/×/g, ' times ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ');
export const range = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));

// ---------- paper pieces ----------
export function duck(st: Stage2D, x: number, y: number, parent: Element) {
  const o = deco(st, x, y, 'duck', parent), c = cut(st, o);
  st.el('ellipse', { rx: 9, ry: 7, fill: '#ffd766', stroke: INK, 'stroke-width': 1.5 }, c);
  st.el('circle', { cx: 6, cy: -7, r: 5, fill: '#ffd766', stroke: INK, 'stroke-width': 1.5 }, c);
  st.el('path', { d: 'M10 -8 l7 2 l-7 3Z', fill: '#F59E0B' }, c);
  st.el('circle', { cx: 7, cy: -8, r: 1, fill: INK }, c);
  return o;
}
export function hull(st: Stage2D, w: number, parent: Element) {
  st.el('path', { d: `M${-w / 2} 0 H${w / 2} L${w / 2 - 10} 20 H${-w / 2 + 10}Z`, fill: '#d8423a', stroke: INK, 'stroke-width': 2.5 }, parent);
}
export const rod = (st: Stage2D, x: number, y: number, parent: Element) => {
  const o = deco(st, x, y, 'ten', parent);
  st.el('rect', { x: -3, y: -19, width: 6, height: 38, rx: 2, fill: '#4fb3ea', stroke: INK, 'stroke-width': 1.2 }, o);
  return o;
};
export const one = (st: Stage2D, x: number, y: number, parent: Element) => {
  const o = deco(st, x, y, 'one', parent);
  st.el('rect', { x: -4, y: -4, width: 8, height: 8, rx: 2, fill: '#e8413a', stroke: INK, 'stroke-width': 1.2 }, o);
  return o;
};
/** The fact-family house (200 wide around x 0, top at y 0): the roof holds the total, the windows the two factors. */
export function house(st: Stage2D, parent: Element) {
  st.el('path', { d: 'M-120 86 L0 0 L120 86Z', fill: '#d8423a', stroke: INK, 'stroke-width': 2.5 }, cut(st, parent));
  paper(st, 0, 118, 200, 66, '#f9e3c4', parent);
}
const sign = (st: Stage2D, o: Element, w: number, ht: number, text: string, size: number, fill = '#fffdf7') => {
  paper(st, 0, 0, w, ht, fill, o);
  word(st, 0, size * 0.35, text, size, o);
};

// ---------- topics ----------
/** The same 12 ducks, shared into boats or filling boats. */
function boatsTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const total = 12;
  let k = 3, way = 'share', fresh = true;
  const line = () => way === 'share' ? `Shared into ${k} boats: ${total / k} in each boat.` : `${k} in each boat: ${total / k} boats.`;
  fitted(st, p => {
    const { tall } = p;
    const layer = scene(st, p, '#cdeafb', 300, 190);
    const area = st.el('g', {}, layer), sum = word(st, tall ? 194 : 210, 24, '', 30, layer);
    sum.dataset.role = 'sum';
    const draw = () => {
      area.replaceChildren();
      const boats = way === 'share' ? k : total / k, each = total / boats, cols = Math.min(boats, 3), w = (tall ? 388 : 420) / cols;
      for (let i = 0; i < boats; i++) {
        const x = w * (i % cols + 0.5), y = (tall ? 118 : 94) + Math.floor(i / cols) * (tall ? 108 : 80);
        hull(st, Math.min(w - 10, 120), cut(st, st.g(x, y, area), 'mi-bob'));
        for (let s = 0; s < each; s++) {
          const dx = (s % 4 - (Math.min(each, 4) - 1) / 2) * 24, dy = -10 - Math.floor(s / 4) * 17;
          const d = duck(st, x + dx, y + dy, area);
          const turn = way === 'share' ? s * boats + i : i * each + s;
          if (fresh) fly(st, d, (tall ? 194 : 210) - x - dx, 270 - y - dy, 380, turn * 110);
        }
      }
      fresh = false;
      sum.textContent = `${total} ÷ ${k} = ${total / k}`;
    };
    const change = () => { fresh = true; ctx.sfx.tick(); draw(); say(line()); };
    const ways = ([['share', 'Share boats'], ['group', 'Fill boats']] as const).map(([v, label], i) => {
      const e = thing(st, tall ? 100 + i * 188 : 120 + i * 180, tall ? 326 : 236, tall ? 176 : 164, tall ? 68 : 60, label, 'way', () => {
        way = v;
        ways.forEach(s => s.setAttribute('aria-pressed', String(s === e)));
        change();
      }, o => sign(st, o, tall ? 168 : 156, tall ? 60 : 52, label, 19), layer);
      e.setAttribute('aria-pressed', String(v === way));
      return e;
    });
    [2, 3, 4].forEach((v, i) => thing(st, tall ? 74 + i * 120 : 522, tall ? 416 : 50 + i * 82, tall ? 104 : 120, 72, `Use ${v}`, 'count', () => {
      k = v;
      change();
    }, o => sign(st, o, tall ? 96 : 112, 64, String(v), 28, '#cdeafb'), layer));
    draw();
    guide(st, p);
  });
  say(line());
}

/** Hide one number of the family, then find it with the other two. */
function familyTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let a = 4, b = 6, hide: 't' | 'a' | 'b' | null = null;
  fitted(st, p => {
    const { tall } = p;
    const layer = scene(st, p, '#e3f1da', 330, 230);
    const area = st.el('g', {}, layer), eq = word(st, tall ? 240 : 440, tall ? 440 : 252, '', 30, layer);
    eq.dataset.role = 'sum';
    const draw = () => {
      area.replaceChildren();
      const value = { t: a * b, a, b };
      const home = st.el('g', { transform: tall ? 'translate(194 4) scale(1.25)' : 'translate(150 14) scale(1.25)' }, area);
      house(st, home);
      for (const [key, x, y] of [['t', 0, 60], ['a', -48, 118], ['b', 48, 118]] as const) {
        thing(st, x, y, 70, 54, hide === key ? 'Open' : 'Hide this number', `window-${key}`, () => {
          hide = hide === key ? null : key;
          ctx.sfx.tick();
          draw();
          say(!hide ? 'All three numbers make one family.'
            : hide === 't' ? `Hidden roof. Multiply to find it. ${a} × ${b}`
            : `Hidden window. Divide to find it. ${a * b} ÷ ${hide === 'a' ? b : a}`);
        }, o => {
          paper(st, 0, 0, 62, 46, hide === key ? CHOC : '#fffdf7', o);
          word(st, 0, 9, hide === key ? '?' : value[key], 26, o, hide === key ? '#fffdf7' : INK);
        }, home);
      }
      word(st, 0, 127, '×', 24, home);
      const gx = tall ? 194 : 440, gy = tall ? 308 : 118, gw = tall ? 280 : 290, gh = tall ? 184 : 206;
      thing(st, gx, gy, gw, gh, 'New family', 'garden', () => {
        a = range(2, 6);
        do b = range(3, 9); while (b === a);
        hide = null;
        ctx.sfx.tick();
        draw();
        say(`${a} rows of ${b} flowers.`);
      }, o => paper(st, 0, 0, gw - 6, gh - 6, '#c98a4b', o), area);
      const q = Math.min(30, (gw - 30) / b, (gh - 26) / a);
      for (let y = 0; y < a; y++) {
        for (let x = 0; x < b; x++) {
          const c = cut(st, deco(st, gx + (x - (b - 1) / 2) * q, gy + (y - (a - 1) / 2) * q, 'flower', area));
          st.el('circle', { r: q * 0.36, fill: y % 2 ? '#f58b84' : '#ffcf3f', stroke: INK, 'stroke-width': 1.5 }, c);
          st.el('circle', { r: q * 0.13, fill: '#fffdf7', stroke: INK, 'stroke-width': 1.5 }, c);
        }
      }
      eq.textContent = hide === 't' ? `${a} × ${b} = ?` : hide === 'a' ? `${a * b} ÷ ${b} = ?` : hide === 'b' ? `${a * b} ÷ ${a} = ?` : `${a} × ${b} = ${a * b}`;
    };
    draw();
    guide(st, p);
  });
  say('Tap a number to hide it. How can you find it again?');
}

/** Share the tens, break the spare ten, then share the ones. */
function treasureTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  let d = 4, q = 21, step = 0, fresh = false;
  const line = () => {
    const tq = Math.floor(q / 10), oq = q % 10;
    return ['Tap the treasure to share the tens.', `Tens shared: ${tq * 10} each.`, 'Break the spare ten into ones.', tq ? `${tq * 10} + ${oq} = ${q} each.` : `${q} each.`][step];
  };
  fitted(st, p => {
    const { tall } = p;
    const layer = scene(st, p, '#fdeccd', 200, 170);
    const mid = tall ? 194 : 210;
    const area = st.el('g', {}, layer), eq = word(st, mid, 24, '', 30, layer);
    eq.dataset.role = 'sum';
    const draw = () => {
      area.replaceChildren();
      const total = d * q, tens = Math.floor(total / 10), ones = total % 10, tq = Math.floor(q / 10), spare = tens - tq * d, oq = q % 10;
      const w = (tall ? 388 : 420) / d, cy = tall ? 110 : 104;
      const px = mid, py = tall ? 250 : 224;
      for (let i = 0; i < d; i++) {
        const x = w * (i + 0.5);
        paper(st, x, cy, w - 8, 112, '#f6b45e', area).dataset.role = 'chest';
        if (step > 0) {
          for (let s = 0; s < tq; s++) {
            const sx = x + (s % 6 - (Math.min(tq, 6) - 1) / 2) * 9, sy = cy - 30 + Math.floor(s / 6) * 42, o = rod(st, sx, sy, area);
            if (fresh && step === 1) fly(st, o, px - sx, py - sy, 450, s * 120);
          }
        }
        if (step > 2) {
          for (let s = 0; s < oq; s++) {
            const sx = x + (s % 4 - 1.5) * 11, sy = cy + 22 + Math.floor(s / 4) * 11, o = one(st, sx, sy, area);
            if (fresh) fly(st, o, px - sx, py - sy, 400, s * 90 + i * 30);
          }
        }
      }
      fresh = false;
      const poolTens = step ? spare : tens, poolOnes = step < 2 ? ones : step === 2 ? spare * 10 + ones : 0;
      thing(st, px, py, 320, tall ? 116 : 100, step < 3 ? 'Share the treasure' : 'Start over', 'treasure', () => {
        step = step < 3 ? step + 1 : 0;
        if (step === 2 && !spare) step = 3; // no spare ten to break
        fresh = true;
        ctx.sfx.tick();
        draw();
        say(line());
      }, o => {
        paper(st, 0, 0, 312, tall ? 112 : 96, '#c9d3da', o);
        for (let s = 0; s < poolTens; s++) rod(st, -140 + s * 11, -22, o);
        for (let s = 0; s < poolOnes; s++) one(st, -140 + (s % 24) * 11.7, 14 + Math.floor(s / 24) * 12, o);
      }, area);
      eq.textContent = step === 3 ? `${total} ÷ ${d} = ${q}` : `${total} ÷ ${d}`;
    };
    [2, 3, 4, 5].forEach((v, i) => thing(st, tall ? 52 + i * 95 : 476 + (i % 2) * 82, tall ? 374 : 92 + Math.floor(i / 2) * 90,
      tall ? 90 : 78, 76, `${v} chests`, 'count', () => {
        d = v;
        q = range(11, Math.floor(100 / v));
        step = 0;
        ctx.sfx.tick();
        draw();
        say(line());
      }, o => sign(st, o, tall ? 82 : 72, 68, String(v), 28, '#cdeafb'), layer));
    draw();
    guide(st, p);
  });
  say(line());
}

const TOPICS: PlayTopic[] = [['Boats', boatsTopic], ['Family', familyTopic], ['Treasure', treasureTopic]];

export function grade3Explore(el: HTMLElement, ctx: ToyContext): View {
  const play = playExplore(TOPICS, ctx, text => { if (ctx.autoRead) void ctx.speech.speak(spoken(text)).catch(() => {}); });
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, play.el);
  el.append(root);
  return { destroy: () => { play.destroy(); root.remove(); } };
}
