// My Planet as pop-up book scenes (approved mockup phase2-myplanet-popup.html). The picture is the button
// and the voice reads the words. Explore words live in the pack, drawings in art.ts. Grades 1 and 2 are in grade1.ts and grade2.ts.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore3, ExploreAll, PlanetAnswer, PlanetQuestion } from '../../../packs/gp/myPlanet';
import { L } from '../../math/measureIt/art';
import type { Stage2D } from '../../math/measureIt/stage';
import {
  art, challenge, finisher, forever, hop, popUp, press, only, scenePages, shake, word,
  type Art, type Page, type Play, type Topic,
} from '../whoseView/scenes';
import { card } from '../questionQuest/art';
import { stamp, tile } from '../sourceSleuth/scenes';
import {
  APPLE, at, BIKE, BIN, BIRD, BOOK_OPEN, C, CLOUD, DROP, FIG, FISH, HEART,
  LENS, line, LITTER, NET, P, PICK_ART, SCENES, SPARK, SPIDER, SPROUT, SUN, THOUGHT, TREE, YES,
} from './art';

const read = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const rock = (st: Stage2D, e: Art, d: number, ms: number) => forever(st, e.b, [{ rotate: `${-d}deg` }, { rotate: `${d}deg` }], ms, { direction: 'alternate' });
const swim = (st: Stage2D, e: Art) => forever(st, e.b, [{ translate: '-8px 0' }, { translate: '8px -3px' }], 900, { direction: 'alternate' });
const paper = (st: Stage2D, parent: Element, markup: string, x: number, y: number, k = 1, delay = 0) => {
  const a = art(st, parent, markup, x, y, k);
  popUp(st, a.b, delay);
  return a;
};
// ---------- grade 3 Explore 1: three clues change what Kai thinks ----------
const RAIN = CLOUD + at(-10, 20, 0.8, DROP) + at(12, 22, 0.8, DROP);
const TOPIC = { spiders: SPIDER, rain: RAIN };
const CLUES: Record<string, string> = {
  look: LENS, web: NET, book: BOOK_OPEN, farmer: at(0, 28, 0.6, FIG.farmer('happy')), seed: SPROUT, apple: APPLE,
};

function newView(page: Page, set: Explore3['view']) {
  const { st, ctx, say, later } = page;
  const tell = finisher(page, 200, 150);
  const top = st.g(0, 0), row = st.g(0, 0);
  let v = 0, run = 0, clues: Art[] = [];
  const seen = new Set<number>();
  function paint() {
    const topic = set.topics[v], n = seen.size, all = n === topic.clues.length;
    top.replaceChildren();
    art(st, top, `<rect x="-186" y="-112" width="372" height="224" rx="24" fill="${all ? '#fff1b8' : ['#b9c2d0', '#cfdbe6', '#e4eef0'][n]}" ${L}/>`, 200, 188);
    const me = paper(st, top, FIG.boy(all ? 'happy' : n ? 'calm' : 'sad'), 84, 292, 1.8);
    paper(st, top, THOUGHT, 236, 154, 2.6);
    const it = paper(st, top, TOPIC[topic.id], 240, 146, 1.4, 100);
    if (!all) rock(st, it, 6, 400);
    else {
      paper(st, top, HEART, 318, 118, 1.4, 300);
      paper(st, top, SPARK, 156, 108, 1, 450);
      hop(st, me.b);
    }
    word(st, top, 270, 278, all ? set.after : set.before, 22);
  }
  function load(i: number) {
    v = i;
    const mine = ++run, topic = set.topics[i];
    seen.clear();
    only(chips, i);
    row.replaceChildren();
    clues = topic.clues.map((clue, k) => tile(st, 112 + k * 104, 478, 96, 94, [clue.short, CLUES[clue.id]], clue.short, 'clue', () => {
      ctx.sfx.tick();
      say(clue.short, clue.long);
      if (seen.has(k)) return;
      seen.add(k);
      press(clues[k], true);
      paint();
      if (seen.size === topic.clues.length) later(3200, () => { if (mine === run) tell(set.done, topic.after, true); });
    }, '#fffdf7', 0.75, row));
    paint();
    say(set.before, topic.before);
  }
  const chips: Art[] = set.topics.map((topic, i) => tile(st, 140 + i * 120, 368, 108, 90, [topic.name, TOPIC[topic.id]], topic.name, 'topic', () => {
    ctx.sfx.tick();
    load(i);
  }, '#f6e3bd', 0.75));
  load(0);
}

// ---------- grade 3 Explore 2: every action changes our little planet ----------
function ourPlanet(page: Page, set: Explore3['planet']) {
  const { st, ctx, say, pip, later } = page;
  const tell = finisher(page, 200, 200);
  const view = st.g(0, 0);
  const on = new Set<string>();
  const DRAW = { clean: BIN, plant: TREE, walk: at(0, 26, 0.66, FIG.kid('happy')) };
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
  const els: Art[] = set.acts.map((act, i) => tile(st, 116 + i * 104, 420, 96, 108, [act.name, DRAW[act.id]], act.name, 'act', () => {
    const was = on.has(act.id);
    if (was) on.delete(act.id); else on.add(act.id);
    press(els[i], !was);
    ctx.sfx.tick();
    paint();
    pip.mood(was ? 'hmm' : 'happy');
    const told = was ? set.stop : act;
    say(told.short, told.long);
    if (on.size === set.acts.length) later(3400, () => { if (on.size === set.acts.length) tell(set.done.short, set.done.long, true); });
  }, '#fffdf7', 0.85));
  paint();
  say(set.intro.short, set.intro.long);
}

export function sceneExplore(el: HTMLElement, ctx: ToyContext, set: ExploreAll): View {
  const three = set[3];
  const topics: Topic[] = [[three.view.tab, '#d9f0fb', '#cfe3a4', 540, p => newView(p, three.view)], [three.planet.tab, '#2f3f6b', '#cfe3a4', 520, p => ourPlanet(p, three.planet)]];
  return scenePages(el, ctx, topics);
}

// ---------- Challenge ----------
type Kind<K> = PlanetQuestion & { kind: K };
type Answer = ChallengeView<PlanetAnswer>;

/** Grade 3: one picture out of three. */
function onePick(el: HTMLElement, q: Kind<'changed' | 'action'>, ctx: ToyContext): Answer {
  const story = q.lines.join(' ');
  return challenge<PlanetAnswer>(el, a => a === q.target, ctx, '#f7efd6', '#cfe3a4', 500, `${story} ${q.prompt}`, s => {
    const { st, pip, busy, say } = s;
    const [title, markup] = SCENES[q.lines[0]];
    art(st, st.svg, card(330, 224, '#fffdf7', 26), 200, 128);
    popUp(st, art(st, st.svg, FIG.kid('calm'), 110, 188, 1.6).b);
    popUp(st, art(st, st.svg, markup, 250, 112, 1.7).b, 200);
    word(st, st.svg, 200, 230, title, 18);
    let got: number | null = null;
    const els: Art[] = q.options.map((text, i) => tile(st, 72 + i * 128, 346, 124, 150, PICK_ART[text], text, 'choice', () => {
      if (busy()) return;
      got = i;
      s.ctx.sfx.tick();
      only(els, i);
      say(PICK_ART[text][0], text);
      read(s.ctx, text);
    }));
    say(q.kind === 'changed' ? 'What do I think now?' : 'Which action?', `${story} ${q.prompt}`);
    const clear = () => { if (got !== null) press(els[got], false); got = null; };
    return {
      has: () => got !== null,
      answer: () => q.options[got!],
      async act(correct, tries) {
        const chosen = els[got!];
        if (correct) { stamp(st, chosen, YES, 42, -58); hop(st, chosen.b); st.win(200, 230, pip); return; }
        pip.mood('hmm');
        shake(st, chosen.b);
        if (tries >= 2) return;
        await st.wait(1600);
        clear();
        pip.mood('calm');
      },
      reset: clear,
    } satisfies Play<PlanetAnswer>;
  });
}

export function sceneChallenge(el: HTMLElement, q: PlanetQuestion, ctx: ToyContext): Answer {
  return onePick(el, q as Kind<'changed' | 'action'>, ctx);
}
