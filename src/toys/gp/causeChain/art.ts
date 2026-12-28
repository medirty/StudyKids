// Cut-paper drawings for Cause Chain (approved mockup phase2-causechain-popup.html). Centred on 0,0.
// Challenge pictures are keyed by the words in the question, so no pack is bundled.
import { L, friend } from '../../math/measureIt/art';
import { at, BIKE, BOOK, C, CLOUD, DOOR, DROP, FIG, FISH, HEART, INK, line, P, person, PUDDLE, SPROUT, SUN, TAPW } from '../whoseView/art';
import { BEE, DUCK, TREE } from '../questionQuest/art';

export { at, BEE, BIKE, C, CLOUD, DROP, DUCK, FIG, FISH, line, P, PUDDLE, SPROUT, SUN, TAPW, TREE };

const BROWN = '#8a5a34';
const eye = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="4.8" fill="${INK}"/><circle cx="${x + 1.2}" cy="${y - 1.8}" r="1.5" fill="#fff"/>`;
const txt = (t: string, size = 20, x = 0, y = 7, fill = INK) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}">${t}</text>`;
const box = (x: number, y: number, w: number, h: number, fill: string, rx = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${L}/>`;
const head = (x: number, y: number, mood: 'happy' | 'sad' = 'happy') => C(x, y, 16, '#f6cfa6') + eye(x - 6, y - 3) + eye(x + 6, y - 3)
  + line(mood === 'happy' ? `M${x - 6} ${y + 5} q6 8 12 0` : `M${x - 6} ${y + 9} q6 -7 12 0`);

// ---------- things ----------
export const UMBRELLA = P('M-30 -4 Q-28 -34 0 -34 Q28 -34 30 -4 Q20 -12 10 -4 Q0 -12 -10 -4 Q-20 -12 -30 -4Z', '#e8413a') + line('M0 -6 V22 q-2 9 -11 4', BROWN, 4);
export const COAT = P('M-12 -26 H12 L32 -8 L22 4 L18 -2 V28 H-18 V-2 L-22 4 L-32 -8Z', '#4fb3ea') + line('M0 -26 V28') + C(6, -6, 2.5, '#fffdf7') + C(6, 8, 2.5, '#fffdf7');
export const HAT = `<ellipse cy="8" rx="34" ry="10" fill="#f2d38a" ${L}/>` + P('M-18 8 Q-18 -22 0 -22 Q18 -22 18 8 Q0 14 -18 8Z', '#f2d38a') + line('M-18 1 Q0 7 18 1', '#e8413a', 5);
export const HOUSE = P('M-20 20 V-4 L0 -22 L20 -4 V20Z', '#f6e3bd') + P('M-6 20 V5 H6 V20Z', BROWN) + P('M-25 -3 L0 -26 L25 -3 L20 2 L0 -17 L-20 2Z', '#d8423a');
export const BIN = P('M-18 -12 H18 L13 28 H-13Z', '#62a653') + P('M-22 -20 H22 V-12 H-22Z', '#4f8f46') + line('M-6 -2 V18 M6 -2 V18', '#fffdf7', 3);
export const LITTER = P('M-16 8 L-8 -6 L2 -2 L12 -8 L16 6 L4 12Z', '#fffdf7') + line('M-8 -6 L0 6 L12 -8') + at(20, 4, 0.9, P('M-6 -12 H6 V12 H-6Z', '#e8413a'));
export const POT = P('M-16 0 H16 L11 22 H-11Z', '#c96b42');
export const DROOPY = line('M0 0 Q2 -24 20 -22', '#4f8f46', 4) + P('M20 -22 Q34 -14 24 2 Q14 -8 20 -22Z', '#c9b84a');
export const FLOWER = line('M0 24 V-4', '#4f8f46', 4) + [0, 72, 144, 216, 288].map(a => `<circle cx="${Math.sin(a / 57.3) * 12}" cy="${-12 - Math.cos(a / 57.3) * 12}" r="9" fill="#ffb3c1" ${L}/>`).join('') + C(0, -12, 8, '#ffcf3f');
export const BUCKET = P('M-18 -8 H18 L13 22 H-13Z', '#e8413a') + line('M-18 -8 Q0 -30 18 -8') + P('M-18 -8 Q0 -16 18 -8 Q0 0 -18 -8Z', '#d8423a');
export const SPARK = line('M0 -22 V-8 M0 8 V22 M-22 0 H-8 M8 0 H22 M-13 -13 L-7 -7 M13 13 L7 7 M13 -13 L7 -7 M-13 13 L-7 7', '#e8a013', 4);
export const ICE = P('M-18 -14 H12 L20 -6 V18 H-10 L-18 10Z', '#c9ecf7') + eye(-8, 0) + eye(6, 0) + at(26, 16, 0.6, DROP);
export const ROAD = P('M-10 -18 H10 L22 18 H-22Z', '#6b7280') + line('M0 -14 V-6 M0 2 V12', '#ffcf3f', 4);
export const BIRD = `<ellipse rx="15" ry="11" fill="#4fb3ea" ${L}/>` + C(10, -8, 8, '#4fb3ea') + P('M17 -9 L25 -6 L17 -3Z', '#ff8a3c') + eye(11, -10) + P('M-6 -2 Q-22 -14 -20 4Z', '#2f8fc4');
export const BUS = P('M-30 -20 H24 Q32 -18 32 -6 V14 H-30Z', '#ffcf3f') + P('M-24 -13 H-10 V0 H-24Z M-4 -13 H10 V0 H-4Z M16 -13 H26 V0 H16Z', '#c9ecf7') + C(-18, 15, 8, INK) + C(20, 15, 8, INK);
export const BAGS = P('M-18 -10 H18 L22 26 H-22Z', '#c9a864') + line('M-9 -10 q0 -18 9 -18 t9 18', BROWN, 4) + at(0, 8, 0.6, SPROUT);
export const EARTH = C(0, 0, 24, '#4fb3ea') + P('M-16 -12 Q-4 -22 4 -12 Q-2 -2 -12 -2Z M2 4 Q16 -2 20 8 Q12 20 4 16Z', '#62c24c');
export const NOCARS = at(0, 0, 0.7, BUS) + line('M-24 -20 L22 20', '#d8423a', 6);
export const AIR = at(0, 2, 0.8, CLOUD) + at(16, -16, 0.45, SPARK);
export const TURTLE = at(0, 26, 1, friend('Turtle', 'happy', 0.3));
export const BEEFLOWER = at(-12, 6, 0.8, FLOWER) + at(20, -18, 0.7, BEE);

const FACTORY = P('M-34 26 V-4 L-14 8 V-4 L6 8 V-4 H34 V26Z', '#c9d3da') + P('M16 -4 V-28 H28 V-4Z', '#c96b42') + P('M-26 14 h9 v9 h-9Z M-4 14 h9 v9 h-9Z M18 10 h9 v9 h-9Z', '#ffe27a') + C(24, -36, 7, '#9aa4ad') + C(34, -44, 9, '#9aa4ad');
const DEADFISH = `<g transform="rotate(180)">${P('M10 0 L26 -12 V12Z', '#c9d3da')}<ellipse rx="17" ry="12" fill="#aab4c4" ${L}/>${line('M-11 -6 l8 8 m0 -8 l-8 8')}</g>` + line('M-30 18 q8 -8 15 0 t15 0 t15 0 t15 0', '#4fb3ea', 4);
const NET = line('M-22 -30 L14 6', BROWN, 5) + `<ellipse cx="12" cy="10" rx="20" ry="16" fill="#fffdf7" ${L}/>` + line('M-2 2 L24 24 M10 -5 L31 14 M26 2 L2 22 M12 -4 L-6 14', '#9aa4ad', 1.5);
const SHOP = P('M-30 26 V-8 H30 V26Z', '#f6e3bd') + P('M-34 -8 L-28 -26 H28 L34 -8Z', '#e8413a') + line('M-14 -25 L-18 -9 M0 -25 V-9 M14 -25 L18 -9', '#fffdf7', 5) + P('M-22 2 H6 V26 H-22Z', '#c9ecf7') + txt('0', 20, 18, 20, '#d8423a');
const COIN = C(0, 0, 18, '#ffcf3f') + txt('$', 22, 0, 8);
const FARFISH = EARTH + at(19, -18, 0.75, COIN);
const HILL = P('M-36 26 L-6 -22 L8 -2 L18 -14 L38 26Z', '#9a9fae') + P('M-6 -22 L2 -10 L-4 -12 L-13 -11Z', '#fffdf7');
const BARN = P('M-28 26 V-6 L-14 -22 H14 L28 -6 V26Z', '#d8423a') + P('M-10 26 V6 H10 V26Z', '#f6e3bd') + line('M-10 6 L10 26 M10 6 L-10 26');
const LONGWALK = '<path d="M-32 22 Q-6 20 -8 4 Q-10 -12 18 -12" fill="none" stroke="#8a5a34" stroke-width="3" stroke-dasharray="6 7" stroke-linecap="round"/>' + at(24, -6, 0.55, TREE) + at(-18, -16, 0.55, SUN);
const BRUSH = P('M-28 4 H20 Q30 8 20 14 H-28Z', '#2f6fd0') + line('M-24 -10 V3 M-17 -10 V3 M-10 -10 V3 M-3 -10 V3', '#c9d3da', 5);
const CALENDAR = box(-26, -20, 52, 46, '#fffdf7') + box(-26, -20, 52, 14, '#d8423a', 2) + txt('Tue', 17, 0, 18);
const TOOTH = P('M-20 -16 Q-10 -28 0 -20 Q10 -28 20 -16 Q24 0 14 8 L10 26 Q4 28 2 12 Q0 8 -2 12 Q-4 28 -10 26 L-14 8 Q-24 0 -20 -16Z', '#fffdf7') + eye(-7, -8) + eye(7, -8) + line('M-8 0 q8 9 16 0');
const CLOCK = C(0, 0, 24, '#fffdf7') + line('M0 -15 V0 L12 7', INK, 4) + C(0, 0, 3, INK);
const SOAP = box(-24, -6, 48, 30, '#ffb3c1', 12) + C(-10, -16, 8, '#d8efff') + C(8, -20, 11, '#d8efff') + C(20, -6, 6, '#d8efff');
const GERM = C(0, 0, 14, '#9fd57a') + line('M0 -14 V-23 M0 14 V23 M-14 0 H-23 M14 0 H23 M-10 -10 L-16 -16 M10 10 L16 16 M10 -10 L16 -16 M-10 10 L-16 16', '#4f8f46', 3) + eye(-5, -2) + eye(5, -2);
const CROSS = line('M-22 -22 L22 22 M22 -22 L-22 22', '#d8423a', 6);
const HELMET = P('M-26 12 Q-28 -24 0 -24 Q28 -24 26 12Z', '#e8413a') + line('M-18 12 Q0 30 18 12') + line('M0 -23 V10', '#fffdf7', 4);
const SHIELD = P('M0 -26 L22 -16 Q22 14 0 28 Q-22 14 -22 -16Z', '#62c24c') + line('M-9 0 l7 8 l12 -15', '#fffdf7', 5);
const CRAYONS = ['#e8413a', '#ffcf3f', '#4fb3ea'].map((c, i) => box(-24 + i * 17, -10, 13, 34, c, 2) + P(`M${-24 + i * 17} -10 L${-17.5 + i * 17} -26 L${-11 + i * 17} -10Z`, c)).join('');
const RULER = box(-32, -9, 64, 18, '#ffd766', 3) + line('M-22 -9 v8 M-12 -9 v5 M-2 -9 v8 M8 -9 v5 M18 -9 v8');
const CAN = P('M-20 -12 H12 V22 H-20Z', '#62c24c') + line('M-14 -12 Q-4 -30 8 -12') + line('M12 6 L28 -14', '#62c24c', 7);
const BUTTON = C(0, 0, 18, '#8b6fd0') + C(-5, -5, 3, '#fffdf7') + C(5, -5, 3, '#fffdf7') + C(-5, 5, 3, '#fffdf7') + C(5, 5, 3, '#fffdf7');
const CHAIR = line('M-16 -26 V28 M-16 4 H18 V28', BROWN, 6);
const PILLOW = box(-30, -16, 60, 34, '#fffdf7', 14) + line('M-18 -4 q18 -6 36 0', '#c9d3da', 3);
const ZZ = txt('z z z', 22, 0, 8, '#8b6fd0');
const PLATE = `<ellipse rx="32" ry="20" fill="#fffdf7" ${L}/><ellipse rx="20" ry="11" fill="#d8efff" ${L}/>`;
const BROCCOLI = P('M-8 26 L-5 0 H5 L8 26Z', '#9fd57a') + C(-15, -2, 13, '#4f8f46') + C(15, -2, 13, '#4f8f46') + C(0, -14, 17, '#4f8f46');
const CAR = P('M-32 12 V-2 Q-30 -6 -20 -6 L-12 -22 H14 L24 -6 Q32 -6 32 2 V12Z', '#d8423a') + P('M-9 -18 H1 V-7 H-15Z M5 -18 H12 L19 -7 H5Z', '#c9ecf7') + C(-18, 14, 9, INK) + C(18, 14, 9, INK);
const BAG = box(-22, -14, 44, 40, '#4fb3ea', 12) + line('M-10 -14 q0 -14 10 -14 t10 14', INK, 3) + box(-13, 4, 26, 16, '#c9ecf7', 4);
const TOY = C(0, 8, 17, '#c98b52') + C(0, -14, 13, '#c98b52') + C(-11, -24, 6, '#c98b52') + C(11, -24, 6, '#c98b52') + eye(-5, -15) + eye(5, -15) + line('M-4 -7 q4 4 8 0');
const SMOKE = C(-12, 6, 13, '#c9d3da') + C(4, -6, 16, '#c9d3da') + C(18, 10, 10, '#c9d3da');
const SHOES = P('M-30 8 Q-30 -8 -16 -8 L-4 2 Q6 4 4 14 H-30Z', '#e8413a') + at(26, 6, 1, P('M-30 8 Q-30 -8 -16 -8 L-4 2 Q6 4 4 14 H-30Z', '#e8413a'));
const BELL = P('M-24 10 Q-14 4 -16 -16 Q-14 -34 0 -34 Q14 -34 16 -16 Q14 4 24 10Z', '#ffcf3f') + C(0, 16, 6, '#c9780a');
const PEOPLE = head(-22, 6) + head(22, 6) + head(0, -10);
const SHADE = at(0, -2, 1, TREE) + `<ellipse cy="30" rx="30" ry="6" fill="#4f8f46" opacity=".4"/>`;
const NEST = at(0, -12, 1, BIRD) + P('M-28 4 Q0 30 28 4Z', '#c9a864') + line('M-22 10 q22 10 44 0', BROWN, 2);
const WORD = box(-32, -16, 64, 32, '#fffdf7', 6) + txt('tree', 20);
const WIRE = line('M-30 20 Q-10 -30 8 0 T30 -18', INK, 4) + box(20, -30, 18, 18, '#ffcf3f');
const HOT = at(0, -4, 1, SUN) + line('M-20 28 q10 -8 20 0 t20 0', '#d8423a', 4);
const MUD = `<ellipse cy="10" rx="34" ry="13" fill="${BROWN}" ${L}/>` + at(-12, -12, 0.8, DROP) + at(14, -16, 0.7, DROP);
const SHUT = at(0, 0, 0.9, SHOP) + box(-22, -2, 44, 24, '#9aa4ad', 2) + line('M-22 6 H22 M-22 14 H22');
const TALLPLANT = POT + line('M0 0 V-44', '#4f8f46', 5) + P('M0 -20 Q-22 -16 -22 -34 Q-2 -36 0 -20Z M0 -34 Q0 -54 22 -52 Q24 -34 0 -34Z', '#62c24c');
const DRY_PLANT = POT + DROOPY;
const NOISY = DRY_PLANT + at(24, -22, 0.5, BELL);
const TORCH = (beam: string) => box(-30, -8, 34, 18, '#d8423a') + P('M4 -14 H16 V16 H4Z', '#c9d3da') + beam;
const TORCH_OFF = TORCH('');
const TORCH_BRIGHT = TORCH(P('M16 -14 L38 -26 V28 L16 16Z', '#ffe27a'));
const TORCH_SING = TORCH(at(30, -10, 1, txt('♪', 30, 0, 6, '#8b6fd0')));
const CONE = P('M-12 -2 L0 28 L12 -2Z', '#e0a45c') + C(0, -10, 14, '#ffb3c1');
const DROPPED = at(0, 0, 1, `<ellipse cy="20" rx="30" ry="9" fill="#ffb3c1" ${L}/>`) + at(4, 4, 0.8, `<g transform="rotate(150)">${CONE}</g>`);
const FLYING = CONE + line('M-28 4 q10 -6 0 -14 M28 4 q-10 -6 0 -14', '#4fb3ea', 3);
const CAKE = box(-24, 0, 48, 24, '#f6e3bd') + P('M-26 2 Q-26 -16 0 -16 Q26 -16 26 2Z', '#ffb3c1') + C(0, -20, 5, '#e8413a');
const STOPPED = at(-6, 6, 0.8, CAR) + box(18, -30, 14, 30, INK) + C(25, -22, 5, '#e8413a');
const FAST = at(8, 4, 0.8, CAR) + line('M-36 -8 H-22 M-40 4 H-24 M-36 16 H-22', '#4fb3ea', 4);
const FLYCAR = at(0, -8, 0.8, CAR) + at(-20, 22, 0.6, CLOUD) + at(22, 20, 0.6, CLOUD);
const CLEAN = at(-10, 6, 0.9, SOAP) + at(22, -18, 0.6, SPARK);
const MANYGERMS = at(-18, -6, 0.8, GERM) + at(18, -10, 0.7, GERM) + at(2, 18, 0.9, GERM);
const ANGRY = SOAP + line('M-12 2 l8 4 M12 2 l-8 4 M-8 18 q8 -8 16 0', INK, 3);
const GREY = box(-30, -20, 60, 44, '#9aa4ad') + line('M-30 2 H30 M-10 -20 V2 M10 2 V24', '#fffdf7', 3);
const BLUE_TABLE = P('M-30 -8 H30 V4 H-30Z', '#2f6fd0') + line('M-22 4 V24 M22 4 V24', '#2f6fd0', 6);
const BIG_ICE = at(0, 0, 1.5, ICE);
const CUP = (fill: string) => P('M-12 -16 H12 L8 20 H-8Z', fill);
const REUSE = at(0, 4, 1, CUP('#62c24c')) + line('M-24 4 q-4 -30 24 -30 q20 0 24 16 M24 -10 v-12 M24 -10 h-11', '#047857', 4);
const BIGCUPS = at(-16, 0, 1.2, CUP('#e8413a')) + at(18, 0, 1.2, CUP('#4fb3ea'));
const ROUNDCUP = C(0, 0, 24, '#c9ecf7') + C(0, 0, 14, '#fffdf7');
const NUTS = [[-14, 4], [12, -8], [10, 16]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="9" fill="#c98b52" ${L}/>`).join('');
const APPLES = [[-16, 4], [16, 4], [0, -12]].map(([x, y]) => C(x, y, 13, '#e8413a') + line(`M${x} ${y - 13} q1 -5 4 -6`, BROWN)).join('');
const EMPTY = PLATE + at(0, -2, 0.6, CROSS);
const TURNS = head(-20, 6) + head(20, 6) + line('M-18 -20 q18 -16 36 0 M18 -20 h-9 M18 -20 v-9', '#047857', 4);
const TALL = at(-14, -2, 1, person('#e8413a', INK)) + line('M20 -34 V30 M12 -34 H28 M12 30 H28', '#d8423a', 4);
const NOPLAY = at(0, 0, 1, box(-28, -16, 56, 32, '#c9d3da', 14) + C(-13, 0, 6, INK) + C(13, 0, 6, INK)) + CROSS;
const PAVE = at(0, 6, 1.2, ROAD) + at(18, -20, 0.55, SUN);
const NOTHING = at(0, -4, 1, TREE) + txt('…', 30, 0, 30);
const LAMP = (fill: string) => C(0, -6, 17, fill) + box(-8, 10, 16, 12, '#c9d3da', 2);
const OFF = LAMP('#c9d3da') + at(22, 16, 0.6, SHIELD);
const PRETTY = LAMP('#ffe27a') + at(22, -20, 0.45, HEART);
const MORE = at(-20, 4, 0.8, LAMP('#ffe27a')) + at(20, 4, 0.8, LAMP('#ffe27a')) + at(0, -14, 0.8, LAMP('#ffe27a'));
const PESTS = `<ellipse rx="24" ry="14" fill="#9aa4ad" ${L}/>` + C(20, -8, 10, '#9aa4ad') + C(18, -18, 6, '#ffb3c1') + eye(23, -9) + line('M-22 2 q-16 0 -12 -16', '#9aa4ad', 4);
const SICK = head(0, -2, 'sad') + line('M8 8 L28 -6', '#c9d3da', 6) + C(28, -6, 5, '#e8413a');
const SEA = line('M-32 4 q8 -8 16 0 t16 0 t16 0 t16 0 M-32 20 q8 -8 16 0 t16 0 t16 0 t16 0', '#2f8fc4', 5) + at(0, -10, 0.8, LITTER);
const TURTLE_BAG = TURTLE + at(22, -10, 0.55, BAGS);
const STUMP = box(-14, 0, 28, 22, BROWN) + `<ellipse cy="0" rx="14" ry="6" fill="#e0c48c" ${L}/>`;
const NOHOME = at(-14, 4, 1, STUMP) + at(14, -10, 0.8, BIRD);
const WASH = P('M-34 24 Q0 -20 34 24Z', BROWN) + at(-10, -18, 0.8, DROP) + at(12, -22, 0.8, DROP);
const POOR_FIELD = box(-32, -8, 64, 32, '#c9a864') + at(-14, 6, 0.5, DROOPY) + at(14, 6, 0.5, DROOPY);
const CARBON = at(-6, 6, 0.9, SMOKE) + at(20, -16, 0.55, EARTH);
const PANEL = P('M-30 -16 H30 L22 16 H-22Z', '#2f6fd0') + line('M-26 0 H26 M-10 -16 L-8 16 M10 -16 L8 16', '#fffdf7', 2);
const POWER = P('M4 -30 L-16 4 H-2 L-8 30 L18 -8 H4Z', '#ffcf3f');
const CHEAP = at(-10, 4, 1, LAMP('#ffe27a')) + at(20, -8, 0.7, COIN);
const SCHOOL = P('M-24 26 V-4 L0 -24 L24 -4 V26Z', '#f6e3bd') + at(0, 14, 0.7, DOOR) + line('M0 -24 V-38') + P('M0 -38 H14 L0 -31Z', '#4fb3ea');
const SCHOOLBOOKS = at(-12, 0, 0.8, SCHOOL) + at(18, 16, 0.6, BOOK);
const AIRCLEAN = at(0, 4, 0.9, AIR) + at(-24, -16, 0.45, SPARK);
const BIKES = at(-14, -10, 0.8, BIKE) + at(14, 14, 0.8, BIKE);
const COOL = EARTH + at(20, -18, 0.45, SPARK);
const HOMES = (n: number) => (n === 1 ? at(0, 0, 0.9, HOUSE)
  : n === 3 ? at(-18, 4, 0.6, HOUSE) + at(0, -10, 0.6, HOUSE) + at(18, 4, 0.6, HOUSE)
    : [-22, 0, 22].map(x => [-18, 2, 22].map(y => at(x, y, 0.4, HOUSE)).join('')).join(''));
const stack = (m: string, n: number) => (n === 1 ? at(0, 0, 0.9, m) : n === 3 ? at(-18, 4, 0.6, m) + at(0, -10, 0.6, m) + at(18, 4, 0.6, m)
  : [-22, 0, 22].map(x => [-18, 2, 22].map(y => at(x, y, 0.4, m)).join('')).join(''));
const TAP = at(4, 4, 0.9, TAPW);
const PIPE = line('M-32 0 H32', '#4fb3ea', 12) + at(0, -14, 0.6, HOUSE);
const MEAL = head(-18, -8) + head(18, -8) + box(-30, 10, 60, 8, '#c98b52') + line('M-20 18 V30 M20 18 V30', BROWN, 4);
const AMBULANCE = box(-30, -18, 60, 34, '#fffdf7', 6) + line('M-6 -10 V8 M-15 -1 H3', '#d8423a', 6) + C(-16, 18, 8, INK) + C(16, 18, 8, INK);

// ---------- the challenge pictures, keyed by the words in the question ----------
export type Pictured = [label: string, markup: string];

export const REASON_ART: Record<string, Pictured> = {
  'It is cold outside.': ['it is cold', line('M-16 0 H16 M0 -16 V16 M-11 -11 L11 11 M-11 11 L11 -11', '#4fb3ea', 4)],
  'A coat keeps him warm.': ['keeps warm', at(0, 0, 1.6, HEART)],
  'Coats are a bit shiny.': ['shiny', SPARK],
  'His friend has a bike.': ['a bike', BIKE],
  'It keeps her teeth clean.': ['clean teeth', at(0, 0, 0.9, TOOTH) + at(24, -18, 0.45, SPARK)],
  'It stops tooth pain.': ['no pain', at(-6, 4, 0.8, TOOTH) + at(20, -16, 0.7, SHIELD)],
  'The toothbrush is blue.': ['it is blue', BRUSH],
  'It is Tuesday.': ['Tuesday', CALENDAR],
  'It keeps the park clean.': ['clean park', at(-8, 4, 0.9, TREE) + at(20, -14, 0.5, SPARK)],
  'Animals will not eat it.': ['safe animals', at(-6, 4, 0.9, DUCK) + at(20, -18, 0.55, SHIELD)],
  'Bins are round.': ['round bin', at(0, 2, 0.9, ROUNDCUP)],
  'He wants to throw it far away.': ['throw far', line('M-30 20 Q0 -36 28 6', BROWN, 3) + at(26, 10, 0.6, LITTER)],
  'It saves water.': ['saves water', at(-10, 0, 1.6, DROP) + at(16, 10, 0.7, SHIELD)],
  'Water is precious.': ['precious', at(0, 4, 1.7, DROP) + at(18, -18, 0.6, HEART)],
  'The tap is shiny.': ['shiny tap', TAP + at(22, -18, 0.45, SPARK)],
  'She likes the quiet.': ['quiet', txt('shh', 26, 0, 8, '#8b6fd0')],
  'It protects his head.': ['safe head', at(0, 4, 0.8, HELMET) + at(22, -18, 0.55, SHIELD)],
  'It keeps him safe if he falls.': ['safe in a fall', SHIELD],
  'Helmets are fun to carry.': ['fun to carry', HELMET],
  'His shoes are red.': ['red shoes', SHOES],
  'Everyone can draw.': ['all can draw', at(0, 8, 0.8, CRAYONS) + at(0, -22, 0.5, PEOPLE)],
  'Sharing is kind.': ['kind', at(0, 0, 1.6, HEART) + at(0, 24, 0.5, PEOPLE)],
  'Crayons are long.': ['long', at(0, -10, 0.7, CRAYONS) + at(0, 24, 0.8, RULER)],
  'She wants to keep them all.': ['keep them all', box(-28, -6, 56, 30, '#c98b52') + at(0, -14, 0.6, CRAYONS)],
  'Plants need water to grow.': ['plants drink', at(-8, 14, 0.8, TALLPLANT) + at(18, -16, 0.8, DROP)],
  'Dry plants can die.': ['dry plant', DRY_PLANT],
  'Plants are green.': ['green', at(0, 4, 1.4, SPROUT)],
  'He likes the watering can colour.': ['can colour', CAN],
  'It shades her face.': ['shade', at(0, -14, 0.8, HAT) + at(0, 18, 1, head(0, 0))],
  'It helps stop sunburn.': ['no sunburn', at(-12, -8, 0.8, SUN) + at(14, 12, 0.7, SHIELD)],
  'The hat has a button.': ['a button', BUTTON],
  'Her chair is brown.': ['brown chair', CHAIR],
  'Sleep gives him energy.': ['energy', POWER],
  'He can wake up fresh.': ['wake fresh', head(0, 4) + at(22, -20, 0.55, SUN)],
  'His pillow is white.': ['white pillow', PILLOW],
  'The clock is round.': ['round clock', CLOCK],
  'They help her body grow.': ['body grows', at(-12, 0, 0.8, person('#62a653', INK, '', 'happy')) + line('M22 26 V-24 m-9 10 l9 -10 l9 10', '#047857', 5)],
  'They help keep her healthy.': ['healthy', at(-8, 6, 0.8, BROCCOLI) + at(20, -16, 0.8, HEART)],
  'Her plate is big.': ['big plate', PLATE],
  'Green is a short word.': ['short word', box(-32, -16, 64, 32, '#fffdf7', 6) + txt('green', 18)],
  'He can see if a car is coming.': ['sees cars', at(12, 6, 0.7, CAR) + at(-20, -14, 0.8, head(0, 0))],
  'It keeps him safe.': ['stays safe', at(0, 0, 1.1, SHIELD)],
  'The road is long.': ['long road', at(0, 0, 1.4, ROAD)],
  'His bag is new.': ['new bag', BAG],
  'It removes germs.': ['germs go', at(-8, 0, 0.9, GERM) + at(8, 0, 0.8, CROSS)],
  'It helps her not get sick.': ['not sick', head(0, 2) + at(22, -16, 0.6, SHIELD)],
  'The soap is pink.': ['pink soap', SOAP],
  'Her sink is square.': ['square sink', box(-24, -20, 48, 40, '#d8efff') + at(0, -26, 0.6, TAPW)],
  'Nobody will trip over them.': ['no tripping', at(-10, 8, 0.7, TOY) + at(18, -14, 0.7, SHIELD)],
  'He can find them next time.': ['easy to find', at(-8, 6, 0.8, TOY) + line('M14 -6 a12 12 0 1 0 1 0 M22 12 l10 12', BROWN, 4)],
  'Toys have names.': ['toy names', at(0, -6, 0.8, TOY) + box(-22, 14, 44, 18, '#ffcf3f') + txt('Bo', 14, 0, 28)],
  'The door is open.': ['open door', at(0, 4, 1.2, DOOR)],
  'It is good exercise.': ['exercise', SHOES + at(0, -20, 0.6, HEART)],
  'It makes less smoke in the air.': ['less smoke', at(-4, 0, 0.9, SMOKE) + CROSS],
  'Her shoes have laces.': ['laces', SHOES + line('M-22 -2 l10 8 M-12 -2 l-10 8', '#fffdf7', 2)],
  'The school has a bell.': ['a bell', BELL],
  'Others can read it too.': ['others read', at(0, 10, 0.9, BOOK) + at(0, -18, 0.55, PEOPLE)],
  'It is fair to the library.': ['fair', at(-10, 6, 0.8, SCHOOL) + at(20, -16, 0.6, HEART)],
  'The book has pages.': ['pages', BOOK],
  'His desk is small.': ['small desk', box(-22, -4, 44, 8, '#c98b52') + line('M-14 4 V24 M14 4 V24', BROWN, 4)],
  'Trees give shade.': ['shade tree', SHADE],
  'Birds can live in it.': ['bird home', NEST],
  'Tree is a short word.': ['short word', WORD],
  'The class has a clock.': ['a clock', CLOCK],
};

export const EFFECT_ART: Record<string, Pictured> = {
  'The ground is wet and muddy.': ['mud', MUD],
  'The sun is very hot.': ['hot sun', HOT],
  'The shops are closed.': ['shops shut', SHUT],
  'The ice melted into water.': ['melts', PUDDLE + at(-6, -18, 0.8, DROP)],
  'The ice grew bigger.': ['grows', BIG_ICE],
  'The table turned blue.': ['blue table', BLUE_TABLE],
  'The plant went dry and droopy.': ['droopy', at(0, 8, 1, DRY_PLANT)],
  'The plant grew very tall.': ['very tall', at(0, 8, 0.9, TALLPLANT)],
  'The plant made a loud noise.': ['noisy', at(-4, 8, 0.9, NOISY)],
  'The torch stopped shining.': ['goes dark', TORCH_OFF],
  'The torch got brighter.': ['brighter', TORCH_BRIGHT],
  'The torch began to sing.': ['sings', TORCH_SING],
  'The ice cream fell on the floor.': ['on the floor', DROPPED],
  'The ice cream flew up high.': ['flies up', FLYING],
  'The floor became a cake.': ['cake floor', CAKE],
  'The cars stopped.': ['cars stop', STOPPED],
  'The cars went faster.': ['go faster', FAST],
  'The cars flew away.': ['fly away', FLYCAR],
  'Fewer germs spread around.': ['fewer germs', at(-12, 0, 0.8, GERM) + at(20, -4, 0.6, CLEAN)],
  'More germs spread around.': ['more germs', MANYGERMS],
  'The soap got angry.': ['angry soap', ANGRY],
};

export const WEIGH_ART: Record<string, Pictured> = {
  'The farm, because everyone can join in': ['farm: all go', at(-12, 0, 0.95, BARN) + at(26, -16, 0.45, PEOPLE)],
  'The mountain, because it is the highest': ['mountain: highest', HILL],
  'The far hill, because it is a long walk': ['hill: long walk', LONGWALK],
  'Apple slices, because everyone can eat them': ['apples: all eat', APPLES],
  'Nut bars, because nuts are tasty': ['nuts: tasty', NUTS],
  'Nothing, because snacks are boring': ['no snack', EMPTY],
  'Take turns, because both get to play': ['take turns', TURNS],
  'The bigger child plays, because he is taller': ['tall one plays', TALL],
  'Nobody plays, because it is too hard': ['nobody plays', NOPLAY],
  'Plant trees, because they give shade and homes to birds': ['trees: shade', at(-8, 4, 1, TREE) + at(20, -16, 0.7, BIRD)],
  'Pave it, because grey is a nice colour': ['pave: grey', GREY],
  'Do nothing, because trees are green': ['do nothing', NOTHING],
  'Switch them off, because it saves energy': ['off: saves', OFF],
  'Leave them on, because lights look pretty': ['on: pretty', PRETTY],
  'Turn on more, because it is fun': ['more: fun', MORE],
  'Reusable cups, because they make less rubbish': ['wash, reuse', REUSE],
  'Plastic cups, because they are the biggest': ['plastic: big', BIGCUPS],
  'No cups, because cups are round': ['no cups', at(0, 0, 0.9, ROUNDCUP) + CROSS],
};

/** Grade 3 chain links and ranked choices. A leading emoji in the question text is not part of the key. */
export const STEP_ART: Record<string, Pictured> = {
  'Fish in the river die': ['fish die', DEADFISH],
  'Local fishers lose their catch': ['no catch', NET],
  'Fish become rare in shops': ['few in shops', SHOP],
  'Far-away towns pay more for fish': ['far towns pay', FARFISH],
  'Animals lose their homes': ['lose homes', NOHOME],
  'The soil washes away in rain': ['soil washes', WASH],
  'Farm fields get poor soil': ['poor fields', POOR_FIELD],
  'Less forest means more carbon in the air': ['more carbon', CARBON],
  'Pests come to the street': ['pests', PESTS],
  'Families get sick': ['get sick', SICK],
  'Rain washes rubbish to the sea': ['to the sea', SEA],
  'Sea animals eat the plastic': ['eat plastic', TURTLE_BAG],
  'The village makes its own power': ['own power', PANEL],
  'Families pay less for power': ['pay less', CHEAP],
  'The school gets money for books': ['school books', SCHOOLBOOKS],
  'Less smoke goes into the air': ['less smoke', AIRCLEAN],
  'More people ride bikes': ['more bikes', BIKES],
  'Fewer cars use the roads': ['fewer cars', NOCARS],
  'The air in town gets cleaner': ['clean air', AIR],
  'The town makes less global warming': ['cooler Earth', COOL],
  'Feeds 3 families': ['3 families', HOMES(1)],
  'Feeds 30 families': ['30 families', HOMES(3)],
  'Feeds 300 families': ['300 families', HOMES(9)],
  'A tap for 5 homes': ['5 homes', TAP],
  'A tap for 50 homes': ['50 homes', at(-10, 0, 0.8, TAP) + at(18, 10, 0.7, HOUSE)],
  'A pipe for 500 homes': ['500 homes', PIPE],
  'Books for 10 children': ['10 children', stack(BOOK, 1)],
  'Books for 100 children': ['100 children', stack(BOOK, 3)],
  'Books for 1000 children': ['1000 children', stack(BOOK, 9)],
  'Shade for 20 people': ['20 people', stack(TREE, 1)],
  'Shade for 200 people': ['200 people', stack(TREE, 3)],
  'Shade for 2000 people': ['2000 people', stack(TREE, 9)],
  'Helps 4 patients a day': ['4 a day', stack(AMBULANCE, 1)],
  'Helps 40 patients a day': ['40 a day', stack(AMBULANCE, 3)],
  'Helps 400 patients a day': ['400 a day', stack(AMBULANCE, 9)],
};

/** The picture at the top of the page, keyed by the first line of the question. */
export type SceneArt = { who?: 'boy' | 'girl' | 'teacher'; thing: string; title: string };
const scene = (title: string, thing: string, who?: SceneArt['who']): SceneArt => ({ title, thing, who });
export const SCENE_ART: Record<string, SceneArt> = {
  'Sam puts on a coat.': scene('Sam puts on a coat.', COAT, 'boy'),
  'Mia brushes her teeth.': scene('Mia brushes her teeth.', BRUSH, 'girl'),
  'Leo puts his rubbish in the bin.': scene('Leo uses the bin.', BIN, 'boy'),
  'Ana turns off the tap.': scene('Ana turns off the tap.', TAPW, 'girl'),
  'Ravi wears a helmet on his bike.': scene('Ravi wears a helmet.', HELMET, 'boy'),
  'Zoe shares her crayons.': scene('Zoe shares crayons.', CRAYONS, 'girl'),
  'Ben waters the plants.': scene('Ben waters plants.', CAN, 'boy'),
  'Tia wears a hat in the sun.': scene('Tia wears a hat.', HAT, 'girl'),
  'Omar goes to bed early.': scene('Omar goes to bed.', ZZ, 'boy'),
  'Lila eats vegetables.': scene('Lila eats vegetables.', BROCCOLI, 'girl'),
  'Jon looks both ways before crossing.': scene('Jon looks both ways.', CAR, 'boy'),
  'Nina washes her hands.': scene('Nina washes hands.', SOAP, 'girl'),
  'Kai tidies his toys.': scene('Kai tidies toys.', TOY, 'boy'),
  'Eva walks to school.': scene('Eva walks to school.', SCHOOL, 'girl'),
  'Raj returns his library book on time.': scene('Raj returns a book.', BOOK, 'boy'),
  'The class plants a tree.': scene('The class plants a tree.', TREE, 'teacher'),
  'It rained all night.': scene('It rained all night.', at(0, -6, 1.4, CLOUD) + at(-16, 26, 0.8, DROP) + at(16, 28, 0.8, DROP)),
  'Dan left ice on the table.': scene('Dan left ice out.', at(0, -6, 1.4, ICE) + at(0, 26, 1, box(-48, -4, 96, 10, '#c98b52')) + at(44, -24, 0.9, SUN)),
  'Nobody watered the plant.': scene('No water all week.', at(-12, 6, 1.3, POT) + at(24, -10, 1, SUN)),
  'The torch battery ran out.': scene('The battery ran out.', box(-26, -14, 48, 28, '#62c24c') + box(22, -6, 8, 12, '#c9d3da') + txt('0', 20, -2, 7)),
  'Lily dropped her ice cream.': scene('Lily let go.', at(0, -8, 1.2, CONE) + line('M-22 -20 v26 M22 -20 v26', '#9aa4ad', 3)),
  'The traffic light turned red.': scene('The light turns red.', box(-14, -34, 28, 66, INK, 8) + C(0, -20, 9, '#e8413a') + C(0, 0, 9, '#6b5648') + C(0, 20, 9, '#6b5648')),
  'Kids washed their hands well.': scene('Kids wash their hands.', at(-16, 4, 1, SOAP) + at(28, 0, 1, head(0, 0))),
  'The class picks a trip. One child cannot walk far.': scene('A trip for all.', at(-8, -4, 1, PEOPLE) + line('M36 -14 V26 M36 -14 q14 -4 12 8', BROWN, 6)),
  'The class chooses a snack for everyone. One child is allergic to nuts.': scene('A snack for all.', at(0, 14, 1.2, PLATE) + at(0, -18, 0.8, PEOPLE)),
  'Two children want one game. They have ten minutes.': scene('One game, two friends.', at(-22, 0, 1, TURNS) + at(40, 0, 0.8, CLOCK)),
  'The town can plant trees or pave the park.': scene('What for our park?', at(-30, 0, 1, TREE) + at(30, 10, 1.4, ROAD)),
  'The room is empty but the lights are on.': scene('Empty room, lights on.', LAMP('#ffe27a') + at(36, 6, 1, CHAIR)),
  'A party can use plastic cups or cups to wash and reuse.': scene('Cups for a party.', at(-22, 0, 1.3, CUP('#e8413a')) + at(22, 0, 1.3, CUP('#62c24c'))),
  'A factory pours waste into a river.': scene('A factory spills waste.', FACTORY),
  'People cut down a big forest.': scene('A forest is cut down.', at(-22, 6, 1, STUMP) + at(22, 0, 1, TREE)),
  'A town leaves its rubbish in the street.': scene('Rubbish in the street.', at(-18, 6, 1.2, LITTER) + at(30, 0, 0.9, BIN)),
  'A village puts solar panels on its roofs.': scene('Solar panels go up.', at(-6, 6, 1.1, HOUSE) + at(30, -18, 0.7, PANEL)),
  'A town builds safe bike lanes.': scene('Safe bike lanes.', at(0, -4, 1.3, BIKE) + line('M-40 26 H40', '#047857', 6)),
  'A town can share food in three ways.': scene('Sharing food.', MEAL),
  'A village can fix water in three ways.': scene('Water for homes.', at(-14, 0, 1, TAPW) + at(26, 6, 0.9, HOUSE)),
  'A school can give books in three ways.': scene('Books to give.', at(0, 0, 1.3, BOOK)),
  'A city can plant trees in three places.': scene('Trees for shade.', at(-18, 0, 1, TREE) + at(30, -14, 0.8, SUN)),
  'A hospital can help in three ways.': scene('A hospital helps.', AMBULANCE),
};
