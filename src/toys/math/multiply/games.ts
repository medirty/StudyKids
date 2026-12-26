// Grade 2 "bakery" and grade 3 "chocolate" (Times Tables).
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { MultiplyQuestion } from '../../../packs/math/multiply';
import { button, h } from '../../../ui/dom';
import { isArray } from './kinds';

const BOX_SIZES = [2, 5, 10];
const TRAY = 10; // the tray is 10 x 10
const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg';
const GREEN = 'bg-emerald-700 text-white text-lg';

const card = (...children: HTMLElement[]) =>
  h('div', { class: 'flex flex-col gap-3 w-full min-w-0 max-w-[640px] mx-auto' }, ...children);
const askLine = (text: string) => h('p', { class: 'text-center font-display font-bold text-xl', text });
const pair = (...buttons: HTMLElement[]) => h('div', { class: 'grid grid-cols-2 gap-2' }, ...buttons);
const sumLine = () => h('p', { class: 'text-center font-display font-bold text-2xl min-h-8 break-words', role: 'sum' });
const sayBox = () => {
  const p = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'say' });
  p.setAttribute('aria-live', 'polite');
  return p;
};
const readOut = (ctx: ToyContext, text: string) => {
  if (ctx.autoRead) void ctx.speech.speak(text.replace(/×/g, ' times ').replace(/=/g, ' equals ')).catch(() => {});
};

// ---- bakery ----
export function bakeryExplore(el: HTMLElement, ctx: ToyContext): View {
  let size = 5;
  let boxes = 2;
  const shelf = h('div', { class: 'tt-shelf', role: 'shelf' });
  const sum = sumLine();
  const say = sayBox();
  const sizes = BOX_SIZES.map(n => {
    const b = button(`${n} in a box`, () => { size = n; change(); }, `${PLAIN} tt-choice !px-1`, 'size');
    b.dataset.size = String(n);
    return b;
  });
  const less = button('Take a box', () => { boxes--; change(); }, PLAIN, 'box-less');
  const more = button('Add a box', () => { boxes++; change(); }, GREEN, 'box-more');

  const draw = () => {
    sizes.forEach((b, i) => b.setAttribute('aria-pressed', String(BOX_SIZES[i] === size)));
    shelf.replaceChildren(...Array.from({ length: boxes }, () => {
      const box = h('div', { class: 'tt-box', role: 'box' }, ...Array.from({ length: size }, () => h('span', { text: '🍪' })));
      box.style.gridTemplateColumns = `repeat(${size === 2 ? 2 : 5}, 1fr)`;
      return box;
    }));
    sum.textContent = boxes ? `${Array(boxes).fill(size).join(' + ')} = ${boxes * size}` : '';
    say.textContent = boxes ? `${boxes} ${boxes === 1 ? 'box' : 'boxes'} of ${size}. ${boxes} × ${size} = ${boxes * size}` : 'Add a box.';
    less.disabled = boxes <= 0;
    more.disabled = boxes >= TRAY;
  };
  const change = () => { draw(); ctx.sfx.tick(); readOut(ctx, say.textContent!); };

  draw();
  const root = card(askLine('Fill the boxes. Watch the cookies add up!'),
    h('div', { class: 'grid grid-cols-3 gap-2' }, ...sizes), shelf, sum, pair(less, more), say);
  el.append(root);
  return { destroy: () => root.remove() };
}

/** Build the order on the tray (a rows of b, or turned), then count the cookies and type the number. */
export function bakeryChallenge(el: HTMLElement, q: MultiplyQuestion, ctx: ToyContext): ChallengeView<number | null> {
  const { a, b } = q as { a: number; b: number }; // grade 2 questions are always a rows of b
  let rows = 0;
  let cols = 0;
  let digits = '';
  let counting = false;

  const say = sayBox();
  say.textContent = 'Tap or drag on the tray.';
  const tray = h('div', { class: 'tt-tray', role: 'tray' });
  const paintTray = () => cells.forEach((c, i) => {
    const on = Math.floor(i / TRAY) < rows && i % TRAY < cols;
    c.classList.toggle('on', on);
    c.textContent = on ? '🍪' : '';
  });
  const fill = (i: number) => {
    const r = Math.floor(i / TRAY) + 1;
    const c = (i % TRAY) + 1;
    if (counting || (r === rows && c === cols)) return;
    rows = r;
    cols = c;
    paintTray();
    say.textContent = `${rows} rows of ${cols}`;
    ctx.sfx.tick();
  };
  const cells = Array.from({ length: TRAY * TRAY }, (_, i) => {
    const c = h('button', { class: 'tt-cell', role: 'cell', attrs: { 'data-i': String(i), 'aria-label': `Row ${Math.floor(i / TRAY) + 1}, column ${(i % TRAY) + 1}` } });
    c.type = 'button';
    c.addEventListener('click', () => fill(i));
    return c;
  });
  tray.append(...cells);
  // A finger keeps sending events to the cell it started on, so look up the cell under it.
  tray.addEventListener('pointermove', e => {
    if (!e.buttons) return;
    const i = (document.elementFromPoint?.(e.clientX, e.clientY) as HTMLElement | null)?.dataset.i;
    if (i !== undefined) fill(Number(i));
  });

  const answer = h('div', { class: 'font-display text-5xl font-bold text-coral leading-none text-center min-h-12', role: 'answer', text: '?' });
  const press = (k: string) => {
    if (!counting) return;
    if (k === 'back') digits = digits.slice(0, -1);
    else if (digits.length < 3) digits = digits === '0' ? k : digits + k;
    answer.textContent = digits === '' ? '?' : digits;
    ctx.sfx.tick();
  };
  const pad = h('div', { class: 'grid grid-cols-3 gap-2 w-full max-w-[280px] mx-auto' },
    ...['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'back'].map(k => {
      const key = button(k === 'back' ? '⌫' : k, () => press(k), `bg-sky-100 text-sky-900 border-2 border-sky-200 text-2xl${k === '0' ? ' col-span-2' : ''}`, 'pad-key');
      key.dataset.key = k;
      if (k === 'back') key.setAttribute('aria-label', 'Delete last digit');
      return key;
    }));
  const count = h('div', { class: 'flex flex-col gap-2', role: 'count' }, askLine('How many cookies?'), answer, pad);
  count.hidden = true;

  const bake = button('Bake', () => {
    if ((rows === a && cols === b) || (rows === b && cols === a)) {
      counting = true;
      count.hidden = false;
      bake.hidden = true;
      say.textContent = 'The tray is ready. Now count them.';
    } else say.textContent = 'Look at the order again. How many rows? How many in each row?';
    readOut(ctx, say.textContent);
  }, GREEN, 'bake');

  const onKey = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[0-9]$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') press('back');
  };
  document.addEventListener('keydown', onKey);

  const root = card(askLine(`Order: ${a} × ${b}. Make ${a} rows of ${b}.`), tray, say, bake, count);
  el.append(root);
  return {
    getAnswer: () => (digits === '' ? null : Number(digits)),
    hasAnswer: () => digits !== '',
    reset: () => { digits = ''; answer.textContent = '?'; },
    destroy: () => { document.removeEventListener('keydown', onKey); root.remove(); },
  };
}

// ---- chocolate ----
function createBar(rows: number, cols: number) {
  let r = rows;
  let c = cols;
  let cut = false;
  const root = h('div', { class: 'tt-bar', role: 'bar' });
  const piece = (w: number) => {
    const p = h('div', { class: 'tt-piece' }, ...Array.from({ length: r * w }, () => h('i', { role: 'square' })));
    p.style.gridTemplateColumns = `repeat(${w}, auto)`;
    return p;
  };
  const part = () => Math.min(5, c - 1); // where "Break it" cuts
  const draw = () => {
    cut = cut && c > 1;
    root.classList.toggle('cut', cut);
    root.replaceChildren(...(cut ? [piece(part()), piece(c - part())] : [piece(c)]));
  };
  draw();
  return {
    root,
    get rows() { return r; },
    get cols() { return c; },
    get cut() { return cut; },
    part,
    addRows(d: number) { r = Math.min(TRAY, Math.max(1, r + d)); draw(); },
    turn() { [r, c] = [c, r]; cut = false; draw(); },
    split() { cut = !cut; draw(); },
  };
}

const chocolateTable = (bar: HTMLElement) => h('div', { class: 'tt-table' }, bar);

export function chocolateExplore(el: HTMLElement, ctx: ToyContext): View {
  const bar = createBar(3, 7);
  const sum = sumLine();
  const say = sayBox();
  const less = button('Take a row', () => change(() => bar.addRows(-1), () => `One row less: count back ${bar.cols}.`), PLAIN, 'row-less');
  const more = button('Add a row', () => change(() => bar.addRows(1), () => `One more row: count on ${bar.cols}.`), PLAIN, 'row-more');
  const turn = button('Turn it', () => change(() => bar.turn(),
    () => `Turned! ${bar.rows} × ${bar.cols} has the same pieces as ${bar.cols} × ${bar.rows}.`), PLAIN, 'turn');
  const cut = button('Break it', () => change(() => bar.split(), () => (bar.cut ? 'Two small parts make the whole bar.' : '')), GREEN, 'break');

  const draw = () => {
    const { rows: r, cols: c } = bar;
    const p = bar.part();
    sum.textContent = bar.cut ? `${r} × ${p} + ${r} × ${c - p} = ${r * p} + ${r * (c - p)} = ${r * c}` : `${r} × ${c} = ${r * c}`;
    cut.textContent = bar.cut ? 'Join it' : 'Break it';
    cut.disabled = c < 2;
    less.disabled = r <= 1;
    more.disabled = r >= TRAY;
  };
  const change = (act: () => void, words: () => string) => {
    act();
    draw();
    say.textContent = words();
    ctx.sfx.tick();
    readOut(ctx, say.textContent || sum.textContent!);
  };

  draw();
  const root = card(askLine('Turn it or break it. Is it still the same?'), chocolateTable(bar.root), sum, pair(less, more), pair(turn, cut), say);
  el.append(root);
  return { destroy: () => root.remove() };
}

/** Number lock: the chest opens when Check finds the right number on the wheels. */
export function chocolateChallenge(el: HTMLElement, q: MultiplyQuestion, ctx: ToyContext): ChallengeView<number | null> {
  // The same bar as Explore, without the sum under it. "Count on" questions have no bar.
  const sizes = isArray(q) ? [q.a, q.b] : q.prompt.match(/^(\d+) × (\d+) =/)?.slice(1).map(Number);
  const tools: HTMLElement[] = [];
  if (sizes) {
    const bar = createBar(sizes[0], sizes[1]);
    const cut = button('Break it', () => { bar.split(); cut.textContent = bar.cut ? 'Join it' : 'Break it'; ctx.sfx.tick(); }, PLAIN, 'break');
    const turn = button('Turn it', () => { bar.turn(); cut.textContent = 'Break it'; ctx.sfx.tick(); }, PLAIN, 'turn');
    tools.push(chocolateTable(bar.root), pair(turn, cut));
  }

  const chest = h('div', { class: 'text-6xl leading-none', role: 'chest', text: '🔒' });
  let digits = [0, 0, 0];
  let touched = false;
  const outputs = digits.map(() => h('output', { class: 'tt-digit', text: '0' }));
  const paint = () => outputs.forEach((o, i) => { o.textContent = String(digits[i]); });
  const wheels = h('div', { class: 'grid grid-cols-3 gap-2' }, ...['hundreds', 'tens', 'ones'].map((name, i) => {
    const step = (d: number) => () => {
      digits[i] = (digits[i] + d + 10) % 10;
      touched = true;
      chest.textContent = '🔒';
      paint();
      ctx.sfx.tick();
    };
    const up = button('▲', step(1), PLAIN, `${name}-up`);
    const down = button('▼', step(-1), PLAIN, `${name}-down`);
    up.setAttribute('aria-label', `${name} up`);
    down.setAttribute('aria-label', `${name} down`);
    return h('div', { class: 'flex flex-col gap-1.5 text-center w-[76px]' }, up, outputs[i], down);
  }));

  const hint = h('p', { class: 'text-center font-display font-bold text-slate-600', text: 'Turn the wheels to your answer. For 8, show 008.' });
  const root = card(askLine('Open the chocolate box!'), ...tools,
    h('div', { class: 'tt-lock' }, chest, wheels), hint);
  el.append(root);

  return {
    // Check calls this: the chest shows the chocolate only for the right number.
    getAnswer: () => {
      if (!touched) return null;
      const n = Number(digits.join(''));
      chest.textContent = n === q.answer ? '🍫' : '🔒';
      return n;
    },
    hasAnswer: () => touched,
    reset: () => { digits = [0, 0, 0]; touched = false; chest.textContent = '🔒'; paint(); },
    destroy: () => root.remove(),
  };
}
