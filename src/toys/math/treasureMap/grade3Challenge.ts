// Grade 3 Challenge in mode main, on the sea with compass signs. The pictures are the buttons, and
// every drawing is made again from what the child did, so turning the device keeps the answer.
import type { MapQuestion } from '../../../packs/math/treasureMap';
import { shake } from '../clock/scenes';
import { BLUE_SKY, PALE_GREEN } from '../mirrorMove/page';
import type { Stage2D } from '../measureIt/stage';
import { room, type Round, type Scene } from './grade1';
import { pad } from './grade2';
import { keysFor, seaAt, signsFor } from './grade3';
import { arrow, art, cap, compass, explorer, lit, spot, stand, treasure, type Sheet } from './scenes';
import { fmtMove, waysFor } from './shared';

const CORAL = '#e8413a', CREAM = '#fdeccd', WHITE = '#fffdf7';
const WAYS = waysFor(3);
const itemNamed = (q: MapQuestion, name: string) => q.map.items.find(i => i.name === name)!;
const targetOf = (q: MapQuestion) => q.map.items.find(i => cap(i.name) === q.target)!;

/** Light the chosen picture and remember it. */
function chooser({ game, ctx }: Round, picks: Map<string, Element>) {
  if (game.chosen) lit(picks.values(), picks.get(game.chosen)!);
  return (value: string) => {
    if (game.busy) return;
    game.chosen = value;
    lit(picks.values(), picks.get(value)!);
    ctx.sfx.tick();
  };
}

/** What is north of the tree? Tap a thing on the map. */
const thingScene: Scene = round => {
  const { st, p, q, game } = round;
  room(st, p, BLUE_SKY);
  const m = seaAt(st, p, q.map.rows, q.map.cols, 34, 50);
  compass(st, signsFor(p, m));
  const picks = new Map<string, Element>();
  let choose = (_: string) => {};
  for (const t of q.map.items) picks.set(cap(t.name), stand(st, m, t, () => choose(cap(t.name)), 'choice'));
  choose = chooser(round, picks);
  if (game.solved) treasure(st, m, targetOf(q));
  return async ok => {
    if (ok) treasure(st, m, targetOf(q));
    else shake(st, picks.get(game.chosen!)!.firstElementChild!);
  };
};

function flash(st: Stage2D, m: Sheet, q: MapQuestion) {
  for (const t of [itemNamed(q, q.from!), itemNamed(q, q.to!)]) {
    const [cx, cy] = m.xy(t.r, t.c);
    st.loop(st.el('circle', { cx, cy, r: m.cell * 0.46, fill: 'none', stroke: WHITE, 'stroke-width': 4, 'stroke-dasharray': '6 7' }), [{ opacity: 1 }, { opacity: 0.3 }], 700);
  }
}
/** Finish the sentence: tap a compass sign. */
const relationScene: Scene = round => {
  const { st, p, q, game } = round;
  room(st, p, BLUE_SKY);
  const m = seaAt(st, p, q.map.rows, q.map.cols, 56, 16, 190);
  for (const i of q.map.items) stand(st, m, i);
  flash(st, m, q);
  const picks = new Map<string, Element>();
  let choose = (_: string) => {};
  for (const [way, sign] of compass(st, keysFor(p, m), way => choose(cap(`${way} of`)))) {
    sign.o.setAttribute('data-role', 'choice');
    picks.set(cap(`${way} of`), sign.o);
  }
  choose = chooser(round, picks);
  const point = () => arrow(st, m, itemNamed(q, q.to!), itemNamed(q, q.from!), st.svg);
  if (game.solved) point();
  return async ok => {
    if (ok) point();
    else shake(st, picks.get(game.chosen!)!.firstElementChild!);
  };
};

/** Tap a compass sign that has no letter yet. */
const compassScene: Scene = round => {
  const { st, p, q, game } = round;
  room(st, p, BLUE_SKY);
  const m = seaAt(st, p, q.map.rows, q.map.cols, 56, 16, 190);
  for (const i of q.map.items) stand(st, m, i);
  let choose = (_: string) => {};
  const signs = compass(st, keysFor(p, m), way => choose(cap(way)), !game.solved);
  const picks = new Map([...signs].map(([way, s]) => { s.o.setAttribute('data-role', 'choice'); return [cap(way), s.o as Element]; }));
  choose = chooser(round, picks);
  return async ok => {
    if (ok) signs.forEach(s => s.show());
    else shake(st, picks.get(game.chosen!)!.firstElementChild!);
  };
};

/** Build the move with arrows; the boat tries it on Check. */
const routeScene: Scene = ({ st, p, q, game, ctx }) => {
  room(st, p, CREAM);
  const m = seaAt(st, p, q.map.rows, q.map.cols, 34, 180, 190);
  compass(st, signsFor(p, m));
  const from = itemNamed(q, q.from!);
  for (const i of q.map.items) if (i !== from) stand(st, m, i);
  const [sx, sy] = q.moves!, goal = { r: from.r + sy, c: from.c + sx };
  const boat = explorer(st, ctx, m, game.solved ? goal : from, true);
  pad(st, p, p.H - 92, game.move, () => !game.busy && (ctx.sfx.tick(), true),
    () => { game.chosen = fmtMove(WAYS, ...game.move) || null; }, WAYS);
  if (game.solved) treasure(st, m, goal);
  return async ok => {
    const [dx, dy] = game.move;
    if (!m.inside(from.r + dy, from.c + dx)) return void shake(st, boat.o.firstElementChild!);
    await boat.walk(dx, dy);
    if (!boat.o.isConnected) return; // redrawn: the new page already shows the result
    if (ok) treasure(st, m, boat.at());
    else boat.home();
  };
};

/** Follow the compass moves by drawing the path, square by square. */
const sailScene: Scene = ({ st, p, q, game, ctx }) => {
  room(st, p, BLUE_SKY);
  const m = seaAt(st, p, q.map.rows, q.map.cols, 34, 50);
  compass(st, signsFor(p, m));
  for (const i of q.map.items) stand(st, m, i);
  const from = itemNamed(q, q.from!), trail = st.el('g'), low = m.cell * 0.4;
  if (!game.path.length || game.path[0].r !== from.r || game.path[0].c !== from.c) game.path.unshift({ r: from.r, c: from.c });
  const line = (a: { r: number; c: number }, b: { r: number; c: number }) => {
    const [px, py] = m.xy(a.r, a.c), [x, y] = m.xy(b.r, b.c);
    st.el('path', { d: `M${px} ${py}L${x} ${y}`, stroke: CORAL, 'stroke-width': 5, 'stroke-dasharray': '2 11', 'stroke-linecap': 'round' }, trail).classList.add('mi-ghost');
  };
  game.path.slice(1).forEach((c, i) => line(game.path[i], c));
  const end = game.path[game.path.length - 1], [ex, ey] = m.xy(end.r, end.c);
  const boat = st.g(ex, ey + low);
  boat.classList.add('mi-ghost');
  art(st, 'boat', m.cell / 90, boat);
  for (let r = 0; r < m.rows; r++) for (let c = 0; c < m.cols; c++) spot(st, m, r, c, `square ${r + 1}, ${c + 1}`, () => {
    if (game.busy) return;
    const last = game.path[game.path.length - 1];
    if (Math.abs(r - last.r) + Math.abs(c - last.c) !== 1) return ctx.sfx.tryAgain();
    ctx.sfx.tick();
    game.path.push({ r, c });
    line(last, { r, c });
    const [x, y] = m.xy(r, c);
    void st.go(boat, x, y + low, { ms: 350 });
    game.chosen = cap(q.map.items.find(i => i.r === r && i.c === c)?.name ?? 'an empty square');
  });
  st.svg.append(boat);
  if (game.solved) treasure(st, m, targetOf(q));
  return async ok => {
    if (ok) treasure(st, m, targetOf(q));
    else shake(st, boat.firstElementChild!);
  };
};

/** Grade 3 asks beside, relation, move, route and compass words. */
export const grade3Scene = (q: MapQuestion): Scene =>
  q.kind === 'relation' ? relationScene : q.kind === 'route' ? routeScene : q.kind === 'compassWord' ? compassScene : q.kind === 'move' ? sailScene : thingScene;
