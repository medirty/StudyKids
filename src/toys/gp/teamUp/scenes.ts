// Team Up, grade 3, as pop-up book scenes (approved mockup phase2-teamup-popup.html). The picture is
// the button and the voice reads the words. Grades 1 and 2 are in grade1.ts and grade2.ts. Explore words live in the pack, drawings in art.ts.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore3, ExploreAll, TeamAnswer, TeamQuestion } from '../../../packs/gp/teamUp';
import { L } from '../../math/measureIt/art';
import type { Stage2D } from '../../math/measureIt/stage';
import {
  art, bubble, challenge, finisher, forever, popUp, press, scenePages, shake, word,
  hop,
  type Art, type Page, type Play, type Topic,
} from '../whoseView/scenes';
import { card } from '../questionQuest/art';
import { tile } from '../sourceSleuth/scenes';
import {
  APPLE, at, BIRD, C, DROP, FACE, FIG, HEART, line, P, PIN_ART, SCENES, SPARK, SPROUT, TREE, txt, YES,
} from './art';

export const read = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
export const paper = (st: Stage2D, parent: Element, markup: string, x: number, y: number, k = 1, delay = 0) => {
  const a = art(st, parent, markup, x, y, k);
  popUp(st, a.b, delay);
  return a;
};
export const board = (w: number, ht: number) => card(w, ht, '#fffdf7', 20) + C(-w / 2 + 14, -ht / 2 + 12, 5, '#e8413a') + C(w / 2 - 14, -ht / 2 + 12, 5, '#4fb3ea');

// ---------- grade 3 Explore 1: each idea said politely joins the poster ----------
function planBoard(page: Page, set: Explore3['plan']) {
  const { st, ctx, say, pip, later } = page;
  const tell = finisher(page, 200, 150);
  art(st, st.svg, board(250, 230), 200, 182);
  const layers = set.ideas.map(() => st.g(0, 0));
  const got = new Set<number>();
  const IDEA = {
    girl: { draw: DROP, add: (c: Element) => { paper(st, c, DROP, 200, 160, 4.2); } },
    boy: { draw: txt('1 2 3', 24, 0, 8), add: (c: Element) => { [0, 1, 2].forEach(i => paper(st, c, at(-34, 0, 0.6, YES) + line('M-18 0 H36', '#4fb3ea', 5), 200, 234 + i * 20, 1, i * 150)); } },
    baby: { draw: P('M-26 -10 H26 V10 H-26Z', '#2f6fd0'), add: (c: Element) => { paper(st, c, P('M-90 -17 H90 V17 H-90Z', '#2f6fd0') + txt(set.poster, 20, 0, 7, '#fffdf7'), 200, 92); } },
  };
  const els: Art[] = set.ideas.map((idea, i) => tile(st, 116 + i * 104, 424, 96, 130, [idea.name, at(0, 26, 0.62, FIG[idea.id]('happy')) + at(26, -24, 0.55, IDEA[idea.id].draw)], idea.name, 'idea', () => {
    ctx.sfx.tick();
    if (got.has(i)) {
      got.delete(i);
      layers[i].replaceChildren();
      press(els[i], false);
      return say(set.off.short, set.off.long);
    }
    got.add(i);
    press(els[i], true);
    IDEA[idea.id].add(layers[i]);
    pip.mood('happy');
    say(idea.short, idea.long);
    if (got.size === set.ideas.length) later(3600, () => { if (got.size === set.ideas.length) tell(set.done.short, set.done.long, true); });
  }, '#fffdf7', 0.9));
  say(set.intro.short, set.intro.long);
}

// ---------- grade 3 Explore 2: what you say changes what the head teacher sees ----------
function askGarden(page: Page, set: Explore3['garden']) {
  const { st, ctx, say, pip } = page;
  const top = st.g(0, 0);
  const got = new Set<number>();
  type Grown = [markup: string, x: number, y: number, k: number];
  const WORD: Record<Explore3['garden']['words'][number]['id'], { draw: string; fact: boolean; grows: Grown[] }> = {
    air: { draw: at(0, 2, 0.8, TREE), fact: true, grows: [[TREE, 230, 200, 1.6], [BIRD, 292, 110, 1.1]] },
    food: { draw: at(0, 2, 1, APPLE), fact: true, grows: [[SPROUT, 190, 236, 1.6], [APPLE, 252, 238, 1.3], [APPLE, 286, 244, 1]] },
    want: { draw: at(0, 0, 1.4, HEART), fact: false, grows: [[HEART, 330, 170, 1.6]] },
    cool: { draw: at(0, 0, 0.85, FACE('happy')), fact: false, grows: [[SPARK, 316, 226, 1.3]] },
  };
  function paint() {
    top.replaceChildren();
    art(st, top, card(376, 236, '#eaf6dc', 24), 200, 166);
    paper(st, top, FIG.teacher(got.size ? 'happy' : 'calm'), 72, 264, 1.9);
    art(st, top, `<ellipse rx="90" ry="20" fill="#9a6038" ${L}/>`, 240, 252);
    got.forEach(i => {
      const { id } = set.words[i];
      WORD[id].grows.forEach(([m, x, y, k], n) => {
        const a = paper(st, top, m, x, y, k, n * 120);
        if (id === 'want') forever(st, a.b, [{ scale: '.8' }, { scale: '1.15' }], 600, { direction: 'alternate' });
      });
    });
    const facts = [...got].filter(i => WORD[set.words[i].id].fact).length;
    if (got.size) bubble(st, 150, 82, 190, 52, c => { word(st, c, 0, 7, set.asks[facts], 18); }, 300, top);
  }
  const els: Art[] = set.words.map((w, i) => tile(st, 108 + (i % 2) * 184, 372 + (i >> 1) * 112, 168, 104, [w.name, WORD[w.id].draw], w.name, 'words', () => {
    const was = got.has(i);
    if (was) got.delete(i); else got.add(i);
    press(els[i], !was);
    ctx.sfx.tick();
    paint();
    pip.mood('calm');
    say(was ? 'Taken back.' : w.name, was ? set.back : w.long);
  }));
  paint();
  say(set.intro.short, set.intro.long);
}

export function sceneExplore(el: HTMLElement, ctx: ToyContext, set: ExploreAll): View {
  const three = set[3];
  const topics: Topic[] = [[three.plan.tab, '#fff1d8', '#e3c79a', 540, p => planBoard(p, three.plan)], [three.garden.tab, '#c9ecf7', '#cfe3a4', 590, p => askGarden(p, three.garden)]];
  return scenePages(el, ctx, topics);
}

// ---------- Challenge ----------
type Kind<K> = TeamQuestion & { kind: K };
type Answer = ChallengeView<TeamAnswer>;

/** Grade 3: pin 2 of 4 pictures on the team board. */
function pinTwo(el: HTMLElement, q: Kind<'plan' | 'polite' | 'facts' | 'summary'>, ctx: ToyContext): Answer {
  const right = (a: TeamAnswer) => Array.isArray(a) && a.length === q.targets.length && q.targets.every(t => a.includes(t));
  const story = `${q.lines[0]} ${q.prompt}`;
  return challenge<TeamAnswer>(el, right, ctx, '#f7efd6', '#e3c79a', 590, story, s => {
    const { st, pip, busy, say } = s;
    const [title, markup] = SCENES[q.lines[0]];
    word(st, st.svg, 224, 30, title, 20);
    art(st, st.svg, P('M-160 -98 H160 V98 H-160Z', '#c98b52') + P('M-148 -86 H148 V86 H-148Z', '#f2d9a8'), 200, 160);
    [132, 268].forEach(x => art(st, st.svg, `<rect x="-62" y="-58" width="124" height="116" rx="14" fill="none" stroke="#8a5a34" stroke-width="3" stroke-dasharray="8 8"/>`, x, 166));
    popUp(st, art(st, st.svg, markup, 356, 56, 1.1).b, 200);
    const pins = st.g(0, 0);
    pins.classList.add('mi-ghost');
    const got: number[] = [];
    const home = (i: number): [number, number] => [108 + (i % 2) * 184, 372 + (i >> 1) * 116];
    const els: Art[] = q.options.map((text, i) => tile(st, ...home(i), 168, 108, PIN_ART[text], text, 'choice', () => {
      if (busy()) return;
      const n = got.indexOf(i);
      if (n >= 0) got.splice(n, 1);
      else { got.push(i); if (got.length > 2) got.shift(); }
      s.ctx.sfx.tick();
      lay();
      say(PIN_ART[text][0], text);
      read(s.ctx, text);
    }));
    function lay() {
      els.forEach((e, i) => {
        const k = got.indexOf(i);
        press(e, k >= 0);
        if (k < 0) return void st.go(e, ...home(i), { ms: 350 });
        st.svg.append(e);
        void st.go(e, 132 + k * 136, 166, { s: 0.74, ms: 450 });
      });
      st.svg.append(pins);
      pins.replaceChildren();
      got.forEach((_, k) => paper(st, pins, C(0, 0, 8, '#e8413a'), 132 + k * 136, 122, 1, 300));
    }
    say('Pin 2 pictures.', story);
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
    } satisfies Play<TeamAnswer>;
  });
}

export function sceneChallenge(el: HTMLElement, q: TeamQuestion, ctx: ToyContext): Answer {
  return pinTwo(el, q as Kind<'plan' | 'polite' | 'facts' | 'summary'>, ctx);
}
