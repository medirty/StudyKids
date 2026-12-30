// Grade 2 Explore in mode main: the same walk and move card, with the map as big as the screen allows.
import type { ToyContext, View } from '../../../core/types';
import { paper, word } from '../clock/scenes';
import { BLUE_SKY, PALE_GREEN } from '../mirrorMove/page';
import type { Stage2D } from '../measureIt/stage';
import { tap } from '../measureIt/rest';
import { grade1Explore, room, type Play, type Topic } from './grade1';
import { explorer, key, place, sheet, spoken, spot, stand, type Sheet } from './scenes';
import { fmtMove, waysFor } from './shared';

type Page = Play['p'];
type Cell = { r: number; c: number };

const CORAL = '#e8413a', INK = '#3a2a24', WHITE = '#fffdf7';
const WAYS = waysFor(2);

/** The map: across the top on an upright screen, leaving `below` for the controls; on a wide one
 *  in the middle, leaving `side` on the right. */
export function mapAt(st: Stage2D, p: Page, rows: number, cols: number, below: number, side = 0): Sheet {
  if (p.tall) {
    const room = p.H - below - 24, cell = Math.min(372 / cols, room / rows);
    return sheet(st, rows, cols, cell, 19 + Math.max(0, room - rows * cell) * 0.4, false, st.svg, 200);
  }
  const cell = Math.min((p.H - 30) / rows, (p.W - side - 90) / cols, 120);
  return sheet(st, rows, cols, cell, (p.H - rows * cell) / 2, false, st.svg, (80 + p.W - side) / 2);
}

/** The paper strip that says the moves: under the map, or at the top of the side column. */
export function card(st: Stage2D, p: Page, tallY: number) {
  const [x, y, w] = p.tall ? [200, tallY, 270] : [p.W - 95, p.H * 0.13, 172];
  const g = st.el('g');
  return (text: string) => {
    g.replaceChildren();
    paper(st, x, y, w, 46, WHITE, g);
    return word(st, x, y + 6, text, text.length > 20 ? 13 : 18, g);
  };
}

/** Four big arrows that build a move: one row on an upright screen, two by two on a wide one. */
export function pad(st: Stage2D, p: Page, tallY: number, move: [number, number], canPress: () => boolean, onMove: () => void = () => {}, ways = WAYS) {
  const show = card(st, p, tallY - 62);
  const paint = () => { show((fmtMove(ways, ...move) || 'No move yet').replace(', ', ' · ')); };
  const [up, down, left, right] = ways;
  [[left, 180, 52, 0, 0], [up, -90, 150, 0, 1], [down, 90, 250, 1, 1], [right, 0, 348, 1, 0]].forEach(k => {
    const [way, turn, tallX, col, row] = k as [typeof up, number, number, number, number];
    const o = key(st, 0, 0, turn, `one ${way.go}`, `move-${way.go}`, () => {
      if (!canPress()) return;
      move[0] = Math.max(-4, Math.min(4, move[0] + way.dc));
      move[1] = Math.max(-3, Math.min(3, move[1] + way.dr));
      paint();
      onMove();
    }) as ReturnType<Stage2D['g']>;
    const [x, y] = p.tall ? [tallX, tallY] : [p.W - (col ? 55 : 135), p.H * (row ? 0.62 : 0.38)];
    st.place(o, x, y, 0, 1.35);
  });
  paint();
}

/** Footprints on the squares already walked, so turning the device keeps the trail. */
function prints(st: Stage2D, m: Sheet, walked: Cell[]) {
  for (const { r, c } of walked) {
    const [x, y] = m.xy(r, c);
    for (const [a, b] of [[-7, 4], [7, -6]]) st.el('ellipse', { cx: x + a, cy: y + b + 8, rx: 4, ry: 5.5, fill: '#8a5a34' });
  }
}

// ---------- walk one square at a time and count the steps ----------
const WALK_ITEMS = place([['tree', 0, 1], ['house', 0, 3], ['apple', 1, 2], ['fish', 2, 0], ['key', 2, 3]]);
const walk: Topic<{ at: Cell; hops: string[]; walked: Cell[] }> = {
  name: 'Walk', hello: 'Tap the square next to the dog.',
  start: () => ({ at: { r: 1, c: 0 }, hops: [], walked: [] }),
  draw({ st, p, say, ctx, mood }, s) {
    room(st, p, PALE_GREEN);
    const m = mapAt(st, p, 3, 4, 130, 190);
    prints(st, m, s.walked);
    for (const t of WALK_ITEMS) stand(st, m, t);
    const dog = explorer(st, ctx, m, s.at);
    const show = card(st, p, p.H - 100);
    const paint = () => { show(s.hops.slice(-3).join(', ') || 'Your moves').setAttribute('data-role', 'path'); };
    paint();
    let moving = false;
    for (let r = 0; r < m.rows; r++) for (let c = 0; c < m.cols; c++) spot(st, m, r, c, `square ${r + 1}, ${c + 1}`, () => {
      const dr = r - s.at.r, dc = c - s.at.c;
      if (moving) return;
      if (Math.abs(dr) + Math.abs(dc) !== 1) { mood('hmm'); ctx.sfx.tryAgain(); return say('Tap a square next to the dog.'); }
      moving = true;
      mood('calm');
      const go = WAYS.find(k => k.dr === dr && k.dc === dc)!.go, last = s.hops[s.hops.length - 1];
      if (last?.endsWith(` ${go}`)) s.hops[s.hops.length - 1] = `${parseInt(last, 10) + 1} ${go}`;
      else s.hops.push(`1 ${go}`);
      s.walked.push(s.at);
      s.at = { r, c };
      paint();
      void dog.step(dr, dc).then(() => { moving = false; });
      const on = WALK_ITEMS.find(t => t.r === r && t.c === c);
      if (on) st.burst(...m.xy(r, c), undefined, 10);
      say(`You moved 1 ${go}.${on ? ` You found the ${on.name}!` : ''}`);
    });
    st.svg.append(dog.o);
  },
};

// ---------- build a move with arrows, then tap Go ----------
const CARD_ITEMS = place([['star', 0, 0], ['moon', 0, 3], ['drum', 1, 2], ['flower', 2, 1], ['boat', 2, 3]]);
const moveCard: Topic<{ at: Cell; move: [number, number]; walked: Cell[] }> = {
  name: 'Move card', hello: 'Make a move with the arrows. Then tap Go.',
  start: () => ({ at: { r: 1, c: 0 }, move: [0, 0], walked: [] }),
  draw({ st, p, say, ctx, mood }, s) {
    room(st, p, BLUE_SKY);
    const m = mapAt(st, p, 3, 4, 196, 190);
    prints(st, m, s.walked);
    for (const t of CARD_ITEMS) stand(st, m, t);
    const dog = explorer(st, ctx, m, s.at);
    let moving = false;
    pad(st, p, p.H - 100, s.move, () => { ctx.sfx.tick(); return true; });
    const go = st.g(p.tall ? 200 : p.W - 95, p.tall ? p.H - 34 : p.H * 0.87), face = st.paper(st.el('g', { class: 'mi-bob' }, go));
    go.setAttribute('data-role', 'plan-go');
    st.el('rect', { x: -64, y: -27, width: 128, height: 54, rx: 26, fill: CORAL, stroke: INK, 'stroke-width': 2.5 }, face);
    word(st, 0, 9, 'Go!', 26, face, WHITE);
    tap(go, 'Go', () => {
      const [dx, dy] = s.move;
      if (moving) return;
      if (!dx && !dy) { mood('hmm'); return say('Make a move first.'); }
      if (!m.inside(s.at.r + dy, s.at.c + dx)) { mood('hmm'); ctx.sfx.tryAgain(); return say('That goes off the map. Try a smaller move.'); }
      moving = true;
      mood('calm');
      for (let i = 0; i < Math.abs(dx); i++) s.walked.push({ r: s.at.r, c: s.at.c + i * Math.sign(dx) });
      for (let i = 0; i < Math.abs(dy); i++) s.walked.push({ r: s.at.r + i * Math.sign(dy), c: s.at.c + dx });
      s.at = { r: s.at.r + dy, c: s.at.c + dx };
      const to = s.at, said = spoken(fmtMove(WAYS, dx, dy));
      void dog.walk(dx, dy).then(() => {
        if (!dog.o.isConnected) return; // the page was redrawn or closed
        moving = false;
        const on = CARD_ITEMS.find(t => t.r === to.r && t.c === to.c);
        if (on) st.burst(...m.xy(to.r, to.c), undefined, 10);
        say(`You followed ${said}.${on ? ` You landed on the ${on.name}.` : ''}`);
      });
    });
    st.svg.append(dog.o);
  },
};

export const grade2Explore = (el: HTMLElement, ctx: ToyContext): View => grade1Explore(el, ctx, [walk, moveCard] as unknown as Topic<object>[]);
