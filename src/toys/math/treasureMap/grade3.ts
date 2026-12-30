// Grade 3 Explore in mode main: sail with the compass and find the way from the boat. Every drawing
// is made again from what the child did, so turning the device keeps it.
import type { ToyContext, View } from '../../../core/types';
import type { MapItem } from '../../../packs/math/treasureMap';
import { paper, word } from '../clock/scenes';
import { BLUE_SKY } from '../mirrorMove/page';
import type { Stage2D } from '../measureIt/stage';
import { grade1Explore, room, type Play, type Topic } from './grade1';
import { card } from './grade2';
import { arrow, compass, explorer, lit, place, sheet, spoken, stand, type Sheet, type Signs } from './scenes';
import { fmtMove, waysFor } from './shared';

type Page = Play['p'];
type Cell = { r: number; c: number };

const WHITE = '#fffdf7';
const WAYS = waysFor(3);

/** The sea map. Upright: across the top, leaving `edge` around it for the compass signs and `below`
 *  for the controls. Wide: in the middle with the full height, leaving `side` on the right. */
export function seaAt(st: Stage2D, p: Page, rows: number, cols: number, edge: number, below: number, side = 0): Sheet {
  if (p.tall) {
    const room = p.H - below - 2 * edge - 8, cell = Math.min((400 - 2 * edge) / cols, room / rows, 74);
    return sheet(st, rows, cols, cell, edge + 4 + Math.max(0, room - rows * cell) * 0.4, true, st.svg, 200);
  }
  const cell = Math.min((p.H - 30) / rows, (p.W - side - 100) / cols, 90);
  return sheet(st, rows, cols, cell, (p.H - rows * cell) / 2, true, st.svg, (80 + p.W - side) / 2);
}
/** Signs on the four edges of the map. */
export function around(m: Sheet, gap: number): Signs {
  const w = m.cols * m.cell, ht = m.rows * m.cell, x = m.x0 + w / 2, y = m.top + ht / 2;
  return [[x, m.top - gap], [x, m.top + ht + gap], [m.x0 - gap, y], [m.x0 + w + gap, y]];
}
/** Signs close together, like a compass rose. */
export const rose = (x: number, y: number, d: number): Signs => [[x, y - d], [x, y + d], [x - d, y], [x + d, y]];
/** Signs to look at only: on the map's edges, or a small rose above Hoho on a wide screen. */
export const signsFor = (p: Page, m: Sheet): Signs => p.tall ? around(m, 20) : rose(44, 56, 27);
/** Signs to tap: on the map's edges, or a big rose in the side column on a wide screen. */
export const keysFor = (p: Page, m: Sheet): Signs => p.tall ? around(m, 32) : rose(p.W - 95, p.H * 0.6, 56);

// ---------- sail one square at a time and see the path grow ----------
const sail: Topic<{ at: Cell; hops: string[]; walked: Cell[] }> = {
  name: 'Compass', hello: 'Tap N, S, E or W. Watch the boat sail.',
  start: () => ({ at: { r: 2, c: 2 }, hops: [], walked: [] }),
  draw({ st, p, say, ctx, mood }, s) {
    room(st, p, BLUE_SKY);
    const m = seaAt(st, p, 5, 5, 56, 52, 190);
    for (const { r, c } of s.walked) {
      const [x, y] = m.xy(r, c);
      st.el('path', { d: `M${x - 10} ${y} q5 -6 10 0 t10 0`, stroke: WHITE, 'stroke-width': 3, fill: 'none' });
    }
    const boat = explorer(st, ctx, m, s.at, true);
    let show: (text: string) => SVGElement;
    if (p.tall) {
      const g = st.el('g');
      show = text => { g.replaceChildren(); paper(st, 240, p.H - 28, 270, 40, WHITE, g); return word(st, 240, p.H - 22, text, 16, g); };
    } else show = card(st, p, 0);
    const paint = () => { show(s.hops.slice(-3).join(', ') || 'Your path').setAttribute('data-role', 'path'); };
    paint();
    let moving = false;
    compass(st, keysFor(p, m), name => {
      const k = WAYS.find(w => w.go === name)!;
      if (moving) return;
      if (!m.inside(s.at.r + k.dr, s.at.c + k.dc)) { mood('hmm'); ctx.sfx.tryAgain(); return say('That is the edge of the sea. Try another way.'); }
      moving = true;
      mood('calm');
      const last = s.hops[s.hops.length - 1];
      if (last?.endsWith(` ${name}`)) s.hops[s.hops.length - 1] = `${parseInt(last, 10) + 1} ${name}`;
      else s.hops.push(`1 ${name}`);
      s.walked.push(s.at);
      s.at = { r: s.at.r + k.dr, c: s.at.c + k.dc };
      paint();
      void boat.step(k.dr, k.dc).then(() => { moving = false; });
      say(`The boat sails 1 ${name}.`);
    });
    st.svg.append(boat.o);
  },
};

// ---------- the way from the boat to each thing ----------
const FIND_ITEMS = place([['tree', 0, 2], ['fish', 1, 0], ['moon', 1, 4], ['star', 2, 2], ['house', 3, 1], ['key', 3, 4]]);
const find: Topic<{ pick: MapItem | null }> = {
  name: 'Where is it?', hello: 'Tap a thing. See the way from the boat.',
  start: () => ({ pick: null }),
  draw({ st, p, say, ctx }, s) {
    room(st, p, BLUE_SKY);
    const m = seaAt(st, p, 4, 5, 34, 60), me = { r: 2, c: 0 };
    compass(st, signsFor(p, m));
    const boat = explorer(st, ctx, m, me, true);
    const lines = st.el('g'), picks: Element[] = [];
    const way = (t: MapItem) => {
      lit(picks, picks[FIND_ITEMS.indexOf(t)]);
      lines.replaceChildren();
      const corner = { r: me.r, c: t.c };
      if (t.c !== me.c) arrow(st, m, me, corner, lines);
      if (t.r !== me.r) arrow(st, m, corner, t, lines);
    };
    FIND_ITEMS.forEach(t => picks.push(stand(st, m, t, () => {
      ctx.sfx.tick();
      s.pick = t;
      way(t);
      say(`The ${t.name} is ${spoken(fmtMove(WAYS, t.c - me.c, t.r - me.r))} from the boat.`);
    }, 'find-item')));
    st.svg.append(lines, boat.o);
    if (s.pick) way(s.pick);
  },
};

export const grade3Explore = (el: HTMLElement, ctx: ToyContext): View => grade1Explore(el, ctx, [sail, find] as unknown as Topic<object>[]);
