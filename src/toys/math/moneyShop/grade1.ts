// Grade 1 in mode main (approved mockup phase2-mode-main-money.html): the stall takes the shape of the
// screen. Every drawing is made again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { MoneyQuestion } from '../../../packs/math/moneyShop';
import { button, h } from '../../../ui/dom';
import { box, boxTap, cut, word } from '../count20/scenes';
import { friend, L } from '../measureIt/art';
import { fitted } from '../measureIt/grade1';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { CURRENCIES, CURRENCY_IDS, getCurrency, money, setCurrency } from './money';
import { coin, coinButton, noun, WALLET } from './scenes';

const INK = '#3a2a24';

type Page = Parameters<Parameters<typeof fitted>[1]>[0];

const inner = (o: Element) => o.lastElementChild!;
const hop = (st: Stage2D, e: Element, y = 16) => st.play(e, [{ translate: '0 0' }, { translate: `0 -${y}px` }, { translate: '0 0' }], { duration: 340 });
const shake = (st: Stage2D, e: Element) => st.play(e, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 320 });

/** A paper card with a number on it. */
function sign(st: Stage2D, x: number, y: number, w: number, ht: number, text: string, size: number, parent: Element, role: string) {
  const o = st.g(x, y, parent), b = st.el('g', {}, o);
  box(st, -w / 2, -ht / 2, w, ht, '#fffdf7', b);
  const t = word(st, 0, size * 0.35, text, size, b, '#d8423a');
  t.dataset.role = role;
  return { set(v: string) { t.textContent = v; st.play(b, [{ scale: '1.15' }, { scale: '1' }], { duration: 220 }); } };
}

/** The market stall out to the edges of the screen, with its wooden counter from `top` down. */
export function backdrop(st: Stage2D, p: Page, top: number) {
  const { W, H } = p;
  st.el('rect', { ...p.all, fill: '#dff0f7' });
  st.piece(`<path d="M-400 ${H + 400} V${top - 70} ` + Array.from({ length: Math.ceil((W + 800) / 200) }, (_, i) => `q100 ${i % 2 ? -46 : -16} 200 0`).join(' ') + `V${H + 400}Z" fill="#cfe8b8" ${L}/>`, 60);
  for (let i = -1; i * 46 < W + 46; i++) st.el('path', { d: `M${i * 46} -900 H${i * 46 + 46} V20 A23 14 0 0 1 ${i * 46} 20Z`, fill: i % 2 ? '#fffdf7' : '#f58b84', stroke: INK, 'stroke-width': 1.8 });
  st.el('rect', { ...p.all, fill: '#fffaf0', opacity: 0.4 });
  box(st, -900, top, W + 1800, H + 900, '#d9a25f', st.svg, 10);
  st.el('path', { d: `M-900 ${top + 14} H${W + 900}`, stroke: '#8a5a34', 'stroke-width': 2, opacity: 0.5 });
}

/**
 * The stall reaches the edges of the screen; one layer of lw x lh sits on it as large as it fits.
 * The left side (wide) or the bottom (upright) is kept free for Hoho.
 */
function scene(st: Stage2D, p: Page, lw: number, lh: number, counterAt: number) {
  const { W, H, tall } = p;
  const y0 = tall ? 34 : 30, y1 = tall ? H - 62 : H - 6;
  // Centred on the screen; a bit above the middle of the page, as the header pushes the page down.
  const fit = (side: number) => {
    const s = Math.min((W - 2 * side) / lw, (y1 - y0) / lh);
    return { s, tx: (W - lw * s) / 2, ty: y0 + (y1 - y0 - lh * s) * 0.35 };
  };
  let { s, tx, ty } = fit(tall ? 6 : 14);
  // A wide layer that reaches down to Hoho leaves the same room on both sides.
  if (!tall && ty + lh * s > H - 92) ({ s, tx, ty } = fit(104));
  const top = ty + counterAt * s;
  backdrop(st, p, top);
  return st.el('g', { transform: `translate(${tx} ${ty}) scale(${s})` });
}
const guide = (st: Stage2D, p: Page) => st.hohoAt(p.tall ? 50 : 54, p.H - 8, p.tall ? 0.6 : 0.75);

// ---------- Explore: the piggy bank ----------
const PIG = `<path d="M-46 30 V46 H-30 V34Z M30 34 V46 H46 V30Z" fill="#ef8f9c" ${L}/><ellipse rx="62" ry="44" fill="#ffb3c1" ${L}/><path d="M-48 -28 L-52 -54 L-28 -40Z" fill="#ffb3c1" ${L}/><ellipse cx="-46" cy="6" rx="19" ry="15" fill="#ef8f9c" ${L}/><circle cx="-52" cy="6" r="3.5" fill="${INK}"/><circle cx="-40" cy="6" r="3.5" fill="${INK}"/><ellipse cx="-32" cy="-18" rx="3.6" ry="4.8" fill="${INK}"/><rect x="-2" y="-45" width="34" height="7" rx="3" fill="${INK}"/><path d="M62 -4 q16 -6 8 -16 q-8 -4 -6 6" fill="none" ${L}/>`;

/** Tap money: it drops into the piggy bank and is named. */
export function grade1Explore(el: HTMLElement, ctx: ToyContext): View {
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'mi-page' });
  let cur = getCurrency(), last: number | null = null, busy = false, run = 0;
  let st: Stage2D | undefined;
  const speak = (text: string) => { out.textContent = text; if (ctx.autoRead) void ctx.speech.speak(text).catch(() => {}); };
  const tabs = CURRENCY_IDS.map(id => {
    const b = button(`${CURRENCIES[id].flag} ${CURRENCIES[id].label}`, () => { cur = id; setCurrency(id); last = null; ctx.sfx.tick(); show(); },
      'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2', 'currency');
    b.dataset.id = id;
    return b;
  });
  function show() {
    st?.destroy();
    const page = st = createStage();
    holder.replaceChildren(page.root);
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(CURRENCY_IDS[i] === cur)));
    fitted(page, p => {
      // Drawn again: a coin still in the air belongs to the old picture.
      run++;
      busy = false;
      const layer = p.tall ? scene(page, p, 388, 460, 232) : scene(page, p, 600, 270, 236);
      const [px, py] = p.tall ? [194, 82] : [120, 88];
      const pig = page.g(px, py, layer), b = cut(page, pig);
      page.place(pig, px, py, 0, 1.3);
      b.innerHTML = PIG;
      const total = sign(page, px, p.tall ? 190 : 196, 200, 46, last === null ? '?' : money(cur, last), 28, layer, 'tray-total');
      guide(page, p);
      WALLET[cur][1].forEach((v, i) => {
        const top = i < 4, col = top ? i : i - 4;
        const x = p.tall ? (top ? 50 : 98) + col * 96 : (top ? 284 : 330) + col * 92;
        const y = p.tall ? (top ? 292 : 398) : (top ? 82 : 180);
        const c: Piece = coin(page, cur, v, x, y, 'wallet-item', layer, p.tall ? 1.45 : 1.35);
        coinButton(page, c, noun(cur, v), async () => {
          if (busy) return;
          busy = true;
          const mine = run, alive = () => mine === run && page.alive();
          hop(page, inner(c), 14);
          const fly = coin(page, cur, v, x, y, 'flying', layer, 1.45);
          fly.style.pointerEvents = 'none';
          await page.go(fly, px + 14, py - 74, { ms: 520, s: 1.8 });
          if (!alive()) return;
          last = v;
          total.set(money(cur, v));
          speak(`${noun(cur, v)}.`);
          await page.wait(700);
          if (!alive()) return;
          await page.go(fly, px + 14, py - 42, { ms: 300, s: 0.4, ease: 'ease-in' });
          fly.remove();
          hop(page, b, 12);
          ctx.sfx.tick();
          busy = false;
        });
      });
    });
  }
  const tabRow = h('div', { class: 'mi-tabs grid gap-2' }, ...tabs);
  tabRow.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
  const explore = h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, tabRow, holder, out, h('div', { class: 'mi-tools' }));
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, explore);
  el.append(root);
  out.textContent = 'Tap money. Feed the piggy!';
  show();
  return { destroy: () => { st?.destroy(); root.remove(); } };
}

// ---------- Challenge: find the money Cat wants, or read the big coin ----------
interface Game { chosen: number | null; busy: boolean; tick: () => void }
interface Scene { react(ok: boolean): Promise<void>; hoho: ReturnType<typeof guide> }

function findScene(st: Stage2D, p: Page, q: MoneyQuestion, game: Game): Scene {
  const layer = p.tall ? scene(st, p, 388, 440, 205) : scene(st, p, 600, 270, 236);
  const hoho = guide(st, p);
  const cx = p.tall ? 194 : 124;
  sign(st, cx, p.tall ? 36 : 40, 210, 60, money(q.currency, q.answer), 36, layer, 'wanted');
  const cat = st.g(cx, p.tall ? 190 : 232, layer), cb = cut(st, cat);
  cb.innerHTML = `<g transform="scale(${p.tall ? 2.1 : 2.5})">${friend('Cat', 'calm', 0.34)}</g>`;
  const coins: Piece[] = q.options.map((v, i) => {
    const x = (p.tall ? [100, 288] : [342, 508])[i % 2], y = (p.tall ? [268, 378] : [80, 188])[Math.floor(i / 2)];
    const c = coin(st, q.currency, v, x, y, 'option', layer, p.tall ? 1.85 : 1.75);
    inner(c).setAttribute('data-role', 'option-piece');
    c.setAttribute('aria-pressed', String(game.chosen === v));
    return coinButton(st, c, noun(q.currency, v), () => {
      if (game.busy) return;
      game.chosen = v;
      coins.forEach(o => o.setAttribute('aria-pressed', String(o === c)));
      hop(st, inner(c), 12);
      game.tick();
    });
  });
  return {
    async react(ok) {
      const c = coins[q.options.indexOf(game.chosen!)];
      if (!ok) { shake(st, inner(c)); return; }
      await st.go(c, p.tall ? 194 : 200, p.tall ? 160 : 190, { ms: 600, s: 1.3 });
      if (st.alive()) hop(st, cb, 24);
    },
    hoho,
  };
}

function readScene(st: Stage2D, p: Page, q: MoneyQuestion, game: Game): Scene {
  const layer = p.tall ? scene(st, p, 388, 440, 236) : scene(st, p, 600, 270, 236);
  const hoho = guide(st, p);
  const big = coin(st, q.currency, q.items[0], p.tall ? 194 : 148, p.tall ? 116 : 134, 'shown-item', layer, p.tall ? 3.8 : 3.6);
  st.loop(inner(big), [{ rotate: '-5deg' }, { rotate: '5deg' }], 1400);
  const w = p.tall ? 168 : 132, ht = p.tall ? 76 : 92;
  const all: Piece[] = q.options.map((v, i) => {
    const o = st.g((p.tall ? [100, 288] : [368, 516])[i % 2], (p.tall ? [304, 396] : [82, 188])[Math.floor(i / 2)], layer);
    o.classList.add('ms-card');
    o.dataset.role = 'option';
    o.dataset.value = String(v);
    const b = cut(st, o, 'mi-bob');
    box(st, -w / 2, -ht / 2, w, ht, '#fffdf7', b);
    const label = money(q.currency, v, q.decimal);
    if (q.currency === 'rupiah') word(st, 0, -10, 'Rp', 18, b);
    word(st, 0, q.currency === 'rupiah' ? 22 : 11, label.replace(/^Rp /, ''), 30, b);
    o.setAttribute('aria-pressed', String(game.chosen === v));
    return boxTap(st, o, w, ht, label, () => {
      if (game.busy) return;
      game.chosen = v;
      all.forEach(x => x.setAttribute('aria-pressed', String(x === o)));
      game.tick();
    });
  });
  return { react: async ok => { hop(st, inner(big), ok ? 26 : 10); }, hoho };
}

// The scene never says which one is right: the question stands above it.
export function grade1Challenge(el: HTMLElement, q: MoneyQuestion, ctx: ToyContext): ChallengeView<number | null> {
  const build = () => {
    const st = createStage();
    const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
    el.append(root);
    const game: Game = { chosen: null, busy: false, tick: () => ctx.sfx.tick() };
    let page: Page, shown: Scene;
    fitted(st, p => { page = p; shown = (q.kind === 'find' ? findScene : readScene)(st, p, q, game); });
    return {
      game,
      async react(ok: boolean) {
        game.busy = true;
        const s = shown;
        await s.react(ok);
        if (!st.alive()) return;
        if (ok) return st.win(page.W / 2, page.H * 0.35, s.hoho);
        s.hoho.mood('hmm');
        await st.wait(1200);
        game.busy = false;
      },
      destroy: () => { st.destroy(); root.remove(); },
    };
  };
  let view = build();
  let acting: Promise<void> | undefined;
  return {
    // Check calls this: the scene then acts out what the child chose.
    getAnswer: () => {
      const a = view.game.chosen;
      if (a !== null) acting = view.react(a === q.answer);
      return a;
    },
    hasAnswer: () => view.game.chosen !== null,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { view.destroy(); acting = undefined; view = build(); },
    destroy: () => view.destroy(),
  };
}
