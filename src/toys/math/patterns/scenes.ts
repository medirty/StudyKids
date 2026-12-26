// Patterns & Sequences as pop-up book scenes for grades 1-3 (approved mockup phase2-patterns-popup.html).
// Explore makes up its own examples. Challenge draws the question from the content pack.
import type { ChallengeView, Stage, ToyContext, View } from '../../../core/types';
import type { PatternQuestion } from '../../../packs/math/patterns';
import { button, h } from '../../../ui/dom';
import { highlight } from '../../../ui/motion';
import { L } from '../measureIt/art';
import { chooser, tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { sad, type Hoho } from '../mirrorMove/page';
import { box, cut, word } from '../count20/scenes';
import { narrator } from '../numberLine/scenes';
import { chalk, hitBox, pet, stepper, table } from '../fractions/scenes';

const INK = '#3a2a24';
const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
const PETS = ['Dog', 'Cat', 'Turtle', 'Panda', 'Elephant'];
type Say = (text: string) => void;

const rnd = (n: number) => Math.floor(Math.random() * n);
const spoken = (t: string) => t.replace(/−/g, ' minus ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ');

// ---------- paper pieces ----------
const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 320 });
const guide = (st: Stage2D) => st.hohoAt(30, 298, 0.36);

/** Cut-paper picture for every symbol the question pack uses: [path, colour]. */
const SHAPES: Record<string, [string, string]> = {
  '🍎': ['M0 -11 C6 -18 18 -12 16 2 C14 15 4 17 0 13 C-4 17 -14 15 -16 2 C-18 -12 -6 -18 0 -11Z M0 -11 L4 -19', '#e8413a'],
  '🍌': ['M-16 -12 C-12 10 6 18 18 6 C14 20 -14 24 -20 -8Z', '#ffd93b'],
  '🍇': ['M-8 -9a7 7 0 1 0 .1 0Z M8 -9a7 7 0 1 0 .1 0Z M0 3a7 7 0 1 0 .1 0Z M-9 0a6 6 0 1 0 .1 0Z M9 0a6 6 0 1 0 .1 0Z', '#8a63c9'],
  '🍓': ['M0 18 C-22 6 -20 -12 -8 -12 L-10 -18 L0 -13 L10 -18 L8 -12 C20 -12 22 6 0 18Z', '#f0635a'],
  '⭐': ['M0 -18 L5 -6 L18 -5 L8 4 L11 17 L0 10 L-11 17 L-8 4 L-18 -5 L-5 -6Z', '#ffcf3f'],
  '🌙': ['M6 -18 C-22 -16 -22 18 6 18 C12 18 16 16 18 12 C-4 14 -8 -10 12 -16 C10 -18 8 -18 6 -18Z', '#f9a23c'],
  '🔺': ['M0 -17 L18 15 H-18Z', '#d8423a'],
  '🔵': ['M0 -16a16 16 0 1 0 .1 0Z', '#5aaef0'],
  '🐟': ['M-19 0 C-10 -16 8 -14 12 0 C8 14 -10 16 -19 0Z M12 0 L20 -11 V11Z', '#ff8a3c'],
  '🌸': ['M0 -5 C-8 -22 8 -22 0 -5 C16 -16 22 1 5 0 C22 9 8 22 2 5 C0 24 -16 16 -3 3 C-22 8 -20 -10 -5 -2 C-18 -14 -4 -20 0 -5Z', '#ff9ac1'],
  '■': ['M-14 -14 H14 V14 H-14Z', '#047857'],
};
function fruit(st: Stage2D, x: number, y: number, k: string, parent: Element = st.svg, size = 1) {
  const o = st.g(x, y, parent), c = cut(st, o);
  const [d, fill] = SHAPES[k] ?? SHAPES['■'];
  st.el('path', { d, fill, stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round', transform: `scale(${size})` }, c);
  return o;
}
const dot = (st: Stage2D, x: number, y: number, fill: string, parent: Element, r = 8) => st.el('circle', { cx: x, cy: y, r, fill, stroke: INK, 'stroke-width': 1.8 }, parent);
/** A picture button with its own finger area. */
function thing(st: Stage2D, x: number, y: number, w: number, ht: number, label: string, fn: () => void, draw: (o: Piece) => void) {
  const o = st.g(x, y);
  o.classList.add('fp-card');
  st.el('rect', { class: 'mi-ring', x: -w / 2, y: -ht / 2, width: w, height: ht, rx: 16 }, o);
  draw(o);
  st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, fill: 'transparent' }, o);
  return tap(o, label, fn);
}
function paperCard(st: Stage2D, o: Element, w: number, ht: number, fill = '#fffdf7') {
  return box(st, -w / 2, -ht / 2, w, ht, fill, o);
}
/** A tower of small blocks standing on `base`, 4 to a row. */
function blocks(st: Stage2D, x: number, base: number, n: number, parent: Element) {
  for (let i = 0; i < n; i++) {
    const e = st.el('rect', { x: x - 32 + (i % 4) * 16, y: base - Math.floor(i / 4) * 16, width: 14, height: 14, rx: 3, fill: '#5aaef0', stroke: INK, 'stroke-width': 1.5 }, parent);
    e.dataset.role = 'block';
  }
}

// ---------- Explore ----------
interface Page { st: Stage2D; ctx: ToyContext; say: Say; pip: Hoho; tools: HTMLElement }
type Topic = [string, (p: Page) => void];
const cheer = (p: Page) => { p.pip.mood('happy'); p.pip.jump(); };

/** Grade 1, odd and even: dancers come in one by one and take a partner. */
function danceTopic({ st, ctx, say, pip }: Page) {
  table(st, '#e3f1da');
  let n = 0;
  const area = st.el('g'), caption = word(st, 200, 66, '', 21);
  const draw = () => {
    area.replaceChildren();
    for (let p = 0; p < Math.ceil(n / 2); p++) {
      const x = 58 + (p % 5) * 72, y = p < 5 ? 150 : 216, full = 2 * p + 1 < n;
      st.el('ellipse', { cx: x, cy: y + 2, rx: 34, ry: 9, fill: full ? '#9fd57a' : '#f6a0a0', stroke: INK, 'stroke-width': 1.5 }, area);
      pet(st, PETS[(2 * p) % 5], x - 15, y, 0.2, area).dataset.role = 'dancer';
      if (full) pet(st, PETS[(2 * p + 1) % 5], x + 15, y, 0.2, area).dataset.role = 'dancer';
    }
    caption.textContent = n ? `${n} is ${n % 2 ? 'odd' : 'even'}` : '';
  };
  ([['One more', 150, 1], ['One less', 306, -1]] as const).forEach(([label, x, d]) => thing(st, x, 264, 150, 52, label, () => {
    const v = Math.max(0, Math.min(10, n + d));
    if (v === n) return;
    n = v;
    ctx.sfx.tick();
    draw();
    if (!n) return say('The floor is empty.');
    pip.mood(n % 2 ? 'hmm' : 'happy');
    say(n % 2 ? `${n} is odd. One has no partner.` : `${n} is even. Everyone has a partner.`);
  }, o => { paperCard(st, o, 136, 40); word(st, 0, 6, label, 18, o); }));
  draw();
  say('Invite dancers. Does everyone get a partner?');
}
/** Grade 1, every other number: the frog jumps over one stone each time. */
function frogTopic(p: Page) {
  const { st, ctx, say } = p;
  table(st, '#cdeafb');
  let at = 0;
  const caption = word(st, 200, 66, 'Pick a first stone', 20);
  const pos = (n: number) => [50 + ((n - 1) % 5) * 74 + (Math.floor((n - 1) / 5) % 2) * 10, 108 + Math.floor((n - 1) / 5) * 40];
  const stones = Array.from({ length: 20 }, (_, i) => {
    const n = i + 1, [x, y] = pos(n), o = st.g(x, y), c = cut(st, o);
    const stone = st.el('ellipse', { rx: 28, ry: 16, fill: '#d9d2c4', stroke: INK, 'stroke-width': 2 }, c);
    stone.dataset.role = 'stone';
    stone.dataset.lit = 'false';
    word(st, 0, 6, n, 17, o);
    return { o, stone };
  });
  const paint = (n: number, on: boolean) => {
    stones[n - 1].stone.dataset.lit = String(on);
    stones[n - 1].stone.setAttribute('fill', on ? '#ffd766' : '#d9d2c4');
  };
  const frog = st.g(360, 270);
  const eye = (x: number) => `<circle cx="${x}" cy="-25" r="7" fill="#62c24c" ${L}/><circle cx="${x}" cy="-25" r="3" fill="${INK}"/>`;
  cut(st, frog).innerHTML = `<ellipse cy="-12" rx="17" ry="13" fill="#62c24c" ${L}/>${eye(-9)}${eye(9)}<path d="M-7 -9 Q0 -3 7 -9" fill="none" ${L}/><rect x="-28" y="-38" width="56" height="48" fill="transparent"/>`;
  const land = (n: number) => {
    at = n;
    paint(n, true);
    const [x, y] = pos(n);
    void st.go(frog, x, y - 8, { ms: 450 });
    ctx.sfx.tick();
  };
  [1, 2].forEach(n => tap(stones[n - 1].o, `Start on ${n}`, () => {
    stones.forEach((_s, i) => paint(i + 1, false));
    land(n);
    caption.textContent = n % 2 ? 'Odd numbers' : 'Even numbers';
    say(`Start on ${n}. Now tap the frog.`);
  }));
  tap(frog, 'Jump two', () => {
    if (!at) return say('Tap stone 1 or stone 2 first.');
    if (at + 2 > 20) { cheer(p); return say('Every other number. The frog is done.'); }
    land(at + 2);
    say(String(at));
  });
  st.svg.append(frog);
  say('Tap stone 1 or stone 2. Then tap the frog.');
}
/** Grade 1, repeating pictures: pick the part, then grow the string. */
function beadTopic(p: Page) {
  const { st, ctx, say } = p;
  table(st);
  let unit = ['🍎', '🍌'], n = 0;
  const area = st.el('g'), caption = word(st, 200, 200, '', 18);
  const draw = () => {
    area.replaceChildren();
    st.el('path', { d: 'M14 132 Q200 176 386 132', fill: 'none', stroke: '#8a5a34', 'stroke-width': 4 }, area);
    for (let i = 0; i < n; i++) fruit(st, 36 + i * 41, 134 + Math.sin((i + 0.5) / 9 * Math.PI) * 20, unit[i % unit.length], area).dataset.role = 'bead';
  };
  const ch = chooser(ctx, k => { unit = [...k]; n = 0; draw(); caption.textContent = ''; say('Tap the string to add the next one.'); });
  [['🍎', '🍌'], ['🍎', '🍎', '🍌'], ['🍎', '🍌', '🍇']].forEach((u, i) => ch.add(u.join(''), pick =>
    thing(st, 118 + i * 104, 262, 100, 44, `Pattern ${u.join('')}`, pick, o => u.forEach((k, j) => fruit(st, (j - (u.length - 1) / 2) * 28, 0, k, o, 0.62)))));
  hitBox(st, 200, 142, 390, 70, 'Add the next one', () => {
    if (n >= 9) { cheer(p); return say('Look. This part repeats.'); }
    n++;
    draw();
    ctx.sfx.tick();
    caption.textContent = n >= unit.length ? `This part repeats: ${unit.join(' ')}` : '';
    say(n >= unit.length ? 'Look. This part repeats.' : 'One more.');
  });
  draw();
  say('Pick a pattern. Then tap the string.');
}

/** Grade 2, odd and even: slide to hang more socks on the line. */
function socksTopic({ st, ctx, say, tools }: Page) {
  table(st, '#e3f1da');
  const area = st.el('g'), caption = word(st, 200, 262, '', 21);
  const sock = (x: number, y: number, fill: string) => {
    const o = st.g(x, y, area), c = cut(st, o);
    o.dataset.role = 'sock';
    st.el('path', { d: 'M-6 0 H6 V20 Q14 22 12 30 Q8 34 -4 30 Q-7 28 -6 22Z', fill, stroke: INK, 'stroke-width': 1.8 }, c);
  };
  const draw = (n: number) => {
    area.replaceChildren();
    for (let p = 0; p < Math.ceil(n / 2); p++) {
      const x = 44 + (p % 5) * 78, y = 72 + Math.floor(p / 5) * 58, full = 2 * p + 1 < n;
      if (p % 5 === 0) st.el('path', { d: `M8 ${y} H392`, stroke: '#8a5a34', 'stroke-width': 3 }, area);
      sock(x - 9, y, full ? '#5aaef0' : '#f0635a');
      if (full) sock(x + 11, y, '#5aaef0');
    }
    caption.textContent = `${n} is ${n % 2 ? 'odd' : 'even'}`;
  };
  const range = h('input', { class: 'w-full h-14 accent-emerald-700', role: 'socks', attrs: { type: 'range', min: '1', max: '30', 'aria-label': 'Number of socks' } });
  range.value = '7';
  range.addEventListener('input', () => draw(Number(range.value)));
  range.addEventListener('change', () => { ctx.sfx.tick(); say(`${caption.textContent}.`); });
  tools.append(range);
  draw(7);
  say('Slide to hang more socks. Watch the last one.');
}
/** Grade 2, repeating pictures: stamp a part, then repeat it. */
function stampTopic(p: Page) {
  const { st, ctx, say } = p;
  table(st);
  let unit: string[] = [];
  const area = st.el('g'), caption = word(st, 200, 206, '', 18);
  const draw = (repeat = false) => {
    area.replaceChildren();
    box(st, 12, 66, 376, 60, '#fffdf7', area);
    const list = repeat ? Array.from({ length: 9 }, (_, i) => unit[i % unit.length]) : unit;
    list.forEach((k, i) => { fruit(st, 38 + i * 40.5, 96, k, area).dataset.role = 'stamp'; });
  };
  ['🍎', '🍌', '🍇', '⭐'].forEach((k, i) => thing(st, 52 + i * 66, 166, 58, 54, `Stamp ${k}`, () => {
    if (unit.length >= 4) unit = [];
    unit.push(k);
    ctx.sfx.tick();
    caption.textContent = '';
    draw();
  }, o => { paperCard(st, o, 48, 44, '#cdeafb'); fruit(st, 0, 0, k, o); }));
  thing(st, 348, 166, 80, 54, 'Repeat', () => {
    if (unit.length < 2) return say('Stamp two or more first.');
    draw(true);
    cheer(p);
    caption.textContent = 'Your part repeats again and again.';
    say('This part repeats.');
  }, o => { paperCard(st, o, 72, 44, '#ffd766'); word(st, 0, 6, 'Repeat', 17, o); });
  draw();
  say('Stamp a few pictures. Then tap Repeat.');
}
/** Grade 2, number patterns: a jump of 2, 5 or 10. */
function jumpTopic({ st, ctx, say }: Page) {
  table(st, '#e3f1da');
  let step = 2, terms = [rnd(10)];
  const area = st.el('g'), caption = word(st, 200, 208, '', 19);
  const draw = () => {
    area.replaceChildren();
    st.el('path', { d: 'M10 140 H390', stroke: INK, 'stroke-width': 4 }, area);
    terms.slice(-5).forEach((v, i) => {
      const x = 44 + i * 78;
      if (i) {
        st.el('path', { d: `M${x - 78} 128 Q${x - 39} 76 ${x} 128`, fill: 'none', stroke: '#047857', 'stroke-width': 3, 'stroke-dasharray': '6 5' }, area);
        word(st, x - 39, 96, `+${step}`, 16, area);
      }
      const f = cut(st, area);
      st.el('rect', { x: x - 24, y: 142, width: 48, height: 34, rx: 8, fill: '#fffdf7', stroke: INK, 'stroke-width': 2 }, f);
      word(st, x, 166, v, 19, area).dataset.role = 'term';
    });
    caption.textContent = terms.length > 1 ? `Rule: add ${step}` : '';
  };
  const ch = chooser(ctx, k => { step = Number(k); terms = [terms[0]]; draw(); say(`Jump in ${k}s.`); });
  [2, 5, 10].forEach((v, i) => ch.add(String(v), pick => thing(st, 104 + i * 78, 262, 76, 52, `${v}s`, pick, o => { paperCard(st, o, 66, 42); word(st, 0, 7, `${v}s`, 20, o); })));
  thing(st, 348, 262, 70, 52, 'Jump', () => {
    terms.push(terms[terms.length - 1] + step);
    draw();
    ctx.sfx.tick();
    say(String(terms[terms.length - 1]));
  }, o => { paperCard(st, o, 60, 40, '#ffd766'); word(st, 0, 6, 'Jump', 17, o); });
  draw();
  say('Pick a jump. Then tap Jump.');
}

/** Grade 3, odd and even with big numbers: only the last digit decides. */
function digitTopic({ st, ctx, say }: Page) {
  table(st, '#e3f1da');
  const d = [1 + rnd(9), rnd(10), rnd(10)];
  const area = st.el('g'), caption = word(st, 200, 272, '', 20);
  const draw = () => {
    area.replaceChildren();
    const one = d[2];
    for (let i = 0; i < one; i++) {
      dot(st, 96 + Math.floor(i / 2) * 50, 182 + (i % 2) * 26, i === one - 1 && one % 2 ? '#f0635a' : '#5aaef0', cut(st, area), 11);
    }
    caption.textContent = `${d.join('')} is ${one % 2 ? 'odd' : 'even'}`;
  };
  d.forEach((_, i) => {
    const o = st.g(120 + i * 80, 104), c = cut(st, o);
    st.el('rect', { x: -32, y: -40, width: 64, height: 80, rx: 14, fill: i === 2 ? '#ffd766' : '#fffdf7', stroke: INK, 'stroke-width': 2.5 }, c);
    const n = word(st, 0, 14, d[i], 40, o);
    tap(o, `${['Hundreds', 'Tens', 'Ones'][i]} digit`, () => {
      d[i] = (d[i] + 1) % 10 || (i ? 0 : 1);
      n.textContent = String(d[i]);
      ctx.sfx.tick();
      draw();
      say(`${caption.textContent}.${i === 2 ? '' : ' The last digit did not change.'}`);
    });
  });
  draw();
  say('Tap a digit. Which one changes odd or even?');
}
/** Grade 3, number patterns: a lift that counts up or down. */
function liftTopic({ st, ctx, say }: Page) {
  table(st, '#cdeafb');
  let step = 3, down = false, terms = [40 + rnd(20)];
  const area = st.el('g');
  const draw = () => {
    area.replaceChildren();
    box(st, 120, 54, 160, 200, '#c9d3da', area);
    const shown = terms.slice(-5);
    shown.forEach((v, i) => {
      const y = 218 - i * 38;
      box(st, 130, y, 140, 32, i === shown.length - 1 ? '#ffd766' : '#fffdf7', area, 6);
      word(st, 200, y + 23, v, 20, area).dataset.role = 'term';
    });
    word(st, 340, 132, down ? 'take away' : 'add', 16, area);
    word(st, 340, 156, step, 26, area);
  };
  const restart = () => { terms = [terms[terms.length - 1]]; ctx.sfx.tick(); draw(); };
  thing(st, 60, 110, 88, 56, 'Up or down', () => { down = !down; restart(); say(down ? 'Going down.' : 'Going up.'); },
    o => { paperCard(st, o, 80, 48); word(st, 0, 7, 'Up / Down', 15, o); });
  stepper(st, 340, 190, 'Jump', x => { step = Math.max(2, Math.min(10, step + x)); restart(); }, 30);
  thing(st, 200, 274, 140, 44, 'Ride', () => {
    const v = terms[terms.length - 1] + (down ? -step : step);
    if (v < 0) return say('The lift is at the bottom. Go up.');
    terms.push(v);
    ctx.sfx.tick();
    draw();
    say(String(v));
  }, o => { paperCard(st, o, 128, 36, '#047857'); word(st, 0, 6, 'Ride', 18, o, '#fffdf7'); });
  draw();
  say('Ride the lift. Watch the jump.');
}
/** Grade 3, unknown numbers: a star box hides one. */
function starTopic(p: Page) {
  const { st, ctx, say } = p;
  table(st);
  const secret = 4 + rnd(7), add = 2 + rnd(6), total = secret + add;
  let taken = 0;
  const area = st.el('g'), sum = word(st, 200, 232, '', 24), answer = word(st, 200, 262, '', 20);
  const draw = () => {
    area.replaceChildren();
    box(st, 30, 80, 96, 96, '#ffd766', area);
    fruit(st, 78, 128, '⭐', area, 1.6);
    word(st, 150, 136, '+', 30, area);
    for (let i = 0; i < add; i++) dot(st, 184 + (i % 3) * 26, 104 + Math.floor(i / 3) * 26, i < add - taken ? '#5aaef0' : 'none', area, 10);
    word(st, 276, 136, '=', 30, area);
    for (let i = 0; i < total - taken; i++) dot(st, 306 + (i % 4) * 24, 86 + Math.floor(i / 4) * 24, '#6D5BD0', area, 9);
    sum.textContent = `⭐ + ${add} = ${total}`;
    answer.textContent = taken === add ? `⭐ = ${total} − ${add} = ${secret}` : '';
  };
  thing(st, 200, 206, 230, 40, 'Take 1 from both sides', () => {
    if (taken >= add) return;
    taken++;
    ctx.sfx.tick();
    draw();
    say(taken < add ? 'Take one from both sides.' : `The star is ${secret}.`);
    if (taken === add) cheer(p);
  }, o => { paperCard(st, o, 224, 34); word(st, 0, 6, 'Take 1 from both sides', 16, o); });
  draw();
  say('What is inside the star box?');
}
/** Grade 3, growing patterns: every tower adds the same number of blocks. */
function towerTopic({ st, ctx, say }: Page) {
  table(st, '#e3f1da');
  let step = 2, n = 1;
  const area = st.el('g'), caption = word(st, 200, 62, '', 19);
  const draw = () => {
    area.replaceChildren();
    for (let i = 0; i < n; i++) { blocks(st, 52 + i * 76, 212, 2 + i * step, area); word(st, 52 + i * 76, 246, 2 + i * step, 18, area); }
    caption.textContent = n > 1 ? `Each one adds ${step}.` : '';
  };
  const ch = chooser(ctx, k => { step = Number(k); n = 1; draw(); });
  [1, 2, 3, 4].forEach((v, i) => ch.add(String(v), pick => thing(st, 112 + i * 58, 276, 56, 44, `Add ${v}`, pick, o => { paperCard(st, o, 48, 36); word(st, 0, 6, `+${v}`, 18, o); })));
  thing(st, 352, 276, 80, 44, 'Build', () => {
    if (n >= 5) return say('Each tower grows by the same amount.');
    n++;
    draw();
    ctx.sfx.tick();
    say(String(2 + (n - 1) * step));
  }, o => { paperCard(st, o, 72, 36, '#ffd766'); word(st, 0, 6, 'Build', 17, o); });
  draw();
  say('Pick how many to add. Then tap Build.');
}

type Grade = 1 | 2 | 3;
const TOPICS: Record<Grade, Topic[]> = {
  1: [['Pairs', danceTopic], ['Every other', frogTopic], ['Repeat', beadTopic]],
  2: [['Pairs', socksTopic], ['Repeat', stampTopic], ['Jumps', jumpTopic]],
  3: [['Last digit', digitTopic], ['Lift', liftTopic], ['Star box', starTopic], ['Towers', towerTopic]],
};

export function sceneExplore(el: HTMLElement, ctx: ToyContext): View {
  const topics = TOPICS[Math.min(ctx.stage, 3) as Extract<Stage, Grade>];
  let topic = 0;
  const out = h('p', { class: 'flex-1 text-center font-display font-bold text-lg min-h-14', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const hear = button('🔊', () => { void ctx.speech.speak(spoken(out.textContent ?? '')).catch(() => {}); }, 'bg-white border-2 border-slate-300 text-xl rounded-full', 'speak');
  hear.setAttribute('aria-label', 'Hear it again');
  const holder = h('div'), tools = h('div');
  let st: Stage2D | undefined;
  const tabs = topics.map(([name], i) => button(name, () => { topic = i; show(); }, PLAIN, 'scene-topic'));
  function show() {
    st?.destroy();
    const page = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say: Say = text => {
      if (!page.alive()) return;
      out.textContent = text;
      if (ready && ctx.autoRead) void ctx.speech.speak(spoken(text)).catch(() => {});
    };
    holder.replaceChildren(page.root);
    tools.replaceChildren();
    const pip = guide(page);
    topics[topic][1]({ st: page, ctx, say, pip, tools });
    page.svg.append(pip); // Hoho stands in front of the scenery the topic drew
    ready = true;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
  }
  show();
  const root = h('div', { class: 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'grid grid-flow-col auto-cols-fr gap-2' }, ...tabs),
    holder, tools, h('div', { class: 'flex items-center gap-2' }, out, hear));
  el.append(root);
  return { destroy: () => { st?.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
interface Game {
  answer(): string | null;
  /** Puts the right answer into the picture, for "Show me". */
  solve(): void;
}
interface Play { st: Stage2D; ctx: ToyContext; q: PatternQuestion; say: Say; locked: () => boolean }

/** A picture or a paper card that is the answer. */
function choice({ st, locked }: Play, ch: ReturnType<typeof chooser>, key: string, x: number, y: number, w: number, ht: number, draw: (o: Piece) => void) {
  return ch.add(key, pick => {
    const o = thing(st, x, y, w, ht, key, () => { if (!locked()) pick(); }, draw) as Piece;
    o.dataset.role = 'choice';
    return o;
  });
}
function textChoice(p: Play, ch: ReturnType<typeof chooser>, key: string, x: number, y: number, w = 76, ht = 56, size = 22) {
  return choice(p, ch, key, x, y, w, ht, o => { paperCard(p.st, o, w - 10, ht - 10); word(p.st, 0, size / 3, key, size, o); });
}
const cardGame = (st: Stage2D, ch: ReturnType<typeof chooser>, target: string): Game => ({
  answer: () => ch.get(),
  solve: () => st.svg.querySelector(`[aria-label="${target}"]`)?.dispatchEvent(new Event('click')),
});
const rowX = (i: number, n: number, gap: number) => 200 + (i - (n - 1) / 2) * gap;

/** Grades 1-2: wagons or flags with a repeating part; the last one is empty. */
function pictureGame(p: Play, grade: number): Game {
  const { st, q, ctx } = p;
  table(st, grade === 1 ? '#cdeafb' : '#fdeccd');
  const strip = q.strip!, n = strip.length, w = Math.min(56, 388 / n), k = Math.min(0.82, w / 52);
  let slot: Piece | undefined;
  if (grade === 2) st.el('path', { d: 'M6 82 Q200 130 394 82', fill: 'none', stroke: '#8a5a34', 'stroke-width': 3 });
  strip.forEach((s, i) => {
    const x = rowX(i, n, w), last = i === n - 1;
    const y = grade === 1 ? 127 : 102 + Math.sin((i + 0.5) / n * Math.PI) * 22;
    const holder = st.g(x, y);
    holder.dataset.role = 'strip-item';
    if (grade === 1) {
      box(st, -w / 2 + 2, -23, w - 4, 46, last ? '#fffdf7' : '#f6b45e', holder);
      dot(st, -w / 4, 28, INK, holder, 6);
      dot(st, w / 4, 28, INK, holder, 6);
    } else {
      st.el('path', { d: `M${-w / 2 + 2} -18 H${w / 2 - 2} L0 38Z`, fill: last ? '#fff' : '#fdeccd', stroke: INK, 'stroke-width': 2 }, cut(st, holder));
    }
    if (last) { slot = st.g(0, 0, holder); word(st, 0, 7, '?', 22, slot); }
    else fruit(st, 0, 0, s, holder, k);
  });
  if (grade === 1) st.el('path', { d: 'M0 164 H400', stroke: INK, 'stroke-width': 4 });
  const ch = chooser(ctx, key => { slot!.replaceChildren(); fruit(st, 0, 0, key, slot!, k); });
  q.options.forEach((o, i) => choice(p, ch, o, rowX(i, q.options.length, 76), 240, 68, 60, g => { paperCard(st, g, 56, 48); fruit(st, 0, 0, o, g); }));
  p.say('Tap the picture that comes next.');
  return cardGame(st, ch, q.target);
}
/** Grade 1: does every one of the n balls get a partner? */
function partyGame(p: Play): Game {
  const { st, q, ctx } = p, n = q.num!;
  table(st);
  chalk(st, 52, 64, String(n));
  const balls = Array.from({ length: n }, (_, i) => {
    const o = st.g(112 + (i % 7) * 42, 66 + Math.floor(i / 7) * 34);
    dot(st, 0, 0, '#5aaef0', cut(st, o), 13);
    return o;
  });
  // Once a box is picked, the balls line up in pairs so the child can see them.
  const ch = chooser(ctx, () => balls.forEach((o, i) => {
    const pair = Math.floor(i / 2);
    void st.go(o, 116 + (pair % 5) * 58 + (i % 2) * 20, 76 + Math.floor(pair / 5) * 44, { ms: 500 });
  }));
  ([['even', 'Even: all pairs', 152, 2], ['odd', 'Odd: one left', 316, 1]] as const).forEach(([k, label, x, dots]) => choice(p, ch, k, x, 236, 160, 86, o => {
    paperCard(st, o, 148, 76);
    dot(st, dots === 2 ? -13 : 0, -13, '#5aaef0', o, 10);
    if (dots === 2) dot(st, 13, -13, '#5aaef0', o, 10);
    word(st, 0, 26, label, 15, o);
  }));
  p.say('Tap a box.');
  return cardGame(st, ch, q.target);
}
/** Grade 1: stones in a pond, counting every other number. */
function stoneGame(p: Play): Game {
  const { st, q, ctx } = p;
  table(st, '#cdeafb');
  let last: SVGElement | undefined;
  q.seq!.forEach((v, i) => {
    const hole = i === q.hole, o = st.g(56 + i * 96, 130);
    st.el('ellipse', { rx: 36, ry: 24, fill: hole ? '#fffdf7' : '#ffd766', stroke: INK, 'stroke-width': 2.5 }, cut(st, o));
    const t = word(st, 0, 8, hole ? '?' : v, 22, o);
    if (hole) last = t;
  });
  const ch = chooser(ctx, k => { last!.textContent = k; });
  q.options.forEach((o, i) => textChoice(p, ch, o, rowX(i, q.options.length, 82) + 15, 224));
  p.say('Tap the next number.');
  return cardGame(st, ch, q.target);
}
/** Grade 1: balloons. */
function balloonGame(p: Play): Game {
  const { st, q, ctx } = p;
  table(st, '#e3f1da');
  const ch = chooser(ctx);
  q.options.forEach((o, i) => choice(p, ch, o, rowX(i, q.options.length, 92), 130 + (i % 2) * 46, 80, 100, g => {
    const b = st.el('g', { class: 'mi-bob' }, g), c = cut(st, b);
    st.el('path', { d: 'M0 26 q8 12 -2 22', fill: 'none', stroke: INK, 'stroke-width': 2 }, c);
    st.el('ellipse', { cy: -8, rx: 30, ry: 36, fill: ['#f0a08a', '#ffd766', '#cdeafb', '#c9b8f4'][i % 4], stroke: INK, 'stroke-width': 2.5 }, c);
    word(st, 0, 0, o, 24, b);
  }));
  p.say('Tap a balloon.');
  return cardGame(st, ch, q.target);
}
/** Grade 2: post the letter into the odd or even box. */
function postGame(p: Play): Game {
  const { st, q, ctx } = p;
  table(st, '#cdeafb');
  const letter = st.g(200, 82);
  box(st, -40, -26, 80, 52, '#fffdf7', letter);
  word(st, 0, 9, q.num!, 26, letter);
  const ch = chooser(ctx, k => { void st.go(letter, k === 'odd' ? 140 : 300, 128, { ms: 500 }); });
  ([['odd', 140, '#f0a08a'], ['even', 300, '#9fd57a']] as const).forEach(([k, x, c]) => choice(p, ch, k, x, 200, 130, 100, o => {
    box(st, -52, -40, 104, 88, c, o);
    box(st, -32, -28, 64, 10, INK, o, 4);
    word(st, 0, 24, k, 24, o);
  }));
  p.say('Post the letter.');
  return cardGame(st, ch, q.target);
}
/** Grades 2-3, which number is odd or even: tickets for the panda. */
function ticketGame(p: Play): Game {
  const { st, q, ctx } = p;
  table(st);
  pet(st, 'Panda', 200, 140, 0.34);
  word(st, 200, 62, `I only take ${q.prompt.includes('even') ? 'even' : 'odd'} tickets.`, 19);
  const ch = chooser(ctx);
  q.options.forEach((o, i) => textChoice(p, ch, o, rowX(i, q.options.length, 84), 220, 78, 66, 24));
  p.say('Tap a ticket.');
  return cardGame(st, ch, q.target);
}
/** Grade 2: a train of numbers with one wagon empty. */
function trainGame(p: Play): Game {
  const { st, q, ctx } = p;
  table(st, '#e3f1da');
  let slot: SVGElement | undefined;
  st.el('path', { d: 'M0 160 H400', stroke: INK, 'stroke-width': 4 });
  q.seq!.forEach((v, i) => {
    const x = rowX(i, q.seq!.length, 76), hole = i === q.hole;
    box(st, x - 34, 100, 68, 48, hole ? '#fffdf7' : '#f6b45e');
    dot(st, x - 18, 152, INK, st.svg);
    dot(st, x + 18, 152, INK, st.svg);
    const t = word(st, x, 133, hole ? '?' : v, 23);
    if (hole) slot = t;
  });
  const ch = chooser(ctx, k => { slot!.textContent = k; });
  q.options.forEach((o, i) => textChoice(p, ch, o, rowX(i, q.options.length, 82) + 15, 230));
  p.say('Tap the number for the empty wagon.');
  return cardGame(st, ch, q.target);
}
/** Grade 2: numbers on steps; pick the sign that tells the rule. */
function signGame(p: Play): Game {
  const { st, q, ctx } = p;
  table(st);
  q.seq!.forEach((v, i) => {
    const x = 56 + i * 96, y = q.down ? 70 + i * 22 : 136 - i * 22;
    box(st, x - 34, y, 68, 40);
    word(st, x, y + 27, v, 21);
  });
  const ch = chooser(ctx);
  q.options.forEach((o, i) => textChoice(p, ch, o, (i % 2) * 150 + 148, 212 + Math.floor(i / 2) * 56, 144, 52, 19));
  p.say('Tap a sign.');
  return cardGame(st, ch, q.target);
}
/** Grade 3: switch on the odd or the even lamp. */
function lampGame(p: Play): Game {
  const { st, q, ctx } = p;
  table(st, '#cdeafb');
  box(st, 130, 66, 140, 70);
  word(st, 200, 116, q.num!, 44);
  const bulbs: Record<string, SVGElement> = {};
  const ch = chooser(ctx, k => { for (const key in bulbs) bulbs[key].setAttribute('fill', key === k ? '#ffcf3f' : '#ffe9a8'); });
  ([['odd', 140], ['even', 290]] as const).forEach(([k, x]) => choice(p, ch, k, x, 210, 120, 100, o => {
    bulbs[k] = st.el('circle', { cy: -14, r: 28, fill: '#ffe9a8', stroke: INK, 'stroke-width': 2.5 }, cut(st, o));
    box(st, -12, 12, 24, 14, '#c9d3da', o, 4);
    word(st, 0, 46, k, 20, o);
  }));
  p.say('Switch on a lamp.');
  return cardGame(st, ch, q.target);
}
/** Grade 3: big number cards. */
function bigCardGame(p: Play): Game {
  const { st, q, ctx } = p;
  table(st);
  const ch = chooser(ctx);
  q.options.forEach((o, i) => textChoice(p, ch, o, rowX(i, q.options.length, 92), 160 + (i % 2) * 40, 84, 70, 25));
  p.say('Tap a number.');
  return cardGame(st, ch, q.target);
}
/** A number built with minus and plus on tens and ones. */
function builder({ st, ctx, locked }: Play, y: number): Game & { set(v: number): void } {
  let v = 0;
  const out = word(st, 200, y + 8, '0', 30);
  out.dataset.role = 'built';
  const set = (n: number) => { v = n; out.textContent = String(v); };
  const add = (d: number) => {
    if (locked()) return;
    set(Math.max(0, Math.min(999, v + d)));
    ctx.sfx.tick();
  };
  stepper(st, 112, y, 'Ten', d => add(d * 10), 34);
  stepper(st, 300, y, 'One', add, 34);
  word(st, 112, y + 42, 'tens', 15);
  word(st, 300, y + 42, 'ones', 15);
  return { set, answer: () => (v ? String(v) : null), solve: () => {} };
}
function unknownGame(p: Play): Game {
  const { st, q } = p;
  table(st);
  const [, sym, rest] = q.prompt.match(/^(\S+) ([+−] \d+ = \d+)\./)!;
  box(st, 60, 80, 280, 66);
  fruit(st, 106, 113, sym);
  word(st, 218, 124, rest, 32);
  const b = builder(p, 200);
  p.say('Build the hidden number.');
  return { answer: b.answer, solve: () => b.set(Number(q.target)) };
}
function floorGame(p: Play): Game {
  const { st, q } = p;
  table(st, '#cdeafb');
  q.seq!.forEach((v, i) => {
    const x = rowX(i, q.seq!.length, 76), hole = i === q.hole;
    box(st, x - 34, 72, 68, 48, hole ? '#fffdf7' : '#ffd766');
    word(st, x, 104, hole ? '?' : v, 23);
  });
  const b = builder(p, 194);
  p.say('Build the missing number.');
  return { answer: b.answer, solve: () => b.set(Number(q.target)) };
}
function ruleGame(p: Play): Game {
  const { st, q, ctx, locked } = p;
  table(st);
  q.seq!.forEach((v, i) => { box(st, 20 + i * 94, 66, 78, 46); word(st, 59 + i * 94, 97, v, 23); });
  let way: string | null = null, n = 1;
  const ch = chooser(ctx, k => { way = k; });
  (['add', 'take away'] as const).forEach((k, i) => textChoice(p, ch, k, 120 + i * 160, 156, 140, 54, 20));
  const out = word(st, 200, 234, '1', 34);
  const show = () => { out.textContent = String(n); };
  stepper(st, 200, 224, 'Rule number', d => {
    if (locked()) return;
    n = Math.max(1, Math.min(10, n + d));
    ctx.sfx.tick();
    show();
  }, 70);
  p.say('Make the rule.');
  return {
    answer: () => (way ? `${way} ${n}` : null),
    solve: () => {
      const [, k, num] = q.target.match(/^(.*) (\d+)$/)!;
      st.svg.querySelector(`[aria-label="${k}"]`)?.dispatchEvent(new Event('click'));
      n = Number(num);
      show();
    },
  };
}
function towerGame(p: Play): Game {
  const { st, q, ctx, locked } = p;
  table(st, '#e3f1da');
  q.strip!.slice(0, -1).forEach((s, i) => {
    blocks(st, 56 + i * 90, 178, [...s].length, st.svg);
    word(st, 56 + i * 90, 214, `Pattern ${i + 1}`, 14);
  });
  word(st, 326, 214, 'Pattern 4', 14);
  let k = 0;
  const area = st.el('g');
  const draw = () => { area.replaceChildren(); blocks(st, 326, 178, k, area); if (!k) word(st, 326, 186, '?', 26, area); };
  draw();
  stepper(st, 326, 260, 'Block', d => {
    if (locked()) return;
    k = Math.max(0, Math.min(20, k + d));
    ctx.sfx.tick();
    draw();
  }, 38);
  p.say('Build pattern 4.');
  return { answer: () => (k ? String(k) : null), solve: () => { k = Number(q.target); draw(); } };
}

function makeGame(p: Play, grade: number): Game {
  switch (p.q.kind) {
    case 'picture': return pictureGame(p, grade);
    case 'parity': return grade === 1 ? partyGame(p) : grade === 2 ? postGame(p) : lampGame(p);
    case 'whichParity': return grade === 1 ? balloonGame(p) : grade === 2 ? ticketGame(p) : bigCardGame(p);
    case 'everyOther': return stoneGame(p);
    case 'next':
    case 'missing': return grade === 2 ? trainGame(p) : floorGame(p);
    case 'rule': return grade === 2 ? signGame(p) : ruleGame(p);
    case 'unknown': return unknownGame(p);
    case 'spatial': return towerGame(p);
  }
}

function buildGame(el: HTMLElement, q: PatternQuestion, ctx: ToyContext, note?: HTMLElement) {
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const say: Say = text => { out.textContent = text; }; // Challenge never speaks on its own
  const lock = { on: false };
  const game = makeGame({ st, ctx, q, say, locked: () => lock.on }, Math.min(ctx.stage, 3));
  const pip = guide(st);
  const root = h('div', { class: 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, st.root, note ?? out);
  el.append(root);
  return { st, game, say, pip, lock, root, destroy: () => { st.destroy(); root.remove(); } };
}

export function gameChallenge(el: HTMLElement, q: PatternQuestion, ctx: ToyContext): ChallengeView<string | null> {
  let page = buildGame(el, q, ctx);
  return {
    // Check calls this: the scene then reacts to what the child chose.
    getAnswer: () => {
      const a = page.game.answer();
      if (a === null) return a;
      const { st, pip, say, lock } = page;
      lock.on = true;
      if (a === q.target) {
        st.win(200, 110, pip);
        say('Yes! Well done.');
      } else {
        shake(st, st.root);
        sad(st, pip);
        say('Look again and try once more.');
        void st.wait(1800).then(() => { if (st.alive()) lock.on = false; });
      }
      return a;
    },
    hasAnswer: () => page.game.answer() !== null,
    reset: () => { page.destroy(); page = buildGame(el, q, ctx); },
    destroy: () => page.destroy(),
  };
}

// ---------- "Show me" ----------
export async function gameDemonstrate(el: HTMLElement, q: PatternQuestion, ctx: ToyContext): Promise<View> {
  const note = h('p', { class: 'text-center font-display text-lg font-bold text-emerald-700 w-full', role: 'demo-result', text: q.note });
  note.style.visibility = 'hidden';
  const page = buildGame(el, q, ctx, note);
  page.st.root.style.pointerEvents = 'none'; // pictures are buttons, so the page stops listening
  const view: View = { destroy: page.destroy };
  const nar = narrator(ctx, () => page.root.isConnected); // removed (self or any ancestor) mid-way: stop cleanly
  nar.speak(spoken(q.tip));
  if (!await nar.beat()) return view;
  page.game.solve();
  ctx.sfx.tick();
  nar.speak(spoken(`The answer is ${q.target}.`));
  if (!await nar.beat()) return view;
  note.style.visibility = 'visible';
  highlight(note);
  nar.speak(spoken(q.note));
  await nar.beat();
  return view;
}
