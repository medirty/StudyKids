// Grade 3 Challenge in mode main: tap the clouds to fly. The scene never gives the answer away, and it
// is drawn again from the jumps, so turning the device keeps the answer.
import type { ChallengeView, ToyContext } from '../../../core/types';
import type { NumberLineQuestion } from '../../../packs/math/numberLine';
import { h } from '../../../ui/dom';
import { box, cut, word } from '../count20/scenes';
import { fitted, type Page } from '../measureIt/grade1';
import { tap } from '../measureIt/rest';
import { createStage, type Piece } from '../measureIt/stage';
import { sad, type Hoho } from '../mirrorMove/page';
import { clouds, hohoIn, sign, skyFor, space, squash } from './grade3';
import { MAX_JUMPS, fmtJump } from './scale';

export function grade3Challenge(el: HTMLElement, q: NumberLineQuestion, ctx: ToyContext): ChallengeView<number> {
  const from = q.a, to = q.answer;
  const st = createStage();
  const out = h('p', { class: 'min-h-12 flex items-center justify-center text-center font-display font-bold text-base leading-tight', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const say = (text: string) => { out.textContent = text; }; // Challenge never speaks on its own
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);

  let plan: number[] = [], busy = false, done = false, run = 0;
  let verdict = ''; // what the last Check found, while it is on the page
  let s: ReturnType<typeof space>, sky: Piece[], hoho: Hoho, page: Page;
  let acting: Promise<void> | undefined;
  const total = () => from + plan.reduce((a, b) => a + b, 0);
  // the rocket flies with every jump, but shows no sum until Check
  const draw = (ms?: number) => {
    s.place(total(), plan.length ? '?' : from, false, ms);
    s.trail.textContent = plan.map(fmtJump).join('  ');
  };
  const landed = () => {
    s.place(total(), total(), true);
    const line = `${from} ${plan.map(v => `${sign(v)} ${Math.abs(v)}`).join(' ')} = ${total()}`;
    s.trail.textContent = line;
    s.trail.setAttribute('font-size', String(Math.min(20, 720 / line.length)));
  };

  const repaint = fitted(st, p => {
    run++; // a flight still playing on the old drawing stops
    page = p;
    s = space(st, skyFor(p), from, to);
    sky = clouds(st, p, (v, cloud) => {
      if (busy || done) return;
      if (plan.length >= MAX_JUMPS) return say('That is a lot of jumps. Tap the rocket to undo one.');
      plan.push(v);
      ctx.sfx.tick();
      squash(st, cloud);
      draw();
    });
    // the rocket itself undoes the last jump
    s.rocket.style.pointerEvents = '';
    st.el('rect', { x: -30, y: -36, width: 60, height: 66, fill: 'transparent' }, s.rocket);
    tap(s.rocket, 'Undo the last jump', () => { if (busy || done || !plan.length) return; plan.pop(); ctx.sfx.tick(); draw(); });
    st.svg.append(s.rocket);
    hoho = hohoIn(st, p);
    if (done) { sky.forEach(o => { o.style.display = 'none'; }); hoho.mood('happy'); landed(); }
    else { draw(0); busy = false; if (verdict) sad(st, hoho); }
    if (verdict) say(verdict);
    if (!done) verdict = '';
  });
  say('Tap the clouds to fly. Tap the rocket to undo.');

  /** Flies the trip again, one jump at a time, each step left on a card. Resolves when the child has seen it. */
  async function react(ok: boolean) {
    if (verdict) repaint(); // clear what the last Check left on the page
    const mine = ++run, alive = () => st.alive() && run === mine;
    busy = true;
    done = ok;
    verdict = ok ? `You landed on ${to}.` : `You are at ${total()}. That is ${total() < to ? 'before' : 'past'} the planet.`;
    const found = verdict;
    const steps = st.el('g');
    sky.forEach(o => { o.style.display = 'none'; });
    let n = from;
    s.place(n);
    s.trail.textContent = `Start at ${from}`;
    say('Watch your jumps.');
    await st.wait(700);
    for (const [i, v] of plan.entries()) {
      // Turning the screen redraws the result at once, so the flight simply ends.
      if (!alive()) return;
      const prev = n;
      n += v;
      s.place(n);
      s.trail.textContent = `${prev} ${sign(v)} ${Math.abs(v)} = ${n}`;
      const card = st.g(page.W / 2 - 100 + (i % 6) * 54, page.H - (page.tall ? 104 : 64) + Math.floor(i / 6) * 40, steps);
      const c = box(st, -25, -18, 50, 36, v > 0 ? '#c9ecf7' : '#ffd9a8', card, 9);
      word(st, 0, -4, fmtJump(v), 13, card);
      word(st, 0, 13, n, 17, card, '#d8423a');
      st.play(c, [{ scale: '1 0' }, { scale: '1 1' }], { duration: 620, easing: 'cubic-bezier(.3,1.7,.5,1)' });
      ctx.sfx.tick();
      await st.wait(750);
    }
    if (!alive()) return;
    say(found);
    if (ok) {
      landed();
      st.win(page.W / 2, skyFor(page).line - 60, hoho);
      return;
    }
    st.play(s.body, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 320 });
    sad(st, hoho);
    void st.wait(1800).then(() => {
      if (!alive()) return;
      verdict = '';
      busy = false;
      steps.remove();
      sky.forEach(o => { o.style.display = ''; });
      s.trail.textContent = plan.map(fmtJump).join('  ');
    });
  }

  return {
    // Check calls this: the scene then acts out what the child built.
    getAnswer: () => {
      const a = total();
      if (plan.length) acting = react(a === q.answer);
      return a;
    },
    settle: () => acting,
    hasAnswer: () => plan.length > 0,
    reset: () => {
      plan = []; busy = false; done = false; verdict = ''; acting = undefined;
      repaint();
      say('Tap the clouds to fly. Tap the rocket to undo.');
    },
    destroy: () => { st.destroy(); root.remove(); },
  };
}
