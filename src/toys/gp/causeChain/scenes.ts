// Cause Chain as pop-up book scenes (approved mockup phase2-causechain-popup.html). The picture is the
// button and the voice reads the words. Explore words live in the pack, drawings in art.ts.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { ChainAnswer, ChainQuestion, Explore1, Explore2, Explore3, ExploreAll } from '../../../packs/gp/causeChain';
import { L } from '../../math/measureIt/art';
import type { Stage2D } from '../../math/measureIt/stage';
import {
  art, challenge, finisher, forever, hop, pic, popUp, press, only, scenePages, shake, word,
  type Art, type Page, type Play, type Scene, type Topic,
} from '../whoseView/scenes';
import { card } from '../questionQuest/art';
import { stamp, tile } from '../sourceSleuth/scenes';
import { YES } from '../sourceSleuth/art';
import {
  AIR, at, BAGS, BEE, BEEFLOWER, BIKE, BIN, BIRD, BUCKET, C, CLOUD, COAT, DROOPY, DROP, DUCK, EARTH, EFFECT_ART,
  FIG, FISH, FLOWER, HAT, HOUSE, ICE, line, LITTER, NOCARS, P, POT, PUDDLE, REASON_ART, ROAD, SCENE_ART, SPARK,
  SPROUT, STEP_ART, SUN, TAPW, TREE, TURTLE, UMBRELLA, WEIGH_ART, type Pictured,
} from './art';

/** "🐟 Fish in the river die" → "Fish in the river die". */
const words = (text: string) => text.slice(text.indexOf(' ') + 1);
const read = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const beat = (st: Stage2D, e: Art) => forever(st, e.b, [{ scale: '.8' }, { scale: '1.15' }], 600, { direction: 'alternate' });
const fall = (st: Stage2D, e: Art, ms: number, delay = 0) => forever(st, e.b, [{ translate: '0 -10px', opacity: 0 }, { opacity: 1 }, { translate: '0 14px', opacity: 0 }], ms, { delay });
const swim = (st: Stage2D, e: Art) => forever(st, e.b, [{ translate: '-8px 0' }, { translate: '8px -3px' }], 900, { direction: 'alternate' });
const paper = (st: Stage2D, parent: Element, markup: string, x: number, y: number, k = 1, delay = 0) => {
  const a = art(st, parent, markup, x, y, k);
  popUp(st, a.b, delay);
  return a;
};
/** A picture button that is not a choice: it does something and never stays chosen. */
const action = (o: Art) => { o.removeAttribute('aria-pressed'); return o; };

// ---------- grade 1 Explore 1: change the sky, give Kai something ----------
function weather(page: Page, set: Explore1['wear']) {
  const { st, ctx, say, pip } = page;
  let sky = 0, worn: keyof typeof GEAR | null = null;
  const air = st.g(0, 0), kid = st.g(0, 0), gear = st.g(0, 0);
  const GEAR = { hat: HAT, umbrella: UMBRELLA, coat: COAT };
  function paint() {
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
    if (result.mood === 'happy') { hop(st, me.b); pip.mood('happy'); st.burst(200, 150); }
    else { shake(st, me.b); pip.mood('hmm'); }
    say(result.short, result.long);
  }
  action(pic(st, 334, 78, 110, 92, set.sky, 'sky', () => {
    sky = (sky + 1) % set.skies.length;
    ctx.sfx.tick();
    paint();
    if (!worn) { pip.mood('calm'); say(set.skies[sky].short, set.skies[sky].long); }
  }, b => {
    art(st, b, card(100, 84, '#fffdf7', 20));
    art(st, b, SUN, -18, -6, 0.6);
    art(st, b, CLOUD, 14, -2, 0.55);
    word(st, b, 0, 34, set.sky, 15);
  }));
  set.items.forEach((item, i) => action(tile(st, 108 + i * 112, 420, 104, 112, [item.name, GEAR[item.id]], item.name, 'wear', () => {
    worn = worn === item.id ? null : item.id;
    ctx.sfx.tick();
    if (!worn) { pip.mood('calm'); say(set.off.short, set.off.long); }
    paint();
  })));
  paint();
  say(set.intro.short, set.intro.long);
}

// ---------- grade 1 Explore 2: three small jobs in the park ----------
function parkJobs(page: Page, set: Explore1['help']) {
  const { st, ctx, say, pip, later } = page;
  const tell = finisher(page, 200, 200);
  const done = set.jobs.map(() => false);
  const areas = set.jobs.map(() => st.g(0, 0));
  const scenes: Record<string, { icon: string; paint: (a: Element, on: boolean) => void }> = {
    rubbish: { icon: LITTER, paint: (a, on) => {
      paper(st, a, BIN, 92, 262, 1.3);
      if (!on) return void paper(st, a, LITTER, 48, 296, 1.1);
      hop(st, paper(st, a, DUCK, 52, 292, 0.9).b);
      paper(st, a, SPARK, 66, 204, 0.7);
    } },
    plant: { icon: SPROUT, paint: (a, on) => {
      paper(st, a, POT, 200, 286, 2);
      if (!on) return void paper(st, a, DROOPY, 200, 286, 2);
      paper(st, a, FLOWER, 200, 246, 2);
      swim(st, paper(st, a, BEE, 236, 178, 0.7));
      for (let k = 0; k < 3; k++) fall(st, art(st, a, DROP, 176 + k * 22, 180, 0.6), 800, k * 200);
    } },
    tap: { icon: TAPW, paint: (a, on) => {
      paper(st, a, TAPW, 330, 210, 1.6);
      paper(st, a, BUCKET, 338, 292, 1.3);
      if (on) return void paper(st, a, SPARK, 372, 190, 0.6);
      for (let k = 0; k < 5; k++) fall(st, art(st, a, DROP, 346, 238 + k * 6, 0.7), 600, k * 120);
    } },
  };
  const paint = (i: number) => { areas[i].replaceChildren(); scenes[set.jobs[i].id].paint(areas[i], done[i]); };
  let cheered = false;
  set.jobs.forEach((job, i) => {
    paint(i);
    action(tile(st, 70 + i * 130, 420, 118, 104, [job.name, scenes[job.id].icon], job.name, 'job', () => {
      done[i] = !done[i];
      paint(i);
      ctx.sfx.tick();
      pip.mood(done[i] ? 'happy' : 'hmm');
      const told = done[i] ? job : job.undo;
      say(told.short, told.long);
      if (!cheered && done.every(Boolean)) { cheered = true; later(3200, () => tell(set.done.short, set.done.long, true)); }
    }));
  });
  say(set.intro.short, set.intro.long);
}

// ---------- grade 2 Explore 1: start something, then tap the newest thing to see what it makes ----------
const STEPS: Record<string, string> = {
  rain: CLOUD + at(-14, 22, 0.7, DROP) + at(12, 24, 0.7, DROP),
  drink: at(0, 6, 1.2, SPROUT) + at(22, -18, 0.7, DROP),
  flower: at(0, 2, 1.1, FLOWER),
  bee: BEEFLOWER,
  hot: SUN,
  melt: at(-4, 0, 1.1, ICE),
  puddle: PUDDLE + at(-8, -16, 0.8, DROP),
  duck: at(0, 16, 1, PUDDLE) + at(0, -4, 0.9, DUCK),
};

function chainGrow(page: Page, set: Explore2['chain']) {
  const { st, ctx, say, later } = page;
  const tell = finisher(page, 200, 190);
  const SPOT = [[108, 132], [294, 132], [294, 300], [108, 300]];
  const ARROWS = [[201, 132, 0], [294, 216, 90], [201, 300, 180]];
  const stage = st.g(0, 0);
  let path = set.paths[0], n = 0, run = 0, next: Element | null = null;
  function add() {
    const i = n++, step = path.steps[i], [x, y] = SPOT[i], mine = run;
    if (i) {
      const [ax, ay, turn] = ARROWS[i - 1];
      art(st, stage, P('M-12 -7 H2 V-15 L18 0 L2 15 V7 H-12Z', '#ffcf3f'), ax, ay).b.setAttribute('transform', `rotate(${turn})`);
    }
    next?.remove();
    next = null;
    const o: Art = action(tile(st, x, y, 150, 134, [step.name, STEPS[step.id]], step.name, 'step', () => {
      if (i === n - 1 && n < path.steps.length) return add();
      ctx.sfx.tick();
      hop(st, o.b);
      say(step.short, step.long);
    }, '#fffdf7', 1.15, stage));
    popUp(st, o.b);
    if (n < path.steps.length) {
      const ring = art(st, o.b, C(0, 0, 9, '#047857') + line('M-3 -4 L3 0 L-3 4', '#fffdf7'), 58, -50);
      beat(st, ring);
      next = ring;
    }
    ctx.sfx.tick();
    say(step.short, step.long);
    if (n === path.steps.length) later(2400, () => { if (mine === run) tell(set.done.short, set.done.long, true); });
  }
  const starts: Art[] = set.paths.map((p, i) => tile(st, i ? 294 : 108, 420, 150, 96, [p.name, p.id === 'sun' ? SUN : CLOUD], p.name, 'start', () => {
    path = p;
    n = 0;
    run++;
    next = null;
    stage.replaceChildren();
    only(starts, i);
    add();
  }, '#fffdf7', 0.95));
  say(set.intro.short, set.intro.long);
}

// ---------- grade 2 Explore 2: what our choice does to the park ----------
function ourPark(page: Page, set: Explore2['park']) {
  const { st, ctx, say, pip } = page;
  const view = st.g(0, 0);
  let chosen = '';
  function paint() {
    view.replaceChildren();
    art(st, view, card(372, 276, '#fffdf7', 24), 200, 160);
    art(st, view, card(352, 120, chosen === 'pave' ? '#9aa4ad' : '#b7dd8f'), 200, 226);
    if (chosen === 'pave') {
      beat(st, paper(st, view, SUN, 328, 66, 1.5));
      [70, 200, 330].forEach(x => art(st, view, line('M-26 0 H26', '#fffdf7', 5), x, 268));
      paper(st, view, FIG.girl('sad'), 130, 252, 1.5, 120);
      paper(st, view, FIG.boy('sad'), 256, 252, 1.5, 220);
    } else if (chosen === 'trees') {
      [78, 200, 322].forEach((x, i) => paper(st, view, TREE, x, 160, 2.1, i * 160));
      paper(st, view, FIG.girl('happy'), 134, 268, 1.4, 400);
      paper(st, view, FIG.boy('happy'), 266, 268, 1.4, 500);
      [[96, 86], [290, 72]].forEach(([x, y], i) => swim(st, paper(st, view, BIRD, x, y, 1, 600 + i * 150)));
    } else {
      paper(st, view, SUN, 328, 66, 1.2);
      paper(st, view, FIG.girl('calm'), 130, 252, 1.5);
      paper(st, view, FIG.boy('calm'), 256, 252, 1.5);
    }
  }
  const els: Art[] = set.choices.map((choice, i) => tile(st, i ? 294 : 108, 420, 150, 96, [choice.name, choice.id === 'trees' ? TREE : ROAD], choice.name, 'park', () => {
    chosen = choice.id;
    only(els, i);
    ctx.sfx.tick();
    paint();
    pip.mood(choice.mood);
    say(choice.short, choice.long);
  }));
  paint();
  say(set.intro.short, set.intro.long);
}

// ---------- grade 3 Explore 1: drop a stone, the ripples reach further ----------
const DROPS: Record<string, string> = {
  bike: BIKE, bag: BAGS, more: BIKE, cars: NOCARS, air: AIR, earth: EARTH,
  own: BAGS, litter: BIN, sea: at(0, 0, 1.2, FISH), turtle: TURTLE,
};

function ripples(page: Page, set: Explore3['ripples']) {
  const { st, ctx, say, later } = page;
  const tell = finisher(page, 200, 212);
  const water = st.g(0, 0), rings = st.g(0, 0), marks = st.g(0, 0);
  const AT = [[200, 108], [88, 234], [322, 188], [296, 328]];
  let cur: number | null = null, n = 0, run = 0;
  function base() {
    water.replaceChildren(); rings.replaceChildren(); marks.replaceChildren();
    n = 0;
    run++;
    art(st, water, `<ellipse rx="188" ry="164" fill="#d8efff" ${L}/><ellipse rx="112" ry="100" fill="#dff3d0" ${L}/>`, 200, 192);
    word(st, water, 200, 118, set.near, 17);
    word(st, water, 200, 60, set.far, 17);
  }
  base();
  action(pic(st, 200, 212, 110, 96, set.tap, 'water', () => {
    if (cur === null) return say(set.first);
    if (n === 4) { base(); return say(set.again.short, set.again.long); }
    const i = n++, step = set.drops[cur].steps[i], [x, y] = AT[i], mine = run;
    ctx.sfx.tick();
    const ring = art(st, rings, `<ellipse rx="${50 + i * 42}" ry="${42 + i * 37}" fill="none" stroke="${i < 2 ? '#047857' : '#2f6fd0'}" stroke-width="4"/>`, 200, 212);
    st.play(ring.b, [{ scale: '.1' }, { scale: '1' }], { duration: 800, easing: 'ease-out' });
    later(500, () => {
      if (mine !== run) return;
      paper(st, marks, card(92, 88, '#fffdf7', 20), x, y);
      paper(st, marks, DROPS[step.id], x, y - 10, 0.85);
      word(st, marks, x, y + 34, step.name, 13);
    });
    say(step.short, step.long);
    if (n === 4) later(3000, () => { if (mine === run) tell(set.done.short, set.done.long, true); });
  }, b => {
    art(st, b, `<ellipse rx="46" ry="34" fill="#4fb3ea" ${L}/>`, 0, 4);
    art(st, b, `<ellipse rx="17" ry="12" fill="#8f9fbc" ${L}/>`, 0, -6);
    word(st, b, 0, 30, set.tap, 14);
  }));
  const els: Art[] = set.drops.map((drop, i) => tile(st, 132 + i * 168, 426, 156, 100, [drop.name, DROPS[drop.start]], drop.name, 'drop', () => {
    cur = i;
    only(els, i);
    ctx.sfx.tick();
    base();
    say(drop.short, drop.long);
  }, '#fffdf7', 0.9));
  say(set.intro.short, set.intro.long);
}

// ---------- grade 3 Explore 2: a longer pipe reaches more homes ----------
function pipes(page: Page, set: Explore3['pipe']) {
  const { st, ctx, say, pip } = page;
  const view = st.g(0, 0);
  let level = 0;
  /** Houses drawn, per row, size. */
  const HOUSES = [[5, 5, 1], [20, 5, 0.62], [63, 9, 0.38]];
  const counter = (text: string) => { art(st, view, card(150, 38, '#fffdf7', 12), 280, 48); word(st, view, 280, 55, text, 20); };
  function paint() {
    view.replaceChildren();
    art(st, view, card(376, 304, '#eaf6dc', 24), 200, 172);
    paper(st, view, TAPW, 48, 92, 1.4);
    if (!level) {
      counter(set.none.count);
      [[130, 210], [250, 260], [300, 180]].forEach(([x, y]) => paper(st, view, FIG.kid('sad'), x, y));
      return;
    }
    const [total, per, k] = HOUSES[level - 1], gap = 280 / per, rows = Math.ceil(total / per), rowH = Math.min(46, 196 / rows);
    art(st, view, line(`M62 90 H92 V${134 + (rows - 1) * rowH}`, '#4fb3ea', 10));
    for (let i = 0; i < total; i++) {
      const col = i % per, row = Math.floor(i / per);
      const house = art(st, view, HOUSE, 106 + gap * (col + 0.5), 128 + row * rowH, k);
      if (level < 3 || i < 12) popUp(st, house.b, i * (level === 3 ? 6 : 30));
      if (col === 0) art(st, view, DROP, 106 + gap * 0.5 - 22 * k - 6, 128 + row * rowH, 0.5);
    }
    counter(set.levels[level - 1].short);
  }
  action(pic(st, 200, 418, 200, 104, set.add, 'pipe', () => {
    level = (level + 1) % 4;
    ctx.sfx.tick();
    paint();
    const told = level ? set.levels[level - 1] : set.none;
    say(told.short, told.long);
    if (level === 3) { st.burst(200, 170); pip.mood('happy'); }
    else if (!level) pip.mood('calm');
  }, b => {
    art(st, b, card(196, 100, '#fffdf7'));
    art(st, b, line('M-44 0 H20', '#4fb3ea', 12) + P('M22 -16 L46 0 L22 16Z', '#4fb3ea'), 0, -10);
    word(st, b, 0, 38, set.add, 14);
  }));
  paint();
  say(set.intro.short, set.intro.long);
}

export function sceneExplore(el: HTMLElement, ctx: ToyContext, set: ExploreAll): View {
  const one = set[1], two = set[2], three = set[3];
  const topics: Topic[] = ctx.stage === 1
    ? [[one.wear.tab, '#bfe6f7', '#cfe3a4', 520, p => weather(p, one.wear)], [one.help.tab, '#d9f0fb', '#cfe3a4', 520, p => parkJobs(p, one.help)]]
    : ctx.stage === 2
      ? [[two.chain.tab, '#c9ecf7', '#cfe3a4', 520, p => chainGrow(p, two.chain)], [two.park.tab, '#c9ecf7', '#cfe3a4', 520, p => ourPark(p, two.park)]]
      : [[three.ripples.tab, '#fff1d8', '#cfe3a4', 520, p => ripples(p, three.ripples)], [three.pipe.tab, '#c9ecf7', '#cfe3a4', 520, p => pipes(p, three.pipe)]];
  return scenePages(el, ctx, topics);
}

// ---------- Challenge ----------
type Kind<K> = ChainQuestion & { kind: K };
type Answer = ChallengeView<ChainAnswer>;

/** A tapped picture is heard at once: the voice reads what a young child cannot yet. */
function listen(s: Scene, short: string, long: string) {
  s.say(short, long);
  read(s.ctx, long);
}

/** Grade 1: tap the 2 good reasons. */
function reasons(el: HTMLElement, q: Kind<'reason'>, ctx: ToyContext): Answer {
  const right = (a: ChainAnswer) => Array.isArray(a) && a.length === q.targets.length && q.targets.every(t => a.includes(t));
  return challenge<ChainAnswer>(el, right, ctx, '#f7e4f0', '#cfe3a4', 540, q.prompt, s => {
    const { st, pip, busy } = s;
    const scene = SCENE_ART[q.lines[0]];
    art(st, st.svg, card(250, 164, '#fffdf7', 30), 200, 96);
    popUp(st, art(st, st.svg, FIG[scene.who!]('happy'), 164, 138, 1.5).b);
    popUp(st, art(st, st.svg, scene.thing, 244, 92, 1.1).b, 200);
    word(st, st.svg, 200, 166, scene.title, 18);
    const got: number[] = [];
    const els: Art[] = q.options.map((text, i) => tile(st, 108 + (i % 2) * 186, 256 + (i >> 1) * 144, 172, 134, REASON_ART[text], text, 'choice', () => {
      if (busy()) return;
      const n = got.indexOf(i);
      if (n >= 0) got.splice(n, 1);
      else { got.push(i); if (got.length > 2) got.shift(); }
      s.ctx.sfx.tick();
      els.forEach((e, j) => press(e, got.includes(j)));
      listen(s, 'Tap 2 reasons.', text);
    }));
    s.say('Why? Tap 2.', `${q.lines[0]} ${q.prompt}`);
    const clear = () => { got.length = 0; els.forEach(e => press(e, false)); };
    return {
      has: () => got.length === 2,
      answer: () => got.map(i => q.options[i]),
      async act(correct, tries) {
        if (correct) { got.forEach(i => { stamp(st, els[i], YES, 62, -48); hop(st, els[i].b); }); st.win(200, 200, pip); return; }
        pip.mood('hmm');
        got.filter(i => !q.targets.includes(q.options[i])).forEach(i => shake(st, els[i].b));
        if (tries >= 2) return;
        await st.wait(1600);
        clear();
        pip.mood('calm');
      },
      reset: clear,
    } satisfies Play<ChainAnswer>;
  });
}

/** Grade 2: one picture, what happens next or the best choice with a reason. */
function onePick(el: HTMLElement, q: Kind<'effect' | 'weigh'>, ctx: ToyContext): Answer {
  const effect = q.kind === 'effect', pictures: Record<string, Pictured> = effect ? EFFECT_ART : WEIGH_ART;
  return challenge<ChainAnswer>(el, a => a === q.target, ctx, '#f7efd6', '#e3c79a', 480, q.prompt, s => {
    const { st, pip, busy } = s;
    const scene = SCENE_ART[q.lines[0]];
    art(st, st.svg, card(330, 214, '#fffdf7', 26), 200, 124);
    popUp(st, art(st, st.svg, scene.thing, 200, 112, 1.5).b);
    word(st, st.svg, 200, 216, scene.title, 18);
    let got: number | null = null;
    const els: Art[] = q.options.map((text, i) => tile(st, 72 + i * 128, 330, 124, 150, pictures[text], text, 'choice', () => {
      if (busy()) return;
      got = i;
      s.ctx.sfx.tick();
      only(els, i);
      listen(s, pictures[text][0], text);
    }));
    s.say(effect ? 'What happens next?' : 'Which is best?', `${q.lines[0]} ${q.prompt}`);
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
    } satisfies Play<ChainAnswer>;
  });
}

/** Grade 3: tap the pictures in order into the chain. Tap a placed one to take it back. */
function chainOrder(el: HTMLElement, q: Kind<'chain' | 'rank'>, ctx: ToyContext): Answer {
  const right = (a: ChainAnswer) => Array.isArray(a) && a.length === q.order.length && q.order.every((t, i) => a[i] === t);
  return challenge<ChainAnswer>(el, right, ctx, '#f7efd6', '#cfe3a4', 540, q.prompt, s => {
    const { st, pip, busy } = s;
    const n = q.tiles.length, scene = SCENE_ART[q.lines[0]];
    art(st, st.svg, card(264, 108, '#fffdf7', 24), 200, 66);
    popUp(st, art(st, st.svg, scene.thing, 200, 58).b);
    word(st, st.svg, 200, 108, scene.title, 17);
    const slotX = (i: number) => 200 + (i - (n - 1) / 2) * 98;
    art(st, st.svg, line(`M${slotX(0)} 188 H${slotX(n - 1)}`, '#8a5a34', 5));
    for (let i = 0; i < n; i++) {
      art(st, st.svg, '<rect x="-44" y="-52" width="88" height="104" rx="18" fill="#efe6d2" stroke="#8a5a34" stroke-width="2.5" stroke-dasharray="7 7"/>', slotX(i), 188);
      word(st, st.svg, slotX(i), 196, i + 1, 28);
    }
    word(st, st.svg, slotX(0), 260, q.kind === 'rank' ? 'fewest' : 'first', 16);
    word(st, st.svg, slotX(n - 1), 260, q.kind === 'rank' ? 'most' : 'last', 16);
    const home = (i: number): [number, number] => (n === 3 ? [72 + i * 128, 356] : [108 + (i % 2) * 186, 322 + (i >> 1) * 112]);
    const placed: number[] = [];
    const els: Art[] = q.tiles.map((text, i) => tile(st, ...home(i), n === 3 ? 118 : 168, 104, STEP_ART[words(text)], words(text), 'card', () => {
      if (busy()) return;
      const k = placed.indexOf(i);
      if (k >= 0) placed.splice(k, 1); else placed.push(i);
      s.ctx.sfx.tick();
      lay();
      listen(s, STEP_ART[words(text)][0], words(text));
    }));
    function lay() {
      els.forEach((e, i) => {
        const k = placed.indexOf(i);
        press(e, false);
        if (k >= 0) void st.go(e, slotX(k), 188, { s: n === 3 ? 0.74 : 0.52, ms: 500 });
        else void st.go(e, ...home(i), { ms: 400 });
      });
    }
    s.say('Tap in order.', `${q.lines[0]} ${q.prompt}`);
    const clear = () => { placed.length = 0; lay(); };
    return {
      has: () => placed.length === n,
      answer: () => placed.map(i => q.tiles[i]),
      async act(correct, tries) {
        if (correct) { placed.forEach((i, k) => hop(st, els[i].b, k * 180)); st.win(200, 200, pip); return; }
        pip.mood('hmm');
        placed.filter((i, k) => q.tiles[i] !== q.order[k]).forEach(i => shake(st, els[i].b));
        if (tries >= 2) return;
        await st.wait(1700);
        clear();
        pip.mood('calm');
      },
      reset: clear,
    } satisfies Play<ChainAnswer>;
  });
}

export function sceneChallenge(el: HTMLElement, q: ChainQuestion, ctx: ToyContext): Answer {
  if (q.kind === 'reason') return reasons(el, q as Kind<'reason'>, ctx);
  if (q.kind === 'effect' || q.kind === 'weigh') return onePick(el, q as Kind<'effect' | 'weigh'>, ctx);
  return chainOrder(el, q as Kind<'chain' | 'rank'>, ctx);
}
