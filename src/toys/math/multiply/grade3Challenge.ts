// Grade 3 Challenge in mode main, number lock: the chest opens when Check finds the right number
// on the wheels. The pictures are the buttons, and every drawing is made again from what the child
// did, so turning the device keeps the bar, the wheels and the answer.
import type { ChallengeView, ToyContext } from '../../../core/types';
import type { MultiplyQuestion } from '../../../packs/math/multiply';
import { h } from '../../../ui/dom';
import { word } from '../count20/scenes';
import { L } from '../measureIt/art';
import { fitted } from '../measureIt/grade1';
import { createStage, type Stage2D } from '../measureIt/stage';
import { sad, type Hoho } from '../mirrorMove/page';
import type { Page } from '../patterns/grade1';
import { bakery, guide } from './grade2';
import { bar, breakArrows, spin } from './grade3';
import { isArray } from './kinds';
import { paper, shake, thing } from './scenes';

const CHOC = '#8a5a34';
const ticket = (st: Stage2D, x: number, y: number, w: number, text: string, parent: Element) => {
  paper(st, x, y, w, 40, '#fffdf7', parent);
  word(st, x, y + 7, text, 22, parent);
};

export function chocolateChallenge(el: HTMLElement, q: MultiplyQuestion, ctx: ToyContext): ChallengeView<number | null> {
  // "Count on" questions have no bar: the numbers stand on crates instead.
  const sizes = isArray(q) ? [q.a, q.b] : q.prompt.match(/^(\d+) × (\d+) =/)?.slice(1).map(Number);
  let [r, c] = sizes ?? [0, 0];
  let split = 0, turned = false, touched = false, open = false;
  let mood: 'calm' | 'happy' | 'hmm' = 'calm';
  const digits = [0, 0, 0];
  let page!: Page, pip!: Hoho, chest!: SVGElement;
  let outputs: SVGElement[] = [];

  const st = createStage();
  const out = h('p', { class: 'text-center font-display font-bold text-lg', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const say = (text: string) => { out.textContent = text; }; // Challenge never speaks on its own
  const root = h('div', { class: 'mi-game flex flex-col gap-2 w-full min-w-0 max-w-[640px] mx-auto' }, h('div', { class: 'mi-page' }, st.root), out);
  el.append(root);

  const lid = () => {
    chest.replaceChildren();
    chest.dataset.open = String(open);
    paper(st, 0, 12, 78, 46, CHOC, chest, 8);
    paper(st, 0, open ? -30 : -18, 82, 18, '#a8703f', chest, 8);
    if (!open) paper(st, 0, -4, 18, 22, '#ffd766', chest, 5);
    else [-24, 0, 24].forEach((x, i) => {
      const s = paper(st, x, -12, 20, 20, CHOC, chest, 4);
      st.play(s, [{ translate: '0 24px', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 420, delay: i * 90, fill: 'backwards' });
    });
  };
  /** The child did something new: the box shuts and Hoho calms down. */
  const calm = () => { open = false; mood = 'calm'; lid(); pip.mood('calm'); };

  /** The chocolate bar, with the button that turns it. */
  function chocolate(layer: Element, tall: boolean) {
    const x = tall ? 165 : 125, y = tall ? 148 : 150;
    const area = st.el('g', {}, layer);
    const draw = () => {
      area.replaceChildren();
      const size = Math.min(36, (tall ? 150 : 180) / r, (tall ? 290 : 210) / (c + 0.8));
      const o = bar(st, area, x, y, r, c, size, split);
      if (turned) { spin(st, o); turned = false; }
      thing(st, tall ? 350 : 262, y, 60, 60, 'Turn it', 'turn', () => { [r, c] = [c, r]; split = 0; turned = true; ctx.sfx.tick(); draw(); }, t => {
        paper(st, 0, 0, 54, 54, '#fffdf7', t, 27);
        word(st, 0, 11, '↻', 30, t);
      }, area);
      if (split) thing(st, x, y, c * size + size, r * size + 8, 'Join it', 'join', () => { split = 0; ctx.sfx.tick(); draw(); }, undefined, area);
      else breakArrows(st, area, x, y, r, c, size, i => { split = i; ctx.sfx.tick(); draw(); });
    };
    draw();
  }

  /** Draws the whole scene again from what the child did. */
  function paint() {
    const { tall } = page;
    st.svg.querySelectorAll(':scope > :not(defs)').forEach(e => e.remove());
    const layer = bakery(st, page, '#cdeafb', tall ? 384 : 526, tall ? 420 : 300);
    const top = tall ? 192 : 145;
    if (sizes) {
      ticket(st, top, 22, tall ? 330 : 270, q.prompt, layer);
      chocolate(layer, tall);
    } else {
      const nums = q.prompt.match(/\d+/g)!; // step, then the three numbers shown
      ticket(st, top, 22, tall ? 330 : 270, `Count on in ${nums[0]}s`, layer);
      const gap = tall ? 90 : 74, w = tall ? 76 : 66, y = tall ? 108 : 122;
      [...nums.slice(1), '?'].forEach((v, i) => {
        const x = top + (i - 1.5) * gap;
        const crate = st.piece(`<rect x="${x - w / 2}" y="${y}" width="${w}" height="64" rx="10" fill="${i < 3 ? '#f6b45e' : '#fffdf7'}" ${L}/>`, i * 120);
        layer.append(crate);
        word(st, x, y + 40, v, 25, layer);
      });
    }

    chest = st.g(tall ? 52 : 420, tall ? 338 : 270, layer);
    chest.dataset.role = 'chest';
    lid();

    const wheel = tall ? { x: 158, step: 78, up: 270, digit: 328, down: 386 } : { x: 350, step: 70, up: 80, digit: 142, down: 204 };
    outputs = ['hundreds', 'tens', 'ones'].map((name, i) => {
      const x = wheel.x + i * wheel.step;
      paper(st, x, wheel.digit, 62, 46, '#fffdf7', layer);
      const output = word(st, x, wheel.digit + 11, digits[i], 32, layer);
      output.dataset.role = 'digit';
      ([['up', '▲', wheel.up, 1], ['down', '▼', wheel.down, -1]] as const).forEach(([way, sign, y, step]) => thing(st, x, y, wheel.step - 2, 60, `${name} ${way}`, `${name}-${way}`, () => {
        digits[i] = (digits[i] + step + 10) % 10;
        output.textContent = String(digits[i]);
        touched = true;
        calm();
        ctx.sfx.tick();
        st.play(output, [{ translate: `0 ${step * 16}px`, opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 200 });
      }, o => { paper(st, 0, 0, 62, 46, '#047857', o, 12); word(st, 0, 8, sign, 22, o, '#fffdf7'); }, layer));
      return output;
    });

    pip = guide(st, page);
    pip.mood(mood);
  }
  say('Turn the wheels to your answer. For 8, show 008.');
  fitted(st, p => { page = p; paint(); });

  const clue = q.kind === 'swap' ? 'Swap the numbers. The answer stays the same.'
    : q.kind === 'split' ? 'How many columns are left in the other part?'
    : q.kind === 'multiples' ? 'Find how much each crate grows.' : 'Count the rows one by one.';
  return {
    // Check calls this: the scene then reacts to the number the child chose.
    getAnswer: () => {
      if (!touched) return null;
      const n = Number(digits.join(''));
      open = n === q.answer;
      mood = open ? 'happy' : 'hmm';
      lid();
      if (open) { st.win(page.W / 2, page.H * 0.35, pip); say('Yes! The box is open.'); }
      else { shake(st, chest); sad(st, pip); say(clue); }
      return n;
    },
    hasAnswer: () => touched,
    reset: () => {
      digits.fill(0);
      touched = false;
      outputs.forEach(o => { o.textContent = '0'; });
      calm();
    },
    destroy: () => { st.destroy(); root.remove(); },
  };
}
