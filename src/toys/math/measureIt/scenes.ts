// The three worlds of Measure It: Seesaw Park (grade 1), Workshop (grade 2), Market Kitchen (grade 3).
// Explore plays with them; Challenge asks a child to do something and shows what happens on Check.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { MeasureQuestion } from '../../../packs/math/measureIt';
import { button, h } from '../../../ui/dom';
import { seesaw } from './props';
import { compareTopicOne, fitted, group, guide, heavyTopic, holdsTopic, howFullTopic, longTopic, park, toolsTopic } from './grade1';
import { GRADE1_GAMES } from './grade1Challenge';
import { grade2Topics } from './grade2';
import { GRADE2_GAMES } from './grade2Challenge';
import { REST_GAMES, REST_TOPICS, item, type Game } from './rest';
import { BLEED, createStage, type Piece, type Stage2D } from './stage';

const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
const row = (...kids: HTMLElement[]) => h('div', { class: 'grid grid-flow-col auto-cols-fr gap-2' }, ...kids);
const column = (...kids: HTMLElement[]) => h('div', { class: 'flex flex-col gap-2 w-full min-w-0' }, ...kids);

// ---------- shared props ----------
const THINGS: [string, string, number][] = [['🪶', 'a feather', 1], ['🍎', 'an apple', 2], ['🐕', 'a dog', 3], ['🚗', 'a car', 4], ['🐘', 'an elephant', 5]];
const thingNamed = (name: string) => THINGS.find(t => t[1] === name)!;
const bare = (name: string) => name.replace(/^(a|an) /, '');

function kitchen(st: Stage2D) {
  st.el('rect', { ...BLEED, fill: '#f5eedc' });
  st.piece('<path d="M14 250 V70 L60 36 L106 70 V250Z" fill="#ecd49a"/><rect x="36" y="80" width="48" height="48" rx="4" fill="#c9ecf7" stroke="#3a2a24" stroke-width="3"/><path d="M60 80 V128 M36 104 H84" stroke="#3a2a24" stroke-width="3"/>', 80);
  st.piece('<rect x="130" y="56" width="256" height="12" rx="3" fill="#8a5a34"/><path d="M150 56 v-30 h26 v30Z M196 56 v-22 h32 v22Z M330 56 v-34 h24 v34Z" fill="#d8423a" stroke="#3a2a24" stroke-width="2.5"/>', 220);
  st.piece('<path d="M-700 250 H1200 V900 H-700Z" fill="#c9a88a"/>', 0);
  st.wash();
}

// ---------- Explore ----------
type Say = (text: string) => void;
const BIG: [string, number, number, string, string][] = [['1 kg', 1000, 100, 'g', '🍚'], ['1 l', 1000, 100, 'ml', '🧃'], ['1 m', 100, 10, 'cm', '🎀'], ['1 km', 1000, 100, 'm', '👣']];

function kitchenTopic(st: Stage2D, topic: number, ctx: ToyContext, say: Say): HTMLElement {
  kitchen(st);
  const [name, total, step, unit, ch] = BIG[topic];
  const big = st.g(70, 130), face = st.el('g', {}, big);
  st.el('circle', { r: 52, fill: '#fff', stroke: '#F97316', 'stroke-width': 5 }, face);
  st.el('text', { y: -4, 'font-size': 30 }, face, ch);
  st.el('text', { y: 30, 'font-size': 20 }, face, name);
  st.loop(face, [{ scale: '1' }, { scale: '1.05' }], 900);
  const slot = (i: number) => [170 + i % 5 * 46, 90 + Math.floor(i / 5) * 60];
  for (let i = 0; i < 10; i++) {
    const [x, y] = slot(i);
    st.el('rect', { x: x - 20, y: y - 22, width: 40, height: 44, rx: 8, fill: 'none', stroke: '#C2410C', 'stroke-width': 2, 'stroke-dasharray': '5 4' });
  }
  const count = st.el('text', { x: 262, y: 230, 'font-size': 30 }, st.svg, `0 ${unit}`), pip = st.hohoAt(70, 268, 0.8);
  let n = 0, busy = false;
  say(`Break ${name} into ten small parts. Tap!`);
  return row(button(`✂️ ${ch}`, async () => {
    if (n > 9 || busy) return;
    busy = true;
    const [x, y] = slot(n), p = st.g(70, 130);
    st.thing(ch, 30, p).setAttribute('transform', 'translate(0 10)');
    await st.go(p, x, y, { r: 360, ms: 450, ease: 'cubic-bezier(.3,0,.2,1)' });
    if (!st.alive()) return;
    n++;
    busy = false;
    count.textContent = `${n * step} ${unit}`;
    pip.jump(); ctx.sfx.tick();
    void st.go(big, 70, 130, { s: 1 - n * 0.06, ms: 250 });
    if (n === 10) {
      st.win(262, 140, pip);
      count.textContent = `${total} ${unit} = ${name}`;
      say(`Ten parts of ${step} make ${name} again!`);
    } else say(`${n * step} ${unit}`);
  }, `${PLAIN} !text-3xl`, 'scene-pick'));
}

/** Grade 1 plays in mode main: scenes shaped to the screen, with nothing but pictures to tap. */
function grade1(ctx: ToyContext, again: () => void): [string, (st: Stage2D, say: Say) => HTMLElement][] {
  const bare_ = (draw: (st: Stage2D, say: Say) => void) => (st: Stage2D, say: Say) => { draw(st, say); return h('div'); };
  return [
    ['🐘 Heavy', bare_((st, say) => heavyTopic(st, ctx, say, THINGS))],
    ['🐛 Long', bare_((st, say) => longTopic(st, ctx, say))],
    ['🐠 Holds', bare_((st, say) => holdsTopic(st, ctx, say))],
    ['🐘 Compare', (st, say) => compareTopicOne(st, ctx, say, again)],
    ['🐠 How full', bare_((st, say) => howFullTopic(st, ctx, say))],
    ['🧰 Tools', bare_((st, say) => toolsTopic(st, ctx, say))],
  ];
}

/** The play card at the top of Explore: one book, one button per topic. */
export function sceneExplore(stage: number, ctx: ToyContext, speak: (text: string) => void): { el: HTMLElement; destroy(): void } {
  const first: [string, (st: Stage2D, say: Say) => HTMLElement][] =
    stage === 1 ? grade1(ctx, () => show(current))
    : stage === 2 ? grade2Topics(ctx, () => show(current))
    : BIG.map((b, i) => [`${b[4]} ${b[0]}`, (st, say) => kitchenTopic(st, i, ctx, say)]);
  const topics: typeof first = [...first, ...(REST_TOPICS[stage] ?? []).map(t => [t.name, (st: Stage2D, say: Say) => t.build({ st, say, ctx, stage, again: () => show(current) })] as typeof first[number])];
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'mi-page' }), tools = h('div', { class: 'mi-tools' });
  let st: Stage2D | undefined, current = 0;
  const tabs = topics.map(([n], i) => button(n, () => show(i), PLAIN, 'scene-topic'));
  function show(topic: number) {
    st?.destroy();
    current = topic;
    const page = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say = (text: string) => { if (!page.alive()) return; out.textContent = text; if (ready) speak(text); };
    holder.replaceChildren(page.root);
    tools.replaceChildren(topics[topic][1](page, say));
    ready = true;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
  }
  show(0);
  const el = column(h('div', { class: 'mi-tabs grid grid-cols-2 sm:grid-cols-3 gap-2' }, ...tabs), holder, out, tools);
  el.classList.add('mi-explore');
  return { el, destroy: () => st?.destroy() };
}

// ---------- Challenge ----------
/** Grade 1, mode main: the friends in the sky are the buttons; the chosen one flies onto the seesaw. */
function seesawGame(st: Stage2D, q: MeasureQuestion, ctx: ToyContext): Game {
  const ON = 0.82; // a little smaller on the plank
  let pick: string | null = null, tilt = 1, busy = false;
  // Set by every drawing (the screen can change shape in the middle of a question).
  let see: ReturnType<typeof seesaw>, hoho: ReturnType<Stage2D['hohoAt']>, pics: Map<string, Piece>;
  let spots: Map<string, [number, number]>, end: () => [number, number], k = 1;
  const bob = (e: Piece, yes: boolean) => e.children[1].classList.toggle('mi-bob', yes);
  const lean = (d: number) => { tilt = d; see.tilt(d); };
  const seat = (name: string) => { const e = pics.get(name)!; bob(e, false); see.left.append(e); st.place(e, 0, 0, 0, ON / k); };

  async function choose(name: string) {
    if (busy || pick === name) return;
    busy = true;
    const old = pick, drawing = pics;
    pick = name;
    if (tilt !== 1) { lean(1); hoho.mood('calm'); await st.wait(500); }
    if (!st.alive() || drawing !== pics) return;
    if (old) { // the one before flies home
      const e = pics.get(old)!, [x, y] = end();
      st.svg.append(e);
      st.place(e, x, y, 15, ON);
      void st.go(e, ...spots.get(old)!, { ms: 450, ease: 'ease-in-out' }).then(() => bob(e, true));
    }
    const e = pics.get(name)!, [x, y] = end();
    bob(e, false);
    st.svg.append(e);
    await st.go(e, x, y, { r: 15, s: ON, ms: 600, ease: 'cubic-bezier(.45,-0.35,.55,1)' });
    if (!st.alive() || drawing !== pics) return;
    seat(name);
    st.play(e.children[1], [{ scale: '1.2 .8' }, { scale: '1 1' }], { duration: 240 });
    ctx.sfx.tick();
    hoho.jump();
    busy = false;
  }

  fitted(st, p => {
    const { W, H, tall, ground } = p;
    busy = false;
    park(st, p);
    k = tall ? 1.2 : 1;
    const top = ground + 18 - 252 * k;
    see = group(st, `translate(${W / 2 - 200 * k} ${top}) scale(${k})`, () => seesaw(st));
    hoho = guide(st, p);
    const size = tall ? Math.min(84, H * 0.15) : Math.min(72, H * 0.24);
    /** The left end of the plank while the right side is down. */
    end = () => {
      const a = 15 * Math.PI / 180;
      return [W / 2 + (-105 * Math.cos(a) + 12 * Math.sin(a)) * k, top + (196 - 105 * Math.sin(a) - 12 * Math.cos(a)) * k];
    };
    // the heavy friend who already sits on the right
    const given = st.g(0, 0, see.right);
    st.place(given, 0, 0, 0, ON / k);
    st.thing(thingNamed(q.given!)[0], size, given);
    see.tilt(tilt);
    spots = new Map();
    pics = new Map();
    q.options.forEach((name, i) => {
      const at: [number, number] = tall ? [[68, 200, 332][i], H * [0.24, 0.17, 0.24][i]] : [W * [0.22, 0.5, 0.78][i], H * [0.3, 0.2, 0.3][i]];
      const e = item(st, at[0], at[1], thingNamed(name)[0], size, bare(name), () => { void choose(name); });
      e.setAttribute('data-role', 'game-pick');
      spots.set(name, at);
      pics.set(name, e);
    });
    if (pick) seat(pick);
  });

  return {
    tools: h('div'),
    answer: () => pick,
    async react(ok) {
      lean(ok ? -1 : 1);
      await st.wait(600);
      if (!st.alive()) return;
      if (ok) { busy = true; st.win(end()[0] + 205 * k, end()[1] - 40, hoho); }
      else { hoho.mood('hmm'); lean(0.6); }
    },
    solve: () => { pick = q.target; seat(pick); lean(-1); },
  };
}

function orderGame(st: Stage2D, q: MeasureQuestion, ctx: ToyContext): Game {
  const { parts, unit, big, ch } = q.order!;
  kitchen(st);
  const guest = st.g(350, 215);
  st.thing('🐼', 60, guest);
  const bubble = st.g(300, 70);
  st.el('rect', { x: -90, y: -34, width: 180, height: 62, rx: 20, fill: '#fff' }, bubble);
  st.el('text', { y: 6, 'font-size': 18 }, bubble, `${ch} ${q.given}`);
  const pan = st.g(170, 210);
  st.el('rect', { x: -90, y: 0, width: 180, height: 12, rx: 6, fill: '#94A3B8' }, pan);
  st.el('rect', { x: 120, y: 222, width: 100, height: 30, rx: 8, fill: '#1f5566' });
  // The display stays covered until Check: adding up is the child's job.
  const screen = st.el('text', { x: 170, y: 244, 'font-size': 20, fill: '#fff' }, st.svg, '? ? ?');
  const pip = st.hohoAt(40, 268, 0.8);
  const label = (p: number) => p >= 1000 ? `1 ${big}` : `${p} ${unit}`;
  let on: number[] = [], items: Piece[] = [];
  const total = () => on.reduce((a, b) => a + b, 0);
  const draw = (drop: boolean) => {
    screen.textContent = '? ? ?';
    items.forEach(e => e.remove());
    items = on.map((p, i) => {
      const w = p >= 1000 ? 74 : p >= 250 ? 52 : 38, e = st.g(-64 + i % 4 * 44, -22 - Math.floor(i / 4) * 42, pan);
      st.paper(e);
      st.el('rect', { x: -w / 2 + 4, y: -18, width: w - 8, height: 40, rx: 10, fill: '#0F766E' }, e);
      st.el('text', { y: 7, 'font-size': 14, fill: '#fff' }, e, label(p));
      e.style.cursor = 'pointer';
      e.addEventListener('click', () => { on.splice(i, 1); draw(false); });
      return e;
    });
    const last = items.at(-1);
    if (drop && last) { const [x, y] = last._p; st.place(last, x, y - 220); void st.go(last, x, y, { ms: 420, ease: 'cubic-bezier(.5,0,.9,.6)' }); }
  };
  const add = (p: number) => { if (on.length >= 12) return; on.push(p); draw(true); ctx.sfx.tick(); };
  return {
    tools: column(row(...parts.map(p => button(`+ ${label(p)}`, () => add(p), PLAIN, 'game-pick'))),
      h('p', { class: 'text-center text-sm font-bold text-slate-500', text: 'Tap a weight on the tray to take it off.' })),
    answer: () => on.length ? `${total()} ${unit}` : null,
    async react(ok) {
      screen.textContent = `${total()} ${unit}`;
      if (ok) { void st.go(guest, 330, 205); st.win(300, 150, pip); }
      else { pip.mood('hmm'); void st.go(guest, 350, 215, { r: total() < parseInt(q.target, 10) ? -14 : 14 }); }
    },
    solve: () => {
      let left = parseInt(q.target, 10);
      on = [];
      for (const p of parts) while (left >= p) { on.push(p); left -= p; }
      draw(false);
      screen.textContent = q.target;
    },
  };
}

type Maker = (st: Stage2D, q: MeasureQuestion, ctx: ToyContext) => Game;
/** Some questions are asked in two grades, each with its own scene. */
const byGrade = (one: Maker, other: Maker): Maker => (st, q, ctx) => (ctx.stage === 1 ? one : other)(st, q, ctx);
const { chooseTool, ...ONLY_GRADE1 } = GRADE1_GAMES;
const GAMES: Record<MeasureQuestion['kind'], Maker> = {
  seesaw: seesawGame, order: orderGame,
  ...REST_GAMES,
  ...GRADE2_GAMES,
  ...ONLY_GRADE1,
  chooseTool: byGrade(chooseTool, REST_GAMES.chooseTool),
  // Grade 3 asks these two as well, and keeps its older scenes.
  scaleRead: (st, q, ctx) => (ctx.stage === 2 ? GRADE2_GAMES : REST_GAMES).scaleRead(st, q, ctx),
  sensible: (st, q, ctx) => (ctx.stage === 2 ? GRADE2_GAMES : REST_GAMES).sensible(st, q, ctx),
};

function build(el: HTMLElement, q: MeasureQuestion, ctx: ToyContext) {
  const st = createStage(), game = GAMES[q.kind](st, q, ctx);
  const root = column(h('div', { class: 'mi-page' }, st.root), game.tools);
  root.classList.add('mi-game', 'max-w-[640px]', 'mx-auto');
  el.append(root);
  return { game, destroy: () => { st.destroy(); root.remove(); } };
}

export function gameChallenge(el: HTMLElement, q: MeasureQuestion, ctx: ToyContext, ok: (answer: string | null) => boolean): ChallengeView<string | null> {
  let page = build(el, q, ctx);
  let acting: Promise<void> | undefined;
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      const a = page.game.answer();
      acting = a === null ? undefined : page.game.react(ok(a));
      return a;
    },
    // The verdict (and the next question) waits until the scene has finished showing it.
    settle: () => acting,
    hasAnswer: () => page.game.answer() !== null,
    reset: () => { page.destroy(); page = build(el, q, ctx); },
    destroy: () => page.destroy(),
  };
}

export function gameShow(el: HTMLElement, q: MeasureQuestion, ctx: ToyContext): View {
  const page = build(el, q, ctx);
  page.game.solve();
  // Pictures in the scene are buttons too, so the whole page stops listening.
  el.querySelectorAll<HTMLElement>('[data-role="scene"]').forEach(e => { e.style.pointerEvents = 'none'; });
  el.querySelectorAll<HTMLButtonElement | HTMLInputElement>('button, input').forEach(b => { b.disabled = true; });
  return { destroy: page.destroy };
}
