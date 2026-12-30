// Grade 3 Explore in mode main: the same ideas as before, laid out to the shape of the screen.
// Every drawing is made again from what the child did, so turning the device keeps it.
import type { ToyContext, View } from '../../../core/types';
import { box, cut, word } from '../count20/scenes';
import { stepper } from '../fractions/scenes';
import type { Stage2D } from '../measureIt/stage';
import { card, dot, grade1Explore, hop, INK, scene, type Topic } from './grade1';
import { press } from './grade2';
import { fruit } from './scenes';

const rnd = (n: number) => Math.floor(Math.random() * n);

/** Small blocks standing on `base`, `cols` to a row. */
export function blocks(st: Stage2D, x: number, base: number, n: number, parent: Element, cols: number, size: number) {
  for (let i = 0; i < n; i++) {
    const e = st.el('rect', { x: x - cols * size / 2 + (i % cols) * size, y: base - (Math.floor(i / cols) + 1) * size, width: size - 2, height: size - 2, rx: 4, fill: '#5aaef0', stroke: INK, 'stroke-width': 1.8 }, parent);
    e.dataset.role = 'block';
  }
}
/** The minus and plus buttons, drawn bigger. `half` is the distance from the middle to each one. */
export function bigStepper(st: Stage2D, x: number, y: number, label: string, fn: (d: number) => void, half: number, parent: Element) {
  const o = st.g(0, 0, parent);
  st.place(o, x, y, 0, 1.4);
  stepper(st, 0, 0, label, fn, half / 1.4, o);
}

/** Odd and even with big numbers: only the last digit decides. */
const digit: Topic<{ d: number[] }> = {
  name: 'Last digit', hello: 'Tap a digit. Which one changes odd or even?', start: () => ({ d: [1 + rnd(9), rnd(10), rnd(10)] }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, '#e3f1da', 190, 196);
    const area = st.el('g', {}, layer);
    const caption = word(st, p.tall ? 194 : 300, p.tall ? 420 : 236, '', p.tall ? 34 : 30, layer);
    const paint = () => {
      area.replaceChildren();
      const one = s.d[2];
      for (let i = 0; i < one; i++) {
        dot(st, (p.tall ? 62 : 388) + Math.floor(i / 2) * (p.tall ? 66 : 46), (p.tall ? 264 : 100) + (i % 2) * (p.tall ? 66 : 54), p.tall ? 24 : 19,
          i === one - 1 && one % 2 ? '#f0635a' : '#5aaef0', cut(st, area));
      }
      caption.textContent = `${s.d.join('')} is ${one % 2 ? 'odd' : 'even'}`;
    };
    s.d.forEach((_, i) => {
      let n: SVGElement;
      press(st, layer, p.tall ? 78 + i * 116 : 64 + i * 108, p.tall ? 110 : 120, p.tall ? 100 : 92, p.tall ? 128 : 116, `${['Hundreds', 'Tens', 'Ones'][i]} digit`, () => {
        s.d[i] = (s.d[i] + 1) % 10 || (i ? 0 : 1);
        n.textContent = String(s.d[i]);
        ctx.sfx.tick();
        paint();
        say(`${caption.textContent}.${i === 2 ? '' : ' The last digit did not change.'}`);
      }, o => {
        card(st, o, p.tall ? 100 : 92, p.tall ? 128 : 116);
        if (i === 2) box(st, p.tall ? -44 : -40, p.tall ? -58 : -52, p.tall ? 88 : 80, p.tall ? 116 : 104, '#ffd766', o);
        n = word(st, 0, 22, s.d[i], 64, o);
      });
    });
    paint();
  },
};

/** Number patterns: a lift that counts up or down. */
const lift: Topic<{ step: number; down: boolean; terms: number[] }> = {
  name: 'Lift', hello: 'Ride the lift. Watch the jump.', start: () => ({ step: 3, down: false, terms: [40 + rnd(20)] }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, '#cdeafb', 270, 250);
    const cx = p.tall ? 194 : 170;
    box(st, cx - 100, 8, 200, 246, '#c9d3da', layer);
    const area = st.el('g', {}, layer);
    const paint = () => {
      area.replaceChildren();
      const shown = s.terms.slice(-5);
      shown.forEach((v, i) => {
        const y = 204 - i * 47;
        box(st, cx - 88, y, 176, 42, i === shown.length - 1 ? '#ffd766' : '#fffdf7', area, 6);
        word(st, cx, y + 30, v, 27, area).dataset.role = 'term';
      });
      word(st, p.tall ? 280 : 450, p.tall ? 280 : 100, `${s.down ? 'take away' : 'add'} ${s.step}`, 26, area);
    };
    const restart = () => { s.terms = [s.terms[s.terms.length - 1]]; ctx.sfx.tick(); paint(); };
    press(st, layer, p.tall ? 90 : 450, p.tall ? 330 : 42, 144, 68, 'Up or down', () => { s.down = !s.down; restart(); say(s.down ? 'Going down.' : 'Going up.'); },
      o => { card(st, o, 144, 68); word(st, 0, 9, 'Up / Down', 25, o); });
    bigStepper(st, p.tall ? 280 : 450, p.tall ? 332 : 150, 'Jump', x => { s.step = Math.max(2, Math.min(10, s.step + x)); restart(); }, 50, layer);
    const go = press(st, layer, p.tall ? 194 : 450, p.tall ? 420 : 228, 220, 68, 'Ride', () => {
      const v = s.terms[s.terms.length - 1] + (s.down ? -s.step : s.step);
      if (v < 0) return say('The lift is at the bottom. Go up.');
      s.terms.push(v);
      ctx.sfx.tick();
      paint();
      hop(st, go);
      say(String(v));
    }, o => { box(st, -110, -34, 220, 68, '#ffd766', o); word(st, 0, 10, 'Ride', 30, o); });
    paint();
  },
};

/** Unknown numbers: a star box hides one. */
const star: Topic<{ secret: number; add: number; taken: number }> = {
  name: 'Star box', hello: 'What is inside the star box?', start: () => ({ secret: 4 + rnd(7), add: 2 + rnd(6), taken: 0 }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, '#fdeccd', 372, 178);
    const total = s.secret + s.add;
    box(st, p.tall ? 56 : 18, p.tall ? 24 : 46, 116, 116, '#ffd766', layer);
    fruit(st, p.tall ? 114 : 76, p.tall ? 82 : 104, '⭐', layer, 2.2);
    word(st, p.tall ? 206 : 162, p.tall ? 96 : 118, '+', 44, layer);
    word(st, p.tall ? 194 : 312, p.tall ? 188 : 118, '=', 44, layer);
    const area = st.el('g', {}, layer);
    const sum = word(st, p.tall ? 194 : 150, p.tall ? 340 : 206, '', 32, layer);
    const answer = word(st, p.tall ? 194 : 150, p.tall ? 372 : 244, '', 26, layer);
    const paint = () => {
      area.replaceChildren();
      for (let i = 0; i < s.add; i++) dot(st, (p.tall ? 250 : 198) + (i % 3) * 36, (p.tall ? 46 : 68) + Math.floor(i / 3) * 36, 15, i < s.add - s.taken ? '#5aaef0' : 'none', area);
      for (let i = 0; i < total - s.taken; i++) dot(st, (p.tall ? 89 : 358) + (i % 6) * 42, (p.tall ? 220 : 66) + Math.floor(i / 6) * 40, 15, '#6D5BD0', area);
      sum.textContent = `⭐ + ${s.add} = ${total}`;
      answer.textContent = s.taken === s.add ? `⭐ = ${total} − ${s.add} = ${s.secret}` : '';
    };
    press(st, layer, p.tall ? 194 : 450, p.tall ? 426 : 224, 300, 68, 'Take 1 from both sides', () => {
      if (s.taken >= s.add) return;
      s.taken++;
      ctx.sfx.tick();
      paint();
      say(s.taken < s.add ? 'Take one from both sides.' : `The star is ${s.secret}.`);
      if (s.taken === s.add) st.win(p.W / 2, p.H * 0.35);
    }, o => { card(st, o, 300, 68); word(st, 0, 9, 'Take 1 from both sides', 24, o); });
    paint();
  },
};

/** Growing patterns: every tower adds the same number of blocks. */
const towers: Topic<{ step: number; n: number }> = {
  name: 'Towers', hello: 'Pick how many to add. Then tap Build.', start: () => ({ step: 2, n: 1 }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, '#e3f1da', 272, 178);
    const area = st.el('g', {}, layer);
    const caption = word(st, p.tall ? 194 : 300, p.tall ? 30 : 22, '', 26, layer);
    const paint = () => {
      area.replaceChildren();
      for (let i = 0; i < s.n; i++) {
        const x = p.tall ? 42 + i * 76 : 68 + i * 116;
        blocks(st, x, p.tall ? 270 : 176, 2 + i * s.step, area, p.tall ? 2 : 3, 24);
        word(st, x, p.tall ? 302 : 202, 2 + i * s.step, 26, area);
      }
      caption.textContent = s.n > 1 ? `Each one adds ${s.step}.` : '';
    };
    const picks: Element[] = [1, 2, 3, 4].map((v, i) => press(st, layer, p.tall ? 56 + i * 92 : 52 + i * 92, p.tall ? 356 : 240, 80, 60, `Add ${v}`, () => {
      s.step = v;
      s.n = 1;
      picks.forEach((e, j) => e.setAttribute('aria-pressed', String(j === i)));
      ctx.sfx.tick();
      paint();
    }, o => { card(st, o, 80, 60); word(st, 0, 10, `+${v}`, 30, o); }));
    picks.forEach((e, i) => e.setAttribute('aria-pressed', String(i + 1 === s.step)));
    const go = press(st, layer, p.tall ? 194 : 490, p.tall ? 428 : 240, p.tall ? 220 : 180, 60, 'Build', () => {
      if (s.n >= 5) return say('Each tower grows by the same amount.');
      s.n++;
      paint();
      hop(st, go);
      ctx.sfx.tick();
      say(String(2 + (s.n - 1) * s.step));
    }, o => { box(st, p.tall ? -110 : -90, -30, p.tall ? 220 : 180, 60, '#ffd766', o); word(st, 0, 10, 'Build', 30, o); });
    paint();
  },
};

const TOPICS = [digit, lift, star, towers] as unknown as Topic<object>[];

export function grade3Explore(el: HTMLElement, ctx: ToyContext): View {
  const view = grade1Explore(el, ctx, TOPICS);
  el.querySelector<HTMLElement>('.mi-tabs')!.style.gridTemplateColumns = 'repeat(4, minmax(0, 1fr))'; // four tabs in one row
  return view;
}
