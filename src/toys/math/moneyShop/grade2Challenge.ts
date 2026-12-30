// Grade 2 Challenge in mode main: find, count, compare and pay. The pictures are the buttons, and
// every drawing is made again from what the child did, so turning the device keeps the answer.
import type { ChallengeView, ToyContext } from '../../../core/types';
import type { MoneyQuestion } from '../../../packs/math/moneyShop';
import { h } from '../../../ui/dom';
import { box, boxTap, cut, word } from '../count20/scenes';
import { fitted, type Page } from '../measureIt/grade1';
import { tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { sad } from '../mirrorMove/page';
import { bigTag, countOut, market, payCounter, rows, type Market } from './grade2';
import { money, spokenMoney, sum } from './money';
import { EXPLORE_THINGS, PURSES, WALLET, coin, coinButton, hop, inner, noun, oneOf, pal, popUp, purse, shake, tag, thing } from './scenes';

export interface Game {
  draw(p: Page): void;
  answer(): number | null;
  /** What happens in the scene on Check. Resolves when the child has seen it. */
  react(ok: boolean): Promise<void>;
}
export interface Play {
  st: Stage2D; ctx: ToyContext; q: MoneyQuestion; say: (text: string) => void; fmt: (n: number) => string;
  /** Kept between drawings. */
  state: { busy: boolean; won: boolean; run: number };
}
type Hoho = ReturnType<Market['hoho']>;

/** True while the drawing on the screen is still the one that was there when this was asked. */
export function sameDrawing({ st, state }: Play) {
  const mine = state.run;
  return () => st.alive() && mine === state.run;
}
/** After a wrong try the scene waits a little, then clears what it left behind. */
export function again(play: Play, clean: () => void = () => {}) {
  const on = sameDrawing(play);
  void play.st.wait(1800).then(() => {
    if (!on()) return;
    clean();
    play.state.busy = false;
  });
}

const findGame = (play: Play): Game => {
  const { st, ctx, q, say, state } = play, cur = q.currency;
  let chosen: number | null = null;
  let coins: Piece[] = [], cat: Piece, pip: Hoho, m: Market, tall = false;
  const give = () => st.go(coins[q.options.indexOf(chosen!)], tall ? 194 : 200, tall ? 160 : 190, { ms: 600, s: 1.3 });
  return {
    draw(p) {
      tall = p.tall;
      m = tall ? market(st, p, 388, 432, 205) : market(st, p, 600, 270, 236);
      const g = m.g, cx = tall ? 194 : 124;
      tag(st, cx, tall ? 36 : 40, money(cur, q.answer), 'wanted', 34, 210, g);
      cat = pal(st, 'Cat', cx, tall ? 190 : 232, tall ? 100 : 120);
      g.append(cat);
      pip = m.hoho(tall ? 48 : 232, tall ? 190 : 268);
      coins = q.options.map((v, i) => {
        const x = (tall ? [100, 288] : [342, 508])[i % 2], y = (tall ? [268, 378] : [80, 188])[Math.floor(i / 2)];
        const c = coin(st, cur, v, x, y, 'option', g, tall ? 1.85 : 1.75);
        inner(c).setAttribute('data-role', 'option-piece');
        c.setAttribute('aria-pressed', String(chosen === v));
        return coinButton(st, c, noun(cur, v), () => {
          if (state.busy) return;
          chosen = v;
          coins.forEach(o => o.setAttribute('aria-pressed', String(o === c)));
          hop(st, inner(c), 12);
          ctx.sfx.tick();
        });
      });
      if (state.won) void give();
    },
    answer: () => chosen,
    async react(ok) {
      const on = sameDrawing(play);
      if (!ok) {
        shake(st, inner(coins[q.options.indexOf(chosen!)]));
        sad(st, pip);
        say('Look at the number on each one. Try again.');
        return again(play);
      }
      state.won = true;
      await give();
      if (!on()) return;
      hop(st, inner(cat), 24);
      st.win(...m.page(tall ? 194 : 124, tall ? 110 : 160), pip);
      say(`Yes! That is ${spokenMoney(cur, q.answer)}.`);
    },
  };
};

/** The four number cards: two by two, under the picture or beside it. */
export function numberCards({ st, ctx, q, state, fmt }: Play, g: Element, tall: boolean, chosen: () => number | null, pick: (v: number) => void) {
  const w = tall ? 168 : 132, ht = tall ? 76 : 92;
  const cards: Piece[] = q.options.map((v, i) => {
    const o = st.g((tall ? [100, 288] : [368, 516])[i % 2], (tall ? [298, 390] : [82, 188])[Math.floor(i / 2)], g);
    o.classList.add('ms-card');
    o.dataset.role = 'option';
    o.dataset.value = String(v);
    const b = cut(st, o, 'mi-bob');
    box(st, -w / 2, -ht / 2, w, ht, '#fffdf7', b);
    const label = fmt(v).replace(/^Rp /, '');
    if (q.currency === 'rupiah') word(st, 0, -10, 'Rp', 18, b);
    word(st, 0, q.currency === 'rupiah' ? 22 : 11, label, label.length > 6 ? 26 : 30, b);
    o.setAttribute('aria-pressed', String(chosen() === v));
    return boxTap(st, o, w, ht, fmt(v), () => {
      if (state.busy) return;
      pick(v);
      cards.forEach(x => x.setAttribute('aria-pressed', String(x === o)));
      ctx.sfx.tick();
    });
  });
}

export const countGame = (play: Play): Game => {
  const { st, ctx, q, say, fmt, state } = play, cur = q.currency;
  let chosen: number | null = null, shown = false;
  let coins: Piece[] = [], pip: Hoho, m: Market, tall = false;
  return {
    draw(p) {
      tall = p.tall;
      m = tall ? market(st, p, 388, 432, 250) : market(st, p, 600, 270, 236);
      const g = m.g;
      purse(st, tall ? 194 : 150, tall ? 80 : 76, '', '#6D5BD0', g);
      const many = q.items.length > 4; // grade 3 has up to five
      coins = rows(st, cur, q.items, g, 'shown-item', {
        cx: tall ? 194 : 150, y: tall ? 132 : 140, gap: tall ? 76 : 70,
        dx: many ? 92 : 116, per: many ? 3 : 2, k: many ? 1.35 : tall ? 1.6 : 1.5,
      });
      if (!shown) coins.forEach((c, i) => popUp(st, inner(c), i * 140));
      shown = true;
      pip = m.hoho(46, tall ? 92 : 80);
      numberCards(play, g, tall, () => chosen, v => { chosen = v; });
    },
    answer: () => chosen,
    async react(ok) {
      const on = sameDrawing(play);
      if (ok) {
        state.won = true;
        coins.forEach(c => hop(st, inner(c), 18));
        st.win(...m.page(tall ? 194 : 150, 100), pip);
        return say(`Yes! ${spokenMoney(cur, q.answer)}.`);
      }
      sad(st, pip);
      say('Count with me, biggest first.');
      const total = tag(st, tall ? 332 : 246, tall ? 40 : 34, '', 'trail', 22, 100, m.g);
      if (!await countOut(st, ctx, coins, q.items, total, fmt, on)) return;
      say('Now tap the card that matches.');
      again(play, () => total.g.remove());
    },
  };
};

const compareGame = (play: Play): Game => {
  const { st, ctx, q, say, fmt, state } = play, cur = q.currency;
  let chosen: number | null = null;
  let coins: Piece[][] = [], pip: Hoho, m: Market, tall = false;
  const cx = (i: number) => (tall ? [97, 291] : [150, 450])[i];
  return {
    draw(p) {
      tall = p.tall;
      m = tall ? market(st, p, 388, 440, 180) : market(st, p, 600, 270, 172);
      const g = m.g;
      pip = m.hoho(tall ? 194 : 300, tall ? 436 : 268);
      const w = tall ? 176 : 280, ht = tall ? 288 : 178, top = tall ? 46 : 4;
      const groups: Piece[] = q.purses.map((items, i) => {
        const x = cx(i), [name, color] = PURSES[i], o = st.g(0, 0, g);
        o.classList.add('ms-card');
        st.el('rect', { class: 'mi-ring', x: x - w / 2, y: top, width: w, height: ht, rx: 30 }, o);
        st.el('rect', { x: x - w / 2, y: top, width: w, height: ht, fill: 'transparent' }, o);
        const bag = purse(st, x, tall ? 126 : 82, name, color, o);
        coins[i] = rows(st, cur, items, o, 'shown-item', tall
          ? { cx: x, y: 162, dx: 0, per: 1, gap: 66, k: 1.5 }
          : { cx: x, y: 140, dx: 88, per: 3, k: 1.25 });
        o.dataset.role = 'purse';
        o.setAttribute('aria-pressed', String(chosen === i + 1));
        return tap(o, `Purse ${name}`, () => {
          if (state.busy) return;
          chosen = i + 1;
          groups.forEach(x => x.setAttribute('aria-pressed', String(x === o)));
          hop(st, bag.firstElementChild!, 10);
          ctx.sfx.tick();
        }) as Piece;
      });
    },
    answer: () => chosen,
    async react(ok) {
      const on = sameDrawing(play);
      if (ok) {
        state.won = true;
        st.win(...m.page(cx(q.answer - 1), 60), pip);
        return say(`Yes! Purse ${PURSES[q.answer - 1][0]}.`);
      }
      sad(st, pip);
      say('Count each purse.');
      const totals = [0, 1].map(i => tag(st, cx(i), tall ? 362 : 214, '', 'purse-total', 20, 130, m.g));
      for (const i of [0, 1]) if (!await countOut(st, ctx, coins[i], q.purses[i], totals[i], fmt, on)) return;
      say('Now tap again.');
      again(play, () => totals.forEach(t => t.g.remove()));
    },
  };
};

export const payGame = (play: Play): Game => {
  const { st, ctx, q, say, fmt, state } = play, cur = q.currency;
  const paid: number[] = [], name = oneOf(EXPLORE_THINGS);
  let counter: { coins(): Piece[] }, it: Piece, pip: Hoho, m: Market, tall = false;
  const give = () => st.go(it, tall ? 194 : 300, tall ? 190 : 170, { ms: 600, s: 1.7 });
  return {
    draw(p) {
      tall = p.tall;
      m = tall ? market(st, p, 388, 400, 170) : market(st, p, 600, 290, 188);
      const g = m.g;
      it = thing(st, 72, tall ? 154 : 184, name, tall ? 1.5 : 1.2, g);
      bigTag(st, g, tall ? 282 : 76, tall ? 42 : 80, fmt(q.answer), tall ? 1.25 : 1.15);
      pip = m.hoho(tall ? 178 : 165, tall ? 160 : 184);
      counter = payCounter(st, ctx, g, tall, cur, paid, say, {
        price: q.answer, locked: () => state.busy, wallet: WALLET[cur][ctx.stage === 3 ? 3 : 2], trayY: tall ? [210, 280] : [90, 154], walletY: tall ? 360 : 250,
      });
      if (state.won) { g.append(it); void give(); }
    },
    answer: () => (paid.length ? sum(paid) : null),
    async react(ok) {
      const on = sameDrawing(play);
      if (ok) {
        state.won = true;
        m.g.append(it);
        await give();
        if (!on()) return;
        st.win(...m.page(tall ? 194 : 300, 110), pip);
        return say('Yes! You paid exactly.');
      }
      const total = tag(st, tall ? 290 : 390, tall ? 112 : 30, fmt(0), 'tray-total', 22, 140, m.g);
      if (!await countOut(st, ctx, counter.coins(), [...paid], total, fmt, on)) return;
      sad(st, pip);
      say(sum(paid) > q.answer ? 'That is too much. Tap one on the counter to take it back.' : 'Not enough yet. Put more money down.');
      again(play, () => total.g.remove());
    },
  };
};

export type Games = Partial<Record<MoneyQuestion['kind'], (play: Play) => Game>>;
const GAMES: Games = {
  find: findGame, count: countGame, compare: compareGame, pay: payGame,
};

function build(el: HTMLElement, q: MoneyQuestion, ctx: ToyContext, games: Games) {
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-base min-h-6', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const root = h('div', { class: 'mi-game flex flex-col gap-1 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);
  const state = { busy: false, won: false, run: 0 };
  // Challenge never speaks on its own.
  const game = games[q.kind]!({ st, ctx, q, state, say: text => { out.textContent = text; }, fmt: n => money(q.currency, n, q.decimal) });
  fitted(st, p => {
    state.run++;
    state.busy = state.won;
    game.draw(p);
  });
  return { game, state, destroy: () => { st.destroy(); root.remove(); } };
}

export const grade2Challenge = (el: HTMLElement, q: MoneyQuestion, ctx: ToyContext) => shopChallenge(el, q, ctx, GAMES);

export function shopChallenge(el: HTMLElement, q: MoneyQuestion, ctx: ToyContext, games: Games): ChallengeView<number | null> {
  let page = build(el, q, ctx, games);
  let seen: Promise<void> | undefined;
  return {
    // Check calls this: the scene then acts out what the child chose.
    getAnswer: () => {
      const a = page.game.answer();
      if (a !== null) {
        page.state.busy = true;
        seen = page.game.react(a === q.answer);
      }
      return a;
    },
    settle: () => seen,
    hasAnswer: () => page.game.answer() !== null,
    reset: () => { page.destroy(); seen = undefined; page = build(el, q, ctx, games); },
    destroy: () => page.destroy(),
  };
}
