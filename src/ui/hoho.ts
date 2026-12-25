// Hoho the owl, the companion character. All drawings live only here so they can be replaced later.
import { h } from './dom';

export type HohoPose = 'happy' | 'think' | 'hint';

const R = 'stroke-linecap="round" stroke-linejoin="round"';
const WING = `fill="#4C3FA6" stroke="#4C3FA6" stroke-width="5" ${R}`;
const path = (d: string, attrs: string) => `<path d="${d}" ${attrs}/>`;

const belly = [[79, 156], [107, 156], [93, 170], [79, 182], [107, 182]]
  .map(([x, y]) => path(`M${x} ${y}q7 8 14 0`, `fill="none" stroke="#B9A8F0" stroke-width="3.5" ${R}`)).join('');
const eye = (x: number, y = 89) =>
  `<circle cx="${x}" cy="${y}" r="16" fill="#2B2118"/><circle cx="${x + 5.6}" cy="${y - 6}" r="5.8" fill="#fff"/><circle cx="${x - 5.6}" cy="${y + 6.4}" r="2.6" fill="#fff"/>`;
const wink = path('M110 91q16 -20.8 32 0', `fill="none" stroke="#2B2118" stroke-width="5" ${R}`);
const openBeak = path('M90 130q10 12 20 0z', `fill="#2B2118" stroke="#2B2118" stroke-width="3" ${R}`);
const chinWing = path('M50 112Q22 150 52 184Q64 150 66 120z', WING);

const POSES: Record<HohoPose, string> = {
  happy: eye(74) + eye(126) + openBeak
    + path('M46 134Q2 130 6 90Q38 94 56 140z', WING) + path('M154 134Q198 130 194 90Q162 94 144 140z', WING),
  think: eye(77, 86) + eye(129, 86)
    + chinWing + path('M150 118Q182 168 108 150Q112 132 134 134z', WING),
  hint: eye(74) + wink
    + chinWing + path('M148 124Q196 110 178 52Q150 76 140 108z', WING),
};

const feet = [68, 112].map(x => path(`M${x} 204q2 -10 10 -10t10 10`, `fill="none" stroke="#F59E0B" stroke-width="7" ${R}`)).join('');

function markup(pose: HohoPose, width: number): string {
  return `<svg width="${width}" height="${Math.round(width * 1.08)}" viewBox="0 0 200 216" role="img" aria-label="Hoho the owl">`
    + '<ellipse cx="100" cy="207" rx="52" ry="7" fill="rgba(43,33,24,.12)"/>'
    + path('M42 62L40 16L78 40Q100 34 122 40L160 16L158 62C172 92 166 158 144 182Q124 202 100 202T56 182C34 158 28 92 42 62z', 'fill="#6D5BD0"')
    + '<ellipse cx="100" cy="162" rx="38" ry="34" fill="#F4ECFF"/>' + belly
    + '<circle cx="72" cy="88" r="31" fill="#F4ECFF"/><circle cx="128" cy="88" r="31" fill="#F4ECFF"/>'
    + path('M90 108q10 -6 20 0l-10 17z', `fill="#F59E0B" stroke="#F59E0B" stroke-width="4" ${R}`)
    + POSES[pose] + feet + '</svg>';
}

/** Hoho as an element, with a small hop when he appears. */
export function hoho(pose: HohoPose = 'happy', width = 84): HTMLElement {
  const box = h('span', { class: 'hoho shrink-0 flex', attrs: { 'data-pose': pose } });
  box.innerHTML = markup(pose, width); // constants from this app only
  return box;
}
