// The three grades of Measure It: Seesaw Park (grade 1), Workshop (grade 2), Market Kitchen (grade 3).
// Explore plays with them; Challenge asks a child to do something and shows what happens on Check.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { MeasureQuestion } from '../../../packs/math/measureIt';
import { button, h } from '../../../ui/dom';
import { seesaw } from './props';
import { compareTopicOne, fitted, group, guide, heavyTopic, holdsTopic, howFullTopic, longTopic, park, toolsTopic } from './grade1';
import { GRADE1_GAMES } from './grade1Challenge';
import { grade2Topics } from './grade2';
import { GRADE2_GAMES } from './grade2Challenge';
import { grade3Topics } from './grade3';
import { GRADE3_GAMES } from './grade3Challenge';
import { item, type Game } from './rest';
import { createStage, type Piece, type Stage2D } from './stage';

const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
const column = (...kids: HTMLElement[]) => h('div', { class: 'flex flex-col gap-2 w-full min-w-0' }, ...kids);

// ---------- shared props ----------
const THINGS: [string, string, number][] = [['🪶', 'a feather', 1], ['🍎', 'an apple', 2], ['🐕', 'a dog', 3], ['🚗', 'a car', 4], ['🐘', 'an elephant', 5]];
const thingNamed = (name: string) => THINGS.find(t => t[1] === name)!;
const bare = (name: string) => name.replace(/^(a|an) /, '');

// ---------- Explore ----------
type Say = (text: string) => void;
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
  const topics: [string, (st: Stage2D, say: Say) => HTMLElement][] =
    stage === 1 ? grade1(ctx, () => show(current))
    : stage === 2 ? grade2Topics(ctx, () => show(current))
    : grade3Topics(ctx);
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'mi-page' }), tools = h('div', { class: 'mi-tools' });
  let st: Stage2D | undefined, current = 0;
  const tabs = topics.map(([n], i) => button(n, () => show(i), PLAIN, 'scene-topic'));
  function show(topic: number) {
    st?.destroy();
    current = topic;
    const page = st = createStage();
    const say = (text: string) => { if (!page.alive()) return; out.textContent = text; speak(text); };
    holder.replaceChildren(page.root);
    tools.replaceChildren(topics[topic][1](page, say));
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

type Maker = (st: Stage2D, q: MeasureQuestion, ctx: ToyContext) => Game;
/** Some questions are asked in two grades, each with its own scene. */
const byGrade = (one: Maker, other: Maker): Maker => (st, q, ctx) => (ctx.stage === 1 ? one : other)(st, q, ctx);
const { chooseTool, ...ONLY_GRADE1 } = GRADE1_GAMES;
const GAMES: Record<MeasureQuestion['kind'], Maker> = {
  seesaw: seesawGame,
  ...GRADE2_GAMES,
  ...ONLY_GRADE1,
  ...GRADE3_GAMES,
  chooseTool: byGrade(chooseTool, GRADE3_GAMES.chooseTool),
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
