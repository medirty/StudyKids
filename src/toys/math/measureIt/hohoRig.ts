// Hoho as a jointed paper puppet. Poses from docs/superpowers/mockups/phase2-hoho-gerak.html:
// comic poses drawn smoothly (every screen frame), and no limb is ever stretched, the joint slides instead.
import { HOHO } from './art';

/** Angles in degrees. A positive aL / negative aR swings the wing out; oL / oR slide a shoulder outward. */
const REST = { y: 0, sx: 1, sy: 1, sway: 0, head: 0, hx: 0, hy: 0, look: 0, aL: 0, aR: 0, oL: 0, oR: 0, fL: 0, fR: 0, arms: 'calm', armsR: '', front: '', face: 'calm' };
type Pose = typeof REST;
type Key = Partial<Pose> & { t: number };
const NUM = ['y', 'sx', 'sy', 'sway', 'head', 'hx', 'hy', 'look', 'aL', 'aR', 'oL', 'oR', 'fL', 'fR'] as const;

/** How Hoho stands while a mood lasts. */
const BASE: Record<string, Partial<Pose>> = {
  calm: {},
  wow: { face: 'wow' },
  happy: { face: 'happy', arms: 'happy', front: 'LR', aL: -30, aR: 30, oL: 22, oR: 22 },
  hmm: { face: 'hmm', arms: 'hmm', front: 'R', head: -14, look: -4 },
};

const WAVE: Key[] = [
  { t: 0 }, { t: .16, head: 5, sway: -7, aL: -18, sy: .96, sx: 1.03 },
  ...[[.36, -6], [.58, -34], [.8, -6], [1.02, -34], [1.24, -8]].map(([t, a]) => {
    const up = a > -15;
    return { t, sway: up ? 12 : -5, head: up ? 8 : -3, hx: up ? 6 : 1, hy: up ? -4 : 2, sy: up ? 1.04 : .96, sx: up ? .98 : 1.03,
      y: up ? -7 : 0, fL: up ? -9 : 0, fR: up ? 0 : -5, arms: 'happy', armsR: 'calm', aL: a, aR: up ? -14 : 4, oL: up ? 14 : 8, front: 'L', face: 'happy' };
  }),
  { t: 1.46, sway: -4, aL: -6, head: -3 }, { t: 1.62, sway: 2 }, { t: 1.78 },
];

const UP = { arms: 'happy', face: 'happy', front: 'LR', oL: 22, oR: 22 };
const CHEER: Key[] = [
  { t: 0 }, { t: .2, sy: .82, sx: 1.14, hy: 8, aL: -10, aR: 10 },
  { t: .38, ...UP, y: -54, sy: 1.1, sx: .93, aL: -30, aR: 30, fL: -9, fR: -9, hy: -5 },
  { t: .55, ...UP, y: -60, aL: -16, aR: 16, head: -6, fL: -12, fR: -4 },
  { t: .74, ...UP, sy: .84, sx: 1.14, hy: 9, aL: -40, aR: 40 },
  { t: .92, ...UP, y: -24, sy: 1.05, aL: -18, aR: 18, head: 6 },
  { t: 1.1, sy: .91, sx: 1.07, face: 'happy' },
  { t: 1.3 },
];

const PUZZLED: Key[] = [
  { t: 0 }, { t: .18, head: 6, sy: .97, look: 3 },
  { t: .42, head: -19, hy: 3, look: -5 },
  { t: .56, head: -15, aR: 9, look: -5 }, { t: .7, head: -15, aR: -7, look: 4 }, { t: .84, head: -15, aR: 9, look: 4 },
  { t: 1.1 },
];

const ease = (u: number) => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2;
function poseAt(keys: Pose[], times: number[], t: number): Pose {
  let i = 0;
  while (i < keys.length - 2 && t > times[i + 1]) i++;
  const a = keys[i], b = keys[i + 1], u = ease(Math.min(1, Math.max(0, (t - times[i]) / (times[i + 1] - times[i]))));
  const p = { ...(u < .5 ? a : b) };
  for (const n of NUM) p[n] = a[n] + (b[n] - a[n]) * u;
  return p;
}

/** Builds the puppet inside `root`. With `calm` (reduced motion) it only changes pose. */
export function hohoRig(root: SVGElement, calm: boolean, alive: () => boolean) {
  root.innerHTML = `<g data-j="all"><g data-j="footL">${HOHO.foot(80)}</g><g data-j="footR">${HOHO.foot(120)}</g><g data-j="upper">${HOHO.torso()}`
    + `<g data-j="backL"></g><g data-j="backR"></g><g data-j="head">${HOHO.head()}<g data-j="face"></g></g><g data-j="frontL"></g><g data-j="frontR"></g></g></g>`;
  const part = (name: string) => root.querySelector(`[data-j="${name}"]`)!;
  const [all, upper, head, face, footL, footR, backL, backR, frontL, frontR] =
    ['all', 'upper', 'head', 'face', 'footL', 'footR', 'backL', 'backR', 'frontL', 'frontR'].map(part);
  const drawn = new Map<Element, string>();
  const fill = (e: Element, key: string, markup: () => string) => { if (drawn.get(e) !== key) { e.innerHTML = markup(); drawn.set(e, key); } };

  let shown: Pose;
  function draw(p: Pose) {
    shown = p;
    all.setAttribute('transform', `translate(100 ${207 + p.y}) scale(${p.sx} ${p.sy}) translate(-100 -207)`);
    upper.setAttribute('transform', `rotate(${p.sway} 100 200)`);
    head.setAttribute('transform', `translate(${p.hx} ${p.hy}) rotate(${p.head} 100 146)`);
    face.setAttribute('transform', `translate(${p.look} 0)`);
    fill(face, p.face, () => HOHO.face(p.face));
    footL.setAttribute('transform', `translate(0 ${p.fL})`);
    footR.setAttribute('transform', `translate(0 ${p.fR})`);
    const wings = [
      { side: 0, arms: p.arms, back: backL, front: frontL, move: `translate(${-p.oL} ${-p.oL * .45}) rotate(${p.aL} 78 156)` },
      { side: 1, arms: p.armsR || p.arms, back: backR, front: frontR, move: `translate(${p.oR} ${-p.oR * .45}) rotate(${p.aR} 122 156)` },
    ];
    for (const w of wings) {
      const inFront = p.front.includes('LR'[w.side]);
      for (const [layer, on] of [[w.front, inFront], [w.back, !inFront]] as const) {
        fill(layer, on ? w.arms : '', () => on ? HOHO.arms(w.arms)[w.side] : '');
        layer.setAttribute('transform', w.move);
      }
    }
  }

  let mood = 'calm', action: { keys: Pose[]; times: number[]; start: number } | null = null, idleFrom = performance.now();
  const base = (): Pose => ({ ...REST, ...BASE[mood] });
  // Every movement starts from the pose on screen, so nothing ever snaps.
  const act = (keys: Key[]) => {
    const to = base();
    action = { keys: keys.map(({ t: _, ...k }, i) => i ? { ...to, ...k } : shown), times: keys.map(k => k.t), start: performance.now() };
  };

  draw(base());
  if (!calm) {
    act(WAVE); // he waves when the page opens
    const frame = () => {
      if (!alive()) return;
      const now = performance.now();
      if (action) {
        const t = (now - action.start) / 1000;
        draw(poseAt(action.keys, action.times, t));
        if (t > action.times[action.times.length - 1]) { action = null; idleFrom = now; }
      } else { // breathing, starting from the resting pose
        const p = base(), b = Math.sin((now - idleFrom) / 1000 * 3.2);
        draw({ ...p, sy: 1 + b * .018, sx: 1 - b * .012, hy: p.hy + b * -1.4, aL: p.aL + b * 3, aR: p.aR - b * 3 });
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  return {
    mood(m: string) {
      const changed = m !== mood;
      mood = m;
      if (calm) draw(base());
      else act(changed && m === 'hmm' ? PUZZLED : [{ t: 0 }, { t: .25 }]);
    },
    jump() { if (!calm) act(CHEER); },
  };
}
