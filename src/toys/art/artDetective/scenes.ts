// Art Detective as pop-up book scenes (approved mockup phase2-artdetective-popup.html), grades 2 and 3; grade 1
// is in grade1.ts. The picture is the button and the voice reads the words. Explore words live in the pack, drawings in art.ts.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { ArtAnswer, ArtQuestion, Explore2, Explore3, ExploreAll, Spot } from '../../../packs/art/artDetective';
import { h } from '../../../ui/dom';
import type { Stage2D } from '../../math/measureIt/stage';
import {
  art, challenge, finisher, forever, hop, popUp, press, only, pic, scenePages, shake, sorting, word, type Art,
  type Page, type Play, type Topic,
} from '../../gp/whoseView/scenes';
import { stamp, tile } from '../../gp/sourceSleuth/scenes';
import { YES } from '../../gp/sourceSleuth/art';
import { NO } from '../../gp/myPlanet/art';
import {
  at, BISON, BUFFALO, BULB, C, card, CLOUD, COMPARE_ART, CRAYON, CROWN, FIG, framed, HAMMER, HANDS, HEART, HOUSE,
  LENS, line, MOON, P, PAINTED, PBRUSH, PENCIL, PLANET, RAINBOW, ROCKET, shape, SORT_ART, STAMPED, STAR, STATUE,
  STORY_ART, SUN, TABLET, THING, TREE, txt,
} from './art';

export const read = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').trim()).catch(() => {}); };
export const paper = (st: Stage2D, parent: Element, markup: string, x: number, y: number, k = 1, delay = 0) => {
  const a = art(st, parent, markup, x, y, k);
  popUp(st, a.b, delay);
  return a;
};
/** A picture button that is not a choice: it does something and never stays chosen. */
const action = (o: Art) => { o.removeAttribute('aria-pressed'); return o; };
const INK = '#3a2a24';
/** Draws every line of a piece as if a hand were drawing it. */
function trace(st: Stage2D, a: Art, ms: number, delay = 0) {
  a.b.querySelectorAll('path').forEach(p => {
    if (!p.getTotalLength) return;
    const n = p.getTotalLength();
    p.style.strokeDasharray = String(n);
    st.play(p, [{ strokeDashoffset: n }, { strokeDashoffset: 0 }], { duration: ms, delay, fill: 'backwards' });
  });
}

// ---------- grade 2 Explore 1: three magic glasses over one painting, then change one thing ----------
const SEA = 'M-140 62 q17 -18 35 0 t35 0 t35 0 t35 0 t35 0 t35 0 t35 0 t35 0';
function glasses(page: Page, set: Explore2['glasses']) {
  const { st, ctx, say, pip, later } = page;
  const tell = finisher(page, 200, 180);
  const top = st.g(0, 0);
  let night = false, mode = -1, run = 0;
  const seen = new Set<number>();
  let changed = false;
  const every = () => changed && seen.size === set.ways.length;
  function paint() {
    const mine = ++run;
    const soon = (ms: number, fn: () => void) => later(ms, () => { if (mine === run) fn(); });
    top.replaceChildren();
    const c = (hex: string) => (mode > 0 ? '#d5d0c4' : hex);
    art(st, top, framed(336, 240, night ? '#27345c' : c('#bfe3ff')), 200, 184);
    paper(st, top, P('M-90 40 Q-20 -60 50 40Z', c('#62a653')), 130, 224);
    paper(st, top, line(SEA, c('#2f7de1'), 8), 200, 224);
    paper(st, top, P('M0 -40 L32 16 H0Z', c('#e8413a')) + P('M-24 24 H36 L24 40 H-12Z', c('#c98b52')), 268, 226);
    const sun = action(pic(st, 292, 116, 84, 84, set.moon, 'sun', () => {
      night = !night;
      changed = true;
      ctx.sfx.tick();
      paint();
      pip.mood('happy');
      const line_ = night ? set.night : set.day;
      tell(line_.short, every() ? `${line_.long} ${set.done.long}` : line_.long, every());
    }, b => art(st, b, night ? MOON : C(0, 0, 24, c('#ffcf3f')), 0, 0, 1.1), top));
    sun.dataset.role = 'sun';
    if (mode === 0) {
      ([[292, 116, night ? 'white' : 'yellow', '#ffcf3f'], [128, 200, 'green', '#62c24c'], [290, 208, 'red', '#e8413a'], [196, 286, 'blue', '#4fb3ea']] as const)
        .forEach(([x, y, name, fill], i) => soon(i * 500, () => { paper(st, top, C(0, 0, 28, fill) + txt(name, 15, 0, 5), x, y).classList.add('mi-ghost'); ctx.sfx.tick(); }));
    }
    if (mode === 1) {
      const sea = art(st, top, line(SEA, INK, 8), 200, 224);
      trace(st, sea, 1400);
      trace(st, art(st, top, line('M-90 40 Q-20 -60 50 40', INK, 6), 130, 224), 900, 900);
      soon(1500, () => { word(st, top, 200, 292, 'wavy line', 20); word(st, top, 130, 156, 'curved line', 20); });
    }
    if (mode === 2) {
      ([[C(0, 0, 24, '#ffcf3f'), 292, 116, 330, 84, 'circle'], [P('M0 -28 L22 20 H-22Z', '#e8413a'), 280, 200, 330, 268, 'triangle'], [P('M-26 -12 H26 L14 8 H-14Z', '#c98b52'), 270, 256, 116, 110, '4 sides']] as const)
        .forEach(([m, x, y, tx, ty, name], i) => soon(i * 600, () => {
          const p = paper(st, top, m, x, y, 1.2);
          void st.go(p, tx, ty, { ms: 700 }).then(() => { if (mine === run) word(st, top, tx, ty + 46, name, 18); });
          ctx.sfx.tick();
        }));
    }
  }
  const DRAW = {
    colours: C(-4, -4, 23, '#ffcf3f') + line('M12 12 L32 34', '#8a5a34', 10) + C(-10, -10, 7, '#e8413a') + C(2, 2, 7, '#4fb3ea'),
    lines: LENS + line('M-20 -4 q7 -12 16 0 t16 0', INK, 4),
    shapes: LENS + at(-4, -4, 1, P('M0 -12 L12 8 H-12Z', '#e8413a')),
  };
  const els: Art[] = set.ways.map((way, i) => tile(st, 92 + i * 108, 424, 96, 108, [way.name, DRAW[way.id]], way.name, 'glass', () => {
    mode = i;
    only(els, i);
    ctx.sfx.tick();
    paint();
    seen.add(i);
    pip.mood('calm');
    tell(way.short, every() ? `${way.long} ${set.done.long}` : way.long, every());
  }, '#fffdf7', 0.9));
  paint();
  say(set.intro.short, set.intro.long);
}

// ---------- grade 2 Explore 2: pick a tool, the artist makes one kind of art ----------
function artTools(page: Page, set: Explore2['tools']) {
  const { st, ctx, say, pip, later } = page;
  const tell = finisher(page, 256, 190);
  const top = st.g(0, 0);
  let run = 0;
  const seen = new Set<number>();
  type Soon = (ms: number, fn: () => void) => void;
  const STROKES: [string, string][] = [['M-60 36 Q-20 -6 20 36', '#62a653'], ['M-62 46 q15 -10 30 0 t30 0 t30 0 t30 0', '#4fb3ea'], ['M24 -26 q18 -12 24 4 q-6 18 -22 8 q-10 -10 8 -12', '#ffcf3f']];
  const TOOL: Record<Explore2['tools']['kinds'][number]['id'], { draw: string; make: (soon: Soon) => void }> = {
    brush: { draw: PBRUSH, make: soon => {
      paper(st, top, framed(170, 140, '#fffdf7'), 256, 190);
      STROKES.forEach(([d, c], i) => soon(i * 600, () => { trace(st, paper(st, top, line(d, c, 14), 256, 190), 500); ctx.sfx.tick(); }));
    } },
    hammer: { draw: HAMMER, make: soon => {
      const stone = paper(st, top, P('M-40 60 V-44 H40 V60Z', '#9aa4ad'), 256, 200);
      [0, 500, 1000].forEach(d => soon(d, () => { shake(st, stone.b); ctx.sfx.tick(); }));
      soon(1500, () => {
        stone.remove();
        paper(st, top, STATUE, 256, 206, 3);
        st.burst(256, 190, ['#c9d3da', '#9aa4ad']);
        soon(600, () => { void st.go(paper(st, top, FIG.kid('happy'), 176, 286, 0.9), 340, 286, { s: 0.9, ms: 1800, ease: 'ease-in-out' }); });
      });
    } },
    stamp: { draw: P('M-8 -28 H8 V-4 H20 V16 H-20 V-4 H-8Z', '#c98b52'), make: soon => {
      paper(st, top, card(190, 140), 256, 190);
      [[206, 170], [300, 164], [252, 214], [210, 230], [304, 224]].forEach(([x, y], i) => soon(i * 450, () => { stamp(st, top, STAMPED, x, y, 0.7); ctx.sfx.tick(); }));
    } },
    pencil: { draw: PENCIL, make: soon => {
      paper(st, top, card(190, 150), 256, 190);
      trace(st, paper(st, top, line('M-60 40 Q-50 -10 -20 -20 Q10 -50 30 -18 Q62 -10 60 40 M-62 40 H62 M-14 40 V12 H10 V40', INK, 3), 256, 188), 2000);
      const p = paper(st, top, PENCIL, 200, 200, 1.2);
      [[220, 160], [286, 150], [310, 220], [250, 210]].forEach(([x, y], i) => soon(i * 450, () => { void st.go(p, x, y, { r: 35, s: 1.2, ms: 420 }); }));
    } },
  };
  const artist = () => paper(st, top, FIG.kid('happy'), 76, 296, 1.7);
  const els: Art[] = set.kinds.map((kind, i) => tile(st, 68 + i * 88, 420, 86, 108, [kind.name, TOOL[kind.id].draw], kind.name, 'tool', () => {
    const mine = ++run;
    only(els, i);
    top.replaceChildren();
    artist();
    TOOL[kind.id].make((ms, fn) => later(ms, () => { if (mine === run) fn(); }));
    word(st, top, 256, 100, kind.name, 22);
    pip.mood('happy');
    ctx.sfx.tick();
    seen.add(i);
    const all = seen.size === set.kinds.length;
    tell(kind.short, all ? `${kind.long} ${set.done.long}` : kind.long, all);
  }, '#fffdf7', 0.85));
  artist();
  say(set.intro.short, set.intro.long);
}

// ---------- grade 3 Explore 1: the time machine ----------
function timeMachine(page: Page, set: Explore3['time']) {
  const { st, ctx, say, pip } = page;
  const tell = finisher(page, 236, 180);
  const [sky, , wash] = [...st.svg.querySelectorAll(':scope > rect, :scope > path')];
  wash.setAttribute('opacity', '.2');
  const era = st.g(0, 0);
  st.svg.append(pip);
  const seen = new Set<number>();
  const ERA: Record<Explore3['time']['stops'][number]['id'], { sky: string; draw: () => void }> = {
    cave: { sky: '#d9b48a', draw: () => {
      art(st, era, P('M-190 130 V-40 Q-150 -150 0 -140 Q160 -150 190 -40 V130Z', '#c9a864'), 200, 210);
      paper(st, era, BUFFALO, 238, 170, 2.4);
      paper(st, era, HANDS, 110, 190, 1.6, 200);
      paper(st, era, FIG.kid('happy'), 86, 348, 1.4, 100);
      const fire = paper(st, era, P('M-16 8 H16 V16 H-16Z', '#8a5a34') + P('M0 -26 Q18 -2 8 8 H-8 Q-18 -2 0 -26Z', '#ff8a3c'), 320, 328, 1.3);
      forever(st, fire.b, [{ scale: '.85' }, { scale: '1.12' }], 500, { direction: 'alternate' });
    } },
    oil: { sky: '#f3dbe8', draw: () => {
      art(st, era, framed(200, 210, '#6b5648'), 236, 182);
      paper(st, era, FIG.mayor('happy'), 236, 262, 2);
      paper(st, era, CROWN, 236, 98, 2, 300);
      paper(st, era, FIG.washer('calm'), 74, 348, 1.4, 100);
      const candle = paper(st, era, P('M-5 0 H5 V34 H-5Z', '#fffdf7') + P('M0 -20 q9 11 0 18 q-9 -7 0 -18Z', '#ffcf3f'), 346, 292, 1.4);
      forever(st, candle.b, [{ scale: '.9' }, { scale: '1.08' }], 400, { direction: 'alternate' });
    } },
    screen: { sky: '#d9f0fb', draw: () => {
      art(st, era, P('M-120 -90 H120 V80 H-120Z', '#3a2a24') + P('M-108 -78 H108 V68 H-108Z', '#27345c'), 236, 174);
      forever(st, paper(st, era, ROCKET, 236, 200, 2).b, [{ translate: '0 20px' }, { translate: '0 -24px' }], 1400, { direction: 'alternate' });
      paper(st, era, PLANET, 300, 130, 0.9, 300);
      paper(st, era, FIG.girl('happy'), 86, 348, 1.5, 100);
      paper(st, era, TABLET, 150, 318, 1, 200);
    } },
  };
  function show(i: number) {
    const stop = set.stops[i];
    era.replaceChildren();
    sky.setAttribute('fill', ERA[stop.id].sky);
    word(st, era, 200, 60, stop.short, 26);
    ERA[stop.id].draw();
    seen.add(i);
    pip.mood('happy');
    const all = seen.size === set.stops.length;
    tell(stop.short, all ? `${stop.long} ${set.done.long}` : stop.long, all);
  }
  const slider = h('input', { class: 'w-full min-h-14 px-4 accent-emerald-700', role: 'slider', attrs: { type: 'range', min: '0', max: String(set.stops.length - 1), step: '1', value: '0', 'aria-label': 'Time machine' } });
  slider.addEventListener('input', () => { ctx.sfx.tick(); show(Number(slider.value)); });
  st.root.append(slider);
  show(0);
  say(set.stops[0].short, set.stops[0].long);
}

// ---------- grade 3 Explore 2: a star and an idea; the painting really changes ----------
function kindWords(page: Page, set: Explore3['words']) {
  const { st, ctx, say, later } = page;
  const tell = finisher(page, 240, 160);
  const top = st.g(0, 0);
  let star: number | null = null, idea: 'sky' | 'line' | null = null, run = 0;
  function paint() {
    const mine = ++run;
    top.replaceChildren();
    art(st, top, framed(240, 190, '#fffdf7'), 240, 160);
    if (idea === 'sky') {
      paper(st, top, P('M-106 -79 H106 V20 H-106Z', '#bfe3ff'), 240, 160);
      paper(st, top, SUN, 310, 114, 0.9, 300);
      paper(st, top, CLOUD, 190, 110, 0.8, 500);
    }
    paper(st, top, HOUSE, 226, 200, 2.2);
    paper(st, top, TREE, 304, 196, 1.5);
    if (idea === 'line') trace(st, paper(st, top, line('M-90 26 H90 M-38 26 V-8 L0 -46 L38 -8 V26 M38 26 h24', INK, 9), 226, 202), 1200);
    if (star !== null) {
      (star ? [[226, 160], [304, 160]] : [[226, 130], [304, 150]]).forEach(([x, y], i) => later(i * 250, () => { if (mine === run) stamp(st, top, STAR, x, y); }));
    }
    paper(st, top, FIG.boy(star !== null && idea !== null ? 'happy' : 'calm'), 62, 286, 1.7);
    if (star !== null && idea !== null) later(700, () => { if (mine === run) paper(st, top, HEART, 66, 150, 1.4); });
  }
  function chosen(long: string, short: string) {
    paint();
    if (star === null) return say(set.needStar.short, `${long} ${set.needStar.long}`);
    if (idea === null) return say(set.needIdea.short, `${long} ${set.needIdea.long}`);
    say(short, long);
    later(1300, () => tell(set.done.short, set.done.long, true));
  }
  const STARS = { colours: RAINBOW, shapes: at(-12, 4, 1, C(0, 0, 13, '#e8413a')) + P('M14 -16 L30 14 H-2Z', '#4fb3ea') };
  const stars: Art[] = set.stars.map((s, i) => tile(st, 108 + i * 184, 372, 168, 104, [s.name, at(-32, 0, 1, STAR) + at(20, 0, 0.8, STARS[s.id])], s.name, 'star', () => {
    star = i;
    only(stars, i);
    ctx.sfx.tick();
    chosen(s.long, s.short);
  }));
  const ideas: Art[] = set.ideas.map((w, i) => tile(st, 108 + i * 184, 484, 168, 104, [w.name, at(-32, 0, 0.8, BULB) + at(22, 0, 0.7, w.id === 'sky' ? SUN : CRAYON)], w.name, 'wish', () => {
    idea = w.id;
    only(ideas, i);
    ctx.sfx.tick();
    chosen(w.long, w.short);
  }, '#f6e3bd'));
  paint();
  say(set.intro.short, set.intro.long);
}

export function sceneExplore(el: HTMLElement, ctx: ToyContext, set: ExploreAll): View {
  const two = set[2], three = set[3];
  const topics: Topic[] = ctx.stage === 2
      ? [[two.glasses.tab, '#fff1d8', '#e3c79a', 590, p => glasses(p, two.glasses)], [two.tools.tab, '#f7e4f0', '#cfe3a4', 540, p => artTools(p, two.tools)]]
      : [[three.time.tab, '#d9b48a', '#e3c79a', 420, p => timeMachine(p, three.time)], [three.words.tab, '#c9ecf7', '#cfe3a4', 590, p => kindWords(p, three.words)]];
  return scenePages(el, ctx, topics);
}

// ---------- Challenge ----------
type Kind<K> = Extract<ArtQuestion, K>;
type Answer = ChallengeView<ArtAnswer>;

export const TITLE: Record<string, string> = { why: 'Why make art?', around: 'Art by hand', name: 'Shape painting', form: 'The gallery', compare: 'Two paintings', kind: 'Words for a friend', time: 'Old and new', story: 'Picture story' };
const CHANGE: Record<string, [title: string, sky: string]> = {
  nightsky: ['A night picture', '#27345c'], undersea: ['Under the sea', '#bfe3ff'], snowday: ['A snowy day', '#dbeefa'],
  jungle: ['In the jungle', '#dff3d8'], space: ['Out in space', '#27345c'],
};

const PLACE: [number, number][] = [[112, 146], [286, 136], [118, 304], [290, 294]];
const spotArt = (s: Spot) => (s.colour ? shape(s.draw, s.colour) : THING[s.draw]);

/** Grade 2: tap one thing inside the painting. */
function tapInside(el: HTMLElement, q: Kind<{ spots: Spot[] }>, ctx: ToyContext): Answer {
  const [head, sky] = q.kind === 'change' ? CHANGE[q.topic] : [TITLE[q.kind], q.kind === 'form' ? '#f7e4f0' : '#fffdf7'];
  return challenge<ArtAnswer>(el, a => a === q.target, ctx, '#fff1d8', '#e3c79a', 500, q.prompt, s => {
    const { st, pip, busy, say } = s;
    word(st, st.svg, 200, 34, head, 20);
    art(st, st.svg, framed(372, 340, sky), 200, 224);
    let got: number | null = null;
    const els: Art[] = q.spots.map((spot, i) => {
      const o = pic(st, ...PLACE[i], 116, 108, spot.name, 'spot', () => {
        if (busy()) return;
        got = i;
        ctx.sfx.tick();
        only(els, i);
      }, b => art(st, b, spotArt(spot), 0, 0, 1.6));
      popUp(st, o.b, i * 100);
      return o;
    });
    say('Tap one.', q.prompt);
    const clear = () => { if (got !== null) press(els[got], false); got = null; };
    return {
      has: () => got !== null,
      answer: () => q.spots[got!].id,
      async act(correct, tries) {
        const chosen = els[got!];
        if (correct) { stamp(st, chosen, YES, 44, -40); hop(st, chosen.b); st.win(200, 224, pip); return; }
        pip.mood('hmm');
        shake(st, chosen.b);
        if (tries >= 2) return;
        await st.wait(1600);
        clear();
        pip.mood('calm');
      },
      reset: clear,
    } satisfies Play<ArtAnswer>;
  });
}

/** Grade 3: drag (or tap, then tap) each picture into one of two boxes. */
function sortClues(el: HTMLElement, q: Kind<{ cards: unknown }>, ctx: ToyContext): Answer {
  const right = (a: ArtAnswer) => a !== null && typeof a === 'object' && !Array.isArray(a) && q.cards.every(c => a[c.id] === c.bin);
  const icons: Record<string, [string, string]> = {
    compare: [txt('1', 46, 0, 16), txt('2', 46, 0, 16)], kind: [HEART, NO], time: [BISON, TABLET], story: [FIG.girl('calm'), THING['☀️']],
  };
  return challenge<ArtAnswer>(el, right, ctx, '#f7e4f0', '#cfe3a4', 500, q.prompt, s => {
    const { st, say } = s;
    word(st, st.svg, 200, 34, TITLE[q.kind], 20);
    if (q.kind === 'compare') {
      COMPARE_ART[q.topic].forEach((m, i) => { paper(st, st.svg, m, 106 + i * 188, 252, 1, i * 150); word(st, st.svg, 106 + i * 188, 326, `Painting ${i + 1}`, 15); });
    } else if (q.kind === 'story') {
      art(st, st.svg, framed(290, 140), 200, 252);
      paper(st, st.svg, STORY_ART[q.topic], 200, 250);
    } else if (q.kind === 'kind') {
      paper(st, st.svg, FIG.kid('calm'), 120, 310, 1.6);
      paper(st, st.svg, PAINTED, 240, 262, 2, 150);
    } else {
      paper(st, st.svg, FIG.kid('calm'), 90, 310, 1.6);
      paper(st, st.svg, framed(110, 90) + txt('?', 40, 0, 14), 226, 256, 1.2, 150);
    }
    say('Sort the pictures.', q.prompt);
    return sorting(s,
      q.cards.map(c => {
        const [short, draw] = SORT_ART[c.text];
        return {
          id: c.id, name: c.text, say: c.text,
          draw: b => {
            art(st, b, card(88, 104, '#fffdf7', 14));
            art(st, b, draw, 0, -12, 0.8);
            word(st, b, 0, 42, short, 12);
          },
        };
      }),
      q.bins.map((b, i) => ({ id: b.id, label: q.kind === 'compare' ? `Painting ${i + 1}` : b.label, icon: icons[q.kind][i] })),
      i => [55 + i * 97, 116], 94, 108, 396, Object.fromEntries(q.cards.map(c => [c.id, c.bin]))) as Play<ArtAnswer>;
  });
}

export function sceneChallenge(el: HTMLElement, q: Exclude<ArtQuestion, { options: string[] }>, ctx: ToyContext): Answer {
  if ('spots' in q) return tapInside(el, q, ctx);
  return sortClues(el, q, ctx);
}
