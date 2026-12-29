// Share & Group as pop-up book scenes: grade 2 picnic, grade 3 harbour (approved mockup phase2-sharegroup-popup.html).
// Grade 2 plays in mode main (grade2.ts, grade2Challenge.ts); the pages here are grade 3.
// Explore makes up its own examples. Challenge draws the question from the content pack.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { ShareGroupQuestion } from '../../../packs/math/shareGroup';
import { button, h } from '../../../ui/dom';
import { L } from '../measureIt/art';
import { chooser, tap } from '../measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../measureIt/stage';
import { sad, type Hoho } from '../mirrorMove/page';
import { box, cut, word } from '../count20/scenes';
import { grade1Explore } from '../patterns/grade1';
import { GRADE2_TOPICS } from './grade2';
import { grade2Challenge } from './grade2Challenge';

const INK = '#3a2a24';
const CHOC = '#8a5a34';
const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
type Say = (text: string) => void;
type Answer = ChallengeView<number | null>;

const spoken = (t: string) => t.replace(/÷/g, ' divided by ').replace(/×/g, ' times ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ');
const range = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));

// ---------- paper pieces ----------
export function page(st: Stage2D, sky = '#fdeccd') {
  st.svg.setAttribute('viewBox', '0 0 400 400');
  st.el('rect', { width: 400, height: 400, fill: sky });
  st.piece(`<path d="M-10 64 Q40 28 90 64 T190 64 T290 64 T410 64 V-10 H-10Z" fill="#f0a08a" ${L}/>`, 80);
  st.piece(`<path d="M-10 374 H410 V410 H-10Z" fill="#c98a4b" ${L}/>`, 0);
  st.el('rect', { width: 400, height: 400, fill: '#fffaf0', opacity: 0.45 });
}
export const paper = (st: Stage2D, x: number, y: number, w: number, ht: number, fill = '#fffdf7', parent: Element = st.svg, rx = 12) =>
  box(st, x - w / 2, y - ht / 2, w, ht, fill, parent, rx);
/** A picture button with its own finger area. */
export function thing(st: Stage2D, x: number, y: number, w: number, ht: number, label: string, role: string, fn: () => void, draw?: (o: Piece) => void, parent: Element = st.svg, rx = 16) {
  const o = st.g(x, y, parent);
  o.classList.add('fp-card');
  st.el('rect', { class: 'mi-ring', x: -w / 2, y: -ht / 2, width: w, height: ht, rx }, o);
  draw?.(o);
  st.el('rect', { x: -w / 2, y: -ht / 2, width: w, height: ht, fill: 'transparent' }, o);
  o.dataset.role = role;
  return tap(o, label, fn) as Piece;
}
/** A small drawing that never takes a tap. */
export function deco(st: Stage2D, x: number, y: number, role: string, parent: Element) {
  const o = st.g(x, y, parent);
  o.style.pointerEvents = 'none';
  o.dataset.role = role;
  return o;
}
export function cookie(st: Stage2D, x: number, y: number, r: number, parent: Element) {
  const o = deco(st, x, y, 'cookie', parent), c = cut(st, o);
  st.el('circle', { r, fill: '#e8b86a', stroke: INK, 'stroke-width': 1.5 }, c);
  for (const [a, b] of [[-0.4, -0.3], [0.35, -0.1], [-0.05, 0.4]]) st.el('circle', { cx: a * r, cy: b * r, r: r * 0.17, fill: CHOC }, c);
  return o;
}
function duck(st: Stage2D, x: number, y: number, parent: Element) {
  const o = deco(st, x, y, 'duck', parent), c = cut(st, o);
  st.el('ellipse', { rx: 9, ry: 7, fill: '#ffd766', stroke: INK, 'stroke-width': 1.5 }, c);
  st.el('circle', { cx: 6, cy: -7, r: 5, fill: '#ffd766', stroke: INK, 'stroke-width': 1.5 }, c);
  st.el('path', { d: 'M10 -8 l7 2 l-7 3Z', fill: '#F59E0B' }, c);
  st.el('circle', { cx: 7, cy: -8, r: 1, fill: INK }, c);
  return o;
}
function hull(st: Stage2D, w: number, parent: Element) {
  st.el('path', { d: `M${-w / 2} 0 H${w / 2} L${w / 2 - 10} 20 H${-w / 2 + 10}Z`, fill: '#d8423a', stroke: INK, 'stroke-width': 2.5 }, parent);
}
const rod = (st: Stage2D, x: number, y: number, parent: Element) => {
  const o = deco(st, x, y, 'ten', parent);
  st.el('rect', { x: -3, y: -19, width: 6, height: 38, rx: 2, fill: '#4fb3ea', stroke: INK, 'stroke-width': 1.2 }, o);
  return o;
};
const one = (st: Stage2D, x: number, y: number, parent: Element) => {
  const o = deco(st, x, y, 'one', parent);
  st.el('rect', { x: -4, y: -4, width: 8, height: 8, rx: 2, fill: '#e8413a', stroke: INK, 'stroke-width': 1.2 }, o);
  return o;
};
/** Arrives from (dx, dy) away, over an arc. */
export const fly = (st: Stage2D, o: Element, dx: number, dy: number, ms = 420, delay = 0) =>
  st.play(o.firstElementChild!, [{ translate: `${dx}px ${dy}px` }, { translate: `${dx / 2}px ${dy / 2 - 46}px`, offset: 0.5 }, { translate: '0px 0px' }], { duration: ms, delay, easing: 'ease-out', fill: 'backwards' });
/** A round paper button with a number on it. */
function coin(st: Stage2D, x: number, y: number, v: number, pick: () => void, parent: Element) {
  return thing(st, x, y, 68, 68, String(v), 'choice', pick, o => {
    const c = cut(st, o, 'mi-bob');
    st.el('circle', { r: 30, fill: '#cdeafb', stroke: INK, 'stroke-width': 2.5 }, c);
    word(st, 0, 9, v, 26, c);
  }, parent, 34);
}
const numberTag = (st: Stage2D, x: number, y: number, v: number, label: string, role: string, fn: () => void, w = 72) =>
  thing(st, x, y, w, 56, label, role, fn, o => { paper(st, 0, 0, w - 8, 48, '#cdeafb', o); word(st, 0, 8, v, 22, o); });

// ---------- Explore ----------
interface Page { st: Stage2D; ctx: ToyContext; say: Say }
type Topic = [string, (p: Page) => void];

/** Grade 3: the same 12 ducks, shared into boats or filling boats. */
function boatsTopic({ st, ctx, say }: Page) {
  page(st, '#cdeafb');
  const total = 12;
  let k = 3, way = 'share';
  const area = st.el('g'), sum = word(st, 216, 46, '', 28), line = word(st, 200, 78, '', 16);
  sum.dataset.role = 'sum';
  const draw = () => {
    area.replaceChildren();
    const boats = way === 'share' ? k : total / k, each = total / boats, cols = Math.min(boats, 3), w = 380 / cols;
    for (let i = 0; i < boats; i++) {
      const x = 10 + w * (i % cols + 0.5), y = 150 + Math.floor(i / cols) * 78;
      hull(st, Math.min(w - 10, 120), cut(st, st.g(x, y, area), 'mi-bob'));
      for (let s = 0; s < each; s++) {
        const dx = (s % 4 - (Math.min(each, 4) - 1) / 2) * 24, dy = -10 - Math.floor(s / 4) * 17;
        const turn = way === 'share' ? s * boats + i : i * each + s;
        fly(st, duck(st, x + dx, y + dy, area), 200 - x - dx, 330 - y - dy, 380, turn * 110);
      }
    }
    sum.textContent = way === 'share' ? `${total} ÷ ${k} = ${each}` : `${total} ÷ ${k} = ${boats}`;
    line.textContent = way === 'share' ? `Shared into ${k} boats: ${each} in each boat.` : `${k} in each boat: ${boats} boats.`;
  };
  const signs: SVGElement[] = [];
  ([['share', 'Share boats', 150], ['group', 'Fill boats', 300]] as const).forEach(([v, label, x]) => {
    const sign = thing(st, x, 318, 140, 52, label, 'way', () => {
      way = v;
      ctx.sfx.tick();
      signs.forEach(s => s.setAttribute('aria-pressed', String(s === sign)));
      draw();
      say(line.textContent!);
    }, o => { paper(st, 0, 0, 132, 44, '#fffdf7', o); word(st, 0, 6, label, 17, o); });
    sign.setAttribute('aria-pressed', String(v === way));
    signs.push(sign);
  });
  [2, 3, 4].forEach((v, i) => numberTag(st, 140 + i * 80, 370, v, `Use ${v}`, 'count', () => {
    k = v;
    ctx.sfx.tick();
    draw();
    say(line.textContent!);
  }));
  draw();
  say(line.textContent!);
}

/** The fact-family house: the roof holds the total, the windows hold the two factors. */
function house(st: Stage2D, roofY: number, parent: Element = st.svg) {
  st.el('path', { d: `M80 ${roofY + 86} L200 ${roofY} L320 ${roofY + 86}Z`, fill: '#d8423a', stroke: INK, 'stroke-width': 2.5 }, cut(st, parent));
  paper(st, 200, roofY + 118, 200, 66, '#f9e3c4', parent);
}

/** Grade 3: hide one number of the family, then find it with the other two. */
function familyTopic({ st, ctx, say }: Page) {
  page(st, '#e3f1da');
  let a = 4, b = 6, hide: 't' | 'a' | 'b' | null = null;
  const area = st.el('g'), eq = word(st, 216, 382, '', 26);
  eq.dataset.role = 'sum';
  const draw = () => {
    area.replaceChildren();
    const value = { t: a * b, a, b };
    house(st, 22, area);
    for (const [key, x, y] of [['t', 200, 82], ['a', 152, 140], ['b', 248, 140]] as const) {
      thing(st, x, y, 70, 54, hide === key ? 'Open' : 'Hide this number', `window-${key}`, () => {
        hide = hide === key ? null : key;
        ctx.sfx.tick();
        draw();
        say(!hide ? 'All three numbers make one family.'
          : hide === 't' ? `Hidden roof. Multiply to find it. ${a} × ${b}`
          : `Hidden window. Divide to find it. ${a * b} ÷ ${hide === 'a' ? b : a}`);
      }, o => {
        paper(st, 0, 0, 62, 46, hide === key ? CHOC : '#fffdf7', o);
        word(st, 0, 9, hide === key ? '?' : value[key], 26, o, hide === key ? '#fffdf7' : INK);
      }, area);
    }
    word(st, 200, 149, '×', 24, area);
    thing(st, 206, 268, 250, 156, 'New family', 'garden', () => {
      a = range(2, 6);
      do b = range(3, 9); while (b === a);
      hide = null;
      ctx.sfx.tick();
      draw();
      say(`${a} rows of ${b} flowers.`);
    }, o => paper(st, 0, 0, 246, 152, '#c98a4b', o), area);
    const q = Math.min(24, 226 / b, 138 / a);
    for (let y = 0; y < a; y++) {
      for (let x = 0; x < b; x++) {
        const f = deco(st, 206 + (x - (b - 1) / 2) * q, 268 + (y - (a - 1) / 2) * q, 'flower', area), c = cut(st, f);
        st.el('circle', { r: q * 0.36, fill: y % 2 ? '#f58b84' : '#ffcf3f', stroke: INK, 'stroke-width': 1.5 }, c);
        st.el('circle', { r: q * 0.13, fill: '#fffdf7', stroke: INK, 'stroke-width': 1.5 }, c);
      }
    }
    eq.textContent = hide === 't' ? `${a} × ${b} = ?` : hide === 'a' ? `${a * b} ÷ ${b} = ?` : hide === 'b' ? `${a * b} ÷ ${a} = ?` : `${a} × ${b} = ${a * b}`;
  };
  draw();
  say('Tap a number to hide it. How can you find it again?');
}

/** Grade 3: share the tens, break the spare ten, then share the ones. */
function treasureTopic({ st, ctx, say }: Page) {
  page(st);
  let d = 4, q = 21, step = 0;
  const area = st.el('g'), eq = word(st, 216, 46, '', 30), line = word(st, 200, 78, '', 17);
  eq.dataset.role = 'sum';
  const draw = () => {
    area.replaceChildren();
    const total = d * q, tens = Math.floor(total / 10), ones = total % 10, tq = Math.floor(q / 10), spare = tens - tq * d, oq = q % 10, w = 384 / d;
    for (let i = 0; i < d; i++) {
      const x = 8 + w * (i + 0.5);
      paper(st, x, 162, w - 8, 112, '#f6b45e', area).dataset.role = 'chest';
      if (step > 0) {
        for (let s = 0; s < tq; s++) {
          const sx = x + (s % 6 - (Math.min(tq, 6) - 1) / 2) * 9, sy = 132 + Math.floor(s / 6) * 42, o = rod(st, sx, sy, area);
          if (step === 1) fly(st, o, 200 - sx, 276 - sy, 450, s * 120);
        }
      }
      if (step > 2) {
        for (let s = 0; s < oq; s++) {
          const sx = x + (s % 4 - 1.5) * 11, sy = 184 + Math.floor(s / 4) * 11;
          fly(st, one(st, sx, sy, area), 200 - sx, 290 - sy, 400, s * 90 + i * 30);
        }
      }
    }
    const poolTens = step ? spare : tens, poolOnes = step < 2 ? ones : step === 2 ? spare * 10 + ones : 0;
    thing(st, 212, 286, 300, 116, step < 3 ? 'Share the treasure' : 'Start over', 'treasure', () => {
      step = step < 3 ? step + 1 : 0;
      if (step === 2 && !spare) step = 3; // no spare ten to break
      ctx.sfx.tick();
      draw();
      say(line.textContent!);
    }, o => {
      paper(st, 0, 0, 292, 112, '#c9d3da', o);
      for (let s = 0; s < poolTens; s++) rod(st, -134 + s * 11, -24, o);
      for (let s = 0; s < poolOnes; s++) one(st, -134 + (s % 24) * 11.5, 16 + Math.floor(s / 24) * 12, o);
    }, area);
    eq.textContent = step === 3 ? `${total} ÷ ${d} = ${q}` : `${total} ÷ ${d}`;
    line.textContent = ['Tap the treasure to share the tens.', `Tens shared: ${tq * 10} each.`, 'Break the spare ten into ones.', tq ? `${tq * 10} + ${oq} = ${q} each.` : `${q} each.`][step];
  };
  [2, 3, 4, 5].forEach((v, i) => numberTag(st, 136 + i * 68, 370, v, `${v} chests`, 'count', () => {
    d = v;
    q = range(11, Math.floor(100 / v));
    step = 0;
    ctx.sfx.tick();
    draw();
    say(line.textContent!);
  }, 64));
  draw();
  say(line.textContent!);
}

const TOPICS: Topic[] = [['Boats', boatsTopic], ['Family', familyTopic], ['Treasure', treasureTopic]];

export function sceneExplore(el: HTMLElement, ctx: ToyContext): View {
  if (ctx.stage === 2) {
    const view = grade1Explore(el, ctx, GRADE2_TOPICS);
    el.querySelector<HTMLElement>('.mi-tabs')!.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))'; // two tabs here
    return view;
  }
  const topics = TOPICS;
  let topic = 0;
  const out = h('p', { class: 'flex-1 text-center font-display font-bold text-lg min-h-14', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const hear = button('🔊', () => { void ctx.speech.speak(spoken(out.textContent ?? '')).catch(() => {}); }, 'bg-white border-2 border-slate-300 text-xl rounded-full', 'speak');
  hear.setAttribute('aria-label', 'Hear it again');
  const holder = h('div');
  let st: Stage2D | undefined;
  const tabs = topics.map(([name], i) => button(name, () => { topic = i; show(); }, PLAIN, 'scene-topic'));
  function show() {
    st?.destroy();
    const sheet = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say: Say = text => {
      if (!sheet.alive()) return;
      out.textContent = text;
      if (ready && ctx.autoRead) void ctx.speech.speak(spoken(text)).catch(() => {});
    };
    holder.replaceChildren(sheet.root);
    topics[topic][1]({ st: sheet, ctx, say });
    sheet.hohoAt(34, 396, 0.4); // added last, so Hoho stands in front of the scenery
    ready = true;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
  }
  show();
  const root = h('div', { class: 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'grid grid-flow-col auto-cols-fr gap-2' }, ...tabs), holder, h('div', { class: 'flex items-center gap-2' }, out, hear));
  el.append(root);
  return { destroy: () => { st?.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
interface Scene {
  st: Stage2D; say: Say; ctx: ToyContext; pip: Hoho;
  /** Check calls this: the scene then reacts to what the child made. */
  react(correct: boolean, yes: string, no: string): void;
}
/** `has`: something to check yet? `answer` is read once per Check, and the scene reacts to it. */
interface Play { has(): boolean; answer(): number; reset(): void }

export function challenge(el: HTMLElement, ctx: ToyContext, sky: string, ticket: string, size: number, build: (s: Scene) => Play): Answer {
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const say: Say = text => { out.textContent = text; }; // Challenge never speaks on its own
  const root = h('div', { class: 'flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, st.root, out);
  el.append(root);
  page(st, sky);
  const pip = st.hohoAt(34, 396, 0.4);
  paper(st, 200, 62, 384, 40);
  word(st, 200, 68, ticket, size);
  const react = (correct: boolean, yes: string, no: string) => {
    if (correct) { st.win(200, 200, pip); say(yes); return; }
    sad(st, pip);
    say(no);
  };
  const play = build({ st, say, ctx, pip, react });
  const reset = () => { play.reset(); pip.mood('calm'); };
  return { getAnswer: () => (play.has() ? play.answer() : null), hasAnswer: play.has, reset, destroy: () => { st.destroy(); root.remove(); } };
}

/** Grade 3: fill the first chest with a guess; Check gives every chest the same. */
function chestsChallenge(el: HTMLElement, q: ShareGroupQuestion, ctx: ToyContext): Answer {
  const { total, parts: d, answer: want } = q;
  const calc = q.kind === 'calc';
  return challenge(el, ctx, '#cdeafb', calc ? `${total} ÷ ${d} = ?` : `${total} shells, ${d} chests. How many in each?`, calc ? 26 : 16, ({ st, say, react }) => {
    let tens = 0, ones = 0;
    const cols = Math.min(d, 5), w = 388 / cols, area = st.el('g');
    const value = () => tens * 10 + ones;
    const draw = (copy = false) => {
      area.replaceChildren();
      for (let i = 0; i < d; i++) {
        const x = 6 + w * (i % cols + 0.5), y = 144 + Math.floor(i / cols) * 104;
        paper(st, x, y, Math.min(w - 6, 110), 96, i ? '#e4d8c4' : '#f6b45e', area).dataset.role = 'chest';
        if (i && !copy) { word(st, x, y + 10, '?', 30, area); continue; }
        const arrive = (o: Element, n: number) => { if (i) fly(st, o, 6 + w * 0.5 - x, 144 - y, 500, n * 60 + i * 40); };
        for (let s = 0; s < tens; s++) arrive(rod(st, x + (s % 5 - (Math.min(tens, 5) - 1) / 2) * 9, y - 22 + Math.floor(s / 5) * 9, area), s);
        for (let s = 0; s < ones; s++) arrive(one(st, x + (s % 5 - (Math.min(ones, 5) - 1) / 2) * 11, y + 14 + Math.floor(s / 5) * 11, area), s + tens);
      }
      // Added last, so the first chest takes the tap: what is in it can be taken out again.
      const fx = 6 + w * 0.5, fw = Math.min(w - 6, 110);
      const take = (ten: boolean) => {
        if (!(ten ? tens : ones)) return;
        if (ten) tens--; else ones--;
        ctx.sfx.tick();
        draw();
      };
      if (total > 19) {
        thing(st, fx, 120, fw, 48, 'Take ten back', 'take-ten', () => take(true), undefined, area);
        thing(st, fx, 168, fw, 48, 'Take one back', 'take-one', () => take(false), undefined, area);
      } else thing(st, fx, 144, fw, 96, 'Take one back', 'take-one', () => take(false), undefined, area);
    };
    const big = total > 19;
    const add = (ten: boolean) => {
      if (ten ? tens >= 9 : ones >= (big ? 9 : 20)) return;
      if (ten) tens++; else ones++;
      ctx.sfx.tick();
      draw();
    };
    if (big) thing(st, 170, 336, 100, 70, 'Put ten in the first chest', 'add-ten', () => add(true), o => {
      paper(st, 0, 0, 92, 62, '#fffdf7', o);
      rod(st, -16, 0, o);
      word(st, 14, 8, '+10', 20, o);
    });
    thing(st, big ? 290 : 230, 336, 100, 70, 'Put one in the first chest', 'add-one', () => add(false), o => {
      paper(st, 0, 0, 92, 62, '#fffdf7', o);
      one(st, -20, 0, o);
      word(st, 14, 8, '+1', 20, o);
    });
    draw();
    say('Fill the first chest. Tap it to take one back.');
    return {
      has: () => value() > 0,
      answer: () => {
        const v = value();
        draw(true);
        react(v === want, `Yes! ${total} ÷ ${d} = ${v}`, v * d > total ? `Too many. ${d} chests of ${v} need more than ${total}.` : `${total - v * d} are left over. Each chest can take more.`);
        return v;
      },
      reset: () => { tens = 0; ones = 0; draw(); },
    };
  });
}

/** Grade 3: add the boats needed; Check lets the ducks swim in. */
function boatsChallenge(el: HTMLElement, q: ShareGroupQuestion, ctx: ToyContext): Answer {
  const { total, parts: size, answer: want } = q;
  return challenge(el, ctx, '#cdeafb', `${total} ducks, ${size} in a boat. How many boats?`, 17, ({ st, say, react }) => {
    let boats = 0;
    const area = st.el('g');
    const draw = (load = false) => {
      area.replaceChildren();
      let left = total;
      for (let i = 0; i < boats; i++) {
        const x = 45 + (i % 5) * 77.5, y = 150 + Math.floor(i / 5) * 86, n = load ? Math.min(size, left) : 0;
        left -= n;
        thing(st, x, y, 74, 76, 'Send a boat home', 'boat', () => { boats--; ctx.sfx.tick(); draw(); },
          o => hull(st, 70, cut(st, st.g(0, 12, o), 'mi-bob')), area);
        for (let s = 0; s < n; s++) {
          const dx = (s % 4 - (Math.min(n, 4) - 1) / 2) * 17, dy = 4 - Math.floor(s / 4) * 14;
          fly(st, duck(st, x + dx, y + dy, area), 200 - x - dx, 330 - y - dy, 380, (i * size + s) * 55);
        }
      }
      if (load) for (let s = 0; s < left; s++) duck(st, 92 + (s % 14) * 20, 282 + Math.floor(s / 14) * 18, area);
    };
    thing(st, 220, 348, 190, 64, 'Add a boat', 'boat-more', () => {
      if (boats >= 10) return;
      boats++;
      ctx.sfx.tick();
      draw();
    }, o => { paper(st, 0, 0, 182, 56, '#fffdf7', o); word(st, 0, 7, '+ boat', 22, o); });
    say(`Each boat takes ${size} ducks. Add the boats you need.`);
    return {
      has: () => boats > 0,
      answer: () => {
        draw(true);
        react(boats === want, `Yes! ${total} ÷ ${size} = ${boats}`, boats < want ? 'Some ducks have no boat. Add more.' : 'There are empty boats. Send some home.');
        return boats;
      },
      reset: () => { boats = 0; draw(); },
    };
  });
}

/** Grade 3 fact family: tap the number that lives in the empty place of the house. */
function houseChallenge(el: HTMLElement, q: ShareGroupQuestion, ctx: ToyContext): Answer {
  const b = q.parts, t = q.total, a = t / b;
  const divide = q.answer === a;
  const fact = divide ? `${a} × ${b} = ${t}, so ${t} ÷ ${b} = ?` : `${t} ÷ ${b} = ${a}, so ${a} × ${b} = ?`;
  return challenge(el, ctx, '#e3f1da', fact, 20, ({ st, say, react }) => {
    house(st, 92);
    word(st, 200, 219, '×', 24);
    const slot = (x: number, y: number, v: number, hidden: boolean) => {
      paper(st, x, y, 62, 46, hidden ? CHOC : '#fffdf7');
      return word(st, x, y + 9, hidden ? '?' : v, 26, st.svg, hidden ? '#fffdf7' : INK);
    };
    const roof = slot(200, 152, t, !divide), left = slot(152, 210, a, divide);
    slot(248, 210, b, false);
    const gap = divide ? left : roof;
    const options = new Set([q.answer]);
    while (options.size < 3) {
      const v = divide ? range(2, 10) : t + [-b, b, -a, a, 10][range(0, 4)];
      if (v > 0) options.add(v);
    }
    const area = st.el('g');
    let ch = chooser(ctx);
    const draw = () => {
      area.replaceChildren();
      ch = chooser(ctx);
      gap.textContent = '?';
      gap.setAttribute('fill', '#fffdf7');
      [...options].sort((x, y) => x - y).forEach((v, i) => ch.add(String(v), pick => coin(st, 110 + i * 96, 310, v, pick, area)));
    };
    draw();
    say('Which number lives in the empty place?');
    return {
      has: () => ch.get() !== null,
      answer: () => {
        const v = Number(ch.get()), ok = v === q.answer;
        if (ok) { gap.textContent = String(v); gap.setAttribute('fill', INK); gap.previousElementSibling!.querySelector('rect')!.setAttribute('fill', '#fffdf7'); }
        react(ok, `Yes! ${a} × ${b} = ${t}`, 'Look at the three numbers in the family.');
        return v;
      },
      reset: draw,
    };
  });
}

export function sceneChallenge(el: HTMLElement, q: ShareGroupQuestion, ctx: ToyContext): Answer {
  if (ctx.stage === 2) return grade2Challenge(el, q, ctx);
  if (q.kind === 'family') return houseChallenge(el, q, ctx);
  if (q.kind === 'calc') return chestsChallenge(el, q, ctx);
  return q.kind === 'share' ? chestsChallenge(el, q, ctx) : boatsChallenge(el, q, ctx);
}
