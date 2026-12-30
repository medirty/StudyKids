// Grade 2 in mode main: the same pop-up pictures, laid out to the shape of the screen. Every drawing is
// made again from what the child did, so turning the device keeps it.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { Explore2, SleuthAnswer, SleuthQuestion } from '../../../packs/gp/sourceSleuth';
import { h } from '../../../ui/dom';
import { friend } from '../../math/measureIt/art';
import { fitted } from '../../math/measureIt/grade1';
import { createStage } from '../../math/measureIt/stage';
import { guide } from '../../math/patterns/grade1';
import { room, speak } from '../myPlanet/grade1';
import { card } from '../questionQuest/art';
import { C, P } from '../whoseView/art';
import { art, forever, hop, pic, popUp, press, shake, word, type Art } from '../whoseView/scenes';
import { BULB, CHECKED, EXPERT, SOURCE_ART, SUBJECT_ART, TAG, UNKNOWN, YES } from './art';
import { stamp, tile } from './scenes';

// ---------- Explore: a funny message, fixed by switching the three clues on ----------
const WING = P('M0 0 C-20 -40 -66 -38 -62 -8 C-52 -2 -44 6 -38 -2 C-30 8 -20 4 -16 -4 C-10 6 -4 4 0 0Z', '#fffdf7');
const CLUE_ART: Record<string, string> = { knows: BULB, checked: CHECKED, named: TAG };

export function grade2Explore(el: HTMLElement, ctx: ToyContext, set: Explore2): View {
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const root = h('div', { class: 'mi-root w-full min-w-0 max-w-[640px] mx-auto' },
    h('div', { class: 'mi-explore flex flex-col gap-2 w-full min-w-0' }, h('div', { class: 'mi-page' }, st.root), out));
  el.append(root);

  // What the child did is kept outside the drawing, so turning the device keeps it.
  const on = set.clues.map(() => false);
  let won = false, cheered = false;
  // Set by each drawing.
  let cheer: () => void = () => {};
  const say = (short: string, long: string) => {
    if (!st.alive()) return;
    out.textContent = short;
    speak(ctx, long);
  };
  const later = (ms: number, fn: () => void) => { void st.wait(ms).then(() => { if (st.alive()) fn(); }); };

  fitted(st, p => {
    // Upright: the message above a row of clues. Wide: the clues stand beside it.
    const layer = room(st, p, '#c9ecf7', '#cfe3a4', p.tall
      ? { x: 26, y: 20, w: 348, h: 412, floor: 300 }
      : { x: 28, y: 2, w: 432, h: 300, floor: 262 });
    art(st, layer, card(340, 262, '#fffdf7', 24), 200, 152);
    word(st, layer, 222, 66, set.message, 17);
    const elephant = friend('Elephant', 'calm', 0.62);
    const half = (y: number, ht: number) => `<svg x="-70" y="${y}" width="140" height="${ht}" viewBox="-70 ${y} 140 ${ht}" overflow="hidden">${elephant}</svg>`;
    const wings = st.g(0, 0, layer), low = art(st, layer, half(-76, 78), 152, 248), up = art(st, layer, half(-156, 80), 152, 248);
    const writer = st.g(318, 214, layer), whole = art(st, layer, elephant, 152, 248);
    // two loose halves until someone checks it, then one whole elephant (no seam)
    const pieces = (joined: boolean) => {
      up.style.display = low.style.display = joined ? 'none' : '';
      whole.style.display = joined ? '' : 'none';
    };
    const check = (fresh: boolean) => {
      pieces(!fresh && on[1]);
      if (!on[1]) return fresh ? void st.go(up, 188, 236, { r: 14, ms: 600 }) : st.place(up, 188, 236, 14);
      if (!fresh) return;
      void st.go(up, 152, 248, { ms: 600 });
      later(600, () => { if (on[1]) pieces(true); });
    };
    const flaps = () => {
      wings.replaceChildren();
      if (on[0]) return;
      [[110, 1], [196, -1]].forEach(([x, d]) => {
        const w = art(st, wings, d > 0 ? WING : `<g transform="scale(-1 1)">${WING}</g>`, x, 176);
        popUp(st, w.b);
        forever(st, w.b, [{ rotate: '-16deg' }, { rotate: '16deg' }], 240, { direction: 'alternate' });
      });
    };
    const author = () => {
      writer.replaceChildren();
      if (on[2]) {
        popUp(st, art(st, writer, EXPERT, 0, 14, 1.3).b);
        art(st, writer, card(86, 30, '#ffcf3f', 8), 0, 32);
        word(st, writer, 0, 37, set.author, 16);
      } else {
        art(st, writer, UNKNOWN, 0, 14, 1.3).b.style.opacity = '.35';
        word(st, writer, 0, 37, set.nobody, 18);
      }
    };
    const actions = [flaps, () => check(true), author];
    const face = (b: Element, i: number) => {
      b.replaceChildren();
      art(st, b, card(96, 120, on[i] ? '#e5f6ea' : '#e9e4da', 20));
      const d = art(st, b, CLUE_ART[set.clues[i].id], 0, -20, 1.1);
      if (!on[i]) d.b.style.opacity = '.45';
      art(st, b, card(52, 24, on[i] ? '#62c24c' : '#c9d3da', 12), 0, 22);
      art(st, b, C(0, 0, 10, '#fffdf7'), on[i] ? 13 : -13, 22);
      word(st, b, 0, 52, set.clues[i].name, 14);
    };
    set.clues.forEach((clue, i) => {
      const o: Art = pic(st, 0, 0, 100, 128, clue.name, 'clue', () => {
        on[i] = !on[i];
        press(o, on[i]);
        ctx.sfx.tick();
        face(o.b, i);
        actions[i]();
        say(clue.name, on[i] ? clue.on : clue.off);
        if (!won && on.every(Boolean)) { won = true; later(2800, () => cheer()); }
      }, b => face(b, i), layer);
      if (p.tall) st.place(o, 88 + i * 112, 366);
      else st.place(o, 420, 52 + i * 100, 0, 0.78);
      press(o, on[i]);
    });
    flaps();
    check(false);
    author();
    const pip = guide(st, p);
    cheer = () => {
      if (!cheered) { cheered = true; st.win(p.W / 2, p.H * 0.3, pip); ctx.sfx.success(); ctx.celebrate(); }
      say(set.done.short, set.done.long);
    };
  });
  say(set.intro.short, set.intro.long);
  return { destroy: () => { st.destroy(); root.remove(); } };
}

// ---------- Challenge: tap the 2 sources you can trust ----------
type Trust = SleuthQuestion & { kind: 'trust' };

export function grade2Challenge(el: HTMLElement, q: Trust, ctx: ToyContext): ChallengeView<SleuthAnswer> {
  // What the child did is kept outside the drawing, so turning the device keeps it.
  const got: number[] = [];
  let busy = false, solved = false, tries = 0, acting: Promise<void> | undefined;
  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-7', role: 'say', text: 'Tap 2 to trust.' });
  out.setAttribute('aria-live', 'polite');
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);

  // Set by each drawing.
  let els: Art[] = [];
  let pip!: ReturnType<typeof guide>;
  let width = 400, height = 300;
  const paint = () => els.forEach((e, i) => press(e, got.includes(i)));
  const cheer = () => got.forEach(i => { stamp(st, els[i], YES, 62, -48); hop(st, els[i].b); });

  fitted(st, p => {
    ({ W: width, H: height } = p);
    // Upright: the topic above two rows of pictures. Wide: it stands beside them.
    const layer = room(st, p, '#f7efd6', '#e3c79a', p.tall
      ? { x: 16, y: 6, w: 370, h: 410, floor: 320 }
      : { x: 0, y: 0, w: 560, h: 286, floor: 236 });
    const [tx, ty] = p.tall ? [200, 66] : [92, 110];
    art(st, layer, card(180, 112, '#fff1d8', 54), tx, ty);
    popUp(st, art(st, layer, SUBJECT_ART[q.topic], tx, ty - 8, 1.1).b);
    word(st, layer, tx, ty + 48, q.topic, 18);
    els = q.options.map((text, i) => tile(st, ...(p.tall
      ? [108 + (i % 2) * 186, 204 + (i >> 1) * 142] as const
      : [282 + (i % 2) * 186, 72 + (i >> 1) * 142] as const), 172, 134, SOURCE_ART[text], text, 'choice', () => {
      if (busy) return;
      const n = got.indexOf(i);
      if (n >= 0) got.splice(n, 1);
      else { got.push(i); if (got.length > 2) got.shift(); }
      ctx.sfx.tick();
      paint();
      out.textContent = 'Tap 2 to trust.';
      void ctx.speech.speak(text).catch(() => {}); // the voice reads what a young child cannot yet
    }, '#fffdf7', 1.1, layer));
    paint();
    pip = guide(st, p);
    if (solved) cheer();
  });

  const has = () => got.length === 2;
  /** Check: the trusted sources get a tick; the others shake and, after a first try, the choice is cleared. */
  async function react() {
    busy = true;
    const wrong = got.filter(i => !q.targets.includes(q.options[i]));
    if (!wrong.length) {
      solved = true;
      cheer();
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
    paint();
    pip.mood('calm');
    busy = false;
  }
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      if (!has()) return null;
      const answer = got.map(i => q.options[i]);
      acting = react();
      return answer;
    },
    hasAnswer: has,
    // Mode main: the verdict waits until the scene has reacted.
    settle: () => acting,
    reset: () => { got.length = 0; busy = false; solved = false; tries = 0; acting = undefined; out.textContent = 'Tap 2 to trust.'; paint(); pip.mood('calm'); },
    destroy: () => { st.destroy(); root.remove(); },
  };
}
