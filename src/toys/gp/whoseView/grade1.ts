// Grade 1 in mode main: the same pop-up scenes, taking the shape of the screen. Every drawing is made
// again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore1, ExploreAll, ViewAnswer, ViewQuestion } from '../../../packs/gp/whoseView';
import { button, h } from '../../../ui/dom';
import { L } from '../../math/measureIt/art';
import { fitted } from '../../math/measureIt/grade1';
import { createStage, type Stage2D } from '../../math/measureIt/stage';
import { guide } from '../../math/patterns/grade1';
import {
  BELL, C, CLOUD, CRY, DOOR, DROP, FAIR, FAIR_THING, FIG, HEART, JAG, KITE, line, P, PUDDLE, SAID, SPROUT, SWING, WHO,
} from './art';
import { art, bubble, forever, hop, only, pic, popUp, press, shake, word, words, type Art, type Say } from './scenes';

type Page = Parameters<Parameters<typeof fitted>[1]>[0];

/** The sky and the floor reach the edges of the screen; one layer of lw x lh sits in the middle of it. */
function room(st: Stage2D, p: Page, sky: string, floorFill: string, lw: number, lh: number, floorAt: number) {
  const { W, H, tall } = p;
  const side = tall ? 6 : 80; // wide: Hoho stands at the left; upright: under the picture
  const y0 = tall ? 34 : 8, y1 = tall ? H - 62 : H - 6;
  const k = Math.min((W - 2 * side) / lw, (y1 - y0) / lh);
  const tx = (W - lw * k) / 2, ty = y0 + (y1 - y0 - lh * k) / 2;
  const f = ty + floorAt * k;
  st.el('rect', { ...p.all, fill: sky });
  st.el('path', { d: `M-900 ${f} H0 Q${W / 4} ${f - 12} ${W / 2} ${f} T${W} ${f - 4} H${W + 900} V${H + 900} H-900Z`, fill: floorFill });
  st.el('rect', { ...p.all, fill: '#fffaf0', opacity: 0.45 });
  const layer = st.el('g', { transform: `translate(${tx} ${ty}) scale(${k})` });
  return { layer, at: (x: number, y: number): [number, number] => [tx + x * k, ty + y * k] };
}

// ---------- Explore: one event, three views ----------
function rain(st: Stage2D, parent: Element, x: number, y: number, w: number, fall: number, n = 7) {
  for (let i = 0; i < n; i++) {
    const d = art(st, parent, DROP, x - w / 2 + i * w / (n - 1), y, 0.55);
    d.classList.add('mi-ghost');
    forever(st, d.b, [{ translate: '0 0', opacity: 1 }, { translate: `0 ${fall * 1.8}px`, opacity: 0 }], 900, { delay: i * 137 % 900, easing: 'ease-in' });
  }
}
const fallingKite = (st: Stage2D, c: Element) => {
  const k = art(st, c, KITE, 0, -4, 0.9);
  st.play(k.b, [{ translate: '0 -26px', rotate: '0deg' }, { translate: '6px 22px', rotate: '70deg' }], { duration: 1400, fill: 'forwards', easing: 'ease-in' });
  art(st, c, CLOUD, -28, -30, 0.4);
};
const growing = (st: Stage2D, c: Element) => {
  st.play(art(st, c, SPROUT, 0, 10, 1.4).b, [{ scale: '.2' }, { scale: '1' }], { duration: 1300, fill: 'backwards' });
  forever(st, art(st, c, DROP, 0, -28, 0.7).b, [{ translate: '0 -6px', opacity: 1 }, { translate: '0 30px', opacity: 0 }], 900);
};
const splash = (st: Stage2D, c: Element) => {
  art(st, c, PUDDLE, 0, 24);
  forever(st, art(st, c, FIG.frog('happy'), 0, 22, 0.7).b, [{ translate: '0 0' }, { translate: '0 -52px' }, { translate: '0 0' }], 1000);
  [-30, 30].forEach((x, i) => forever(st, art(st, c, DROP, x, 12, 0.6).b, [{ translate: '0 0', opacity: 1 }, { translate: `${x / 2}px -28px`, opacity: 0 }], 1000, { delay: i * 200 }));
};
const tooLoud = (st: Stage2D, c: Element) => forever(st, art(st, c, JAG, -4, 0, 1.1).b, [{ scale: '.8' }, { scale: '1.15' }], 260, { direction: 'alternate' });
const classTime = (st: Stage2D, c: Element) => {
  art(st, c, DOOR, 22, 4, 1.1);
  forever(st, art(st, c, FIG.boy('happy'), -30, 28, 0.55).b, [{ translate: '0 0' }, { translate: '80px 0' }], 1600);
};
const woken = (st: Stage2D, c: Element) => forever(st, art(st, c, CRY, 0, 2, 1.3).b, [{ rotate: '-9deg' }, { rotate: '9deg' }], 300, { direction: 'alternate' });
type Seen = [mood: string, story: (st: Stage2D, c: Element) => void];
const SEEN: Record<string, Seen> = {
  farmer: ['happy', growing], kid: ['sad', fallingKite], frog: ['happy', splash],
  dog: ['sad', tooLoud], teacher: ['happy', classTime], baby: ['sad', woken],
};
const OPENING: Record<string, (st: Stage2D, layer: Element, x: number, y: number) => void> = {
  rain(st, layer, x, y) {
    forever(st, art(st, layer, CLOUD, x, y, 1.7).b, [{ translate: '-8px 0' }, { translate: '8px 0' }], 2200, { direction: 'alternate' });
    rain(st, layer, x, y + 28, 110, 50);
  },
  bell(st, layer, x, y) {
    forever(st, art(st, layer, BELL, x, y + 12, 1.4).b, [{ rotate: '-22deg' }, { rotate: '22deg' }], 420, { direction: 'alternate' });
    [-1, 1].forEach(d => {
      const w = art(st, layer, line('M0 -18 Q14 0 0 18 M12 -28 Q34 0 12 28', '#e8a013', 4), x + d * 56, y + 12);
      if (d < 0) st.place(w, x - 56, y + 12, 180);
      forever(st, w.b, [{ opacity: 0 }, { opacity: 1 }], 420, { direction: 'alternate' });
    });
  },
};

interface Play { st: Stage2D; p: Page; ctx: ToyContext; say: Say; later: (ms: number, fn: () => void) => void }
/** A topic keeps what the child did and draws it again whenever the screen changes shape. */
type Topic = [name: string, build: (say: Say) => (play: Play) => void];

/** Cheers once everything was tried, otherwise just tells the line. */
function cheering(play: () => Play, mark: { done: boolean }) {
  return (short: string, long: string, complete: boolean, spot: [number, number], pip: ReturnType<typeof guide>) => {
    const { st, ctx, say } = play();
    if (complete && !mark.done) { mark.done = true; st.win(...spot, pip); ctx.sfx.success(); ctx.celebrate(); }
    say(short, long);
  };
}

const views = (set: Explore1['views'][number], sky: string): Topic => [set.tab, say => {
  const seen = new Set<number>(), mark = { done: false };
  say(set.short, set.long);
  return play => {
    const { st, p, ctx } = play, tall = p.tall;
    const { layer, at } = tall ? room(st, p, sky, '#cfe3a4', 360, 345, 292) : room(st, p, sky, '#cfe3a4', 520, 245, 182);
    const tell = cheering(() => play, mark);
    OPENING[set.id](st, layer, tall ? 180 : 85, tall ? 44 : 72);
    const pip = guide(st, p);
    set.who.forEach((who, i) => {
      const x = tall ? 58 + i * 122 : 240 + i * 112, y = tall ? 290 : 180, key = who.id as keyof typeof FIG, [mood, story] = SEEN[who.id];
      let fig: Art;
      const show = () => {
        fig.b.innerHTML = FIG[key](mood);
        popUp(st, fig.b);
        if (mood === 'sad') shake(st, fig.b); else hop(st, fig.b);
        bubble(st, x, tall ? 160 : 55, 112, 96, c => story(st, c), 0, layer);
      };
      pic(st, x, y, 100, 110, who.name, 'line', () => {
        ctx.sfx.tick();
        if (seen.has(i)) { hop(st, fig.b); return play.say(who.short, who.long); }
        seen.add(i);
        show();
        const all = seen.size === set.who.length;
        tell(all ? set.same : who.short, all ? `${who.long} ${set.same}` : who.long, all, at(tall ? 180 : 260, 110), pip);
      }, b => { fig = art(st, b, FIG[key]('calm'), 0, 30, 0.95); word(st, b, 0, 48, who.name, 13); }, layer);
      if (seen.has(i)) show();
    });
  };
}];

const WEDGE = (share: number, fill: string) => (share >= 1 ? C(0, 0, 30, fill)
  : P(`M0 0 L30 0 A30 30 0 ${share > 0.5 ? 1 : 0} 1 ${30 * Math.cos(share * 6.283)} ${30 * Math.sin(share * 6.283)}Z`, fill));
const CUTS: [number[], string[]][] = [[[1 / 3, 1 / 3, 1 / 3], ['happy', 'happy', 'happy']], [[0.8, 0.1, 0.1], ['happy', 'sad', 'sad']], [[1, 0, 0], ['happy', 'sad', 'sad']]];
const EATERS = ['girl', 'boy', 'washer'] as const;

const cake = (set: Explore1['cake']): Topic => [set.tab, say => {
  const seen = new Set<number>(), mark = { done: false };
  let chosen: number | null = null, served = false, turn = 0;
  let serve: (moving: boolean) => void = () => {};
  say(set.short, set.long);
  return play => {
    const { st, p, ctx, later } = play;
    const x = (j: number) => 62 + j * 108, choiceY = p.tall ? 270 : 240;
    const { layer, at } = room(st, p, '#f7e4f0', '#e3c79a', 340, choiceY + 50, choiceY - 2);
    const tell = cheering(() => play, mark);
    const kids = EATERS.map((k, j) => {
      const o = art(st, layer, FIG[k]('calm'), x(j), 80, 0.95);
      art(st, layer, `<ellipse rx="34" ry="9" fill="#fffdf7" ${L}/>`, x(j), 94);
      return o;
    });
    const slices = st.g(0, 0, layer);
    const pip = guide(st, p);
    const deal = (moving: boolean) => {
      slices.replaceChildren();
      kids.forEach((k, j) => { k.b.innerHTML = FIG[EATERS[j]]('calm'); });
      CUTS[chosen!][0].forEach((share, j) => {
        if (!share) return;
        const slice = art(st, slices, WEDGE(share, '#f6b45e'), moving ? x(chosen!) : x(j), moving ? choiceY : 94, moving ? 1 : 0.8);
        if (moving) void st.go(slice, x(j), 94, { s: 0.8, ms: 650, delay: j * 220 });
      });
    };
    serve = moving => kids.forEach((k, j) => {
      const mood = CUTS[chosen!][1][j];
      k.b.innerHTML = FIG[EATERS[j]](mood);
      if (!moving) return;
      if (mood === 'sad') shake(st, k.b); else hop(st, k.b);
    });
    const all: Art[] = set.ways.map((way, i) => pic(st, x(i), choiceY, 92, 92, way.name, 'line', () => {
      const mine = ++turn;
      ctx.sfx.tick();
      chosen = i;
      served = false;
      only(all, i);
      deal(true);
      later(1100, () => {
        if (mine !== turn) return;
        served = true;
        serve(true);
        seen.add(i);
        const every = seen.size === set.ways.length;
        tell(way.short, every ? `${way.long} ${set.done}` : way.long, every, at(170, 70), pip);
      });
    }, b => {
      art(st, b, `<circle r="42" fill="#fffdf7" ${L}/>`);
      let start = 0;
      CUTS[i][0].forEach((share, j) => {
        if (!share) return;
        art(st, b, WEDGE(share, ['#f9c27a', '#ffb3c1', '#c9ecf7'][j])).b.setAttribute('transform', `rotate(${start * 360})`);
        start += share;
      });
    }, layer));
    if (chosen !== null) { only(all, chosen); deal(false); if (served) serve(false); }
  };
}];

export function grade1Explore(el: HTMLElement, ctx: ToyContext, set: ExploreAll): View {
  const one = set[1];
  const topics: Topic[] = [...one.views.map((v, i) => views(v, i ? '#f7efd6' : '#c9d9e8')), cake(one.cake)];
  const out = h('p', { class: 'text-center font-display font-bold', role: 'verdict' });
  out.setAttribute('aria-live', 'polite');
  let spoken = '';
  const speak = () => { void ctx.speech.speak(spoken).catch(() => {}); };
  const hear = button('🔊', speak, 'bg-white border-2 border-slate-300 text-xl rounded-full shrink-0', 'speak');
  hear.setAttribute('aria-label', 'Hear it again');
  const holder = h('div', { class: 'mi-page' });
  let st: Stage2D | undefined;
  const tabs = topics.map(([name], i) => button(name, () => show(i), 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2 aria-pressed:bg-slate-800 aria-pressed:text-white', 'scene-topic'));
  function show(topic: number) {
    st?.destroy();
    const page = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say: Say = (short, long = short) => {
      if (!page.alive()) return;
      out.textContent = short;
      spoken = long;
      if (ready && ctx.autoRead) speak();
    };
    const later = (ms: number, fn: () => void) => { void page.wait(ms).then(() => { if (page.alive()) fn(); }); };
    holder.replaceChildren(page.root);
    tabs.forEach((b, i) => press(b, i === topic));
    const draw = topics[topic][1](say);
    fitted(page, p => draw({ st: page, p, ctx, say, later }));
    ready = true;
  }
  const tabRow = h('div', { class: 'mi-tabs grid gap-2' }, ...tabs);
  tabRow.style.gridTemplateColumns = 'repeat(3, minmax(0, 1fr))';
  const sayRow = h('div', { class: 'flex items-center gap-2 max-w-full', role: 'scene-say' }, out, hear);
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, tabRow, holder, sayRow));
  el.append(root);
  show(0);
  return { destroy: () => { st?.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
/** One picture to tap. `mood` draws what that choice would mean, or calms it again. */
interface Choice { value: string; name: string; draw: (b: SVGElement) => void; mood: (b: SVGElement, acted: boolean) => void }
/** Draws the story and gives back its three choices. */
type Story = (st: Stage2D, p: Page) => { layer: Element; at: (x: number, y: number) => [number, number]; y: number; choices: Choice[] };

/** Who would say this? */
function whoSaid(q: Extract<ViewQuestion, { options: string[]; target: string }>): Story {
  return (st, p) => {
    const y = p.tall ? 270 : 250;
    const { layer, at } = room(st, p, '#c9ecf7', '#cfe3a4', 360, y + 65, y);
    const shade = art(st, layer, P('M-19 -6 Q-19 -34 0 -34 Q19 -34 19 -6Z', '#8b8178') + C(0, -50, 19, '#8b8178') + '<text y="-42" font-size="24" fill="#fffdf7">?</text>', 90, 170, 1.15);
    popUp(st, shade.b);
    bubble(st, 232, 55, 176, 100, b => {
      (SAID[q.topic] ?? [DROP, HEART]).forEach((icon, i) => forever(st, art(st, b, icon, i ? 40 : -40, 0, 1.2).b, [{ translate: '0 -4px' }, { translate: '0 5px' }], 800 + i * 300, { direction: 'alternate' }));
    }, 400, layer);
    return {
      layer, at, y,
      choices: q.options.map(o => {
        const [name, fig] = WHO[words(o)];
        let body: Art;
        return {
          value: o, name: words(o),
          draw: b => { body = art(st, b, fig('calm'), 0, 36); word(st, b, 0, 56, name, 13); },
          mood: (_b, acted) => {
            const happy = acted && o === q.target;
            body.b.innerHTML = fig(!acted ? 'calm' : happy ? 'happy' : 'sad');
            if (happy) { shade.b.innerHTML = fig('happy'); popUp(st, shade.b); }
          },
        };
      }),
    };
  };
}

/** What is fair? */
function whatFair(q: Extract<ViewQuestion, { options: string[]; target: string }>): Story {
  return (st, p) => {
    const y = p.tall ? 260 : 240;
    const { layer, at } = room(st, p, '#dff3d8', '#cfe3a4', 360, y + 65, y + 16);
    const thing = art(st, layer, FAIR_THING[q.emoji] ?? SWING, 180, 76, 1.5);
    popUp(st, thing.b);
    forever(st, thing.b, [{ rotate: '-4deg' }, { rotate: '4deg' }], 1200, { direction: 'alternate' });
    ([['girl', 54], ['boy', 306]] as const).forEach(([k, x], i) => {
      st.play(art(st, layer, FIG[k]('calm'), x, 130).b, [{ translate: `${i ? 70 : -70}px 0` }, { translate: '0 0' }], { duration: 900, fill: 'backwards' });
    });
    return {
      layer, at, y,
      choices: q.options.map(o => {
        const plan = FAIR[o];
        let figs: Art[] = [];
        return {
          value: o, name: o,
          draw: b => {
            art(st, b, `<rect x="-54" y="-58" width="108" height="118" rx="14" fill="#fffdf7" ${L}/>`);
            (plan.things ?? []).forEach(([m, x, ty, k, slide], i) => forever(st, art(st, b, m, x, ty, k).b,
              slide ? [{ translate: `${-slide}px 0` }, { translate: `${slide}px 0` }] : [{ translate: '0 -2px' }, { translate: '0 3px' }], 900 + i * 150, { direction: 'alternate' }));
            figs = plan.people.map(([who, x, py]) => art(st, b, FIG[who]('calm'), x, py, 0.52));
          },
          mood: (_b, acted) => figs.forEach((f, i) => { const [who, , , after] = plan.people[i]; f.b.innerHTML = FIG[who](acted ? after : 'calm'); }),
        };
      }),
    };
  };
}

// The scene never gives the answer away: a wrong try only gets a gentle shake and a puzzled Hoho.
export function grade1Challenge(el: HTMLElement, q: ViewQuestion, ctx: ToyContext): ChallengeView<ViewAnswer> {
  if (!('target' in q)) throw new Error('grade 1 picks one card');
  const story = q.lines[0];
  const build = q.kind === 'view' ? whoSaid(q) : whatFair(q);
  // Grade 1 cannot read a long story yet: it is heard, and only written out when there is no voice.
  const out = h('p', { class: 'flex-1 text-center font-display font-bold text-lg', role: 'say', text: ctx.speech.available ? 'Tap 🔊 to listen.' : story });
  out.setAttribute('aria-live', 'polite');
  const hear = button('🔊', () => { void ctx.speech.speak(story).catch(() => {}); }, 'bg-white border-2 border-slate-300 text-xl rounded-full shrink-0', 'speak');
  hear.setAttribute('aria-label', 'Hear the story');
  const st = createStage();
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'flex items-center gap-2' }, out, hear), h('div', { class: 'mi-page' }, st.root));
  el.append(root);

  // What the child did is kept outside the drawing, so turning the device keeps it.
  let got: number | null = null, acted = false, busy = false, tries = 0, acting = Promise.resolve();
  let choices: Choice[] = [], els: Art[] = [];
  let pip!: ReturnType<typeof guide>, at!: (x: number, y: number) => [number, number];
  fitted(st, p => {
    const scene = build(st, p);
    ({ at, choices } = scene);
    els = choices.map((c, i) => pic(st, 62 + i * 118, scene.y, 108, 124, c.name, 'choice', () => {
      if (busy) return;
      got = i;
      ctx.sfx.tick();
      only(els, i);
    }, c.draw, scene.layer));
    pip = guide(st, p);
    if (got === null) return;
    only(els, got);
    if (!acted) return;
    choices[got].mood(els[got].b, true);
    pip.mood(choices[got].value === q.target ? 'happy' : 'hmm');
  });
  const clear = () => {
    if (got !== null) { press(els[got], false); choices[got].mood(els[got].b, false); }
    got = null;
    acted = false;
  };
  async function act(correct: boolean) {
    const i = got!;
    acted = true;
    choices[i].mood(els[i].b, true);
    if (correct) { hop(st, els[i].b); st.win(...at(180, 130), pip); return; }
    shake(st, els[i].b);
    pip.mood('hmm');
    if (tries >= 2) return;
    await st.wait(1800);
    if (!st.alive()) return;
    clear();
    pip.mood('calm');
  }
  return {
    getAnswer: () => {
      if (got === null) return null;
      const answer = choices[got].value, correct = answer === q.target;
      if (!correct) tries++;
      busy = true;
      pip.mood('calm');
      // A first wrong try leaves a second one: unlock once the scene has finished.
      acting = act(correct).then(() => { if (!correct && tries < 2) busy = false; });
      return answer;
    },
    hasAnswer: () => got !== null,
    settle: () => acting,
    reset: () => { clear(); pip.mood('calm'); busy = false; },
    destroy: () => { st.destroy(); root.remove(); },
  };
}
