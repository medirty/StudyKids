// Cut-paper drawings for Question Quest (approved mockup phase2-questionquest-popup.html). Centred on 0,0.
import { L, friend } from '../../math/measureIt/art';
import { C, CLOUD, DOOR, DROP, FISH, INK, P, line } from '../whoseView/art';

const eye = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="4.8" fill="${INK}"/><circle cx="${x + 1.2}" cy="${y - 1.8}" r="1.5" fill="#fff"/>`;

export const card = (w: number, h: number, fill = '#fffdf7', r = 16) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${L}/>`;

export const BEE = C(-8, -14, 11, '#c9ecf7') + C(10, -14, 11, '#c9ecf7') + `<ellipse rx="22" ry="15" fill="#ffcf3f" ${L}/>` + line('M-3 -14 V14 M9 -13 V13', INK, 5) + eye(-13, -3);
export const MOON = P('M8 -26 C-30 -30 -36 26 8 26 C-10 12 -10 -12 8 -26Z', '#ffe27a') + line('M22 -12 v8 m-4 -4 h8 M26 12 v6 m-3 -3 h6', '#e8a013', 3);
export const BREAD = P('M-28 20 V-2 Q-38 -26 -10 -24 Q0 -32 14 -24 Q38 -24 28 -2 V20Z', '#e0a45c') + line('M-12 -12 l6 10 M4 -14 l6 10', '#fffdf7', 3);
export const TREE = P('M-6 28 V2 H6 V28Z', '#8a5a34') + C(-13, -4, 15, '#62c24c') + C(13, -4, 15, '#62c24c') + C(0, -18, 18, '#62c24c');
export const DUCK = `<ellipse cy="8" rx="24" ry="15" fill="#ffcf3f" ${L}/>` + C(14, -12, 13, '#ffcf3f') + P('M25 -12 L38 -8 L25 -4Z', '#ff8a3c') + eye(17, -15) + line('M-12 6 q8 9 18 0');
export const COW = P('M-20 -16 q-10 -14 2 -18 M20 -16 q10 -14 -2 -18', 'none') + C(0, 0, 24, '#fffdf7') + `<ellipse cx="-11" cy="-10" rx="9" ry="7" fill="#6b5648"/><ellipse cy="12" rx="16" ry="11" fill="#ffb3c1" ${L}/>` + eye(-9, -4) + eye(9, -4) + C(-6, 12, 2, INK) + C(6, 12, 2, INK);
export const MILK = P('M-14 -16 H14 L11 24 H-11Z', '#c9ecf7') + P('M-13 -4 H13 L11 22 H-11Z', '#fffdf7');
export const BASKET = P('M-28 0 H28 L20 22 H-20Z', '#c98b52') + line('M-24 8 H24 M-10 0 V22 M10 0 V22') + `<text x="18" y="-8" font-size="22" fill="${INK}">z z</text>`;
export const SNOW = C(0, 8, 15, '#fffdf7') + C(0, -13, 10, '#fffdf7') + eye(-4, -15) + eye(4, -15) + P('M0 -12 L12 -9 L0 -7Z', '#ff8a3c') + line('M-22 -22 h8 m-4 -4 v8 M18 -2 h8 m-4 -4 v8', '#4fb3ea');
export const TICK = C(0, 0, 20, '#62c24c') + line('M-9 0 l6 7 l12 -14', '#fffdf7', 5);

const RAIN = `<g transform="translate(0 -8)">${CLOUD}</g>` + [-18, 0, 18].map(x => `<g transform="translate(${x} 18) scale(.7)">${DROP}</g>`).join('');
const BIRD = `<ellipse cy="4" rx="22" ry="17" fill="#4fb3ea" ${L}/>` + C(12, -12, 12, '#4fb3ea') + P('M22 -13 L34 -9 L22 -5Z', '#ffcf3f') + P('M-20 4 L-34 -8 L-30 12Z', '#3a8fc4') + P('M-12 2 Q2 -8 10 6 Q0 18 -12 2Z', '#c9ecf7') + eye(14, -15) + line('M-4 21 v8 M8 21 v8', '#c9780a', 4);
const SEA = `<g transform="translate(-4 -10) scale(.9)">${FISH}</g>` + P('M-34 8 q8 -9 17 0 t17 0 t17 0 t17 0 V26 H-34Z', '#4fb3ea');
const SCHOOL = DOOR + line('M0 -30 V-40') + P('M0 -40 H12 L0 -34Z', '#4fb3ea');
const MARKET = P('M-26 -8 V26 H26 V-8Z', '#f6e3bd') + P('M-32 -8 L-24 -28 H24 L32 -8 Q24 2 16 -8 Q8 2 0 -8 Q-8 2 -16 -8 Q-24 2 -32 -8Z', '#e8413a') + C(-12, 14, 7, '#e8413a') + C(2, 16, 7, '#ffcf3f') + C(15, 13, 7, '#62c24c');

/** One picture per topic in the pack. */
export const TOPIC_ART: Record<string, string> = {
  dogs: `<g transform="translate(0 28)">${friend('Dog', 'calm', 0.3)}</g>`,
  bees: BEE, rain: RAIN, trees: TREE, 'the moon': MOON, bread: BREAD, birds: BIRD, 'the sea': SEA, school: SCHOOL, markets: MARKET,
};
