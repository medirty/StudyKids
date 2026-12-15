import type { ChallengeView, ToyContext, ToyEngine, View } from '../../../core/types';
import type { clockPack, ClockAnswer, ClockQuestion } from '../../../packs/math/clock';
import { packOf } from '../../../core/contentPack';
import { correctRead24 } from './shared';
import { createChoiceCards } from '../../../ui/kit/choiceCards';
import { button, h } from '../../../ui/dom';
import { learnCard } from '../learnCard';
import { createClockFace, type ClockFace } from './face';
import { digital24, digitalTime, hour24, hourMinute, spokenDigital, spokenTime } from './time';

export type { ClockAnswer, ClockQuestion };

const LEARN: Partial<Record<number, string[]>> = {
  1: [
    'Short hand = hour. Long hand = minutes.',
    "O'clock: the long hand points up to 12.",
    'Half past: the long hand points down to 6.',
    'Tap Show me and watch the hands move.',
  ],
  2: [
    'Count the long hand in fives: 1 = 5, 2 = 10, 3 = 15.',
    'Long hand on 6 means 30 minutes.',
    'Digital clock: hour, then minutes, like 3:25.',
    'Show me reads a time and sets the hands.',
  ],
  3: [
    'Past: long hand on the right side, up to 30.',
    'To: long hand on the left side, after 30.',
    '15 past = quarter past. 15 to = quarter to.',
    'For "to", the short hand nears the next hour.',
  ],
};

// Large on wide screens so the hand hit lines (56 viewBox units) stay ≥ 48 CSS px.
const FACE_BOX = 'w-full max-w-[520px] aspect-square mx-auto';

function phraseOf(total: number): string {
  return spokenTime(total, false).phrase;
}

// In the side-by-side challenge layout, keep the whole face + legend within the viewport height.
const FACE_BOX_FIT = 'wide:max-w-[min(520px,calc(100dvh-280px))]';

function mountFace(el: HTMLElement, opts: { minutes: number; snap: number; zones: boolean; interactive: boolean; fit?: boolean; onChange?: (t: number, major: boolean) => void }) {
  const box = h('div', { class: opts.fit ? `${FACE_BOX} ${FACE_BOX_FIT}` : FACE_BOX });
  el.append(box);
  const face = createClockFace(box, opts);
  return { box, face };
}

function legend(): HTMLElement {
  const pill = (bar: string, colours: string, a: string, b: string) =>
    h('div', { class: `flex items-center gap-2 px-3 py-1 rounded-full border ${colours}` },
      h('span', { class: `${bar} rounded-full inline-block` }),
      h('span', {}, a, h('strong', { text: b })));
  return h('div', { class: 'flex flex-wrap items-center justify-center gap-3 mt-3 text-xs sm:text-sm font-bold' },
    pill('w-4 h-2.5 bg-coral', 'bg-red-50 border-red-200 text-red-700', 'Short hand = ', 'Hour'),
    pill('w-5 h-2 bg-ocean', 'bg-blue-50 border-blue-200 text-blue-700', 'Long hand = ', 'Minutes'));
}

function explore(el: HTMLElement, ctx: ToyContext): View {
  const stage1 = ctx.stage === 1;
  let useQuarter = false;
  let showDigital = true;
  const stage2 = ctx.stage === 2;
  let zones = !stage2; // grade 2 reads the long hand in 5s first; past and to zones come in at grade 3
  let snapOn = stage2;
  let dragged = false;
  let destroyed = false;

  const phraseEl = h('div', { class: 'font-display text-3xl sm:text-5xl font-bold text-slate-800 my-3 leading-tight break-words', role: 'phrase' });
  const hintEl = h('p', { class: 'text-sm sm:text-base font-bold text-emerald-700 bg-emerald-50 inline-block px-4 py-1.5 rounded-2xl mb-4', role: 'hint' });
  const digitalEl = h('span', { class: 'font-display text-xl sm:text-2xl font-bold text-slate-700 tracking-wider transition', role: 'digital' });
  const stage4 = ctx.stage === 4;
  const minuteEl = h('p', { class: 'text-sm font-bold text-slate-600 mt-1', role: 'minutes' });
  let afternoon = false;
  const digital24El = h('span', { class: 'font-display text-xl sm:text-2xl font-bold text-violet-700 tracking-wider', role: 'digital24' });
  const ampmBtn = button('', () => { afternoon = !afternoon; update(); }, 'bg-white border border-slate-300 text-slate-600 text-sm', 'ampm');

  const { face, box } = mountFace(h('div', { class: 'bg-white rounded-3xl border-4 border-amber-100 toy-card p-4 sm:p-6 w-full overflow-hidden' }), {
    minutes: 195, snap: stage2 ? 5 : 1, zones: !stage2, interactive: true,
    onChange: (_t, major) => { dragged = true; ctx.sfx.tick(major); update(); },
  });
  const faceCard = box.parentElement!;
  faceCard.append(legend());

  const current = () => face.getMinutes();
  function update() {
    const t = current();
    const s = spokenTime(t, useQuarter);
    phraseEl.textContent = s.phrase;
    hintEl.textContent = s.hint;
    hintEl.className = `text-sm sm:text-base font-bold inline-block px-4 py-1.5 rounded-2xl mb-4 ${
      s.zone === 'to' ? 'text-violet-700 bg-violet-50' : s.zone === 'past' ? 'text-emerald-700 bg-emerald-50' : 'text-sky-700 bg-sky-50'}`;
    digitalEl.textContent = digitalTime(t);
    const hm = hourMinute(t);
    if (stage2) {
      minuteEl.textContent = hm.minute % 5 === 0
        ? `Long hand on ${hm.minute / 5}: ${hm.minute / 5} × 5 = ${hm.minute} minutes`
        : `Between two numbers: ${hm.minute} minutes`;
    } else if (ctx.stage === 3) {
      minuteEl.textContent = hm.minute === 0 ? "On the hour: 0 minutes" : `${hm.minute} minutes past ${hm.hour12}  ·  ${60 - hm.minute} minutes to ${hm.nextHour12}`;
    }
    if (stage4) {
      digital24El.textContent = digital24(hour24(t, afternoon), hourMinute(t).minute);
      ampmBtn.textContent = afternoon ? '🌙 Afternoon' : '☀️ Morning';
    }
    quickLabels.forEach(([span, minute]) => { span.textContent = quickLabel(minute); });
  }
  const say = () => { void ctx.speech.speak(`It's ${spokenTime(current(), useQuarter).phrase}!`).catch(() => {}); };
  const setTo = (total: number) => { ctx.sfx.tick(true); void face.setMinutes(total, 250); update(); };

  // phrase card
  const speakBtn = button('🔊 Read Aloud', say, 'bg-amber-toy text-white text-base sm:text-lg', 'speak');
  speakBtn.setAttribute('aria-label', 'Read the time aloud');
  const digitalToggle = button('👁️ Hide', () => {
    showDigital = !showDigital;
    digitalEl.classList.toggle('blur-md', !showDigital);
    digitalToggle.textContent = showDigital ? '👁️ Hide' : '🙈 Show';
  }, 'bg-white border border-slate-300 text-slate-600 text-sm', 'digital-toggle');
  const phraseHead = h('div', { class: 'flex items-center justify-between gap-2 flex-wrap mb-2' },
    h('span', { class: 'text-xs font-extrabold uppercase tracking-wider text-slate-400', text: 'How we say it' }));
  if (!stage1 && !stage2) {
    const pt = button('', () => { useQuarter = !useQuarter; ptLabel(); update(); }, 'bg-amber-100 text-amber-800 text-xs', 'phrase-toggle');
    const ptLabel = () => { pt.textContent = `Style: ${useQuarter ? 'quarter past / to' : '15 past / 15 to'} 🔄`; };
    ptLabel();
    phraseHead.append(pt);
  }
  const phraseCard = h('div', { class: 'bg-white rounded-3xl p-5 sm:p-6 border-4 border-sky-100 toy-card text-center' },
    phraseHead, phraseEl, hintEl, ...(ctx.stage === 2 || ctx.stage === 3 ? [minuteEl] : []),
    h('div', { class: 'flex flex-wrap items-center justify-center gap-3 pt-3 border-t-2 border-slate-100' },
      speakBtn,
      h('div', { class: 'flex items-center gap-2 bg-slate-100 px-3 py-1 rounded-2xl border-2 border-slate-200' }, digitalEl, digitalToggle),
      ...(stage4 ? [h('div', { class: 'flex items-center gap-2 bg-violet-50 px-3 py-1 rounded-2xl border-2 border-violet-200' }, digital24El, ampmBtn)] : [])));

  // quick jump
  const quickLabels: [HTMLElement, number][] = [];
  const quickLabel = (m: number) => m === 0 ? "O'clock" : m === 30 ? 'Half past' : m === 15 ? (useQuarter ? 'Quarter past' : '15 past') : (useQuarter ? 'Quarter to' : '15 to');
  const jumpTo = (minute: number) => {
    const block = Math.floor(hourMinute(current()).normalized / 60);
    setTo(block * 60 + minute);
  };
  const jumpStyles: Record<number, string> = {
    0: 'bg-slate-100 text-slate-800 border-slate-200',
    15: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    30: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    45: 'bg-violet-100 text-violet-900 border-violet-300',
  };
  const jumpGrid = h('div', { class: `grid gap-2.5 mb-3 grid-cols-2` });
  for (const m of stage1 ? [0, 30] : [0, 15, 30, 45]) {
    const label = h('span', { text: quickLabel(m) });
    quickLabels.push([label, m]);
    const b = button('', () => jumpTo(m), `${jumpStyles[m]} border-2 text-sm sm:text-base`, 'jump');
    b.append(label, ` (:${String(m).padStart(2, '0')})`);
    jumpGrid.append(b);
  }
  const stepRow = h('div', { class: 'grid grid-cols-3 gap-2.5' },
    button('⏪ -5', () => setTo(current() - 5), 'bg-sky-100 text-sky-900 border-2 border-sky-200 text-sm sm:text-base', 'minus5'),
    button('+5 ⏩', () => setTo(current() + 5), 'bg-sky-100 text-sky-900 border-2 border-sky-200 text-sm sm:text-base', 'plus5'),
    button('🎲 Random', () => setTo(Math.floor(Math.random() * 12) * 60 + (stage1 ? Math.floor(Math.random() * 2) * 30 : Math.floor(Math.random() * 12) * 5)), 'bg-coral text-white text-sm sm:text-base !px-2 whitespace-nowrap', 'random'));
  const quickCard = h('div', { class: 'bg-white rounded-3xl p-5 border-4 border-emerald-100 toy-card' },
    h('h3', { class: 'font-display text-lg font-bold text-slate-700 mb-3', text: '🎯 Quick Jump (Try These!)' }),
    jumpGrid, stepRow);

  const controls: HTMLElement[] = [];
  if (!stage1 && !stage2) {
    const zt = button('', () => { zones = !zones; face.setZones(zones); label(); }, 'bg-white border-2 border-slate-200 text-sm', 'zone-toggle');
    const st = button('', () => { snapOn = !snapOn; face.setSnap(snapOn ? 5 : 1); label(); }, 'bg-white border-2 border-slate-200 text-sm', 'snap-toggle');
    const label = () => {
      zt.textContent = `🎨 Past / To zones: ${zones ? 'ON' : 'OFF'}`;
      st.textContent = `🧲 Snap to 5: ${snapOn ? 'ON' : 'OFF'}`;
    };
    label();
    controls.push(h('div', { class: 'flex flex-wrap justify-center gap-2 mt-3' }, zt, st));
  }
  faceCard.append(...controls);

  const root = h('div', { class: 'grid grid-cols-1 lg:grid-cols-2 gap-4 w-full items-start min-w-0' },
    faceCard,
    h('div', { class: 'flex flex-col gap-4 min-w-0' }, phraseCard, quickCard, ...(LEARN[ctx.stage] ? [learnCard(LEARN[ctx.stage]!, showMeCard(ctx))] : [])));
  el.append(root);

  // Speak the phrase once a drag finishes, when auto-read is on.
  const onUp = () => {
    if (!dragged) return;
    dragged = false;
    if (ctx.autoRead && !destroyed) say();
  };
  window.addEventListener('pointerup', onUp);
  update();

  return {
    destroy() {
      destroyed = true;
      window.removeEventListener('pointerup', onUp);
      face.destroy();
      root.remove();
    },
  };
}

/** Explore "Show me": plays the Challenge reveal on a fresh sample, then says how to set the hands. */
function showMeCard(ctx: ToyContext): HTMLElement {
  const stageBox = h('div', { class: 'w-full min-w-0 flex flex-col items-center gap-2', role: 'showme-stage' });
  let view: View | null = null;
  let run = 0;
  let turn = 0;
  let samples = packOf<typeof clockPack>(ctx).generateQuestions(ctx.stage, 4, Math.random);
  const play = () => {
    ctx.sfx.tick();
    const mine = ++run;
    view?.destroy(); view = null;
    stageBox.replaceChildren();
    if (turn > 0 && turn % samples.length === 0) samples = packOf<typeof clockPack>(ctx).generateQuestions(ctx.stage, 4, Math.random);
    const q = samples[turn++ % samples.length];
    stageBox.append(h('p', { class: 'font-display text-lg font-bold text-slate-700 text-center', text: q.prompt }));
    void clockEngine.demonstrate!(stageBox, q, ctx).then(v => {
      if (mine !== run) { v.destroy(); return; }
      view = v;
      stageBox.append(h('p', { class: 'text-center font-display text-base font-bold text-emerald-700', role: 'demo-result', text: packOf<typeof clockPack>(ctx).explain(q, q.target).how }));
    });
  };
  return h('div', { class: 'bg-white rounded-3xl p-3 border-4 border-emerald-100 toy-card flex flex-col items-center gap-2 w-full', role: 'showme-card' },
    h('span', { class: 'text-xs font-extrabold uppercase tracking-wider text-slate-400', text: 'Watch how it works' }),
    button('▶️ Show me', play, 'bg-emerald-100 text-emerald-900 border-2 border-emerald-200 text-base', 'showme'),
    stageBox);
}

function renderRead24(el: HTMLElement, q: Extract<ClockQuestion, { kind: 'read24' }>, ctx: ToyContext, interactive: boolean): ChallengeView<ClockAnswer> {
  const { box, face } = mountFace(el, { minutes: q.target, snap: 1, zones: false, interactive: false, fit: true });
  const badge = h('div', { class: 'text-center text-2xl font-bold my-2', role: 'ampm-badge', text: q.pm ? '🌙 Afternoon / evening' : '☀️ Morning' });
  const host = h('div', { class: 'mt-2' });
  el.append(badge, host);
  const cards = createChoiceCards(host, { options: q.options.map(o => ({ id: o, label: o })), onSelect: () => ctx.sfx.tick() });
  if (!interactive) { cards.setLocked(true); cards.highlight(correctRead24(q), 'correct'); }
  return {
    getAnswer: () => cards.selected() ?? '',
    reset: () => cards.reset(),
    destroy: () => { cards.destroy(); face.destroy(); box.remove(); badge.remove(); host.remove(); },
  };
}

function renderChallenge(el: HTMLElement, q: ClockQuestion, ctx: ToyContext): ChallengeView<ClockAnswer> {
  if (q.kind === 'read24') return renderRead24(el, q, ctx, true);
  const snap = ctx.stage === 1 ? 30 : 5;
  const { box, face } = mountFace(el, {
    minutes: 0, snap, zones: false, interactive: true, fit: true,
    onChange: (_t, major) => ctx.sfx.tick(major),
  });
  const leg = legend();
  el.append(leg);
  return {
    getAnswer: () => face.getMinutes(),
    reset: () => { void face.setMinutes(0, 250); },
    destroy: () => { face.destroy(); box.remove(); leg.remove(); },
  };
}

export const clockEngine: ToyEngine<ClockQuestion, ClockAnswer> = {
  meta: {
    id: 'clock', subject: 'math', strand: 'geometry', stages: [1, 2, 3, 4], title: 'Tick-Tock Time', icon: '🕒',
    objective: {
      1: "Read and show o'clock and half past.",
      2: 'Read and show time to five minutes on analogue and digital clocks.',
      3: 'Read and show time to five minutes, past and to, on analogue and 12-hour digital clocks.',
      4: 'Read and show time on 12-hour and 24-hour clocks.',
    },
  },
  explore,
  renderChallenge,
  describeAnswer: (q, answer) => q.kind === 'read24' ? `You chose ${answer || 'nothing'}` : `${digitalTime(Number(answer))} (${phraseOf(Number(answer))})`,
  async demonstrate(el, q, ctx) {
    if (q.kind === 'read24') {
      const v = renderRead24(el, q, ctx, false);
      if (ctx.autoRead) void ctx.speech.speak(`It's ${spokenDigital(hour24(q.target, q.pm), q.target % 60, true)}!`).catch(() => {});
      return v;
    }
    const { box, face } = mountFace(el, { minutes: 0, snap: 1, zones: true, interactive: false, fit: true });
    const view: View = { destroy: () => { face.destroy(); box.remove(); } };
    await face.setMinutes(q.target, 1500);
    if (!box.isConnected) return view; // removed (self or any ancestor) mid-way: stay silent
    if (ctx.autoRead) void ctx.speech.speak(`It's ${phraseOf(q.target)}!`).catch(() => {});
    return view;
  },
};

