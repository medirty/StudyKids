// Grade 1 in mode main: the same pictures, laid out to the shape of the screen. Every drawing is made
// again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { ChainAnswer, ChainQuestion, Explore1 } from '../../../packs/gp/causeChain';
import { button, h } from '../../../ui/dom';
import { fitted } from '../../math/measureIt/grade1';
import { createStage, type Stage2D } from '../../math/measureIt/stage';
import { guide } from '../../math/patterns/grade1';
import { card } from '../questionQuest/art';
import { stamp, tile } from '../sourceSleuth/scenes';
import { YES } from '../sourceSleuth/art';
import { art, hop, pic, press, shake, word, type Art } from '../whoseView/scenes';
import {
  BEE, BIN, BUCKET, CLOUD, COAT, DROOPY, DROP, DUCK, FIG, FLOWER, HAT, line, LITTER, POT, REASON_ART,
  SCENE_ART, SPARK, SPROUT, SUN, TAPW, UMBRELLA,
} from './art';
import { action, beat, fall, paper, read, swim } from './scenes';

type Page = Parameters<Parameters<typeof fitted>[1]>[0];
type Say = (short: string, long: string) => void;
type Box = [x: number, y: number, w: number, h: number];

/** Sky and ground fill the screen; the returned layer holds `box`, as large as it fits and in the middle. */
export function backdrop(st: Stage2D, p: Page, sky: string, floor: number, [x, y, w, ht]: Box, top: number, hohoSide = 104) {
  const { W, H, tall } = p;
  const y1 = tall ? H - 62 : H - 6;
  const fit = (side: number) => {
    const s = Math.min((W - 2 * side) / w, (y1 - top) / ht);
    return { s, tx: (W - w * s) / 2 - x * s, ty: top + (y1 - top - ht * s) / 2 - y * s };
  };
  let { s, tx, ty } = fit(tall ? 6 : 14);
  // A wide picture that reaches down to Hoho leaves the same room on both sides.
  if (!tall && ty + (y + ht) * s > H - 92 && tx + x * s < hohoSide) ({ s, tx, ty } = fit(hohoSide));
  const fy = ty + floor * s;
  st.el('rect', { ...p.all, fill: sky });
  st.el('path', { d: `M-900 ${fy} H0 Q${W / 4} ${fy - 12} ${W / 2} ${fy} T${W} ${fy - 4} H${W + 900} V${H + 900} H-900Z`, fill: '#cfe3a4' });
  st.el('rect', { ...p.all, fill: '#fffaf0', opacity: 0.45 });
  return st.el('g', { transform: `translate(${tx} ${ty}) scale(${s})` });
}

// ---------- Explore ----------
export interface Play { st: Stage2D; p: Page; say: Say; ctx: ToyContext; hoho: ReturnType<typeof guide>; layer: SVGElement }
/** `draw` paints the whole picture from the state `s`. */
export interface Topic { name: string; hello: string; intro?: string; sky: string; floor: number; box: (tall: boolean) => Box; draw: (play: () => Play) => void }

const GEAR = { hat: HAT, umbrella: UMBRELLA, coat: COAT };

/** Change the sky, give Kai something. */
function weather(set: Explore1['wear']): () => Topic {
  return () => {
    let sky = 0, worn: keyof typeof GEAR | null = null;
    return {
      name: set.tab, hello: set.intro.short, intro: set.intro.long, sky: '#bfe6f7', floor: 370,
      box: tall => (tall ? [6, 30, 388, 450] : [56, 30, 544, 360]),
      draw(play) {
        const { st, p, layer } = play();
        const air = st.g(0, 0, layer), kid = st.g(0, 0, layer), gear = st.g(0, 0, layer);
        function paint(fresh: boolean) {
          const { say, hoho } = play();
          air.replaceChildren(); kid.replaceChildren(); gear.replaceChildren();
          const now = set.skies[sky].id;
          if (now === 'sun') beat(st, paper(st, air, SUN, 206, 74, 1.8));
          else {
            [110, 228].forEach(x => paper(st, air, CLOUD, x, 70, 1.2));
            for (let i = 0; i < 8; i++) {
              const flake = line('M-6 0 H6 M0 -6 V6 M-4 -4 L4 4 M-4 4 L4 -4', '#4fb3ea', 2);
              fall(st, art(st, air, now === 'rain' ? DROP : flake, 70 + i * 38, 112 + (now === 'rain' ? 0 : (i % 3) * 24), now === 'rain' ? 0.6 : 1), now === 'rain' ? 900 : 1300, i * 137 % 900);
            }
          }
          const result = worn ? set.results[`${now} ${worn}`] : null;
          const me = paper(st, kid, FIG.boy(result?.mood ?? 'calm'), 200, 330, 2.5);
          if (worn === 'hat') paper(st, gear, HAT, 200, 148, 1.45);
          if (worn === 'coat') paper(st, gear, COAT, 200, 286, 1.55);
          if (worn === 'umbrella') paper(st, gear, UMBRELLA, 262, 152, 2.4);
          if (!result) return;
          if (result.mood === 'happy') { hop(st, me.b); hoho.mood('happy'); if (fresh) st.burst(p.W / 2, p.H * 0.3); }
          else { shake(st, me.b); hoho.mood('hmm'); }
          if (fresh) say(result.short, result.long);
        }
        const [sx, sy] = p.tall ? [334, 78] : [540, 90];
        action(pic(st, sx, sy, 110, 92, set.sky, 'sky', () => {
          const { ctx, say, hoho } = play();
          sky = (sky + 1) % set.skies.length;
          ctx.sfx.tick();
          paint(true);
          if (!worn) { hoho.mood('calm'); say(set.skies[sky].short, set.skies[sky].long); }
        }, b => {
          art(st, b, card(100, 84, '#fffdf7', 20));
          art(st, b, SUN, -18, -6, 0.6);
          art(st, b, CLOUD, 14, -2, 0.55);
          word(st, b, 0, 34, set.sky, 15);
        }, layer));
        set.items.forEach((item, i) => {
          const [x, y] = p.tall ? [108 + i * 112, 420] : [410, 90 + i * 118];
          action(tile(st, x, y, 104, 112, [item.name, GEAR[item.id]], item.name, 'wear', () => {
            const { ctx, say, hoho } = play();
            worn = worn === item.id ? null : item.id;
            ctx.sfx.tick();
            if (!worn) { hoho.mood('calm'); say(set.off.short, set.off.long); }
            paint(true);
          }, '#fffdf7', 1, layer));
        });
        paint(false);
      },
    };
  };
}

const JOBS: Record<string, { icon: string; paint: (st: Stage2D, a: Element, on: boolean) => void }> = {
  rubbish: { icon: LITTER, paint: (st, a, on) => {
    paper(st, a, BIN, 92, 262, 1.3);
    if (!on) return void paper(st, a, LITTER, 48, 296, 1.1);
    hop(st, paper(st, a, DUCK, 52, 292, 0.9).b);
    paper(st, a, SPARK, 66, 204, 0.7);
  } },
  plant: { icon: SPROUT, paint: (st, a, on) => {
    paper(st, a, POT, 200, 286, 2);
    if (!on) return void paper(st, a, DROOPY, 200, 286, 2);
    paper(st, a, FLOWER, 200, 246, 2);
    swim(st, paper(st, a, BEE, 236, 178, 0.7));
    for (let k = 0; k < 3; k++) fall(st, art(st, a, DROP, 176 + k * 22, 180, 0.6), 800, k * 200);
  } },
  tap: { icon: TAPW, paint: (st, a, on) => {
    paper(st, a, TAPW, 330, 210, 1.6);
    paper(st, a, BUCKET, 338, 292, 1.3);
    if (on) return void paper(st, a, SPARK, 372, 190, 0.6);
    for (let k = 0; k < 5; k++) fall(st, art(st, a, DROP, 346, 238 + k * 6, 0.7), 600, k * 120);
  } },
};

/** Three small jobs in the park. A wide screen puts more room between them. */
function parkJobs(set: Explore1['help']): () => Topic {
  return () => {
    const done = set.jobs.map(() => false);
    let cheered = false;
    return {
      name: set.tab, hello: set.intro.short, intro: set.intro.long, sky: '#d9f0fb', floor: 330,
      box: tall => (tall ? [6, 150, 388, 346] : [-50, 150, 500, 330]),
      draw(play) {
        const { st, p, layer } = play();
        const gap = p.tall ? 0 : 60;
        const areas = set.jobs.map((_, i) => st.el('g', { transform: `translate(${(i - 1) * gap} 0)` }, layer));
        const paint = (i: number) => { areas[i].replaceChildren(); JOBS[set.jobs[i].id].paint(st, areas[i], done[i]); };
        set.jobs.forEach((job, i) => {
          paint(i);
          action(tile(st, 70 + i * 130 + (i - 1) * gap, 420, 118, 104, [job.name, JOBS[job.id].icon], job.name, 'job', () => {
            const { ctx, say, hoho } = play();
            done[i] = !done[i];
            paint(i);
            ctx.sfx.tick();
            hoho.mood(done[i] ? 'happy' : 'hmm');
            const told = done[i] ? job : job.undo;
            say(told.short, told.long);
            if (!cheered && done.every(Boolean)) {
              cheered = true;
              void st.wait(3200).then(() => {
                if (!st.alive()) return;
                const now = play();
                st.win(now.p.W / 2, now.p.H * 0.35, now.hoho);
                ctx.sfx.success();
                ctx.celebrate();
                now.say(set.done.short, set.done.long);
              });
            }
          }, '#fffdf7', 1, layer));
        });
      },
    };
  };
}

export function grade1Explore(el: HTMLElement, ctx: ToyContext, set: Explore1): View {
  return popPages(el, ctx, [set.wear.tab, set.help.tab], [weather(set.wear), parkJobs(set.help)]);
}

/** Two tabs, one full-screen picture each. A topic with an `intro` has it read out when it opens. */
export function popPages(el: HTMLElement, ctx: ToyContext, names: string[], topics: (() => Topic)[], hohoSide?: number): View {
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div', { class: 'mi-page' });
  let open = 0;
  let st: Stage2D | undefined;
  const say: Say = (short, long) => { out.textContent = short; if (ctx.autoRead) read(ctx, long); };
  const tabs = names.map((name, i) => button(name, () => { open = i; ctx.sfx.tick(); show(); },
    'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2', 'scene-topic'));
  function show() {
    st?.destroy();
    const page = st = createStage();
    holder.replaceChildren(page.root);
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === open)));
    const topic = topics[open]();
    out.textContent = topic.hello;
    if (topic.intro && ctx.autoRead) read(ctx, topic.intro);
    let now: Play;
    fitted(page, p => {
      const layer = backdrop(page, p, topic.sky, topic.floor, topic.box(p.tall), p.tall ? 34 : 30, hohoSide);
      now = { st: page, p, say, ctx, layer, hoho: guide(page, p) };
      topic.draw(() => now);
    });
  }
  const tabRow = h('div', { class: 'mi-tabs grid gap-2' }, ...tabs);
  tabRow.style.gridTemplateColumns = 'repeat(2, minmax(0, 1fr))';
  const explore = h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, tabRow, holder, out, h('div', { class: 'mi-tools' }));
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' }, explore);
  el.append(root);
  show();
  return { destroy: () => { st?.destroy(); root.remove(); } };
}

// ---------- Challenge: tap the 2 good reasons ----------
type Reason = ChainQuestion & { kind: 'reason' };
/** What the child did is kept outside the drawing, so turning the device keeps it. */
interface Game { got: number[]; busy: boolean; solved: boolean }

/** One question's picture. Used by Challenge and by "Show me". */
function board(el: HTMLElement, q: Reason, ctx: ToyContext, game: Game) {
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root));
  el.append(root);
  let page!: Page, hoho!: ReturnType<typeof guide>, els: Art[] = [];
  const paint = () => els.forEach((e, j) => press(e, game.got.includes(j)));
  const cheer = () => game.got.forEach(i => { stamp(st, els[i], YES, 62, -48); hop(st, els[i].b); });
  fitted(st, p => {
    page = p;
    const layer = backdrop(st, p, '#f7e4f0', p.tall ? 440 : 310, p.tall ? [14, 10, 374, 460] : [10, 50, 636, 290], 8);
    // The story picture: tap it to hear the story.
    const scene = SCENE_ART[q.lines[0]];
    const [sx, sy] = p.tall ? [200, 96] : [142, 195];
    action(pic(st, sx, sy, 250, 164, q.lines[0], 'story', () => read(ctx, `${q.lines[0]} ${q.prompt}`), b => {
      art(st, b, card(250, 164, '#fffdf7', 30));
      art(st, b, FIG[scene.who!]('happy'), -36, 42, 1.5);
      art(st, b, scene.thing, 44, -4, 1.1);
      word(st, b, 0, 70, scene.title, 18);
    }, layer));
    els = q.options.map((text, i) => {
      const [x, y] = p.tall ? [108 + (i % 2) * 186, 256 + (i >> 1) * 144] : [372 + (i % 2) * 182, 125 + (i >> 1) * 142];
      return tile(st, x, y, 172, 134, REASON_ART[text], text, 'choice', () => {
        if (game.busy) return;
        const n = game.got.indexOf(i);
        if (n >= 0) game.got.splice(n, 1);
        else { game.got.push(i); if (game.got.length > 2) game.got.shift(); }
        ctx.sfx.tick();
        paint();
        read(ctx, text);
      }, '#fffdf7', 1, layer);
    });
    paint();
    hoho = guide(st, p);
    if (game.solved) cheer();
  });
  return {
    st, root,
    /** Acts the answer out. A first wrong try leaves the picture ready for a second one. */
    async react(ok: boolean, tries: number) {
      game.busy = true;
      if (ok) { game.solved = true; cheer(); st.win(page.W / 2, page.H * 0.35, hoho); return; }
      hoho.mood('hmm');
      game.got.filter(i => !q.targets.includes(q.options[i])).forEach(i => shake(st, els[i].b));
      if (tries >= 2) return;
      await st.wait(1600);
      if (!st.alive()) return;
      game.got = [];
      paint();
      hoho.mood('calm');
      game.busy = false;
    },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

const fresh = (): Game => ({ got: [], busy: false, solved: false });

// The scene never gives the answer away: a wrong try only gets a gentle shake and a puzzled Hoho.
export function grade1Challenge(el: HTMLElement, q: Reason, ctx: ToyContext): ChallengeView<ChainAnswer> {
  let game = fresh(), view = board(el, q, ctx, game), tries = 0;
  let acting: Promise<void> | undefined;
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      if (game.got.length !== 2) return null;
      const answer = game.got.map(i => q.options[i]);
      const ok = q.targets.every(t => answer.includes(t));
      if (!ok) tries++;
      acting = view.react(ok, tries);
      return answer;
    },
    hasAnswer: () => game.got.length === 2,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { view.destroy(); acting = undefined; game = fresh(); view = board(el, q, ctx, game); },
    destroy: () => view.destroy(),
  };
}

/** "Show me": the two good reasons chosen and stamped. */
export function grade1Show(el: HTMLElement, q: Reason, ctx: ToyContext): { box: HTMLElement; view: View } {
  const game = fresh();
  game.got = q.targets.map(t => q.options.indexOf(t));
  const view = board(el, q, ctx, game);
  view.st.root.style.pointerEvents = 'none';
  void view.react(true, 0);
  return { box: view.root, view: { destroy: view.destroy } };
}
