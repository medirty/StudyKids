// Art Detective as pop-up book scenes (approved mockup phase2-artdetective-popup.html), grade 3; grades 1 and 2
// are in grade1.ts and grade2.ts. The picture is the button and the voice reads the words. Explore words live in the pack, drawings in art.ts.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { ArtAnswer, ArtQuestion, Explore3, ExploreAll } from '../../../packs/art/artDetective';
import { h } from '../../../ui/dom';
import type { Stage2D } from '../../math/measureIt/stage';
import {
  art, challenge, finisher, forever, popUp, only, scenePages, sorting, word, type Art, type Page, type Play,
} from '../../gp/whoseView/scenes';
import { stamp, tile } from '../../gp/sourceSleuth/scenes';
import { NO } from '../../gp/myPlanet/art';
import {
  at, BISON, BUFFALO, BULB, C, card, CLOUD, COMPARE_ART, CRAYON, CROWN, FIG, framed, HANDS, HEART, HOUSE,
  line, P, PAINTED, PLANET, RAINBOW, ROCKET, SORT_ART, STAR, STORY_ART, SUN, TABLET, THING, TREE, txt,
} from './art';

export const read = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').trim()).catch(() => {}); };
export const paper = (st: Stage2D, parent: Element, markup: string, x: number, y: number, k = 1, delay = 0) => {
  const a = art(st, parent, markup, x, y, k);
  popUp(st, a.b, delay);
  return a;
};
export const INK = '#3a2a24';
/** Draws every line of a piece as if a hand were drawing it. */
export function trace(st: Stage2D, a: Art, ms: number, delay = 0) {
  a.b.querySelectorAll('path').forEach(p => {
    if (!p.getTotalLength) return;
    const n = p.getTotalLength();
    p.style.strokeDasharray = String(n);
    st.play(p, [{ strokeDashoffset: n }, { strokeDashoffset: 0 }], { duration: ms, delay, fill: 'backwards' });
  });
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
  const three = set[3];
  return scenePages(el, ctx, [
    [three.time.tab, '#d9b48a', '#e3c79a', 420, p => timeMachine(p, three.time)],
    [three.words.tab, '#c9ecf7', '#cfe3a4', 590, p => kindWords(p, three.words)],
  ]);
}

// ---------- Challenge ----------
type Kind<K> = Extract<ArtQuestion, K>;
type Answer = ChallengeView<ArtAnswer>;

export const TITLE: Record<string, string> = { why: 'Why make art?', around: 'Art by hand', name: 'Shape painting', form: 'The gallery', compare: 'Two paintings', kind: 'Words for a friend', time: 'Old and new', story: 'Picture story' };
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

export function sceneChallenge(el: HTMLElement, q: Kind<{ cards: unknown }>, ctx: ToyContext): Answer {
  return sortClues(el, q, ctx);
}
