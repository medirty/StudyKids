// Grade 1 in mode main: each page takes the shape of the screen. What the child did is kept outside
// the drawing, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore1, QuestAnswer, QuestQuestion } from '../../../packs/gp/questionQuest';
import { button, h } from '../../../ui/dom';
import { fitted } from '../../math/measureIt/grade1';
import { createStage, type Stage2D } from '../../math/measureIt/stage';
import { art, bubble, finisher, hop, pic, popUp, press, shake, word, type Art, type Say } from '../whoseView/scenes';
import { INK } from '../whoseView/art';
import { card, TOPIC_ART } from './art';
import { bare, buddy, BUDDIES, heard, MARKS, read, wrap } from './scenes';

type Fit = Parameters<Parameters<typeof fitted>[1]>[0];
/** A part of the drawing that must be seen: left, top, width, height in its own coordinates. */
type Box = [x: number, y: number, w: number, ht: number];

/** Sky and floor reach the screen edges; the box sits in the middle, as large as the screen allows. */
function room(st: Stage2D, p: Fit, sky: string, floor: string, [x, y, w, ht]: Box, ground: number, below: number) {
  const top = 30, bottom = p.H - below; // room for "Start again" above and Hoho below
  const s = Math.min((p.W - 8) / w, (bottom - top) / ht);
  const tx = (p.W - w * s) / 2 - x * s, ty = top + (bottom - top - ht * s) / 2 - y * s;
  const f = ty + ground * s;
  st.el('rect', { ...p.all, fill: sky });
  st.el('path', { d: `M-900 ${f} H0 Q${p.W / 4} ${f - 12} ${p.W / 2} ${f} T${p.W} ${f - 4} H${p.W + 900} V${p.H + 900} H-900Z`, fill: floor });
  st.el('rect', { ...p.all, fill: '#fffaf0', opacity: 0.45 });
  const layer = st.g(0, 0);
  st.place(layer, tx, ty, 0, s);
  return { layer, at: (px: number, py: number): [number, number] => [tx + px * s, ty + py * s], pip: st.hohoAt(34, p.H - 6, 0.45) };
}

// ---------- Explore: the cat talks in pictures, the voice says the line ----------
/** `n` lines are done; `answered`: line `n` was just answered and its little film is playing. */
interface Talk { n: number; answered: boolean }

export function grade1Explore(el: HTMLElement, ctx: ToyContext, set: Explore1): View {
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold', role: 'verdict' });
  out.setAttribute('aria-live', 'polite');
  let spoken = '', ready = false; // the first line is shown, not spoken
  const speak = () => { void ctx.speech.speak(spoken).catch(() => {}); };
  const hear = button('🔊', speak, 'bg-white border-2 border-slate-300 text-xl rounded-full', 'speak');
  hear.setAttribute('aria-label', 'Hear it again');
  const say: Say = (short, long = short) => {
    if (!st.alive()) return;
    out.textContent = short;
    spoken = long;
    if (ready && ctx.autoRead) speak();
  };
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' },
      h('div', { class: 'mi-page' }, st.root),
      h('div', { class: 'flex items-center justify-center gap-2', role: 'scene-say' }, out, hear)));
  el.append(root);

  const talk: Talk = { n: 0, answered: false };
  let drawing = 0; // a turned device draws the page again; what was still running then stops
  fitted(st, p => {
    const mine = ++drawing, stale = () => !st.alive() || mine !== drawing;
    // A turn during the film: the line counts, go on to the next one.
    if (talk.answered) { talk.answered = false; talk.n++; }
    const { layer, at, pip } = p.tall
      ? room(st, p, '#c9ecf7', '#cfe3a4', [0, 46, 400, 346], 300, 44)
      : room(st, p, '#c9ecf7', '#cfe3a4', [20, 46, 530, 244], 262, 8);
    const later = (ms: number, fn: () => void) => { void st.wait(ms).then(() => { if (!stale()) fn(); }); };
    const page = { st, ctx, say, pip, later };
    const tell = finisher(page, ...at(200, 160));
    const scene = st.g(0, 0, layer), strip = st.g(0, 0, layer);
    let locked = false, me: Art;

    const stamp = (ask: boolean) => art(st, scene, card(52, 52, '#ffcf3f', 26) + `<text y="${ask ? 12 : 4}" font-size="${ask ? 36 : 60}" fill="${INK}">${ask ? '?' : '.'}</text>`, 368, 100);
    const keep = (ask: boolean, i: number) => art(st, strip, card(38, 38, '#e5f6ea', 19) + `<text y="${ask ? 9 : 2}" font-size="${ask ? 26 : 40}" fill="${INK}">${ask ? '?' : '.'}</text>`, 120 + i * 46, 268, 0.8);
    const react = (ask: boolean, id: string) => {
      const mark = stamp(ask);
      let friend: Art | undefined;
      if (ask) friend = art(st, scene, buddy('Panda', 'happy', 0.4), 336, 256);
      MARKS[id].after(page, scene, me);
      return { mark, friend };
    };
    const line = (i: number) => {
      const item = set.items[i];
      scene.replaceChildren();
      me = art(st, scene, buddy('Cat', 'calm', 0.5), 112, 256);
      popUp(st, me.b);
      bubble(st, 214, 96, 290, 84, c => MARKS[item.id].say(st, c), 120, scene);
    };
    const show = () => {
      const item = set.items[talk.n];
      line(talk.n);
      locked = false;
      els.forEach(e => press(e, false));
      say(set.short, `${item.text} ${set.long}`);
    };

    async function answer(i: number) {
      if (locked) return;
      const item = set.items[talk.n], el = els[i];
      ctx.sfx.tick();
      press(el, true);
      locked = true;
      if ((i === 0) !== item.ask) {
        pip.mood('hmm');
        say(set.miss.short, set.miss.long);
        shake(st, el.b);
        await st.wait(900);
        if (stale()) return;
        press(el, false);
        locked = false;
        return;
      }
      talk.answered = true;
      const reply = item.ask ? set.asked : set.told;
      pip.mood('happy');
      const { mark, friend } = react(item.ask, item.id);
      st.play(mark.b, [{ scale: '3', opacity: 0 }, { scale: '1', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.3,1.8,.5,1)', fill: 'backwards' });
      if (friend) { popUp(st, friend.b); hop(st, friend.b, 600); }
      say(reply.short, reply.long);
      await heard(st, ctx, reply.long);
      if (stale()) return;
      popUp(st, keep(item.ask, talk.n).b);
      talk.answered = false;
      if (++talk.n < set.items.length) { pip.mood('calm'); show(); }
      else tell(set.done.short, set.done.long, true);
    }

    const els: Art[] = [set.ask, set.tell].map((name, i) => {
      const [x, y] = p.tall ? [i ? 300 : 160, 338] : [486, i ? 232 : 118];
      return pic(st, x, y, 116, 100, name, 'guess', () => { void answer(i); }, b => {
        art(st, b, card(108, 92, i ? '#fff1d8' : '#e5f6ea'));
        word(st, b, 0, i ? 10 : 20, i ? '.' : '?', i ? 90 : 60);
      }, layer);
    });

    set.items.slice(0, talk.n).forEach((item, i) => keep(item.ask, i));
    if (talk.n < set.items.length) show();
    else { // all done already: the last answer stays on the page
      const last = set.items[set.items.length - 1];
      line(set.items.length - 1);
      react(last.ask, last.id);
      press(els[last.ask ? 0 : 1], true);
      locked = true;
      say(set.done.short, set.done.long);
    }
    ready = true;
  });
  return { destroy: () => { st.destroy(); root.remove(); } };
}

// ---------- Challenge: four friends talk, tap the 2 who ask ----------
type Asks = QuestQuestion & { kind: 'question' };
interface Game { got: number[]; busy: boolean }

/** The four friends. Used by Challenge and by "Show me". */
function board(el: HTMLElement, q: Asks, ctx: ToyContext, game: Game) {
  const st = createStage();
  const out = h('p', { class: 'flex-1 text-center font-display font-bold text-lg', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  let spoken = q.prompt;
  const say = (short: string, long = short) => { if (st.alive()) { out.textContent = short; spoken = long || q.prompt; } };
  const hear = button('🔊', () => { void ctx.speech.speak(spoken).catch(() => {}); }, 'bg-white border-2 border-slate-300 text-xl rounded-full', 'speak');
  hear.setAttribute('aria-label', 'Hear the story');
  const line = h('div', { class: 'flex items-center gap-2 bg-white/90 rounded-2xl px-2' }, out, hear);
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), line);
  el.append(root);

  let els: Art[] = [], pip!: ReturnType<typeof room>['pip'], centre: [number, number] = [0, 0];
  const mark = () => els.forEach((e, j) => press(e, game.got.includes(j)));
  fitted(st, p => {
    const scene = p.tall
      ? room(st, p, '#f7e4f0', '#cfe3a4', [8, 6, 384, 374], 320, 40)
      : room(st, p, '#f7e4f0', '#cfe3a4', [8, 6, 500, 308], 270, 8);
    const { layer } = scene;
    pip = scene.pip;
    centre = scene.at(200, 160);
    els = q.options.map((text, i) => pic(st, 104 + (i % 2) * 192, 82 + (i >> 1) * 156, 182, 144, bare(text), 'choice', () => {
      if (game.busy) return;
      const n = game.got.indexOf(i);
      if (n >= 0) game.got.splice(n, 1);
      else { game.got.push(i); if (game.got.length > 2) game.got.shift(); }
      ctx.sfx.tick();
      mark();
      // A tapped friend is heard at once: the voice reads what a young child cannot yet.
      say('Tap the 2 questions.', text);
      read(ctx, text);
    }, b => {
      art(st, b, card(176, 136));
      art(st, b, buddy(BUDDIES[i % BUDDIES.length], 'calm', 0.3), 0, 8);
      wrap(st, b, 0, 36, bare(text), 17, 17);
    }, layer));
    mark();
    popUp(st, art(st, layer, TOPIC_ART[q.topic], ...(p.tall ? [230, 346] : [446, 140]) as [number, number], 1.1).b);
    word(st, layer, p.tall ? 310 : 446, p.tall ? 352 : 204, q.topic, 20);
  });
  say('Tap a friend to listen.', q.prompt);
  const clear = () => { game.got.length = 0; mark(); };
  return {
    st, root, line,
    async act(correct: boolean, tries: number) {
      pip.mood('calm');
      if (correct) { game.got.forEach(i => hop(st, els[i].b)); st.win(...centre, pip); return; }
      pip.mood('hmm');
      game.got.filter(i => !q.targets.includes(q.options[i])).forEach(i => shake(st, els[i].b));
      if (tries >= 2) return;
      await st.wait(1600);
      clear();
      pip.mood('calm');
    },
    reset() { clear(); say(''); pip.mood('calm'); },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

export function grade1Challenge(el: HTMLElement, q: Asks, ctx: ToyContext): ChallengeView<QuestAnswer> {
  const game: Game = { got: [], busy: false };
  const view = board(el, q, ctx, game);
  let tries = 0, acting = Promise.resolve();
  const has = () => game.got.length === 2;
  return {
    getAnswer: () => {
      if (!has()) return null;
      const answer = game.got.map(i => q.options[i]);
      const correct = q.targets.every(t => answer.includes(t));
      if (!correct) tries++;
      game.busy = true;
      // A first wrong try leaves a second one: unlock once the scene has finished.
      acting = view.act(correct, tries).then(() => { if (!correct && tries < 2) game.busy = false; });
      return answer;
    },
    hasAnswer: has,
    settle: () => acting,
    reset: () => { view.reset(); game.busy = false; },
    destroy: view.destroy,
  };
}

/** "Show me": the two friends who ask are chosen. */
export function grade1Show(el: HTMLElement, q: Asks, ctx: ToyContext): { box: HTMLElement; view: View } {
  const view = board(el, q, ctx, { got: q.targets.map(t => q.options.indexOf(t)), busy: true });
  view.line.remove();
  view.st.root.style.pointerEvents = 'none';
  void view.act(true, 0);
  return { box: view.root, view: { destroy: view.destroy } };
}
