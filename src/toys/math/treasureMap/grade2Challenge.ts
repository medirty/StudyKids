// Grade 2 Challenge in mode main. The pictures in the scene are the buttons, and every drawing is
// made again from what the child did, so turning the device keeps the answer.
import type { MapQuestion } from '../../../packs/math/treasureMap';
import { paper, shake, thing, word } from '../clock/scenes';
import { PALE_GREEN } from '../mirrorMove/page';
import { room, type Scene } from './grade1';
import { mapAt, pad } from './grade2';
import { arrow, cap, explorer, lit, stand, treasure } from './scenes';
import { fmtMove, waysFor } from './shared';

const WHITE = '#fffdf7', CREAM = '#fdeccd';
const itemNamed = (q: MapQuestion, name: string) => q.map.items.find(i => i.name === name)!;

/** Tap a thing on the map: next to another, or where a move lands. */
const thingScene: Scene = ({ st, p, q, game, ctx }) => {
  room(st, p, PALE_GREEN);
  const m = mapAt(st, p, q.map.rows, q.map.cols, 76);
  const picks = new Map<string, Element>();
  const target = q.map.items.find(i => cap(i.name) === q.target)!;
  for (const t of q.map.items) {
    if (q.moves && t.name === q.from) continue; // the dog stands there
    const name = cap(t.name);
    picks.set(name, stand(st, m, t, () => {
      if (game.busy) return;
      game.chosen = name;
      lit(picks.values(), picks.get(name)!);
      ctx.sfx.tick();
    }, 'choice'));
  }
  if (game.chosen) lit(picks.values(), picks.get(game.chosen)!);
  const dog = q.moves ? explorer(st, ctx, m, game.solved ? target : itemNamed(q, q.from!)) : undefined;
  if (game.solved) treasure(st, m, target);
  return async ok => {
    if (dog) {
      await dog.walk(...q.moves!);
      if (!dog.o.isConnected) return; // redrawn: the new page already shows the result
    }
    if (ok) treasure(st, m, target);
    else {
      shake(st, picks.get(game.chosen!)!.firstElementChild!);
      dog?.home();
    }
  };
};

const SIGNS = [['Above', 'above'], ['Below', 'below'], ['To the left of', 'left of'], ['To the right of', 'right of']] as const;
/** Finish the sentence: tap a word sign. */
const relationScene: Scene = ({ st, p, q, game, ctx }) => {
  room(st, p, PALE_GREEN);
  const m = mapAt(st, p, q.map.rows, q.map.cols, 180, 190);
  for (const i of q.map.items) stand(st, m, i);
  const from = itemNamed(q, q.from!), to = itemNamed(q, q.to!);
  for (const t of [from, to]) {
    const [cx, cy] = m.xy(t.r, t.c);
    st.loop(st.el('circle', { cx, cy, r: m.cell * 0.46, fill: 'none', stroke: WHITE, 'stroke-width': 4, 'stroke-dasharray': '6 7' }), [{ opacity: 1 }, { opacity: 0.3 }], 700);
  }
  const picks = new Map<string, Element>();
  const w = p.tall ? 174 : 164;
  SIGNS.forEach(([value, label], i) => {
    const x = p.tall ? 108 + (i % 2) * 184 : p.W - 95;
    const y = p.tall ? p.H - 148 + Math.floor(i / 2) * 62 : p.H * (0.14 + i * 0.24);
    const o = thing(st, x, y, w, 56, value, () => {
      if (game.busy) return;
      game.chosen = value;
      lit(picks.values(), picks.get(value)!);
      ctx.sfx.tick();
    }, g => { paper(st, 0, 0, w, 56, WHITE, g, 14); word(st, 0, 8, label, 22, g); });
    o.setAttribute('data-role', 'choice');
    picks.set(value, o);
  });
  if (game.chosen) lit(picks.values(), picks.get(game.chosen)!);
  if (game.solved) arrow(st, m, to, from, st.svg);
  return async ok => {
    if (ok) arrow(st, m, to, from, st.svg);
    else shake(st, picks.get(game.chosen!)!);
  };
};

/** Build the move with arrows; the dog tries it on Check. */
const routeScene: Scene = ({ st, p, q, game, ctx }) => {
  room(st, p, CREAM);
  const m = mapAt(st, p, q.map.rows, q.map.cols, 186, 190);
  const from = itemNamed(q, q.from!);
  for (const i of q.map.items) if (i !== from) stand(st, m, i);
  const [sx, sy] = q.moves!, goal = { r: from.r + sy, c: from.c + sx };
  const dog = explorer(st, ctx, m, game.solved ? goal : from);
  pad(st, p, p.H - 92, game.move, () => !game.busy && (ctx.sfx.tick(), true),
    () => { game.chosen = fmtMove(waysFor(2), ...game.move) || null; });
  if (game.solved) treasure(st, m, goal);
  return async ok => {
    const [dx, dy] = game.move;
    if (!m.inside(from.r + dy, from.c + dx)) return void shake(st, dog.o.firstElementChild!);
    await dog.walk(dx, dy);
    if (!dog.o.isConnected) return;
    if (ok) treasure(st, m, dog.at());
    else dog.home();
  };
};

/** Grade 2 asks beside, relation, move and route. */
export const grade2Scene = (q: MapQuestion): Scene => q.kind === 'relation' ? relationScene : q.kind === 'route' ? routeScene : thingScene;
