// Grade 3 Explore in mode main: tally sticks that turn into a bar chart, and two hoops that turn into
// a table. Laid out to the shape of the screen; every drawing is made again from what the child did,
// so turning the device keeps it.
import type { Piece, Stage2D } from '../measureIt/stage';
import { tap } from '../measureIt/rest';
import { guide, scene } from '../patterns/grade1';
import type { Topic } from './grade1';
import { TINT, disc, friendButton, paper, pic, word } from './scenes';
import { LIKES, PETS, PET_NAMES, ZONES, type Zone } from './shared';

const INK = '#3a2a24', SKY = '#cdeafb', GREEN = '#e3f1da';

// ---------- tally and bars ----------
/** Tally sticks, `k` times their plain size, starting at x, y. */
export function sticks(st: Stage2D, x: number, y: number, n: number, k: number, parent: Element) {
  const o = st.g(x, y, parent);
  st.place(o, x, y, 0, k);
  for (let j = 0; j < n; j++) {
    const gx = Math.floor(j / 5) * 50, fifth = j % 5 === 4;
    const l = st.el('line', fifth ? { x1: gx - 6, y1: 8, x2: gx + 32, y2: -10 } : { x1: gx + (j % 5) * 9, y1: -15, x2: gx + (j % 5) * 9, y2: 13 }, o);
    for (const [a, v] of Object.entries({ stroke: '#8a5a34', 'stroke-width': 5, 'stroke-linecap': 'round' })) l.setAttribute(a, String(v));
    l.dataset.role = 'stick';
    l.style.pointerEvents = 'none';
  }
  return o;
}

/** Where the bar chart stands: the first bar, the space between bars, the ground and one vote's height. */
export interface SkyAt { x0: number; step: number; base: number; unit: number }
/** Paper skyscrapers in front of a numbered wall. */
export function skyline(st: Stage2D, counts: number[], at: SkyAt, parent: Element) {
  const left = at.x0 - 29, right = at.x0 + 3 * at.step + 34;
  for (let v = 0; v <= 10; v++) {
    const y = at.base - v * at.unit;
    st.el('line', { x1: left, y1: y, x2: right, y2: y, stroke: INK, 'stroke-width': 1, opacity: v % 5 ? 0.15 : 0.35 }, parent);
    if (v % 2 === 0) word(st, left - 12, y + 5, v, 15, parent);
  }
  counts.forEach((n, i) => {
    const x = at.x0 + i * at.step, o = st.g(x, at.base, parent);
    const b = st.paper(st.el('g', { class: 'mi-pop' }, o));
    st.el('rect', { x: -24, y: -n * at.unit, width: 48, height: n * at.unit, rx: 6, fill: TINT[i], stroke: INK, 'stroke-width': 2.5 }, b);
    for (let k = 1; k < n; k++) st.el('line', { x1: -24, x2: 24, y1: -k * at.unit, y2: -k * at.unit, stroke: '#fffdf7', 'stroke-width': 1.5 }, b);
    st.play(b, [{ scale: '1 0', rotate: '-4deg' }, { scale: '1 1', rotate: '0deg' }], { duration: 620, delay: i * 120, easing: 'cubic-bezier(.3,1.7,.5,1)', fill: 'backwards' });
    pic(st, x, at.base + 32, PETS[i], 30, parent);
  });
}

// ---------- hoops and table ----------
/** Where the hoops and the table lie in the layer of `scene` (388 x 460 upright, 600 x 270 wide). */
export const likesAt = (tall: boolean) => (tall
  ? {
    a: 134, b: 254, cy: 200, r: 122, names: [[128, 50], [292, 50]],
    xs: [68, 194, 320], ys: [140, 200, 260], out: [[306, 352], [222, 356]],
    cols: [150, 300], rows: [130, 296], w: 144, h: 158, head: 30, side: 39,
    cell: [[-34, -30], [34, -30], [0, 34]], kid: 1.25,
  }
  : {
    a: 240, b: 350, cy: 140, r: 112, names: [[130, 40], [470, 40]],
    xs: [184, 295, 406], ys: [90, 140, 190], out: [[488, 250], [520, 180]],
    cols: [212, 378], rows: [88, 198], w: 156, h: 104, head: 24, side: 70,
    cell: [[-49, 4], [0, 4], [49, 4]], kid: 1.15,
  });
export type LikesAt = ReturnType<typeof likesAt>;
/** The middle of one box of the table. */
export const cellAt = (at: LikesAt, z: Zone): [number, number] => [at.cols[z === 'onlyA' || z === 'both' ? 0 : 1], at.rows[z === 'both' || z === 'onlyB' ? 0 : 1]];
export function hoops(st: Stage2D, at: LikesAt, table: boolean, parent: Element) {
  const rise = (e: Element, delay: number) => st.play(e, [{ scale: '1 0' }, { scale: '1 1' }], { duration: 620, delay, easing: 'cubic-bezier(.3,1.7,.5,1)', fill: 'backwards' });
  if (table) {
    (['both', 'onlyB', 'onlyA', 'neither'] as Zone[]).forEach((z, i) => {
      const [x, y] = cellAt(at, z);
      rise(paper(st, x - at.w / 2, y - at.h / 2, at.w, at.h, z === 'both' ? '#d9f0c8' : z === 'onlyA' ? '#cdeafb' : z === 'onlyB' ? '#ffefc2' : '#fffdf7', parent), i * 90);
    });
    word(st, at.cols[0], at.head, '🍕 pizza', 20, parent);
    word(st, at.cols[1], at.head, 'no 🍕', 20, parent);
    word(st, at.side, at.rows[0] + 6, '🍝 pasta', 18, parent);
    word(st, at.side, at.rows[1] + 6, 'no 🍝', 18, parent);
    return;
  }
  ([[at.a, '#38bdf8', '🍕 pizza'], [at.b, '#fbbf24', '🍝 pasta']] as const).forEach(([cx, c, t], i) => {
    const o = st.el('circle', { class: 'mi-pop', cx, cy: at.cy, r: at.r, fill: c, 'fill-opacity': 0.3, stroke: c, 'stroke-width': 6 }, parent);
    rise(o, i * 120);
    word(st, at.names[i][0], at.names[i][1], t, 22, parent);
  });
}
/** A child's face with what they like, and a finger-sized area over it. */
export function kid(st: Stage2D, x: number, y: number, k: number, likes: string, parent: Element): Piece {
  const o = st.g(x, y, parent), body = st.el('g', {}, o);
  st.place(o, x, y, 0, k);
  st.el('circle', { class: 'mi-ring', cy: -6, r: 24 }, o);
  o.append(body);
  const face = st.paper(st.el('g', {}, body));
  st.el('circle', { cy: -6, r: 19, fill: '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, face);
  word(st, 0, 0, likes, likes.length > 2 ? 15 : 21, face);
  st.el('circle', { cy: -6, r: 23, fill: 'transparent' }, o);
  return o;
}

// ---------- Explore ----------
/** Make tally sticks, and build them into a city of bars. */
const tally: Topic<{ n: number[]; bars: boolean }> = {
  name: 'Tally and city', hello: 'Tap a friend to make a tally. Tap 📊 to build the city.', start: () => ({ n: [0, 0, 0, 0], bars: false }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, GREEN, 340, 224);
    const area = st.el('g', {}, layer);
    const paint = () => {
      area.replaceChildren();
      if (s.bars) skyline(st, s.n, p.tall ? { x0: 80, step: 86, base: 280, unit: 25 } : { x0: 160, step: 96, base: 162, unit: 15 }, area);
      else s.n.forEach((v, i) => {
        const y = p.tall ? 42 + i * 76 : 28 + i * 54;
        paper(st, p.tall ? 14 : 120, y - (p.tall ? 34 : 24), 360, p.tall ? 68 : 48, '#fffdf7', area);
        pic(st, p.tall ? 62 : 164, y + (p.tall ? 18 : 14), PETS[i], p.tall ? 44 : 34, area);
        sticks(st, p.tall ? 130 : 230, y, v, p.tall ? 1.8 : 1.4, area);
      });
      s.n.forEach((_, i) => friendButton(st, p.tall ? 50 + i * 96 : 190 + i * 90, p.tall ? 372 : 262, PETS[i], p.tall ? 56 : 42, `Count ${PET_NAMES[i]}`, () => {
        if (s.n[i] >= 10) return say('That is the most for this chart: 10.');
        s.n[i]++; ctx.sfx.tick(); paint();
        say(`${PET_NAMES[i]}: ${s.n[i]}.${s.n[i] % 5 === 0 ? ' Five sticks make a gate.' : ''}`);
      }, area));
      const flip = disc(st, 0, 0, s.bars ? '𝍸' : '📊', s.bars ? 'Show tally' : 'Show bar chart', () => {
        s.bars = !s.bars; ctx.sfx.tick(); paint();
        say(s.bars ? 'Bar chart. Read the top of each bar on the numbers.' : 'Tally chart. Count in fives.');
      }, area) as Piece;
      st.place(flip, p.tall ? 342 : 552, p.tall ? 432 : 232, 0, p.tall ? 1.3 : 1.2);
    };
    paint();
    guide(st, p);
  },
};

const WHERE: Record<'hoops' | 'table', Record<Zone, string>> = {
  hoops: { both: 'Pizza AND pasta: the middle, where the hoops cross.', onlyA: 'Only pizza: the pizza hoop.', onlyB: 'Only pasta: the pasta hoop.', neither: 'Neither one: outside both hoops.' },
  table: { both: 'Pizza AND pasta: the pizza and pasta box.', onlyA: 'Only pizza: the pizza, no pasta box.', onlyB: 'Only pasta: the pasta, no pizza box.', neither: 'Neither one: the no pizza, no pasta box.' },
};
const mix = <T>(a: T[]): T[] => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const line = () => mix<Zone>([...ZONES, 'onlyA', 'onlyB', 'both']);

/** Send each child to their place. `went` lists the children already sent, in the order tapped. */
const likes: Topic<{ table: boolean; line: Zone[]; went: number[] }> = {
  name: 'Who likes what', hello: 'Tap a child. Watch where they stand.', start: () => ({ table: false, line: line(), went: [] }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, SKY, 390, 232);
    const at = likesAt(p.tall);
    const area = st.el('g', {}, layer);
    // Wide: the picture moves left a little, and the children wait beside it.
    const dx = p.tall ? 0 : -20;
    const wait = (i: number): [number, number] => (p.tall
      ? [i < 4 ? 58 + i * 90 : 103 + (i - 4) * 90, i < 4 ? 400 : 452]
      : [i < 4 ? 512 : 570, 40 + (i % 4) * 62]);
    const stand = (z: Zone, m: number): [number, number] => {
      if (s.table) { const [x, y] = cellAt(at, z); return [x + dx + (m ? 32 : -32), y + 6]; }
      if (z === 'neither') return [at.out[m][0] + dx, at.out[m][1]];
      return [at.xs[z === 'onlyA' ? 0 : z === 'both' ? 1 : 2] + dx, at.ys[m ? 2 : 0]];
    };
    const paint = () => {
      area.replaceChildren();
      const board = st.g(dx, 0, area);
      hoops(st, at, s.table, board);
      const flip = disc(st, 0, 0, s.table ? '⭕' : '▦', s.table ? 'Show the hoops' : 'Show the table', () => {
        s.table = !s.table; s.line = line(); s.went = []; ctx.sfx.tick(); paint();
      }, area) as Piece;
      st.place(flip, 30, 32, 0, 1.15);
      const used: Partial<Record<Zone, number>> = {};
      const place = new Map(s.went.map(i => {
        const z = s.line[i], m = used[z] ?? 0;
        used[z] = m + 1;
        return [i, stand(z, m)];
      }));
      s.line.forEach((z, i) => {
        const o = kid(st, ...(place.get(i) ?? wait(i)), at.kid, LIKES[z], area);
        tap(o, `Child who likes ${LIKES[z]}`, () => {
          if (s.went.includes(i)) return;
          const m = s.went.filter(j => s.line[j] === z).length;
          s.went.push(i);
          void st.go(o, ...stand(z, m), { s: at.kid, ms: 800 });
          ctx.sfx.tick();
          say(WHERE[s.table ? 'table' : 'hoops'][z]);
        });
      });
    };
    paint();
    guide(st, p);
  },
};

export const GRADE3_TOPICS = [tally, likes] as unknown as Topic<object>[];
