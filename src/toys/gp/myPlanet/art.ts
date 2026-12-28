// Cut-paper drawings for My Planet (approved mockup phase2-myplanet-popup.html). Centred on 0,0.
// Challenge pictures are keyed by the words in the question, so no pack is bundled.
import { L } from '../../math/measureIt/art';
import { at, BOAT, BOOK, BOWL, BROC, C, CHAIR, CLOUD, DIE, DROP, FIG, FISH, HEART, INK, JAG, LEAFY, line, P, PENCIL, person, POOL, POT, PUDDLE, SPIDER, SPROUT, SUN, TAPW, BIKE } from '../whoseView/art';
import { BEE, BREAD, TICK, TREE } from '../questionQuest/art';
import { BULB, YES } from '../sourceSleuth/art';
import { AIR, BAGS, BIN, BIRD, EARTH, FLOWER, LITTER, NOCARS, SPARK, TURTLE } from '../causeChain/art';

export { at, AIR, BAGS, BEE, BIKE, BIN, BIRD, BREAD, BULB, C, CLOUD, DROP, EARTH, FIG, FISH, FLOWER, HEART, INK, JAG, LITTER, line, NOCARS, P, SPARK, SPIDER, SPROUT, SUN, TREE, TURTLE, YES };

export type Pictured = [label: string, markup: string];

const eye = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="4.8" fill="${INK}"/><circle cx="${x + 1.2}" cy="${y - 1.8}" r="1.5" fill="#fff"/>`;
const txt = (t: string, size = 20, x = 0, y = 7, fill = INK) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}">${t}</text>`;
const box = (x: number, y: number, w: number, h: number, fill: string, rx = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${L}/>`;

// ---------- faces and small marks ----------
export const FACE = (mood: 'happy' | 'sad' | 'calm') => C(0, 0, 26, '#ffd766') + eye(-9, -6) + eye(9, -6)
  + line(mood === 'happy' ? 'M-13 7 q13 16 26 0' : mood === 'sad' ? 'M-11 16 q11 -12 22 0' : 'M-11 10 q11 8 22 0');
const BRAVE = FACE('happy') + line('M-17 -17 l12 5 M17 -17 l-12 5', INK, 3.5);
const PROUD = FACE('happy') + at(20, -22, 0.55, SUN);
const EXCITED = FACE('happy') + at(22, -20, 0.6, SPARK) + at(-22, -20, 0.6, SPARK);
const WOW = C(0, 0, 26, '#ffd766') + eye(-9, -7) + eye(9, -7) + C(0, 11, 8, '#8a2a2a');
const CURIOUS = FACE('calm') + txt('?', 30, 24, -10, '#8b6fd0');
const CALM = FACE('calm') + at(22, -20, 0.5, HEART);
const SHY = FACE('calm') + C(-15, 5, 5, '#f58b84') + C(15, 5, 5, '#f58b84');
const SAFE = FACE('happy') + at(20, 14, 0.55, TICK);
const HUNGRY = FACE('happy') + at(0, 16, 0.5, P('M-10 -4 Q0 16 10 -4Z', '#e8413a'));
const ARROW = line('M-16 -4 A17 17 0 1 1 -10 12', '#2f6fd0', 6) + P('M-22 14 L-2 8 L-10 26Z', '#2f6fd0');
export const NO = C(0, 0, 16, '#ffb03c') + line('M-6 -6 L6 6 M6 -6 L-6 6', '#fffdf7', 4);
const CROSS = line('M-22 -22 L22 22 M22 -22 L-22 22', '#d8423a', 6);

// ---------- things ----------
export const BAG = P('M-52 -30 Q-52 -62 0 -62 Q52 -62 52 -30 V44 Q52 56 38 56 H-38 Q-52 56 -52 44Z', '#8b6fd0') + line('M-22 -60 q0 -20 22 -20 t22 20', '#4C3FA6', 6) + P('M-34 4 H34 V40 H-34Z', '#a993e6') + C(0, 4, 5, '#ffcf3f');
export const CROWN = P('M-16 8 L-20 -12 L-8 -2 L0 -16 L8 -2 L20 -12 L16 8Z', '#ffcf3f');
export const RABBIT = `<ellipse cx="-7" cy="-20" rx="6" ry="16" fill="#fffdf7" ${L}/><ellipse cx="7" cy="-20" rx="6" ry="16" fill="#fffdf7" ${L}/>` + C(0, 6, 18, '#fffdf7') + eye(-7, 2) + eye(7, 2);
export const block = (fill: string) => box(-28, -18, 56, 36, fill, 7);
export const BALL = C(0, 0, 20, '#fffdf7') + P('M0 -8 L8 -2 L5 8 H-5 L-8 -2Z', INK) + line('M0 -8 V-20 M8 -2 L19 -6 M5 8 L12 17 M-5 8 L-12 17 M-8 -2 L-19 -6');
export const THOUGHT = P('M-28 8 Q-44 4 -36 -10 Q-36 -28 -14 -24 Q-2 -40 16 -26 Q38 -28 36 -8 Q46 8 24 12 Q6 24 -10 14 Q-22 20 -28 8Z', '#fffdf7') + C(-24, 26, 5, '#fffdf7') + C(-34, 36, 3, '#fffdf7');
export const LENS = line('M12 12 L32 34', '#8a5a34', 10) + C(-4, -4, 23, '#c9ecf7');
export const NET = line('M-22 -30 L14 6', '#8a5a34', 5) + `<ellipse cx="12" cy="10" rx="20" ry="16" fill="#fffdf7" ${L}/>` + line('M-2 2 L24 24 M10 -5 L31 14 M26 2 L2 22 M12 -4 L-6 14', '#9aa4ad', 1.5);
export const APPLE = C(0, 2, 18, '#e8413a') + line('M0 -14 q2 -10 8 -11', '#8a5a34', 3) + P('M4 -18 q10 -8 16 -2 q-8 8 -16 2Z', '#62c24c');
export const BOOK_OPEN = BOOK;
export const NOTE = line('M-6 14 V-16 L14 -20 V8', INK, 4) + C(-12, 14, 7, INK) + C(8, 8, 7, INK);
export const HELLO = P('M-30 -20 H30 V12 H0 L-10 24 L-10 12 H-30Z', '#fffdf7') + txt('¡Hola!', 17, 0, 2);
const CLOCK = C(0, 0, 24, '#fffdf7') + line('M0 -15 V0 L12 7', INK, 4) + C(0, 0, 3, INK);
const COOKIE = C(0, 0, 22, '#e0a45c') + [[-8, -6], [7, -9], [9, 7], [-6, 9]].map(([x, y]) => C(x, y, 3.5, '#6b5648')).join('');
const PALETTE = P('M-28 0 Q-28 -26 2 -26 Q30 -24 30 0 Q30 14 14 12 Q4 11 6 20 Q8 28 -8 24 Q-28 18 -28 0Z', '#f6e3bd') + [['#e8413a', -16, -8], ['#4fb3ea', -2, -16], ['#ffcf3f', 14, -10], ['#62c24c', -12, 8]].map(([c, x, y]) => C(Number(x), Number(y), 6, String(c))).join('');
const BRUSH = P('M-28 4 H20 Q30 8 20 14 H-28Z', '#4fb3ea') + line('M-24 -10 V3 M-17 -10 V3 M-10 -10 V3 M-3 -10 V3', '#c9d3da', 5);
const HOUSE_M = P('M-20 20 V-4 L0 -22 L20 -4 V20Z', '#f6e3bd') + P('M-6 20 V5 H6 V20Z', '#8a5a34') + P('M-25 -3 L0 -26 L25 -3 L20 2 L0 -17 L-20 2Z', '#d8423a');
const LADYBIRD = `<ellipse rx="22" ry="18" fill="#e8413a" ${L}/>` + C(0, -19, 9, INK) + line('M0 -12 V18') + C(-10, -2, 4, INK) + C(10, -2, 4, INK) + C(-8, 10, 3, INK) + C(8, 10, 3, INK);
const SHELL = at(0, 26, 1.1, TURTLE);
const FIRE = P('M0 -28 Q22 -6 16 10 Q12 24 0 24 Q-12 24 -16 10 Q-22 -6 -6 -12 Q-4 -20 0 -28Z', '#ff8a3c') + P('M0 -4 Q10 8 6 16 Q0 22 -6 16 Q-10 8 0 -4Z', '#ffcf3f');
const SHH = txt('shh', 28, 0, 8, '#8b6fd0');
const CLAP = line('M-18 10 L-4 -10 M18 10 L4 -10', '#f6cfa6', 11) + at(0, -22, 0.6, SPARK);
const TOY = BALL;
const BLOCKS = at(-14, 6, 0.6, block('#4fb3ea')) + at(14, -10, 0.6, block('#e8413a'));
const KNOCKED = at(-12, 14, 0.6, block('#ffcf3f')) + at(14, 2, 0.6, block('#62c24c')) + at(0, -10, 0.9, JAG);
const KID = (m = 'calm') => person('#4fb3ea', INK, '', m);
const TWO = at(-14, 28, 0.55, FIG.kid('happy')) + at(16, 28, 0.55, FIG.girl('happy'));
const LISTEN = at(-12, 28, 0.55, FIG.kid('happy')) + at(18, -8, 0.6, NOTE);
const SHOUT = at(-12, 28, 0.6, KID()) + at(18, -10, 0.8, JAG);
const PAPER = box(-16, -22, 32, 44, '#fffdf7') + line('M-10 -12 h20 M-10 -2 h20 M-10 8 h12', '#4fb3ea', 3);
const SOAP = box(-22, -6, 44, 22, '#ffb3c1', 10) + C(-10, -18, 6, '#c9ecf7') + C(8, -22, 8, '#c9ecf7');
const CARROT = P('M-8 -10 Q10 -14 14 -6 L-4 24Z', '#ff8a3c') + P('M2 -12 q-6 -14 4 -16 q4 8 0 16 q8 -12 14 -6 q-6 8 -14 8Z', '#62c24c');
const PUZZLE = P('M-20 -16 H-4 Q-8 -28 2 -28 Q12 -28 8 -16 H22 V-2 Q34 -6 34 4 Q34 14 22 10 V22 H-20Z', '#4fb3ea');
const CAN = P('M-18 -8 H8 V20 H-18Z', '#62c24c') + line('M8 -2 L28 -16 M-14 -8 Q-4 -28 6 -8', '#4f8f46', 5);
const TOOLS = line('M-14 18 L10 -14', '#8a5a34', 7) + P('M2 -22 L20 -10 L12 2 L-4 -10Z', '#c9d3da');
const BAD_FLOWER = at(0, 0, 1, FLOWER) + at(0, 18, 0.7, P('M-14 0 Q-14 -10 0 -10 Q16 -8 14 6 L0 14Z', '#8a5a34'));
const RISE = BREAD + at(18, -22, 0.6, ARROW);
const SHOE = P('M-28 14 V-10 H-10 Q-4 0 14 2 Q28 4 28 14Z', '#e8413a') + line('M-28 9 H28', '#fffdf7', 3);
const STONE = `<ellipse rx="22" ry="15" fill="#9aa4ad" ${L}/>`;
const CUP = P('M-16 -16 H16 L12 22 H-12Z', '#4fb3ea');
const NUMBERS = txt('123', 28);
const LACE = SHOE + line('M-16 -10 q-8 -14 4 -10 q4 6 -4 10 q12 -16 12 -2', INK, 3);
const SOCK = P('M-10 -24 H12 V6 Q12 22 -4 22 H-18 Q-26 12 -14 8 L-10 4Z', '#8b6fd0') + line('M-10 -14 H12', '#fffdf7', 4);
const LEAF_Y = P('M-22 12 C-24 -18 2 -28 22 -22 C20 4 2 18 -22 12Z', '#ffcf3f') + line('M-22 12 L14 -16');
const TOWER = at(0, 14, 0.6, block('#e8413a')) + at(0, -8, 0.6, block('#4fb3ea')) + at(0, -30, 0.6, block('#ffcf3f'));
const RULES = PAPER + at(14, 14, 0.7, TICK);
const HANDS = at(0, 0, 1, line('M-14 18 V-6 M-6 18 V-14 M2 18 V-16 M10 18 V-10 M-22 16 L-14 4', '#f6cfa6', 8));
const PHONE = box(-16, -26, 32, 52, INK, 8) + box(-12, -20, 24, 36, '#c9ecf7') + txt('112', 13, 0, 3);
const TAP_ON = TAPW + at(8, 26, 0.7, PUDDLE) + at(10, 8, 1, DROP);
const BATH = P('M-30 -4 H30 Q28 20 12 20 H-12 Q-28 20 -30 -4Z', '#fffdf7') + P('M-24 -4 q6 -8 12 0 t12 0 t12 0 t12 0Z', '#4fb3ea');
const DOG_WASH = at(0, 30, 0.9, FIG.dog('sad')) + at(22, -24, 0.9, DROP) + at(-22, -24, 0.9, DROP);
const RIVER = line('M-32 8 q8 -8 16 0 t16 0 t16 0 t16 0', '#2f8fc4', 6) + at(0, -10, 0.8, LITTER);
const PARKED = at(-6, 6, 1, TREE) + at(20, 18, 0.7, LITTER);
const SHARE = at(-14, 28, 0.55, FIG.kid('happy')) + at(16, 28, 0.55, FIG.boy('happy')) + at(0, -16, 0.45, COOKIE);
const TURN = ARROW + at(0, 30, 0.45, FIG.girl('happy'));
const HOARD = at(-12, 4, 0.7, block('#e8413a')) + at(12, 4, 0.7, block('#4fb3ea')) + at(0, -16, 0.7, BALL);
const HIDE = box(-26, -4, 52, 26, '#c98b52') + at(0, -14, 0.8, PENCIL);
const PLANT_TREE = TREE + at(20, 14, 0.6, TOOLS);
const BRANCH = TREE + at(16, -6, 0.9, JAG);
const CUT = box(-14, 0, 28, 22, '#8a5a34') + `<ellipse cy="0" rx="14" ry="6" fill="#e0c48c" ${L}/>` + at(14, -14, 0.7, TOOLS);
const GREY = at(0, 0, 1.2, P('M-20 -2 Q-16 -26 0 -24 Q18 -26 20 -2 Q10 10 0 8 Q-10 10 -20 -2Z', '#9aa4ad')) + at(14, 14, 0.7, BRUSH);
const LAMP = (fill: string) => C(0, -6, 17, fill) + box(-8, 10, 16, 12, '#c9d3da', 2);
const TV = box(-28, -22, 56, 38, INK, 6) + box(-23, -17, 46, 28, '#c9d3da') + line('M-10 26 H10 M0 16 V26', INK, 4);
const LIGHTS = at(-20, 4, 0.8, LAMP('#ffe27a')) + at(20, 4, 0.8, LAMP('#ffe27a')) + at(0, -14, 0.8, LAMP('#ffe27a'));
const FRIDGE = box(-16, -28, 32, 56, '#fffdf7', 6) + line('M-16 -8 H16 M-9 -20 v6 M-9 0 v10') + P('M16 -8 L30 -2 V34 L16 28Z', '#c9ecf7');
const COUGH = at(-6, 0, 1, FACE('calm')) + at(12, 14, 0.8, line('M0 -6 Q10 4 0 16', '#f6cfa6', 12));
const BRUSH_SHARE = at(0, -8, 0.8, BRUSH) + at(0, 18, 0.45, FIG.kid('happy') + at(40, 0, 1, FIG.boy('happy')));
const SNEEZE = at(-14, -6, 0.8, FACE('sad')) + at(16, 14, 0.8, APPLE) + at(8, -4, 0.6, SPARK);
const BIRD_WATER = POOL + at(0, -18, 0.9, BIRD);
const WATCHING = at(-14, 28, 0.55, FIG.kid('happy')) + at(16, -8, 0.9, BIRD) + at(8, 22, 0.55, SHH);
const BIRD_SHOUT = at(-14, 8, 0.8, FACE('sad')) + at(16, -10, 0.7, BIRD) + at(14, 14, 0.7, JAG);
const NEST_STONE = at(0, 14, 1.2, P('M-20 -6 Q0 18 20 -6Z', '#c98b52')) + at(-8, -4, 0.45, STONE) + at(16, -16, 0.6, STONE) + CROSS;
const LOOK = at(-14, 28, 0.55, FIG.teacher('happy')) + at(16, 28, 0.55, FIG.kid('happy'));
const OVER = at(-10, 4, 1, FACE('calm')) + at(18, -14, 0.8, JAG) + at(-28, -16, 0.6, JAG);
const SING = at(0, 6, 1, FACE('happy')) + at(22, -20, 0.6, NOTE);
const SEE_GOOD = at(-14, 0, 0.8, FACE('happy'));
const SWEETS = at(-10, 8, 0.8, P('M-20 -10 H20 V14 H-20Z', '#ffb3c1') + C(0, 2, 8, '#e8413a')) + at(12, -12, 0.9, FLOWER);
const PEN_POT = P('M-14 -4 H14 L12 24 H-12Z', '#c9ecf7') + at(-6, -10, 0.55, PENCIL) + at(8, -12, 0.55, PENCIL);
const JAR_TREE = TREE + at(8, -6, 0.5, P('M-14 -16 H14 L11 24 H-11Z', '#c9ecf7'));
const OLD = person('#62a653', '#c9d3da', '', 'happy');
const GAME = at(-12, 28, 0.6, OLD) + at(18, 6, 0.8, DIE);
const BABY = at(-10, 28, 0.6, FIG.baby('happy')) + at(18, -8, 0.8, DIE);
const WAIT = at(0, 0, 1.1, CLOCK);
const BURY = P('M-30 20 Q0 -14 30 20Z', '#e0c48c') + at(0, -8, 0.8, LITTER);
const MORE_ON = LIGHTS + at(22, 18, 0.6, ARROW);
const SAYNO = FACE('sad') + at(20, -20, 0.6, NO);
const LUNCH = box(-28, -4, 56, 24, '#c98b52', 6) + at(-10, -10, 0.55, APPLE) + at(12, -10, 0.55, BREAD);
const DOUBLE = at(-10, 4, 0.8, LUNCH) + at(16, -14, 0.6, BIN);
const WALK = at(-12, 28, 0.6, FIG.kid('happy')) + at(16, 28, 0.75, person('#62a653', '#8a5a34', '', 'happy'));
const CAR = P('M-32 8 V-6 Q-30 -10 -20 -10 L-12 -26 H14 L24 -10 Q32 -10 32 -2 V8Z', '#d8423a') + P('M-9 -22 H1 V-11 H-15Z M5 -22 H12 L19 -11 H5Z', '#c9ecf7') + C(-18, 10, 9, INK) + C(18, 10, 9, INK);
const SMOKY = CAR + at(-28, -16, 0.45, CLOUD);
const FIX = TAPW + at(24, 14, 0.7, TOOLS);
const WALK_PAST = at(-14, 8, 0.9, TAPW) + at(16, 28, 0.55, FIG.boy('calm'));
const BOTH = PAPER + at(22, 4, 0.7, ARROW);
const ONE_WORD = PAPER + at(16, -20, 0.55, NO);
const TORN = P('M-24 -20 H-2 L-10 -6 L0 4 L-8 20 H-24Z', '#fffdf7') + P('M6 -20 H24 V20 H4 L10 4 L0 -6Z', '#fffdf7');
const INVITE = TWO + at(0, -22, 0.6, HEART);
const STARE = at(-14, 28, 0.55, FIG.girl('calm')) + at(16, 28, 0.55, FIG.boy('sad'));
const TELL_NOT = at(-12, 28, 0.6, FIG.girl('calm')) + at(16, -10, 0.9, NO);

// ---------- grade 1: sort into two jars ----------
export const SORT_ART: Record<string, Pictured> = {
  'I learned that seeds need water.': ['seeds drink', at(-8, 6, 1, SPROUT) + at(18, -14, 0.8, DROP)],
  'I learned that plants need light.': ['need light', at(-8, 8, 0.9, SPROUT) + at(16, -14, 0.6, SUN)],
  'I felt proud.': ['proud', PROUD],
  'I felt excited.': ['excited', EXCITED],
  'I learned to kick my legs.': ['kick legs', POOL + at(-6, 8, 0.5, FIG.kid('happy'))],
  'I learned to hold my breath.': ['hold breath', C(0, 0, 22, '#f6cfa6') + eye(-8, -5) + eye(8, -5) + C(0, 10, 8, '#ff9a9a') + C(26, -14, 6, '#c9ecf7') + C(32, -28, 4, '#c9ecf7')],
  'I felt brave.': ['brave', BRAVE],
  'I felt happy.': ['happy', FACE('happy')],
  'I learned that turtles live a long time.': ['live long', at(-10, 4, 0.8, SHELL) + at(18, -16, 0.6, CLOCK)],
  'I learned that turtles carry a shell.': ['a shell', SHELL],
  'I felt amazed.': ['amazed', WOW],
  'I felt curious.': ['curious', CURIOUS],
  'I learned to mix the dough.': ['mix dough', BOWL + at(10, -18, 0.6, TOOLS)],
  'I learned that ovens get hot.': ['hot oven', box(-24, -22, 48, 44, '#c9d3da', 6) + at(0, 4, 0.6, FIRE)],
  'I felt hungry.': ['hungry', HUNGRY],
  'I learned that blue and yellow make green.': ['make green', C(-14, -6, 13, '#4fb3ea') + C(14, -6, 13, '#ffcf3f') + C(0, 14, 13, '#62c24c')],
  'I learned to wash my brush.': ['wash brush', at(0, 8, 0.8, BRUSH) + at(0, -16, 0.8, DROP)],
  'I felt calm.': ['calm', CALM],
  'I felt creative.': ['creative', PALETTE],
  'I learned to borrow a book.': ['borrow', at(0, 4, 0.9, BOOK) + at(18, -18, 0.55, ARROW)],
  'I learned to whisper inside.': ['whisper', SHH],
  'I felt quiet.': ['quiet', FACE('calm')],
  'I felt interested.': ['interested', at(-8, -2, 0.8, FACE('happy')) + at(16, 10, 0.55, LENS)],
  'I learned to stay low in smoke.': ['stay low', at(0, -16, 0.9, CLOUD) + at(0, 30, 0.45, FIG.kid('calm'))],
  'I learned what to do in a fire.': ['in a fire', at(-10, 0, 0.8, FIRE) + at(18, -8, 0.7, TICK)],
  'I felt safe.': ['safe', SAFE],
  'I felt surprised.': ['surprised', WOW],
  'I learned that a ladybird has six legs.': ['six legs', LADYBIRD + txt('6', 24, 26, -12, '#047857')],
  'I learned to be gentle with bugs.': ['be gentle', at(-4, 4, 0.8, LADYBIRD) + at(20, -16, 0.7, HEART)],
  'I felt a bit shy.': ['shy', SHY],
  'I learned to clap the beat.': ['clap', CLAP],
  'I learned to sing softly.': ['sing softly', SING],
  'I felt cheerful.': ['cheerful', EXCITED],

  'We shared the blocks.': ['shared', BLOCKS],
  'We listened to each other.': ['listened', LISTEN],
  'We knocked it over on purpose.': ['knocked it', KNOCKED],
  'We ran out of time.': ['too late', WAIT],
  'I took turns.': ['took turns', TURN],
  'I said well done.': ['well done', at(-12, 28, 0.6, FIG.kid('happy')) + at(16, -12, 0.8, SPARK)],
  'I shouted at my friend.': ['shouted', SHOUT],
  'I left the ball on the grass.': ['left ball', at(0, -2, 0.9, BALL) + line('M-30 22 l6 -10 l6 10 m10 0 l6 -10 l6 10', '#4f8f46', 3)],
  'I put the books on the shelf.': ['books away', box(-30, 14, 60, 8, '#8a5a34') + [-20, -6, 8].map((x, i) => box(x, -18, 11, 32, ['#e8413a', '#4fb3ea', '#62c24c'][i])).join('')],
  'I helped a friend.': ['helped', INVITE],
  'I left the paper on the floor.': ['paper down', at(-12, 10, 0.8, LITTER) + at(14, -4, 0.8, LITTER)],
  'I forgot the pens.': ['forgot pens', at(-8, 4, 0.8, PENCIL) + at(16, -16, 0.6, NO)],
  'I washed my hands.': ['clean hands', at(0, 8, 0.8, SOAP) + at(0, -22, 0.7, DROP)],
  'I tried a new food.': ['new food', CARROT],
  'I dropped food on the floor.': ['food down', at(0, 4, 0.8, APPLE) + line('M-28 26 H28 M-8 -28 v12 M8 -28 v12', '#8a5a34', 3)],
  'I did not say thank you.': ['no thanks', SAYNO],
  'We took turns to read.': ['turns', at(0, 4, 0.9, BOOK) + at(18, -18, 0.55, ARROW)],
  'We helped with hard words.': ['helped read', at(-6, 6, 0.9, BOOK) + at(20, -16, 0.7, HEART)],
  'I talked while others read.': ['talked over', OVER],
  'I grabbed the book.': ['grabbed', at(0, 0, 0.9, BOOK) + at(16, -10, 0.9, JAG)],
  'I washed my brush.': ['wash brush', at(0, 8, 0.8, BRUSH) + at(0, -16, 0.8, DROP)],
  'We shared the paint.': ['share paint', at(-6, 4, 0.8, PALETTE) + at(20, -16, 0.6, HEART)],
  'I spilled water and left it.': ['spilled', at(0, 14, 0.9, PUDDLE) + at(-4, -10, 0.8, CUP)],
  'I painted on a friend\'s part.': ['on theirs', at(-6, 0, 0.8, PAPER) + at(12, 6, 0.8, BRUSH)],
  'I watered the plants gently.': ['watered', at(-8, -4, 0.8, CAN) + at(20, 14, 0.7, SPROUT)],
  'I put the tools away.': ['tools away', box(-28, -6, 56, 30, '#c98b52') + at(0, -12, 0.8, TOOLS)],
  'I stepped on the flowers.': ['stepped on', BAD_FLOWER],
  'I left the tap running.': ['tap on', TAP_ON],
  'I waited for my turn.': ['waited', at(-8, 4, 0.8, FACE('happy')) + at(20, -14, 0.55, CLOCK)],
  'I said thank you for the help.': ['thank you', at(-8, 4, 0.8, FACE('happy')) + at(18, -16, 0.7, HEART)],
  'I hid a puzzle piece.': ['hid a piece', box(-26, -2, 52, 24, '#c98b52') + at(0, -12, 0.55, PUZZLE)],
  'I gave up and walked away.': ['gave up', at(-12, -4, 0.7, PUZZLE) + at(18, 26, 0.55, FIG.boy('sad'))],
};

// ---------- grade 2: pack two into the backpack ----------
export const PACK_ART: Record<string, Pictured> = {
  'I learned to knead dough from Grandma.': ['knead', at(-10, 28, 0.6, FIG.neighbour('happy')) + at(16, 8, 0.6, BREAD)],
  'Grandma taught me to wait for it to rise.': ['let it rise', RISE],
  'I like my red shoes.': ['my shoes', SHOE],
  'I made up a song by myself.': ['by myself', at(-10, 28, 0.6, KID('happy')) + at(18, -10, 0.7, NOTE)],
  'Ali showed me the first fold.': ['first fold', at(-12, 28, 0.6, FIG.boy('happy')) + at(16, 4, 0.7, PAPER)],
  'I learned the boat shape from Ali.': ['boat from Ali', at(-12, 28, 0.6, FIG.boy('happy')) + at(16, 4, 0.7, BOAT)],
  'I drew a cat yesterday.': ['I drew', PAPER + at(14, 16, 0.6, PENCIL)],
  'I found a smooth stone.': ['a stone', STONE],
  'The farmer taught us how crops grow.': ['crops', at(-12, 28, 0.6, FIG.farmer('happy')) + at(18, 10, 0.8, SPROUT)],
  'I learned from the farmer to save water.': ['save water', at(-12, 28, 0.6, FIG.farmer('happy')) + at(18, -6, 1, DROP)],
  'I tied my shoes alone.': ['tied alone', LACE],
  'I counted to twenty by myself.': ['counted', NUMBERS],
  'Mei taught me to say hello in her language.': ['say hello', HELLO],
  'I learned a new word from Mei.': ['a new word', at(-10, 28, 0.6, FIG.girl('happy')) + at(16, -10, 0.55, HELLO)],
  'I jumped over a puddle.': ['I jumped', at(0, 20, 0.9, PUDDLE) + at(0, 0, 0.55, FIG.kid('happy'))],
  'I ate an apple at lunch.': ['an apple', APPLE],
  'I learned to plant beans from Dad.': ['plant beans', at(-12, 28, 0.6, FIG.farmer('happy')) + at(18, 10, 0.8, SPROUT)],
  'Dad taught me to water them gently.': ['water them', at(-8, -4, 0.8, CAN) + at(20, 14, 0.7, SPROUT)],
  'I chose my blue cup.': ['blue cup', CUP],
  'I hopped on one foot.': ['I hopped', at(0, 28, 0.6, FIG.girl('happy')) + at(20, 20, 0.5, SPARK)],
  'The firefighter showed us how to stay safe.': ['stay safe', at(-10, 4, 0.8, FIRE) + at(16, -8, 0.8, TICK)],
  'I learned an emergency number from the firefighter.': ['call number', PHONE],
  'I built a tower by myself.': ['my tower', TOWER],
  'I saw a yellow leaf.': ['a leaf', LEAF_Y],
  'Our neighbour showed me the rules.': ['the rules', at(-12, 28, 0.6, FIG.neighbour('happy')) + at(16, 4, 0.6, RULES)],
  'I learned the game from our neighbour.': ['the game', at(-12, 28, 0.6, FIG.neighbour('happy')) + at(18, 6, 0.8, DIE)],
  'I hummed my own tune.': ['my tune', NOTE],
  'I put on my socks.': ['my socks', SOCK],
  'Tom taught me the sign for thank you.': ['thank you', HANDS + at(20, -16, 0.6, HEART)],
  'I learned a new sign from Tom.': ['a new sign', at(-12, 28, 0.6, FIG.boy('happy')) + at(18, 0, 0.6, HANDS)],
  'I drank a glass of milk.': ['I drank', P('M-14 -16 H14 L11 24 H-11Z', '#c9ecf7') + P('M-13 -4 H13 L11 22 H-11Z', '#fffdf7')],
  'I counted my pencils.': ['my pencils', at(-10, -6, 0.7, PENCIL) + at(12, 12, 0.7, PENCIL)],

  'I will turn off the tap when I brush my teeth.': ['tap off', TAPW + at(22, -18, 0.8, YES)],
  'I will use less water in the bath.': ['less water', BATH + at(20, -18, 0.6, YES)],
  'I will leave the tap on all day.': ['tap on', TAP_ON],
  'I will wash the dog every hour.': ['wash, wash', DOG_WASH],
  'I will put my rubbish in the bin.': ['use the bin', at(8, 2, 0.9, BIN) + at(-22, -14, 0.6, LITTER)],
  'I will pick up litter with my family.': ['pick up', TWO + at(0, -20, 0.6, LITTER)],
  'I will throw my wrapper in the river.': ['in the river', RIVER],
  'I will leave it in the park.': ['leave it', PARKED],
  'I will share my snack with a friend.': ['share snack', SHARE],
  'I will let others have a turn.': ['give a turn', TURN],
  'I will keep all the toys.': ['keep all', HOARD],
  'I will hide the crayons.': ['hide them', HIDE],
  'I will help plant a tree at home.': ['plant a tree', PLANT_TREE],
  'I will not break the branches.': ['gentle', TREE + at(20, -16, 0.7, HEART)],
  'I will cut down the garden tree.': ['cut it down', CUT],
  'I will paint the leaves grey.': ['paint grey', GREY],
  'I will switch off the light when I leave.': ['light off', LAMP('#c9d3da') + at(20, -16, 0.8, YES)],
  'I will turn off the TV after watching.': ['TV off', TV + at(22, -20, 0.7, YES)],
  'I will leave every light on.': ['all on', LIGHTS],
  'I will keep the fridge door open.': ['fridge open', FRIDGE],
  'I will wash my hands before I eat.': ['wash hands', at(0, 8, 0.8, SOAP) + at(0, -22, 0.7, DROP)],
  'I will cover my mouth when I cough.': ['cover cough', COUGH],
  'I will share my toothbrush.': ['one brush', BRUSH_SHARE],
  'I will sneeze on the food.': ['sneeze', SNEEZE],
  'I will put out water for birds.': ['bird water', BIRD_WATER],
  'I will watch birds quietly.': ['watch quietly', WATCHING],
  'I will shout at the birds.': ['shout', BIRD_SHOUT],
  'I will throw stones at a nest.': ['stones', NEST_STONE],
  'I will let my sister finish talking.': ['let her talk', TWO + at(12, -20, 0.55, HELLO)],
  'I will look at my teacher when they speak.': ['look', LOOK],
  'I will talk over everyone.': ['talk over', OVER],
  'I will cover my ears and sing.': ['cover ears', SING + at(-24, 4, 0.5, HANDS)],
};

// ---------- grade 3: pick one of three ----------
export const PICK_ART: Record<string, Pictured> = {
  'Now I think snakes are useful and I feel calmer.': ['they help', SEE_GOOD + at(18, 6, 0.7, HOUSE_M)],
  'I still think the same and I did not listen.': ['same as before', FACE('sad') + at(22, -20, 0.6, NO)],
  'Now I think nothing about snakes at all.': ['do not care', FACE('calm') + txt('z z', 18, 24, -18)],
  'Now I see that small actions add up.': ['it adds up', at(-10, 8, 0.7, LITTER) + at(12, -6, 0.9, BIN) + at(24, -22, 0.55, SPARK)],
  'I still think nothing I do matters.': ['no matter', SAYNO],
  'Now I think beaches are boring.': ['boring', FACE('calm') + txt('z z', 18, 24, -18)],
  'Now I like vegetables because I grew them.': ['I like them', at(-10, 4, 0.8, BROC) + at(18, -14, 0.8, HEART)],
  'I still think vegetables are boring.': ['boring', at(-10, 4, 0.8, BROC) + txt('z z', 18, 20, -12)],
  'Now I think plants are made of sweets.': ['sweet plants', SWEETS],
  'Now I see that we like many of the same things.': ['much alike', TWO + at(0, -22, 0.6, HEART)],
  'I still think we have nothing in common.': ['not alike', STARE],
  'Now I think nobody lives far away.': ['nobody far', EARTH + at(16, -16, 0.6, NO)],
  'Now I think spiders can help us.': ['they help', at(-4, 6, 0.8, SPIDER) + at(22, -18, 0.6, HEART)],
  'I still think all spiders are bad.': ['still bad', at(-4, 6, 0.8, SPIDER) + at(22, -18, 0.6, NO)],
  'Now I think spiders are toys.': ['toy spider', at(-10, 8, 0.7, SPIDER) + at(18, -10, 0.7, TOY)],
  'Now I see that old things can be used again.': ['use again', PEN_POT + at(22, -18, 0.55, ARROW)],
  'I still think every old thing is rubbish.': ['all rubbish', BIN],
  'Now I think jars grow on trees.': ['jar tree', JAR_TREE],
  'Now I know older people can enjoy games too.': ['they play', GAME],
  'I still think they never play.': ['never play', at(-6, 28, 0.6, OLD) + at(18, -8, 0.8, NO)],
  'Now I think games are only for babies.': ['only babies', BABY],
  'Now I see that rain helps food grow.': ['food grows', at(-10, -8, 0.7, CLOUD) + at(12, 14, 0.8, APPLE)],
  'I still think rain helps nobody.': ['no help', at(-6, -6, 0.9, CLOUD) + at(14, 14, 0.8, NO)],
  'Now I think rain is made by farmers.': ['farmer rain', at(-10, 28, 0.6, FIG.farmer('happy')) + at(16, -12, 0.55, CLOUD)],

  'Join a beach clean-up with my class': ['clean up', TWO + at(0, -20, 0.6, BIN)],
  'Wait for someone else to do it': ['wait', WAIT],
  'Bury the plastic in the sand': ['bury it', BURY],
  'Ask my class to switch off lights we do not use': ['lights off', LAMP('#c9d3da') + at(20, -16, 0.8, YES)],
  'Turn on more lights': ['more lights', MORE_ON],
  'Say that nothing can change': ['no change', SAYNO],
  'Take only what I can eat and share the rest': ['share it', SHARE],
  'Take double and throw half': ['throw half', DOUBLE],
  'Hide my food in my bag': ['hide it', at(0, 14, 0.55, BAG) + at(0, -20, 0.7, APPLE)],
  'Walk or cycle to school with a grown-up': ['walk', WALK],
  'Ask for a longer car ride': ['long drive', CAR + line('M-32 24 H32', INK, 3)],
  'Leave the car engine running': ['engine on', SMOKY],
  'Tell a teacher so it can be fixed': ['tell, fix', at(-6, 0, 0.8, FIX)],
  'Open the tap all the way': ['open tap', TAP_ON],
  'Walk past and say nothing': ['walk past', WALK_PAST],
  'Make a watering plan with my class': ['water plan', at(-6, 0, 0.8, PAPER) + at(16, 10, 0.9, DROP)],
  'Pick all the flowers': ['pick all', at(-14, 6, 0.8, FLOWER) + at(14, -2, 0.8, FLOWER)],
  'Wait for the flowers to fix it': ['wait', WAIT],
  'Use both sides of each sheet': ['both sides', BOTH],
  'Take a new sheet for every word': ['new each time', ONE_WORD],
  'Tear up the clean paper': ['tear it', TORN],
  'Ask the new child to play with us': ['invite', INVITE],
  'Stare and walk away': ['stare', STARE],
  'Tell others not to talk to them': ['leave out', TELL_NOT],
};

/** The picture at the top of the page and its short title, keyed by the first line of the question. */
export const SCENES: Record<string, [title: string, markup: string]> = {
  'We planted seeds at school.': ['We planted seeds', SPROUT], 'We went to the pool.': ['At the pool', POOL],
  'We visited the zoo.': ['At the zoo', SHELL], 'We baked cookies.': ['We baked', COOKIE], 'We painted a big picture.': ['We painted', PALETTE],
  'We visited the library.': ['At the library', BOOK], 'A firefighter came to class.': ['A firefighter', FIRE],
  'We looked for bugs outside.': ['Bug hunt', LADYBIRD], 'We learned a new song.': ['A new song', NOTE],
  'Our team built a block tower.': ['Our block tower', TOWER], 'We played a game at break.': ['Break time', BALL],
  'We tidied the classroom.': ['We tidied up', CHAIR], 'We made a class snack.': ['Class snack', APPLE],
  'We read a story in a group.': ['Story time', BOOK], 'We painted a class poster.': ['Our poster', PALETTE],
  'We looked after the school garden.': ['Our garden', FLOWER], 'We did a puzzle with a friend.': ['Our puzzle', PUZZLE],
  'Grandma showed me how to bake bread.': ['From others', BREAD], 'My friend Ali taught me to fold a paper boat.': ['From others', BOAT],
  'A farmer visited our class.': ['From others', SPROUT], 'My cousin Mei spoke a new language.': ['From others', HELLO],
  'Dad showed me how to plant beans.': ['From others', SPROUT], 'A firefighter talked to us.': ['From others', FIRE],
  'Our neighbour taught me a game.': ['From others', DIE], 'My classmate Tom showed me sign language.': ['From others', HANDS],
  'I learned that water is precious.': ['Save water', DROP], 'I learned that rubbish hurts animals.': ['No rubbish', BIN],
  'I learned that sharing is kind.': ['Share', HEART], 'I learned that trees clean the air.': ['Love trees', TREE],
  'I learned that saving energy helps the Earth.': ['Save energy', LAMP('#ffe27a')], 'I learned that germs can spread.': ['Stop germs', SOAP],
  'I learned that birds need food and water.': ['Help birds', BIRD], 'I learned that listening is polite.': ['Listen well', NOTE],
  'I thought snakes were scary.': ['Snakes', line('M-40 10 q14 -24 28 0 t28 0 t28 -10', '#62c24c', 12) + C(46, -4, 11, '#62c24c') + eye(44, -7) + eye(51, -7)],
  'I thought my small actions did not matter.': ['Our beach', RIVER], 'I thought vegetables were boring.': ['Vegetables', BROC],
  'I thought people far away were very different.': ['A pen friend', EARTH], 'I thought all spiders were bad.': ['Spiders', SPIDER],
  'I thought old jars were only rubbish.': ['Old jars', PEN_POT], 'I thought older people did not play games.': ['Games', GAME],
  'I thought rain was just annoying.': ['Rain', CLOUD + at(-12, 24, 0.7, DROP) + at(14, 26, 0.7, DROP)],
  'Our local beach has plastic on it.': ['Plastic beach', RIVER], 'The school lights stay on all day.': ['Lights on', LIGHTS],
  'Lots of lunch food ends up in the bin.': ['Wasted lunch', DOUBLE], 'Cars make the air near school dirty.': ['Dirty air', SMOKY],
  'A tap at school keeps dripping.': ['Drip, drip', TAPW + at(8, 30, 0.8, DROP)],
  'The flowers in our school garden are dry.': ['Dry garden', LEAFY(false) + POT + at(30, -20, 0.6, SUN)],
  'Our class throws away lots of paper.': ['Lots of paper', TORN], 'A new child at school sits alone.': ['Sitting alone', at(0, 28, 0.9, FIG.girl('sad'))],
};

