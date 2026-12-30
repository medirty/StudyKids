// Grade 3 Challenge in mode main. The pictures in the scene are the buttons, and every drawing is
// made again from what the child did, so turning the device keeps the answer.
import type { ChallengeView, ToyContext } from '../../../core/types';
import type { ShareGroupQuestion } from '../../../packs/math/shareGroup';
import { h } from '../../../ui/dom';
import { cut, word } from '../count20/scenes';
import { fitted } from '../measureIt/grade1';
import { createStage, type Stage2D } from '../measureIt/stage';
import { sad, type Hoho } from '../mirrorMove/page';
import { guide, scene, type Page } from '../patterns/grade1';
import { duck, house, hull, one, range, rod } from './grade3';
import { fly, paper, thing } from './scenes';

const INK = '#3a2a24';
const CHOC = '#8a5a34';

interface Scene {
  has(): boolean;
  draw(p: Page): void;
  /** Reads the answer, and shows in the picture what came of it. */
  check(): { answer: number; ok: boolean };
  reset(): void;
}
interface Env { st: Stage2D; ctx: ToyContext; q: ShareGroupQuestion; say(text: string): void; calm(): void; locked(): boolean }

const ticket = (st: Stage2D, x: number, text: string, size: number, parent: Element) => {
  paper(st, x, 24, 380, 44, '#fffdf7', parent);
  word(st, x, 24 + size * 0.35, text, size, parent);
};

/** Fill the first chest with a guess; Check gives every chest the same. */
function chests({ st, ctx, q, say, calm, locked }: Env): Scene {
  const { total, parts: d, answer: want } = q;
  const big = total > 19;
  let tens = 0, ones = 0, copy = false, fresh = false;
  let area: Element, page: Page;
  const value = () => tens * 10 + ones;
  const draw = () => {
    area.replaceChildren();
    const { tall } = page;
    const cols = Math.min(d, 5), rows = Math.ceil(d / cols), w = (tall ? 388 : 460) / cols;
    const ht = tall ? 128 : 104, fw = Math.min(w - 6, 110);
    const spot = (i: number): [number, number] => [
      w * (i % cols + 0.5),
      rows === 1 ? (tall ? 180 : 140) : (tall ? 120 : 102) + Math.floor(i / cols) * (tall ? 138 : 110),
    ];
    const [fx, fy] = spot(0);
    for (let i = 0; i < d; i++) {
      const [x, y] = spot(i);
      paper(st, x, y, fw, ht, i ? '#e4d8c4' : '#f6b45e', area).dataset.role = 'chest';
      if (i && !copy) { word(st, x, y + 10, '?', 30, area); continue; }
      const arrive = (o: Element, n: number) => { if (i && fresh) fly(st, o, fx - x, fy - y, 500, n * 60 + i * 40); };
      for (let s = 0; s < tens; s++) arrive(rod(st, x + (s % 5 - (Math.min(tens, 5) - 1) / 2) * 9, y - 22 + Math.floor(s / 5) * 9, area), s);
      for (let s = 0; s < ones; s++) arrive(one(st, x + (s % 5 - (Math.min(ones, 5) - 1) / 2) * 11, y + 14 + Math.floor(s / 5) * 11, area), s + tens);
    }
    fresh = false;
    // Added last, so the first chest takes the tap: what is in it can be taken out again.
    const take = (ten: boolean) => {
      if (locked() || !(ten ? tens : ones)) return;
      if (ten) tens--; else ones--;
      copy = false;
      calm();
      ctx.sfx.tick();
      draw();
    };
    if (big) {
      thing(st, fx, fy - ht / 4, fw, ht / 2, 'Take ten back', 'take-ten', () => take(true), undefined, area);
      thing(st, fx, fy + ht / 4, fw, ht / 2, 'Take one back', 'take-one', () => take(false), undefined, area);
    } else thing(st, fx, fy, fw, ht, 'Take one back', 'take-one', () => take(false), undefined, area);
    const add = (ten: boolean) => {
      if (locked() || (ten ? tens >= 9 : ones >= (big ? 9 : 20))) return;
      if (ten) tens++; else ones++;
      copy = false;
      calm();
      ctx.sfx.tick();
      draw();
    };
    const key = (ten: boolean, i: number) => thing(st, tall ? (big ? 130 + i * 160 : 230) : 532, tall ? 390 : (big ? 95 + i * 100 : 145),
      tall ? 144 : 124, tall ? 80 : 88, `Put ${ten ? 'ten' : 'one'} in the first chest`, ten ? 'add-ten' : 'add-one', () => add(ten), o => {
        paper(st, 0, 0, tall ? 136 : 116, tall ? 72 : 80, '#fffdf7', o);
        if (ten) rod(st, -28, 0, o); else one(st, -28, 0, o);
        word(st, 14, 9, ten ? '+10' : '+1', 26, o);
      }, area);
    if (big) key(true, 0);
    key(false, big ? 1 : 0);
  };
  say('Fill the first chest. Tap it to take one back.');
  return {
    has: () => value() > 0,
    draw: p => {
      page = p;
      const layer = scene(st, p, '#cdeafb', 320, 190);
      ticket(st, p.tall ? 194 : 300, q.kind === 'calc' ? `${total} ÷ ${d} = ?` : `${total} shells, ${d} chests. How many in each?`, q.kind === 'calc' ? 28 : 19, layer);
      area = st.el('g', {}, layer);
      draw();
    },
    check: () => {
      const v = value(), ok = v === want;
      copy = fresh = true;
      draw();
      say(ok ? `Yes! ${total} ÷ ${d} = ${v}` : v * d > total ? `Too many. ${d} chests of ${v} need more than ${total}.` : `${total - v * d} are left over. Each chest can take more.`);
      return { answer: v, ok };
    },
    reset: () => { tens = 0; ones = 0; copy = false; draw(); say('Fill the first chest. Tap it to take one back.'); },
  };
}

/** Add the boats needed; Check lets the ducks swim in. */
function boats({ st, ctx, q, say, calm, locked }: Env): Scene {
  const { total, parts: size, answer: want } = q;
  const hello = `Each boat takes ${size} ducks. Add the boats you need.`;
  let n = 0, load = false, fresh = false;
  let area: Element, page: Page;
  const draw = () => {
    area.replaceChildren();
    const { tall } = page, step = tall ? 77.5 : 92;
    const pool: [number, number] = tall ? [194, 320] : [230, 240];
    let left = total;
    for (let i = 0; i < n; i++) {
      const x = step * (i % 5 + 0.5), y = (tall ? 120 : 96) + Math.floor(i / 5) * (tall ? 100 : 86), k = load ? Math.min(size, left) : 0;
      left -= k;
      thing(st, x, y, step - 3, 84, 'Send a boat home', 'boat', () => {
        if (locked()) return;
        n--;
        load = false;
        calm();
        ctx.sfx.tick();
        draw();
      }, o => hull(st, 70, cut(st, st.g(0, 12, o), 'mi-bob')), area);
      for (let s = 0; s < k; s++) {
        const dx = (s % 4 - (Math.min(k, 4) - 1) / 2) * 17, dy = 4 - Math.floor(s / 4) * 14;
        const d = duck(st, x + dx, y + dy, area);
        if (fresh) fly(st, d, pool[0] - x - dx, pool[1] - y - dy, 380, (i * size + s) * 55);
      }
    }
    if (load) for (let s = 0; s < left; s++) duck(st, pool[0] - 130 + (s % 14) * 20, (tall ? 290 : 230) + Math.floor(s / 14) * 18, area);
    fresh = false;
    thing(st, tall ? 240 : 532, tall ? 390 : 135, tall ? 220 : 124, tall ? 80 : 120, 'Add a boat', 'boat-more', () => {
      if (locked() || n >= 10) return;
      n++;
      load = false;
      calm();
      ctx.sfx.tick();
      draw();
    }, o => { paper(st, 0, 0, tall ? 212 : 116, tall ? 72 : 112, '#fffdf7', o); word(st, 0, 9, '+ boat', 26, o); }, area);
  };
  say(hello);
  return {
    has: () => n > 0,
    draw: p => {
      page = p;
      const layer = scene(st, p, '#cdeafb', 260, 170);
      ticket(st, p.tall ? 194 : 300, `${total} ducks, ${size} in a boat. How many boats?`, 19, layer);
      area = st.el('g', {}, layer);
      draw();
    },
    check: () => {
      const ok = n === want;
      load = fresh = true;
      draw();
      say(ok ? `Yes! ${total} ÷ ${size} = ${n}` : n < want ? 'Some ducks have no boat. Add more.' : 'There are empty boats. Send some home.');
      return { answer: n, ok };
    },
    reset: () => { n = 0; load = false; draw(); say(hello); },
  };
}

/** Fact family: tap the number that lives in the empty place of the house. */
function family({ st, ctx, q, say, calm, locked }: Env): Scene {
  const b = q.parts, t = q.total, a = t / b;
  const divide = q.answer === a;
  const fact = divide ? `${a} × ${b} = ${t}, so ${t} ÷ ${b} = ?` : `${t} ÷ ${b} = ${a}, so ${a} × ${b} = ?`;
  const options = new Set([q.answer]);
  while (options.size < 3) {
    const v = divide ? range(2, 10) : t + [-b, b, -a, a, 10][range(0, 4)];
    if (v > 0) options.add(v);
  }
  const hello = 'Which number lives in the empty place?';
  let chosen: number | null = null, filled = false;
  let area: Element, page: Page;
  const draw = () => {
    area.replaceChildren();
    const { tall } = page;
    const home = st.el('g', { transform: tall ? 'translate(194 64) scale(1.35)' : 'translate(170 66) scale(1.25)' }, area);
    house(st, home);
    word(st, 0, 127, '×', 24, home);
    const slot = (x: number, y: number, v: number, gap: boolean) => {
      const hidden = gap && !filled;
      paper(st, x, y, 62, 46, hidden ? CHOC : '#fffdf7', home);
      word(st, x, y + 9, hidden ? '?' : v, 26, home, hidden ? '#fffdf7' : INK);
    };
    slot(0, 60, t, !divide);
    slot(-48, 118, a, divide);
    slot(48, 118, b, false);
    const coins = [...options].sort((x, y) => x - y).map((v, i) => {
      const coin = thing(st, tall ? 74 + i * 120 : 370 + i * 92, tall ? 374 : 164, tall ? 100 : 86, tall ? 100 : 86, String(v), 'choice', () => {
        if (locked()) return;
        chosen = v;
        coins.forEach((e, j) => e.setAttribute('aria-pressed', String(j === i)));
        calm();
        ctx.sfx.tick();
      }, o => {
        const c = cut(st, o, 'mi-bob');
        st.el('circle', { r: tall ? 44 : 38, fill: '#cdeafb', stroke: INK, 'stroke-width': 2.5 }, c);
        word(st, 0, 11, v, 32, c);
      }, area, 44);
      coin.setAttribute('aria-pressed', String(v === chosen));
      return coin;
    });
  };
  say(hello);
  return {
    has: () => chosen !== null,
    draw: p => {
      page = p;
      const layer = scene(st, p, '#e3f1da', 250, 200);
      ticket(st, p.tall ? 194 : 300, fact, 24, layer);
      area = st.el('g', {}, layer);
      draw();
    },
    check: () => {
      const v = chosen!, ok = v === q.answer;
      filled = ok;
      draw();
      say(ok ? `Yes! ${a} × ${b} = ${t}` : 'Look at the three numbers in the family.');
      return { answer: v, ok };
    },
    reset: () => { chosen = null; filled = false; draw(); say(hello); },
  };
}

export function grade3Challenge(el: HTMLElement, q: ShareGroupQuestion, ctx: ToyContext): ChallengeView<number | null> {
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);

  let hoho!: Hoho, page!: Page, busy = false, acting: Promise<void> | undefined;
  let mood: 'calm' | 'happy' | 'hmm' = 'calm';
  const env: Env = {
    st, ctx, q,
    say: text => { out.textContent = text; }, // Challenge never speaks on its own
    calm: () => { mood = 'calm'; hoho.mood(mood); },
    locked: () => busy,
  };
  const play = (q.kind === 'family' ? family : q.kind === 'group' ? boats : chests)(env);
  fitted(st, p => { page = p; play.draw(p); hoho = guide(st, p); hoho.mood(mood); });

  const react = async (ok: boolean) => {
    busy = true;
    if (ok) { mood = 'happy'; st.win(page.W / 2, page.H * 0.35, hoho); }
    else { mood = 'hmm'; sad(st, hoho); }
    await st.wait(q.kind === 'group' ? 1800 : 900);
    busy = ok;
  };
  return {
    // Check calls this: the scene then acts out what the child made.
    getAnswer: () => {
      if (!play.has()) return null;
      const { answer, ok } = play.check();
      acting = react(ok);
      return answer;
    },
    hasAnswer: play.has,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { busy = false; acting = undefined; mood = 'calm'; play.reset(); hoho.mood(mood); },
    destroy: () => { st.destroy(); root.remove(); },
  };
}
