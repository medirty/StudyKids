// Grade 2 in mode main: the same pop-up pictures, laid out to the shape of the screen. What the child did
// is kept outside the drawing, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore2, QuestAnswer, QuestQuestion } from '../../../packs/gp/questionQuest';
import { h } from '../../../ui/dom';
import { fitted } from '../../math/measureIt/grade1';
import { createStage, type Stage2D } from '../../math/measureIt/stage';
import { againSign, art, finisher, forever, hop, pic, popUp, press, only, shake, word, type Art, type Page, type Say } from '../whoseView/scenes';
import { CLOUD, DROP, HEART, line, SPROUT } from '../whoseView/art';
import { card, COW, DUCK, MILK, SNOW, TOPIC_ART } from './art';
import { room } from './grade1';
import { bare, buddy, BUDDIES, fall, read, rock, swim, wrap } from './scenes';

// ---------- Explore: each balloon is a picture question, spoken when tapped ----------
const flake = (st: Stage2D, c: Element, x: number, y: number, delay = 0) => fall(st, art(st, c, line('M-6 0 H6 M0 -6 V6 M-4 -4 L4 4 M-4 4 L4 -4', '#4fb3ea', 2), x, y), 1300, delay);
const HEROES: Record<string, string> = { snow: SNOW, ducks: DUCK, cows: COW };
const BALLOONS: Record<string, (st: Stage2D, c: Element) => void> = {
  made: (st, c) => { art(st, c, CLOUD, -10, -10, 0.75); [-26, -6, 14].forEach((x, i) => flake(st, c, x, 16, i * 400)); art(st, c, SNOW, 38, 4, 0.7); },
  swim: (st, c) => { swim(st, art(st, c, DUCK, 0, -4, 0.9)); art(st, c, line('M-44 14 q11 -9 22 0 t22 0 t22 0 t22 0', '#4fb3ea', 4)); },
  eat: (st, c) => { rock(st, art(st, c, COW, -22, -2, 0.85), 9, 600); art(st, c, SPROUT, 28, 4, 1.1); },
  cold: (st, c) => { rock(st, art(st, c, SNOW, -20, 0, 0.85), 7, 120); flake(st, c, 22, -6); flake(st, c, 40, 6, 500); },
  fly: (st, c) => {
    const d = art(st, c, DUCK, -4, 0, 0.85);
    forever(st, d.b, [{ translate: '-14px 8px', rotate: '0deg' }, { translate: '14px -10px', rotate: '-14deg' }], 1100, { direction: 'alternate' });
    art(st, c, CLOUD, 34, -10, 0.35);
  },
  milk: (st, c) => { art(st, c, COW, -24, 0, 0.85); art(st, c, MILK, 28, 0, 0.9); fall(st, art(st, c, DROP, 28, -22, 0.5), 900); },
};
const FILL = ['#ffd9d4', '#fff1a8', '#e5f6ea', '#e7dcfb', '#d8efff', '#ffe3c2'];

export function grade2Explore(el: HTMLElement, ctx: ToyContext, set: Explore2): View {
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold', role: 'verdict' });
  out.setAttribute('aria-live', 'polite');
  let spoken = '', ready = false; // the first line is shown, not spoken
  const say: Say = (short, long = short) => {
    if (!st.alive()) return;
    out.textContent = short;
    spoken = long;
    if (ready && ctx.autoRead) void ctx.speech.speak(spoken).catch(() => {});
  };
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' },
      h('div', { class: 'mi-page' }, st.root),
      h('div', { class: 'flex items-center justify-center gap-2', role: 'scene-say' }, out)));
  el.append(root);

  let active: number | null = null;
  const done: string[] = []; // item ids, in the order they were found
  let drawing = 0; // a turned device draws the page again; what was still running then stops
  const redraw: () => void = fitted(st, p => {
    const mine = ++drawing, stale = () => !st.alive() || mine !== drawing;
    // Upright: the three pictures above the balloons. Wide: the pictures stand in a column beside them.
    const { layer, pip } = p.tall
      ? room(st, p, '#c9ecf7', '#cfe3a4', [16, 56, 368, 400], 340, 44)
      : room(st, p, '#c9ecf7', '#cfe3a4', [-50, 6, 562, 312], 270, 8);
    const page: Page = { st, ctx, say, pip, later: (ms, fn) => { void st.wait(ms).then(() => { if (!stale()) fn(); }); } };
    const tell = finisher(page, p.W / 2, p.H * 0.35);
    const spot = (k: number): [number, number] => (p.tall ? [80 + k * 120, 114] : [70, 60 + k * 102]);
    /** Where the n-th heart of picture `k` sits. */
    const heartAt = (k: number, n: number): [number, number] => {
      const [x, y] = spot(k);
      return p.tall ? [x - 18 + n * 36, 180] : [x - 40 + n * 80, y - 36];
    };
    const topicOf = (id: string) => set.topics.findIndex(t => t.id === set.items.find(item => item.id === id)!.topic);
    const hearts = st.g(0, 0, layer);
    const heart = (k: number, n: number) => art(st, hearts, HEART, ...heartAt(k, n), 0.9);
    const replay = () => {
      const [x, y] = p.tall ? [200, 326] : [326, 162];
      const sign = st.g(x, y, layer);
      st.place(sign, x, y, 0, 1.5);
      againSign(page, 0, 0, () => { active = null; done.length = 0; redraw(); say(set.short, set.long); }, sign);
    };

    const heroes: Art[] = [];
    const tops: Art[] = set.topics.map((t, i) => pic(st, ...spot(i), 108, 100, t.name, 'topic', () => {
      active = i;
      ctx.sfx.tick();
      only(tops, i);
      hop(st, heroes[i].b);
      say(t.name, `${set.all} ${t.name}.`);
    }, b => {
      art(st, b, card(102, 98, '#fff1d8', 49));
      heroes[i] = art(st, b, HEROES[t.id], 0, -8, 0.95);
      word(st, b, 0, 38, t.name, 17);
    }, layer));
    layer.append(hearts); // hearts lie on top of their picture
    if (active !== null) only(tops, active);
    done.forEach((id, i) => heart(topicOf(id), done.slice(0, i).filter(other => topicOf(other) === topicOf(id)).length));

    set.items.forEach((item, i) => {
      if (done.includes(item.id)) return;
      const k = topicOf(item.id);
      const [x, y] = p.tall ? [108 + (i % 2) * 186, 240 + (i >> 1) * 86] : [232 + (i % 2) * 188, 70 + (i >> 1) * 92];
      const o: Art = pic(st, x, y, 176, 78, bare(item.text), 'line', () => {
        if (done.includes(item.id)) return;
        if (active === null) { pip.mood('hmm'); return say(set.pickFirst.short, set.pickFirst.long); }
        ctx.sfx.tick();
        if (k !== active) {
          pip.mood('hmm');
          say(set.notThis, `${item.text} ${set.about} ${set.topics[k].name}.`);
          return shake(st, o.b);
        }
        const n = done.filter(id => topicOf(id) === k).length;
        done.push(item.id);
        const all = done.length === set.items.length;
        pip.mood('happy');
        st.play(heroes[k].b, [{ rotate: '0deg' }, { rotate: '360deg' }], { duration: 700 });
        // the balloon floats up and turns into a heart on its picture
        void st.go(o, ...heartAt(k, n), { s: 0.14, ms: 900, delay: 700 }).then(() => {
          if (stale()) return;
          o.remove();
          popUp(st, heart(k, n).b);
        });
        tell(set.yes, all ? `${item.text} ${set.done.long}` : item.text, all);
        if (all) replay();
      }, b => {
        art(st, b, line('M0 30 q-8 8 0 14', '#8a5a34', 2) + card(166, 66, FILL[i], 33));
        BALLOONS[item.id](st, art(st, b, '').b);
      }, layer);
      o.removeAttribute('aria-pressed');
      forever(st, o.b, [{ translate: '0 -3px' }, { translate: '0 3px' }], 1500 + i * 130, { direction: 'alternate' });
    });
    if (done.length === set.items.length) replay();
  });
  say(set.short, set.long);
  ready = true;
  return { destroy: () => { st.destroy(); root.remove(); } };
}

// ---------- Challenge: one big picture, three friends each ask something ----------
type Fits = QuestQuestion & { kind: 'fits' };
const HINT = 'Tap a friend to listen.';

export function grade2Challenge(el: HTMLElement, q: Fits, ctx: ToyContext): ChallengeView<QuestAnswer> {
  // What the child did is kept outside the drawing, so turning the device keeps it.
  let got: number | null = null, busy = false, solved = false, tries = 0;
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-7', role: 'say', text: HINT });
  out.setAttribute('aria-live', 'polite');
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);

  // Set by each drawing.
  let els: Art[] = [];
  let pip!: ReturnType<typeof room>['pip'];
  let centre: [number, number] = [0, 0];
  const mark = () => els.forEach((e, i) => press(e, i === got));

  fitted(st, p => {
    const scene = p.tall
      ? room(st, p, '#f7efd6', '#e3c79a', [40, 6, 320, 390], 320, 44)
      : room(st, p, '#f7efd6', '#e3c79a', [-50, 4, 524, 256], 220, 8);
    const { layer } = scene;
    pip = scene.pip;
    centre = scene.at(200, 160);
    const [tx, ty] = p.tall ? [200, 74] : [80, 130];
    art(st, layer, card(150, 128, '#fff1d8', 64), tx, ty);
    popUp(st, art(st, layer, TOPIC_ART[q.topic], tx, ty - 10, 1.6).b);
    word(st, layer, tx, ty + 52, q.topic, 19);
    els = q.options.map((text, i) => pic(st, ...(p.tall ? [200, 186 + i * 84] : [320, 46 + i * 84]) as [number, number], 300, 76, bare(text), 'choice', () => {
      if (busy) return;
      got = i;
      ctx.sfx.tick();
      mark();
      // A tapped friend is heard at once: the voice reads what a young child cannot yet.
      out.textContent = 'Which one fits?';
      read(ctx, text);
    }, b => {
      art(st, b, card(294, 70));
      art(st, b, buddy(BUDDIES[i % BUDDIES.length], 'calm', 0.27), -118, 31);
      wrap(st, b, 30, 6, bare(text), 18, 22);
    }, layer));
    mark();
    if (solved) hop(st, els[got!].b);
  });

  const has = () => got !== null;
  let acting: Promise<void> | undefined;
  /** Check: the right friend hops; another one shakes and, after a first try, is let go. */
  async function react() {
    busy = true;
    if (q.options[got!] === q.target) {
      solved = true;
      hop(st, els[got!].b);
      st.win(...centre, pip);
      return;
    }
    tries++;
    pip.mood('hmm');
    shake(st, els[got!].b);
    if (tries >= 2) return;
    await st.wait(1600);
    if (!st.alive()) return;
    got = null;
    mark();
    pip.mood('calm');
    busy = false;
  }
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      if (!has()) return null;
      const answer = q.options[got!];
      pip.mood('calm');
      acting = react();
      return answer;
    },
    hasAnswer: has,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { got = null; busy = false; solved = false; tries = 0; acting = undefined; out.textContent = HINT; mark(); pip.mood('calm'); },
    destroy: () => { st.destroy(); root.remove(); },
  };
}
