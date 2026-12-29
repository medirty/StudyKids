// Grade 2 Explore in mode main, and the calendar page Explore and Challenge share.
// Every drawing is made again from what the child did, so turning the device keeps it.
import { paper, thing, word } from '../clock/scenes';
import { tap } from '../measureIt/rest';
import type { Stage2D } from '../measureIt/stage';
import { scene } from '../patterns/grade1';
import { yearGroup, type Page, type Topic } from './grade1';
import { pet, ring, wrap } from './scenes';
import { DAYS, MONTHS, UNITS } from './words';

const INK = '#3a2a24', WHITE = '#fffdf7', GOLD = '#ffcf3f', GREEN = '#62c24c', CORAL = '#ff8a6b', BLUE = '#4fb3ea', PICKED = '#bbf7d0';
const CREAM = '#fdeccd', BLUE_SKY = '#c9ecf7', PALE_GREEN = '#dff3d8';
export const ord = (n: number) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'}`;
const lit = (all: Element[], i: number) => all.forEach((e, k) => e.setAttribute('aria-pressed', String(k === i)));
const flash = (st: Stage2D, e: Element) => st.play(e, [{ scale: '1' }, { scale: '1.18' }, { scale: '1' }], { duration: 380 });

// ---------- the calendar ----------
/** Seven columns from x, weekday names on `head`, rows of height rh from `top`. */
export interface Grid { x: number; head: number; top: number; cw: number; rh: number }
export function gridFor(p: Page, startCol: number, days: number): Grid {
  const rows = Math.ceil((startCol + days) / 7);
  return p.tall ? { x: 1.5, head: 92, top: 112, cw: 55, rh: 55 } : { x: 145, head: 14, top: 28, cw: 65, rh: Math.min(52, 236 / rows) };
}
export const cellAt = (g: Grid, startCol: number, d: number): [number, number] => {
  const k = startCol + d - 1;
  return [g.x + (k % 7 + 0.5) * g.cw, g.top + (Math.floor(k / 7) + 0.5) * g.rh];
};
/** The page of a month. The dates are buttons when `onTap` is given; without `names` the weekday row is left empty. */
export function calendar(st: Stage2D, layer: Element, g: Grid, startCol: number, days: number, onTap?: (d: number) => void, names = true) {
  const rows = Math.ceil((startCol + days) / 7), from = g.head - 18, to = g.top + rows * g.rh + 6;
  paper(st, g.x + 3.5 * g.cw, (from + to) / 2, 7 * g.cw + 4, to - from, WHITE, layer, 16);
  if (names) DAYS.forEach((d, i) => word(st, g.x + (i + 0.5) * g.cw, g.head + 5, d.slice(0, 3), 17, layer, i > 4 ? '#b4322c' : INK));
  return Array.from({ length: days }, (_, i) => {
    const d = i + 1, o = st.g(...cellAt(g, startCol, d), layer);
    o.classList.add('sh-pick');
    st.el('rect', { class: 'mi-ring', x: -g.cw / 2 + 3, y: -g.rh / 2 + 2, width: g.cw - 6, height: g.rh - 4, rx: 10 }, o);
    word(st, 0, 8, d, 22, o);
    st.el('rect', { x: -g.cw / 2, y: -g.rh / 2, width: g.cw, height: g.rh, fill: 'transparent' }, o);
    return onTap ? tap(o, ord(d), () => onTap(d)) : o;
  });
}

// ---------- Explore ----------
/** Each step of the time stairs is filled with smaller ones. */
const stairs: Topic<{ at: number }> = {
  name: 'Units', hello: 'Climb the time stairs. Each step is longer.', start: () => ({ at: -1 }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, PALE_GREEN, 440, 250);
    const FILL = [GOLD, CORAL, '#9b85e0', BLUE, GREEN, '#f9b561', '#e8b86a'];
    const FACT: [string, number][] = [['a second: one quick clap', 1], ['1 minute = 60 seconds', 60], ['1 hour = 60 minutes', 60], ['1 day = 24 hours', 24],
      ['1 week = 7 days', 7], ['1 month = 28 to 31 days', 30], ['1 year = 12 months', 12]];
    const [w, floor, mid] = p.tall ? [55, 440, 194] : [84, 250, 180];
    const caption = word(st, mid, p.tall ? 30 : 22, 'Tap a step', p.tall ? 26 : 22, layer);
    const show = st.el('g', {}, layer);
    const open = (i: number, animate: boolean) => {
      show.replaceChildren();
      lit(steps, i);
      const [text, n] = FACT[i], per = n > 40 ? 12 : n > 20 ? 10 : n > 7 ? 6 : 7, r = n > 40 ? 7 : n > 20 ? 9 : 12;
      for (let k = 0; k < n; k++) {
        const dot = st.el('circle', { cx: mid + (k % per - (per - 1) / 2) * (r * 2 + 4), cy: (p.tall ? 62 : 44) + Math.floor(k / per) * (r * 2 + 4), r, fill: k % 2 ? BLUE : GOLD, stroke: INK, 'stroke-width': 1.5, class: 'mi-ghost' }, show);
        if (animate) st.play(dot, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: k * (1500 / n), fill: 'backwards' });
      }
      caption.textContent = text;
    };
    const steps: Element[] = UNITS.map((u, i) => {
      const ht = p.tall ? 70 + i * 34 : 56 + i * 24, o = st.g((p.tall ? 1.5 : 6) + (i + 0.5) * w, floor, layer);
      o.classList.add('sh-pick');
      st.el('rect', { class: 'mi-ring', x: -w / 2, y: -ht - 5, width: w, height: ht + 8, rx: 12 }, o);
      st.el('rect', { x: -w / 2 + 3, y: -ht, width: w - 6, height: ht, rx: 8, fill: FILL[i], stroke: INK, 'stroke-width': 2.5 }, st.paper(st.el('g', {}, o)));
      word(st, 0, -16, u, p.tall ? (u.length > 5 ? 14 : 15) : 19, o);
      return tap(o, u, () => {
        s.at = i;
        ctx.sfx.tick();
        open(i, true);
        say(`${FACT[i][0].replace('=', 'is')}.`);
      });
    });
    if (s.at >= 0) open(s.at, false);
  },
};

/** Tap a date and the turtle walks one week. */
const month: Topic<{ m: number; day: number }> = {
  name: 'Calendar', hello: 'Tap a date. The turtle walks one week.', start: () => ({ m: 3, day: 0 }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, BLUE_SKY, 460, 270);
    const ui = st.el('g', {}, layer);
    let walk = 0; // the date whose walk has not been shown yet
    const paint = () => {
      ui.replaceChildren();
      const startCol = (s.m * 3 + 2) % 7, { name, days } = MONTHS[s.m], g = gridFor(p, startCol, days);
      const [bx, by, left, right, cx, cy, width] = p.tall ? [194, 32, 40, 348, 194, 462, 380] : [68, 34, 34, 102, 68, 184, 130];
      word(st, bx, by + 9, name, 26, ui);
      ([['◀', left, -1, 'month before'], ['▶', right, 1, 'month after']] as const).forEach(([sign, x, by2, text]) =>
        thing(st, x, p.tall ? by : 90, 62, 58, text, () => { s.m = (s.m + by2 + 12) % 12; s.day = 0; ctx.sfx.tick(); paint(); }, o => {
          paper(st, 0, 0, 54, 50, GOLD, o, 14);
          word(st, 0, 9, sign, 26, o);
        }, ui));
      let turtle: SVGElement | undefined;
      const at = (d: number): [number, number] => { const [x, y] = cellAt(g, startCol, d); return [x + g.cw * 0.28, y + g.rh * 0.38]; };
      const caption = (text: string) => wrap(st, cx, cy, text, width, 20, ui);
      const pick = (d: number, animate: boolean) => {
        const day = DAYS[(startCol + d - 1) % 7], later = d + 7 <= days;
        lit(cells, d - 1);
        turtle?.remove();
        const t = turtle = pet(st, 'Turtle', ...at(animate || !later ? d : d + 7), 0.15, ui);
        if (later && animate) void st.go(t, ...at(d + 7), { ms: 700, delay: 500 }).then(() => flash(st, cells[d + 6]));
        caption(later ? `${ord(d)} ${day} ➜ +7 ➜ ${ord(d + 7)}` : `${ord(d)} is a ${day}`);
      };
      const cells: Element[] = calendar(st, ui, g, startCol, days, d => {
        ctx.sfx.tick();
        s.day = walk = d;
        paint();
        say(`The ${ord(d)} is a ${DAYS[(startCol + d - 1) % 7]}.` + (d + 7 <= days ? ` One week later is the ${ord(d + 7)}.` : ''));
      });
      if (!s.day) return caption('Tap a date');
      pick(s.day, walk === s.day);
      walk = 0;
    };
    paint();
  },
};

/** The two neighbours close in like a sandwich. */
const between: Topic<{ month: number }> = {
  name: 'Between', hello: 'Tap a month. Who is on each side?', start: () => ({ month: -1 }),
  draw({ st, p, say, ctx }, s) {
    const g = yearGroup(st, p, scene(st, p, CREAM, 390, 170));
    const ui = st.el('g', { class: 'mi-ghost' }, g);
    const open = (i: number, animate: boolean) => {
      ui.replaceChildren();
      lit(months, i);
      const before = (i + 11) % 12, after = (i + 1) % 12;
      ([[before, 140, GOLD, -70], [i, 200, PICKED, 0], [after, 260, '#cdeafb', 70]] as const).forEach(([j, x, fill, from]) => {
        const o = st.g(animate ? x + from : x, 238, ui);
        paper(st, 0, 0, 56, 52, fill, o);
        word(st, 0, 7, MONTHS[j].name.slice(0, 3), 20, o);
        if (animate) void st.go(o, x, 238, { ms: 600 });
      });
      word(st, 200, 296, `between ${MONTHS[before].name.slice(0, 3)} and ${MONTHS[after].name.slice(0, 3)}`, 15, ui);
    };
    const months: Element[] = ring(st, i => {
      s.month = i;
      ctx.sfx.tick();
      open(i, true);
      say(`${MONTHS[i].name} is between ${MONTHS[(i + 11) % 12].name} and ${MONTHS[(i + 1) % 12].name}.`);
    }, g);
    g.append(ui);
    if (s.month >= 0) open(s.month, false);
  },
};

export const GRADE2_TOPICS = [stairs, month, between] as unknown as Topic<object>[];
