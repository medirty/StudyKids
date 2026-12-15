import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { measureItPack, MeasureQuestion, ScaleView } from '../../../packs/math/measureIt';
import { packOf } from '../../../core/contentPack';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { button, h } from '../../../ui/dom';
import { learnCard } from '../learnCard';
import {
  CONVERT, DEFINE, DEFINE1, EMOJI, FAMILIES, FAMILY_NAME, FULL_STAIRS, LADDERS, MASS_PAIRS, STAIRS, TOOLS, TOOL_EMOJI, UNIT_NAME, UNIT_RULE, cap, compareWords, fmtVal, scalesForStage, speakUnits, thingsForStage, withNames,
  type Family, type Step, type Unit,
} from './words';

export type { MeasureQuestion };

const LEARN: Record<number, string[]> = {
  1: [
    'Length is how long or tall. The pencil is longer than the rubber.',
    'Mass is how heavy. A book is heavier than a feather.',
    'Capacity is how much a container holds: empty, half full or full.',
    'Use a ruler for length, scales for mass, a jug for capacity.',
    'Careful: big does not always mean heavy. A big balloon is lighter than a small stone.',
  ],
  2: [
    'Start at 0 on the ruler. See where the line stops.',
    'Example: a pencil from 0 to 12 is 12 centimetres.',
    'On a scale, find one small step. Count the steps. Steps of 2, three steps is 6.',
    'Half of a 10 litre bucket is 5 litres.',
  ],
  3: [
    '1 metre = 100 centimetres. 1 kilometre = 1000 metres. 1 kilogram = 1000 grams. 1 litre = 1000 millilitres.',
    'Small units for small things. Big units for big things.',
    'Compare in the same unit. 2 metres is 200 centimetres. 200 > 150, so 2 metres is longer.',
    'A thermometer is a scale for hot and cold.',
    'Careful: read the unit. 500 grams is not 500 kilograms.',
  ],
};

const say = (ctx: ToyContext, text: string) => { void ctx.speech.speak(text).catch(() => {}); };
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const noArticle = (s: string) => s.replace(/^(a|an) /, '');

const CARD = 'bg-white rounded-3xl p-3 border-4 toy-card flex flex-col gap-2 min-w-0';
const TITLE = 'text-xs font-extrabold uppercase tracking-wider text-slate-400';
const CHIP = 'bg-white border-2 border-slate-300 text-slate-700 !px-3 !min-h-10 text-sm';
const OUT = 'font-display text-base font-bold text-ocean text-center min-h-8';
const FILL = { blue: 'bg-sky-400', amber: 'bg-amber-400', rose: 'bg-rose-400' };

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

/** A scale with small ticks and numbers. With `value`, a bar fills from 0 up to it. */
function scaleEl(s: ScaleView): HTMLElement {
  const n = Math.round(s.max / s.step);
  const marks: HTMLElement[] = [];
  for (let i = 0; i <= n; i++) {
    const left = `${(i / n) * 100}%`, labelled = i % s.labelEvery === 0;
    marks.push(h('div', { class: `absolute top-0 w-0.5 -translate-x-1/2 bg-slate-500 ${labelled ? 'h-4' : 'h-2.5'}`, style: { left } }));
    if (labelled) marks.push(h('div', { class: 'absolute top-4 -translate-x-1/2 text-[10px] font-extrabold text-slate-600', role: 'scale-num', style: { left }, text: String(i * s.step) }));
  }
  const fill = s.value === undefined ? null
    : h('div', { class: `absolute left-0 top-0 h-full rounded-r-lg ${FILL[s.color]}`, role: 'scale-fill', style: { width: `${(s.value / s.max) * 100}%` } });
  return h('div', { class: 'w-full px-5 min-w-0', role: 'scale' },
    h('div', { class: 'relative h-8 rounded-lg bg-slate-100 border-2 border-slate-300' }, fill),
    h('div', { class: 'relative h-9' }, ...marks),
    h('div', { class: 'text-center text-xs font-extrabold text-slate-400', text: s.unit }));
}

/** A jug filled to `frac` (0 to 1). */
function jugEl(frac: number): HTMLElement {
  return h('div', { class: 'mx-auto w-20 h-24 relative overflow-hidden rounded-b-2xl border-4 border-slate-400 bg-white', role: 'jug' },
    h('div', { class: 'absolute bottom-0 w-full bg-sky-400', style: { height: `${frac * 100}%` } }));
}

function explore(el: HTMLElement, ctx: ToyContext): View {
  const stage = ctx.stage;
  const cards: (HTMLElement | null)[] = [];
  const speak = (t: string) => { if (ctx.autoRead) say(ctx, speakUnits(t)); };
  const outEl = (role: string, text = '') => { const o = h('div', { class: OUT, role, text }); o.setAttribute('aria-live', 'polite'); return o; };
  const adjuster = (role: string, onDown: () => void, onUp: () => void) => h('div', { class: 'flex justify-center gap-3' },
    button('−', onDown, 'bg-sky-100 text-sky-900 border-2 border-sky-200 text-2xl !px-0', `${role}-down`),
    button('+', onUp, 'bg-sky-100 text-sky-900 border-2 border-sky-200 text-2xl !px-0', `${role}-up`));

  // Grades 1-2: compare things, family by family.
  if (stage <= 2) {
    let fam: Family = 'length';
    const intro = outEl('ladder-intro', 'First pick: length, mass or capacity?');
    const bar = h('div', { class: 'h-4 rounded-full bg-ocean transition-all', role: 'ladder-bar', style: { width: '0%' } });
    const out = outEl('ladder-verdict');
    const itemsBox = h('div', { class: 'w-full' });
    const pics = h('div', { class: 'flex items-end justify-center gap-2 min-h-14', role: 'ladder-pics' });
    const paintItems = () => {
      intro.textContent = stage === 1 ? DEFINE1[fam] : DEFINE[fam];
      pics.replaceChildren();
      out.textContent = 'Now tap something!';
      const list = LADDERS[fam], w = compareWords(fam, stage);
      const paintPics = (sel: number) => pics.replaceChildren(...list.map((it, i) => h('span', {
        class: `leading-none rounded-xl p-1 ${i === sel ? 'bg-sky-100 ring-2 ring-ocean' : ''}`, style: { fontSize: `${1.2 + i * 0.35}rem` }, text: EMOJI[it],
      })));
      paintPics(-1);
      const c = chips(list.map(noArticle), 'ladder-chip', i => {
        paintPics(i);
        bar.style.width = `${((i + 1) / list.length) * 100}%`;
        const parts: string[] = [];
        if (i > 0) parts.push(`${cap(list[i])} ${w.nHi} ${list[i - 1]}`);
        if (i < list.length - 1) parts.push(`${i > 0 ? 'it' : cap(list[i])} ${w.nLo} ${list[i + 1]}`);
        out.textContent = `${parts.join(' and ')}.${stage === 2 ? ` ${DEFINE[fam]}` : ''}`;
        ctx.sfx.tick(); speak(out.textContent);
      });
      itemsBox.replaceChildren(c.el);
      bar.style.width = '0%';
    };
    const famChips = chips(FAMILIES.map(f => FAMILY_NAME[f]), 'fam-chip', i => { fam = FAMILIES[i]; paintItems(); ctx.sfx.tick(); speak(intro.textContent!); });
    cards.push(h('div', { class: `${CARD} border-sky-100` }, h('div', { class: TITLE, text: stage === 1 ? 'Longer, heavier, holds more' : 'Length, mass and capacity' }),
      famChips.el, intro, itemsBox, pics, h('div', { class: 'w-full rounded-full bg-slate-100' }, bar), out));
  }

  // Grade 1: how full is the jug.
  if (stage === 1) {
    const box = h('div', { class: 'w-full' });
    const out = outEl('jug-verdict', 'Tap one!');
    const levels = [{ f: 0, word: 'empty' }, { f: 0.5, word: 'half full' }, { f: 1, word: 'full' }];
    const c = chips(levels.map(l => cap(l.word)), 'jug-chip', i => {
      box.replaceChildren(jugEl(levels[i].f));
      out.textContent = `The jug is ${levels[i].word}.`;
      ctx.sfx.tick(); speak(out.textContent);
    });
    box.append(jugEl(0.5));
    cards.push(h('div', { class: `${CARD} border-emerald-100` }, h('div', { class: TITLE, text: 'How full is the jug?' }), c.el, box, out));
  }

  // Grades 1 and 3: which tool.
  if (stage === 1 || stage === 3) {
    const tools = TOOLS.filter(t => stage >= 3 || t.tool !== 'thermometer');
    const out = outEl('tool-verdict', 'Tap a tool!');
    const big = h('div', { class: 'text-5xl text-center leading-none', role: 'tool-pic', text: '🔧' });
    const c = chips(tools.map(t => cap(t.tool)), 'tool-chip', i => {
      big.textContent = TOOL_EMOJI[tools[i].tool];
      out.textContent = `${tools[i].does} For example: ${tools[i].jobs[0]}.`;
      ctx.sfx.tick(); speak(out.textContent);
    });
    cards.push(h('div', { class: `${CARD} border-rose-100` }, h('div', { class: TITLE, text: 'Which tool?' }), c.el, big, out));
  }

  // Grade 2: a ruler. Start at 0 and see where the line stops.
  if (stage === 2) {
    let v = 7;
    const box = h('div', { class: 'w-full' });
    const out = outEl('ruler-verdict');
    const paint = () => {
      box.replaceChildren(scaleEl({ unit: 'cm', max: 12, step: 1, labelEvery: 1, color: 'amber', value: v }));
      out.textContent = `The line starts at 0 and stops at ${v}. It is ${withNames(`${v} cm`)} long. To draw a ${withNames(`${v} cm`)} line, start at 0 and stop at ${v}.`;
    };
    const change = (by: number) => { v = Math.min(12, Math.max(1, v + by)); paint(); ctx.sfx.tick(); speak(out.textContent!); };
    paint();
    cards.push(h('div', { class: `${CARD} border-amber-100` }, h('div', { class: TITLE, text: 'Ruler: measure and draw' }), box, adjuster('ruler', () => change(-1), () => change(1)), out));
  }

  // Grades 2-3: read a scale.
  if (stage >= 2) {
    // Grade 2: the ruler already has its own card, so this one reads the jug.
    const defs = scalesForStage(stage).filter(x => stage >= 3 || x.id !== 'ruler');
    let d = defs[0], k = 3;
    const box = h('div', { class: 'w-full' });
    const out = outEl('scale-verdict');
    const paint = () => {
      const v = k * d.step;
      box.replaceChildren(scaleEl({ unit: d.unit, max: d.max, step: d.step, labelEvery: d.labelEvery, color: d.color, value: v }));
      out.textContent = `Each small step is ${withNames(fmtVal(d.step, d.unit))}. The bar reaches ${withNames(fmtVal(v, d.unit))}.`;
    };
    const spokenAnswer = () => `The bar reaches ${withNames(fmtVal(k * d.step, d.unit))}.`;
    const change = (by: number) => { k = Math.min(d.max / d.step, Math.max(1, k + by)); paint(); ctx.sfx.tick(); speak(spokenAnswer()); };
    const c = chips(defs.map(x => x.name), 'scale-chip', i => { d = defs[i]; k = 3; paint(); ctx.sfx.tick(); speak(spokenAnswer()); });
    c.select(0); paint();
    cards.push(h('div', { class: `${CARD} border-sky-100` }, h('div', { class: TITLE, text: stage === 2 ? 'Read the jug scale' : 'Read a scale' }), defs.length > 1 ? c.el : null, box, adjuster('scale', () => change(-1), () => change(1)), out));
  }

  // Grade 2: mass is stuff, capacity is the most it can hold.
  if (stage === 2) {
    const out = outEl('mass-verdict', 'Tap a pair!');
    const seesaw = h('div', { class: 'flex justify-center gap-10 min-h-24 items-start', role: 'mass-pics' });
    const side = (emoji: string, label: string, low: boolean) => h('div', { class: `flex flex-col items-center transition-all ${low ? 'mt-8' : ''}` },
      h('span', { class: 'text-4xl leading-none', text: emoji }), h('span', { class: 'text-xs font-extrabold text-slate-500', text: label }));
    const c = chips(MASS_PAIRS.map(p => `${noArticle(p.light)} or ${noArticle(p.heavy)}`), 'mass-chip', i => {
      const p = MASS_PAIRS[i];
      seesaw.replaceChildren(side(EMOJI[p.light], 'less mass', false), side(EMOJI[p.heavy], 'more mass', true));
      out.textContent = `Mass is how much stuff is inside. ${cap(p.heavy)} has more mass than ${p.light}.`;
      ctx.sfx.tick(); speak(out.textContent);
    });
    cards.push(h('div', { class: `${CARD} border-emerald-100` }, h('div', { class: TITLE, text: 'Mass: how much stuff?' }), c.el, seesaw, out));

    let size = 400, half = false;
    const box = h('div', { class: 'w-full' });
    const out2 = outEl('cap-verdict');
    const paint = () => {
      box.replaceChildren(jugEl(half ? 0.5 : 1));
      out2.textContent = half ? `Half of ${size} is ${size / 2}. Half full is ${withNames(`${size / 2} ml`)}.` : `The jug is full. Its capacity is ${withNames(`${size} ml`)}: the most it can hold.`;
    };
    const sizes = [200, 400, 600, 1000];
    const sizeChips = chips(sizes.map(s => `${s} ml`), 'cap-size', i => { size = sizes[i]; paint(); ctx.sfx.tick(); speak(out2.textContent!); });
    const stateChips = chips(['Full', 'Half full'], 'cap-state', i => { half = i === 1; paint(); ctx.sfx.tick(); speak(out2.textContent!); });
    sizeChips.select(1); stateChips.select(0); paint();
    cards.push(h('div', { class: `${CARD} border-rose-100` }, h('div', { class: TITLE, text: 'Capacity: the most it can hold' }), sizeChips.el, stateChips.el, box, out2));
  }

  // Grades 2-3: how big is it? Number and unit.
  if (stage >= 2) {
    const fams = FAMILIES.filter(f => thingsForStage(stage).some(t => t.fam === f));
    let fam = fams[0];
    const intro = outEl('thing-intro', fams.length > 1 ? 'First pick: length, mass or capacity?' : '');
    const box = h('div', { class: 'w-full' });
    const out = outEl('thing-verdict');
    const pic = h('div', { class: 'text-5xl text-center leading-none', role: 'thing-pic', text: '🤔' });
    const paintItems = () => {
      intro.textContent = `${DEFINE[fam]} ${UNIT_RULE[fam]}`;
      const items = thingsForStage(stage).filter(t => t.fam === fam);
      box.replaceChildren(chips(items.map(t => cap(t.q.replace(/^how (long|tall|heavy|far|much) /, ''))), 'thing-chip', i => {
        const t = items[i];
        pic.textContent = t.e;
        out.textContent = `${cap(t.q)}: about ${withNames(fmtVal(t.v, t.u))}. ${UNIT_RULE[fam]}`;
        ctx.sfx.tick(); speak(out.textContent);
      }).el);
      pic.textContent = '🤔'; out.textContent = 'Now tap something!';
    };
    if (fams.length === 1) paintItems();
    cards.push(h('div', { class: `${CARD} border-amber-100` }, h('div', { class: TITLE, text: 'How big is it?' }),
      fams.length > 1 ? chips(fams.map(f => FAMILY_NAME[f]), 'thing-fam', i => { fam = fams[i]; paintItems(); ctx.sfx.tick(); speak(intro.textContent!); }).el : null, intro, box, pic, out));
  }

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


  // Grade 3: how many small units in a big unit.
  if (stage === 3) {
    const out = outEl('conv-verdict', 'Tap a unit!');
    const c = chips(CONVERT.map(x => `1 ${x.big}`), 'conv-chip', i => {
      const x = CONVERT[i];
      out.textContent = [1, 2, 3].map(n => withNames(`${n} ${x.big}`) + ` = ${withNames(`${n * x.n} ${x.small}`)}`).join('. ') + '.';
      ctx.sfx.tick(); speak(out.textContent);
    });
    cards.push(h('div', { class: `${CARD} border-emerald-100` }, h('div', { class: TITLE, text: 'Big units and small units' }), c.el, out,
      h('p', { class: 'text-sm font-bold text-slate-600 text-center', text: 'To compare, change both to the same unit. 2 m = 200 cm, so 2 m is more than 150 cm.' })));
  }

  const root = h('div', { class: 'flex flex-col gap-4 w-full min-w-0 max-w-[640px] mx-auto' }, ...cards, LEARN[stage] ? learnCard(LEARN[stage], showMeCard(ctx)) : null);
  el.append(root);
  return { destroy: () => root.remove() };
}

/** Explore "Show me": plays the Challenge reveal on a fresh sample, then says how to work it out. */
function showMeCard(ctx: ToyContext): HTMLElement {
  const stageBox = h('div', { class: 'w-full min-w-0 flex flex-col items-center gap-2', role: 'showme-stage' });
  let view: View | null = null;
  let run = 0;
  let turn = 0;
  let samples = packOf<typeof measureItPack>(ctx).generateQuestions(ctx.stage, 4, Math.random);
  const play = () => {
    ctx.sfx.tick();
    const mine = ++run;
    view?.destroy(); view = null;
    stageBox.replaceChildren();
    if (turn > 0 && turn % samples.length === 0) samples = packOf<typeof measureItPack>(ctx).generateQuestions(ctx.stage, 4, Math.random);
    const q = samples[turn++ % samples.length];
    stageBox.append(h('p', { class: 'font-display text-lg font-bold text-slate-700 text-center', text: q.prompt }));
    void measureItEngine.demonstrate!(stageBox, q, ctx).then(v => {
      if (mine !== run) { v.destroy(); return; }
      view = v;
      const how = packOf<typeof measureItPack>(ctx).explain(q, q.target).how;
      stageBox.append(h('p', { class: 'text-center font-display text-base font-bold text-emerald-700', role: 'demo-result', text: how }));
      if (ctx.autoRead) say(ctx, speakUnits(how));
    });
  };
  return h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-emerald-100 toy-card flex flex-col items-center gap-2 w-full', role: 'showme-card' },
    h('span', { class: 'text-xs font-extrabold uppercase tracking-wider text-slate-400', text: 'Watch how it works' }),
    button('▶️ Show me', play, 'bg-emerald-100 text-emerald-900 border-2 border-emerald-200 text-base', 'showme'),
    stageBox);
}

function renderBody(el: HTMLElement, q: MeasureQuestion): { root: HTMLElement; box: HTMLElement } {
  const box = h('div', { class: 'w-full min-w-0' });
  const root = h('div', { class: 'flex flex-col items-center gap-4 w-full min-w-0 max-w-[640px] mx-auto' },
    q.scale ? scaleEl(q.scale) : null, q.jug !== undefined ? jugEl(q.jug) : null, box);
  el.append(root);
  return { root, box };
}

function renderChallenge(el: HTMLElement, q: MeasureQuestion, ctx: ToyContext): ChallengeView<string | null> {
  const { root, box } = renderBody(el, q);
  const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })), onSelect: () => ctx.sfx.tick() });
  return { getAnswer: () => cards.selected(), reset: () => cards.reset(), destroy: () => root.remove() };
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
  renderChallenge,
  describeAnswer: (_q, answer) => (answer === null ? 'nothing yet' : answer),
  async demonstrate(el, q, ctx) {
    const { root, box } = renderBody(el, q);
    const cards = createChoiceCards(box, { options: q.options.map(o => ({ id: o, label: o })) });
    cards.setLocked(true);
    const view: View = { destroy: () => root.remove() };
    await sleep(400);
    if (!root.isConnected) return view;
    cards.highlight(q.target, 'correct');
    ctx.sfx.tick();
    if (ctx.autoRead) say(ctx, `This one: ${q.target}.`);
    await sleep(800);
    return view;
  },
};
