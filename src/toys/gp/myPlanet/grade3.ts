// Grade 3 in mode main: the same pop-up pictures, laid out to the shape of the screen. Every drawing is
// made again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore3, PlanetAnswer, PlanetQuestion } from '../../../packs/gp/myPlanet';
import { h } from '../../../ui/dom';
import { L } from '../../math/measureIt/art';
import { fitted } from '../../math/measureIt/grade1';
import { createStage, type Stage2D } from '../../math/measureIt/stage';
import { guide } from '../../math/patterns/grade1';
import { card } from '../questionQuest/art';
import { stamp, tile } from '../sourceSleuth/scenes';
import { art, forever, hop, only, pic, popUp, press, shake, word, type Art } from '../whoseView/scenes';
import {
  APPLE, at, BIKE, BIN, BIRD, BOOK_OPEN, C, CLOUD, DROP, FIG, FISH, HEART,
  LENS, line, LITTER, NET, P, PICK_ART, SCENES, SPARK, SPIDER, SPROUT, SUN, THOUGHT, TREE, YES,
} from './art';
import { action, paper, planetPages, room, speak, type Topic } from './grade1';

type XY = [number, number];
const spot = (tall: boolean, upright: XY, wide: XY) => (tall ? upright : wide);
const swim = (st: Stage2D, e: Art) => forever(st, e.b, [{ translate: '-8px 0' }, { translate: '8px -3px' }], 900, { direction: 'alternate' });

// ---------- Explore 1: three clues change what Kai thinks ----------
const RAIN = CLOUD + at(-10, 20, 0.8, DROP) + at(12, 22, 0.8, DROP);
const TOPIC = { spiders: SPIDER, rain: RAIN };
const CLUES: Record<string, string> = {
  look: LENS, web: NET, book: BOOK_OPEN, farmer: at(0, 28, 0.6, FIG.farmer('happy')), seed: SPROUT, apple: APPLE,
};

function newView(set: Explore3['view']): Topic {
  const seen = new Set<number>();
  let v = 0, run = 0, finished = false;
  return {
    tab: set.tab, hello: set.before, intro: set.topics[0].before,
    draw({ st, p, say, ctx, later }) {
      // Upright: the page above two rows of pictures. Wide: the pictures stand beside it.
      const layer = room(st, p, '#d9f0fb', '#cfe3a4', p.tall
        ? { x: 8, y: 70, w: 384, h: 462, floor: 320 }
        : { x: 8, y: 50, w: 596, h: 292, floor: 320 });
      const top = st.g(0, 0, layer), row = st.g(0, 0, layer);
      let pip!: ReturnType<typeof guide>;
      let clues: Art[] = [];
      function paint() {
        const topic = set.topics[v], n = seen.size, all = n === topic.clues.length;
        top.replaceChildren();
        art(st, top, `<rect x="-186" y="-112" width="372" height="224" rx="24" fill="${all ? '#fff1b8' : ['#b9c2d0', '#cfdbe6', '#e4eef0'][n]}" ${L}/>`, 200, 188);
        const me = paper(st, top, FIG.boy(all ? 'happy' : n ? 'calm' : 'sad'), 84, 292, 1.8);
        paper(st, top, THOUGHT, 236, 154, 2.6);
        const it = paper(st, top, TOPIC[topic.id], 240, 146, 1.4, 100);
        if (!all) forever(st, it.b, [{ rotate: '-6deg' }, { rotate: '6deg' }], 400, { direction: 'alternate' });
        else {
          paper(st, top, HEART, 318, 118, 1.4, 300);
          paper(st, top, SPARK, 156, 108, 1, 450);
          hop(st, me.b);
        }
        word(st, top, 270, 278, all ? set.after : set.before, 22);
      }
      /** The three clue pictures of the chosen topic. */
      function deal() {
        const topic = set.topics[v];
        row.replaceChildren();
        clues = topic.clues.map((clue, k) => tile(st, ...spot(p.tall, [88 + k * 112, 478], [552, 100 + k * 96]), 96, 92,
          [clue.short, CLUES[clue.id]], clue.short, 'clue', () => {
            ctx.sfx.tick();
            say(clue.short, clue.long);
            if (seen.has(k)) return;
            const mine = run;
            seen.add(k);
            press(clues[k], true);
            paint();
            if (seen.size === topic.clues.length) later(3200, () => {
              if (mine !== run) return;
              if (!finished) { finished = true; st.win(p.W / 2, p.H * 0.3, pip); ctx.sfx.success(); ctx.celebrate(); }
              say(set.done, topic.after);
            });
          }, '#fffdf7', 0.75, row));
        seen.forEach(k => press(clues[k], true));
        paint();
      }
      const chips: Art[] = set.topics.map((topic, i) => tile(st, ...spot(p.tall, [140 + i * 120, 368], [446, 130 + i * 120]), 108, 90,
        [topic.name, TOPIC[topic.id]], topic.name, 'topic', () => {
          ctx.sfx.tick();
          v = i;
          run++;
          seen.clear();
          only(chips, i);
          deal();
          say(set.before, topic.before);
        }, '#f6e3bd', 0.75, layer));
      only(chips, v);
      deal();
      pip = guide(st, p);
      return pip;
    },
  };
}

// ---------- Explore 2: every action changes our little planet ----------
function ourPlanet(set: Explore3['planet']): Topic {
  const DRAW = { clean: BIN, plant: TREE, walk: at(0, 26, 0.66, FIG.kid('happy')) };
  const on = new Set<string>();
  let finished = false;
  return {
    tab: set.tab, hello: set.intro.short, intro: set.intro.long,
    draw({ st, p, say, ctx, later }) {
      // Upright: the planet above the actions. Wide: the actions stand beside it.
      const layer = room(st, p, '#2f3f6b', '#cfe3a4', p.tall
        ? { x: 8, y: 46, w: 384, h: 432, floor: 344 }
        : { x: 36, y: 48, w: 448, h: 302, floor: 330 });
      const view = st.g(0, 0, layer);
      let pip!: ReturnType<typeof guide>;
      function paint() {
        view.replaceChildren();
        const clean = on.has('clean'), green = on.has('plant'), air = on.has('walk');
        const mouth = on.size > 1 ? 'M-30 52 q25 28 50 0' : on.size ? 'M-28 58 q23 10 46 0' : 'M-26 66 q21 -18 42 0';
        art(st, view, `<circle r="132" fill="${clean ? '#4fb3ea' : '#7f9aa8'}" ${L}/>`
          + P('M-100 -50 Q-50 -110 10 -80 Q20 -30 -40 -20 Q-90 0 -100 -50Z M10 20 Q80 -10 100 40 Q70 100 20 90 Q-10 60 10 20Z', green ? '#62c24c' : '#c9a864')
          + C(-30, 30, 5, '#3a2a24') + C(20, 30, 5, '#3a2a24') + line(mouth, '#3a2a24', 4), 200, 200);
        if (!clean) [[108, 236], [252, 150], [190, 296]].forEach(([x, y]) => paper(st, view, LITTER, x, y, 0.8));
        if (green) [[128, 116], [180, 96], [264, 246]].forEach(([x, y], i) => paper(st, view, TREE, x, y, 1, i * 140));
        if (!air) [[80, 110], [318, 108], [326, 268]].forEach(([x, y]) => swim(st, paper(st, view, CLOUD, x, y, 0.9)));
        else {
          paper(st, view, SUN, 336, 76, 1.2);
          swim(st, paper(st, view, BIRD, 70, 116, 1.3, 200));
        }
        if (clean) swim(st, paper(st, view, FISH, 96, 246, 1, 200));
      }
      const els: Art[] = set.acts.map((act, i) => tile(st, ...spot(p.tall, [88 + i * 112, 420], [430, 100 + i * 100]), 96, p.tall ? 108 : 96,
        [act.name, DRAW[act.id]], act.name, 'act', () => {
          const was = on.has(act.id);
          if (was) on.delete(act.id); else on.add(act.id);
          press(els[i], !was);
          ctx.sfx.tick();
          paint();
          pip.mood(was ? 'hmm' : 'happy');
          const told = was ? set.stop : act;
          say(told.short, told.long);
          if (on.size === set.acts.length) later(3400, () => {
            if (on.size !== set.acts.length) return;
            if (!finished) { finished = true; st.win(p.W / 2, p.H * 0.3, pip); ctx.sfx.success(); ctx.celebrate(); }
            say(set.done.short, set.done.long);
          });
        }, '#fffdf7', 0.85, layer));
      set.acts.forEach((act, i) => press(els[i], on.has(act.id)));
      paint();
      pip = guide(st, p);
      return pip;
    },
  };
}

export function grade3Explore(el: HTMLElement, ctx: ToyContext, set: Explore3): View {
  return planetPages(el, ctx, [set.view.tab, set.planet.tab], [() => newView(set.view), () => ourPlanet(set.planet)]);
}

// ---------- Challenge: one picture out of three ----------
type PickQuestion = Extract<PlanetQuestion, { target: unknown }>;

export function grade3Challenge(el: HTMLElement, q: PlanetQuestion, ctx: ToyContext): ChallengeView<PlanetAnswer> {
  const { kind, options, target, lines, prompt } = q as PickQuestion;
  const story = `${lines.join(' ')} ${prompt}`;
  const ask = kind === 'changed' ? 'What do I think now?' : 'Which action?';
  // What the child did is kept outside the drawing, so turning the device keeps it.
  let got: number | null = null, busy = false, solved = false, tries = 0;
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-7', role: 'say', text: ask });
  out.setAttribute('aria-live', 'polite');
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);

  // Set by each drawing.
  let els: Art[] = [];
  let pip!: ReturnType<typeof guide>;
  let width = 400, height = 300;
  const mark = (e: Art) => { stamp(st, e, YES, 42, -58); hop(st, e.b); };

  fitted(st, p => {
    ({ W: width, H: height } = p);
    const layer = room(st, p, '#f7efd6', '#cfe3a4', { x: 4, y: 12, w: 392, h: 412, floor: 252 });
    const [title, markup] = SCENES[lines[0]];
    // Tap the page to hear the story.
    action(pic(st, 200, 128, 330, 224, story, 'story', () => speakNow(story), b => {
      art(st, b, card(330, 224, '#fffdf7', 26));
      popUp(st, art(st, b, FIG.kid('calm'), -90, 60, 1.6).b);
      popUp(st, art(st, b, markup, 50, -16, 1.7).b, 200);
      word(st, b, 0, 102, title, 18);
    }, layer));
    els = options.map((text, i) => tile(st, 72 + i * 128, 346, 124, 150, PICK_ART[text], text, 'choice', () => {
      if (busy) return;
      got = i;
      ctx.sfx.tick();
      only(els, i);
      out.textContent = PICK_ART[text][0];
      speakNow(text);
    }, '#fffdf7', 1, layer));
    if (got !== null) only(els, got);
    pip = guide(st, p);
    if (solved) mark(els[got!]);
  });
  /** A tap asks for the words, so they are read even with read-aloud off. */
  function speakNow(text: string) { void ctx.speech.speak(text).catch(() => {}); }
  speak(ctx, story);

  const has = () => got !== null;
  const clear = () => { if (got !== null) press(els[got], false); got = null; };
  let acting: Promise<void> | undefined;
  /** Check: the right picture is stamped; a wrong one shakes and, after a first try, is let go. */
  async function react() {
    busy = true;
    const chosen = els[got!];
    if (options[got!] === target) {
      solved = true;
      mark(chosen);
      st.win(width / 2, height * 0.35, pip);
      return;
    }
    tries++;
    pip.mood('hmm');
    shake(st, chosen.b);
    if (tries >= 2) return;
    await st.wait(1600);
    if (!st.alive()) return;
    clear();
    pip.mood('calm');
    busy = false;
  }
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      if (!has()) return null;
      const answer = options[got!];
      acting = react();
      return answer;
    },
    hasAnswer: has,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { clear(); busy = false; solved = false; tries = 0; acting = undefined; out.textContent = ask; pip.mood('calm'); },
    destroy: () => { st.destroy(); root.remove(); },
  };
}
