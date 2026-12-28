// My Planet as pop-up book scenes (approved mockup phase2-myplanet-popup.html). The picture is the button
// and the voice reads the words. Explore words live in the pack, drawings in art.ts.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore1, Explore2, Explore3, ExploreAll, PlanetAnswer, PlanetQuestion } from '../../../packs/gp/myPlanet';
import { L } from '../../math/measureIt/art';
import type { Stage2D } from '../../math/measureIt/stage';
import {
  art, challenge, finisher, forever, hop, pic, popUp, press, only, scenePages, shake, sorting, word,
  type Art, type Page, type Play, type Topic,
} from '../whoseView/scenes';
import { card } from '../questionQuest/art';
import { stamp, tile } from '../sourceSleuth/scenes';
import {
  APPLE, at, BAG, BALL, BIKE, BIN, BIRD, block, BOOK_OPEN, BREAD, BULB, C, CLOUD, CROWN, DROP, FACE, FIG, FISH, HEART, HELLO,
  LENS, line, LITTER, NET, NO, NOTE, P, PACK_ART, PICK_ART, RABBIT, SCENES, SORT_ART, SPARK, SPIDER, SPROUT, SUN, THOUGHT,
  TREE, TURTLE, YES,
} from './art';

const read = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const beat = (st: Stage2D, e: Art) => forever(st, e.b, [{ scale: '.8' }, { scale: '1.15' }], 600, { direction: 'alternate' });
const rock = (st: Stage2D, e: Art, d: number, ms: number) => forever(st, e.b, [{ rotate: `${-d}deg` }, { rotate: `${d}deg` }], ms, { direction: 'alternate' });
const swim = (st: Stage2D, e: Art) => forever(st, e.b, [{ translate: '-8px 0' }, { translate: '8px -3px' }], 900, { direction: 'alternate' });
const paper = (st: Stage2D, parent: Element, markup: string, x: number, y: number, k = 1, delay = 0) => {
  const a = art(st, parent, markup, x, y, k);
  popUp(st, a.b, delay);
  return a;
};
/** A picture button that is not a choice: it does something and never stays chosen. */
const action = (o: Art) => { o.removeAttribute('aria-pressed'); return o; };

// ---------- grade 1 Explore 1: pick what Kai does; a light bulb and a heart grow in Kai's book ----------
function myDay(page: Page, set: Explore1['day']) {
  const { st, ctx, say, pip, later } = page;
  const tell = finisher(page, 274, 100);
  const stage = st.g(0, 0), book = st.g(0, 0);
  art(st, book, card(184, 94, '#fffdf7', 20), 274, 88);
  word(st, book, 232, 126, set.learned, 14);
  word(st, book, 318, 126, set.felt, 14);
  const slot = st.g(0, 0, book);
  const DRAW = { bike: BIKE, bake: CAKE_ART, lost: BALL };
  const done = new Set<number>();
  let run = 0;
  function play(i: number) {
    const act = set.acts[i], mine = ++run;
    stage.replaceChildren();
    slot.replaceChildren();
    const me = paper(st, stage, FIG.boy(act.mood), 168, 318, 2.3);
    if (act.mood === 'happy') hop(st, me.b); else shake(st, me.b);
    rock(st, paper(st, stage, DRAW[act.id], 284, 262, 1.7, 150), 8, 500);
    later(700, () => { if (mine === run) { paper(st, slot, BULB, 232, 82, 1.3); ctx.sfx.tick(); } });
    later(1300, () => { if (mine === run) paper(st, slot, FACE(act.mood), 318, 82, 1.05); });
    done.add(i);
    pip.mood(act.mood === 'happy' ? 'happy' : 'hmm');
    say(act.short, act.long);
    if (done.size === set.acts.length) later(4200, () => { if (mine === run) tell(set.done.short, set.done.long, true); });
  }
  set.acts.forEach((act, i) => action(tile(st, 108 + i * 112, 420, 104, 112, [act.name, DRAW[act.id]], act.name, 'act', () => play(i))));
  paper(st, stage, FIG.boy('calm'), 200, 318, 2.3);
  say(set.intro.short, set.intro.long);
}
const CAKE_ART = P('M-18 4 H18 V22 H-18Z', '#f6e3bd') + P('M-20 4 Q-20 -16 0 -16 Q20 -16 20 4Z', '#ffb3c1') + C(0, -19, 5, '#e8413a');

// ---------- grade 1 Explore 2: build the tower fast or slowly ----------
function tower(page: Page, set: Explore1['tower']) {
  const { st, ctx, say, pip, later } = page;
  const view = st.g(0, 0);
  const COLOURS = ['#e8413a', '#4fb3ea', '#ffcf3f', '#62c24c', '#8b6fd0'];
  const FALL = [-70, 60, -20, 90, 30], TILT = [-60, 45, 15, 80, -30];
  let run = 0;
  function build(slow: boolean) {
    const mine = ++run, way = set.ways[slow ? 1 : 0], blocks: Art[] = [];
    view.replaceChildren();
    const kid = paper(st, view, FIG.girl(slow ? 'calm' : 'happy'), 82, 306, 1.9);
    COLOURS.forEach((c, i) => later(i * (slow ? 420 : 120), () => {
      if (mine !== run) return;
      blocks[i] = paper(st, view, block(c), 250 + (slow ? 0 : i % 2 ? 14 : -14), 296 - i * 37, 1.3);
      ctx.sfx.tick();
    }));
    later(slow ? 2400 : 900, () => {
      if (mine !== run) return;
      if (slow) {
        paper(st, view, CROWN, 250, 88, 1.6);
        hop(st, kid.b);
        pip.mood('happy');
      } else {
        blocks.forEach((b, i) => void st.go(b, 250 + FALL[i], 300 - (i === 2 ? 26 : 0), { r: TILT[i], s: 1.3, ms: 600, ease: 'ease-in', delay: (4 - i) * 60 }));
        pip.mood('hmm');
      }
      say(way.short, way.long);
    });
  }
  set.ways.forEach((way, i) => action(tile(st, i ? 292 : 132, 420, 140, 104, [way.name, way.id === 'fast' ? RABBIT : TURTLE], way.name, 'way', () => build(way.id === 'slow'), '#fffdf7', 0.9)));
  paper(st, view, FIG.girl('calm'), 82, 306, 1.9);
  COLOURS.forEach((c, i) => paper(st, view, block(c), 208 + (i % 3) * 52, 296 - (i > 2 ? 37 : 0), 1.1, i * 80));
  say(set.intro.short, set.intro.long);
}

// ---------- grade 2 Explore 1: a friend teaches, Kai packs it, then uses it somewhere ----------
const MATES = {
  mei: { who: 'girl', thing: HELLO },
  grandpa: { who: 'farmer', thing: SPROUT },
  sam: { who: 'washer', thing: at(-10, 0, 1.2, DROP) + at(12, -8, 0.6, SPARK) },
} as const;
const HOME = P('M-20 18 V-10 L0 -26 L20 -10 V18Z', '#f6e3bd') + P('M-7 18 V0 H7 V18Z', '#d8423a') + P('M-25 -8 L0 -30 L25 -8', 'none');
const PLACES = { home: HOME, school: HOME + line('M0 -30 V-40') + P('M0 -40 H12 L0 -34Z', '#4fb3ea'), park: TREE };

function friendsBag(page: Page, set: Explore2['friends']) {
  const { st, ctx, say, pip, later } = page;
  const tell = finisher(page, 200, 192);
  const top = st.g(0, 0);
  const used = new Set<number>();
  let has: number | null = null, run = 0;
  const panel = (fill: string) => { top.replaceChildren(); art(st, top, card(376, 230, fill, 24), 200, 192); };
  const mates: Art[] = set.mates.map((mate, i) => tile(st, 70 + i * 130, 376, 120, 96, [mate.name, at(0, 26, 0.66, FIG[MATES[mate.id].who]('happy'))], mate.name, 'mate', () => {
    has = i;
    const mine = ++run;
    panel('#fffdf7');
    paper(st, top, FIG[MATES[mate.id].who]('happy'), 96, 276, 1.9);
    paper(st, top, FIG.kid('happy'), 308, 276, 1.5, 150);
    const thing = paper(st, top, MATES[mate.id].thing, 120, 130, 1.5, 200);
    later(800, () => { if (mine === run) void st.go(thing, 306, 178, { s: 1.1, ms: 700 }); });
    ctx.sfx.tick();
    pip.mood('calm');
    say(mate.short, mate.long);
    only(mates, i);
    spots.forEach(e => press(e, false));
  }));
  const spots: Art[] = set.places.map((place, p) => tile(st, 112 + p * 104, 482, 96, 90, [place.name, PLACES[place.id]], place.name, 'place', () => {
    if (has === null) return say(set.first.short, set.first.long);
    const mate = set.mates[has], mine = ++run;
    panel('#eaf6dc');
    paper(st, top, PLACES[place.id], 96, 196, 3);
    paper(st, top, FIG.kid('happy'), 236, 276, 1.9, 120);
    beat(st, paper(st, top, MATES[mate.id].thing, 316, 160, 1.6, 300));
    paper(st, top, SPARK, 344, 112, 0.9, 500);
    used.add(has);
    ctx.sfx.tick();
    pip.mood('happy');
    say(mate.use[p].short, mate.use[p].long);
    only(spots, p);
    if (used.size === set.mates.length) later(4200, () => { if (mine === run) tell(set.done.short, set.done.long, true); });
  }, '#f6e3bd', 0.75));
  panel('#fffdf7');
  paper(st, top, BAG, 200, 200, 1.3);
  say(set.intro.short, set.intro.long);
}

// ---------- grade 2 Explore 2: the learning tree grows one fruit per person ----------
const FRUIT = {
  read: { draw: BOOK_OPEN, who: 'teacher', x: 110, y: 190 },
  ride: { draw: BIKE, who: 'boy', x: 146, y: 118 },
  sing: { draw: NOTE, who: 'girl', x: 250, y: 118 },
  bake: { draw: BREAD, who: 'neighbour', x: 292, y: 192 },
} as const;

function learnTree(page: Page, set: Explore2['tree']) {
  const { st, ctx, say, later } = page;
  const tell = finisher(page, 200, 160);
  paper(st, st.svg, P('M-18 110 L-10 -20 H10 L18 110Z', '#8a5a34') + C(-70, -30, 62, '#62c24c') + C(70, -30, 62, '#62c24c') + C(0, -76, 78, '#62c24c'), 200, 230);
  const fruit = st.g(0, 0);
  const got = new Set<number>();
  set.people.forEach((person, i) => {
    const f = FRUIT[person.id], x = 55 + i * 97;
    action(tile(st, x, 430, 92, 108, [person.short, at(0, 26, 0.64, FIG[f.who]('happy'))], person.short, 'person', () => {
      ctx.sfx.tick();
      say(person.short, person.long);
      if (got.has(i)) return;
      got.add(i);
      const leaf = paper(st, fruit, card(66, 62, '#fffdf7', 31), f.x, f.y), thing = paper(st, fruit, f.draw, f.x, f.y, 0.75, 100);
      for (const e of [leaf, thing]) st.play(e.b, [{ translate: `${x - f.x}px ${410 - f.y}px`, scale: '.4' }, { translate: '0 0', scale: '1' }], { duration: 700 });
      if (got.size === set.people.length) later(3000, () => { paper(st, fruit, BIRD, 304, 92, 1.5); tell(set.done.short, set.done.long, true); });
    }));
  });
  say(set.intro.short, set.intro.long);
}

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
  const one = set[1], two = set[2], three = set[3];
  const topics: Topic[] = ctx.stage === 1
    ? [[one.day.tab, '#c9ecf7', '#cfe3a4', 520, p => myDay(p, one.day)], [one.tower.tab, '#fff1d8', '#e3c79a', 520, p => tower(p, one.tower)]]
    : ctx.stage === 2
      ? [[two.friends.tab, '#d9f0fb', '#cfe3a4', 540, p => friendsBag(p, two.friends)], [two.tree.tab, '#c9ecf7', '#cfe3a4', 540, p => learnTree(p, two.tree)]]
      : [[three.view.tab, '#d9f0fb', '#cfe3a4', 540, p => newView(p, three.view)], [three.planet.tab, '#2f3f6b', '#cfe3a4', 520, p => ourPlanet(p, three.planet)]];
  return scenePages(el, ctx, topics);
}

// ---------- Challenge ----------
type Kind<K> = PlanetQuestion & { kind: K };
type Answer = ChallengeView<PlanetAnswer>;

/** Grade 1: drag (or tap, then tap) each picture into one of two jars. */
function jars(el: HTMLElement, q: Kind<'learnFeel' | 'again'>, ctx: ToyContext): Answer {
  const right = (a: PlanetAnswer) => a !== null && typeof a === 'object' && !Array.isArray(a) && q.items.every(i => a[i.id] === q.correct[i.id]);
  const icons: Record<string, string> = { learned: BULB, felt: HEART, well: YES, differ: at(0, 0, 1, NO) };
  return challenge<PlanetAnswer>(el, right, ctx, '#f7e4f0', '#cfe3a4', 520, `${q.lines[0]} ${q.prompt}`, s => {
    const { st, say } = s;
    const [title, markup] = SCENES[q.lines[0]];
    art(st, st.svg, card(260, 66, '#fffdf7', 22), 200, 42);
    popUp(st, art(st, st.svg, markup, 100, 44, 0.8).b);
    word(st, st.svg, 224, 48, title, 17);
    say('Sort the pictures.', `${q.lines[0]} ${q.prompt}`);
    return sorting(s,
      q.items.map(item => {
        const [short, draw] = SORT_ART[item.label];
        return {
          id: item.id, name: item.label, say: item.label,
          draw: b => {
            art(st, b, card(88, 104, '#fffdf7', 14));
            art(st, b, draw, 0, -12, 0.8);
            word(st, b, 0, 42, short, 13);
          },
        };
      }),
      q.bins.map(b => ({ id: b.id, label: b.label, icon: icons[b.id] })),
      i => [55 + i * 97, 144], 94, 108, 366, q.correct) as Play<PlanetAnswer>;
  });
}

/** Grade 2: pack 2 pictures into the backpack. */
function backpack(el: HTMLElement, q: Kind<'from' | 'life'>, ctx: ToyContext): Answer {
  const right = (a: PlanetAnswer) => Array.isArray(a) && a.length === q.targets.length && q.targets.every(t => a.includes(t));
  return challenge<PlanetAnswer>(el, right, ctx, '#f7efd6', '#e3c79a', 590, `${q.lines[0]} ${q.prompt}`, s => {
    const { st, pip, busy, say } = s;
    const [title, markup] = SCENES[q.lines[0]];
    word(st, st.svg, 200, 34, title, 20);
    popUp(st, art(st, st.svg, BAG, 200, 226, 1.45).b);
    popUp(st, art(st, st.svg, markup, 340, 90, 1.1).b, 200);
    const got: number[] = [];
    const home = (i: number): [number, number] => [108 + (i % 2) * 184, 372 + (i >> 1) * 116];
    const els: Art[] = q.options.map((text, i) => tile(st, ...home(i), 168, 108, PACK_ART[text], text, 'choice', () => {
      if (busy()) return;
      const n = got.indexOf(i);
      if (n >= 0) got.splice(n, 1);
      else { got.push(i); if (got.length > 2) got.shift(); }
      s.ctx.sfx.tick();
      lay();
      say('Pack 2 pictures.', text);
      read(s.ctx, text); // the voice reads what a young child cannot yet
    }));
    function lay() {
      els.forEach((e, i) => {
        const k = got.indexOf(i);
        press(e, k >= 0);
        if (k < 0) return void st.go(e, ...home(i), { ms: 350 });
        st.svg.append(e);
        void st.go(e, 142 + k * 116, 122, { s: 0.6, ms: 450 });
      });
    }
    say('Pack 2 pictures.', `${q.lines[0]} ${q.prompt}`);
    const clear = () => { got.length = 0; lay(); };
    return {
      has: () => got.length === 2,
      answer: () => got.map(i => q.options[i]),
      async act(correct, tries) {
        if (correct) { got.forEach(i => hop(st, els[i].b)); st.win(200, 190, pip); return; }
        pip.mood('hmm');
        got.filter(i => !q.targets.includes(q.options[i])).forEach(i => shake(st, els[i].b));
        if (tries >= 2) return;
        await st.wait(1600);
        clear();
        pip.mood('calm');
      },
      reset: clear,
    } satisfies Play<PlanetAnswer>;
  });
}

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
  if ('items' in q) return jars(el, q as Kind<'learnFeel' | 'again'>, ctx);
  if ('targets' in q) return backpack(el, q as Kind<'from' | 'life'>, ctx);
  return onePick(el, q as Kind<'changed' | 'action'>, ctx);
}
