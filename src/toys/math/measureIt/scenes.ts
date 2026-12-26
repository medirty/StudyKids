// The three worlds of Measure It: Seesaw Park (grade 1), Workshop (grade 2), Market Kitchen (grade 3).
// Explore plays with them; Challenge asks a child to do something and shows what happens on Check.
import type { ChallengeView, ToyContext, View } from '../../../core/types';
import type { MeasureQuestion } from '../../../packs/math/measureIt';
import { button, h } from '../../../ui/dom';
import { ART } from './art';
import { createStage, type Piece, type Stage2D } from './stage';

const PLAIN = 'bg-white border-2 border-slate-300 text-slate-700 text-lg min-h-14 !px-2';
const row = (...kids: HTMLElement[]) => h('div', { class: 'grid grid-flow-col auto-cols-fr gap-2' }, ...kids);
const column = (...kids: HTMLElement[]) => h('div', { class: 'flex flex-col gap-2 w-full min-w-0' }, ...kids);

/** A button showing one of our drawings. */
function pictureButton(ch: string, label: string, onTap: () => void, role: string): HTMLButtonElement {
  const b = button(ART[ch] ? '' : ch, () => {
    // In Challenge the chosen picture stays marked.
    if (role === 'game-pick') for (const other of b.parentElement!.children) other.setAttribute('aria-pressed', String(other === b));
    onTap();
  }, `${PLAIN} !text-3xl`, role);
  if (ART[ch]) b.innerHTML = `<svg viewBox="-36 -74 72 78" class="w-full h-11" aria-hidden="true">${ART[ch]}</svg>`;
  b.setAttribute('aria-label', label);
  return b;
}

// ---------- shared props ----------
const THINGS: [string, string, number][] = [['🪶', 'a feather', 1], ['🍎', 'an apple', 2], ['🐕', 'a dog', 3], ['🚗', 'a car', 4], ['🐘', 'an elephant', 5]];
const thingNamed = (name: string) => THINGS.find(t => t[1] === name)!;
const bare = (name: string) => name.replace(/^(a|an) /, '');

function seesaw(st: Stage2D) {
  st.paper(st.el('path', { d: 'M200 196 L170 252 H230 Z', fill: '#1f5566' }));
  const beam = st.g(200, 196);
  st.paper(st.el('rect', { x: -140, y: -7, width: 280, height: 14, rx: 7, fill: '#8a5a34' }, beam));
  const left = st.g(-105, -12, beam), right = st.g(105, -12, beam);
  return {
    left, right,
    put(side: Piece, t?: [string, string, number]) {
      side.replaceChildren();
      if (!t) return;
      const i = st.g(0, 0, side);
      st.place(i, 0, -190);
      st.thing(t[0], 52, i);
      void st.go(i, 0, 0, { ms: 450, ease: 'cubic-bezier(.5,0,.9,.6)' }).then(() => st.play(i.firstElementChild!, [{ scale: '1.35 .65' }, { scale: '1 1' }], { duration: 260 }));
    },
    /** 1: the right side is down. -1: the left side is down. */
    tilt(d: number) { void st.go(beam, 200, 196, { r: d * 15, ms: 900, ease: 'cubic-bezier(.3,2,.4,1)' }); },
  };
}

/** A tank with a fish that floats on the water. */
function tank(st: Stage2D, x: number, y: number, height: number, max: number) {
  const stream = st.el('rect', { x: x + 34, y: y - 46, width: 8, height: 0, fill: '#38BDF8', rx: 4 });
  st.el('rect', { x, y, width: 76, height, fill: '#fff', rx: 10 });
  const water = st.el('rect', { x: x + 4, y: y + height - 3, width: 68, height: 0, fill: '#38BDF8', rx: 6, class: 'mi-water' });
  const fish = st.g(x + 38, y + height - 8), body = st.el('g', {}, fish);
  st.thing('🐠', 26, body);
  st.loop(body, [{ translate: '-16px 0' }, { translate: '16px 0' }], 1300);
  st.el('path', { d: `M${x} ${y - 4}V${y + height}H${x + 76}V${y - 4}`, fill: 'none', stroke: '#475569', 'stroke-width': 5, 'stroke-linejoin': 'round' });
  let now = 0;
  return (level: number) => {
    const up = level > now;
    now = level;
    const wh = (height - 6) * level / max;
    water.setAttribute('y', String(y + height - 3 - wh));
    water.setAttribute('height', String(wh));
    void st.go(fish, x + 38, y + height - 8 - Math.max(0, wh - 18), { ms: 600 });
    if (up) st.play(stream, [{ height: '0px' }, { height: `${height + 40 - wh}px`, offset: 0.4 }, { height: `${height + 40 - wh}px`, offset: 0.7 }, { height: '0px' }], { duration: 600 });
  };
}

/** `count` blocks in a row: a caterpillar (with a face) or a train (with wheels). */
function line(st: Stage2D, x: number, y: number, count: number, color: string, kind: 'worm' | 'train') {
  const w = st.g(x, y);
  for (let i = 0; i < count; i++) {
    const seg = st.g(i * 30, 0, w);
    st.paper(seg);
    if (kind === 'worm') {
      st.el('circle', { r: 17, fill: color }, seg);
      st.el('text', { y: 6, 'font-size': 16, fill: '#fff' }, seg, i + 1);
    } else {
      st.el('rect', { x: -14, y: -18, width: 28, height: 30, rx: 8, fill: color }, seg);
      for (const cx of [-7, 7]) st.el('circle', { cx, cy: 16, r: 6, fill: '#334155' }, seg);
    }
  }
  if (kind === 'worm') {
    const head = st.g(count * 30 + 4, -4, w);
    st.paper(head);
    st.el('circle', { r: 21, fill: color }, head);
    for (const cx of [-7, 7]) { st.el('circle', { cx, cy: -5, r: 6, fill: '#fff' }, head); st.el('circle', { cx: cx + 2, cy: -5, r: 3, fill: '#3a2a24' }, head); }
    st.el('path', { d: 'M-7 7 Q0 15 7 7', fill: 'none', stroke: '#3a2a24', 'stroke-width': 3 }, head);
  }
  return w;
}

const X0 = 40, CM = 26, cmx = (n: number) => X0 + n * CM;
function ruler(st: Stage2D, y: number) {
  st.paper(st.el('rect', { x: X0 - 14, y, width: 12 * CM + 28, height: 34, rx: 6, fill: '#ecd49a' }));
  return Array.from({ length: 13 }, (_, i) => {
    st.el('line', { x1: cmx(i), x2: cmx(i), y1: y, y2: y + 12, stroke: '#78350F', 'stroke-width': 2 });
    return st.el('text', { x: cmx(i), y: y + 29, 'font-size': 15, fill: '#78350F' }, st.svg, i);
  });
}

function kitchen(st: Stage2D) {
  st.el('rect', { width: 400, height: 300, fill: '#f5eedc' });
  st.piece('<path d="M14 250 V70 L60 36 L106 70 V250Z" fill="#ecd49a"/><rect x="36" y="80" width="48" height="48" rx="4" fill="#c9ecf7" stroke="#3a2a24" stroke-width="3"/><path d="M60 80 V128 M36 104 H84" stroke="#3a2a24" stroke-width="3"/>', 80);
  st.piece('<rect x="130" y="56" width="256" height="12" rx="3" fill="#8a5a34"/><path d="M150 56 v-30 h26 v30Z M196 56 v-22 h32 v22Z M330 56 v-34 h24 v34Z" fill="#d8423a" stroke="#3a2a24" stroke-width="2.5"/>', 220);
  st.piece('<path d="M-10 250 H410 V310 H-10Z" fill="#c9a88a"/>', 0);
  st.wash();
}

// ---------- Explore ----------
type Say = (text: string) => void;
const BIG: [string, number, number, string, string][] = [['1 kg', 1000, 100, 'g', '🍚'], ['1 l', 1000, 100, 'ml', '🧃'], ['1 m', 100, 10, 'cm', '🎀'], ['1 km', 1000, 100, 'm', '👣']];

/** Each builder draws one scene and returns the buttons under it. */
function parkTopic(st: Stage2D, topic: number, ctx: ToyContext, say: Say): HTMLElement {
  st.scenery('#c9ecf7', '#86c763');
  if (topic === 0) {
    const see = seesaw(st), pip = st.hohoAt(48, 268, 0.8);
    let on: [string, string, number][] = [];
    say('Drop two friends on the seesaw!');
    return row(...THINGS.map(t => pictureButton(t[0], bare(t[1]), async () => {
      if (on.length > 1) { on = []; see.put(see.left); see.put(see.right); see.tilt(0); }
      on.push(t);
      const k = on.length;
      see.put(k === 1 ? see.left : see.right, t);
      await st.wait(470);
      if (!st.alive() || on.length !== k) return;
      const [a, b] = on, d = b ? Math.sign(b[2] - a[2]) : -1;
      see.tilt(d); pip.mood('wow'); pip.jump(); ctx.sfx.tick();
      say(!b ? 'Down it goes! Add one more.' : d === 0 ? 'Same weight. It stays flat.' : `The ${bare((d > 0 ? b : a)[1])} is heavier!`);
    }, 'scene-pick')));
  }
  if (topic === 1) {
    const pip = st.hohoAt(360, 268, 0.8), n = [2, 4], colors = ['#16A34A', '#F59E0B'], ys = [150, 220];
    const worms = [0, 1].map(k => line(st, 40, ys[k], n[k], colors[k], 'worm'));
    let busy = false;
    say('Feed the caterpillars. Watch them grow!');
    const feed = (k: number) => async () => {
      if (n[k] > 8 || busy) return;
      busy = true;
      const leaf = st.g(330, -30);
      st.thing('🍃', 34, leaf);
      await st.go(leaf, 40 + n[k] * 30 + 4, ys[k], { r: 220, ms: 600, ease: 'ease-in' });
      if (!st.alive()) return;
      leaf.remove();
      n[k]++;
      worms[k].remove();
      worms[k] = line(st, 40, ys[k], n[k], colors[k], 'worm');
      busy = false;
      pip.jump(); ctx.sfx.tick();
      say(n[0] === n[1] ? 'Now they are the same length.' : `The ${n[0] > n[1] ? 'green' : 'orange'} one is longer.`);
    };
    return row(button('🍃 Green', () => { void feed(0)(); }, PLAIN, 'scene-pick'), button('🍃 Orange', () => { void feed(1)(); }, PLAIN, 'scene-pick'));
  }
  const set = tank(st, 162, 90, 160, 4), pip = st.hohoAt(322, 268, 0.9);
  let level = 0;
  say('Pour water. The fish wants to swim!');
  const pour = (d: number) => () => {
    level = Math.max(0, Math.min(4, level + d));
    set(level);
    pip.mood(level === 4 ? 'happy' : level ? 'wow' : 'calm');
    say(['Empty. The fish is waiting.', 'A little water.', 'Half full.', 'Nearly full.', 'Full! Swim, fish, swim!'][level]);
    ctx.sfx.tick();
    if (level === 4) st.win(200, 90, pip);
  };
  return row(button('⬆️ Tip out', pour(-1), PLAIN, 'scene-pick'), button('🚰 Pour', pour(1), PLAIN, 'scene-pick'));
}

function workshopTopic(st: Stage2D, ctx: ToyContext, say: Say): HTMLElement {
  st.scenery('#f5eedc', '#c9a88a');
  const nums = ruler(st, 214), pip = st.hohoAt(cmx(0), 208, 0.6);
  let thing: Piece | undefined, busy = false;
  say('Pick a thing. Hoho will walk along it.');
  const things: [string, number, string][] = [['crayon', 7, '#EF4444'], ['worm', 4, '#EC4899'], ['brush', 11, '#8B5CF6']];
  return row(...things.map(([name, len, color]) => button(name, async () => {
    if (busy) return;
    busy = true;
    thing?.remove();
    nums.forEach(t => t.setAttribute('fill', '#78350F'));
    const bar = thing = st.g(X0, -40);
    st.paper(st.el('rect', { width: len * CM, height: 26, rx: 13, fill: color }, bar));
    void st.go(pip, cmx(0), 130, { s: 0.6, ms: 300 });
    await st.go(bar, X0, 176, { ms: 500, ease: 'cubic-bezier(.3,1.4,.5,1)' });
    if (!st.alive()) return;
    say('Start at zero.');
    st.svg.append(pip);
    for (let i = 1; i <= len; i++) {
      await st.go(pip, cmx(i), 170, { s: 0.6, ms: 380 });
      if (!st.alive()) return;
      ctx.sfx.tick();
      nums[i].setAttribute('fill', '#DC2626');
      st.el('text', { x: (i - 0.5) * CM, y: 19, 'font-size': 15, fill: '#fff' }, bar, i);
    }
    st.win(cmx(len), 130, pip);
    say(`The ${name} is ${len} centimetres long.`);
    busy = false;
  }, PLAIN, 'scene-pick')));
}

function kitchenTopic(st: Stage2D, topic: number, ctx: ToyContext, say: Say): HTMLElement {
  kitchen(st);
  const [name, total, step, unit, ch] = BIG[topic];
  const big = st.g(70, 130), face = st.el('g', {}, big);
  st.el('circle', { r: 52, fill: '#fff', stroke: '#F97316', 'stroke-width': 5 }, face);
  st.el('text', { y: -4, 'font-size': 30 }, face, ch);
  st.el('text', { y: 30, 'font-size': 20 }, face, name);
  st.loop(face, [{ scale: '1' }, { scale: '1.05' }], 900);
  const slot = (i: number) => [170 + i % 5 * 46, 90 + Math.floor(i / 5) * 60];
  for (let i = 0; i < 10; i++) {
    const [x, y] = slot(i);
    st.el('rect', { x: x - 20, y: y - 22, width: 40, height: 44, rx: 8, fill: 'none', stroke: '#C2410C', 'stroke-width': 2, 'stroke-dasharray': '5 4' });
  }
  const count = st.el('text', { x: 262, y: 230, 'font-size': 30 }, st.svg, `0 ${unit}`), pip = st.hohoAt(70, 268, 0.8);
  let n = 0, busy = false;
  say(`Break ${name} into ten small parts. Tap!`);
  return row(button(`✂️ ${ch}`, async () => {
    if (n > 9 || busy) return;
    busy = true;
    const [x, y] = slot(n), p = st.g(70, 130);
    st.thing(ch, 30, p).setAttribute('transform', 'translate(0 10)');
    await st.go(p, x, y, { r: 360, ms: 450, ease: 'cubic-bezier(.3,0,.2,1)' });
    if (!st.alive()) return;
    n++;
    busy = false;
    count.textContent = `${n * step} ${unit}`;
    pip.jump(); ctx.sfx.tick();
    void st.go(big, 70, 130, { s: 1 - n * 0.06, ms: 250 });
    if (n === 10) {
      st.win(262, 140, pip);
      count.textContent = `${total} ${unit} = ${name}`;
      say(`Ten parts of ${step} make ${name} again!`);
    } else say(`${n * step} ${unit}`);
  }, `${PLAIN} !text-3xl`, 'scene-pick'));
}

/** The play card at the top of Explore. */
export function sceneExplore(stage: number, ctx: ToyContext, speak: (text: string) => void): { el: HTMLElement; destroy(): void } {
  const names = stage === 1 ? ['🐘 Heavy', '🐛 Long', '🐠 Holds'] : stage === 3 ? BIG.map(b => `${b[4]} ${b[0]}`) : [];
  const out = h('p', { class: 'text-center font-display font-bold text-lg min-h-14', role: 'scene-say' });
  out.setAttribute('aria-live', 'polite');
  const holder = h('div'), tools = h('div');
  let st: Stage2D | undefined;
  const tabs = names.map((n, i) => button(n, () => show(i), PLAIN, 'scene-topic'));
  function show(topic: number) {
    st?.destroy();
    const page = st = createStage();
    let ready = false; // the first line is shown, not spoken
    const say = (text: string) => { out.textContent = text; if (ready) speak(text); };
    holder.replaceChildren(page.root);
    tools.replaceChildren(stage === 1 ? parkTopic(page, topic, ctx, say) : stage === 2 ? workshopTopic(page, ctx, say) : kitchenTopic(page, topic, ctx, say));
    ready = true;
    tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === topic)));
  }
  show(0);
  const el = column(...(tabs.length ? [h('div', { class: 'grid grid-cols-2 sm:grid-flow-col sm:auto-cols-fr gap-2' }, ...tabs)] : []), holder, out, tools);
  return { el, destroy: () => st?.destroy() };
}

// ---------- Challenge ----------
interface Game {
  tools: HTMLElement;
  answer(): string | null;
  /** What happens in the scene on Check. */
  react(ok: boolean): Promise<void>;
  /** Puts the scene in the right state for "Show me". */
  solve(): void;
}

function seesawGame(st: Stage2D, q: MeasureQuestion, ctx: ToyContext): Game {
  st.scenery('#c9ecf7', '#86c763');
  const see = seesaw(st), pip = st.hohoAt(48, 268, 0.8);
  let pick: string | null = null;
  see.put(see.right, thingNamed(q.given!));
  see.tilt(1);
  const choose = (name: string) => { pick = name; see.put(see.left, thingNamed(name)); see.tilt(1); ctx.sfx.tick(); };
  return {
    tools: row(...q.options.map(o => pictureButton(thingNamed(o)[0], bare(o), () => choose(o), 'game-pick'))),
    answer: () => pick,
    async react(ok) {
      see.tilt(ok ? -1 : 1);
      await st.wait(600);
      if (!st.alive()) return;
      if (ok) st.win(300, 110, pip);
      else { pip.mood('hmm'); see.tilt(0.6); }
    },
    solve: () => { choose(q.target); see.tilt(-1); },
  };
}

function trainGame(st: Stage2D, q: MeasureQuestion, ctx: ToyContext): Game {
  st.scenery('#c9ecf7', '#86c763');
  const pip = st.hohoAt(360, 268, 0.8), other = parseInt(q.given!, 10);
  st.el('line', { x1: 40 + other * 30 - 8, x2: 40 + other * 30 - 8, y1: 90, y2: 250, stroke: '#475569', 'stroke-width': 3, 'stroke-dasharray': '6 6' });
  line(st, 40, 130, other, '#F59E0B', 'train');
  let n = 2, train = line(st, 40, 215, n, '#16A34A', 'train');
  const set = (v: number) => {
    n = Math.max(1, Math.min(9, v));
    train.remove();
    train = line(st, 40, 215, n, '#16A34A', 'train');
    ctx.sfx.tick();
  };
  return {
    tools: row(button('➖', () => set(n - 1), PLAIN, 'game-less'), button('➕ 🚃', () => set(n + 1), PLAIN, 'game-more')),
    answer: () => `${n} cars`,
    async react(ok) {
      await st.go(train, 40 + (ok ? 18 : 0), 215, { ms: 600, ease: 'ease-in-out' });
      if (!st.alive()) return;
      if (ok) st.win(240, 160, pip);
      else { pip.mood('hmm'); void st.go(train, 40, 215); }
    },
    solve: () => set(parseInt(q.target, 10)),
  };
}

function halfJugGame(st: Stage2D, q: MeasureQuestion, ctx: ToyContext): Game {
  st.scenery('#c9ecf7', '#86c763');
  const set = tank(st, 162, 90, 160, 4), pip = st.hohoAt(322, 268, 0.9);
  const WORDS = ['empty', 'a little water', 'half full', 'nearly full', 'full'];
  let level = 0;
  const pour = (v: number) => { level = Math.max(0, Math.min(4, v)); set(level); ctx.sfx.tick(); };
  return {
    tools: row(button('⬆️ Tip out', () => pour(level - 1), PLAIN, 'game-less'), button('🚰 Pour', () => pour(level + 1), PLAIN, 'game-more')),
    answer: () => WORDS[level],
    async react(ok) { if (ok) st.win(200, 110, pip); else pip.mood('hmm'); },
    solve: () => pour(WORDS.indexOf(q.target)),
  };
}

const TOOL_ART: Record<string, string> = { ruler: '📏', scales: '⚖️', jug: '🫗' };
const JOB_ART: Record<string, string> = { ruler: '🐢', scales: '🐈', jug: '🧃' };

function toolGame(st: Stage2D, q: MeasureQuestion, ctx: ToyContext): Game {
  st.scenery('#c9ecf7', '#86c763');
  const pip = st.hohoAt(90, 268, 1), target = st.g(280, 230), body = st.el('g', {}, target);
  st.thing(JOB_ART[q.target], 70, body);
  st.loop(body, [{ scale: '1 1' }, { scale: '1.04 .95' }], 800);
  let pick: string | null = null, tool: Piece | undefined;
  const choose = (name: string) => {
    pick = name;
    tool?.remove();
    tool = st.g(90, 230);
    st.thing(TOOL_ART[name], 54, tool);
    void st.go(tool, 185, 235, { ms: 500 });
    void st.go(target, 280, 230);
    pip.jump(); ctx.sfx.tick();
  };
  return {
    tools: row(...q.options.map(o => pictureButton(TOOL_ART[o], o, () => choose(o), 'game-pick'))),
    answer: () => pick,
    async react(ok) {
      if (!tool) return;
      await st.go(tool, ok ? 270 : 250, ok ? 240 : 210, { r: ok ? 0 : 30 });
      if (!st.alive()) return;
      if (ok) { void st.go(target, 280, 205); st.win(280, 160, pip); }
      else { pip.mood('hmm'); void st.go(tool, 185, 235); }
    },
    solve: () => { choose(q.target); void st.go(tool!, 270, 240); },
  };
}

function bridgeGame(st: Stage2D, q: MeasureQuestion, ctx: ToyContext): Game {
  const want = parseInt(q.target, 10);
  st.scenery('#c9ecf7', '#86c763');
  st.el('rect', { x: cmx(0), y: 190, width: 400, height: 110, fill: '#38BDF8' });
  st.el('rect', { x: 0, y: 178, width: X0, height: 122, fill: '#A16207' });
  // The far bank starts at the edge and only slides into place after the cut, so the gap does not give the answer.
  const bank = st.g(cmx(12), 0);
  st.el('rect', { x: 0, y: 178, width: 400, height: 122, fill: '#A16207' }, bank);
  st.thing('🐢', 34, st.g(18, 172, bank));
  ruler(st, 236);
  const pip = st.hohoAt(20, 178, 0.6);
  const plank = st.g(X0, 60), wood = st.el('rect', { width: 12 * CM, height: 18, rx: 5, fill: '#d9a25f', stroke: '#3a2a24', 'stroke-width': 2 }, plank);
  const saw = st.g(cmx(12), 62);
  st.thing('🪚', 34, saw);
  const slider = h('input', { class: 'w-full h-14 accent-emerald-700', role: 'game-saw' }) as HTMLInputElement;
  slider.type = 'range'; slider.min = '1'; slider.max = '12'; slider.value = '12';
  slider.setAttribute('aria-label', 'Move the saw');
  let run = 0, cut = false;
  const reset = () => {
    run++; // stops an animation that is still playing
    cut = false;
    wood.setAttribute('width', String(12 * CM));
    void st.go(plank, X0, 60); void st.go(bank, cmx(12), 0); void st.go(saw, cmx(Number(slider.value)), 62);
    void st.go(pip, 20, 178, { s: 0.6 });
    pip.mood('calm');
    slider.disabled = false;
  };
  slider.oninput = () => {
    if (cut) reset();
    void st.go(saw, cmx(Number(slider.value)), 62, { ms: 150, ease: 'ease-out' });
  };
  return {
    tools: slider,
    answer: () => `${slider.value} cm`,
    async react(ok) {
      if (cut) reset();
      const v = Number(slider.value), mine = ++run, on = () => st.alive() && mine === run;
      cut = true;
      slider.disabled = true;
      for (let i = 0; i < (ok ? 2 : 4); i++) await st.go(saw, cmx(v) + (i % 2 ? 6 : -6), 62 + i * 3, { ms: ok ? 60 : 90 });
      if (!on()) return;
      wood.setAttribute('width', String(v * CM));
      void st.go(saw, 430, 40, { r: 40 });
      await st.go(bank, cmx(ok ? v : want), 0, { ms: ok ? 200 : 500, ease: 'ease-in-out' });
      await st.go(plank, X0, 172, { ms: ok ? 200 : 500, ease: 'cubic-bezier(.4,0,.6,1)' });
      if (!on()) return;
      if (ok) {
        for (let i = 1; i <= 4; i++) await st.go(pip, X0 - 20 + i * (v * CM + 10) / 4, i % 2 ? 158 : 168, { s: 0.6, ms: 100 });
        if (on()) st.win(cmx(v), 130, pip);
        return;
      }
      pip.mood('hmm');
      if (v < want) {
        await st.go(pip, cmx(v), 172, { s: 0.6, ms: 500 });
        void st.go(plank, X0 + 10, 262, { r: 18, ms: 500, ease: 'ease-in' });
        await st.go(pip, cmx(v) + 14, 276, { s: 0.6, r: 60, ms: 500, ease: 'ease-in' });
        if (!on()) return;
        st.burst(cmx(v), 200, ['#9ad8f5', '#4fb3ea'], 14);
      }
      // The result stays on the page; moving the saw puts the plank back.
      slider.disabled = false;
    },
    solve: () => { slider.value = String(want); wood.setAttribute('width', String(want * CM)); st.place(bank, cmx(want), 0); st.place(plank, X0, 172); saw.remove(); },
  };
}

function pourGame(st: Stage2D, q: MeasureQuestion, ctx: ToyContext): Game {
  st.scenery('#c9ecf7', '#86c763');
  const set = tank(st, 150, 70, 180, 100), pip = st.hohoAt(322, 268, 0.9);
  for (const n of [0, 20, 40, 60, 80, 100]) {
    const y = 247 - 174 * n / 100;
    st.el('line', { x1: 228, x2: 240, y1: y, y2: y, stroke: '#3a2a24', 'stroke-width': 3 });
    st.el('text', { x: 260, y: y + 5, 'font-size': 14 }, st.svg, n);
  }
  let ml = 0;
  const pour = (v: number) => { ml = Math.max(0, Math.min(100, v)); set(ml); ctx.sfx.tick(); };
  return {
    tools: row(button('⬆️ Tip out', () => pour(ml - 10), PLAIN, 'game-less'), button('🚰 Pour', () => pour(ml + 10), PLAIN, 'game-more')),
    answer: () => `${ml} ml`,
    async react(ok) { if (ok) st.win(188, 90, pip); else pip.mood('hmm'); },
    solve: () => pour(parseInt(q.target, 10)),
  };
}

function orderGame(st: Stage2D, q: MeasureQuestion, ctx: ToyContext): Game {
  const { parts, unit, big, ch } = q.order!;
  kitchen(st);
  const guest = st.g(350, 215);
  st.thing('🐼', 60, guest);
  const bubble = st.g(300, 70);
  st.el('rect', { x: -90, y: -34, width: 180, height: 62, rx: 20, fill: '#fff' }, bubble);
  st.el('text', { y: 6, 'font-size': 18 }, bubble, `${ch} ${q.given}`);
  const pan = st.g(170, 210);
  st.el('rect', { x: -90, y: 0, width: 180, height: 12, rx: 6, fill: '#94A3B8' }, pan);
  st.el('rect', { x: 120, y: 222, width: 100, height: 30, rx: 8, fill: '#1f5566' });
  // The display stays covered until Check: adding up is the child's job.
  const screen = st.el('text', { x: 170, y: 244, 'font-size': 20, fill: '#fff' }, st.svg, '? ? ?');
  const pip = st.hohoAt(40, 268, 0.8);
  const label = (p: number) => p >= 1000 ? `1 ${big}` : `${p} ${unit}`;
  let on: number[] = [], items: Piece[] = [];
  const total = () => on.reduce((a, b) => a + b, 0);
  const draw = (drop: boolean) => {
    screen.textContent = '? ? ?';
    items.forEach(e => e.remove());
    items = on.map((p, i) => {
      const w = p >= 1000 ? 74 : p >= 250 ? 52 : 38, e = st.g(-64 + i % 4 * 44, -22 - Math.floor(i / 4) * 42, pan);
      st.paper(e);
      st.el('rect', { x: -w / 2 + 4, y: -18, width: w - 8, height: 40, rx: 10, fill: '#0F766E' }, e);
      st.el('text', { y: 7, 'font-size': 14, fill: '#fff' }, e, label(p));
      e.style.cursor = 'pointer';
      e.addEventListener('click', () => { on.splice(i, 1); draw(false); });
      return e;
    });
    const last = items.at(-1);
    if (drop && last) { const [x, y] = last._p; st.place(last, x, y - 220); void st.go(last, x, y, { ms: 420, ease: 'cubic-bezier(.5,0,.9,.6)' }); }
  };
  const add = (p: number) => { if (on.length >= 12) return; on.push(p); draw(true); ctx.sfx.tick(); };
  return {
    tools: column(row(...parts.map(p => button(`+ ${label(p)}`, () => add(p), PLAIN, 'game-pick'))),
      h('p', { class: 'text-center text-sm font-bold text-slate-500', text: 'Tap a weight on the tray to take it off.' })),
    answer: () => on.length ? `${total()} ${unit}` : null,
    async react(ok) {
      screen.textContent = `${total()} ${unit}`;
      if (ok) { void st.go(guest, 330, 205); st.win(300, 150, pip); }
      else { pip.mood('hmm'); void st.go(guest, 350, 215, { r: total() < parseInt(q.target, 10) ? -14 : 14 }); }
    },
    solve: () => {
      let left = parseInt(q.target, 10);
      on = [];
      for (const p of parts) while (left >= p) { on.push(p); left -= p; }
      draw(false);
      screen.textContent = q.target;
    },
  };
}

const GAMES: Partial<Record<MeasureQuestion['kind'], (st: Stage2D, q: MeasureQuestion, ctx: ToyContext) => Game>> = {
  seesaw: seesawGame, train: trainGame, halfJug: halfJugGame, toolGame, bridge: bridgeGame, pourMl: pourGame, order: orderGame,
};
export const isGame = (q: MeasureQuestion) => q.kind in GAMES;

function build(el: HTMLElement, q: MeasureQuestion, ctx: ToyContext) {
  const st = createStage(), game = GAMES[q.kind]!(st, q, ctx);
  const root = column(st.root, game.tools);
  root.classList.add('max-w-[640px]', 'mx-auto');
  el.append(root);
  return { game, destroy: () => { st.destroy(); root.remove(); } };
}

export function gameChallenge(el: HTMLElement, q: MeasureQuestion, ctx: ToyContext, ok: (answer: string | null) => boolean): ChallengeView<string | null> {
  let page = build(el, q, ctx);
  return {
    // Check calls this: the scene then shows what the child's answer does.
    getAnswer: () => {
      const a = page.game.answer();
      if (a !== null) void page.game.react(ok(a));
      return a;
    },
    hasAnswer: () => page.game.answer() !== null,
    reset: () => { page.destroy(); page = build(el, q, ctx); },
    destroy: () => page.destroy(),
  };
}

export function gameShow(el: HTMLElement, q: MeasureQuestion, ctx: ToyContext): View {
  const page = build(el, q, ctx);
  page.game.solve();
  el.querySelectorAll<HTMLButtonElement | HTMLInputElement>('button, input').forEach(b => { b.disabled = true; });
  return { destroy: page.destroy };
}
