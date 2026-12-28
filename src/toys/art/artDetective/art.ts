// Cut-paper drawings for Art Detective (approved mockup phase2-artdetective-popup.html). Centred on 0,0.
// Challenge pictures are keyed by the emoji or words in the question, so no pack is bundled.
import { L, friend } from '../../math/measureIt/art';
import { at, BOAT, BOOK, C, CLOUD, DROP, FIG, FISH, HEART, INK, KITE, line, P, person, PUDDLE, SUN } from '../../gp/whoseView/art';
import { card, COW, MOON, TREE } from '../../gp/questionQuest/art';
import { BUS, CRAYON, RAINBOW, SPEECH, txt, WHALE } from '../../gp/teamUp/art';
import { BIN, FLOWER, HOUSE, SPARK, UMBRELLA } from '../../gp/causeChain/art';
import { APPLE, CROWN, FACE, LENS } from '../../gp/myPlanet/art';
import { BULB } from '../../gp/sourceSleuth/art';

export { at, BOOK, BULB, C, card, CLOUD, CRAYON, CROWN, DROP, FACE, FIG, FLOWER, friend, HEART, HOUSE, L, LENS, line, MOON, P, RAINBOW, SUN, TREE, txt };

const BROWN2 = '#8a5a34';
const at_ = (markup: string, x: number, y: number, k = 1) => at(x, y, k, markup);
const eye = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="4.8" fill="${INK}"/><circle cx="${x + 1.2}" cy="${y - 1.8}" r="1.5" fill="#fff"/>`;

export const CRAB=line('M-20 8 l-10 10 M-12 12 l-4 12 M20 8 l10 10 M12 12 l4 12','#d8423a',4)+P('M-20 -6 Q-38 -10 -32 -24 L-26 -16 L-22 -26 Q-12 -16 -20 -6Z M20 -6 Q38 -10 32 -24 L26 -16 L22 -26 Q12 -16 20 -6Z','#e8413a')+`<ellipse cy="4" rx="24" ry="15" fill="#f5655a" ${L}/>`+eye(-8,0)+eye(8,0);
export const TRACTOR=P('M-28 6 V-10 H-6 V-26 H16 V-8 H28 V6Z','#4f8f46')+P('M-1 -21 H11 V-10 H-1Z','#c9ecf7')+C(-16,12,12,'#3a2a24')+C(-16,12,4,'#ffcf3f')+C(20,16,8,'#3a2a24');
export const OWL=at_(friend('Hoho the owl', 'calm', .3),0,26);
export const ROCKET=P('M0 -30 Q18 -14 12 14 H-12 Q-18 -14 0 -30Z','#fffdf7')+P('M-12 2 L-24 20 L-12 14Z M12 2 L24 20 L12 14Z','#e8413a')+C(0,-8,7,'#4fb3ea')+P('M-8 14 Q0 34 8 14Z','#ffcf3f');
export const PAINTED=P('M-28 -24 H28 V24 H-28Z','#c98b52')+P('M-21 -17 H21 V17 H-21Z','#c9ecf7')+P('M-21 17 Q-6 -8 6 17Z','#62c24c')+C(10,-6,6,'#ffcf3f');
export const STATUE=P('M-20 16 H20 V28 H-20Z','#9aa4ad')+P('M-11 16 Q-14 -2 -4 -8 H4 Q14 -2 11 16Z','#c9d3da')+C(0,-18,11,'#c9d3da')+line('M-4 -20 h1 M4 -20 h1 M-4 -13 q4 4 8 0');
export const MASK=P('M-22 -24 Q0 -34 22 -24 Q24 8 0 28 Q-24 8 -22 -24Z','#ff8a3c')+P('M-14 -10 q7 -8 12 0 q-6 6 -12 0Z M14 -10 q-7 -8 -12 0 q6 6 12 0Z','#fffdf7')+line('M-8 10 q8 8 16 0')+line('M-16 -22 l5 8 M0 -27 v10 M16 -22 l-5 8','#1f5566',4);
export const PAINTPOT=P('M-10 -26 H10 V-18 Q26 -8 22 12 Q18 28 0 28 Q-18 28 -22 12 Q-26 -8 -10 -18Z','#c96b42')+line('M-20 2 q7 -8 13 0 t13 0 t13 0','#ffcf3f',4)+line('M-18 14 h36','#1f5566',4);
export const WEAVE=P('M-24 -22 H24 V22 H-24Z','#f2d38a')+line('M-12 -22 V22 M0 -22 V22 M12 -22 V22','#e8413a',5)+line('M-24 -11 H24 M-24 3 H24 M-24 15 H24','#1f5566',3);
export const ROCK=P('M-28 20 Q-32 -6 -8 -16 Q18 -26 28 2 Q34 20 18 20Z','#9a9fae')+line('M-10 -4 l8 6 l-4 8');
export const PUDDLEPIC=at_(PUDDLE,0,8,1)+at_(DROP,0,-12,1);
export const DRYLEAF=P('M-24 14 C-28 -16 0 -28 24 -20 C20 6 2 22 -24 14Z','#c98b52')+line('M-24 14 L16 -12',BROWN2,3);
export const BANANA=P('M-24 -14 Q-10 20 24 8 L28 16 Q-16 36 -30 -10Z','#ffd766');
export const NAP=C(0,4,20,'#f6cfa6')+line('M-10 0 q4 4 8 0 M2 0 q4 4 8 0 M-5 12 h10')+txt('z z',18,-20);
export const SNEEZE=C(-6,2,20,'#f6cfa6')+line('M-16 -4 l8 3 l-8 3 M4 -4 l-8 3 l8 3')+`<ellipse cx="-6" cy="12" rx="6" ry="7" fill="#8a2a2a"/>`+line('M20 -2 l12 -6 M20 8 h14 M20 16 l12 6','#4fb3ea',4);
export const GIFT=P('M-20 -8 H20 V24 H-20Z','#e8413a')+P('M-24 -16 H24 V-6 H-24Z','#d8423a')+P('M-4 -16 H4 V24 H-4Z','#ffcf3f')+P('M0 -16 Q-22 -36 -12 -16Z M0 -16 Q22 -36 12 -16Z','#ffcf3f');
export const CAMERA=P('M-28 -14 H-12 L-7 -22 H9 L14 -14 H28 V20 H-28Z','#1f5566')+C(0,3,12,'#c9ecf7')+C(0,3,5,'#3a2a24');
export const CUSHION=P('M-26 -18 Q0 -10 26 -18 Q18 0 26 20 Q0 12 -26 20 Q-18 0 -26 -18Z','#ffb3c1')+at_(FLOWER,0,4,.6);
export const CACTUS=P('M-7 28 V-20 Q0 -32 7 -20 V28Z','#4f8f46')+line('M-7 6 H-18 V-10 M7 0 H18 V-16','#4f8f46',8);
export const OCTO=line('M-16 8 q-12 6 -10 20 M-7 12 q-4 10 0 20 M7 12 q4 10 0 20 M16 8 q12 6 10 20','#8b6fd0',7)+P('M-22 12 Q-28 -28 0 -28 Q28 -28 22 12Z','#a98be0')+eye(-8,-6)+eye(8,-6);
export const SHELL=P('M0 20 L-28 -4 Q-22 -24 0 -24 Q22 -24 28 -4Z','#ffb3c1')+line('M0 20 L-16 -18 M0 20 V-24 M0 20 L16 -18');
export const STAMPED=[[-18,12],[0,-10],[18,10]].map(([x,y])=>at_(`<ellipse cy="5" rx="8" ry="7" fill="#8b6fd0"/>`+[-7,0,7].map(d=>`<circle cx="${d}" cy="-6" r="3.5" fill="#8b6fd0"/>`).join(''),x,y)).join('');
export const PENCIL=P('M-8 -20 H8 V14 L0 28 L-8 14Z','#ffcf3f')+P('M-8 -20 V-28 H8 V-20Z','#ffb3c1')+P('M-3 23 L0 28 L3 23Z','#3a2a24');
export const SKETCH=P('M-26 -24 H26 V24 H-26Z','#fffdf7')+line('M-16 14 Q-4 -18 4 2 T18 -8 M-14 14 h28','#6b5648',2.5);
export const HANDS=[[-12,4],[12,-4]].map(([x,y])=>at_(P('M-9 14 V-2 L-12 -10 L-8 -11 L-5 -4 V-16 H-1 V-4 V-18 H3 V-4 V-16 H7 V-2 L9 14Z','#c96b42'),x,y)).join('');
export const PBRUSH=P('M14 -30 L24 -22 L2 6 L-8 -2Z','#c98b52')+P('M-8 -2 L2 6 L-3 12 L-13 4Z','#c9d3da')+P('M-13 4 L-3 12 Q-8 30 -28 28 Q-18 20 -13 4Z','#e8413a');
export const SKIN=HANDS.replace(/#c96b42/g,'#f6cfa6');
export const STAR=P('M0 -18 L5 -6 L18 -5 L8 4 L11 17 L0 10 L-11 17 L-8 4 L-18 -5 L-5 -6Z','#ffcf3f');
export const BUFFALO=P('M-26 6 Q-28 -18 -4 -16 Q10 -24 22 -10 L32 -6 L22 4 L20 22 H12 L10 8 H-14 L-16 22 H-24Z','#9a6038')+line('M24 -12 q8 -8 10 -2',INK,3);
export const TABLET=P('M-28 -20 H28 V20 H-28Z','#3a2a24')+P('M-23 -15 H23 V15 H-23Z','#c9ecf7')+at_(FLOWER,0,0,.55)+line('M14 26 L32 2',INK,4);
export const LAMPART=P('M-24 24 V-4 Q-24 -28 0 -28 Q24 -28 24 -4 V24','none')+[[-18,-10],[0,-22],[18,-10],[-20,10],[20,10]].map(([x,y],i)=>C(x,y,5,['#ffe27a','#e8413a','#4fb3ea','#62c24c','#8b6fd0'][i])).join('');
export const MURAL=P('M-30 -24 H30 V24 H-30Z','#c96b42')+line('M-30 -8 H30 M-30 8 H30 M-10 -24 V-8 M10 -8 V8 M-10 8 V24','#f6e3bd',2)+at_(ROCKET,0,0,.65);
export const PHOTOS=P('M-28 -22 H4 V10 H-28Z','#fffdf7')+P('M-24 -18 H0 V4 H-24Z','#4fb3ea')+P('M-6 -8 H28 V26 H-6Z','#fffdf7')+P('M-2 -4 H24 V20 H-2Z','#62c24c');
export const PORTRAIT=P('M-26 -28 H26 V28 H-26Z','#c98b52')+P('M-19 -21 H19 V21 H-19Z','#6b5648')+C(0,-4,10,'#f6cfa6')+P('M-14 21 Q0 0 14 21Z','#e8413a')+at_(P('M-3 -6 H3 V10 H-3Z','#fffdf7')+P('M0 -16 q6 7 0 10 q-6 -3 0 -10Z','#ffcf3f'),30,16);
export const CAVEHAND=P('M-28 -20 Q0 -32 28 -20 Q34 8 24 26 H-26 Q-34 4 -28 -20Z','#c9a864')+at_(HANDS,0,0,.9);
export const KING=P('M-20 22 H20 V30 H-20Z','#9aa4ad')+P('M-10 22 Q-12 -2 0 -4 Q12 -2 10 22Z','#c9d3da')+C(0,-12,9,'#c9d3da')+at_(CROWN,0,-24,.55);

// ---------- shapes and lines, grade 2 ----------
const HEX: Record<string, string> = { red: '#e8413a', blue: '#4fb3ea', yellow: '#ffcf3f', green: '#62c24c' };
export function shape(draw: string, colour: string): string {
  const c = HEX[colour];
  if (draw === 'circle') return C(0, 0, 28, c);
  if (draw === 'square') return P('M-26 -26 H26 V26 H-26Z', c);
  if (draw === 'triangle') return P('M0 -30 L30 24 H-30Z', c);
  if (draw === 'straight line') return line('M-36 0 H36', c, 10);
  if (draw === 'wavy line') return line('M-36 0 q9 -20 18 0 t18 0 t18 0 t18 0', c, 10);
  return line('M-34 14 L-17 -14 L0 14 L17 -14 L34 14', c, 10);
}

// ---------- things, keyed by the emoji the pack uses ----------
const SNAIL = `<ellipse cx="4" cy="16" rx="28" ry="9" fill="#f2d38a" ${L}/>` + C(6, -2, 18, '#c96b42') + line('M6 -2 q8 0 6 8 q-10 8 -16 -4 q0 -14 14 -12', '#fffdf7', 3) + line('M-20 12 l-6 -18 M-14 12 l2 -18') + eye(-26, -8) + eye(-12, -8);
const BUTTERFLY = P('M0 0 C-26 -30 -40 0 -14 6 C-30 20 -8 30 0 8Z', '#ff8a3c') + P('M0 0 C26 -30 40 0 14 6 C30 20 8 30 0 8Z', '#8b6fd0') + line('M0 -8 V20 M0 -8 l-6 -10 M0 -8 l6 -10', INK, 3.5);
const HEN = `<ellipse cy="8" rx="22" ry="17" fill="#fffdf7" ${L}/>` + C(12, -12, 12, '#fffdf7') + P('M6 -22 q3 -9 7 0 q5 -8 8 2Z', '#e8413a') + P('M23 -12 L34 -9 L23 -5Z', '#ff8a3c') + eye(15, -14) + line('M-6 25 v6 M8 25 v6', '#ff8a3c', 4);
const PENGUIN = `<ellipse rx="19" ry="26" fill="#3a2a24"/><ellipse cy="5" rx="12" ry="18" fill="#fffdf7"/>` + eye(-6, -12).replace(INK, '#fffdf7') + eye(6, -12).replace(INK, '#fffdf7') + P('M-5 -6 H5 L0 2Z', '#ff8a3c') + P('M-14 24 h11 v6 h-11Z M3 24 h11 v6 h-11Z', '#ff8a3c');
const CORN = P('M0 -28 Q18 -14 12 18 Q6 28 0 28 Q-6 28 -12 18 Q-18 -14 0 -28Z', '#ffcf3f') + line('M-9 -10 H9 M-11 0 H11 M-10 10 H10 M0 -22 V22', '#e8a013', 2) + P('M0 30 Q-30 16 -18 -12 Q-10 14 0 30Z M0 30 Q30 16 18 -12 Q10 14 0 30Z', '#62c24c');
const BALLOON = `<ellipse cy="-8" rx="18" ry="22" fill="#e8413a" ${L}/>` + P('M-4 13 H4 L0 18Z', '#e8413a') + line('M0 18 q-8 6 0 10 q8 4 0 8');
const CAR = P('M-32 14 V0 Q-30 -4 -20 -4 L-12 -20 H14 L24 -4 Q32 -4 32 4 V14Z', '#d8423a') + P('M-9 -16 H1 V-5 H-15Z M5 -16 H12 L19 -5 H5Z', '#c9ecf7') + C(-18, 16, 9, INK) + C(18, 16, 9, INK) + C(-18, 16, 3.5, '#ffd766') + C(18, 16, 3.5, '#ffd766');
const FLAKE = line('M0 -24 V24 M-21 -12 L21 12 M-21 12 L21 -12 M-6 -20 L0 -14 L6 -20 M-6 20 L0 14 L6 20', '#4fb3ea', 4);
const SNOWMAN = C(0, 10, 18, '#fffdf7') + C(0, -16, 12, '#fffdf7') + eye(-4, -18) + eye(4, -18) + P('M0 -15 L13 -12 L0 -9Z', '#ff8a3c') + C(0, 6, 2.5, INK) + C(0, 16, 2.5, INK);
const GLOVE = P('M-14 26 V4 Q-28 -2 -22 -10 Q-18 -14 -12 -8 V-18 Q-10 -28 2 -28 Q16 -26 16 -12 V26Z', '#e8413a') + P('M-14 16 H16 V28 H-14Z', '#fffdf7');
const BEACH = line('M0 -18 L8 30', BROWN2, 5) + P('M-30 -8 Q-24 -34 4 -30 Q30 -24 28 -2 Q14 -14 4 -6 Q-12 -18 -30 -8Z', '#ff8a3c') + P('M-24 30 q24 -10 48 0Z', '#f2d38a');
const MONKEY = C(-22, -4, 10, '#9a6038') + C(22, -4, 10, '#9a6038') + C(0, 0, 23, '#9a6038') + `<ellipse cy="6" rx="16" ry="15" fill="#f6cfa6" ${L}/>` + eye(-7, -1) + eye(7, -1) + line('M-7 11 q7 6 14 0');
const PALM = P('M-6 30 Q-2 4 2 -14 H8 Q6 8 6 30Z', BROWN2) + P('M4 -14 Q-16 -34 -32 -14 Q-12 -18 4 -14Z M4 -14 Q22 -36 36 -14 Q18 -20 4 -14Z M4 -14 Q-10 -6 -18 10 Q0 -2 4 -14Z M4 -14 Q20 -8 26 10 Q10 -2 4 -14Z', '#4f8f46');
const PARROT = `<ellipse rx="15" ry="22" fill="#62c24c" ${L}/>` + C(0, -20, 12, '#e8413a') + P('M8 -22 Q24 -20 12 -8 L8 -14Z', '#ffcf3f') + eye(2, -23) + P('M-10 14 L-18 34 L-2 20Z', '#4fb3ea') + P('M-12 -2 Q4 6 -4 16 Q-16 10 -12 -2Z', '#4fb3ea');
const SATELLITE = P('M-9 -10 H9 V10 H-9Z', '#c9d3da') + P('M-34 -8 H-14 V8 H-34Z M14 -8 H34 V8 H14Z', '#4fb3ea') + line('M-14 0 H-9 M9 0 H14 M-24 -8 V8 M24 -8 V8 M0 -10 V-20') + C(0, -23, 4, '#e8413a');
export const PLANET = C(0, 0, 20, '#ff8a3c') + `<ellipse rx="34" ry="9" fill="none" stroke="#8a5a34" stroke-width="4" transform="rotate(-18)"/>` + eye(-7, -5) + eye(7, -5);
const RUBBISH = at(-6, 0, 0.9, BIN) + at(20, 18, 0.55, P('M-16 8 L-8 -6 L2 -2 L12 -8 L16 6 L4 12Z', '#fffdf7'));
const COLD = FACE('sad') + at(20, -20, 0.55, FLAKE) + at(-24, 16, 0.45, FLAKE);

export const THING: Record<string, string> = {
  '☀️': SUN, '⛵': BOAT, '🦀': CRAB, '🚜': TRACTOR, '⛄': SNOWMAN, '🦉': OWL, '🌷': FLOWER, '🦋': BUTTERFLY, '🐌': SNAIL,
  '🚀': ROCKET, '🐙': OCTO, '🚗': CAR, '🌙': MOON, '⭐': STAR, '🌽': CORN, '🐠': FISH, '🎈': BALLOON, '🐄': COW, '🐔': HEN,
  '🐳': WHALE, '🪐': PLANET, '🏠': HOUSE, '🚌': BUS, '🌳': TREE, '🐚': SHELL, '🐧': PENGUIN, '🎁': GIFT, '📖': BOOK,
  '😊': FACE('happy'), '📸': CAMERA, '😴': NAP, '🤧': SNEEZE, '🗑️': RUBBISH, '🥶': COLD, '🖼️': PAINTED, '🗿': STATUE,
  '🎭': MASK, '🧶': WEAVE, '🏺': PAINTPOT, '☁️': CLOUD, '🪨': ROCK, '💧': PUDDLEPIC, '🍂': DRYLEAF, '🍌': BANANA,
  '🌵': CACTUS, '❄️': FLAKE, '🧤': GLOVE, '🏖️': BEACH, '🐒': MONKEY, '🌴': PALM, '🦜': PARROT, '🛰️': SATELLITE,
  '🐾🐾🐾': STAMPED, '✏️': SKETCH,
};
/** Picture for a grade 1 card such as "☀️ Sun". */
export const ticked = (option: string) => (option === '🏠 Decorate' ? PAINTED : THING[option.split(' ')[0]]);

// ---------- grade 3: sorting ----------
export type Pictured = [label: string, markup: string];
const dots = (a: string, b: string) => C(-12, 0, 14, a) + C(12, 0, 14, b);
const stroke = (d: string) => line(d, '#6b5648', 5);
const says = (icon: string, k = 0.55) => SPEECH(at(0, -5, k, icon));
const two = (a: string, b: string) => at(-17, 0, 0.6, a) + at(17, 0, 0.6, b);
const BAT = P('M0 -6 Q-12 -22 -34 -12 Q-24 -8 -26 4 Q-14 -2 -10 10 Q-4 2 0 8 Q4 2 10 10 Q14 -2 26 4 Q24 -8 34 -12 Q12 -22 0 -6Z', '#8b6fd0') + eye(-4, -2) + eye(4, -2);
const ANT = C(-14, 6, 7, '#6b5648') + C(0, 6, 7, '#6b5648') + C(14, 2, 9, '#6b5648') + line('M-14 13 l-4 9 M0 13 v9 M10 11 l4 9 M18 -6 l4 -8 M10 -6 l-2 -8') + eye(17, 0);
const BASKET = P('M-26 0 H26 L18 22 H-18Z', '#c98b52') + line('M-16 0 Q0 -30 16 0 M-20 9 H20');
const WAVE = line('M-30 16 q8 -9 15 0 t15 0 t15 0 t15 0', '#2f7de1', 4);
export const SORT_ART: Record<string, Pictured> = {
  'cool colours': ['cool', dots('#4fb3ea', '#62c24c')], 'soft wavy lines': ['soft lines', stroke('M-30 0 q8 -18 15 0 t15 0 t15 0 t15 0')],
  'warm colours': ['warm', dots('#e8413a', '#ffcf3f')], 'sharp zigzags': ['zigzags', stroke('M-28 12 L-14 -14 L0 12 L14 -14 L28 12')],
  'mostly white': ['white', dots('#fffdf7', '#eef4f8')], 'a cold place': ['cold', SNOWMAN],
  'mostly sandy': ['sandy', dots('#f2d38a', '#c9a864')], 'a hot place': ['hot', two(SUN, CACTUS)],
  'straight edges': ['straight', P('M-24 24 V-22 H0 V24Z M4 24 V-6 H24 V24Z', '#c9d3da')], 'a busy street': ['busy', two(CAR, BUS)],
  'leafy shapes': ['leafy', two(TREE, FLOWER)], 'a quiet wood': ['quiet', two(TREE, TREE)],
  'bright light': ['bright', SPARK + at(0, 0, 0.6, SUN)], 'daytime': ['day', SUN],
  'dark background': ['dark', card(52, 46, '#27345c') + at(0, 0, 0.5, STAR)], 'night time': ['night', two(MOON, BAT)],

  'I like your bright sky. Maybe add a bird.': ['nice sky!', says(SUN, 0.45)],
  'Your lines look fast! Could you colour them?': ['fast lines!', says(line('M-24 -10 H20 M-30 0 H26 M-20 10 H24', '#4fb3ea', 5))],
  'The big tree is great. Try adding roots.': ['add roots?', says(TREE)],
  'I see a happy cat. A dark outline may help.': ['happy cat!', says(friend('Cat', 'happy', 0.3).replace('translate(-100 -207)', 'translate(-100 -100)'))],
  'Nice pattern! You could repeat it once more.': ['nice pattern!', says(C(-18, 0, 8, '#e8413a') + C(0, 0, 8, '#4fb3ea') + C(18, 0, 8, '#e8413a'), 0.8)],
  'It is bad.': ['it is bad', says(FACE('sad'), 0.5)], 'Mine is much better.': ['I win', says(CROWN, 0.8)],
  'I do not care.': ['don\'t care', says(line('M-12 0 H12 M-20 -12 l6 4 M20 -12 l-6 4'), 0.8)],
  'That is silly.': ['silly', says(FACE('calm'), 0.5)], 'Do it all again.': ['all again', says(line('M-14 0 A14 14 0 1 1 -6 12 M-22 -2 L-14 2 L-9 -8', '#d8423a', 5), 0.9)],

  'Hand prints on a cave wall': ['cave hands', CAVEHAND], 'Animals scratched into rock': ['rock animals', ROCK + at(0, 2, 0.6, BUFFALO)],
  'A portrait painted by candle light': ['by candle', PORTRAIT], 'A statue of a king with a horse cart': ['king statue', KING],
  'A drawing made on a tablet': ['tablet art', TABLET], 'A collage of phone photos': ['photos', PHOTOS],
  'Art made with electric lights': ['light art', LAMPART], 'A mural of a rocket launch': ['rocket mural', MURAL],

  'A child and a dog': ['child, dog', at(-12, 26, 0.6, FIG.kid('calm')) + at(14, 26, 0.7, FIG.dog('calm'))],
  'On a path outside': ['on a path', line('M-30 16 Q0 -20 30 16', BROWN2, 12) + at(-16, -4, 0.6, TREE)],
  'Rain starts to fall': ['rain starts', at(0, -8, 0.8, CLOUD) + at(-12, 16, 0.8, DROP) + at(10, 18, 0.8, DROP)],
  'They open an umbrella': ['umbrella up', UMBRELLA],
  'A family': ['a family', at(-20, 24, 0.55, FIG.washer('happy')) + at(18, 24, 0.55, FIG.farmer('happy')) + at(0, 28, 0.45, FIG.girl('happy'))],
  'In a grassy park': ['in a park', P('M-32 24 q32 -16 64 0Z', '#62c24c') + at(0, -2, 0.8, TREE)],
  'Ants march to the food': ['ants march', at(-14, -6, 0.8, ANT) + at(12, 14, 0.8, ANT)],
  'Someone opens the basket': ['opens basket', BASKET + at(14, -16, 0.6, APPLE)],
  'A girl': ['a girl', at(0, 30, 0.85, FIG.girl('happy'))], 'Next to a tall tree': ['by a tree', at(0, 0, 1.1, TREE)],
  'The kite gets stuck': ['kite stuck', at(0, 6, 0.9, TREE) + at(8, -16, 0.8, KITE)],
  'She pulls the string': ['she pulls', at(-10, 30, 0.7, FIG.girl('calm')) + line('M0 4 L28 -26') + at(22, -20, 0.5, KITE)],
  'An old sailor': ['old sailor', at(0, 30, 0.85, FIG.neighbour('happy'))], 'At the harbour': ['at harbour', at(0, -4, 0.9, BOAT) + WAVE],
  'The boat sails away': ['sails away', at(8, -6, 0.7, BOAT) + line('M-30 -2 h14 M-32 8 h12') + WAVE],
  'The sun goes down': ['sun sets', at(0, -6, 0.9, SUN) + P('M-32 4 H32 V24 H-32Z', '#4fb3ea') + line('M24 -20 v14 l-5 -6 m5 6 l5 -6')],
};

// ---------- frames and whole pictures for the scenes ----------
/** A painting in a wooden frame. */
export const framed = (w: number, h: number, f = '#eaf6fd') => P(`M${-w / 2} ${-h / 2} H${w / 2} V${h / 2} H${-w / 2}Z`, '#c98b52') + P(`M${-w / 2 + 12} ${-h / 2 + 12} H${w / 2 - 12} V${h / 2 - 12} H${-w / 2 + 12}Z`, f);
export { BUFFALO as BISON };
export const HAMMER = line('M-14 16 L8 -6', BROWN2, 7) + P('M-2 -18 L20 4 L12 12 L-10 -10Z', '#c9d3da');

const FIRE = P('M0 -28 Q22 -2 12 14 H-12 Q-22 -2 -6 -12 Q-4 -2 2 -4 Q6 -14 0 -28Z', '#ff8a3c');
const TOWER = P('M-24 24 V-22 H0 V24Z M4 24 V-6 H24 V24Z', '#c9d3da') + line('M-16 -12 h8 M-16 0 h8 M-16 12 h8 M10 4 h8 M10 14 h8', '#4fb3ea', 3);
const painting = (fill: string, inside: string) => framed(170, 112, fill) + inside;
/** The two paintings to compare, by the question topic. */
export const COMPARE_ART: Record<string, [string, string]> = {
  'sea-fire': [painting('#bfe3ff', at(-20, -4, 1.1, FISH) + line('M-60 26 q10 -12 20 0 t20 0 t20 0 t20 0 t20 0 t20 0', '#2f7de1', 4)), painting('#ffd1a1', at(-24, 6, 1.1, FIRE) + line('M-4 26 L14 -30 L28 12 L42 -20 L56 26', '#d8423a', 5))],
  'snow-desert': [painting('#eef4f8', at(-22, 6, 1, SNOWMAN) + at(36, -12, 0.8, FLAKE)), painting('#f2d38a', at(-26, 6, 1, CACTUS) + at(34, -12, 0.9, SUN))],
  'city-forest': [painting('#c9d3da', at(-26, 0, 1.2, TOWER) + at(38, 18, 0.7, CAR)), painting('#dff3d8', at(-28, 4, 1.1, TREE) + at(30, 8, 0.9, TREE))],
  'day-night': [painting('#bfe3ff', at(-30, -6, 1, SUN) + at(30, 8, 1, FLOWER)), painting('#27345c', at(-24, -2, 1, MOON) + at(34, -6, 0.9, STAR))],
};
/** The picture that tells a story, by the question topic. */
export const STORY_ART: Record<string, string> = {
  rainwalk: at(-46, 44, 0.9, FIG.kid('calm')) + at(8, 44, 1, FIG.dog('calm')) + at(52, -14, 1.2, CLOUD) + at(52, 18, 1, DROP) + at(-46, -24, 0.9, UMBRELLA),
  picnic: at(-52, 40, 0.8, FIG.washer('happy')) + at(-16, 44, 0.65, FIG.girl('happy')) + at(34, 22, 1.1, BASKET) + at(62, 34, 0.7, ANT),
  kite: at(30, 0, 1.6, TREE) + at(40, -26, 0.8, KITE) + at(-40, 44, 0.9, FIG.girl('calm')) + line('M-30 16 L32 -20'),
  harbour: at(-44, 44, 0.9, FIG.neighbour('happy')) + at(34, 6, 1.4, BOAT) + WAVE + at(52, -28, 0.9, SUN),
};
