// Grade 2 Challenge in mode main: tap the wood to build the bridge. The scene never gives the answer
// away, and it is drawn again from the planks, so turning the device keeps the answer.
import type { ChallengeView, ToyContext } from '../../../core/types';
import type { NumberLineQuestion } from '../../../packs/math/numberLine';
import { h } from '../../../ui/dom';
import { box, boxTap, cut, word } from '../count20/scenes';
import { fitted, guide, park } from '../measureIt/grade1';
import { createStage } from '../measureIt/stage';
import { countUp, river, spotFor, sumTag, type River, type Spot } from './grade2';

const INK = '#3a2a24';

export function grade2Challenge(el: HTMLElement, q: NumberLineQuestion, ctx: ToyContext): ChallengeView<number> {
  const gap = q.b, to = q.a + gap;
  const st = createStage();
  const out = h('p', { class: 'min-h-12 flex items-center justify-center text-center font-display font-bold text-base leading-tight', role: 'say' });
  out.setAttribute('aria-live', 'polite');
  const say = (text: string) => { out.textContent = text; }; // Challenge never speaks on its own
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);

  let planks: number[] = [], busy = false, done = false, run = 0;
  let mood: 'calm' | 'happy' | 'hmm' = 'calm';
  let verdict = ''; // what the last Check found, while it is on the page
  let r: River, at: Spot, hoho: ReturnType<typeof guide>, trail: SVGElement;
  let acting: Promise<void> | undefined;
  const total = () => planks.reduce((a, b) => a + b, 0);
  const calm = () => { if (mood !== 'calm') { mood = 'calm'; hoho.mood(mood); } };
  const draw = () => {
    r.set(planks, false, done ? undefined : () => { if (busy) return; planks.pop(); ctx.sfx.tick(); calm(); draw(); });
    const text = planks.map(v => `+${v}`).join(' ');
    trail.textContent = done ? '' : text;
    trail.setAttribute('font-size', String(Math.min(20, 640 / Math.max(1, text.length))));
  };

  const repaint = fitted(st, p => {
    run++; // a count still playing on the old drawing stops
    const spot = spotFor(p);
    at = spot;
    park(st, p);
    r = river(st, st.el('g'), at, q.a, to, true);
    trail = word(st, p.W / 2, at.deck - 76, '', 20);
    trail.dataset.role = 'trail';
    hoho = guide(st, p);
    hoho.mood(mood);
    for (const [v, x, w] of [[10, p.W * 0.42, 108], [1, p.W * 0.75, 46]]) {
      const o = st.g(x, spot.row), k = cut(st, o);
      for (const dy of [8, 0, -8]) st.el('rect', { x: -w / 2, y: dy - 7, width: w, height: 13, rx: 4, fill: v === 10 ? '#e8a24a' : '#ffcf3f', stroke: INK, 'stroke-width': 1.8 }, k);
      box(st, -23, -38, 46, 24, '#fffdf7', o, 8);
      word(st, 0, -20, `+${v}`, 19, o);
      o.dataset.role = `plank-${v}`;
      boxTap(st, o, Math.max(w + 8, 64), 56, `Add a plank of ${v}`, () => {
        if (busy || done) return;
        if (total() + v > gap + 10) return say('The bridge is very long now. Tap the last plank to take it away.');
        planks.push(v);
        ctx.sfx.tick();
        calm();
        draw();
      });
    }
    draw();
    if (done) { sumTag(st, at, planks); r.crossed(); }
    if (verdict) say(verdict);
    if (!done) { busy = false; verdict = ''; }
  });
  say('Tap the wood to build the bridge.');

  /** What happens in the scene on Check. Resolves when the child has seen it. */
  async function react(ok: boolean) {
    if (verdict) repaint(); // clear what the last Check left on the page
    const mine = ++run, alive = () => st.alive() && run === mine;
    busy = true;
    done = ok;
    mood = ok ? 'happy' : 'hmm';
    verdict = ok ? `The bridge is ${gap} long.` : total() < gap ? 'The bridge does not reach the fish yet.' : 'Too long. Tap the last plank to take it away.';
    const found = verdict;
    trail.textContent = '';
    say('Let us count the bridge.');
    hoho.mood('calm');
    // Turning the screen redraws the result at once, so the count simply ends.
    const whole = await countUp(st, ctx, r, at, planks, alive);
    if (!whole) return;
    say(found);
    hoho.mood(mood);
    if (ok) {
      draw();
      r.cross();
      st.win(at.W / 2, at.deck - 20, hoho);
      return;
    }
    st.play(r.deck, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '0 0' }], { duration: 320 });
    void st.wait(1800).then(() => {
      if (!alive()) return;
      verdict = '';
      busy = false;
      whole.remove();
      r.home();
      draw();
    });
  }

  return {
    // Check calls this: the scene then acts out what the child built.
    getAnswer: () => {
      const a = total();
      if (planks.length) acting = react(a === q.answer);
      return a;
    },
    settle: () => acting,
    hasAnswer: () => planks.length > 0,
    reset: () => {
      planks = []; busy = false; done = false; mood = 'calm'; verdict = ''; acting = undefined;
      repaint();
      say('Tap the wood to build the bridge.');
    },
    destroy: () => { st.destroy(); root.remove(); },
  };
}
