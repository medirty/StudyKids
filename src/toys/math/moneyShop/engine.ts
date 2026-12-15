import type { ChallengeView, Stage, ToyContext, ToyEngine, View } from '../../../core/types';
import type { MoneyQuestion, moneyShopPack } from '../../../packs/math/moneyShop';
import { packOf } from '../../../core/contentPack';
import { button, h } from '../../../ui/dom';
import { learnCard } from '../learnCard';
import { scaled } from '../../../core/demoSpeed';
import { dropIn, highlight, pop } from '../../../ui/motion';
import {
  CURRENCIES, CURRENCY_IDS, face, fewest, getCurrency, kindOf, money, setCurrency, spokenMoney, sum, usesDecimal, type CurrencyId,
} from './money';

export type { MoneyQuestion };

const LEARN: Record<1 | 2 | 3, string[]> = {
  1: [
    'The number on a coin or note tells how much it is worth.',
    'Coins are round. Notes are long. A coin with 5 is worth 5.',
    'Try it: tap a coin to put it in your tray.',
  ],
  2: [
    'Read the number. Start counting with the biggest coin or note.',
    'Example: 10, 5 and 2. 10 + 5 = 15. 15 + 2 = 17.',
    'The purse with the bigger total has more money.',
    'To pay, use big coins first. Fill the rest with small ones.',
    'Rp 5,000 is Rupiah. $1.25 or 25¢ is Dollar.',
  ],
  3: [
    'Add the prices. Big parts first. 35 + 12: 35 + 10 = 45, then 45 + 2 = 47.',
    'Change: count up from the price. Price 38, you give 50. 38 to 40 is 2. 40 to 50 is 10. Change is 12.',
    'Dollars go before the point, cents after. 2 dollars 50 cents is $2.50.',
    'Careful: 5 cents is $0.05, not $0.50.',
  ],
};

const MAX_IN_TRAY = 12;
const EMOJI = ['🧸', '⚽', '📚', '🚗', '🪁', '🧩'];
const PALETTE = [
  'bg-amber-200 border-amber-400 text-amber-900', 'bg-slate-200 border-slate-400 text-slate-800',
  'bg-yellow-200 border-yellow-500 text-yellow-900', 'bg-orange-200 border-orange-400 text-orange-900',
  'bg-sky-200 border-sky-400 text-sky-900', 'bg-emerald-200 border-emerald-400 text-emerald-900',
  'bg-rose-200 border-rose-400 text-rose-900', 'bg-violet-200 border-violet-400 text-violet-900',
  'bg-lime-200 border-lime-500 text-lime-900', 'bg-teal-200 border-teal-500 text-teal-900',
];

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const poolOf = (cur: CurrencyId, stage: Stage) => CURRENCIES[cur].pools[(stage >= 3 ? 3 : stage) as 1 | 2 | 3];

/** One coin (round) or note (long), plain generic design. Tappable when `onClick` is given. */
function piece(cur: CurrencyId, value: number, role: string, onClick?: () => void): HTMLElement {
  const denoms = CURRENCIES[cur].denoms;
  const color = PALETTE[denoms.findIndex(d => d.value === value) % PALETTE.length];
  const isCoin = kindOf(cur, value) === 'coin';
  const f = face(cur, value);
  const shape = isCoin ? 'w-14 h-14 rounded-full' : 'w-24 h-14 rounded-lg';
  const inner = [
    f.top ? h('span', { class: 'text-[10px] leading-none opacity-70', text: f.top }) : null,
    h('span', { class: `${isCoin ? 'text-sm' : 'text-base'} leading-none`, text: f.main }),
  ];
  const cls = `inline-flex flex-col items-center justify-center gap-0.5 border-4 font-display font-bold shrink-0 ${shape} ${color}`;
  const label = `${spokenMoney(cur, value)} ${isCoin ? 'coin' : 'note'}`;
  if (!onClick) {
    const s = h('span', { class: cls, role }, ...inner);
    s.dataset.value = String(value);
    s.setAttribute('aria-label', label);
    return s;
  }
  const b = h('button', { class: `${cls} toy-btn cursor-pointer`, role }, ...inner);
  b.type = 'button';
  b.dataset.value = String(value);
  b.setAttribute('aria-label', label);
  b.addEventListener('click', onClick);
  return b;
}

const row = (cls: string, ...kids: HTMLElement[]) => h('div', { class: `flex flex-wrap items-center gap-2 ${cls}` }, ...kids);

interface Pad { el: HTMLElement; items(): number[]; clear(): void }

/** A tray and a wallet. Tap a coin or note in the wallet to add it; tap it in the tray to take it out. */
function payPad(cur: CurrencyId, pool: number[], fmt: (n: number) => string, ctx: ToyContext, onChange: () => void): Pad {
  let tray: number[] = [];
  const trayEl = h('div', { class: 'flex flex-wrap items-center justify-center gap-2 min-h-[72px] w-full', role: 'tray' });
  const totalEl = h('div', { class: 'font-display text-3xl font-bold text-coral', role: 'tray-total' });
  totalEl.setAttribute('aria-live', 'polite');
  const sumEl = h('div', { class: 'text-sm font-bold text-slate-500 text-center break-words max-w-full', role: 'tray-sum' });
  const paint = () => {
    sumEl.textContent = tray.length > 1 ? `${tray.map(v => fmt(v)).join(' + ')} = ${fmt(sum(tray))}` : '';
    trayEl.replaceChildren(...(tray.length === 0
      ? [h('span', { class: 'text-sm font-bold text-slate-400', text: 'Tap coins and notes below' })]
      : tray.map((v, i) => piece(cur, v, 'tray-item', () => { tray.splice(i, 1); ctx.sfx.tick(); paint(); onChange(); }))));
    totalEl.textContent = fmt(sum(tray));
  };
  const add = (v: number) => {
    if (tray.length >= MAX_IN_TRAY) { ctx.sfx.tryAgain(); return; }
    tray = [...tray, v].sort((a, b) => b - a);
    ctx.sfx.tick();
    if (ctx.autoRead) say(ctx, spokenMoney(cur, v));
    paint(); onChange();
  };
  const clearBtn = button('🗑️ Clear', () => { tray = []; paint(); onChange(); }, 'bg-white text-slate-600 border-2 border-slate-200 text-base', 'clear');
  const wallet = h('div', { class: 'flex flex-wrap items-center justify-center gap-2 bg-sky-50 border-4 border-sky-100 rounded-2xl p-3 w-full min-w-0' },
    ...CURRENCIES[cur].denoms.filter(d => pool.includes(d.value)).map(d => piece(cur, d.value, 'wallet-item', () => add(d.value))));
  const el = h('div', { class: 'flex flex-col items-center gap-3 w-full min-w-0' },
    h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-emerald-100 toy-card w-full flex flex-col items-center gap-2' },
      trayEl, sumEl, h('div', { class: 'flex items-center gap-3' }, totalEl, clearBtn)),
    wallet);
  paint();
  return { el, items: () => tray, clear: () => { tray = []; paint(); } };
}

/** Grade 1 "Good to know" picture: a coin and a note, each with an arrow to its printed number. */
function coinsAndNotesPicture(cur: CurrencyId): HTMLElement[] {
  const pool = poolOf(cur, 1);
  const coin = CURRENCIES[cur].denoms.find(d => d.kind === 'coin' && pool.includes(d.value));
  const note = CURRENCIES[cur].denoms.find(d => d.kind === 'note' && pool.includes(d.value));
  const part = (d: { value: number } | undefined, word: string) => d && h('div', { class: 'flex flex-col items-center gap-1' },
    piece(cur, d.value, 'learn-piece'),
    h('span', { class: 'text-xs font-extrabold text-amber-900', text: `${word}: ${spokenMoney(cur, d.value)}` }));
  return [h('div', { class: 'flex flex-wrap items-end justify-center gap-4 bg-white/70 rounded-xl p-2' }, part(coin, 'coin') ?? null, part(note, 'note') ?? null)];
}

const rand = (n: number) => Math.floor(Math.random() * n);

/** Grade 2 Explore: two purses side by side. Add each one, then see which has more. */
function compareCard(cur: CurrencyId, fmt: (n: number) => string): HTMLElement {
  const pool = poolOf(cur, 2);
  const maxTotal = cur === 'rupiah' ? 20000 : 500;
  const make = () => {
    for (;;) {
      const items = Array.from({ length: 2 + rand(2) }, () => pool[rand(pool.length)]).sort((a, b) => b - a);
      if (sum(items) <= maxTotal) return items;
    }
  };
  const box = h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-violet-100 toy-card flex flex-col items-center gap-2 w-full', role: 'compare-card' });
  const paint = () => {
    let a = make(), b = make();
    while (sum(a) === sum(b)) b = make();
    const col = (name: string, items: number[], win: boolean) => h('div', { class: `flex flex-col items-center gap-1 rounded-2xl border-4 p-2 min-w-0 ${win ? 'border-emerald-300 bg-emerald-50' : 'border-slate-100'}` },
      h('span', { class: 'text-sm font-extrabold text-slate-500', text: name }),
      row('justify-center', ...items.map(v => piece(cur, v, 'compare-item'))),
      h('span', { class: 'text-xs font-bold text-slate-500 text-center break-words max-w-full', text: `${items.map(v => fmt(v)).join(' + ')} = ${fmt(sum(items))}` }));
    box.replaceChildren(
      h('span', { class: 'text-xs font-extrabold uppercase tracking-wider text-slate-400', text: 'Which purse has more?' }),
      h('div', { class: 'grid grid-cols-2 gap-2 w-full' }, col('Purse A', a, sum(a) > sum(b)), col('Purse B', b, sum(b) > sum(a))),
      h('div', { class: 'font-display text-lg font-bold text-emerald-700 text-center', role: 'compare-result', text: `Purse ${sum(a) > sum(b) ? 'A' : 'B'} has more: ${fmt(Math.max(sum(a), sum(b)))} is bigger than ${fmt(Math.min(sum(a), sum(b)))}.` }),
      button('🔄 New purses', paint, 'bg-violet-100 text-violet-900 border-2 border-violet-200 text-base', 'compare-new'));
  };
  paint();
  return box;
}

/** Grade 3 Explore: two prices added together. */
function totalCard(cur: CurrencyId, fmt: (n: number) => string): HTMLElement {
  const c = CURRENCIES[cur];
  const half = c.prices[3].max / 2;
  const box = h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-violet-100 toy-card flex flex-col items-center gap-2 w-full', role: 'total-card' });
  const price = () => c.small * (Math.ceil(c.prices[3].min / c.small) + rand(Math.floor(half / c.small) - Math.ceil(c.prices[3].min / c.small) + 1));
  const paint = () => {
    const x = price(), y = price();
    box.replaceChildren(
      h('span', { class: 'text-xs font-extrabold uppercase tracking-wider text-slate-400', text: 'Two things, how much altogether?' }),
      row('justify-center', h('span', { class: 'text-4xl', text: '🧸' }), h('span', { class: 'font-display text-xl font-bold text-ocean', text: fmt(x) }),
        h('span', { class: 'font-display text-xl font-bold text-slate-500', text: '+' }),
        h('span', { class: 'text-4xl', text: '⚽' }), h('span', { class: 'font-display text-xl font-bold text-ocean', text: fmt(y) })),
      h('div', { class: 'font-display text-lg font-bold text-emerald-700 text-center', role: 'total-result', text: `${fmt(x)} + ${fmt(y)} = ${fmt(x + y)}` }),
      button('🔄 New prices', paint, 'bg-violet-100 text-violet-900 border-2 border-violet-200 text-base', 'total-new'));
  };
  paint();
  return box;
}

/** Grade 3 Dollar: split a price into dollars and cents. */
const dollarsAndCents = (amount: number) => {
  const d = Math.floor(amount / 100), ct = amount % 100;
  return `${fmtMoneyWords(d, 'dollar')} and ${fmtMoneyWords(ct, 'cent')} = $${(amount / 100).toFixed(2)}`;
};
const fmtMoneyWords = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;

const defaultPrice = (cur: CurrencyId, stage: Stage) => (stage === 2 ? (cur === 'rupiah' ? 2500 : 75) : (cur === 'rupiah' ? 6500 : 350));

/** Explore "Show me": plays the same coin-drop animation as the Challenge reveal, on a fresh sample. */
function showMeCard(getCur: () => CurrencyId, stage: Stage, ctx: ToyContext): HTMLElement {
  const stageBox = h('div', { class: 'w-full min-w-0', role: 'showme-stage' });
  let view: View | null = null;
  let run = 0;
  // Each press shows the next kind of question that the Challenge asks at this grade.
  const kinds: MoneyQuestion['kind'][] = stage === 1 ? ['read', 'find'] : stage === 2 ? ['count', 'compare', 'pay', 'find'] : ['total', 'change', 'notation', 'count', 'pay'];
  let turn = 0;
  const sample = (): MoneyQuestion => {
    const currency = getCur();
    const usable = kinds.filter(k => k !== 'notation' || currency === 'dollar');
    return packOf<typeof moneyShopPack>(ctx).sampleOne(usable[turn++ % usable.length], currency, stage);
  };
  const play = () => {
    ctx.sfx.tick();
    const mine = ++run;
    view?.destroy(); view = null;
    stageBox.replaceChildren();
    void demonstrate(stageBox, sample(), ctx).then(v => {
      if (mine !== run) v.destroy(); else view = v;
    });
  };
  return h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-emerald-100 toy-card flex flex-col items-center gap-2 w-full', role: 'showme-card' },
    h('span', { class: 'text-xs font-extrabold uppercase tracking-wider text-slate-400', text: 'Watch how it works' }),
    h('div', { class: 'flex flex-wrap justify-center gap-2' },
      button('▶️ Show me', play, 'bg-emerald-100 text-emerald-900 border-2 border-emerald-200 text-base', 'showme')),
    stageBox);
}

/** Explore: tap coins and notes into a tray, and (grades 2-3) pay a price and see the change. */
function explore(el: HTMLElement, ctx: ToyContext): View {
  const stage = ctx.stage;
  let cur = getCurrency();
  let price = defaultPrice(cur, stage);
  const shop = stage >= 2;
  const fmt = (n: number) => money(cur, n, usesDecimal(cur, stage));
  const body = h('div', { class: 'flex flex-col gap-4 w-full min-w-0' });
  let pad: Pad;
  let paintResult = () => {};

  const summary = () => {
    const paid = sum(pad.items());
    if (!shop) return `You have ${spokenMoney(cur, paid)}`;
    if (paid < price) return `The price is ${spokenMoney(cur, price)}. You still need ${spokenMoney(cur, price - paid)}`;
    return paid === price ? `The price is ${spokenMoney(cur, price)}. You paid exactly. No change` : `The price is ${spokenMoney(cur, price)}. Your change is ${spokenMoney(cur, paid - price)}`;
  };

  const build = () => {
    const c = CURRENCIES[cur];
    const range = c.prices[stage === 2 ? 2 : 3];
    const result = h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-amber-100 toy-card flex flex-col items-center gap-2 text-center', role: 'result' });
    result.setAttribute('aria-live', 'polite');
    paintResult = () => {
      const paid = sum(pad.items());
      if (paid < price) result.replaceChildren(h('div', { class: 'font-display text-xl font-bold text-slate-700', text: `You still need ${fmt(price - paid)}` }));
      else if (paid === price) result.replaceChildren(h('div', { class: 'font-display text-xl font-bold text-emerald-700', text: 'Exactly right! No change.' }));
      else {
        const change = paid - price;
        result.replaceChildren(
          h('div', { class: 'font-display text-xl font-bold text-emerald-700', text: `Change: ${fmt(paid)} − ${fmt(price)} = ${fmt(change)}` }),
          row('justify-center', ...fewest(cur, change).map(v => piece(cur, v, 'change-item'))));
      }
    };
    const onChange = () => { if (shop) paintResult(); };
    pad = payPad(cur, poolOf(cur, stage), fmt, ctx, () => { onChange(); });

    const priceTag = h('div', { class: 'font-display text-3xl font-bold text-ocean', role: 'price' });
    const emoji = h('div', { class: 'text-5xl leading-none', text: EMOJI[Math.round(price / c.small) % EMOJI.length] });
    let paintPrice = () => {
      priceTag.textContent = fmt(price);
      emoji.textContent = EMOJI[Math.round(price / c.small) % EMOJI.length];
      paintResult();
    };
    const step = (label: string, d: number, role: string) => {
      const b = button(label, () => {
        price = Math.min(range.max, Math.max(range.min, price + d));
        ctx.sfx.tick(); paintPrice();
        if (ctx.autoRead) say(ctx, `The price is ${spokenMoney(cur, price)}`);
      }, 'bg-sky-100 text-sky-900 border-2 border-sky-200 text-xl', role);
      b.setAttribute('aria-label', `${d < 0 ? 'Lower' : 'Raise'} the price by ${fmt(Math.abs(d))}`);
      return b;
    };
    const shopCard = h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-sky-100 toy-card flex flex-col items-center gap-2' },
      h('span', { class: 'text-xs font-extrabold uppercase tracking-wider text-slate-400', text: 'Price' }),
      row('justify-center', emoji, priceTag),
      row('justify-center', step('−−', -c.big, 'price-down-big'), step('−', -c.small, 'price-down'), step('+', c.small, 'price-up'), step('++', c.big, 'price-up-big')));

    const speakBtn = button('🔊', () => say(ctx, summary()), 'bg-amber-toy text-white text-2xl', 'speak');
    speakBtn.setAttribute('aria-label', 'Say the money');
    const split = h('div', { class: 'text-sm font-bold text-slate-500 text-center', role: 'price-split' });
    const showSplit = usesDecimal(cur, stage);
    const basePaint = paintPrice;
    paintPrice = () => { basePaint(); split.textContent = showSplit ? dollarsAndCents(price) : ''; };
    body.replaceChildren(...[shop ? shopCard : null, shop && showSplit ? split : null, pad.el, shop ? result : null,
      stage === 2 ? compareCard(cur, fmt) : null, stage >= 3 ? totalCard(cur, fmt) : null,
      row('justify-center', speakBtn)].filter((x): x is HTMLElement => x !== null));
    if (shop) paintPrice();
  };

  const toggle = h('div', { class: 'flex items-center justify-center gap-2', role: 'currency-toggle' });
  const paintToggle = () => {
    toggle.replaceChildren(...CURRENCY_IDS.map(id => {
      const on = id === cur;
      const b = button(`${CURRENCIES[id].flag} ${CURRENCIES[id].label}`, () => {
        if (id === cur) return;
        cur = id; setCurrency(id); price = defaultPrice(cur, stage);
        ctx.sfx.tick(); paintToggle(); paintPicture(); build();
      }, `text-base border-4 ${on ? 'bg-white border-ocean text-ocean' : 'bg-white border-slate-200 text-slate-500'}`, 'currency');
      b.dataset.id = id;
      b.setAttribute('aria-pressed', String(on));
      return b;
    }));
  };

  const picture = stage === 1 ? h('div', { class: 'flex flex-col gap-1', role: 'learn-visual' }) : null;
  const paintPicture = () => picture?.replaceChildren(...coinsAndNotesPicture(cur));
  // The animated lesson lives inside "Good to know", next to the words it explains.
  const lesson = h('div', { class: 'flex flex-col gap-2' }, picture, showMeCard(() => cur, stage, ctx));
  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, toggle, body, learnCard(LEARN[(stage >= 3 ? 3 : stage) as 1 | 2 | 3], lesson));
  el.append(root);
  paintToggle();
  paintPicture();
  build();
  return { destroy: () => root.remove() };
}

function renderChallenge(el: HTMLElement, q: MoneyQuestion, ctx: ToyContext): ChallengeView<number | null> {
  const cur = q.currency;
  const fmt = (n: number) => money(cur, n, q.decimal);
  let chosen: number | null = null;
  let pad: Pad | null = null;
  const marks: { btn: HTMLElement; value: number }[] = [];

  const paint = () => {
    for (const m of marks) {
      const on = m.value === chosen;
      m.btn.classList.toggle('border-sky-100', !on);
      m.btn.classList.toggle('border-ocean', on);
      m.btn.classList.toggle('bg-white', !on);
      m.btn.classList.toggle('bg-sky-100', on);
      m.btn.classList.toggle('ring-4', on);
      m.btn.classList.toggle('ring-ocean/30', on);
      m.btn.classList.toggle('scale-[1.03]', on);
      m.btn.setAttribute('aria-pressed', String(on));
    }
  };
  const choose = (v: number) => { chosen = v; ctx.sfx.tick(); paint(); };
  const choiceBtn = (inner: HTMLElement | string, value: number, role: string, extra = '') => {
    const b = h('button', { class: `toy-btn font-display font-bold bg-white rounded-2xl border-4 border-sky-100 min-h-14 px-3 py-2 flex items-center justify-center cursor-pointer ${extra}`, role }, inner);
    b.type = 'button';
    b.dataset.value = String(value);
    b.addEventListener('click', () => choose(value));
    marks.push({ btn: b, value });
    return b;
  };
  const textOptions = () => h('div', { class: 'grid grid-cols-2 gap-2 w-full max-w-[420px]' },
    ...q.options.map(v => choiceBtn(fmt(v), v, 'option', 'text-xl')));
  const shown = (items: number[]) => row('justify-center', ...items.map(v => piece(cur, v, 'shown-item')));

  const parts: HTMLElement[] = [];
  switch (q.kind) {
    case 'find':
      parts.push(h('div', { class: 'grid grid-cols-2 sm:grid-cols-4 gap-2 w-full' },
        ...q.options.map(v => choiceBtn(piece(cur, v, 'option-piece'), v, 'option', 'min-h-20'))));
      break;
    case 'read':
      parts.push(h('div', { class: 'bg-white rounded-2xl p-3 border-4 border-sky-100 toy-card' }, shown(q.items)), textOptions());
      break;
    case 'count':
      parts.push(h('div', { class: 'bg-white rounded-2xl p-3 border-4 border-sky-100 toy-card w-full' }, shown(q.items)), textOptions());
      break;
    case 'compare':
      parts.push(h('div', { class: 'grid grid-cols-1 sm:grid-cols-2 gap-2 w-full' },
        ...q.purses.map((items, i) => choiceBtn(
          h('div', { class: 'flex flex-col items-center gap-2' }, h('span', { class: 'text-sm font-extrabold text-slate-500', text: `Purse ${i === 0 ? 'A' : 'B'}` }), shown(items)),
          i + 1, 'purse', 'flex-col py-3'))));
      break;
    case 'pay':
      pad = payPad(cur, poolOf(cur, ctx.stage), fmt, ctx, () => {});
      parts.push(pad.el);
      break;
    default:
      parts.push(textOptions());
  }

  const root = h('div', { class: 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto' }, ...parts);
  el.append(root);
  paint();
  return {
    getAnswer: () => {
      if (pad) return pad.items().length === 0 ? null : sum(pad.items());
      return chosen;
    },
    hasAnswer: () => (pad ? pad.items().length > 0 : chosen !== null),
    reset: () => { chosen = null; pad?.clear(); paint(); },
    destroy: () => root.remove(),
  };
}

const DEMO_STEP_MS = 550; // quick pace via scaled()
const SPEECH_WAIT_MS = 2500; // never hang on a speech engine that does not report the end
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const GLOW = 'ring-4 ring-emerald-400 scale-110';

/** Wrong answer: show the right answer happening. Coins drop in one by one, totals grow, the winner lights up. */
async function demonstrate(el: HTMLElement, q: MoneyQuestion, ctx: ToyContext): Promise<View> {
  const cur = q.currency;
  const fmt = (n: number) => money(cur, n, q.decimal);
  const box = h('div', { class: 'bg-white rounded-3xl p-4 border-4 border-emerald-100 toy-card flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto' });
  const stageRow = row('justify-center min-h-[72px]');
  const totalEl = h('div', { class: 'font-display text-3xl font-bold text-coral', role: 'demo-total' });
  const result = h('div', { class: 'font-display text-lg font-bold text-emerald-700 text-center', role: 'demo-result' });
  box.append(stageRow, totalEl, result);
  el.append(box);
  const view: View = { destroy: () => box.remove() };
  const alive = () => box.isConnected; // removed (self or any ancestor) mid-way: stop cleanly
  // Speech is awaited so the next step never cuts the current words off.
  let talking: Promise<unknown> = Promise.resolve();
  const speak = (t: string) => {
    if (!ctx.autoRead) return;
    talking = Promise.race([ctx.speech.speak(t).catch(() => {}), sleep(SPEECH_WAIT_MS)]);
  };
  const beat = async () => { await Promise.all([sleep(scaled(DEMO_STEP_MS)), talking]); return alive(); };
  /** Add coins and notes one at a time with a running total. */
  const dropAll = async (items: number[], into: HTMLElement, role: string, total?: HTMLElement, from = 0) => {
    let running = from;
    for (const v of items) {
      if (!await beat()) return false;
      running += v;
      const p = piece(cur, v, role);
      into.append(p);
      dropIn(p);
      if (total) { total.textContent = fmt(running); pop(total); }
      ctx.sfx.tick();
      speak(spokenMoney(cur, running));
    }
    return true;
  };

  switch (q.kind) {
    case 'find': {
      stageRow.replaceChildren(...q.options.map(v => piece(cur, v, 'demo-option')));
      if (!await beat()) return view;
      const hit = stageRow.querySelector<HTMLElement>(`[data-value="${q.answer}"]`);
      hit?.classList.add(...GLOW.split(' '));
      if (hit) highlight(hit);
      ctx.sfx.tick();
      result.textContent = `This ${kindOf(cur, q.answer)} has ${fmt(q.answer)} printed on it.`;
      speak(`This one is ${spokenMoney(cur, q.answer)}`);
      break;
    }
    case 'read': {
      stageRow.replaceChildren(piece(cur, q.items[0], 'demo-option'));
      if (!await beat()) return view;
      const only = stageRow.firstElementChild as HTMLElement | null;
      only?.classList.add(...GLOW.split(' '));
      if (only) highlight(only);
      ctx.sfx.tick();
      result.textContent = `Read the number: it is worth ${fmt(q.answer)}.`;
      speak(`It is worth ${spokenMoney(cur, q.answer)}`);
      break;
    }
    case 'count': {
      if (!await dropAll(q.items, stageRow, 'demo-item', totalEl)) return view;
      result.textContent = `${q.items.map(fmt).join(' + ')} = ${fmt(q.answer)}`;
      speak(`Altogether ${spokenMoney(cur, q.answer)}`);
      break;
    }
    case 'compare': {
      const cols = q.purses.map((items, i) => {
        const t = h('div', { class: 'font-display text-xl font-bold text-coral', role: 'demo-total' });
        const r = row('justify-center');
        const c = h('div', { class: 'flex flex-col items-center gap-2 rounded-2xl border-4 border-slate-100 p-2 min-w-0' },
          h('span', { class: 'text-sm font-extrabold text-slate-500', text: `Purse ${i === 0 ? 'A' : 'B'}` }), r, t);
        return { c, r, t, items };
      });
      totalEl.remove();
      stageRow.replaceChildren(h('div', { class: 'grid grid-cols-1 sm:grid-cols-2 gap-2 w-full' }, ...cols.map(x => x.c)));
      for (const x of cols) if (!await dropAll(x.items, x.r, 'demo-item', x.t)) return view;
      if (!await beat()) return view;
      const win = cols[q.answer - 1];
      win.c.classList.remove('border-slate-100');
      win.c.classList.add('border-emerald-300', 'bg-emerald-50');
      ctx.sfx.tick();
      result.textContent = `Purse ${q.answer === 1 ? 'A' : 'B'} is the answer: ${fmt(sum(win.items))} against ${fmt(sum(cols[2 - q.answer].items))}.`;
      speak(`Purse ${q.answer === 1 ? 'A' : 'B'}`);
      break;
    }
    case 'pay': {
      if (!await dropAll(fewest(cur, q.answer), stageRow, 'demo-item', totalEl)) return view;
      result.textContent = `${fmt(q.answer)}: exactly the price.`;
      speak(`That makes ${spokenMoney(cur, q.answer)}`);
      break;
    }
    case 'total': {
      const [x, y] = q.parts;
      stageRow.replaceChildren(h('div', { class: 'font-display text-2xl font-bold text-ocean text-center', text: `${fmt(x)} + ${fmt(y)}` }));
      const first = row('justify-center'), second = row('justify-center');
      box.insertBefore(first, totalEl); box.insertBefore(second, totalEl);
      speak(`${spokenMoney(cur, x)} plus ${spokenMoney(cur, y)}`);
      if (!await dropAll(fewest(cur, x), first, 'demo-item', totalEl)) return view;
      if (!await dropAll(fewest(cur, y), second, 'demo-item', totalEl, x)) return view;
      result.textContent = `${fmt(x)} + ${fmt(y)} = ${fmt(q.answer)}`;
      speak(`Altogether ${spokenMoney(cur, q.answer)}`);
      break;
    }
    case 'change': {
      const [price, paid] = q.parts;
      stageRow.replaceChildren(h('div', { class: 'font-display text-xl font-bold text-ocean text-center', text: `Price ${fmt(price)}. You gave ${fmt(paid)}.` }));
      totalEl.textContent = fmt(price);
      const coins = row('justify-center');
      box.insertBefore(coins, totalEl);
      speak(`Start at ${spokenMoney(cur, price)}. Count up to ${spokenMoney(cur, paid)}`);
      if (!await dropAll(fewest(cur, q.answer), coins, 'demo-item', totalEl, price)) return view;
      result.textContent = `${fmt(paid)} − ${fmt(price)} = ${fmt(q.answer)}. That is your change.`;
      speak(`Your change is ${spokenMoney(cur, q.answer)}`);
      break;
    }
    case 'notation': {
      const [dollars, cents] = q.parts;
      totalEl.remove();
      const part = (n: number, unit: string) => h('div', { class: 'flex flex-col items-center rounded-2xl border-4 border-sky-100 px-4 py-2' },
        h('span', { class: 'font-display text-3xl font-bold text-ocean', text: String(n) }),
        h('span', { class: 'text-sm font-extrabold text-slate-500', text: unit }));
      const dot = h('span', { class: 'font-display text-5xl font-bold text-coral', text: '.' });
      const dollarBox = part(dollars, dollars === 1 ? 'dollar' : 'dollars'), centBox = part(cents, 'cents');
      centBox.style.opacity = '0';
      stageRow.replaceChildren(dollarBox, dot, centBox);
      dropIn(dollarBox);
      speak(`${dollars} ${dollars === 1 ? 'dollar' : 'dollars'}, and ${cents} cents`);
      if (!await beat()) return view;
      dropIn(centBox); pop(dot);
      ctx.sfx.tick();
      if (!await beat()) return view;
      result.textContent = `Dollars go before the point, cents after it: ${fmt(q.answer)}`;
      speak(`Write it as ${spokenMoney(cur, q.answer)}`);
      break;
    }
  }
  return view;
}

export const moneyShopEngine: ToyEngine<MoneyQuestion, number | null> = {
  meta: {
    id: 'moneyShop', subject: 'math', strand: 'number', stages: [1, 2, 3], title: 'Money Shop', icon: '🪙',
    objective: {
      1: 'Recognise coins and notes and say how much each is worth.',
      2: 'Count coins and notes, compare amounts, and pay an exact price.',
      3: 'Add prices, work out change, and write money with a decimal point.',
    },
  },
  explore,
  renderChallenge,
  demonstrate,
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
    return q.kind === 'compare' ? `Purse ${answer === 1 ? 'A' : 'B'}` : money(q.currency, answer, q.decimal);
  },
};
