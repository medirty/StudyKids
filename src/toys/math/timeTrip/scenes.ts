// Time Trip grades 1-3 as pop-up book scenes (approved mockup phase2-timetrip-popup.html).
import type { ChallengeView, ToyContext } from '../../../core/types';
import type { TimeQuestion } from '../../../packs/math/timeTrip';
import { button, h } from '../../../ui/dom';
import { L, friend, ART } from '../measureIt/art';
import { tap } from '../measureIt/rest';
import { createStage, type Stage2D } from '../measureIt/stage';
import { clock, note, page, paper, popUp, shake, thing, word } from '../clock/scenes';
import { BLUE_SKY, PALE_GREEN, sad, type Hoho } from '../mirrorMove/page';
import { ACTIVITIES, DAYS, DAY_EVENTS, MONTHS, UNITS, fmtLength, fmtTime, sortKey } from './words';

const INK = '#3a2a24', CREAM = '#fdeccd', WHITE = '#fffdf7';
const GOLD = '#ffcf3f', GREEN = '#62c24c', CORAL = '#ff8a6b', BLUE = '#4fb3ea', PEACH = '#ffe0c2', PICKED = '#bbf7d0';
const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
/** Shows a line under the picture and reads it. */
type Say = (text: string) => void;

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const ord = (n: number) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'}`;
const short = (t: string) => t.replace(/minutes?/, 'min').replace(/hours?/, 'h');
/** "9:30" to minutes on a 12-hour clock face. */
const minutesOf = (t: string) => { const [hh, mm] = t.split(':').map(Number); return (hh % 12) * 60 + mm; };

// ---------- little paper pictures ----------
const DAY: Record<string, string> = {
  'wake up': `<path d="M-24 14 A24 24 0 0 1 24 14Z" fill="#ffcf3f" ${L}/><path d="M0 -18V-28M-22 -8L-30 -16M22 -8L30 -16" fill="none" ${L}/><path d="M-30 14H30" fill="none" ${L}/>`,
  'eat breakfast': `<path d="M-24 -2H22Q18 22 -1 22T-24 -2Z" fill="#ff8a6b" ${L}/><path d="M-10 -10q-6 -8 0 -16M4 -10q-6 -8 0 -16" fill="none" ${L}/><path d="M14 -4L28 -24" fill="none" stroke="#8a5a34" stroke-width="5" stroke-linecap="round"/>`,
  'go to school': `<path d="M-24 18V-6L0 -24L24 -6V18Z" fill="#e8413a" ${L}/><rect x="-7" y="2" width="14" height="16" fill="#ffd766" ${L}/><circle cy="-8" r="5" fill="#fffdf7" ${L}/>`,
  'eat lunch': `<path d="M-26 -2H26Q22 24 0 24T-26 -2Z" fill="#4fb3ea" ${L}/><path d="M-20 -2Q-14 -22 0 -16Q14 -24 20 -2Z" fill="#f4c979" ${L}/>`,
  'play outside': `<circle r="23" fill="#e8413a" ${L}/><path d="M-22 -6Q0 8 22 -6M-8 -21Q4 0 -4 22" fill="none" stroke="#fffdf7" stroke-width="4"/>`,
  'eat dinner': `<ellipse cy="4" rx="28" ry="19" fill="#fffdf7" ${L}/><ellipse cy="2" rx="18" ry="11" fill="#f4c979" ${L}/><path d="M-6 2q6 -8 12 0q-6 8 -12 0" fill="#e8413a" ${L}/>`,
  'go to bed': `<path d="M10 -24A26 26 0 1 0 24 12A20 20 0 0 1 10 -24Z" fill="#ffd766" ${L}/><path d="M18 -18l3 7 7 2 -7 3 -3 7 -2 -7 -7 -3 7 -2Z" fill="#fffdf7" ${L}/>`,
};
const PIC: Record<string, string> = {
  'clap your hands': `<path d="M-20 16L-6 -16Q0 -24 4 -14L2 16Z M20 16L6 -16Q0 -24 -4 -14L-2 16Z" fill="#f4c979" ${L}/><path d="M-22 -18l-6 -8M22 -18l6 -8M0 -26v-8" fill="none" ${L}/>`,
  'brush your teeth': `<path d="M-18 -18Q0 -30 18 -18Q22 6 10 22Q4 26 2 8Q0 2 -2 8Q-4 26 -10 22Q-22 6 -18 -18Z" fill="#fffdf7" ${L}/><path d="M-8 -10q8 7 16 0" fill="none" ${L}/>`,
  'a long film': `<rect x="-26" y="-18" width="52" height="34" rx="6" fill="#9b85e0" ${L}/><path d="M-7 -11L11 -1L-7 9Z" fill="#fffdf7" ${L}/><path d="M-12 22H12" fill="none" ${L}/>`,
  'a beach holiday': `<path d="M0 20V-14" fill="none" stroke="#8a5a34" stroke-width="6"/><path d="M0 -14Q-24 -26 -28 -6M0 -14Q24 -26 28 -6M0 -14Q-4 -34 14 -30" fill="none" stroke="#62c24c" stroke-width="7" stroke-linecap="round"/><path d="M-28 22Q0 10 28 22Z" fill="#ffcf3f" ${L}/>`,
};
const EMOJI: Record<string, string> = {
  'blink your eyes': '👁️', 'sneeze': '🤧', 'say your name': '🗣️', 'eat a snack': '🍪', 'tidy your room': '🧹', 'read a short story': '📖',
  'a school day': '🏫', 'sleeping at night': '😴', 'a flight to another country': '✈️', 'a weekend': '🏕️', 'a trip to the mountains': '⛰️',
  'the school holidays': '🎒', 'a long visit to grandma': '👵',
};

function cutOut(st: Stage2D, markup: string, parent: Element, size = 1) {
  const c = st.paper(st.el('g', {}, parent));
  c.innerHTML = `<g transform="scale(${size})">${markup}</g>`;
  return c;
}
const dayPic = (st: Stage2D, say: string, parent: Element, size = 1) => cutOut(st, DAY[say] ?? '', parent, size);
/** Our own drawing of an activity when there is one, a big emoji otherwise. */
function actPic(st: Stage2D, say: string, parent: Element, size = 1) {
  return PIC[say] ? cutOut(st, PIC[say], parent, size) : word(st, 0, 14 * size, EMOJI[say] ?? '⏳', 42 * size, parent);
}
/** A paper friend, feet on x,y. */
function pet(st: Stage2D, name: string, x: number, y: number, k: number, parent: Element = st.svg) {
  const o = st.g(x, y, parent);
  o.classList.add('mi-ghost');
  st.el('g', { class: 'mi-bob' }, o).innerHTML = friend(name, 'calm', k);
  return o;
}
/** Text on as few lines as fit, centred on x,y. */
function wrap(st: Stage2D, x: number, y: number, text: string, width: number, size: number, parent: Element) {
  const lines: string[] = [];
  for (const w of text.split(' ')) {
    const last = lines[lines.length - 1];
    if (last !== undefined && (last.length + w.length + 1) * size * 0.55 <= width) lines[lines.length - 1] = `${last} ${w}`;
    else lines.push(w);
  }
  lines.forEach((l, i) => word(st, x, y + size / 3 + (i - (lines.length - 1) / 2) * size * 1.05, l, size, parent));
}
/** A paper card that is a button. */
function card(st: Stage2D, x: number, y: number, w: number, ht: number, label: string, fn: () => void, draw: (o: Element) => void, parent: Element = st.svg, fill = WHITE) {
  return thing(st, x, y, w, ht, label, fn, o => { paper(st, 0, 0, w - 8, ht - 8, fill, o, 14); draw(o); }, parent);
}
const lit = (all: Element[], i: number) => all.forEach((e, k) => e.setAttribute('aria-pressed', String(k === i)));
const flash = (st: Stage2D, e: Element | null) => { if (e) st.play(e, [{ scale: '1' }, { scale: '1.18' }, { scale: '1' }], { duration: 380 }); };
/** A round button with a ring under it. */
function round(st: Stage2D, x: number, y: number, r: number, label: string, fn: () => void, draw: (paperG: Element) => void, parent: Element = st.svg) {
  const o = st.g(x, y, parent);
  o.classList.add('sh-pick');
  st.el('circle', { class: 'mi-ring', r: r + 6 }, o);
  draw(st.paper(st.el('g', {}, o)));
  st.el('circle', { r: r + 3, fill: 'transparent' }, o);
  return tap(o, label, fn);
}

/** The week is a caterpillar: four segments, then three. */
const SEG = [[60, 170], [140, 170], [220, 170], [300, 170], [100, 268], [180, 268], [260, 268]];
function caterpillar(st: Stage2D, onTap: (i: number) => void) {
  return SEG.map(([x, y], i) => round(st, x, y, 35, DAYS[i], () => onTap(i), b => {
    if (i === 0) b.innerHTML = `<path d="M-14 -30q-8 -16 -18 -12M10 -32q4 -18 16 -16" fill="none" ${L}/>`;
    st.el('circle', { r: 35, fill: i % 2 ? '#9fd57a' : GREEN, stroke: INK, 'stroke-width': 2.5 }, b);
    word(st, 0, 7, DAYS[i].slice(0, 3), 20, b);
  }));
}
/** The months go round in a ring, coloured by season. */
const ringAt = (i: number): [number, number] => [200 + 130 * Math.sin(i * Math.PI / 6), 238 - 130 * Math.cos(i * Math.PI / 6)];
const SEASON = ['#cdeafb', '#cdeafb', '#d9f5d0', '#d9f5d0', '#d9f5d0', '#ffe9a6', '#ffe9a6', '#ffe9a6', '#f9c9a0', '#f9c9a0', '#f9c9a0', '#cdeafb'];
function ring(st: Stage2D, onTap: (i: number) => void) {
  return MONTHS.map((m, i) => round(st, ...ringAt(i), 28, m.name, () => onTap(i), b => {
    st.el('circle', { r: 28, fill: SEASON[i], stroke: INK, 'stroke-width': 2.5 }, b);
    word(st, 0, 6, m.name.slice(0, 3), 18, b);
  }));
}
/** A calendar page; a month can need six rows. */
const cellAt = (start: number, d: number): [number, number] => { const k = start + d - 1; return [44 + (k % 7) * 52, 168 + Math.floor(k / 7) * 36]; };
function calendar(st: Stage2D, month: string, start: number, days: number, onTap?: (d: number) => void, parent: Element = st.svg) {
  paper(st, 200, 231, 384, 270, WHITE, parent, 16);
  word(st, 200, 118, month, 20, parent);
  DAYS.forEach((d, i) => word(st, 44 + i * 52, 142, d.slice(0, 3), 14, parent, i > 4 ? '#b4322c' : INK));
  return Array.from({ length: days }, (_, i) => {
    const d = i + 1, o = st.g(...cellAt(start, d), parent);
    o.classList.add('sh-pick');
    st.el('rect', { class: 'mi-ring', x: -25, y: -18, width: 50, height: 35, rx: 10 }, o);
    word(st, 0, 6, d, 18, o);
    st.el('rect', { x: -26, y: -18, width: 52, height: 36, fill: 'transparent' }, o);
    return onTap ? tap(o, ord(d), () => onTap(d)) : o;
  });
}
/** A timetable; times are buttons when `onTap` is given. cells[row * 4 + col]. */
function timetable(st: Stage2D, rows: string[][], onTap?: (r: number, c: number) => void) {
  return rows.flatMap((row, r) => row.map((t, c) => {
    const x = c ? 186 + (c - 1) * 80 : 80, y = 120 + r * 44, head = !r || !c;
    if (head || !onTap) {
      const o = st.g(x, y);
      o.classList.add('sh-pick');
      st.el('rect', { class: 'mi-ring', x: c ? -42 : -68, y: -24, width: c ? 84 : 136, height: 48, rx: 12 }, o);
      const face = paper(st, 0, 0, c ? 76 : 128, 40, head ? '#cdeafb' : WHITE, o, 8);
      face.setAttribute('data-face', '');
      word(st, 0, 6, t, 17, o);
      return o;
    }
    return card(st, x, y, 82, 46, `${rows[0][c]} at ${row[0]}`, () => onTap(r, c), o => word(st, 0, 6, t, 18, o));
  }));
}

// ---------- Explore ----------
type Topic = [string, (st: Stage2D, ctx: ToyContext, say: Say) => void];

/** Grade 1: a part of my day, with what comes before and after. */
function dayTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  const { sky } = page(st, PEACH);
  const label = note(st, 'Tap my day');
  st.el('path', { d: 'M50 190Q200 40 350 190', fill: 'none', stroke: WHITE, 'stroke-width': 6, 'stroke-dasharray': '4 14', 'stroke-linecap': 'round' });
  const arc = DAY_EVENTS.map((_, i): [number, number] => {
    const t = i / (DAY_EVENTS.length - 1);
    return [50 + 300 * t, 190 - 300 * t * (1 - t)];
  });
  const sun = st.g(...arc[0]), body = st.paper(st.el('g', {}, sun)), show = st.el('g');
  const SKY = [PEACH, '#fdeccd', '#cdeafb', '#cdeafb', '#e3f1da', '#f9d2b8', '#b9b4e8'];
  const light = (i: number) => {
    sky.setAttribute('fill', SKY[i]);
    body.innerHTML = i === DAY_EVENTS.length - 1 ? DAY['go to bed'] : `<circle r="20" fill="#ffcf3f" ${L}/>`;
  };
  light(0);
  const picks: Element[] = DAY_EVENTS.map(({ say: name }, i) => {
    const top = i < 4, x = top ? 58 + i * 95 : 140 + (i - 4) * 95, y = top ? 296 : 360;
    return card(st, x, y, 78, 62, name, () => {
      ctx.sfx.tick();
      lit(picks, i);
      light(i);
      void st.go(sun, ...arc[i], { ms: 700 });
      show.replaceChildren();
      ([[i - 1, 100], [i, 200], [i + 1, 300]] as const).forEach(([j, cx]) => {
        if (j < 0 || j >= DAY_EVENTS.length) return;
        const o = st.g(cx, 218, show), now = j === i;
        const face = paper(st, 0, 0, now ? 82 : 66, now ? 70 : 58, now ? PICKED : WHITE, o);
        dayPic(st, DAY_EVENTS[j].say, o, now ? 1 : 0.75);
        popUp(st, face);
      });
      label.textContent = cap(name);
      say([i < DAY_EVENTS.length - 1 && `We ${name} before we ${DAY_EVENTS[i + 1].say}.`, i > 0 && `We ${name} after we ${DAY_EVENTS[i - 1].say}.`].filter(Boolean).join(' '));
    }, o => dayPic(st, name, o, 0.75));
  });
  say('Tap a picture of my day.');
}

/** Grade 1: today, yesterday and tomorrow on the caterpillar. */
function weekTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, PALE_GREEN);
  note(st, 'Tap a day: today');
  let tags: SVGElement | undefined;
  const segs: Element[] = caterpillar(st, i => {
    ctx.sfx.tick();
    lit(segs, i);
    tags?.remove();
    tags = st.el('g');
    const before = (i + 6) % 7, after = (i + 1) % 7;
    ([[before, 'yesterday', GOLD], [i, 'today', PICKED], [after, 'tomorrow', '#cdeafb']] as const).forEach(([j, text, fill], k) => {
      const o = st.g(SEG[j][0], SEG[j][1] - 50, tags);
      o.classList.add('mi-ghost');
      const face = paper(st, 0, 0, 78, 24, fill, o, 10);
      word(st, 0, 5, text, 14, o);
      popUp(st, face);
      if (k) st.play(segs[j], [{ translate: '0 0' }, { translate: '0 -12px' }, { translate: '0 0' }], { duration: 360, delay: k * 180 });
    });
    say(`Today is ${DAYS[i]}. Yesterday was ${DAYS[before]}. Tomorrow is ${DAYS[after]}.`);
  });
  say('Tap a day. That day is today.');
}

/** Grade 1: walk round the months. */
function monthTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, CREAM);
  const label = note(st, 'Tap a month');
  const dog = pet(st, 'Dog', 200, 268, 0.34);
  const months: Element[] = ring(st, i => {
    ctx.sfx.tick();
    const before = (i + 11) % 12, after = (i + 1) % 12, [x, y] = ringAt(i);
    lit(months, i);
    void st.go(dog, 200 + (x - 200) * 0.45, 268 + (y - 238) * 0.45, { ms: 600 });
    [before, i, after].forEach((j, k) => void st.wait(k * 300).then(() => flash(st, months[j])));
    label.textContent = [before, i, after].map(j => MONTHS[j].name.slice(0, 3)).join(' ➜ ');
    say(`${MONTHS[i].name} comes after ${MONTHS[before].name} and before ${MONTHS[after].name}.`);
  });
  say('The months go round. Tap one.');
}

/** Grade 1: the picture in the window really moves at that speed. */
function longTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, BLUE_SKY);
  const label = note(st, 'How long does it take?');
  let show: SVGElement | undefined;
  const list = [['clap your hands', 'seconds'], ['brush your teeth', 'minutes'], ['a long film', 'hours'], ['a beach holiday', 'days'], ['the school holidays', 'weeks']];
  const move = (rank: number, o: Element) => {
    if (rank === 0) st.loop(actPic(st, 'clap your hands', o, 2), [{ scale: '1' }, { scale: '1.2' }], 220);
    else if (rank < 3) {
      const c = clock(st, 0, 0, 58, o);
      c.set(3 * 60);
      const step = () => { if (st.alive() && c.o.isConnected) void c.to(c.get() + (rank === 1 ? 5 : 60), 900).then(() => st.wait(200)).then(step); };
      if (!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) step();
    } else {
      const n = rank === 3 ? 3 : 6;
      for (let k = 0; k < n; k++) {
        const s = st.g((k - (n - 1) / 2) * (rank === 3 ? 60 : 40), 0, o), q = st.paper(st.el('g', {}, s));
        if (rank === 3) st.el('circle', { r: 22, fill: GOLD, stroke: INK, 'stroke-width': 2 }, q);
        else {
          st.el('rect', { x: -16, y: -18 - k * 3, width: 32, height: 36 + k * 6, rx: 5, fill: WHITE, stroke: INK, 'stroke-width': 2 }, q);
          word(st, 0, 6, k + 1, 17, q);
        }
        st.play(q, [{ scale: '0' }, { scale: '1' }], { duration: 300, delay: k * 450, fill: 'backwards' });
      }
    }
  };
  const picks: Element[] = list.map(([name, unit], i) => card(st, 52 + i * 74, 318, 72, 74, name, () => {
    ctx.sfx.tick();
    lit(picks, i);
    show?.remove();
    show = st.el('g');
    paper(st, 200, 180, 280, 150, WHITE, show, 20);
    move(i, st.g(200, 180, show));
    label.textContent = `${cap(name)}: ${unit}`;
    say(`${cap(name)} takes ${unit}.`);
  }, o => actPic(st, name, o, 0.9)));
  say('Tap a picture. Watch how long it takes.');
}

/** Grade 2: each step of the time stairs is filled with smaller ones. */
function stairsTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, PALE_GREEN);
  const label = note(st, 'Tap a step');
  const FILL = [GOLD, CORAL, '#9b85e0', BLUE, GREEN, '#f9b561', '#e8b86a'];
  const FACT: [string, number][] = [['a second: one quick clap', 1], ['1 minute = 60 seconds', 60], ['1 hour = 60 minutes', 60], ['1 day = 24 hours', 24],
    ['1 week = 7 days', 7], ['1 month = 28 to 31 days', 30], ['1 year = 12 months', 12]];
  let show: SVGElement | undefined;
  const steps: Element[] = UNITS.map((u, i) => {
    const ht = 46 + i * 22, o = st.g(32 + i * 56, 372);
    o.classList.add('sh-pick');
    st.el('rect', { class: 'mi-ring', x: -29, y: -ht - 5, width: 58, height: ht + 8, rx: 12 }, o);
    st.el('rect', { x: -25, y: -ht, width: 50, height: ht, rx: 8, fill: FILL[i], stroke: INK, 'stroke-width': 2.5 }, st.paper(st.el('g', {}, o)));
    word(st, 0, -12, u, u.length > 5 ? 14 : 15, o);
    return tap(o, u, () => {
      ctx.sfx.tick();
      lit(steps, i);
      show?.remove();
      show = st.el('g');
      const [text, n] = FACT[i], per = n > 40 ? 12 : n > 20 ? 10 : n > 7 ? 6 : 7, r = n > 40 ? 6 : n > 20 ? 7.5 : 11;
      for (let k = 0; k < n; k++) {
        const dot = st.el('circle', { cx: 150 + ((k % per) - (per - 1) / 2) * (r * 2 + 4), cy: 112 + Math.floor(k / per) * (r * 2 + 4), r, fill: k % 2 ? BLUE : GOLD, stroke: INK, 'stroke-width': 1.5, class: 'mi-ghost' }, show);
        st.play(dot, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: k * (1500 / n), fill: 'backwards' });
      }
      label.textContent = text;
      say(`${text.replace('=', 'is')}.`);
    });
  });
  say('Climb the time stairs. Each step is longer.');
}

/** Grade 2: tap a date and the turtle walks one week. */
function calendarTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, BLUE_SKY);
  const label = note(st, 'Tap a date');
  let m = 3, ui: SVGElement | undefined;
  const draw = () => {
    ui?.remove();
    ui = st.el('g');
    const start = (m * 3 + 2) % 7, { name, days } = MONTHS[m];
    let turtle: SVGElement | undefined;
    const cells: Element[] = calendar(st, name, start, days, d => {
      ctx.sfx.tick();
      const day = DAYS[(start + d - 1) % 7], later = d + 7 <= days, [x, y] = cellAt(start, d);
      lit(cells, d - 1);
      turtle?.remove();
      const t = turtle = pet(st, 'Turtle', x + 16, y + 16, 0.14, ui);
      if (later) {
        const [a, b] = cellAt(start, d + 7);
        void st.go(t, a + 16, b + 16, { ms: 700, delay: 500 }).then(() => flash(st, cells[d + 6]));
      }
      label.textContent = later ? `${ord(d)} ${day} ➜ +7 ➜ ${ord(d + 7)}` : `${ord(d)} is a ${day}`;
      say(`The ${ord(d)} is a ${day}.` + (later ? ` One week later is the ${ord(d + 7)}.` : ''));
    }, ui);
    ([['◀', 40, -1, 'month before'], ['▶', 360, 1, 'month after']] as const).forEach(([sign, x, by, text]) =>
      card(st, x, 108, 56, 38, text, () => { m = (m + by + 12) % 12; ctx.sfx.tick(); label.textContent = 'Tap a date'; draw(); }, o => word(st, 0, 7, sign, 20, o), ui));
  };
  draw();
  say('Tap a date. The turtle walks one week.');
}

/** Grade 2: the two neighbours close in like a sandwich. */
function betweenTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, CREAM);
  const label = note(st, 'Tap a month');
  let ui: SVGElement | undefined;
  const months: Element[] = ring(st, i => {
    ctx.sfx.tick();
    lit(months, i);
    ui?.remove();
    ui = st.el('g', { class: 'mi-ghost' });
    const before = (i + 11) % 12, after = (i + 1) % 12;
    ([[before, 140, GOLD, -70], [i, 200, PICKED, 0], [after, 260, '#cdeafb', 70]] as const).forEach(([j, x, fill, from]) => {
      const o = st.g(x + from, 238, ui);
      paper(st, 0, 0, 56, 52, fill, o);
      word(st, 0, 7, MONTHS[j].name.slice(0, 3), 20, o);
      void st.go(o, x, 238, { ms: 600 });
    });
    label.textContent = `between ${MONTHS[before].name.slice(0, 3)} and ${MONTHS[after].name.slice(0, 3)}`;
    say(`${MONTHS[i].name} is between ${MONTHS[before].name} and ${MONTHS[after].name}.`);
  });
  say('Tap a month. Who is on each side?');
}

/** Grade 3: a picture walks to the unit it needs. */
function fitTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, CREAM);
  const label = note(st, 'Which unit fits?');
  const bars = ['seconds', 'minutes', 'hours', 'days', 'weeks'].map((u, i) => {
    const o = st.g(200, 110 + i * 40);
    paper(st, 0, 0, 260, 32, WHITE, o, 10);
    word(st, -82, 6, u, 17, o);
    return o;
  });
  let walker: SVGElement | undefined;
  const list = ['clap your hands', 'brush your teeth', 'a long film', 'a beach holiday', 'the school holidays'];
  const picks: Element[] = list.map((name, rank) => card(st, 52 + rank * 74, 336, 72, 70, name, () => {
    ctx.sfx.tick();
    lit(picks, rank);
    walker?.remove();
    const t = st.g(120, 110 + rank * 40);
    walker = t;
    t.classList.add('mi-ghost');
    actPic(st, name, t, 0.5);
    void st.go(t, 300, 110 + rank * 40, { ms: 900 });
    flash(st, bars[rank].firstElementChild);
    const unit = ACTIVITIES.find(a => a.say === name)!.unit;
    label.textContent = `${cap(name)}: ${unit}`;
    say(`For ${name}, use ${unit}.`);
  }, o => actPic(st, name, o, 0.85)));
  say('Tap a picture. It moves to its unit.');
}

/** Grade 3: count on along a paper number line, one hop per 15 minutes. */
function hopTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, PALE_GREEN);
  const label = note(st, 'Count on to the end');
  let start = 14 * 60, len = 45, run = 0, ui: SVGElement | undefined;
  const draw = () => {
    ui?.remove();
    const box = ui = st.el('g');
    const id = ++run, n = len / 15, w = Math.min(60, 320 / n), x = (i: number) => 40 + i * w;
    paper(st, 200, 250, 372, 12, '#c98a4b', box, 6);
    for (let i = 0; i <= n; i++) {
      st.el('line', { x1: x(i), y1: 238, x2: x(i), y2: 262, stroke: INK, 'stroke-width': 2.5 }, box);
      if (n < 6 || i % 2 === 0) word(st, x(i), 282, fmtTime(start + i * 15), 15, box);
    }
    const turtle = pet(st, 'Turtle', x(0), 236, 0.24, box);
    ([['Start', 120, fmtTime(start), (d: number) => { start = Math.min(17 * 60, Math.max(7 * 60, start + d * 15)); }],
      ['How long', 292, short(fmtLength(len)), (d: number) => { len = Math.min(120, Math.max(15, len + d * 15)); }]] as const).forEach(([name, cx, value, change]) => {
      paper(st, cx, 338, 152, 62, WHITE, box);
      word(st, cx, 322, name, 15, box);
      word(st, cx, 349, value, name === 'Start' ? 19 : 14, box);
      ([[-1, -56, '−'], [1, 56, '+']] as const).forEach(([d, dx, sign]) => {
        thing(st, cx + dx, 342, 44, 48, `${name} ${sign}`, () => { change(d); ctx.sfx.tick(); label.textContent = '...'; draw(); }, o => {
          st.el('circle', { r: 19, fill: '#047857', stroke: INK, 'stroke-width': 2 }, o);
          word(st, 0, 8, sign, 24, o, WHITE);
        }, box);
      });
    });
    void (async () => {
      for (let i = 1; i <= n; i++) {
        await st.wait(350);
        if (id !== run || !st.alive()) return;
        st.el('path', { d: `M${x(i - 1)} 232Q${(x(i - 1) + x(i)) / 2} 170 ${x(i)} 232`, fill: 'none', stroke: '#047857', 'stroke-width': 4, 'stroke-dasharray': '2 9', 'stroke-linecap': 'round' }, box);
        void st.go(turtle, x(i), 236, { ms: 300 });
      }
      label.textContent = `${fmtTime(start)} + ${fmtLength(len)} = ${fmtTime(start + len)}`;
      say(`Starts at ${fmtTime(start)}, lasts ${fmtLength(len)}, ends at ${fmtTime(start + len)}.`);
    })();
  };
  draw();
}

/** Grade 3: the bus drives down its column of the timetable. */
function busTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, BLUE_SKY);
  const label = note(st, 'Tap a bus');
  const stops = ['School', 'Park', 'Library', 'Station'];
  const rows = [['Stop', 'Bus 1', 'Bus 2', 'Bus 3'], ...stops.map((s, i) => [s, ...[0, 1, 2].map(b => fmtTime(480 + b * 30 + [0, 10, 15, 25][i]))])];
  const cells = timetable(st, rows);
  const car = st.g(70, 366);
  car.classList.add('mi-ghost');
  cutOut(st, ART['🚗'], car);
  let run = 0;
  const buses: Element[] = [0, 1, 2].map(b => card(st, 176 + b * 84, 374, 82, 46, `Bus ${b + 1}`, () => {
    const id = ++run;
    ctx.sfx.tick();
    lit(buses, b);
    cells.forEach((c, k) => c.setAttribute('aria-pressed', String(k % 4 === b + 1)));
    st.place(car, 30, 330);
    void (async () => {
      for (let i = 0; i < 4; i++) {
        await st.go(car, 186 + b * 80, 120 + (i + 1) * 44 + 22, { ms: 500, ease: 'ease-in-out' });
        if (id !== run || !st.alive()) return;
        flash(st, cells[(i + 1) * 4 + b + 1].querySelector('[data-face]'));
      }
      label.textContent = `${rows[1][b + 1]} ➜ ${rows[4][b + 1]}: 25 minutes`;
      say(`Bus ${b + 1} leaves the school at ${rows[1][b + 1]} and gets to the station at ${rows[4][b + 1]}. The trip takes 25 minutes.`);
    })();
  }, o => word(st, 0, 6, `Bus ${b + 1}`, 17, o)));
  st.svg.append(car);
  say('Tap a bus. Read its times down the column.');
}

/** Grade 3: a time is one pin, a length of time is a ribbon that stretches. */
function whenTopic(st: Stage2D, ctx: ToyContext, say: Say) {
  page(st, CREAM);
  const label = note(st, 'When, or how long?');
  paper(st, 200, 200, 372, 14, '#c98a4b', st.svg, 6);
  for (let i = 0; i <= 6; i++) {
    st.el('line', { x1: 40 + i * 53, y1: 188, x2: 40 + i * 53, y2: 212, stroke: INK, 'stroke-width': 2.5 });
    word(st, 40 + i * 53, 234, `${i + 1}:00`, 15);
  }
  let ui: SVGElement | undefined;
  const picks: Element[] = ([['at 3:00', false, 2], ['at 5:00', false, 4], ['2 hours', true, 2], ['1 hour', true, 1]] as const).map(([text, isLength, v], i) =>
    card(st, 130 + (i % 2) * 170, 292 + Math.floor(i / 2) * 68, 160, 62, text, () => {
      ctx.sfx.tick();
      lit(picks, i);
      ui?.remove();
      ui = st.el('g', { class: 'mi-ghost' });
      if (isLength) {
        const bar = st.el('rect', { x: 93, y: 154, width: v * 53, height: 26, rx: 13, fill: GREEN, stroke: INK, 'stroke-width': 2.5 }, ui);
        bar.style.transformOrigin = '93px 0';
        st.play(bar, [{ scale: '0 1' }, { scale: '1 1' }], { duration: 900 });
        label.textContent = `${text}: how long`;
        say(`${text}. It tells how long. It has a start and an end.`);
      } else {
        const pin = st.paper(st.el('g', {}, st.g(40 + v * 53, 178, ui)));
        pin.innerHTML = `<path d="M0 8C-22 -16 -18 -40 0 -40S22 -16 0 8Z" fill="#e8413a" ${L}/><circle cy="-24" r="7" fill="#fffdf7"/>`;
        st.play(pin, [{ translate: '0 -70px' }, { translate: '0 0' }], { duration: 450 });
        label.textContent = `${text}: when`;
        say(`${text}. It tells when. It is one time.`);
      }
    }, o => word(st, 0, 7, text, 21, o)));
  say('Tap a card. A time is a pin. A length is a ribbon.');
}

const TOPICS: Record<number, Topic[]> = {
  1: [['My day', dayTopic], ['Week', weekTopic], ['Months', monthTopic], ['How long', longTopic]],
  2: [['Units', stairsTopic], ['Calendar', calendarTopic], ['Between', betweenTopic]],
  3: [['Units', fitTopic], ['Start, end', hopTopic], ['Bus', busTopic], ['When?', whenTopic]],
};

export function sceneExplore(ctx: ToyContext, speak: (text: string) => void): { el: HTMLElement; destroy(): void } {
  const topics = TOPICS[ctx.stage] ?? TOPICS[1];
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div');
  let st: Stage2D | undefined;
  const tabs = topics.map(([name], i) => button(name, () => show(i), PLAIN, 'scene-topic'));
  function show(topic: number) {
    st?.destroy();
    const made = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say: Say = text => { if (!made.alive()) return; out.textContent = text; if (ready) speak(text); };
    holder.replaceChildren(made.root);
    topics[topic][1](made, ctx, say);
    ready = true;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
  }
  show(0);
  const el = h('div', { class: 'flex flex-col gap-2 w-full min-w-0' }, h('div', { class: 'grid grid-flow-col auto-cols-fr gap-2' }, ...tabs), holder, out);
  return { el, destroy: () => st?.destroy() };
}

// ---------- Challenge ----------
// The question sits above the picture. The scene never gives the answer away: a wrong try only shakes it.
interface Game {
  sky: string;
  /** null while the answer is not complete. */
  answer(): string | null;
  reset(): void;
  /** Puts the right answer on the page ("Show me"). */
  show(): void;
}
type Build = (st: Stage2D, ctx: ToyContext, q: TimeQuestion) => Omit<Game, 'sky'>;

/** One thing on the page is chosen. */
function chooser(ctx: ToyContext, q: TimeQuestion) {
  const all = new Map<string, Element>();
  let chosen: string | null = null;
  const set = (v: string | null) => { chosen = v; all.forEach((e, k) => e.setAttribute('aria-pressed', String(k === v))); };
  return {
    pick: (v: string) => () => { set(v); ctx.sfx.tick(); },
    add(v: string, e: Element) { e.setAttribute('aria-pressed', 'false'); all.set(v, e); },
    game: { answer: () => chosen, reset: () => set(null), show: () => set(q.target) },
  };
}

/** Tap pictures to fill the boxes in order; tap a box to take its picture back. */
const orderGame: Build = (st, ctx, q) => {
  const tiles = q.tiles!, n = tiles.length, step = Math.min(120, 368 / n), X = (k: number) => 200 + (k - (n - 1) / 2) * step;
  let placed: number[] = [];
  let ui: SVGElement | undefined;
  const face = (o: Element, tile: string) => {
    const day = DAY_EVENTS.find(e => tile === `${e.emoji} ${cap(e.say)}`);
    if (day) { dayPic(st, day.say, st.g(0, -14, o), 0.85); wrap(st, 0, 24, cap(day.say), step - 14, 12, o); }
    else if (MONTHS.some(m => m.name === tile)) word(st, 0, 8, tile.slice(0, 3), 24, o);
    else word(st, 0, 6, tile, 17, o);
  };
  const paint = () => {
    ui?.remove();
    ui = st.el('g');
    for (let k = 0; k < n; k++) {
      paper(st, X(k), 170, step - 10, 92, '#f2e2c4', ui, 14);
      word(st, X(k), 236, ['1st', '2nd', '3rd', '4th'][k], 16, ui);
      const j = placed[k];
      if (j !== undefined) card(st, X(k), 170, step - 6, 92, `Take back ${tiles[j]}`, () => { placed.splice(k, 1); ctx.sfx.tick(); paint(); }, o => face(o, tiles[j]), ui);
    }
    tiles.forEach((tile, j) => {
      if (!placed.includes(j)) card(st, X(j), 310, step - 6, 92, tile, () => { placed.push(j); ctx.sfx.tick(); paint(); }, o => face(o, tile), ui);
    });
  };
  paint();
  return {
    answer: () => placed.length === n ? placed.map(j => tiles[j]).join('|') : null,
    reset: () => { placed = []; paint(); },
    show: () => { placed = q.target.split('|').map(t => tiles.indexOf(t)); paint(); },
  };
};

/** Tap a picture, then a basket. Tap a picture in a basket to take it back. */
const sortGame: Build = (st, ctx, q) => {
  const { items, bins } = q.sort!;
  let selected: string | null = null, put: Record<string, string> = {};
  let ui: SVGElement | undefined;
  const face = (o: Element, label: string, width: number) => {
    const act = ACTIVITIES.find(a => cap(a.say) === label);
    if (!act) return wrap(st, 0, 0, label, width, 15, o);
    actPic(st, act.say, st.g(0, -14, o), 0.55);
    wrap(st, 0, 17, label, width, 11, o);
  };
  const paint = () => {
    ui?.remove();
    ui = st.el('g');
    bins.forEach((bin, b) => {
      const basket = thing(st, 104 + b * 192, 300, 180, 170, bin.label, () => {
        if (selected === null) return;
        put[selected] = bin.id;
        selected = null;
        ctx.sfx.tick();
        paint();
      }, o => { paper(st, 0, 0, 172, 162, b ? '#d9f5d0' : '#ffe9a6', o, 22); word(st, 0, -56, `${bin.emoji} ${bin.label}`, 16, o); }, ui);
      // Added after the basket so they stay tappable.
      items.filter(i => put[i.id] === bin.id).forEach((item, k) =>
        card(st, (k % 2) * 80 - 40, -10 + Math.floor(k / 2) * 62, 80, 62, `Take back ${item.label}`, () => { delete put[item.id]; ctx.sfx.tick(); paint(); }, o => face(o, item.label, 70), basket));
    });
    items.forEach((item, j) => {
      if (put[item.id] !== undefined) return;
      card(st, 52 + j * 99, 168, 96, 78, item.label, () => { selected = selected === item.id ? null : item.id; ctx.sfx.tick(); paint(); }, o => face(o, item.label, 84), ui)
        .setAttribute('aria-pressed', String(selected === item.id));
    });
  };
  paint();
  const ids = items.map(i => i.id);
  return {
    answer: () => Object.keys(put).length === ids.length ? sortKey(ids, put) : null,
    reset: () => { selected = null; put = {}; paint(); },
    show: () => { selected = null; put = Object.fromEntries(q.target.split('|').map(p => p.split(':'))); paint(); },
  };
};

const weekGame: Build = (st, ctx, q) => {
  const ch = chooser(ctx, q);
  caterpillar(st, i => ch.pick(DAYS[i])()).forEach((e, i) => ch.add(DAYS[i], e));
  return ch.game;
};
const monthGame: Build = (st, ctx, q) => {
  const ch = chooser(ctx, q);
  ring(st, i => ch.pick(MONTHS[i].name)()).forEach((e, i) => ch.add(MONTHS[i].name, e));
  return ch.game;
};

/** Word cards under or in the middle of the page: up to three in a row, four in two rows. */
function wordCards(st: Stage2D, ch: ReturnType<typeof chooser>, list: string[], y: number) {
  list.forEach((v, k) => {
    const two = list.length > 3;
    ch.add(v, card(st, two ? 110 + (k % 2) * 182 : 200 + (k - (list.length - 1) / 2) * 126, two ? y - 30 + Math.floor(k / 2) * 58 : y,
      two ? 180 : 122, two ? 54 : 70, v, ch.pick(v), o => wrap(st, 0, 0, v, two ? 160 : 104, 19, o)));
  });
}
const cardGame: Build = (st, ctx, q) => {
  const ch = chooser(ctx, q);
  wordCards(st, ch, q.options, q.options.length > 3 ? 240 : 230);
  return ch.game;
};

/** Numbers hang from balloons. */
const balloonGame: Build = (st, ctx, q) => {
  const ch = chooser(ctx, q);
  q.options.forEach((v, k) => {
    const o = st.g(200 + (k - (q.options.length - 1) / 2) * 92, 232 + (k % 2) * 26);
    o.classList.add('sh-pick');
    st.el('ellipse', { class: 'mi-ring', rx: 45, ry: 52 }, o);
    const b = st.paper(st.el('g', { class: 'mi-bob' }, o));
    b.innerHTML = `<path d="M0 40q-8 16 2 30" fill="none" ${L}/><ellipse rx="38" ry="44" fill="${[CORAL, BLUE, GOLD, GREEN][k % 4]}" ${L}/>`;
    word(st, 0, 8, v, 24, b);
    st.el('ellipse', { rx: 42, ry: 48, fill: 'transparent' }, o);
    ch.add(v, tap(o, v, ch.pick(v)));
  });
  return ch.game;
};

const beforeAfterGame: Build = (st, ctx, q) => {
  const ch = chooser(ctx, q);
  const shown = DAY_EVENTS.filter(e => q.prompt.includes(e.say)).sort((a, b) => q.prompt.indexOf(a.say) - q.prompt.indexOf(b.say));
  shown.forEach((e, k) => {
    const o = st.g(k ? 300 : 100, 160), b = st.el('g', { class: 'mi-bob' }, o);
    paper(st, 0, 0, 136, 104, WHITE, b);
    dayPic(st, e.say, b, 1.3);
    word(st, 0, 70, e.say, 17, o);
  });
  word(st, 200, 168, '?', 40);
  ([['before', '⬅ before', 115], ['after', 'after ➡', 285]] as const).forEach(([v, text, x]) =>
    ch.add(v, card(st, x, 300, 150, 74, v, ch.pick(v), o => word(st, 0, 8, text, 22, o))));
  return ch.game;
};

const longerGame: Build = (st, ctx, q) => {
  const ch = chooser(ctx, q);
  q.options.forEach((v, k) => ch.add(v, card(st, k ? 295 : 105, 230, 176, 200, v, ch.pick(v), o => {
    actPic(st, v, st.g(0, -24, o), 1.8);
    wrap(st, 0, 62, v, 156, 17, o);
  })));
  return ch.game;
};

/** weekLater and nthDay: tap a date. */
const dateGame: Build = (st, ctx, q) => {
  const ch = chooser(ctx, q), cal = q.calendar!;
  calendar(st, cal.month, cal.startCol, cal.days, d => ch.pick(String(d))()).forEach((e, i) => ch.add(String(i + 1), e));
  return ch.game;
};
/** weekdayOf: the date is marked, tap the name at the top of its column. */
const weekdayGame: Build = (st, ctx, q) => {
  const ch = chooser(ctx, q), cal = q.calendar!, date = Number(/the (\d+)/.exec(q.prompt)?.[1]);
  calendar(st, cal.month, cal.startCol, cal.days)[date - 1]?.setAttribute('aria-pressed', 'true');
  DAYS.forEach((name, i) => ch.add(name, thing(st, 44 + i * 52, 137, 50, 40, name, ch.pick(name), o => {
    paper(st, 0, 0, 46, 30, GOLD, o, 8);
    word(st, 0, 5, name.slice(0, 3), 14, o);
  })));
  return ch.game;
};
const countDayGame: Build = (st, ctx, q) => {
  const ch = chooser(ctx, q), cal = q.calendar!;
  calendar(st, cal.month, cal.startCol, cal.days);
  q.options.forEach((v, k) => ch.add(v, card(st, 120 + k * 76, 381, 72, 36, v, ch.pick(v), o => word(st, 0, 7, v, 22, o))));
  return ch.game;
};

/** tableRead: tap a time in the table. */
const cellGame: Build = (st, ctx, q) => {
  const ch = chooser(ctx, q);
  const cells = timetable(st, q.table!, (r, c) => ch.pick(`${r},${c}`)());
  cells.forEach((e, k) => { if (k >= 4 && k % 4) ch.add(`${Math.floor(k / 4)},${k % 4}`, e); });
  return ch.game;
};
/** tableBus, tableNext, tableTrip: read the table, then choose a card under it. */
const tableGame: Build = (st, ctx, q) => {
  const ch = chooser(ctx, q), n = q.options.length;
  timetable(st, q.table!);
  q.options.forEach((v, k) => ch.add(v, n > 3
    ? card(st, 104 + k * 82, 364, 80, 56, v, ch.pick(v), o => wrap(st, 0, 0, short(v), 68, 15, o))
    : card(st, 200 + (k - (n - 1) / 2) * 126, 364, 122, 56, v, ch.pick(v), o => wrap(st, 0, 0, short(v), 106, 18, o))));
  return ch.game;
};

/** endTimeDial: count on from the start time. */
const dialGame: Build = (st, ctx, q) => {
  const start = q.dial!.start;
  const c = clock(st, 200, 190, 88);
  let now = start, moved = false, board: SVGElement | undefined;
  c.set(start);
  const draw = () => {
    board?.remove();
    board = st.el('g');
    paper(st, 200, 308, 130, 48, INK, board, 12);
    word(st, 200, 320, fmtTime(now), 32, board, WHITE).setAttribute('data-role', 'dial-value');
  };
  const set = (v: number) => { now = v; void c.to(now, 350, undefined, true); draw(); };
  ([[-15, 84, '− 15'], [15, 316, '+ 15']] as const).forEach(([by, x, text]) =>
    card(st, x, 308, 92, 62, `${by > 0 ? '+' : '−'} 15 minutes`, () => { moved = true; ctx.sfx.tick(); set(now + by); }, o => word(st, 0, 8, text, 22, o)));
  draw();
  return {
    answer: () => moved ? fmtTime(now) : null,
    reset: () => { moved = false; set(start); },
    show: () => {
      // The answer is "H:MM"; go forward from the start to that time.
      set(start + (((minutesOf(q.target) - start) % 720) + 720) % 720);
    },
  };
};

/** chooseUnit: the activity is in the middle of the page. */
const unitGame: Build = (st, ctx, q) => {
  const ch = chooser(ctx, q), act = ACTIVITIES.find(a => q.prompt.includes(a.say));
  const o = st.g(200, 170), b = st.el('g', { class: 'mi-bob' }, o);
  paper(st, 0, 0, 150, 130, WHITE, b);
  if (act) actPic(st, act.say, b, 2);
  wordCards(st, ch, q.options, 330);
  return ch.game;
};

/** length: a start clock and an end clock. */
const lengthGame: Build = (st, ctx, q) => {
  const ch = chooser(ctx, q);
  const times = q.prompt.match(/\d+:\d\d/g) ?? [];
  times.forEach((t, k) => {
    clock(st, k ? 300 : 100, 160, 66).set(minutesOf(t));
    word(st, k ? 300 : 100, 248, `${k ? 'end' : 'start'} ${t}`, 18);
  });
  word(st, 200, 168, '➜', 34);
  wordCards(st, ch, q.options, 330);
  return ch.game;
};

function choose(q: TimeQuestion): [string, Build] {
  if (q.form === 'order') return [PEACH, orderGame];
  if (q.form === 'sort') return [q.kind === 'sortQuick' ? BLUE_SKY : CREAM, sortGame];
  if (q.form === 'dial') return [PALE_GREEN, dialGame];
  if (q.form === 'date') return [BLUE_SKY, dateGame];
  if (q.form === 'cell') return [BLUE_SKY, cellGame];
  switch (q.kind) {
    case 'dayNext': case 'dayBefore': case 'relDay': return [PALE_GREEN, weekGame];
    case 'monthNext': case 'monthBefore': case 'monthBetween': return [CREAM, monthGame];
    case 'beforeAfter': return [PEACH, beforeAfterGame];
    case 'longer': return [BLUE_SKY, longerGame];
    case 'unitFact': return [BLUE_SKY, balloonGame];
    case 'weekdayOf': return [BLUE_SKY, weekdayGame];
    case 'countDay': return [BLUE_SKY, countDayGame];
    case 'tableBus': case 'tableNext': case 'tableTrip': return [BLUE_SKY, tableGame];
    case 'chooseUnit': return [CREAM, unitGame];
    case 'length': return [BLUE_SKY, lengthGame];
    default: return [PALE_GREEN, cardGame];
  }
}

function build(el: HTMLElement, q: TimeQuestion, ctx: ToyContext) {
  const st = createStage();
  const [sky, make] = choose(q);
  const { pip } = page(st, sky);
  const game = make(st, ctx, q);
  // The empty top of the page is cut off to keep Check in reach.
  st.svg.setAttribute('viewBox', '0 60 400 340');
  thing(st, 56, 76, 96, 30, 'Start again', () => { ctx.sfx.tick(); game.reset(); }, o => {
    paper(st, 0, 0, 92, 28, WHITE, o, 10);
    word(st, 0, 5, '↻ Start again', 13, o);
  });
  const root = h('div', { class: 'w-full min-w-0 max-w-[640px] mx-auto' }, st.root);
  el.append(root);
  return { st, pip: pip as Hoho, game, root, destroy: () => { st.destroy(); root.remove(); } };
}

export function gameChallenge(el: HTMLElement, q: TimeQuestion, ctx: ToyContext): ChallengeView<string | null> {
  const { st, pip, game, destroy } = build(el, q, ctx);
  return {
    // Check calls this: Hoho then reacts to the child's answer.
    getAnswer: () => {
      const v = game.answer();
      if (v === q.target) st.win(200, 220, pip);
      else if (v !== null) { sad(st, pip); shake(st, st.svg); }
      return v;
    },
    hasAnswer: () => game.answer() !== null,
    reset: () => game.reset(),
    destroy,
  };
}

/** "Show me": the page fills in the right answer. */
export function gameShow(el: HTMLElement, q: TimeQuestion, ctx: ToyContext) {
  const made = build(el, q, ctx);
  made.st.root.style.pointerEvents = 'none';
  made.game.show();
  return { box: made.root, view: { destroy: made.destroy } };
}
