// Cut-paper drawings for Whose View? (approved mockup phase2-whoseview-popup.html).
// People and things for Challenge are keyed by the words in the question, so no pack is bundled.
import { L, friend } from '../../math/measureIt/art';

export const INK = '#3a2a24';
export const P = (d: string, fill: string, extra = '') => `<path d="${d}" fill="${fill}" ${L} ${extra}/>`;
export const C = (x: number, y: number, r: number, fill: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${L}/>`;
export const line = (d: string, c = INK, w = 2.5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const at = (x: number, y: number, k: number, markup: string) => `<g transform="translate(${x} ${y}) scale(${k})">${markup}</g>`;
const eye = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="4.8" fill="${INK}"/><circle cx="${x + 1.2}" cy="${y - 1.8}" r="1.5" fill="#fff"/>`;

// ---------- things, centred on 0,0 ----------
export const CLOUD = P('M-34 8 Q-48 2 -42 -14 Q-38 -28 -20 -22 Q-8 -38 10 -26 Q32 -32 34 -12 Q46 2 28 10Z', '#c9d3da');
export const DROP = P('M0 -12 Q10 2 7 7 Q4 12 0 12 Q-4 12 -7 7 Q-10 2 0 -12Z', '#4fb3ea');
export const HEART = P('M0 12 C-22 -4 -8 -20 0 -7 C8 -20 22 -4 0 12Z', '#e8413a');
export const SPROUT = line('M0 14 V-6', '#4f8f46', 4) + P('M0 -4 Q-20 -2 -18 -18 Q0 -20 0 -4Z', '#62c24c') + P('M0 -6 Q2 -24 20 -22 Q20 -6 0 -6Z', '#62c24c') + P('M-16 14 H16 V20 H-16Z', '#8a5a34');
export const KITE = P('M0 -24 L16 -2 L0 16 L-16 -2Z', '#e8413a') + line('M0 -24 V16 M-16 -2 H16') + line('M0 16 q-10 8 0 14 q8 6 -2 12');
export const PUDDLE = `<ellipse rx="34" ry="8" fill="#8fd0ee" ${L}/>`;
export const BELL = P('M-24 10 Q-14 4 -16 -16 Q-14 -34 0 -34 Q14 -34 16 -16 Q14 4 24 10Z', '#ffcf3f') + C(0, 16, 6, '#c9780a');
export const JAG = line('M-20 -12 L-10 0 L-20 12 M0 -16 L10 0 L0 16 M20 -12 L30 0 L20 12', '#d8423a', 4);
export const DOOR = P('M-20 18 V-10 L0 -26 L20 -10 V18Z', '#f6e3bd') + P('M-7 18 V0 H7 V18Z', '#d8423a') + P('M-25 -8 L0 -30 L25 -8', 'none');
export const CRY = C(0, 0, 17, '#f6cfa6') + line('M-10 -5 l6 3 l-6 3 M10 -5 l-6 3 l6 3') + `<ellipse cy="9" rx="5" ry="6" fill="#8a2a2a"/>` + at(-19, 6, 0.6, DROP) + at(19, 6, 0.6, DROP);
const CROWN = P('M-16 8 L-20 -12 L-8 -2 L0 -16 L8 -2 L20 -12 L16 8Z', '#ffcf3f');
export const SWING = line('M-36 36 L-24 -36 H24 L36 36', '#8a5a34', 5);
export const SEAT = line('M-10 -36 V8 M10 -36 V8') + P('M-16 8 H16 V15 H-16Z', '#d8423a');
export const SPIDER = (() => {
  let s = '';
  for (let i = 0; i < 4; i++) { const y = -12 + i * 9; s += line(`M-10 ${y} q-14 ${-12 + i * 4} -26 ${-2 + i * 5} M10 ${y} q14 ${-12 + i * 4} 26 ${-2 + i * 5}`, INK, 3.5); }
  return s + C(0, 4, 17, '#6b5648') + C(0, -16, 11, '#6b5648') + eye(-4, -18) + eye(4, -18);
})();
export const BROC = P('M-8 26 L-5 0 H5 L8 26Z', '#9fd57a') + C(-15, -2, 13, '#4f8f46') + C(15, -2, 13, '#4f8f46') + C(0, -14, 17, '#4f8f46');
export const SUN = C(0, 0, 17, '#ffcf3f') + line('M0 -23 V-30 M0 23 V30 M-23 0 H-30 M23 0 H30 M-16 -16 L-21 -21 M16 -16 L21 -21 M-16 16 L-21 21 M16 16 L21 21', '#e8a013', 4);
export const POT = P('M-16 0 H16 L11 22 H-11Z', '#c96b42');
export const LEAFY = (up: boolean) => line(up ? 'M0 0 V-34' : 'M0 0 Q2 -24 20 -22', '#4f8f46', 4)
  + (up ? P('M0 -20 Q-22 -16 -22 -34 Q-2 -36 0 -20Z', '#62c24c') + P('M0 -30 Q0 -50 22 -48 Q24 -30 0 -30Z', '#62c24c') : P('M20 -22 Q34 -14 24 2 Q14 -8 20 -22Z', '#c9b84a'));
export const LENS = line('M12 12 L32 34', '#8a5a34', 10) + C(-4, -4, 23, '#c9ecf7');
export const THOUGHT = P('M-28 8 Q-44 4 -36 -10 Q-36 -28 -14 -24 Q-2 -40 16 -26 Q38 -28 36 -8 Q46 8 24 12 Q6 24 -10 14 Q-22 20 -28 8Z', '#fffdf7') + C(-24, 26, 5, '#fffdf7') + C(-34, 36, 3, '#fffdf7') + HEART;
export const POOL = P('M-24 -8 H24 L18 16 H-18Z', '#4fb3ea') + line('M-16 2 q6 -6 12 0 t12 0 t12 0', '#fffdf7') + line('M12 -16 V0 M22 -16 V0 M12 -10 H22');
export const RING = `<ellipse rx="20" ry="9" fill="none" stroke="#e8413a" stroke-width="8"/>`;
export const CHAIR = line('M-20 -20 V30 M-20 6 H18 V30', '#8a5a34', 6);
const ROAD = P('M-10 -18 H10 L22 18 H-22Z', '#6b7280') + line('M0 -14 V-6 M0 2 V12', '#ffcf3f', 4);
const HAMMER = line('M-14 16 L8 -6', '#8a5a34', 7) + P('M-2 -18 L20 4 L12 12 L-10 -10Z', '#c9d3da');
const PLAY = P('M-26 24 L-12 -20 H4 V24', 'none') + P('M4 -20 Q28 -14 26 24 H16 Q18 -2 4 -8Z', '#ffcf3f') + line('M-22 12 H4 M-17 -4 H4');
const CATBODY = `<ellipse rx="26" ry="14" fill="#f6b45e" ${L}/>` + line('M-24 -4 q-14 -2 -10 -20', '#d98a34', 6) + P('M12 -18 L12 -34 L22 -26Z M36 -18 L36 -34 L26 -26Z', '#f6b45e') + C(24, -14, 14, '#f9c27a') + eye(19, -16) + eye(29, -16);
const CAT4 = line('M-20 6 V22 M-10 8 V22 M10 8 V22 M20 6 V22', '#d98a34', 6) + CATBODY;
const WEEK = P('M-32 -20 H32 V22 H-32Z', '#fffdf7') + P('M-32 -20 H32 V-8 H-32Z', '#d8423a') + [0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${-28 + (i % 4) * 15}" y="${-3 + (i > 3 ? 13 : 0)}" width="11" height="9" rx="2" fill="#4fb3ea"/>`).join('');
const BUCKET = (fill: string) => P('M-18 -8 H18 L13 22 H-13Z', fill) + line('M-18 -8 Q0 -30 18 -8') + P('M-18 -8 Q0 -16 18 -8 Q0 0 -18 -8Z', fill);
export const FISH = P('M10 0 L26 -12 V12Z', '#ffcf3f') + `<ellipse rx="17" ry="12" fill="#ff8a3c" ${L}/>` + eye(-7, -3);
const GOAT = line('M-12 8 V22 M10 8 V22') + `<ellipse rx="20" ry="13" fill="#fffdf7" ${L}/>` + C(18, -10, 11, '#fffdf7') + line('M14 -20 q-6 -10 -12 -6 M24 -20 q4 -10 10 -8', '#8a5a34', 4) + eye(21, -11) + line('M20 1 v8');
export const BOAT = P('M-26 4 H26 L16 18 H-16Z', '#c98b52') + P('M0 4 V-24 L20 -2 H0', '#fffdf7');
const SNOWMAN = C(0, 8, 15, '#fffdf7') + C(0, -13, 10, '#fffdf7') + eye(-4, -15) + eye(4, -15) + P('M0 -12 L12 -9 L0 -7Z', '#ff8a3c');
const SNOW = SNOWMAN + line('M-22 -22 h8 m-4 -4 v8 M18 -2 h8 m-4 -4 v8', '#4fb3ea');
export const BIKE = C(-18, 4, 13, '#fffdf7') + C(18, 4, 13, '#fffdf7') + line('M-18 4 L-4 -14 H12 L18 4 M-4 -14 L4 4 H-18 M12 -14 L10 -22 H18');
export const TAPW = P('M-22 -20 H2 Q12 -20 12 -8 H2 V-12 H-22Z', '#c9d3da') + line('M-10 -20 V-28 M-16 -28 H-4') + P('M-2 2 H16 L13 22 H1Z', '#c9ecf7');
const MEAL = C(-14, -14, 8, '#f6cfa6') + C(14, -14, 8, '#f6cfa6') + C(0, -20, 8, '#f6cfa6') + P('M-26 2 H26 V8 H-26Z', '#c98b52') + line('M-18 8 V22 M18 8 V22', '#8a5a34', 4) + P('M-10 2 Q0 -12 10 2Z', '#ffcf3f');
const SCHOOL = DOOR + line('M0 -30 V-40') + P('M0 -40 H12 L0 -34Z', '#4fb3ea');
const BALL = C(0, 0, 16, '#fffdf7') + P('M0 -7 L7 -2 L4 6 H-4 L-7 -2Z', INK);
const BASKET = P('M-18 -4 H18 L13 18 H-13Z', '#c98b52') + line('M-14 -4 Q0 -28 14 -4', '#8a5a34', 4) + P('M-18 -4 Q0 -14 18 -4Z', '#e8413a');
const BUS = P('M-28 -18 H26 Q30 -18 30 -12 V12 H-28Z', '#ffb02e') + P('M-22 -12 H-8 V0 H-22Z M-2 -12 H12 V0 H-2Z', '#c9ecf7') + C(-16, 13, 7, INK) + C(16, 13, 7, INK);
const FLAKE = line('M0 -16 V16 M-14 -8 L14 8 M-14 8 L14 -8', '#4fb3ea', 4);
const BURST = line('M0 -6 V-22 M0 6 V22 M-6 0 H-22 M6 0 H22', '#e8413a', 4) + line('M-5 -5 L-15 -15 M5 -5 L15 -15 M-5 5 L-15 15 M5 5 L15 15', '#8b6fd0', 4) + C(0, 0, 4, '#ffcf3f');
const ROCKET = P('M0 -24 C14 -14 12 4 7 14 H-7 C-12 4 -14 -14 0 -24Z', '#e8413a') + P('M-7 14 L-16 20 V6Z M7 14 L16 20 V6Z', '#ffcf3f');
const RINGS = `<ellipse rx="22" ry="11" fill="none" stroke="#e8413a" stroke-width="9"/><ellipse rx="22" ry="11" fill="none" stroke="#fffdf7" stroke-width="9" stroke-dasharray="9 14"/>`;
const ICE = P('M-16 -10 L-4 -18 H18 V8 L6 18 H-16Z', '#c9ecf7') + line('M-16 -10 H6 V18 M6 -10 L18 -18');
const CANDY = C(0, -4, 12, '#ff8fb0') + line('M0 8 V22', '#8a5a34', 4) + line('M-7 -6 q7 -7 14 0', '#fffdf7', 3);
const BEE = `<ellipse cx="-4" cy="-13" rx="7" ry="10" fill="#d8f1ff" ${L}/><ellipse cx="9" cy="-13" rx="7" ry="10" fill="#d8f1ff" ${L}/><ellipse rx="16" ry="12" fill="#ffd23f" ${L}/>` + line('M1 -11 V11 M9 -9 V9', INK, 4) + eye(-9, -2);
const HIVE = P('M-20 18 Q-22 -22 0 -22 Q22 -22 20 18Z', '#e8b04a') + line('M-18 -6 H18 M-20 6 H20') + C(0, 12, 5, INK);
const FLOWER = line('M0 24 V4', '#4f8f46', 4) + [0, 1, 2, 3, 4].map(i => C(Math.round(Math.cos(i * 1.257) * 9), Math.round(Math.sin(i * 1.257) * 9) - 6, 7, '#ff7a8a')).join('') + C(0, -6, 6, '#ffd23f');
const UMBRELLA = P('M-24 0 Q-22 -24 0 -24 Q22 -24 24 0 Q16 -7 8 0 Q0 -7 -8 0 Q-16 -7 -24 0Z', '#8b6fd0') + line('M0 -3 V18 q0 7 7 4');
export const CAKE = P('M-28 -4 H28 V18 H-28Z', '#f6b45e') + P('M-28 -4 Q0 -20 28 -4 Q20 6 14 -2 Q7 7 0 -2 Q-7 7 -14 -2 Q-20 6 -28 -4Z', '#fffdf7') + line('M0 -12 V-24') + P('M0 -34 q6 7 0 10 q-6 -3 0 -10Z', '#ffcf3f');
const SLICE = P('M-10 8 L14 -10 L16 8Z', '#f6b45e') + line('M14 -10 L16 8', '#fffdf7', 4);
export const DIE = P('M-15 -15 H15 V15 H-15Z', '#fffdf7') + C(-7, -7, 3, INK) + C(0, 0, 3, INK) + C(7, 7, 3, INK);
export const PENCIL = P('M-22 12 L10 -20 L20 -10 L-12 22Z', '#ffcf3f') + P('M-22 12 L-27 27 L-12 22Z', '#f3d9a8') + P('M10 -20 L16 -26 L26 -16 L20 -10Z', '#ff8fb0');
export const BOOK = P('M0 -12 Q-12 -20 -26 -14 V16 Q-12 10 0 18 Q12 10 26 16 V-14 Q12 -20 0 -12Z', '#4fb3ea') + line('M0 -12 V18', '#fffdf7', 3);
export const BOWL = P('M-22 -2 H22 Q18 18 0 18 Q-18 18 -22 -2Z', '#e8413a') + P('M-22 -2 Q0 -18 22 -2Z', '#fff1d8') + line('M-6 -16 q-6 -7 0 -13 M8 -16 q-6 -7 0 -13', '#8fa3b5', 3);
const MOON = P('M8 -18 A19 19 0 1 0 18 10 A15 15 0 0 1 8 -18Z', '#f4f1d0');
const AWAY = line('M-18 0 H18 M8 -10 L19 0 L8 10', INK, 4);
const PIZZA = P('M-24 -14 Q0 -26 24 -14 L0 26Z', '#ffd766') + line('M-24 -14 Q0 -26 24 -14', '#c98b52', 7) + C(-7, -6, 5, '#e8413a') + C(8, -2, 5, '#e8413a') + C(0, 10, 4, '#e8413a');
const PUPPY = friend('Dog', 'calm', 0.3);
const BIRD = `<ellipse cy="-2" rx="17" ry="13" fill="#4fb3ea" ${L}/>` + C(12, -13, 9, '#4fb3ea') + P('M20 -14 L29 -11 L20 -8Z', '#ffb02e') + P('M-6 -4 Q-24 -16 -26 -2 Q-16 6 -6 -4Z', '#3b82c4') + eye(13, -15) + line('M-4 11 v8 M6 11 v8');
const HEN = `<ellipse cx="2" cy="4" rx="22" ry="15" fill="#fffdf7" ${L}/>` + C(-14, -12, 12, '#fffdf7') + P('M-20 -22 q3 -10 7 -2 q4 -8 7 2Z', '#e8413a') + P('M-25 -13 l-9 4 l9 4Z', '#f59e0b') + eye(-17, -13) + line('M-6 18 v8 M8 18 v8', '#f59e0b', 4);
const FOX = P('M14 8 q28 4 22 -26 q-6 18 -24 14Z', '#e8702f') + `<ellipse cy="8" rx="17" ry="14" fill="#e8702f" ${L}/>` + P('M-22 -28 L-20 -46 L-8 -32Z M22 -28 L20 -46 L8 -32Z', '#e8702f') + P('M-24 -28 Q0 -44 24 -28 L0 -2Z', '#e8702f') + P('M-14 -16 L0 -2 L14 -16 Q0 -8 -14 -16Z', '#fffdf7') + eye(-8, -24) + eye(8, -24) + C(0, -4, 4, INK);
const EGG = `<ellipse rx="11" ry="14" fill="#fff1d8" ${L}/>`;
const TREE = P('M-5 26 V6 H5 V26Z', '#8a5a34') + C(0, -8, 22, '#4f8f46');
const CHAIRWHEEL = C(-4, 12, 14, '#fffdf7') + line('M-12 -18 V4 H10 L18 22', INK, 4) + C(16, 22, 4, INK);
const HOUSE = P('M-20 18 V-6 L0 -24 L20 -6 V18Z', '#f6e3bd') + P('M-7 18 V4 H7 V18Z', '#8a5a34') + P('M-25 -4 L0 -28 L25 -4', 'none');
const SHOP = P('M-24 20 V-8 H24 V20Z', '#f6e3bd') + P('M-28 -8 L-22 -24 H22 L28 -8 Q21 0 14 -8 Q7 0 0 -8 Q-7 0 -14 -8 Q-21 0 -28 -8Z', '#e8413a') + P('M-8 20 V4 H8 V20Z', '#4fb3ea');
const FIELD = P('M-30 20 Q0 -14 30 20Z', '#ffd766') + line('M-18 20 L-8 0 M0 20 V-2 M18 20 L8 0', '#c9780a', 3);
const COIN = C(0, 0, 14, '#ffd23f') + C(0, 0, 8, '#ffcf3f');
const TOWERS = P('M-26 22 V-10 H-12 V22Z M-9 22 V-26 H7 V22Z M10 22 V-4 H26 V22Z', '#8fa3b5') + line('M-22 -2 h6 M-22 8 h6 M-4 -18 h6 M-4 -6 h6 M-4 6 h6 M15 4 h6 M15 14 h6', '#fffdf7', 3);
const TRAIN = P('M-30 -16 H16 Q30 -16 30 2 V12 H-30Z', '#4fae7a') + P('M-24 -10 H-10 V2 H-24Z M-4 -10 H10 V2 H-4Z', '#c9ecf7') + C(-18, 14, 7, INK) + C(16, 14, 7, INK);
const RAINY = at(0, -6, 0.8, CLOUD) + at(-14, 18, 0.55, DROP) + at(4, 22, 0.55, DROP) + at(20, 16, 0.55, DROP);
const CROSSED = line('M-20 20 L20 -20', '#d8423a', 6);
const DRY = SUN + CROSSED.replace('-20 20 L20 -20', '-26 26 L26 -26');
const WALL = P('M-26 18 V-18 H26 V18Z', '#d9a25f') + line('M-26 -6 H26 M-26 6 H26 M-10 -18 V-6 M10 -6 V6 M-4 6 V18');
const STILTS = at(0, -10, 0.8, HOUSE) + line('M-14 6 V26 M14 6 V26', '#8a5a34', 5) + line('M-26 24 q8 -6 17 0 t17 0 t17 0', '#4fb3ea', 4);
const FERRY = BOAT.replace('#c98b52', '#e8413a') + line('M-30 24 q8 -6 15 0 t15 0 t15 0 t15 0', '#4fb3ea', 4);
const ISLAND = `<ellipse cy="12" rx="32" ry="14" fill="#4fb3ea" ${L}/><ellipse cy="10" rx="15" ry="6" fill="#ecd49a" ${L}/>` + line('M0 10 V-12', '#8a5a34', 4) + P('M0 -12 q-16 -8 -18 6 q10 -10 18 -6 q14 -10 18 4 q-6 -16 -18 -4Z', '#4f8f46');
const NIGHT = C(0, 0, 24, '#3d3a6b') + at(0, 0, 0.7, MOON);
const COAT = P('M-12 -22 H12 L26 6 L18 10 L14 2 V22 H-14 V2 L-18 10 L-26 6Z', '#3b82c4') + line('M0 -22 V22', '#fffdf7') + P('M-10 -22 Q0 -10 10 -22Z', '#e8413a');
const PLANE_TEE = P('M-12 -18 H12 L24 -4 L16 4 L13 0 V20 H-13 V0 L-16 4 L-24 -4Z', '#ffcf3f');
const FENCE = line('M-30 2 H30 M-24 -16 V18 M-8 -16 V18 M8 -16 V18 M24 -16 V18', '#8a5a34', 5);
const WAVES = line('M-28 -10 q9 -9 19 0 t19 0 t19 0 M-28 4 q9 -9 19 0 t19 0 t19 0 M-28 18 q9 -9 19 0 t19 0 t19 0', '#3b82c4', 4);
const HANDS = C(-12, 0, 10, '#f6cfa6') + C(12, 0, 10, '#c98b52') + at(0, -18, 0.7, HEART);
const FEST = line('M-30 -18 Q0 -4 30 -18') + P('M-24 -14 L-14 -11 L-20 2Z', '#e8413a') + P('M-5 -10 H6 L0 5Z', '#ffcf3f') + P('M14 -11 L24 -14 L20 2Z', '#4fb3ea') + at(0, 18, 0.7, DIE);

// ---------- paper people, feet at 0,0 ----------
const MOUTH: Record<string, string> = { calm: 'M-5 -41 q5 4 10 0', happy: 'M-7 -43 q7 11 14 0', sad: 'M-6 -38 q6 -7 12 0' };
export const person = (shirt: string, hair: string, extra = '', mood = 'calm') => line('M-10 -8 V0 M10 -8 V0') + P('M-19 -6 Q-19 -34 0 -34 Q19 -34 19 -6Z', shirt) + C(0, -50, 19, '#f6cfa6')
  + P('M-19 -52 Q-20 -74 0 -71 Q22 -74 19 -52 Q8 -64 -19 -52Z', hair) + eye(-7, -50) + eye(7, -50) + line(MOUTH[mood]) + extra
  + (mood === 'sad' ? P('M11 -45 q6 8 0 11 q-6 -3 0 -11Z', '#4fb3ea') : '');
const hat = (fill: string) => P('M-24 -64 H24 L14 -68 Q12 -82 0 -82 Q-12 -82 -14 -68Z', fill);
const glasses = `<circle cx="-7" cy="-50" r="6.5" fill="none" ${L}/><circle cx="7" cy="-50" r="6.5" fill="none" ${L}/>`;
const bunches = C(-20, -62, 7, INK) + C(20, -62, 7, INK);
const hardHat = P('M-20 -62 Q0 -88 20 -62Z', '#ffcf3f');
const cap = (fill: string) => P('M-18 -64 Q-16 -84 4 -80 Q18 -78 18 -64Z M14 -66 H30', fill);
const held = (icon: string) => at(24, -18, 0.55, icon);
export type Fig = (mood: string) => string;
const dressed = (shirt: string, hair: string, extra = ''): Fig => m => person(shirt, hair, extra, m);
export const FIG = {
  farmer: dressed('#4f8f46', '#8a5a34', hat('#f2d38a') + line('M24 2 V-44', '#8a5a34', 5) + P('M18 -46 H34 V-38 H18Z', '#c9d3da')),
  kid: dressed('#4fb3ea', INK),
  washer: dressed('#8b6fd0', '#d9a25f', P('M10 -30 H40 L36 -10 H14Z', '#c98b52') + P('M12 -30 q13 -16 26 0Z', '#fffdf7')),
  girl: dressed('#e8413a', INK, bunches),
  boy: dressed('#ff9a3c', '#8a5a34'),
  teacher: dressed('#1f5566', '#8a5a34', glasses),
  neighbour: dressed('#62a653', '#c9d3da'),
  mayor: dressed('#3a3f6b', '#c9d3da', line('M-16 -34 L14 -10') + C(2, -20, 5, '#ffcf3f')),
  builder: dressed('#f58b3c', '#8a5a34', hardHat),
  baby: dressed('#ffb3c1', '#d9a25f', C(0, -40, 5, '#4fb3ea')),
  frog: (m: string) => P('M-24 0 Q-30 -30 0 -32 Q30 -30 24 0Z', '#62c24c') + C(-13, -34, 9, '#62c24c') + C(13, -34, 9, '#62c24c') + eye(-13, -35) + eye(13, -35) + line(m === 'sad' ? 'M-10 -10 q10 -8 20 0' : 'M-12 -16 q12 12 24 0'),
  dog: (m: string) => friend('Dog', m === 'sad' ? 'hmm' : m, 0.36),
} satisfies Record<string, Fig>;

/** Everyone who can be picked or sorted: [short name, drawing]. */
const still = (markup: string): Fig => () => markup;
const family: Fig = m => at(-15, 0, 0.75, person('#e8413a', INK, '', m)) + at(17, 0, 0.6, person('#4fb3ea', '#8a5a34', '', m));
const neighbours: Fig = m => at(-18, 0, 0.7, FIG.neighbour(m)) + at(16, 0, 0.7, person('#ff9a3c', INK, '', m));
export const WHO: Record<string, [string, Fig]> = {
  'A farmer': ['Farmer', FIG.farmer],
  'A farmer with dry fields': ['Farmer', m => FIG.farmer(m) + at(-28, -70, 0.45, SUN)],
  'A child with a picnic': ['Picnic', dressed('#4fb3ea', INK, held(BASKET))],
  'A person drying washing': ['Washing', FIG.washer],
  'A happy frog': ['Frog', FIG.frog],
  'A child on holiday': ['Holiday', dressed('#4fb3ea', INK, cap('#e8413a') + held(SNOWMAN))],
  'A bus driver on an icy road': ['Driver', dressed('#3b82c4', '#8a5a34', cap('#3a3f6b') + at(14, -12, 0.7, BUS))],
  'A dog with a cold nose': ['Cold dog', m => FIG.dog(m) + at(22, -56, 0.5, FLAKE)],
  'A scared dog': ['Dog', FIG.dog],
  'A child who loves fireworks': ['Child', dressed('#4fb3ea', INK, at(26, -58, 0.6, BURST))],
  'A fireworks seller': ['Seller', dressed('#8b6fd0', '#8a5a34', held(ROCKET) + at(-28, -18, 0.45, COIN))],
  'A swimmer': ['Swimmer', dressed('#4fb3ea', INK, at(0, -18, 0.95, RINGS))],
  'A snowman': ['Snowman', still(at(0, -28, 1.3, SNOWMAN))],
  'An ice cube': ['Ice cube', still(at(0, -20, 1.3, ICE))],
  'A child who loves vegetables': ['Likes veg', dressed('#62a653', INK, held(BROC) + at(-25, -40, 0.5, HEART))],
  'A child who hates vegetables': ['No veg', dressed('#ff9a3c', INK, held(BROC) + at(24, -18, 0.7, CROSSED))],
  'A child who wants only sweets': ['Sweets', dressed('#e8413a', INK, bunches + held(CANDY))],
  'A child who loves sports': ['Sporty', dressed('#e8413a', INK, held(BALL))],
  'A neighbour who wants quiet': ['Quiet', dressed('#62a653', '#c9d3da', at(22, -52, 0.5, JAG) + at(30, -52, 0.6, CROSSED))],
  'A bird who nests there': ['Bird', still(at(0, -20, 1.3, BIRD))],
  'A beekeeper': ['Beekeeper', dressed('#fffdf7', '#8a5a34', hat('#fffdf7') + held(HIVE))],
  'A child who is afraid of bees': ['Child', dressed('#4fb3ea', INK, at(28, -56, 0.7, BEE))],
  'A person who sells umbrellas': ['Seller', dressed('#8b6fd0', INK, held(UMBRELLA) + at(-28, -18, 0.45, COIN))],
  'The mayor': ['Mayor', FIG.mayor],
  'The builder': ['Builder', FIG.builder],
  'The children who will play': ['Children', family],
  'The neighbours who live next door': ['Neighbours', neighbours],
  'The cook': ['Cook', dressed('#fffdf7', '#8a5a34', P('M-14 -66 V-76 Q-22 -86 -6 -86 Q0 -94 8 -86 Q22 -86 14 -76 V-66Z', '#fffdf7') + held(BOWL))],
  'The head teacher': ['Head teacher', dressed('#1f5566', '#c9d3da', glasses + held(BOOK))],
  'The children who eat lunch': ['Children', m => family(m) + at(0, -12, 0.45, BOWL)],
  'The parents who pay for lunch': ['Parents', m => neighbours(m) + at(0, -12, 0.5, COIN)],
  'The shop owner': ['Shop owner', dressed('#e8413a', '#8a5a34', held(SHOP))],
  'The bus driver': ['Driver', dressed('#3b82c4', '#8a5a34', cap('#3a3f6b') + at(14, -12, 0.7, BUS))],
  'The farmer whose field is in the way': ['Farmer', m => FIG.farmer(m) + at(-30, -8, 0.55, FIELD)],
  'The families who live by the road': ['Families', m => family(m) + at(30, -10, 0.45, HOUSE)],
  'The fox': ['Fox', still(at(0, -24, 1.1, FOX))],
  'The fox\'s mother': ['Fox\'s mum', still(at(0, -24, 1.1, FOX) + at(18, -64, 0.6, HEART))],
  'The hen who lost her eggs': ['Hen', still(at(0, -28, 1.1, HEN) + at(26, -6, 0.6, BASKET))],
  'The other hens in the coop': ['Hens', still(at(-16, -20, 0.75, HEN) + at(18, -36, 0.75, HEN))],
  'The teacher': ['Teacher', FIG.teacher],
  'The driver': ['Driver', dressed('#3b82c4', INK, cap('#3a3f6b') + at(14, -12, 0.7, BUS))],
  'A child who cannot walk far': ['Child', dressed('#4fb3ea', INK, at(8, -16, 0.9, CHAIRWHEEL))],
  'A child who is afraid of buses': ['Child', dressed('#ff9a3c', INK, held(BUS))],
  'The owner': ['Owner', dressed('#8b6fd0', '#c9d3da', held(HOUSE))],
  'The birds that live in the tree': ['Birds', still(at(-12, -18, 0.8, BIRD) + at(14, -42, 0.8, BIRD))],
  'The children who play in its shade': ['Children', m => at(0, -40, 1.1, TREE) + at(0, 0, 0.8, family(m))],
};

/** Grade 1 "Who might say this?": the pictures inside the unknown speaker's bubble. */
export const SAID: Record<string, [string, string]> = {
  'Rain! My plants will grow!': [DROP, SPROUT],
  'Oh no, rain! Our picnic is spoilt.': [RAINY, BASKET],
  'Snow! Let us build a snowman!': [FLAKE, SNOWMAN],
  'So loud! I want to hide.': [BURST, JAG],
  'Hot sun! Great day for the pool.': [SUN, POOL],
  'Yum, broccoli is my favourite!': [BROC, HEART],
  'A new playground! I can play ball!': [PLAY, BALL],
  'Lots of flowers! I can make honey.': [FLOWER, HIVE],
};

/** Grade 1 "What is fair?": the thing in the story, and one little scene per choice. */
export interface Plan { people: [who: 'girl' | 'boy' | 'kid', x: number, y: number, after: 'happy' | 'sad'][]; things?: [markup: string, x: number, y: number, k: number, slide?: number][] }
const two = (a: 'happy' | 'sad', b: 'happy' | 'sad', ax = -26, ay = 40, bx = 26, by = 40): Plan['people'] => [['girl', ax, ay, a], ['boy', bx, by, b]];
const three = (a: 'happy' | 'sad', b: 'happy' | 'sad', c: 'happy' | 'sad'): Plan['people'] => [['girl', -32, 44, a], ['boy', 0, 44, b], ['kid', 32, 44, c]];
export const FAIR_THING: Record<string, string> = {
  '🛝': SWING + SEAT, '🍰': CAKE, '🎲': DIE, '✏️': PENCIL, '📖': BOOK, '🧒': PLAY, '🚶': BOWL,
};
export const FAIR: Record<string, Plan> = {
  'Let Ben have a turn now': { people: two('happy', 'happy', -40, 42, 0, 14), things: [[SWING + SEAT, 0, -6, 0.85]] },
  'Ava keeps the swing': { people: two('happy', 'sad', 0, 14, 42, 42), things: [[SWING + SEAT, 0, -6, 0.85]] },
  'Ben waits until tomorrow': { people: two('happy', 'sad', 0, 14, 42, 42), things: [[SWING + SEAT, 0, -6, 0.85], [MOON, 34, -34, 0.8]] },
  'Cut three equal slices': { people: three('happy', 'happy', 'happy'), things: [[SLICE, -32, -24, 0.9], [SLICE, 0, -24, 0.9], [SLICE, 32, -24, 0.9]] },
  'Give one child most of it': { people: three('happy', 'sad', 'sad'), things: [[CAKE, -26, -28, 0.8], [SLICE, 8, -18, 0.5], [SLICE, 36, -18, 0.5]] },
  'Give one child no cake': { people: three('happy', 'happy', 'sad'), things: [[SLICE, -32, -24, 1.3], [SLICE, 2, -24, 1.3]] },
  'Everyone follows the same rules': { people: three('happy', 'happy', 'happy'), things: [[DIE, -30, -26, 0.8], [DIE, 0, -26, 0.8], [DIE, 30, -26, 0.8]] },
  'Leo can break the rules': { people: three('sad', 'happy', 'sad'), things: [[DIE, 0, -26, 1.2]] },
  'Only some children follow the rules': { people: three('sad', 'happy', 'happy'), things: [[DIE, -30, -26, 0.8], [DIE, 0, -26, 0.8], [DIE, 36, 8, 0.6]] },
  'Share the pencils': { people: two('happy', 'happy'), things: [[PENCIL, -26, -24, 0.9], [PENCIL, 26, -24, 0.9]] },
  'Mia keeps all ten': { people: two('happy', 'sad'), things: [[PENCIL, -40, -26, 0.7], [PENCIL, -26, -26, 0.7], [PENCIL, -12, -26, 0.7]] },
  'Tom takes all ten': { people: two('sad', 'happy'), things: [[PENCIL, 40, -26, 0.7], [PENCIL, 26, -26, 0.7], [PENCIL, 12, -26, 0.7]] },
  'Take turns, one after the other': { people: two('happy', 'happy'), things: [[BOOK, 0, -30, 0.9, 26]] },
  'The louder child gets it': { people: two('sad', 'happy'), things: [[BOOK, 26, -18, 0.8], [JAG, 24, -40, 0.7]] },
  'The older child always gets it': { people: [['girl', -28, 40, 'sad'], ['boy', 24, 34, 'happy']], things: [[BOOK, 24, -30, 0.8]] },
  'Ask the new child to play': { people: three('happy', 'happy', 'happy'), things: [[BALL, 16, -20, 0.8, 18]] },
  'Tell the new child to go away': { people: [['girl', -36, 44, 'happy'], ['boy', -8, 44, 'happy'], ['kid', 40, 44, 'sad']], things: [[BALL, -22, -20, 0.8], [AWAY, 32, -26, 0.8]] },
  'Let the new child only watch': { people: [['girl', -38, 44, 'happy'], ['boy', -12, 44, 'happy'], ['kid', 40, 44, 'sad']], things: [[BALL, -25, -20, 0.8], [FENCE, 14, 24, 0.6]] },
  'Take turns being first': { people: three('happy', 'happy', 'happy'), things: [[BOWL, 0, -24, 0.8, 32]] },
  'Ravi is always last': { people: three('happy', 'happy', 'sad'), things: [[BOWL, -34, -22, 0.8], [BOWL, -2, -22, 0.8]] },
  'The same child is always first': { people: three('happy', 'sad', 'sad'), things: [[BOWL, -34, -22, 0.8]] },
};

/** Pictures with one or two words: grade 2 sentences and grade 3 facts about a place. */
const best = (icon: string) => at(0, 4, 0.85, icon) + at(20, -24, 0.55, CROWN);
export const THING: Record<string, [word: string, markup: string]> = {
  'A cat has four legs.': ['4 legs', CAT4],
  'Water freezes into ice.': ['Ice', at(-18, 0, 0.8, DROP) + at(16, 0, 0.9, ICE)],
  'A week has seven days.': ['7 days', WEEK],
  'The sun is a star.': ['Sun, star', SUN],
  'Fish live in water.': ['In water', WAVES + FISH],
  'Birds have feathers.': ['Feathers', BIRD],
  'A triangle has three sides.': ['3 sides', P('M0 -24 L26 20 H-26Z', '#8b6fd0')],
  'Frogs lay eggs.': ['Frog eggs', at(-10, 22, 0.7, FIG.frog('calm')) + at(20, 6, 0.6, EGG)],
  'The moon goes around the Earth.': ['Moon, Earth', C(0, 0, 14, '#4fb3ea') + `<ellipse rx="30" ry="12" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="5 4"/>` + C(28, -4, 7, '#f4f1d0')],
  'Cats are the best pets.': ['Best pet', best(CATBODY)],
  'Winter is the nicest season.': ['Nicest', best(SNOWMAN)],
  'Pizza is the yummiest food.': ['Yummiest', best(PIZZA)],
  'Red is the prettiest colour.': ['Prettiest', best(BUCKET('#e8413a'))],
  'Dogs are cuter than rabbits.': ['Cuter', at(0, 22, 1, PUPPY) + at(24, -18, 0.7, HEART)],
  'Rainy days are sad.': ['Sad days', at(0, -6, 1, RAINY) + at(24, 10, 0.45, CRY)],
  'Swimming is the most fun sport.': ['Most fun', best(POOL)],
  'Blue is the best colour.': ['Best colour', best(BUCKET('#3b82c4'))],
  'Summer is better than winter.': ['Better', best(SUN)],

  'Children go to school.': ['School', SCHOOL],
  'Families eat together.': ['Meals', MEAL],
  'People need clean water.': ['Water', TAPW],
  'Neighbours help each other.': ['Helping', HANDS],
  'Children play games.': ['Games', BALL],
  'People build homes.': ['Homes', at(-6, 0, 0.9, HOUSE) + at(20, 8, 0.6, HAMMER)],
  'People celebrate festivals.': ['Festivals', FEST],
  'Shops sell food.': ['Shops', SHOP],
  'People wear clothes for the weather.': ['Clothes', PLANE_TEE],
  'Families cook meals.': ['Cooking', BOWL],
  'Children learn to read.': ['Reading', BOOK],
  'Teachers help children.': ['Teachers', at(0, 28, 0.75, FIG.teacher('calm'))],
  'People catch fish.': ['Fishing', FISH],
  'Boats sit in the harbour.': ['Boats', at(0, 2, 1, BOAT) + at(0, 22, 0.8, WAVES)],
  'People keep goats.': ['Goats', GOAT],
  'Snow falls in winter.': ['Snow', SNOW],
  'Many people ride trains.': ['Trains', TRAIN],
  'Tall buildings stand close together.': ['Towers', TOWERS],
  'Fields stretch far away.': ['Big fields', FIELD],
  'Many people grow crops.': ['Crops', SPROUT],
  'Rain is very rare.': ['Little rain', DRY],
  'Thick walls keep out the heat.': ['Thick walls', WALL],
  'It rains often.': ['Lots of rain', RAINY],
  'Homes are raised off the wet ground.': ['High homes', STILTS],
  'Ferries carry people to the mainland.': ['Ferry', FERRY],
  'The sea is on every side.': ['Sea around', ISLAND],
  'Buses go to other towns.': ['Buses', BUS],
  'The sea is far away.': ['No sea', WAVES + CROSSED],
  'Winters are long and dark.': ['Dark winter', NIGHT],
  'Children wear thick coats often.': ['Coats', COAT],
  'Winters are mild.': ['Mild winter', at(-6, -4, 0.8, SUN) + at(14, 14, 0.5, FLAKE)],
  'Children play outside nearly all year.': ['Outside', at(0, 4, 0.8, PLAY) + at(-22, -18, 0.45, SUN)],
  'Children come by bus.': ['By bus', BUS],
  'The playground has a fence.': ['Fence', FENCE],
  'Children come by boat.': ['By boat', BOAT],
  'The school stands on stilts.': ['On stilts', at(0, -6, 0.75, SCHOOL) + line('M-12 8 V26 M12 8 V26', '#8a5a34', 5)],
};

// ---------- grade 3 places ----------
const HILL = P('M-84 30 Q-34 -54 0 -20 Q38 -58 84 30Z', '#9fbf6a');
const SEA = P('M-84 14 q21 -13 42 0 t42 0 t42 0 t42 0 V34 H-84Z', '#8fd0ee');
const ground = (fill: string) => P('M-84 30 Q0 -6 84 30Z', fill);
const HUT = (x: number, y: number, c: string) => `<g transform="translate(${x} ${y})">${P('M-16 14 V-8 H16 V14Z', '#f6e3bd') + P('M-22 -8 L0 -26 L22 -8Z', c)}</g>`;
export const HUTS = { sea: SEA + HUT(-40, 0, '#d8423a') + HUT(34, 2, '#4f8f46'), mount: HILL + HUT(-36, 10, '#8a5a34') + HUT(32, 8, '#8b6fd0'), stilts: SEA, hill: P('M-40 30 Q0 -4 40 30Z', '#9fbf6a') + HUT(0, -4, '#8b6fd0'), house: HUT(0, 4, '#d8423a') };
export const STILT_HOME = SEA + line('M-14 0 V26 M14 0 V26', '#8a5a34', 5) + HUT(0, -10, '#d8423a');
const green = ground('#9fbf6a') + HUT(-34, 8, '#d8423a') + HUT(32, 10, '#8b6fd0');
export const PLACE: Record<string, string> = {
  'Sea town': HUTS.sea,
  'Mountain village': HUTS.mount,
  'Big city': ground('#c9d3da') + at(-30, 0, 0.9, TOWERS) + at(36, 6, 0.8, TOWERS),
  'Farm village': at(-30, 8, 1.3, FIELD) + HUT(36, 10, '#8a5a34'),
  'Desert town': ground('#ecd49a') + HUT(-30, 8, '#c96b42') + at(36, -10, 0.55, SUN),
  'Rainforest village': ground('#7cae62') + at(-38, 0, 1, TREE) + at(36, 0, 1, TREE) + HUT(0, 0, '#c9780a'),
  'Small island': SEA + at(0, 4, 1.4, ISLAND),
  'Inland town': green,
  'Cold north': ground('#fffdf7') + HUT(-30, 8, '#3b82c4') + at(34, -6, 1, SNOWMAN),
  'Warm south': ground('#ecd49a') + HUT(30, 8, '#d8423a') + at(-34, -10, 0.55, SUN),
  'City school': ground('#c9d3da') + at(-10, 2, 1.1, SCHOOL) + at(42, 0, 0.6, TOWERS),
  'River school': SEA + at(0, -6, 1, SCHOOL) + line('M-12 10 V28 M12 10 V28', '#8a5a34', 5),
};

/** Grade 2 missing: what the story is about, keyed by the question's emoji. */
export const STORY: Record<string, string> = {
  '🛝': PLAY, '🍽️': BOWL, '🛣️': ROAD, '🦊': at(0, 0, 1.2, EGG), '🚌': BUS, '🌳': TREE,
};
