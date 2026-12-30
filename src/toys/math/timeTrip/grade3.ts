// Grade 3 Explore in mode main, and the timetable Explore and Challenge share.
// Every drawing is made again from what the child did, so turning the device keeps it.
import { paper, thing, word } from '../clock/scenes';
import { ART, L } from '../measureIt/art';
import type { Stage2D } from '../measureIt/stage';
import { scene } from '../patterns/grade1';
import type { Page, Topic } from './grade1';
import { actPic, card, pet } from './scenes';
import { ACTIVITIES, fmtLength, fmtTime } from './words';

const INK = '#3a2a24', WHITE = '#fffdf7', GREEN = '#62c24c';
const CREAM = '#fdeccd', BLUE_SKY = '#c9ecf7', PALE_GREEN = '#dff3d8';
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
export const short = (t: string) => t.replace(/minutes?/, 'min').replace(/hours?/, 'h');
const lit = (all: Element[], i: number) => all.forEach((e, k) => e.setAttribute('aria-pressed', String(k === i)));
const flash = (st: Stage2D, e: Element) => st.play(e, [{ scale: '1' }, { scale: '1.18' }, { scale: '1' }], { duration: 380 });

/** The room, with a picture of its own size (upright or wide) as large as fits beside or above Hoho. */
export function board(st: Stage2D, p: Page, wall: string, wide: [number, number], tall: [number, number]) {
  const layer = scene(st, p, wall, 400, 230);
  const [w, ht] = p.tall ? tall : wide;
  const left = p.tall ? 4 : 104, right = p.W - (p.tall ? 4 : 8), top = p.tall ? 34 : 30, bottom = p.H - (p.tall ? 62 : 6);
  const k = Math.min((right - left) / w, (bottom - top) / ht);
  layer.setAttribute('transform', `translate(${left + (right - left - w * k) / 2} ${top + (bottom - top - ht * k) * 0.35}) scale(${k})`);
  return layer;
}

/** A timetable of 5 rows; the times are buttons when `onTap` is given. cells[row * 4 + col]. */
export function timetable(st: Stage2D, layer: Element, p: Page, rows: string[][], rh: number, onTap?: (r: number, c: number) => void) {
  const [sw, cw] = p.tall ? [121, 89] : [130, 100];
  return rows.flatMap((row, r) => row.map((t, c) => {
    const x = c ? sw + (c - 0.5) * cw : sw / 2, y = (r + 0.5) * rh, head = !r || !c, w = (c ? cw : sw) - 6;
    const face = (o: Element) => {
      paper(st, 0, 0, w, rh - 8, head ? '#cdeafb' : WHITE, o, 8);
      word(st, 0, 8, t, 22, o);
    };
    if (!head && onTap) return thing(st, x, y, w + 4, rh - 4, `${rows[0][c]} at ${row[0]}`, () => onTap(r, c), face, layer);
    const o = st.g(x, y, layer);
    o.classList.add('sh-pick');
    st.el('rect', { class: 'mi-ring', x: -w / 2 - 3, y: -rh / 2 + 1, width: w + 6, height: rh - 2, rx: 12 }, o);
    face(o);
    return o;
  }));
}

/** A picture walks to the unit it needs. */
const fit: Topic<{ at: number }> = {
  name: 'Units', hello: 'Tap a picture. It moves to its unit.', start: () => ({ at: -1 }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, CREAM, 400, 230);
    const [bx, by, gap, bw] = p.tall ? [194, 46, 44, 370] : [140, 36, 50, 260];
    const caption = word(st, p.tall ? 194 : 440, p.tall ? 12 : 22, 'Which unit fits?', 22, layer);
    const bars = ['seconds', 'minutes', 'hours', 'days', 'weeks'].map((u, i) => {
      const o = st.g(bx, by + i * gap, layer);
      paper(st, 0, 0, bw, gap - 8, WHITE, o, 10);
      word(st, 30 - bw / 2 + 20, 7, u, 20, o);
      return o;
    });
    const list = ['clap your hands', 'brush your teeth', 'a long film', 'a beach holiday', 'the school holidays'];
    const show = st.el('g', {}, layer);
    const open = (i: number, animate: boolean) => {
      show.replaceChildren();
      lit(picks, i);
      const to = bx + bw / 2 - 40, y = by + i * gap;
      const t = st.g(animate ? bx - 30 : to, y, show);
      t.classList.add('mi-ghost');
      actPic(st, list[i], t, 0.55);
      if (animate) { void st.go(t, to, y, { ms: 900 }); flash(st, bars[i].firstElementChild!); }
      caption.textContent = `${cap(list[i])}: ${ACTIVITIES.find(a => a.say === list[i])!.unit}`;
    };
    const picks: Element[] = list.map((name, i) => {
      const x = p.tall ? (i < 3 ? 66 + i * 128 : 130 + (i - 3) * 128) : (i < 3 ? 330 + i * 108 : 384 + (i - 3) * 108);
      const y = p.tall ? (i < 3 ? 312 : 410) : (i < 3 ? 100 : 206);
      return card(st, x, y, p.tall ? 122 : 104, p.tall ? 92 : 100, name, () => {
        s.at = i;
        ctx.sfx.tick();
        open(i, true);
        say(`For ${name}, use ${ACTIVITIES.find(a => a.say === name)!.unit}.`);
      }, o => actPic(st, name, o, 1), layer);
    });
    if (s.at >= 0) open(s.at, false);
  },
};

/** Count on along a paper number line, one hop per 15 minutes. */
const hop: Topic<{ start: number; len: number }> = {
  name: 'Start, end', hello: 'Count on to the end.', start: () => ({ start: 14 * 60, len: 45 }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, PALE_GREEN, 400, 230);
    let ui: SVGElement | undefined;
    const paint = (animate: boolean, talk: boolean) => {
      ui?.remove();
      const box = ui = st.el('g', {}, layer);
      const n = s.len / 15, [x0, span, most, y] = p.tall ? [30, 328, 80, 170] : [40, 520, 90, 106];
      const w = Math.min(most, span / n), x = (i: number) => x0 + i * w;
      const caption = word(st, p.tall ? 194 : 300, p.tall ? 30 : 16, '...', p.tall ? 19 : 22, box);
      paper(st, p.tall ? 194 : 300, y, p.tall ? 376 : 580, 12, '#c98a4b', box, 6);
      for (let i = 0; i <= n; i++) {
        st.el('line', { x1: x(i), y1: y - 12, x2: x(i), y2: y + 12, stroke: INK, 'stroke-width': 2.5 }, box);
        if (n < 6 || i % 2 === 0) word(st, x(i), y + 34, fmtTime(s.start + i * 15), 17, box);
      }
      const turtle = pet(st, 'Turtle', x(animate ? 0 : n), y - 14, 0.26, box);
      const arc = (i: number) => st.el('path', { d: `M${x(i - 1)} ${y - 18}Q${(x(i - 1) + x(i)) / 2} ${y - 80} ${x(i)} ${y - 18}`, fill: 'none', stroke: '#047857', 'stroke-width': 4, 'stroke-dasharray': '2 9', 'stroke-linecap': 'round' }, box);
      const done = () => {
        caption.textContent = `${fmtTime(s.start)} + ${fmtLength(s.len)} = ${fmtTime(s.start + s.len)}`;
        if (talk) say(`Starts at ${fmtTime(s.start)}, lasts ${fmtLength(s.len)}, ends at ${fmtTime(s.start + s.len)}.`);
      };
      ([['Start', fmtTime(s.start), (d: number) => { s.start = Math.min(17 * 60, Math.max(7 * 60, s.start + d * 15)); }],
        ['How long', short(fmtLength(s.len)), (d: number) => { s.len = Math.min(120, Math.max(15, s.len + d * 15)); }]] as const).forEach(([name, value, change], k) => {
        const [cx, cy, bw] = p.tall ? [194, 288 + k * 108, 372] : [150 + k * 300, 214, 276];
        paper(st, cx, cy, bw, 94, WHITE, box);
        word(st, cx, cy - 14, name, 19, box);
        word(st, cx, cy + 22, value, 24, box);
        ([[-1, '−'], [1, '+']] as const).forEach(([d, sign]) => {
          thing(st, cx + d * (bw / 2 - 46), cy, 80, 80, `${name} ${sign}`, () => { change(d); ctx.sfx.tick(); paint(true, true); }, o => {
            st.el('circle', { r: 34, fill: '#047857', stroke: INK, 'stroke-width': 2 }, o);
            word(st, 0, 13, sign, 40, o, WHITE);
          }, box);
        });
      });
      if (!animate) { for (let i = 1; i <= n; i++) arc(i); return done(); }
      void (async () => {
        for (let i = 1; i <= n; i++) {
          await st.wait(350);
          if (ui !== box || !st.alive()) return;
          arc(i);
          void st.go(turtle, x(i), y - 14, { ms: 300 });
        }
        done();
      })();
    };
    paint(true, false);
  },
};

/** The bus drives down its column of the timetable. */
const bus: Topic<{ at: number }> = {
  name: 'Bus', hello: 'Tap a bus. Read its times down the column.', start: () => ({ at: -1 }),
  draw({ st, p, say, ctx }, s) {
    const layer = board(st, p, BLUE_SKY, [545, 290], [388, 440]);
    const rows = [['Stop', 'Bus 1', 'Bus 2', 'Bus 3'], ...['School', 'Park', 'Library', 'Station'].map((stop, i) => [stop, ...[0, 1, 2].map(b => fmtTime(480 + b * 30 + [0, 10, 15, 25][i]))])];
    const rh = p.tall ? 60 : 52, [sw, cw] = p.tall ? [121, 89] : [130, 100];
    const cells = timetable(st, layer, p, rows, rh);
    const caption = word(st, p.tall ? 194 : 215, p.tall ? 326 : 284, 'Tap a bus', 22, layer);
    const car = st.g(0, 0, layer);
    car.classList.add('mi-ghost');
    car.innerHTML = `<g transform="scale(0.8)">${ART['🚗']}</g>`;
    st.paper(car.firstElementChild as SVGElement);
    car.style.display = 'none';
    let run = 0;
    const open = (b: number, animate: boolean) => {
      const id = ++run, x = sw + (b + 0.5) * cw + 26;
      lit(buses, b);
      cells.forEach((c, k) => c.setAttribute('aria-pressed', String(k % 4 === b + 1)));
      car.style.display = '';
      const end = () => { caption.textContent = `${rows[1][b + 1]} ➜ ${rows[4][b + 1]}: 25 minutes`; };
      if (!animate) { st.place(car, x, 4.5 * rh); return end(); }
      caption.textContent = '...';
      st.place(car, x, 0.5 * rh);
      void (async () => {
        for (let i = 1; i <= 4; i++) {
          await st.go(car, x, (i + 0.5) * rh, { ms: 500, ease: 'ease-in-out' });
          if (id !== run || !st.alive()) return;
          flash(st, cells[i * 4 + b + 1].firstElementChild!.nextElementSibling!);
        }
        end();
        say(`Bus ${b + 1} leaves the school at ${rows[1][b + 1]} and gets to the station at ${rows[4][b + 1]}. The trip takes 25 minutes.`);
      })();
    };
    const buses: Element[] = [0, 1, 2].map(b => card(st, p.tall ? 68 + b * 126 : 492, p.tall ? 390 : 70 + b * 80, p.tall ? 120 : 100, p.tall ? 80 : 74, `Bus ${b + 1}`, () => {
      s.at = b;
      ctx.sfx.tick();
      open(b, true);
    }, o => word(st, 0, 8, `Bus ${b + 1}`, 22, o), layer));
    layer.append(car);
    if (s.at >= 0) open(s.at, false);
  },
};

/** A time is one pin, a length of time is a ribbon that stretches. */
const when: Topic<{ at: number }> = {
  name: 'When?', hello: 'Tap a card. A time is a pin. A length is a ribbon.', start: () => ({ at: -1 }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, CREAM, 400, 230);
    const [x0, step, y] = p.tall ? [30, 54.6, 150] : [60, 80, 96];
    const caption = word(st, p.tall ? 194 : 300, p.tall ? 40 : 20, 'When, or how long?', 24, layer);
    paper(st, p.tall ? 194 : 300, y, p.tall ? 376 : 540, 14, '#c98a4b', layer, 6);
    for (let i = 0; i <= 6; i++) {
      st.el('line', { x1: x0 + i * step, y1: y - 12, x2: x0 + i * step, y2: y + 12, stroke: INK, 'stroke-width': 2.5 }, layer);
      word(st, x0 + i * step, y + 36, `${i + 1}:00`, 17, layer);
    }
    const list = [['at 3:00', false, 2], ['at 5:00', false, 4], ['2 hours', true, 2], ['1 hour', true, 1]] as const;
    const show = st.el('g', { class: 'mi-ghost' }, layer);
    const open = (i: number, animate: boolean) => {
      show.replaceChildren();
      lit(picks, i);
      const [text, isLength, v] = list[i];
      if (isLength) {
        const bar = st.el('rect', { x: x0 + step, y: y - 46, width: v * step, height: 28, rx: 13, fill: GREEN, stroke: INK, 'stroke-width': 2.5 }, show);
        bar.style.transformOrigin = `${x0 + step}px 0`;
        if (animate) st.play(bar, [{ scale: '0 1' }, { scale: '1 1' }], { duration: 900 });
      } else {
        const pin = st.paper(st.el('g', {}, st.g(x0 + v * step, y - 22, show)));
        pin.innerHTML = `<path d="M0 8C-22 -16 -18 -40 0 -40S22 -16 0 8Z" fill="#e8413a" ${L}/><circle cy="-24" r="7" fill="#fffdf7"/>`;
        if (animate) st.play(pin, [{ translate: '0 -70px' }, { translate: '0 0' }], { duration: 450 });
      }
      caption.textContent = `${text}: ${isLength ? 'how long' : 'when'}`;
    };
    const picks: Element[] = list.map(([text, isLength], i) => {
      const x = p.tall ? 101 + (i % 2) * 186 : 90 + i * 140;
      const cy = p.tall ? 270 + Math.floor(i / 2) * 110 : 208;
      return card(st, x, cy, p.tall ? 180 : 136, p.tall ? 102 : 92, text, () => {
        s.at = i;
        ctx.sfx.tick();
        open(i, true);
        say(isLength ? `${text}. It tells how long. It has a start and an end.` : `${text}. It tells when. It is one time.`);
      }, o => word(st, 0, 9, text, 26, o), layer);
    });
    if (s.at >= 0) open(s.at, false);
  },
};

export const GRADE3_TOPICS = [fit, hop, bus, when] as unknown as Topic<object>[];
