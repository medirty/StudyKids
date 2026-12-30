// Grade 3 Challenge in mode main. The pictures in the scene are the buttons, and every drawing is
// made again from what the child did, so turning the device keeps the answer.
// The baskets and the balloons are the grade 1 and grade 2 scenes.
import type { TimeQuestion } from '../../../packs/math/timeTrip';
import { clock, paper, word } from '../clock/scenes';
import { scene } from '../patterns/grade1';
import { picker, sceneFor, type Round, type Scene } from './grade1';
import { grade2Scene } from './grade2Challenge';
import { board, short, timetable } from './grade3';
import { actPic, card, wrap } from './scenes';
import { ACTIVITIES, fmtTime } from './words';

const INK = '#3a2a24', WHITE = '#fffdf7';
const CREAM = '#fdeccd', BLUE_SKY = '#c9ecf7', PALE_GREEN = '#dff3d8';
/** "9:30" to minutes on a 12-hour clock face. */
const minutesOf = (t: string) => { const [hh, mm] = t.split(':').map(Number); return (hh % 12) * 60 + mm; };

/** One answer card. */
function answer({ st, q }: Round, ch: ReturnType<typeof picker>, layer: Element, k: number, x: number, y: number, w: number, ht: number) {
  const v = q.options[k];
  ch.add(v, card(st, x, y, w, ht, v, ch.pick(v), o => wrap(st, 0, 0, short(v), w - 16, 23, o), layer));
}

/** tableRead: tap a time in the table. */
const cellScene: Scene = r => {
  const { st, p, q } = r, ch = picker(r);
  const layer = board(st, p, BLUE_SKY, [430, 290], [388, 400]);
  timetable(st, layer, p, q.table!, p.tall ? 80 : 58, (row, col) => ch.pick(`${row},${col}`)())
    .forEach((e, k) => { if (k >= 4 && k % 4) ch.add(`${Math.floor(k / 4)},${k % 4}`, e); });
};

/** tableBus, tableNext, tableTrip: read the table, then choose a card under it or beside it. */
const tableScene: Scene = r => {
  const { st, p, q } = r, ch = picker(r), n = q.options.length;
  const layer = board(st, p, BLUE_SKY, [560, 280], [388, 430]);
  timetable(st, layer, p, q.table!, p.tall ? 64 : 56);
  q.options.forEach((_, k) => answer(r, ch, layer, k,
    p.tall ? 194 + (k - (n - 1) / 2) * 97 : 500, p.tall ? 378 : 140 + (k - (n - 1) / 2) * 70,
    p.tall ? 96 : 116, p.tall ? 92 : 68));
};

/** endTimeDial: count on from the start time. */
const dialScene: Scene = ({ st, p, q, game, ctx }) => {
  const start = q.dial!.start;
  const layer = board(st, p, PALE_GREEN, [520, 270], [388, 450]);
  // The answer is "H:MM": go forward from the start to that time.
  let now = game.chosen === null ? start : start + (((minutesOf(game.chosen) - start) % 720) + 720) % 720;
  const c = clock(st, p.tall ? 194 : 135, p.tall ? 132 : 135, p.tall ? 128 : 130, layer);
  c.set(start);
  if (now !== start) void c.to(now, 600);
  const [bx, by] = p.tall ? [194, 304] : [405, 70];
  paper(st, bx, by, 170, 64, INK, layer, 14);
  const value = word(st, bx, by + 15, fmtTime(now), 42, layer, WHITE);
  value.setAttribute('data-role', 'dial-value');
  ([[-15, '− 15'], [15, '+ 15']] as const).forEach(([by2, text]) =>
    card(st, (p.tall ? 194 : 405) + Math.sign(by2) * (p.tall ? 98 : 60), p.tall ? 400 : 180, p.tall ? 160 : 112, p.tall ? 92 : 100, `${by2 > 0 ? '+' : '−'} 15 minutes`, () => {
      if (game.busy) return;
      ctx.sfx.tick();
      now += by2;
      game.chosen = fmtTime(now);
      value.textContent = game.chosen;
      void c.to(now, 350, undefined, true);
    }, o => word(st, 0, 11, text, 30, o), layer));
};

/** chooseUnit: the activity, then four unit cards. */
const unitScene: Scene = r => {
  const { st, p, q } = r, ch = picker(r), act = ACTIVITIES.find(a => q.prompt.includes(a.say));
  const layer = scene(st, p, CREAM, 400, 230);
  const o = st.g(p.tall ? 194 : 130, p.tall ? 110 : 135, layer), b = st.el('g', { class: 'mi-bob' }, o);
  paper(st, 0, 0, 200, 180, WHITE, b);
  if (act) actPic(st, act.say, b, 2.6);
  q.options.forEach((_, k) => answer(r, ch, layer, k,
    p.tall ? 101 + (k % 2) * 186 : 355 + (k % 2) * 160, p.tall ? 280 + Math.floor(k / 2) * 110 : 80 + Math.floor(k / 2) * 112,
    p.tall ? 180 : 154, p.tall ? 102 : 104));
};

/** length: a start clock and an end clock. */
const lengthScene: Scene = r => {
  const { st, p, q } = r, ch = picker(r), n = q.options.length;
  const layer = board(st, p, BLUE_SKY, [600, 270], [388, 460]);
  (q.prompt.match(/\d+:\d\d/g) ?? []).forEach((t, k) => {
    const x = p.tall ? 98 + k * 192 : 90 + k * 210;
    clock(st, x, p.tall ? 100 : 115, p.tall ? 88 : 86, layer).set(minutesOf(t));
    word(st, x, p.tall ? 218 : 232, `${k ? 'end' : 'start'} ${t}`, 22, layer);
  });
  word(st, p.tall ? 194 : 195, p.tall ? 112 : 127, '➜', 34, layer);
  q.options.forEach((_, k) => answer(r, ch, layer, k,
    p.tall ? 101 + (k % 2) * 186 : 500, p.tall ? 290 + Math.floor(k / 2) * 108 : 135 + (k - (n - 1) / 2) * 68,
    p.tall ? 180 : 190, p.tall ? 100 : 66));
};

/** Any other question: big word cards. */
const cardScene: Scene = r => {
  const { st, p, q } = r, ch = picker(r);
  const layer = scene(st, p, PALE_GREEN, 400, 230);
  q.options.forEach((_, k) => answer(r, ch, layer, k,
    p.tall ? 194 : 300 + (k - (q.options.length - 1) / 2) * 200, p.tall ? 230 + (k - (q.options.length - 1) / 2) * 130 : 130, 190, 120));
};

export function grade3Scene(q: TimeQuestion): Scene {
  if (q.form === 'sort') return sceneFor(q);
  if (q.form === 'dial') return dialScene;
  if (q.form === 'cell') return cellScene;
  switch (q.kind) {
    case 'unitFact': return grade2Scene(q);
    case 'tableBus': case 'tableNext': case 'tableTrip': return tableScene;
    case 'chooseUnit': return unitScene;
    case 'length': return lengthScene;
    default: return cardScene;
  }
}
