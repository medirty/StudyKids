// Grade 2 Explore in mode main: a sticker chart and a two-way house, laid out to the shape of the screen.
// Every drawing is made again from what the child did, so turning the device keeps it.
import type { Piece, Stage2D } from '../measureIt/stage';
import { tap } from '../measureIt/rest';
import { guide, scene } from '../patterns/grade1';
import type { Topic } from './grade1';
import { disc, friendButton, paper, pic, shake, word } from './scenes';
import { BOXES, PETS, PET_NAMES, TWO_WAY, boxName } from './shared';

const INK = '#3a2a24', SKY = '#cdeafb', GREEN = '#e3f1da';

// ---------- pictogram ----------
export interface ChartAt { ys: number[]; x: number; w: number; h: number; petX: number; x0: number; step: number }
/** Where the three rows lie in the layer of `scene` (388 x 460 upright, 600 x 270 wide). */
export const chartAt = (tall: boolean, ys: number[], step: number): ChartAt => (tall
  ? { ys, x: 4, w: 380, h: Math.min(90, ys[1] - ys[0] - 10), petX: 42, x0: 96, step }
  : { ys, x: 40, w: 520, h: ys[1] - ys[0] - 6, petX: 80, x0: 140, step: step + 8 });
export function chart(st: Stage2D, counts: number[], at: ChartAt, parent: Element) {
  return counts.map((n, i) => {
    const o = st.g(0, 0, parent), y = at.ys[i];
    paper(st, at.x, y - at.h / 2, at.w, at.h, '#fffdf7', o);
    pic(st, at.petX, y + 22, PETS[i], 46, o);
    const stickers = Array.from({ length: n }, (_, j) => pic(st, at.x0 + j * at.step, y + 17, PETS[i], 32, o, i * 100 + j * 50));
    return { o, stickers };
  });
}

// ---------- two-way house ----------
/** The four rooms of the house, and where the thing to sort waits. */
export const houseAt = (tall: boolean) => (tall
  ? { xs: [146, 298], ys: [222, 362], w: 142, h: 126, head: 142, side: 38, item: [220, 104] as [number, number], size: 96 }
  : { xs: [312, 478], ys: [94, 206], w: 158, h: 104, head: 30, side: 196, item: [90, 130] as [number, number], size: 80 });
export type HouseAt = ReturnType<typeof houseAt>;
export const roomAt = (at: HouseAt, i: number): [number, number] => [at.xs[i % 2], at.ys[Math.floor(i / 2)]];
export function house(st: Stage2D, at: HouseAt, parent: Element, make: (box: (typeof BOXES)[number], i: number, o: Piece) => void) {
  word(st, at.xs[0], at.head, '🍽️ fruit', 22, parent);
  word(st, at.xs[1], at.head, '🚫 not fruit', 22, parent);
  ['🔴 red', '🟡 yellow'].forEach((t, i) => {
    const [mark, name] = t.split(' ');
    word(st, at.side, at.ys[i] - 6, mark, 26, parent);
    word(st, at.side, at.ys[i] + 24, name, 20, parent);
  });
  BOXES.forEach((b, i) => {
    const o = st.g(...roomAt(at, i), parent), { w, h } = at;
    st.el('rect', { class: 'mi-ring', x: -w / 2 - 5, y: -h / 2 - 5, width: w + 10, height: h + 10, rx: 16 }, o);
    paper(st, -w / 2, -h / 2, w, h, b.colour === 'red' ? '#f8c4c0' : '#ffeaa0', o);
    st.el('path', { d: `M${-w / 2 + 10} ${h / 2 - 16} H${w / 2 - 10}`, stroke: INK, 'stroke-width': 1, opacity: 0.35 }, o);
    make(b, i, o);
  });
}

// ---------- Explore ----------
/** Stick a vote, and flip the pictogram to a table. */
const stickers: Topic<{ n: number[]; table: boolean }> = {
  name: 'Sticker chart', hello: 'Tap a friend to stick a vote. Tap 🔢 to flip to a table.', start: () => ({ n: [2, 3, 1], table: false }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, GREEN, 392, 208);
    const area = st.el('g', {}, layer);
    const at = chartAt(p.tall, p.tall ? [44, 128, 212] : [36, 100, 164], 38);
    const paint = () => {
      area.replaceChildren();
      if (s.table) s.n.forEach((v, i) => {
        const o = st.g(0, 0, area), mid = p.tall ? 194 : 300, y = at.ys[i];
        paper(st, mid - 120, y - at.h / 2, 240, at.h, '#fffdf7', o);
        pic(st, mid - 56, y + 22, PETS[i], 46, o);
        word(st, mid + 56, y + 14, v, 40, o).dataset.role = 'table-count';
      });
      else chart(st, s.n, at, area);
      s.n.forEach((_, i) => friendButton(st, p.tall ? 62 + i * 100 : 190 + i * 110, p.tall ? 362 : 256, PETS[i], p.tall ? 60 : 46, `Sticker ${PET_NAMES[i]}`, () => {
        if (s.n[i] >= 8) return say('That row is full.');
        s.n[i]++; ctx.sfx.tick(); paint();
        say(`${PET_NAMES[i]}: ${s.n[i]}. Altogether ${s.n.reduce((a, b) => a + b, 0)}.`);
      }, area));
      const flip = disc(st, 0, 0, s.table ? '🖼️' : '🔢', s.table ? 'Show pictures' : 'Show table', () => {
        s.table = !s.table; ctx.sfx.tick(); paint();
        say(s.table ? 'The table writes each count as a number.' : 'The pictogram shows one picture for each vote.');
      }, area) as Piece;
      st.place(flip, p.tall ? 350 : 548, p.tall ? 336 : 232, 0, p.tall ? 1.35 : 1.2);
    };
    paint();
    guide(st, p);
  },
};

/** Two things to ask: what colour, and is it a fruit? */
const sorting: Topic<{ ix: number }> = {
  name: 'Two-way house', hello: 'Where does it go? Check the colour AND the fruit.', start: () => ({ ix: 0 }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, SKY, 420, 230);
    const at = houseAt(p.tall);
    let busy = false, cur: Piece | null = null;
    /** Its own side of the room, so two things in one room do not cover each other. */
    const rest = (i: number, n: number): [number, number] => {
      const [x, y] = roomAt(at, i);
      return [x + (n % 2 ? 32 : -32), y + 26];
    };
    house(st, at, layer, (b, i, o) => {
      st.el('rect', { x: -at.w / 2, y: -at.h / 2, width: at.w, height: at.h, fill: 'transparent' }, o);
      tap(o, boxName(b), async () => {
        if (busy || !cur) return;
        const it = TWO_WAY[s.ix];
        ctx.sfx.tick();
        if (b.colour !== it.colour || b.fruit !== it.fruit) { shake(st, o); pip.mood('hmm'); return say(`Ask two things. Is the ${it.name} ${b.colour}? Is it ${b.fruit ? 'a fruit' : 'not a fruit'}?`); }
        busy = true;
        pip.mood('happy');
        const n = s.ix++;
        await st.go(cur, ...rest(i, n), { s: 0.55 });
        if (!st.alive() || !o.isConnected) return; // the page was drawn again
        busy = false;
        if (s.ix < TWO_WAY.length) { next(); say('Yes! Here is the next one.'); }
        else { cur = null; st.win(p.W / 2, p.H * 0.35, pip); say('Sorted by two things: colour, and fruit or not.'); }
      });
    });
    const next = () => { cur = s.ix < TWO_WAY.length ? pic(st, ...at.item, TWO_WAY[s.ix].emoji, at.size, layer) : null; };
    TWO_WAY.slice(0, s.ix).forEach((it, n) => {
      const thing = pic(st, 0, 0, it.emoji, at.size, layer);
      thing.style.pointerEvents = 'none';
      st.place(thing, ...rest(BOXES.findIndex(b => boxName(b) === boxName(it)), n), 0, 0.55);
    });
    next();
    const pip = guide(st, p);
  },
};

export const GRADE2_TOPICS = [stickers, sorting] as unknown as Topic<object>[];
