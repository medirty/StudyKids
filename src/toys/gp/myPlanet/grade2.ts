// Grade 2 in mode main: the same pop-up pictures, laid out to the shape of the screen. Every drawing is
// made again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore2, PlanetAnswer, PlanetQuestion } from '../../../packs/gp/myPlanet';
import { h } from '../../../ui/dom';
import { fitted } from '../../math/measureIt/grade1';
import { createStage } from '../../math/measureIt/stage';
import { guide } from '../../math/patterns/grade1';
import { card } from '../questionQuest/art';
import { tile } from '../sourceSleuth/scenes';
import { art, forever, hop, only, pic, popUp, press, shake, word, type Art } from '../whoseView/scenes';
import {
  at, BAG, BIKE, BIRD, BOOK_OPEN, BREAD, C, DROP, FIG, HELLO, NOTE, P, PACK_ART, SCENES, SPARK, SPROUT, TREE,
} from './art';
import { action, paper, planetPages, room, speak, type Topic } from './grade1';

// ---------- Explore 1: a friend teaches, Kai packs it, then uses it somewhere ----------
const MATES = {
  mei: { who: 'girl', thing: HELLO },
  grandpa: { who: 'farmer', thing: SPROUT },
  sam: { who: 'washer', thing: at(-10, 0, 1.2, DROP) + at(12, -8, 0.6, SPARK) },
} as const;
const HOME = P('M-20 18 V-10 L0 -26 L20 -10 V18Z', '#f6e3bd') + P('M-7 18 V0 H7 V18Z', '#d8423a') + P('M-25 -8 L0 -30 L25 -8', 'none');
const PLACES = { home: HOME, school: HOME + P('M0 -30 V-40 L12 -40 L0 -34Z', '#4fb3ea'), park: TREE };

function friends(set: Explore2['friends']): Topic {
  const used = new Set<number>();
  let has: number | null = null, place: number | null = null, run = 0, finished = false;
  return {
    tab: set.tab, hello: set.intro.short, intro: set.intro.long,
    draw({ st, p, say, ctx, later }) {
      // Upright: the page above two rows of pictures. Wide: the pictures stand beside it.
      const layer = room(st, p, '#d9f0fb', '#cfe3a4', p.tall
        ? { x: 8, y: 70, w: 384, h: 462, floor: 320 }
        : { x: 8, y: 50, w: 606, h: 292, floor: 320 });
      const top = st.g(0, 0, layer);
      let pip!: ReturnType<typeof guide>;
      const panel = (fill: string) => { top.replaceChildren(); art(st, top, card(376, 230, fill, 24), 200, 192); };
      /** The page as the child left it; `fresh` plays the moment it happens. */
      function paint(fresh: boolean) {
        if (has === null) { panel('#fffdf7'); paper(st, top, BAG, 200, 200, 1.3); return; }
        const mate = MATES[set.mates[has].id];
        if (place === null) {
          panel('#fffdf7');
          paper(st, top, FIG[mate.who]('happy'), 96, 276, 1.9);
          paper(st, top, FIG.kid('happy'), 308, 276, 1.5, 150);
          if (!fresh) { paper(st, top, mate.thing, 306, 178, 1.65); return; }
          const thing = paper(st, top, mate.thing, 120, 130, 1.5, 200), mine = run;
          later(800, () => { if (mine === run) void st.go(thing, 306, 178, { s: 1.1, ms: 700 }); });
          return;
        }
        panel('#eaf6dc');
        paper(st, top, PLACES[set.places[place].id], 96, 196, 3);
        paper(st, top, FIG.kid('happy'), 236, 276, 1.9, 120);
        const thing = paper(st, top, mate.thing, 316, 160, 1.6, 300);
        forever(st, thing.b, [{ scale: '.8' }, { scale: '1.15' }], 600, { direction: 'alternate' });
        paper(st, top, SPARK, 344, 112, 0.9, 500);
      }
      const mates: Art[] = set.mates.map((mate, i) => action(tile(st, p.tall ? 70 + i * 130 : 456, p.tall ? 376 : 100 + i * 96, 120, p.tall ? 96 : 92,
        [mate.name, at(0, 26, 0.66, FIG[MATES[mate.id].who]('happy'))], mate.name, 'mate', () => {
          has = i;
          place = null;
          run++;
          paint(true);
          ctx.sfx.tick();
          pip.mood('calm');
          say(mate.short, mate.long);
          only(mates, i);
          spots.forEach(e => press(e, false));
        }, '#fffdf7', 1, layer)));
      const spots: Art[] = set.places.map((spot, i) => action(tile(st, p.tall ? 88 + i * 112 : 566, p.tall ? 482 : 100 + i * 96, 96, 90,
        [spot.name, PLACES[spot.id]], spot.name, 'place', () => {
          if (has === null) return say(set.first.short, set.first.long);
          const mate = set.mates[has], mine = ++run;
          place = i;
          paint(true);
          used.add(has);
          ctx.sfx.tick();
          pip.mood('happy');
          say(mate.use[i].short, mate.use[i].long);
          only(spots, i);
          if (used.size === set.mates.length) later(4200, () => {
            if (mine !== run) return;
            if (!finished) { finished = true; st.win(p.W / 2, p.H * 0.3, pip); ctx.sfx.success(); ctx.celebrate(); }
            say(set.done.short, set.done.long);
          });
        }, '#f6e3bd', 0.75, layer)));
      if (has !== null) only(mates, has);
      if (place !== null) only(spots, place);
      paint(false);
      pip = guide(st, p);
      return pip;
    },
  };
}

// ---------- Explore 2: the learning tree grows one fruit per person ----------
const FRUIT = {
  read: { draw: BOOK_OPEN, who: 'teacher', x: 110, y: 190 },
  ride: { draw: BIKE, who: 'boy', x: 146, y: 118 },
  sing: { draw: NOTE, who: 'girl', x: 250, y: 118 },
  bake: { draw: BREAD, who: 'neighbour', x: 292, y: 192 },
} as const;

function learnTree(set: Explore2['tree']): Topic {
  const got = new Set<number>();
  return {
    tab: set.tab, hello: set.intro.short, intro: set.intro.long,
    draw({ st, p, say, ctx, later }) {
      const layer = room(st, p, '#c9ecf7', '#cfe3a4', p.tall
        ? { x: 8, y: 70, w: 384, h: 416, floor: 340 }
        : { x: 60, y: 70, w: 500, h: 280, floor: 340 });
      const home = (i: number): [number, number] => (p.tall ? [55 + i * 97, 430] : [410 + (i % 2) * 100, 145 + (i >> 1) * 120]);
      paper(st, layer, P('M-18 110 L-10 -20 H10 L18 110Z', '#8a5a34') + C(-70, -30, 62, '#62c24c') + C(70, -30, 62, '#62c24c') + C(0, -76, 78, '#62c24c'), 200, 230);
      const fruit = st.g(0, 0, layer);
      let pip!: ReturnType<typeof guide>;
      function grow(i: number, fresh: boolean) {
        const f = FRUIT[set.people[i].id], [x, y] = home(i);
        const leaf = paper(st, fruit, card(66, 62, '#fffdf7', 31), f.x, f.y), thing = paper(st, fruit, f.draw, f.x, f.y, 0.75, 100);
        if (fresh) for (const e of [leaf, thing]) st.play(e.b, [{ translate: `${x - f.x}px ${y - 20 - f.y}px`, scale: '.4' }, { translate: '0 0', scale: '1' }], { duration: 700 });
      }
      const full = () => got.size === set.people.length;
      set.people.forEach((person, i) => {
        action(tile(st, ...home(i), 92, 108, [person.short, at(0, 26, 0.64, FIG[FRUIT[person.id].who]('happy'))], person.short, 'person', () => {
          ctx.sfx.tick();
          say(person.short, person.long);
          if (got.has(i)) return;
          got.add(i);
          grow(i, true);
          if (full()) later(3000, () => {
            paper(st, fruit, BIRD, 304, 92, 1.5);
            st.win(p.W / 2, p.H * 0.3, pip);
            ctx.sfx.success();
            ctx.celebrate();
            say(set.done.short, set.done.long);
          });
        }, '#fffdf7', 1, layer));
      });
      got.forEach(i => grow(i, false));
      if (full()) paper(st, fruit, BIRD, 304, 92, 1.5);
      pip = guide(st, p);
      return pip;
    },
  };
}

export function grade2Explore(el: HTMLElement, ctx: ToyContext, set: Explore2): View {
  return planetPages(el, ctx, [set.friends.tab, set.tree.tab], [() => friends(set.friends), () => learnTree(set.tree)]);
}

// ---------- Challenge: pack 2 pictures into the backpack ----------
type PackQuestion = Extract<PlanetQuestion, { targets: unknown }>;

export function grade2Challenge(el: HTMLElement, q: PlanetQuestion, ctx: ToyContext): ChallengeView<PlanetAnswer> {
  const { options, targets, lines, prompt } = q as PackQuestion;
  const story = `${lines[0]} ${prompt}`;
  // What the child did is kept outside the drawing, so turning the device keeps it.
  const got: number[] = [];
  let busy = false, solved = false, tries = 0;
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-7', role: 'say', text: 'Pack 2 pictures.' });
  out.setAttribute('aria-live', 'polite');
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);

  // Set by each drawing.
  let lay: () => void = () => {};
  let els: Art[] = [];
  let pip!: ReturnType<typeof guide>;
  let width = 400, height = 300;

  fitted(st, p => {
    ({ W: width, H: height } = p);
    const layer = room(st, p, '#f7efd6', '#e3c79a', p.tall
      ? { x: 8, y: 10, w: 384, h: 536, floor: 300 }
      : { x: 40, y: 8, w: 712, h: 290, floor: 262 });
    const [title, markup] = SCENES[lines[0]];
    const bagY = p.tall ? 226 : 200;
    popUp(st, art(st, layer, BAG, 200, bagY, p.tall ? 1.45 : 1.3).b);
    popUp(st, art(st, layer, markup, 340, 90, 1.1).b, 200);
    // Tap the sign to hear the story.
    action(pic(st, 200, 34, 260, 48, story, 'story', () => { out.textContent = lines[0]; void ctx.speech.speak(story).catch(() => {}); }, b => {
      art(st, b, card(260, 46, '#fffdf7', 20));
      word(st, b, 0, 7, title, 20);
    }, layer));
    const home = (i: number): [number, number] => p.tall
      ? [108 + (i % 2) * 184, 372 + (i >> 1) * 116]
      : [490 + (i % 2) * 176, 100 + (i >> 1) * 120];
    els = options.map((text, i) => tile(st, ...home(i), 168, 108, PACK_ART[text], text, 'choice', () => {
      if (busy) return;
      const n = got.indexOf(i);
      if (n >= 0) got.splice(n, 1);
      else { got.push(i); if (got.length > 2) got.shift(); }
      ctx.sfx.tick();
      lay();
      out.textContent = text;
      speak(ctx, text); // the voice reads what a young child cannot yet
    }, '#fffdf7', 1, layer));
    const packed = (k: number): [number, number] => [142 + k * 116, bagY - 104];
    lay = () => els.forEach((e, i) => {
      const k = got.indexOf(i);
      press(e, k >= 0);
      if (k < 0) return void st.go(e, ...home(i), { ms: 350 });
      layer.append(e);
      void st.go(e, ...packed(k), { s: 0.6, ms: 450 });
    });
    got.forEach((i, k) => { press(els[i], true); layer.append(els[i]); st.place(els[i], ...packed(k), 0, 0.6); });
    pip = guide(st, p);
    if (solved) got.forEach(i => hop(st, els[i].b));
  });
  speak(ctx, story);

  const has = () => got.length === 2;
  let acting: Promise<void> | undefined;
  /** Check: the right pictures hop; the others shake and, after a first try, the bag is emptied. */
  async function react() {
    busy = true;
    const wrong = got.filter(i => !targets.includes(options[i]));
    if (!wrong.length) {
      solved = true;
      got.forEach(i => hop(st, els[i].b));
      st.win(width / 2, height * 0.35, pip);
      return;
    }
    tries++;
    pip.mood('hmm');
    wrong.forEach(i => shake(st, els[i].b));
    if (tries >= 2) return;
    await st.wait(1600);
    if (!st.alive()) return;
    got.length = 0;
    lay();
    pip.mood('calm');
    busy = false;
  }
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      if (!has()) return null;
      const answer = got.map(i => options[i]);
      acting = react();
      return answer;
    },
    hasAnswer: has,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { got.length = 0; busy = false; solved = false; tries = 0; acting = undefined; out.textContent = 'Pack 2 pictures.'; lay(); pip.mood('calm'); },
    destroy: () => { st.destroy(); root.remove(); },
  };
}
