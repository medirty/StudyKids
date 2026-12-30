// Grade 2 Explore in mode main: the same ideas as before, laid out to the shape of the screen.
// Every drawing is made again from what the child did, so turning the device keeps it.
import { box, cut, word } from '../count20/scenes';
import { tap } from '../measureIt/rest';
import type { Piece, Stage2D } from '../measureIt/stage';
import { card, hop, INK, scene, type Topic } from './grade1';
import { fruit } from './scenes';

/** A paper card in the scene that is a button. */
export function press(st: Stage2D, parent: Element, x: number, y: number, w: number, ht: number, label: string, fn: () => void, draw: (o: Piece) => void) {
  const o = st.g(x, y, parent);
  o.classList.add('fp-card');
  st.el('rect', { class: 'mi-ring', x: -w / 2 - 4, y: -ht / 2 - 4, width: w + 8, height: ht + 8, rx: 14 }, o);
  draw(o);
  st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, fill: 'transparent' }, o);
  return tap(o, label, fn) as Piece;
}

/** Odd and even: slide the basket to hang more socks on the line. */
const socks: Topic<{ n: number }> = {
  name: 'Pairs', hello: 'Slide the basket. Watch the last sock.', start: () => ({ n: 7 }),
  draw({ st, p, say, ctx }, s) {
    st.svg.style.touchAction = 'none'; // a finger on the basket drags it instead of the page
    const layer = scene(st, p, '#e3f1da', 330, 200);
    const k = p.tall ? 1.55 : 1.25;
    const caption = word(st, p.tall ? 194 : 300, 24, '', 28, layer);
    const area = st.el('g', {}, layer);
    const sock = (x: number, y: number, fill: string) => {
      const o = st.g(x, y, area), c = cut(st, o);
      o.dataset.role = 'sock';
      st.el('path', { d: 'M-6 0 H6 V20 Q14 22 12 30 Q8 34 -4 30 Q-7 28 -6 22Z', fill, stroke: INK, 'stroke-width': 1.8, transform: `scale(${k})` }, c);
    };
    const x0 = p.tall ? 96 : 90, x1 = p.tall ? 348 : 510, ry = p.tall ? 390 : 232;
    st.el('path', { d: `M${x0} ${ry} H${x1}`, stroke: '#8a5a34', 'stroke-width': 10, 'stroke-linecap': 'round' }, layer);
    const knob = st.g(0, ry, layer);
    st.el('ellipse', { class: 'mi-ring', cy: 22, rx: 44, ry: 10 }, knob);
    const b = cut(st, st.el('g', { class: 'mi-bob' }, knob));
    st.el('path', { d: 'M-34 -14 H34 L26 22 H-26Z', fill: '#d9a25f', stroke: INK, 'stroke-width': 2.5 }, b);
    word(st, 0, 14, '◀ ▶', 18, b);
    const at = () => x0 + (s.n - 1) / 29 * (x1 - x0);
    const paint = () => {
      area.replaceChildren();
      for (let i = 0; i < Math.ceil(s.n / 2); i++) {
        const x = p.tall ? 46 + (i % 5) * 74 : 92 + (i % 5) * 104, y = p.tall ? 62 + Math.floor(i / 5) * 90 : 52 + Math.floor(i / 5) * 50;
        const full = 2 * i + 1 < s.n, gap = p.tall ? 15 : 12;
        if (i % 5 === 0) st.el('path', { d: p.tall ? `M6 ${y} H382` : `M40 ${y} H560`, stroke: '#8a5a34', 'stroke-width': 3 }, area);
        sock(x - gap, y, full ? '#5aaef0' : '#f0635a');
        if (full) sock(x + gap + 4, y, '#5aaef0');
      }
      caption.textContent = `${s.n} is ${s.n % 2 ? 'odd' : 'even'}`;
      knob.setAttribute('aria-valuenow', String(s.n));
    };
    const set = (n: number) => {
      const v = Math.max(1, Math.min(30, n));
      if (v === s.n) return;
      s.n = v;
      st.place(knob, at(), ry);
      paint();
    };
    const done = () => { ctx.sfx.tick(); say(`${s.n} is ${s.n % 2 ? 'odd' : 'even'}.`); };
    const pad = st.el('rect', { x: x0 - 40, y: ry - 34, width: x1 - x0 + 80, height: 68, fill: 'transparent', class: 'mi-tap' }, layer);
    let dragging = false;
    const to = (e: PointerEvent) => {
      const m = (layer as SVGGElement).getScreenCTM?.();
      if (m) set(Math.round((new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()).x - x0) / (x1 - x0) * 29) + 1);
    };
    pad.addEventListener('pointerdown', e => { dragging = true; pad.setPointerCapture?.((e as PointerEvent).pointerId); to(e as PointerEvent); });
    pad.addEventListener('pointermove', e => { if (dragging) to(e as PointerEvent); });
    pad.addEventListener('pointerup', () => { if (dragging) done(); dragging = false; });
    pad.addEventListener('pointercancel', () => { dragging = false; });
    knob.style.pointerEvents = 'none';
    knob.setAttribute('role', 'slider');
    knob.setAttribute('tabindex', '0');
    knob.setAttribute('aria-label', 'Number of socks');
    knob.setAttribute('aria-valuemin', '1');
    knob.setAttribute('aria-valuemax', '30');
    knob.classList.add('mi-tap');
    knob.addEventListener('keydown', e => {
      const key = (e as KeyboardEvent).key, d = key === 'ArrowRight' || key === 'ArrowUp' ? 1 : key === 'ArrowLeft' || key === 'ArrowDown' ? -1 : 0;
      if (d) { e.preventDefault(); set(s.n + d); done(); }
    });
    st.place(knob, at(), ry);
    paint();
  },
};

/** Repeating pictures: stamp a part, then repeat it. */
const stamps: Topic<{ unit: string[]; repeated: boolean }> = {
  name: 'Repeat', hello: 'Stamp a few pictures. Then tap Repeat.', start: () => ({ unit: [], repeated: false }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, '#fdeccd', 196, 144);
    const sy = p.tall ? 112 : 84;
    box(st, 6, sy - 36, p.tall ? 376 : 588, 72, '#fffdf7', layer);
    const area = st.el('g', {}, layer);
    const caption = word(st, p.tall ? 194 : 300, p.tall ? 44 : 22, '', p.tall ? 19 : 24, layer);
    const paint = () => {
      area.replaceChildren();
      const list = s.repeated ? Array.from({ length: 9 }, (_, i) => s.unit[i % s.unit.length]) : s.unit;
      list.forEach((k, i) => { fruit(st, p.tall ? 30 + i * 41 : 44 + i * 64, sy, k, area, p.tall ? 1.1 : 1.6).dataset.role = 'stamp'; });
      caption.textContent = s.repeated ? 'Your part repeats again and again.' : '';
    };
    ['🍎', '🍌', '🍇', '⭐'].forEach((k, i) => press(st, layer, p.tall ? 112 + (i % 2) * 164 : 66 + i * 104, p.tall ? 224 + Math.floor(i / 2) * 92 : 214,
      p.tall ? 148 : 92, 76, `Stamp ${k}`, () => {
        if (s.unit.length >= 4 || s.repeated) s.unit = [];
        s.repeated = false;
        s.unit.push(k);
        ctx.sfx.tick();
        paint();
      }, o => { card(st, o, p.tall ? 140 : 84, 68); fruit(st, 0, 0, k, o, 1.5); }));
    const go = press(st, layer, p.tall ? 194 : 510, p.tall ? 410 : 214, p.tall ? 220 : 144, 76, 'Repeat', () => {
      if (s.unit.length < 2) return say('Stamp two or more first.');
      s.repeated = true;
      paint();
      hop(st, go);
      st.win(p.W / 2, p.H * 0.35);
      say('This part repeats.');
    }, o => { box(st, p.tall ? -106 : -68, -34, p.tall ? 212 : 136, 68, '#ffd766', o); word(st, 0, 10, 'Repeat', 30, o); });
    paint();
  },
};

/** Number patterns: a jump of 2, 5 or 10. */
const jumps: Topic<{ step: number; terms: number[] }> = {
  name: 'Jumps', hello: 'Pick a jump. Then tap Jump.', start: () => ({ step: 2, terms: [Math.floor(Math.random() * 10)] }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, '#e3f1da', 190, 138);
    const ly = p.tall ? 130 : 86, x = (i: number) => p.tall ? 40 + i * 77 : 60 + i * 120;
    st.el('path', { d: p.tall ? `M4 ${ly} H384` : `M6 ${ly} H594`, stroke: INK, 'stroke-width': 4 }, layer);
    const area = st.el('g', {}, layer);
    const caption = word(st, p.tall ? 194 : 300, p.tall ? 220 : 160, '', 24, layer);
    const paint = () => {
      area.replaceChildren();
      s.terms.slice(-5).forEach((v, i) => {
        if (i) {
          st.el('path', { d: `M${x(i - 1)} ${ly - 12} Q${(x(i - 1) + x(i)) / 2} ${ly - 74} ${x(i)} ${ly - 12}`, fill: 'none', stroke: '#047857', 'stroke-width': 3, 'stroke-dasharray': '6 5' }, area);
          word(st, (x(i - 1) + x(i)) / 2, ly - 50, `+${s.step}`, 22, area);
        }
        const f = cut(st, area);
        st.el('rect', { x: x(i) - 34, y: ly + 4, width: 68, height: 46, rx: 10, fill: '#fffdf7', stroke: INK, 'stroke-width': 2 }, f);
        word(st, x(i), ly + 36, v, 26, area).dataset.role = 'term';
      });
      caption.textContent = s.terms.length > 1 ? `Rule: add ${s.step}` : '';
    };
    const picks: Piece[] = [2, 5, 10].map((v, i) => press(st, layer, p.tall ? 90 + i * 104 : 72 + i * 106, p.tall ? 286 : 214, 92, 76, `${v}s`, () => {
      s.step = v;
      s.terms = [s.terms[0]];
      picks.forEach((e, j) => e.setAttribute('aria-pressed', String(j === i)));
      ctx.sfx.tick();
      paint();
      say(`Jump in ${v}s.`);
    }, o => { card(st, o, 84, 68); word(st, 0, 11, `${v}s`, 32, o); }));
    picks.forEach((e, i) => e.setAttribute('aria-pressed', String([2, 5, 10][i] === s.step)));
    const go = press(st, layer, p.tall ? 194 : 500, p.tall ? 400 : 214, p.tall ? 220 : 164, 76, 'Jump', () => {
      s.terms.push(s.terms[s.terms.length - 1] + s.step);
      paint();
      hop(st, go);
      ctx.sfx.tick();
      say(String(s.terms[s.terms.length - 1]));
    }, o => {
      box(st, p.tall ? -106 : -78, -34, p.tall ? 212 : 156, 68, '#ffd766', o);
      st.el('path', { d: 'M-52 10 q16 -34 32 0', fill: 'none', stroke: INK, 'stroke-width': 3 }, o);
      word(st, 22, 10, 'Jump', 28, o);
    });
    paint();
  },
};

export const GRADE2_TOPICS = [socks, stamps, jumps] as unknown as Topic<object>[];
