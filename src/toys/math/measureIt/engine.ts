import type { ToyContext, ToyEngine, View } from '../../../core/types';
import type { measureItPack, MeasureQuestion, ScaleView } from '../../../packs/math/measureIt';
import { packOf } from '../../../core/contentPack';
import { isRight } from './right';
import { button, h } from '../../../ui/dom';
import {
  FAMILIES, FAMILY_NAME, FULL_STAIRS, STAIRS, UNIT_NAME, speakUnits, withNames,
  type Family, type Step, type Unit,
} from './words';
import { gameChallenge, gameShow, sceneExplore } from './scenes';

export type { MeasureQuestion };

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };

const CARD = 'bg-white rounded-3xl p-3 border-4 toy-card flex flex-col gap-2 min-w-0';
const TITLE = 'text-xs font-extrabold uppercase tracking-wider text-slate-400';
const CHIP = 'bg-white border-2 border-slate-300 text-slate-700 !px-3 !min-h-12 text-sm';
const OUT = 'font-display text-base font-bold text-ocean text-center min-h-8';

/** A row of buttons where one is selected. */
function chips(labels: string[], role: string, onPick: (i: number) => void): { el: HTMLElement; select(i: number): void } {
  const btns = labels.map((l, i) => button(l, () => { select(i); onPick(i); }, CHIP, role));
  const select = (sel: number) => btns.forEach((b, i) => {
    b.classList.toggle('border-ocean', i === sel);
    b.classList.toggle('bg-sky-50', i === sel);
    b.setAttribute('aria-pressed', String(i === sel));
  });
  return { el: h('div', { class: 'flex flex-wrap justify-center gap-2' }, ...btns), select };
}

function explore(el: HTMLElement, ctx: ToyContext): View {
  const stage = ctx.stage;
  const cards: (HTMLElement | null)[] = [];
  const speak = (t: string) => { if (ctx.autoRead) say(ctx, speakUnits(t)); };
  const outEl = (role: string, text = '') => { const o = h('div', { class: OUT, role, text }); o.setAttribute('aria-live', 'polite'); return o; };
  const adjuster = (role: string, onDown: () => void, onUp: () => void) => h('div', { class: 'flex justify-center gap-3' },
    button('−', onDown, 'bg-sky-100 text-sky-900 border-2 border-sky-200 text-2xl !px-0', `${role}-down`),
    button('+', onUp, 'bg-sky-100 text-sky-900 border-2 border-sky-200 text-2xl !px-0', `${role}-up`));

  // Grades 2-3: what the letters mean.
  if (stage >= 2) {
    const units: Unit[] = stage >= 3 ? ['cm', 'm', 'km', 'g', 'kg', 'ml', 'l'] : ['cm', 'm', 'ml'];
    const out = outEl('unit-verdict', 'Tap a letter!');
    const c = chips(units, 'unit-chip', i => {
      const u = UNIT_NAME[units[i]];
      out.textContent = `${units[i]} means ${u.name}s. ${withNames(u.example)}`;
      ctx.sfx.tick(); speak(out.textContent);
    });
    cards.push(h('div', { class: `${CARD} border-sky-100` }, h('div', { class: TITLE, text: 'What do the letters mean?' }), c.el, out));
  }

  // Grades 2-3: the measuring staircase. Big units at the top, small units at the bottom. Each step down is x10.
  if (stage >= 2) {
    let fam: Family = 'length', full = false, sel = 0, amount = 2;
    const box = h('div', { class: 'flex flex-col gap-1 min-w-0' });
    const out = outEl('stair-verdict', 'Tap a step to walk down!');
    const pow10 = (n: number) => 10 ** n;
    const num = (n: number) => n.toLocaleString('en-US');
    const unitText = (n: number, s: Step) => `${num(n)} ${s.sym} (${s.name}${n === 1 ? '' : 's'})`;
    const unitSpoken = (n: number, s: Step) => `${num(n)} ${s.name}${n === 1 ? '' : 's'}`;
    const stepsNow = (): Step[] => {
      const all = FULL_STAIRS[fam];
      const used: string[] = stage >= 3 ? STAIRS[fam] : ['m', 'cm'];
      return stage >= 3 && full ? all : all.filter(s => used.includes(s.sym));
    };
    // Read the state at call time, so a tap speaks the step that was just chosen, not the one painted before.
    const spoken = () => {
      const us = stepsNow(), top = us[0], here = us[sel], d = top.pow - here.pow;
      return sel === 0
        ? `You are on the top step. Walk down to change the unit!`
        : `${unitSpoken(amount, top)} is ${unitSpoken(amount * pow10(d), here)}. Going down makes the unit smaller, so you need ${num(pow10(d))} times as many.`;
    };
    const paint = (talk: boolean) => {
      const us = stepsNow();
      if (sel >= us.length) sel = 0;
      const top = us[0], here = us[sel], d = top.pow - here.pow;
      const indent = us.length > 4 ? 6 : 12;
      const rows: HTMLElement[] = [];
      us.forEach((s, i) => {
        if (i > 0) rows.push(h('div', { class: 'text-xs font-extrabold text-slate-400', style: { marginLeft: `${i * indent}%` }, role: 'stair-link', text: `↓ 1 ${us[i - 1].sym} = ${num(pow10(us[i - 1].pow - s.pow))} ${s.sym}` }));
        const btn = button(s.sym, () => { sel = i; paint(true); ctx.sfx.tick(); speak(spoken()); }, `${CHIP} min-w-14 ${i === sel ? 'border-ocean bg-sky-50' : ''}`, 'stair-step');
        rows.push(h('div', { class: 'flex items-center gap-2 min-w-0', style: { marginLeft: `${i * indent}%` } },
          h('span', { class: 'text-2xl leading-none w-7 text-center shrink-0', text: i === sel ? '🚶' : '' }), btn,
          h('span', { class: 'text-sm font-extrabold text-slate-600', role: 'stair-value', text: unitText(amount * pow10(top.pow - s.pow), s) })));
      });
      if (talk || sel > 0) {
        out.textContent = sel === 0
          ? `You are on the top step. ${unitText(amount, top)} is just ${unitText(amount, top)}. Walk down to change the unit!`
          : `${unitText(amount, top)} = ${unitText(amount * pow10(d), here)}. Going down makes the unit smaller, so you need ${num(pow10(d))} times as many.`;
      }
      box.replaceChildren(
        h('div', { class: 'font-display text-lg font-bold text-ocean text-center', role: 'stair-amount', text: `Start with ${unitText(amount, top)}` }),
        adjuster('stair-amount', () => change(-1), () => change(1)), ...rows,
        ...(full ? [h('p', { class: 'text-sm font-bold text-slate-600 text-center', text: 'Every step down is × 10. The decimal point moves one place to the right.' })] : []));
    };
    const change = (by: number) => { amount = Math.min(5, Math.max(1, amount + by)); paint(false); ctx.sfx.tick(); if (sel > 0) speak(out.textContent!); };
    const topic = stage >= 3 ? chips(FAMILIES.map(f => FAMILY_NAME[f]), 'stair-fam', i => { fam = FAMILIES[i]; sel = 0; out.textContent = 'Tap a step to walk down!'; paint(false); }) : null;
    topic?.select(0);
    const more = stage >= 3 ? button('Show all steps', () => {
      full = !full; sel = 0; more!.textContent = full ? 'Show fewer steps' : 'Show all steps'; out.textContent = 'Tap a step to walk down!'; paint(false); ctx.sfx.tick();
    }, `${CHIP} self-center`, 'stair-all') : null;
    paint(false);
    cards.push(h('div', { class: `${CARD} border-violet-100` }, h('div', { class: TITLE, text: 'The measuring staircase' }),
      h('p', { class: 'text-sm font-bold text-slate-600 text-center', text: 'Big units are at the top. Tap a step to walk down. The units get smaller, so you need more of them.' }),
      topic?.el ?? null, box, more, out));
  }


  // The pop-up book scene comes first; the cards below keep teaching the rest of the round.
  const scene = sceneExplore(stage, ctx, speak);
  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, scene.el, ...cards);
  el.append(root);
  return { destroy: () => { scene.destroy(); root.remove(); } };
}


export const measureItEngine: ToyEngine<MeasureQuestion, string | null> = {
  meta: {
    id: 'measureIt', subject: 'math', strand: 'geometry', stages: [1, 2, 3], title: 'Measure It', icon: '📏',
    objective: {
      1: 'Use the words for length, mass and capacity (longer, heavier, holds more) and pick the tool to measure each.',
      2: 'Measure and draw lines with a ruler, read a scale, and know that mass is how much stuff and capacity is the most a container holds.',
      3: 'Estimate and measure in cm, m, km, g, kg, ml and l, choose the best unit and tool, and read scales.',
    },
  },
  explore,
  renderChallenge: (el, q, ctx) => gameChallenge(el, q, ctx, a => isRight(q, a)),
  describeAnswer: (_q, answer) => (answer === null ? 'nothing yet' : answer),
  async demonstrate(el, q, ctx) {
    const view = gameShow(el, q, ctx);
    if (ctx.autoRead) say(ctx, speakUnits(q.note));
    return view;
  },
};
