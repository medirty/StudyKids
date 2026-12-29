// Grade 2 Challenge in mode main. The pictures in the scene are the buttons, and every drawing is
// made again from what the child did, so turning the device keeps the answer.
// Ordering tiles and the month ring are the grade 1 scenes.
import type { TimeQuestion } from '../../../packs/math/timeTrip';
import { L } from '../measureIt/art';
import { tap } from '../measureIt/rest';
import { paper, word } from '../clock/scenes';
import { scene } from '../patterns/grade1';
import { picker, sceneFor, type Scene } from './grade1';
import { calendar, gridFor } from './grade2';
import { card, wrap } from './scenes';
import { DAYS } from './words';

const GOLD = '#ffcf3f', GREEN = '#62c24c', CORAL = '#ff8a6b', BLUE = '#4fb3ea';
const CREAM = '#fdeccd', BLUE_SKY = '#c9ecf7', PALE_GREEN = '#dff3d8';

/** weekLater and nthDay: tap a date. */
const dateScene: Scene = r => {
  const { st, p, q } = r, ch = picker(r), cal = q.calendar!;
  const layer = scene(st, p, BLUE_SKY, 460, 270);
  word(st, p.tall ? 194 : 68, p.tall ? 44 : 136, cal.month, 28, layer);
  calendar(st, layer, gridFor(p, cal.startCol, cal.days), cal.startCol, cal.days, d => ch.pick(String(d))())
    .forEach((e, i) => ch.add(String(i + 1), e));
};

/** weekdayOf: the date is marked, tap the name at the top of its column. */
const weekdayScene: Scene = r => {
  const { st, p, q } = r, ch = picker(r), cal = q.calendar!;
  const layer = scene(st, p, BLUE_SKY, 460, 270);
  const date = Number(/the (\d+)/.exec(q.prompt)?.[1]);
  const rows = Math.ceil((cal.startCol + cal.days) / 7);
  const g = p.tall ? gridFor(p, cal.startCol, cal.days) : { ...gridFor(p, cal.startCol, cal.days), head: 24, top: 52, rh: Math.min(48, 212 / rows) };
  word(st, p.tall ? 194 : 68, p.tall ? 44 : 136, cal.month, 28, layer);
  calendar(st, layer, g, cal.startCol, cal.days, undefined, false)[date - 1]?.setAttribute('aria-pressed', 'true');
  DAYS.forEach((name, i) => ch.add(name, card(st, g.x + (i + 0.5) * g.cw, g.head, g.cw - 1, p.tall ? 52 : 46, name, ch.pick(name),
    o => word(st, 0, 7, name.slice(0, 3), 19, o), layer, GOLD)));
};

/** countDay: read the calendar, then tap a number. */
const countScene: Scene = r => {
  const { st, p, q } = r, ch = picker(r), cal = q.calendar!;
  const layer = scene(st, p, BLUE_SKY, 460, 270);
  const rows = Math.ceil((cal.startCol + cal.days) / 7);
  const g = p.tall ? { x: 1.5, head: 62, top: 80, cw: 55, rh: 48 } : gridFor(p, cal.startCol, cal.days);
  word(st, p.tall ? 194 : 68, p.tall ? 26 : 40, cal.month, 26, layer);
  calendar(st, layer, g, cal.startCol, cal.days);
  const n = q.options.length, under = Math.min(416, g.top + rows * g.rh + 56);
  q.options.forEach((v, k) => ch.add(v, card(st,
    p.tall ? 194 + (k - (n - 1) / 2) * 97 : 35 + (k % 2) * 68, p.tall ? under : 110 + Math.floor(k / 2) * 74,
    p.tall ? 94 : 66, p.tall ? 84 : 70, v, ch.pick(v), o => word(st, 0, 12, v, 34, o), layer)));
};

/** unitFact: numbers hang from balloons. */
const balloonScene: Scene = r => {
  const { st, p, q } = r, ch = picker(r);
  const layer = scene(st, p, BLUE_SKY, 410, 240);
  const n = q.options.length, k = p.tall ? 1.7 : 1.45;
  q.options.forEach((v, i) => {
    const x = p.tall ? (i % 2 ? 289 : 99) : 300 + (i - (n - 1) / 2) * 140;
    const y = p.tall ? 100 + Math.floor(i / 2) * 190 + (i % 2) * 24 : 105 + (i % 2) * 34;
    const o = st.g(x, y, layer);
    o.classList.add('sh-pick');
    st.el('ellipse', { class: 'mi-ring', rx: 45 * k, ry: 52 * k }, o);
    const b = st.paper(st.el('g', { class: 'mi-bob' }, o));
    b.innerHTML = `<g transform="scale(${k})"><path d="M0 40q-8 16 2 30" fill="none" ${L}/><ellipse rx="38" ry="44" fill="${[CORAL, BLUE, GOLD, GREEN][i % 4]}" ${L}/></g>`;
    word(st, 0, 14, v, 40, b);
    st.el('ellipse', { rx: 42 * k, ry: 48 * k, fill: 'transparent' }, o);
    ch.add(v, tap(o, v, ch.pick(v)));
  });
};

/** unitCompare and unitOrder: big word cards. */
const unitScene: Scene = r => {
  const { st, p, q } = r, ch = picker(r);
  const layer = scene(st, p, PALE_GREEN, 420, 240);
  const n = q.options.length;
  q.options.forEach((v, k) => ch.add(v, card(st,
    p.tall ? 194 : 300 + (k - (n - 1) / 2) * 196, p.tall ? 220 + (k - (n - 1) / 2) * 140 : 120,
    p.tall ? 300 : 186, p.tall ? 128 : 170, v, ch.pick(v), o => {
      paper(st, 0, 0, p.tall ? 270 : 160, p.tall ? 104 : 144, CREAM, o, 14);
      wrap(st, 0, 0, v, 180, 40, o);
    }, layer)));
};

export function grade2Scene(q: TimeQuestion): Scene {
  if (q.form === 'date') return dateScene;
  switch (q.kind) {
    case 'weekdayOf': return weekdayScene;
    case 'countDay': return countScene;
    case 'unitFact': return balloonScene;
    case 'unitCompare': case 'unitOrder': return unitScene;
    default: return sceneFor(q); // unitOrderTiles (order), monthBetween (the ring)
  }
}
