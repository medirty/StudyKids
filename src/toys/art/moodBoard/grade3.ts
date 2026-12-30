// Grade 3 in mode main: the same pop-up pictures, laid out to the shape of the screen. Every drawing is
// made again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore3, MoodBoardAnswer, MoodBoardQuestion } from '../../../packs/art/moodBoard';
import { h } from '../../../ui/dom';
import { L, friend } from '../../math/measureIt/art';
import { fitted } from '../../math/measureIt/grade1';
import { tap } from '../../math/measureIt/rest';
import { createStage, type Piece, type Stage2D } from '../../math/measureIt/stage';
import { sad } from '../../math/mirrorMove/page';
import { guide } from '../../math/patterns/grade1';
import { big, room } from './grade1';
import { ANIMAL, BOARDS, FIX_ICON, MACHINE, PART, SKETCH, art, card, label, lines, only, popUp, press } from './scenes';

type Kind<K> = Extract<MoodBoardQuestion, { kind: K }>;
type Answer = ChallengeView<MoodBoardAnswer>;
type Page = Parameters<Parameters<typeof fitted>[1]>[0];
type At = [x: number, y: number, k: number];

/** "🏠 House" → "House". */
const words = (text: string) => text.slice(text.indexOf(' ') + 1);
const hear = (ctx: ToyContext, text: string) => { if (ctx.autoRead) void ctx.speech.speak(text).catch(() => {}); };

// ---------- Explore: mix an animal and a machine, then improve the sketch ----------
export function grade3Explore(el: HTMLElement, ctx: ToyContext, set: Explore3): View {
  const out = h('p', { class: 'text-center font-display font-bold text-lg portrait:!min-h-[3.4em]', role: 'verdict' });
  out.setAttribute('aria-live', 'polite');
  const st = createStage();
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' },
      h('div', { class: 'mi-page' }, st.root),
      h('div', { class: 'flex items-center gap-2 max-w-full', role: 'scene-say' }, out),
      h('div', { class: 'mi-tools' })));
  el.append(root);
  const say = (text: string) => {
    if (!st.alive()) return;
    out.textContent = text;
    hear(ctx, text);
  };

  // What the child did is kept outside the drawing, so turning the device keeps it.
  let animal: string | null = null, machine: string | null = null, busy = false, finished = false, drawing = 0;
  const fixed = set.fixes.map(() => false);
  say(set.intro);

  fitted(st, p => {
    const mine = ++drawing, tall = p.tall;
    busy = false;
    const { layer, at } = tall ? room(st, p, '#f7efd6', 360, 485, 6) : room(st, p, '#f7efd6', 390, 262, 64);
    const [sx, sy, sk]: At = tall ? [180, 105, 1.2] : [195, 90, 1];
    const sheet = st.g(sx, sy, layer);
    st.place(sheet, sx, sy, 0, sk);
    const paper = card(st, sheet, 222, 172);
    const back = st.g(0, 0, sheet), mix = st.g(0, 0, sheet);
    mix.classList.add('mi-pop');
    // The picture: tap it to hear the line again.
    tap(sheet, 'Hear it again', () => { void ctx.speech.speak(out.textContent ?? '').catch(() => {}); });
    const pip = guide(st, p);

    const dress = (moving: boolean) => {
      paper.style.transition = moving ? 'fill .6s' : '';
      mix.style.transition = moving ? 'transform .6s cubic-bezier(.34,1.56,.64,1), filter .8s' : '';
      mix.style.filter = fixed[1] ? '' : 'grayscale(1)';
      mix.style.transform = `scale(${fixed[0] ? 1.35 : 0.75})`;
      paper.style.fill = fixed[2] ? '#bfe3ff' : '#fffdf7';
      back.replaceChildren();
      if (!fixed[2]) return;
      const ground = art(st, back, `<circle cx="-78" cy="-52" r="16" fill="#ffd23f" ${L}/><path d="M-106 52 Q-30 34 40 54 T106 48 V80 H-106Z" fill="#b9dc7a" ${L}/>`);
      if (moving) popUp(st, ground.b);
    };
    /** The two parts joined into one new design. */
    function joined(a: string, m: string) {
      const body = art(st, mix, MACHINE[m], 0, 14);
      art(st, mix, ANIMAL[a], m === 'Shower' ? -22 : 0, m === 'Shower' ? 34 : -38, 0.9);
      const rotor = body.querySelector<SVGElement>('.rotor');
      if (rotor) {
        rotor.style.transformOrigin = 'center';
        rotor.style.transformBox = 'fill-box';
        st.loop(rotor, [{ scale: '1 1' }, { scale: '.2 1' }], 220);
      } else st.loop(body.b, [{ translate: '0 0' }, { translate: '0 -4px' }], 500);
    }
    async function build() {
      mix.replaceChildren();
      if (!animal || !machine) {
        popUp(st, art(st, mix, animal ? ANIMAL[animal] : MACHINE[machine!]).b);
        return say(set.other);
      }
      busy = true;
      const a = animal, m = machine;
      const left = art(st, mix, ANIMAL[a], -90, 0), right = art(st, mix, MACHINE[m], 90, 0);
      dress(true);
      await Promise.all([st.go(left, 0, 0, { ms: 550, ease: 'ease-in' }), st.go(right, 0, 0, { ms: 550, ease: 'ease-in' })]);
      if (!st.alive() || mine !== drawing) return; // turned mid-way: the new drawing already shows the design
      st.burst(...at(sx, sy), ['#fff', '#ffd766'], 10);
      left.remove();
      right.remove();
      joined(a, m);
      popUp(st, mix);
      say(`A new design: the ${a.toLowerCase()} ${m.toLowerCase()}. ${set.better}`);
      busy = false;
    }

    const animals: Piece[] = set.animals.map((n, i) => big(st, layer,
      ...(tall ? [62 + i * 118, 262, 1.3] : [36, 32 + i * 64, 1]) as At, 70, 58, n, 'line', () => {
        if (busy) return;
        ctx.sfx.tick();
        animal = n;
        only(animals, i);
        void build();
      }, b => { card(st, b, 68, 56); art(st, b, ANIMAL[n], 0, 3, 0.75); }));
    const machines: Piece[] = set.machines.map((n, i) => big(st, layer,
      ...(tall ? [62 + i * 118, 346, 1.3] : [354, 32 + i * 64, 1]) as At, 70, 58, n, 'tick', () => {
        if (busy) return;
        ctx.sfx.tick();
        machine = n;
        only(machines, i);
        void build();
      }, b => { card(st, b, 68, 56); art(st, b, MACHINE[n], 0, 0, 0.5); }));
    const fixes: Piece[] = set.fixes.map((f, i) => big(st, layer,
      ...(tall ? [62 + i * 118, 440, 1.3] : [115 + i * 80, 225, 1]) as At, 72, 70, f.name, 'fix', () => {
        if (busy) return;
        if (!animal || !machine) return say(set.first);
        fixed[i] = !fixed[i];
        press(fixes[i], fixed[i]);
        ctx.sfx.tick();
        dress(true);
        const all = fixed.every(Boolean);
        if (all && !finished) {
          finished = true;
          st.win(...at(sx, sy), pip);
          ctx.sfx.success();
          ctx.celebrate();
        }
        say(all ? set.done : fixed[i] ? f.fact : set.compare);
      }, b => { card(st, b, 70, 68); art(st, b, FIX_ICON[i], 0, -8, 0.8); label(st, b, 28, f.name, 12); }));

    if (animal) only(animals, set.animals.indexOf(animal));
    if (machine) only(machines, set.machines.indexOf(machine));
    fixes.forEach((o, i) => press(o, fixed[i]));
    dress(false);
    if (animal && machine) joined(animal, machine);
    else if (animal || machine) art(st, mix, animal ? ANIMAL[animal] : MACHINE[machine!]);
  });
  return { destroy: () => { st.destroy(); root.remove(); } };
}

// ---------- Challenge ----------
/** What the child did is kept outside the drawing: the two chosen cards. */
interface Game { got: number[]; busy: boolean; solved: boolean; missed: boolean }
/** Set by each drawing: move the picture to match the game, and celebrate. */
interface Scene { lay(moving: boolean): void; cheer(moving: boolean): void }

/** The shared part of the two "tap the right two pictures" games. */
function challenge(el: HTMLElement, q: Kind<'combine' | 'improve'>,
  build: (st: Stage2D, p: Page, game: Game, pip: () => ReturnType<typeof guide>) => Scene): Answer {
  const game: Game = { got: [], busy: false, solved: false, missed: false };
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-7 portrait:min-h-14', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const say = (text: string) => { if (st.alive()) out.textContent = text; }; // Challenge never speaks on its own
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);
  let scene!: Scene, pip!: ReturnType<typeof guide>;
  fitted(st, p => {
    scene = build(st, p, game, () => pip);
    pip = guide(st, p);
    scene.lay(false);
    if (game.solved) scene.cheer(false);
    if (game.missed) pip.mood('hmm');
  });
  const clear = () => { game.got.length = 0; game.missed = false; scene.lay(true); pip.mood('calm'); };
  const has = () => game.got.length === 2;
  let tries = 0, acting = Promise.resolve();
  /** A first wrong try leaves the picture ready for a second one. */
  async function act(correct: boolean) {
    if (correct) {
      game.solved = true; // a redraw from here on shows the finished picture
      scene.cheer(true);
      say(`Yes! ${q.note}`);
      return;
    }
    game.missed = true;
    sad(st, pip);
    say(q.tip);
    if (tries >= 2) return;
    await st.wait(1400);
    if (!st.alive()) return;
    clear();
    game.busy = false;
  }
  return {
    getAnswer: () => {
      if (!has()) return null;
      const given = game.got.map(i => q.options[i]);
      const correct = given.length === q.right.length && q.right.every(x => given.includes(x));
      if (!correct) tries++;
      game.busy = true;
      say('');
      pip.mood('calm');
      acting = act(correct);
      return given;
    },
    hasAnswer: has,
    settle: () => acting,
    reset: () => { game.solved = false; clear(); say(''); game.busy = false; },
    destroy: () => { st.destroy(); root.remove(); },
  };
}

/** Choose two: one more swaps out the oldest. */
function choose(ctx: ToyContext, game: Game, i: number, name: string) {
  if (game.busy) return false;
  const k = game.got.indexOf(i);
  if (k >= 0) game.got.splice(k, 1);
  else { game.got.push(i); if (game.got.length > 2) game.got.shift(); hear(ctx, name); }
  ctx.sfx.tick();
  return true;
}

/** Which two ideas make the design? */
function combine(el: HTMLElement, q: Kind<'combine'>, ctx: ToyContext): Answer {
  return challenge(el, q, (st, p, game, pip) => {
    const tall = p.tall;
    const { layer, at } = tall ? room(st, p, '#dff3d8', 360, 485, 6, '#cfe3a4') : room(st, p, '#dff3d8', 400, 250, 64, '#cfe3a4');
    const [bx, by, bk]: At = tall ? [180, 105, 1.5] : [200, 175, 1.15];
    const plan = BOARDS[q.topic];
    const board = st.g(bx, by, layer);
    st.place(board, bx, by, 0, bk);
    card(st, board, 208, 120, plan.sky);
    art(st, board, plan.scene);
    art(st, board, friend(plan.who, 'calm', 0.34), -66, 44);
    const built = st.g(0, 0, board);
    const names = q.options.map(words);
    const lay = (moving: boolean) => {
      cards.forEach((o, i) => press(o, game.got.includes(i)));
      built.replaceChildren();
      game.got.forEach((i, k) => {
        const part = art(st, built, PART[names[i]], k ? 58 : 6, -2, 1.1);
        if (moving) popUp(st, part.b);
      });
    };
    const cards: Piece[] = names.map((n, i) => big(st, layer,
      ...(tall ? [100 + (i % 2) * 160, 285 + (i >> 1) * 135, 1.35] : [59 + i * 94, 46, 1]) as At,
      80, 86, n, 'choice', () => { if (choose(ctx, game, i, n)) lay(true); }, b => {
        card(st, b, 78, 84);
        art(st, b, PART[n], 0, -8, 0.9);
        label(st, b, 34, n);
      }));
    return {
      lay,
      cheer(moving) {
        built.replaceChildren();
        plan.join.forEach(([n, x, y, k], j) => {
          const part = art(st, built, PART[n], moving ? (j ? 110 : -110) : x + 20, y, k);
          if (moving) void st.go(part, x + 20, y, { s: k, ms: 700, delay: j * 250 });
        });
        st.loop(built, [{ translate: '0 -3px' }, { translate: '0 4px' }], 900);
        if (moving) st.win(...at(bx, by), pip());
      },
    };
  });
}

/** Try changes on the sketch, keep the two that help. */
function improve(el: HTMLElement, q: Kind<'improve'>, ctx: ToyContext): Answer {
  return challenge(el, q, (st, p, game, pip) => {
    // Wide cards, the sketch beside its words, so the words stay readable on a small screen.
    const { layer, at } = room(st, p, '#f7efd6', 360, 366, p.tall ? 6 : 64, '#cfe3a4');
    const draw = (holder: Element, changes: string[]) => { holder.innerHTML = SKETCH[q.topic](change => changes.includes(change)); };
    const sheet = st.g(180, 88, layer);
    st.place(sheet, 180, 88, 0, 1.15);
    card(st, sheet, 224, 146, '#c99150');
    const view = st.g(0, 0, sheet);
    const lay = (moving: boolean) => {
      cards.forEach((o, i) => press(o, game.got.includes(i)));
      draw(view, game.got.map(i => q.options[i]));
      if (moving) st.play(view, [{ opacity: 0.3 }, { opacity: 1 }], { duration: 400 });
    };
    const cards: Piece[] = q.options.map((change, i) => big(st, layer, 92 + (i % 2) * 176, 228 + (i >> 1) * 92, 1,
      172, 86, change, 'choice', () => { if (choose(ctx, game, i, change)) lay(true); }, b => {
        card(st, b, 170, 84);
        const thumb = st.g(-46, 0, b);
        st.place(thumb, -46, 0, 0, 0.32);
        draw(thumb, [change]);
        const rows = lines(change, 12);
        rows.forEach((row, n) => label(st, b, 5 + (n - (rows.length - 1) / 2) * 16, row, 13));
      }));
    return {
      lay,
      cheer(moving) {
        if (!moving) return;
        st.play(view, [{ scale: '1' }, { scale: '1.08' }, { scale: '1' }], { duration: 600 });
        st.win(...at(180, 88), pip());
      },
    };
  });
}

export function grade3Challenge(el: HTMLElement, q: Kind<'combine' | 'improve'>, ctx: ToyContext): Answer {
  return q.kind === 'combine' ? combine(el, q as Kind<'combine'>, ctx) : improve(el, q as Kind<'improve'>, ctx);
}
