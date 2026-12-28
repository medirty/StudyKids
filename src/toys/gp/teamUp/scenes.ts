// Team Up as pop-up book scenes (approved mockup phase2-teamup-popup.html). The picture is the button
// and the voice reads the words. Explore words live in the pack, drawings in art.ts.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore1, Explore2, Explore3, ExploreAll, TeamAnswer, TeamQuestion } from '../../../packs/gp/teamUp';
import { L } from '../../math/measureIt/art';
import type { Stage2D } from '../../math/measureIt/stage';
import {
  art, bubble, challenge, finisher, forever, hop, popUp, press, only, scenePages, shake, sorting, word,
  type Art, type Page, type Play, type Topic,
} from '../whoseView/scenes';
import { card } from '../questionQuest/art';
import { stamp, tile } from '../sourceSleuth/scenes';
import {
  APPLE, at, BIN_ART, BIRD, block, BUS, C, DROP, DUCK, EAR, FACE, FIG, FLOWER, FROG, HEART, JUMP, line, P, PICK_ART, PIN_ART,
  SCENES, SCRIBBLE, SORT_ART, SPARK, SPEECH, SPROUT, STAR, SUN, TREE, txt, CRAYON, YES,
} from './art';

const read = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const paper = (st: Stage2D, parent: Element, markup: string, x: number, y: number, k = 1, delay = 0) => {
  const a = art(st, parent, markup, x, y, k);
  popUp(st, a.b, delay);
  return a;
};
/** A picture button that is not a choice: it does something and never stays chosen. */
const action = (o: Art) => { o.removeAttribute('aria-pressed'); return o; };
const board = (w: number, ht: number) => card(w, ht, '#fffdf7', 20) + C(-w / 2 + 14, -ht / 2 + 12, 5, '#e8413a') + C(w / 2 - 14, -ht / 2 + 12, 5, '#4fb3ea');

// ---------- grade 1 Explore 1: give the star to a friend; that friend adds a part to the poster ----------
function passStar(page: Page, set: Explore1['turns']) {
  const { st, ctx, say, pip, later } = page;
  const tell = finisher(page, 200, 150);
  art(st, st.svg, board(300, 190), 200, 162);
  const poster = st.g(0, 0);
  const star = art(st, st.svg, STAR, 200, 276);
  const times = set.friends.map(() => 0);
  const PARTS = [SUN, TREE, FLOWER];
  const SPOTS = [[[110, 100], [152, 86], [194, 100]], [[260, 188], [302, 192], [218, 194]], [[120, 190], [160, 196], [190, 170]]];
  const kids: Art[] = set.friends.map((friend, i) => action(tile(st, 80 + i * 120, 354, 100, 128, [friend.name, at(0, 34, 1.05, FIG[friend.id]('happy'))], friend.name, 'friend', () => {
    const turn = times[i]++;
    void st.go(star, 80 + i * 120, 276, { ms: 550, s: 1.2 });
    hop(st, kids[i].b);
    ctx.sfx.tick();
    later(600, () => paper(st, poster, PARTS[i], SPOTS[i][turn % 3][0], SPOTS[i][turn % 3][1], 1.1));
    const n = times.filter(Boolean).length;
    pip.mood(n === 3 ? 'happy' : 'calm');
    say(friend.short, n < 3 && turn ? `${friend.long} ${set.waiting}` : friend.long);
    if (n === 3 && turn === 0) later(2600, () => tell(set.done.short, set.done.long, true));
  })));
  say(set.intro.short, set.intro.long);
}

// ---------- grade 1 Explore 2: three ways to share the same frog ----------
function shareIt(page: Page, set: Explore1['share']) {
  const { st, ctx, say, pip, later } = page;
  const top = st.g(0, 0);
  const DRAW = { draw: CRAYON, talk: SPEECH(SCRIBBLE('#62a653')), poster: card(48, 56) + at(0, 14, 0.6, FROG) };
  const SHOWN: Record<Explore1['share']['ways'][number]['id'], () => void> = {
    draw() {
      art(st, top, board(180, 150), 252, 176);
      paper(st, top, FROG, 252, 224, 2.4, 200);
    },
    talk() {
      const b = bubble(st, 250, 150, 180, 120, c => { paper(st, c, JUMP, 0, 0, 1.6); }, 0, top);
      forever(st, b.firstElementChild!, [{ rotate: '-2deg' }, { rotate: '2deg' }], 900, { direction: 'alternate' });
    },
    poster() {
      art(st, top, card(210, 190, '#f6e3bd'), 244, 170);
      paper(st, top, FROG, 244, 150, 1.4, 150);
      word(st, top, 244, 196, 'Frogs can jump', 17);
      paper(st, top, P('M-20 -6 H20 V6 H-20Z', '#8fd0ee') + C(-10, 0, 4, '#d8efff') + C(0, 0, 4, '#d8efff') + C(10, 0, 4, '#d8efff'), 244, 232, 1.4, 400);
    },
  };
  let run = 0;
  const els: Art[] = set.ways.map((way, i) => tile(st, 112 + i * 104, 420, 96, 108, [way.name, DRAW[way.id]], way.name, 'way', () => {
    const mine = ++run;
    only(els, i);
    top.replaceChildren();
    paper(st, top, FIG.kid('happy'), 76, 300, 1.8);
    SHOWN[way.id]();
    (['girl', 'boy', 'baby'] as const).forEach((who, k) => {
      const friend = paper(st, top, FIG[who]('happy'), 180 + k * 70, 318, 1.05, k * 100);
      later(700 + k * 150, () => { if (mine === run) hop(st, friend.b); });
    });
    ctx.sfx.tick();
    pip.mood('happy');
    say(way.short, way.long);
  }, '#fffdf7', 0.85));
  paper(st, top, FIG.kid('happy'), 76, 300, 1.8);
  paper(st, top, FROG, 240, 286, 1.8);
  say(set.intro.short, set.intro.long);
}

// ---------- grade 2 Explore 1: pick who listens, then pick a voice and watch the face ----------
function whoListens(page: Page, set: Explore2['listen']) {
  const { st, ctx, say, pip, later } = page;
  const top = st.g(0, 0);
  let who: number | null = null, voice: number | null = null, run = 0;
  const VOICE = { playful: SPEECH(txt('Beep!', 18, 0, 2)), polite: SPEECH(at(0, -6, 0.9, HEART)) };
  function paint() {
    const mine = ++run;
    top.replaceChildren();
    const reaction = who !== null && voice !== null ? set.reactions[who][voice] : null;
    paper(st, top, FIG.kid('happy'), 84, 262, 1.8);
    if (who !== null) {
      const id = set.who[who].id;
      paper(st, top, FIG[id](reaction?.mood === 'hmm' ? 'calm' : 'happy'), 316, 262, id === 'teacher' ? 2.1 : 1.4);
    }
    if (voice !== null) {
      const playful = voice === 0;
      bubble(st, 130, 82, 150, 80, c => { paper(st, c, BUS, 0, 0, playful ? 1.25 : 0.9); }, 0, top);
    }
    if (reaction) {
      bubble(st, 300, 82, 130, 66, c => { word(st, c, 0, 8, reaction.short, 22); }, 600, top);
      if (reaction.mood === 'happy') later(900, () => { if (mine === run) paper(st, top, HEART, 240, 176, 1.1); });
    }
  }
  function tell() {
    paint();
    if (who === null) return say(set.needWho.short, set.needWho.long);
    if (voice === null) return say(set.needVoice.short, set.needVoice.long);
    const reaction = set.reactions[who][voice];
    pip.mood(reaction.mood === 'happy' ? 'happy' : 'calm');
    say(reaction.short, `${set.voices[voice].words} ${reaction.long}`);
  }
  const listeners: Art[] = set.who.map((l, i) => tile(st, 130 + i * 140, 354, 124, 116, [l.name, at(0, 28, 0.7, FIG[l.id]('happy'))], l.name, 'listener', () => {
    who = i;
    ctx.sfx.tick();
    only(listeners, i);
    tell();
  }));
  const voices: Art[] = set.voices.map((v, i) => tile(st, 130 + i * 140, 480, 124, 100, [v.name, VOICE[v.id]], v.name, 'voice', () => {
    voice = i;
    ctx.sfx.tick();
    only(voices, i);
    tell();
  }, '#f6e3bd'));
  paint();
  say(set.intro.short, set.intro.long);
}

// ---------- grade 2 Explore 2: everyone talks, or one talks and the others listen ----------
function bridge(page: Page, set: Explore2['bridge']) {
  const { st, ctx, say, pip, later } = page;
  const tell = finisher(page, 200, 200);
  const top = st.g(0, 0);
  const COLOURS = ['#e8413a', '#ffcf3f', '#62c24c', '#4fb3ea'];
  const DRAW = { all: at(-10, -6, 1, SCRIBBLE()) + at(12, 10, 0.7, SCRIBBLE()), turns: at(-20, 0, 0.8, EAR) + at(14, -4, 0.6, SPEECH('')) };
  let run = 0;
  function paint(way: 'all' | 'turns' | null) {
    const mine = ++run;
    top.replaceChildren();
    art(st, top, P('M-200 0 H-96 V60 H-200Z M96 0 H200 V60 H96Z', '#9a6038') + P('M-96 34 q24 -12 48 0 t48 0 t48 0 t48 0 V60 H-96Z', '#4fb3ea'), 200, 300);
    (['girl', 'boy', 'baby'] as const).forEach((who, i) => paper(st, top, FIG[who](way === 'all' ? 'sad' : 'happy'), [30, 362, 80][i], 298, i === 2 ? 0.9 : 1.1, i * 80));
    if (way === 'all') {
      [[86, 90], [200, 62], [314, 90]].forEach(([x, y], i) => bubble(st, x, y, 130, 76, c => { paper(st, c, SCRIBBLE(), 0, 0, 1.1); }, i * 120, top));
      COLOURS.slice(0, 3).forEach((colour, i) => later(500 + i * 200, () => {
        if (mine !== run) return;
        const piece = paper(st, top, block(colour), 130 + i * 70, 286);
        later(500, () => { if (mine === run) void st.go(piece, 140 + i * 60, 340, { r: [-50, 30, 70][i], ms: 500, ease: 'ease-in' }); });
      }));
    }
    if (way === 'turns') {
      let talk: Element | undefined;
      COLOURS.forEach((colour, i) => later(i * 900, () => {
        if (mine !== run) return;
        paper(st, top, block(colour), 130 + i * 47, 292);
        ctx.sfx.tick();
        talk?.remove();
        const k = i % 3;
        talk = bubble(st, [86, 314, 120][k], k === 2 ? 130 : 200, 100, 70, c => { paper(st, c, block(colour), 0, 0, 0.8); }, 0, top);
      }));
      later(3900, () => {
        if (mine !== run) return;
        paper(st, top, DUCK, 200, 252, 1.1);
        tell(set.done.short, set.done.long, true);
      });
    }
  }
  const els: Art[] = set.ways.map((way, i) => tile(st, 130 + i * 140, 426, 128, 108, [way.name, DRAW[way.id]], way.name, 'way', () => {
    only(els, i);
    ctx.sfx.tick();
    paint(way.id);
    pip.mood(way.id === 'turns' ? 'happy' : 'hmm');
    say(way.short, way.long);
  }));
  paint(null);
  say(set.intro.short, set.intro.long);
}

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
  const one = set[1], two = set[2], three = set[3];
  const topics: Topic[] = ctx.stage === 1
    ? [[one.turns.tab, '#d9f0fb', '#cfe3a4', 540, p => passStar(p, one.turns)], [one.share.tab, '#fff1d8', '#cfe3a4', 540, p => shareIt(p, one.share)]]
    : ctx.stage === 2
      ? [[two.listen.tab, '#f7e4f0', '#e3c79a', 590, p => whoListens(p, two.listen)], [two.bridge.tab, '#c9ecf7', '#cfe3a4', 540, p => bridge(p, two.bridge)]]
      : [[three.plan.tab, '#fff1d8', '#e3c79a', 540, p => planBoard(p, three.plan)], [three.garden.tab, '#c9ecf7', '#cfe3a4', 590, p => askGarden(p, three.garden)]];
  return scenePages(el, ctx, topics);
}

// ---------- Challenge ----------
type Kind<K> = TeamQuestion & { kind: K };
type Answer = ChallengeView<TeamAnswer>;

/** Grade 1: one picture out of three. */
function onePick(el: HTMLElement, q: Kind<'turns' | 'jobs' | 'words' | 'way'>, ctx: ToyContext): Answer {
  const story = `${q.lines[0]} ${q.prompt}`;
  return challenge<TeamAnswer>(el, a => a === q.target, ctx, '#f7efd6', '#cfe3a4', 500, story, s => {
    const { st, pip, busy, say } = s;
    const [title, markup] = SCENES[q.lines[0]];
    art(st, st.svg, card(330, 224, '#fffdf7', 26), 200, 128);
    popUp(st, art(st, st.svg, FIG.kid('calm'), 110, 188, 1.6).b);
    popUp(st, art(st, st.svg, markup, 252, 116, 1.9).b, 200);
    word(st, st.svg, 200, 230, title, 18);
    let got: number | null = null;
    const els: Art[] = q.options.map((text, i) => tile(st, 72 + i * 128, 346, 124, 150, PICK_ART[text], text, 'choice', () => {
      if (busy()) return;
      got = i;
      s.ctx.sfx.tick();
      only(els, i);
      say(PICK_ART[text][0], text);
      read(s.ctx, text); // the voice reads what a young child cannot yet
    }));
    say('What is best?', story);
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
    } satisfies Play<TeamAnswer>;
  });
}

/** Grade 2: drag (or tap, then tap) each picture into one of two boxes. */
function twoBoxes(el: HTMLElement, q: Kind<'whyListen' | 'kindFix' | 'order' | 'match'>, ctx: ToyContext): Answer {
  const right = (a: TeamAnswer) => a !== null && typeof a === 'object' && !Array.isArray(a) && q.items.every(i => a[i.id] === q.correct[i.id]);
  const story = `${q.lines[0]} ${q.prompt}`;
  return challenge<TeamAnswer>(el, right, ctx, '#f7e4f0', '#cfe3a4', 520, story, s => {
    const { st, say } = s;
    const [title, markup] = SCENES[q.lines[0]];
    art(st, st.svg, card(260, 66, '#fffdf7', 22), 200, 42);
    popUp(st, art(st, st.svg, markup, 100, 44, 0.8).b);
    word(st, st.svg, 224, 48, title, 17);
    say('Sort the pictures.', story);
    return sorting(s,
      q.items.map(item => {
        const [short, draw] = SORT_ART[item.label];
        return {
          id: item.id, name: item.label, say: item.label,
          draw: b => {
            art(st, b, card(88, 104, '#fffdf7', 14));
            art(st, b, draw, 0, -12, 0.8);
            word(st, b, 0, 42, short, 12);
          },
        };
      }),
      q.bins.map(b => ({ id: b.id, label: b.label, icon: BIN_ART[b.id] })),
      i => [55 + i * 97, 144], 94, 108, 366, q.correct) as Play<TeamAnswer>;
  });
}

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
  if ('items' in q) return twoBoxes(el, q as Kind<'whyListen' | 'kindFix' | 'order' | 'match'>, ctx);
  if ('targets' in q) return pinTwo(el, q as Kind<'plan' | 'polite' | 'facts' | 'summary'>, ctx);
  return onePick(el, q as Kind<'turns' | 'jobs' | 'words' | 'way'>, ctx);
}
