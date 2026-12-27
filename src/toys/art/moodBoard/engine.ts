import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { moodBoardPack, MoodBoardAnswer, MoodBoardQuestion } from '../../../packs/art/moodBoard';
import { packOf } from '../../../core/contentPack';
import { createDragSort } from '../../../ui/kit/dragSort';
import { createTiles } from '../../../ui/kit/tiles';
import { h } from '../../../ui/dom';
import { sceneChallenge, sceneExplore } from './scenes';

export type { MoodBoardQuestion, MoodBoardAnswer };

type Pack = typeof moodBoardPack;
const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const COLOURS: Record<string, string> = { '🔴': 'red', '🟠': 'orange', '🟡': 'yellow', '🔵': 'blue', '🟢': 'green', '🟣': 'purple' };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const WRAP = 'flex flex-col items-center gap-3 w-full min-w-0 max-w-[640px] mx-auto';
const CHIP = 'toy-btn font-display font-bold rounded-2xl min-h-14 w-full px-2 py-2 bg-white border-4 border-sand text-lg cursor-pointer';

function explore(el: HTMLElement, ctx: ToyContext): View {
  return sceneExplore(el, ctx, packOf<Pack>(ctx).explore);
}

function frame(el: HTMLElement, q: MoodBoardQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const root = h('div', { class: `${WRAP} gap-4` }, h('div', { class: 'text-6xl', text: q.emoji, attrs: { 'aria-hidden': 'true' } }), box);
  el.append(root);
  return { root, box };
}

/** Picture-only cards. Nothing on a card names its bin. */
function sorter(box: HTMLElement, q: MoodBoardQuestion & { kind: 'feel' | 'subject' }, tick: () => void) {
  const sort = createDragSort(box, {
    items: q.cards.map(c => ({ id: c.id, label: c.emoji })),
    bins: q.bins,
    onDrop: () => {},
    tick,
  });
  box.querySelectorAll<HTMLElement>('[data-role="sort-item"] span').forEach(s => s.classList.add('text-4xl'));
  return sort;
}

/** "Show me" chips with the right two ringed. */
function ringed(box: HTMLElement, options: string[], right: string[]) {
  box.append(h('div', { class: 'grid grid-cols-2 gap-2 w-full' }, ...options.map(o =>
    h('div', { class: `${CHIP} text-center ${right.includes(o) ? '!border-mint' : ''}`, role: 'tick', text: o }))));
}

export const moodBoardEngine: ToyEngine<MoodBoardQuestion, MoodBoardAnswer> = {
  meta: {
    id: 'moodBoard', subject: 'art', stages: [1, 2, 3], title: 'Mood Board', icon: '🖼️',
    objective: {
      1: 'Choose colours to show a feeling, and choose a subject for my own art.',
      2: 'Plan a picture before making it, and try one idea in more than one way.',
      3: 'Combine two ideas into one design, and improve a design from a sketch.',
    },
  },
  explore, // pop-up scenes, approved mockup phase2-moodboard-popup.html
  renderChallenge: sceneChallenge,
  describeAnswer: (q, answer) => {
    if (answer === null) return 'nothing yet';
    if (Array.isArray(answer)) return answer.length ? answer.join(', ') : 'nothing yet';
    if (q.kind !== 'feel' && q.kind !== 'subject') return 'nothing yet';
    const placed = q.cards.flatMap(c => (answer[c.id] ? [`${COLOURS[c.emoji] ?? c.emoji} in ${q.bins.find(b => b.id === answer[c.id])!.label}`] : []));
    return placed.length ? placed.join(', ') : 'nothing yet';
  },
  async demonstrate(el, q, ctx) {
    const { root, box } = frame(el, q);
    const view: View = { destroy: () => root.remove() };
    await sleep(400);
    if (!root.isConnected) return view;
    if (q.kind === 'feel' || q.kind === 'subject') {
      const sort = sorter(box, q, () => {});
      for (const c of q.cards) {
        box.querySelector<HTMLElement>(`[data-role="sort-item"][data-id="${c.id}"]`)!.click();
        box.querySelector<HTMLElement>(`[data-role="sort-bin"][data-id="${c.bin}"]`)!.click();
      }
      sort.setLocked(true);
    } else if (q.kind === 'plan' || q.kind === 'ways') {
      const tiles = createTiles(box, { tiles: q.tiles, slots: q.order.length });
      tiles.fill(q.order);
      tiles.setLocked(true);
    } else {
      ringed(box, q.options, q.right);
    }
    if (ctx.autoRead) say(ctx, q.note);
    ctx.sfx.tick();
    await sleep(800);
    return view;
  },
};
