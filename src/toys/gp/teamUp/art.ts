// Cut-paper drawings for Team Up (approved mockup phase2-teamup-popup.html). Centred on 0,0.
// Challenge pictures are keyed by the words in the question, so no pack is bundled.
import { L } from '../../math/measureIt/art';
import { at, BIKE, BOOK, BOWL, C, CLOUD, DIE, DOOR, DROP, FIG, HEART, INK, JAG, line, P, person, PUDDLE, SPROUT, SUN, TAPW } from '../whoseView/art';
import { BREAD, DUCK, TREE } from '../questionQuest/art';
import { BULB, YES } from '../sourceSleuth/art';
import { BIN, BIRD, FLOWER, SPARK } from '../causeChain/art';
import { APPLE, BALL, block, CROWN, FACE, NO, NOTE } from '../myPlanet/art';

export { at, FACE, BIRD, BULB, C, DROP, DUCK, FIG, FLOWER, HEART, line, NO, P, SPROUT, SUN, TREE, YES, APPLE, block, SPARK };
export type Pictured = [label: string, markup: string];

const eye = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="4.8" fill="${INK}"/><circle cx="${x + 1.2}" cy="${y - 1.8}" r="1.5" fill="#fff"/>`;
export const txt = (t: string, size = 20, x = 0, y = 7, fill = INK) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}">${t}</text>`;
const box = (x: number, y: number, w: number, h: number, fill: string, rx = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${L}/>`;

// ---------- our own marks and things ----------
export const EAR = P('M-14 4 Q-22 -30 4 -30 Q26 -26 18 -4 Q10 6 10 18 Q6 30 -6 24', '#f6cfa6') + line('M-6 -6 Q-8 -20 4 -20 Q14 -18 8 -8 Q2 -4 2 6');
export const SCRIBBLE = (c = '#8b6fd0') => line('M-30 4 q10 -26 18 -6 t16 -4 q-6 22 -24 10 t20 -14 t22 6 q-8 18 -20 6', c, 3.5);
export const SPEECH = (inside: string) => P('M-32 -24 H32 V14 H2 L-12 28 L-10 14 H-32Z', '#fffdf7') + inside;
export const RAINBOW = ['#e8413a', '#ffcf3f', '#62c24c', '#4fb3ea'].map((c, i) => `<path d="M${-28 + i * 6} 14 A${28 - i * 6} ${28 - i * 6} 0 0 1 ${28 - i * 6} 14" fill="none" stroke="${c}" stroke-width="6"/>`).join('');
export const STAR = P('M0 -18 L5 -6 L18 -5 L8 4 L11 17 L0 10 L-11 17 L-8 4 L-18 -5 L-5 -6Z', '#ffcf3f');
export const CRAYON = P('M-8 -14 L0 -28 L8 -14 V26 H-8Z', '#e8413a') + line('M-8 -4 H8 M-8 14 H8');
export const BUS = P('M-30 -20 H24 Q32 -18 32 -6 V14 H-30Z', '#ffcf3f') + P('M-24 -13 H-10 V0 H-24Z M-4 -13 H10 V0 H-4Z M16 -13 H26 V0 H16Z', '#c9ecf7') + C(-18, 15, 8, INK) + C(20, 15, 8, INK);
const SLIDE = line('M-24 24 V-18 M-12 24 V-18 M-24 -4 H-12 M-24 10 H-12', '#8a5a34', 4) + P('M-14 -18 Q6 -16 12 6 Q18 22 34 22 V28 Q10 30 4 12 Q-2 -8 -14 -8Z', '#4fb3ea');
const BROOM = line('M10 -30 L-6 6', '#8a5a34', 6) + P('M-14 2 L4 10 L-2 30 L-28 18Z', '#f2d38a');
const CLOCK = C(0, 0, 24, '#fffdf7') + line('M0 -15 V0 L12 7', INK, 4) + C(0, 0, 3, INK);
export const FROG = FIG.frog('happy');
const EGGS = PUDDLE.replace('rx="34" ry="8"', 'rx="38" ry="14"') + [[-16, -2], [-3, 4], [10, -4], [20, 4], [2, -8]].map(([x, y]) => C(x, y, 6, '#d8efff') + C(x, y, 2, INK)).join('');
export const JUMP = line('M-34 22 Q-4 -40 30 8', '#8a5a34') + at(8, 4, 0.7, FROG);
const TAD = [[-14, -8], [12, 8]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="8" fill="#4f8f46" ${L}/>` + line(`M${x + 10} ${y} q8 -8 14 0 t12 0`, '#4f8f46', 4) + eye(x - 4, y - 2)).join('');
export const WHALE = P('M-30 0 Q-28 -20 0 -18 Q24 -16 26 0 L40 -16 Q46 -4 38 4 Q30 18 0 18 Q-28 18 -30 0Z', '#5b8fd6') + P('M-26 8 Q0 20 20 8 Q0 14 -26 8Z', '#d8efff') + eye(-18, -3);
const MAP = P('M-30 -20 L-10 -26 L10 -20 L30 -26 V20 L10 26 L-10 20 L-30 26Z', '#f6e3bd') + line('M-10 -26 V20 M10 -20 V26', '#c9a864') + C(14, -2, 6, '#e8413a');
const PUZZLE = P('M-20 -16 H-4 Q-8 -28 2 -28 Q12 -28 8 -16 H22 V-2 Q34 -6 34 4 Q34 14 22 10 V22 H-20Z', '#4fb3ea');
const OWL = `<ellipse rx="20" ry="24" fill="#6D5BD0" ${L}/>` + C(-8, -7, 9, '#F4ECFF') + C(8, -7, 9, '#F4ECFF') + eye(-8, -7) + eye(8, -7) + P('M-5 2 H5 L0 10Z', '#F59E0B');
const BUTTERFLY = P('M0 0 C-26 -30 -40 0 -14 6 C-30 20 -8 30 0 8Z', '#ff8a3c') + P('M0 0 C26 -30 40 0 14 6 C30 20 8 30 0 8Z', '#8b6fd0') + line('M0 -8 V20 M0 -8 l-6 -10 M0 -8 l6 -10', INK, 3.5);
const ANT = C(-14, 6, 7, '#6b5648') + C(0, 6, 7, '#6b5648') + C(14, 2, 9, '#6b5648') + line('M-14 13 l-4 9 M0 13 v9 M10 11 l4 9 M18 -6 l4 -8 M10 -6 l-2 -8') + eye(17, 0) + at(-10, -12, 0.35, BREAD);
const CASTLE = P('M-28 26 V-8 H-18 V-20 H-6 V-8 H6 V-20 H18 V-8 H28 V26Z', '#f2d38a') + P('M-7 26 V8 H7 V26Z', '#c9a864') + line('M0 -8 V-28') + P('M0 -28 H14 L0 -20Z', '#e8413a');
const PIZZA = C(0, 0, 26, '#e0a45c') + C(0, 0, 20, '#ffcf3f') + [[-8, -7], [9, -4], [-3, 10]].map(([x, y]) => C(x, y, 5, '#e8413a')).join('');
const MASK = P('M-24 -18 Q0 -26 24 -18 Q24 18 0 24 Q-24 18 -24 -18Z', '#fffdf7') + eye(-9, -6) + eye(9, -6) + line('M-10 6 q10 12 20 0');
const BAG = P('M-20 -12 H20 V24 H-20Z', '#8b6fd0') + line('M-10 -12 q0 -16 10 -16 t10 16', '#4C3FA6', 5) + box(-12, 4, 24, 14, '#a993e6');
const PAPER = box(-16, -22, 32, 44, '#fffdf7') + line('M-10 -12 h20 M-10 -2 h20 M-10 8 h12', '#4fb3ea', 3);
const POSTER = box(-26, -20, 52, 40, '#f6e3bd') + C(-12, -5, 7, '#ffcf3f') + line('M0 -8 H18 M0 2 H18 M-18 12 H18', '#4fb3ea', 3);
const PALETTE = P('M-28 0 Q-28 -26 2 -26 Q30 -24 30 0 Q30 14 14 12 Q4 11 6 20 Q8 28 -8 24 Q-28 18 -28 0Z', '#f6e3bd') + ([['#e8413a', -16, -8], ['#4fb3ea', -2, -16], ['#ffcf3f', 14, -10], ['#62c24c', -12, 8]] as const).map(([c, x, y]) => C(x, y, 6, c)).join('');
const KID = (m = 'calm') => person('#4fb3ea', INK, '', m);
const ONE = (m: string, who: 'kid' | 'girl' | 'boy' = 'kid') => at(0, 28, 0.66, FIG[who](m));
const TWO = (a = 'happy', b = 'happy') => at(-15, 28, 0.55, FIG.girl(a)) + at(15, 28, 0.55, FIG.boy(b));
const WITH = (icon: string, m = 'calm') => at(-12, 28, 0.62, KID(m)) + at(17, -8, 0.6, icon);
const CROSS = line('M-22 -22 L22 22 M22 -22 L-22 22', '#d8423a', 6);
const AWAY = line('M-4 0 H-28 m8 -8 l-8 8 l8 8', '#d8423a', 5);
const ARROW = line('M-16 -4 A17 17 0 1 1 -10 12', '#2f6fd0', 6) + P('M-22 14 L-2 8 L-10 26Z', '#2f6fd0');
const FLAG = line('M-14 28 V-28', '#8a5a34', 5) + P('M-14 -28 H22 L12 -16 L22 -4 H-14Z', '#e8413a');
const SAYS = (icon: string, k = 0.6) => SPEECH(at(0, -5, k, icon));
const WORDS = (t: string) => SPEECH(txt(t, 15, 0, 0));

// ---------- grade 1: one picture out of three ----------
export const PICK_ART: Record<string, Pictured> = {
  'We take turns on the slide.': ['one, then one', at(0, -2, 0.7, SLIDE) + txt('1 2', 22, 6, -18)],
  'We both rush up at once.': ['both rush', TWO('calm', 'calm') + at(-4, -12, 0.6, JAG)],
  'Mia pushes Leo away.': ['push', at(12, 28, 0.6, FIG.girl('happy')) + at(-18, 28, 0.6, FIG.boy('sad')) + line('M-6 0 H-20 m6 -6 l-6 6 l6 6', '#d8423a', 4)],
  'I listen until he finishes.': ['I listen', at(-18, 2, 0.8, EAR) + at(16, -4, 0.6, SPEECH(''))],
  'I talk over him.': ['I talk too', at(-10, -8, 0.6, SPEECH(SCRIBBLE())) + at(12, 10, 0.6, SPEECH(SCRIBBLE('#d8423a')))],
  'I walk away.': ['walk away', ONE('calm') + AWAY],
  'I wait and watch Pia roll.': ['wait, watch', at(-14, 28, 0.55, FIG.kid('happy')) + at(16, 4, 0.8, DIE)],
  'I grab the dice.': ['grab', at(-6, 4, 0.9, DIE) + at(16, -10, 0.8, JAG)],
  'I roll for her.': ['I roll it', at(-14, 28, 0.55, FIG.boy('happy')) + at(14, -10, 0.6, DIE) + at(18, 18, 0.55, DIE)],
  'One reads first, then the other.': ['one, then one', at(0, 8, 0.9, BOOK) + txt('1 2', 20, 4, -18)],
  'We pull the book hard.': ['pull', at(0, 0, 0.8, BOOK) + at(-26, -14, 0.6, AWAY) + at(26, 16, 0.6, JAG)],
  'We both hide it.': ['hide it', at(0, -10, 0.7, BOOK) + box(-28, 0, 56, 28, '#c98b52')],

  'Each of us does one job.': ['one job each', at(-26, 4, 0.65, BROOM) + at(4, -8, 0.55, BOOK) + at(28, 8, 0.6, BIN)],
  'One of us does it all.': ['one does all', at(-6, 28, 0.65, KID('sad')) + at(18, 6, 0.7, BROOM) + at(22, -22, 0.4, block('#e8413a'))],
  'Nobody starts.': ['nobody', at(0, -4, 0.9, CLOCK) + txt('z z', 18, 26, -22)],
  'One digs, one pats, one decorates.': ['three jobs', at(0, 6, 0.8, CASTLE) + txt('1 2 3', 18, 0, -26)],
  'All of us only dig.': ['all dig', ([-22, 0, 22] as const).map(x => at(x, 8, 0.45, BROOM)).join('')],
  'I build and others watch.': ['only me', at(8, 12, 0.6, CASTLE) + at(-22, 28, 0.55, FIG.boy('sad'))],
  'We share the jobs: dough, sauce, cheese.': ['share jobs', at(0, 8, 0.7, PIZZA) + txt('1 2 3', 18, 0, -24)],
  'I do the whole pizza.': ['all me', at(-14, 28, 0.6, KID('calm')) + at(16, 6, 0.6, PIZZA)],
  'We all spread sauce.': ['all sauce', at(0, 8, 0.7, PIZZA) + ([-18, 0, 18] as const).map(x => at(x, -22, 0.7, DROP.replace('#4fb3ea', '#e8413a'))).join('')],
  'Each of us gets a part.': ['a part each', at(-20, 0, 0.55, MASK) + at(14, -10, 0.55, MASK) + at(12, 18, 0.55, MASK)],
  'Only one of us acts.': ['one acts', at(-10, 0, 0.8, MASK) + at(20, 28, 0.55, FIG.boy('sad'))],
  'Nobody gets a part.': ['no parts', at(0, 0, 0.9, MASK) + at(0, 0, 0.8, CROSS)],

  'I saw a big rainbow.': ['I saw a…', SPEECH(at(0, -4, 0.7, RAINBOW))],
  'Well, um, so first I woke up, and then, um, I had breakfast, and then we went out and, um...': ['um, so, um…', SPEECH(SCRIBBLE())],
  'Rainbow.': ['one word', at(0, 0, 0.6, SPEECH(txt('…', 26, 0, 0)))],
  'I found a green frog by the pond.': ['I found a…', SPEECH(at(0, -2, 0.7, PUDDLE) + at(0, 2, 0.55, FROG))],
  'So there was a pond, and the pond was near, and the frog, well, it was a frog, and it sat, and...': ['and, and…', SPEECH(SCRIBBLE('#62a653'))],
  'Frog.': ['one word', at(0, 0, 0.6, SPEECH(txt('…', 26, 0, 0)))],
  'Clouds make the rain fall.': ['clouds make…', SPEECH(at(0, -10, 0.5, CLOUD) + at(0, 4, 0.55, DROP))],
  'Clouds, and then, um, there is water, and, um, it is sort of up high, and then...': ['um, um…', SPEECH(SCRIBBLE('#4fb3ea'))],
  'Rain.': ['one word', at(0, 0, 0.6, SPEECH(txt('…', 26, 0, 0)))],
  'Ants carry crumbs to their nest.': ['ants carry…', SPEECH(at(0, -5, 0.8, ANT))],
  'The ants were there, and then they did a thing, and the crumbs, um, were small, and...': ['and then…', SPEECH(SCRIBBLE('#8a5a34'))],
  'Ants.': ['one word', at(0, 0, 0.6, SPEECH(txt('…', 26, 0, 0)))],

  'Make a big drawing.': ['big drawing', box(-34, -26, 68, 52, '#fffdf7', 8) + at(0, 4, 0.7, WHALE)],
  'Whisper it to my shoes.': ['whisper', at(-8, 28, 0.65, KID()) + txt('psst', 14, 16, -16)],
  'Keep it a secret.': ['secret', at(0, 6, 1, block('#8b6fd0')) + txt('shh', 16, 0, 12, '#fffdf7')],
  'Give a short talk.': ['short talk', WITH(SPEECH(''), 'happy')],
  'Hide under the table.': ['hide', at(0, 28, 0.5, FIG.kid('sad')) + box(-30, -14, 60, 10, '#c98b52') + line('M-22 -4 V28 M22 -4 V28', '#8a5a34', 6)],
  'Say nothing at all.': ['say nothing', FACE('calm') + line('M-12 12 H12', '#d8423a', 5)],
  'Make a poster for the wall.': ['poster', POSTER],
  'Put them in my pocket.': ['pocket', P('M-24 -16 H24 V6 Q24 28 0 28 Q-24 28 -24 6Z', '#3b82c4') + at(0, -14, 0.45, PAPER)],
  'Tell only my bag.': ['tell my bag', at(0, 8, 0.8, BAG) + at(16, -20, 0.45, SPEECH(''))],
  'Draw it with crayons.': ['crayons', at(-8, 4, 0.75, BUTTERFLY) + at(22, 4, 0.6, CRAYON)],
  'Say "it is nice" once.': ['say "nice"', WORDS('nice')],
  'Keep it in my head.': ['in my head', FACE('calm') + at(18, -20, 0.4, BUTTERFLY)],
};

// ---------- grade 2: sort into two boxes ----------
export const SORT_ART: Record<string, Pictured> = {
  'We learn new ideas.': ['new ideas', BULB],
  'We know the plan.': ['the plan', MAP],
  'We talk over each other.': ['all talk', at(-8, -8, 1, SCRIBBLE()) + at(10, 12, 0.7, SCRIBBLE())],
  'We miss the plan.': ['no plan', at(0, 0, 0.8, MAP) + txt('?', 34, 14, 0, '#8b6fd0')],
  'We see where pieces go.': ['pieces fit', at(0, 0, 0.9, PUZZLE) + at(20, -18, 0.6, YES)],
  'We get help fast.': ['quick help', TWO() + at(0, -22, 0.5, SPARK)],
  'We repeat the same mistake.': ['same slip', at(0, 0, 0.9, ARROW) + at(0, 0, 0.45, NO)],
  'We argue about pieces.': ['argue', at(0, 6, 0.7, PUZZLE) + at(12, -18, 0.7, JAG)],
  'We start at the same time.': ['together', at(-14, 0, 0.8, NOTE) + at(14, 0, 0.8, NOTE)],
  'We hear the beat.': ['the beat', at(-14, 2, 0.8, EAR) + at(18, -10, 0.65, NOTE)],
  'We all sing different words.': ['all mixed', at(-10, -8, 0.6, SPEECH(SCRIBBLE())) + at(12, 10, 0.6, SPEECH(SCRIBBLE('#d8423a')))],
  'We lose the tune.': ['lost tune', NOTE + txt('?', 30, 22, -6, '#8b6fd0')],
  'We learn where seeds go.': ['seed spot', P('M-26 20 Q0 -6 26 20Z', '#9a6038') + C(0, -14, 7, '#f2d38a') + at(18, -16, 0.6, YES)],
  'We share the work.': ['share work', TWO() + at(0, -20, 0.45, SPROUT)],
  'We dig in the wrong place.': ['wrong spot', P('M-28 8 H-8 Q0 28 8 8 H28 V24 H-28Z', '#9a6038') + at(0, -10, 0.8, NO)],
  'We do the same job twice.': ['twice', at(-18, 0, 0.55, BROOM) + at(14, 0, 0.55, BROOM) + txt('2x', 18, 0, 26)],

  'We take turns.': ['take turns', at(0, 0, 0.8, CRAYON) + txt('1 2', 20, 20, -12)],
  'We find a second crayon.': ['find another', at(-10, 0, 0.8, CRAYON) + at(14, 0, 0.8, CRAYON.replace(/#e8413a/g, '#4fb3ea'))],
  'We shout at each other.': ['shout', at(-8, 0, 0.8, FACE('sad')) + at(14, -10, 0.6, JAG)],
  'We snatch it away.': ['snatch', at(8, 0, 0.8, CRAYON) + AWAY],
  'We say "never mind" and rebuild.': ['rebuild', at(0, 14, 0.55, block('#e8413a')) + at(0, -8, 0.55, block('#4fb3ea')) + at(16, -24, 0.45, ARROW)],
  'We ask who has an idea.': ['ask ideas', at(-12, 28, 0.6, KID('happy')) + at(16, -8, 0.8, BULB)],
  'We blame one friend.': ['blame', at(-16, 28, 0.55, FIG.boy('calm')) + line('M-6 0 H10 m-6 -6 l6 6 l-6 6', '#d8423a', 4) + at(20, 28, 0.55, FIG.girl('sad'))],
  'We kick the blocks.': ['kick', at(-12, 14, 0.6, block('#ffcf3f')) + at(14, 2, 0.6, block('#62c24c')) + at(0, -12, 0.8, JAG)],
  'We listen, then choose together.': ['choose', at(-16, 2, 0.7, EAR) + at(16, -6, 0.9, YES)],
  'We flip a coin fairly.': ['flip a coin', C(0, 0, 20, '#ffcf3f') + txt('1', 22) + line('M-24 -18 q24 -16 48 0', '#2f6fd0', 4)],
  'I go alone and do not tell.': ['go alone', ONE('calm') + AWAY],
  'I say my way or nothing.': ['my way only', at(-8, 28, 0.62, KID()) + at(16, -10, 0.55, SAYS(CROWN, 0.9))],
  'I say it kindly and we fix it.': ['say kindly', WITH(SAYS(HEART, 0.8), 'happy')],
  'We paint a new part together.': ['paint again', TWO() + at(0, -18, 0.55, PALETTE)],
  'I call them names.': ['name-calling', WITH(SAYS(JAG, 0.7))],
  'I never speak to them again.': ['never talk', FACE('sad') + line('M-12 14 H12', '#d8423a', 5)],

  'Dig a small hole.': ['dig a hole', P('M-28 6 H-8 Q0 26 8 6 H28 V22 H-28Z', '#9a6038')],
  'Put the seed in.': ['put seed in', P('M-26 6 H26 V22 H-26Z', '#9a6038') + C(0, -12, 7, '#f2d38a') + line('M0 -2 V8', '#2f6fd0', 3)],
  'Cover it with soil.': ['cover it', P('M-26 22 Q0 -16 26 22Z', '#9a6038')],
  'Water it every day.': ['water it', at(-10, 4, 0.9, SPROUT) + at(16, -6, 1.2, DROP)],
  'Get two slices of bread.': ['two slices', at(-14, 0, 0.55, BREAD) + at(14, 4, 0.55, BREAD)],
  'Spread the jam.': ['spread jam', at(0, 4, 0.8, BREAD) + `<ellipse cy="6" rx="14" ry="7" fill="#e8413a" ${L}/>`],
  'Press the slices together.': ['press', at(0, 6, 0.8, BREAD) + line('M0 -28 V-18 m-6 -4 l6 6 l6 -6', '#2f6fd0', 4)],
  'Cut it in half.': ['cut', at(-6, 0, 0.55, BREAD) + at(10, 8, 0.55, BREAD) + line('M14 -26 L-14 26', INK, 4)],
  'Put paste on the brush.': ['add paste', box(-28, 2, 52, 12, '#4fb3ea') + line('M-22 -8 V0 M-14 -8 V0 M-6 -8 V0', '#c9d3da', 5) + P('M-24 -14 q10 -10 22 0Z', '#62c24c')],
  'Brush the front teeth.': ['brush teeth', FACE('happy') + box(-16, 6, 32, 10, '#fffdf7') + line('M10 12 L30 24', '#4fb3ea', 6)],
  'Spit out the foam.': ['spit foam', at(-8, -4, 0.8, FACE('calm')) + C(14, 12, 6, '#fffdf7') + C(22, 20, 5, '#fffdf7')],
  'Rinse and put the brush away.': ['rinse', at(-8, -4, 0.8, TAPW) + at(16, 22, 0.55, box(-28, -6, 56, 12, '#4fb3ea'))],
  'Wake up and get dressed.': ['wake, dress', at(-18, -12, 0.55, SUN) + P('M-4 -8 H20 L30 4 L22 10 L18 6 V26 H-2 V6 L-6 10 L-14 4Z', '#e8413a')],
  'Eat my breakfast.': ['breakfast', at(0, 4, 1, BOWL)],
  'Put my books in my bag.': ['pack bag', at(0, 8, 0.8, BAG) + at(14, -18, 0.45, BOOK)],
  'Walk to school.': ['walk', at(16, 0, 0.9, DOOR) + at(-16, 28, 0.55, FIG.kid('happy'))],

  'Look, a big doggy! Woof woof!': ['big doggy!', WORDS('Woof!')],
  'Yum yum, we had apples!': ['yum yum!', SAYS(APPLE, 0.7)],
  'I learned about plants in class.': ['I learned…', SAYS(SPROUT, 0.8)],
  'May I tell you about my project?': ['May I tell…', SAYS(BOOK, 0.6)],
  'Can you hold my hand?': ['hold hand?', SAYS(line('M-18 10 L-4 -6 M18 10 L4 -6', '#f6cfa6', 11))],
  'Come play, come play!': ['come play!', SAYS(BALL, 0.7)],
  'Could you please help me with this?': ['Could you…', SAYS(PUZZLE, 0.55)],
  'Excuse me, I have a question.': ['Excuse me…', SPEECH(txt('?', 28, 0, 4, '#8b6fd0'))],
  'I got a new teddy bear!': ['new teddy!', SAYS(C(-14, -14, 8, '#c98b52') + C(14, -14, 8, '#c98b52') + C(0, 0, 20, '#c98b52') + eye(-7, -3) + eye(7, -3) + line('M-5 8 q5 5 10 0'), 0.7)],
  'The bunny hops, hop hop!': ['hop hop!', WORDS('Hop!')],
  'I finished my reading book.': ['I finished…', SAYS(BOOK + at(14, -10, 0.7, YES), 0.6)],
  'I would like to share my results.': ['My results…', SAYS(PAPER, 0.6)],
  'Hi hi, little one!': ['hi hi!', WORDS('Hi hi!')],
  'Wow, you are so tiny!': ['so tiny!', WORDS('Wow!')],
  'Good morning, how are you?': ['Good morning…', SAYS(SUN, 0.65)],
  'Hello, nice to meet you.': ['Hello…', WORDS('Hello.')],
};

/** The picture on top of each box. */
export const BIN_ART: Record<string, string> = {
  listen: EAR, noListen: EAR + line('M-28 24 L26 -30', '#d8423a', 6), kind: HEART, unkind: ARROW,
  first: txt('1', 54, 0, 18, '#047857'), last: FLAG, little: at(0, 28, 0.8, FIG.baby('happy')), teacher: at(0, 28, 0.8, FIG.teacher('happy')),
};

// ---------- grade 3: pin two of four ----------
export const PIN_ART: Record<string, Pictured> = {
  'Let us list every idea and vote.': ['list and vote', at(-18, -10, 0.8, YES) + txt('1 2 3', 18, 2, 20)],
  'We could mix two ideas, then pick.': ['mix two', at(-16, 0, 0.9, NOTE) + at(18, 0, 0.6, FACE('happy'))],
  'I am doing it my way.': ['my way', at(-6, 28, 0.65, KID()) + line('M8 -6 H28 m-8 -8 l8 8 l-8 8', '#d8423a', 5)],
  'Whatever, I do not mind.': ['whatever', at(0, 0, 0.85, FACE('calm')) + txt('z z', 18, 26, -20)],
  'Each person says one idea, then we choose.': ['one idea each', TWO() + at(0, -20, 0.55, BULB)],
  'Let us agree who does which part.': ['share parts', at(0, 4, 0.8, PUZZLE) + at(20, -18, 0.6, YES)],
  'I will just do it alone.': ['just me', ONE('calm')],
  'You pick, I will not help.': ['no help', ONE('sad') + at(20, -16, 0.6, NO)],
  'Let us share our wishes and find the best fit.': ['share wishes', SAYS(HEART, 0.8) + at(20, 18, 0.55, YES)],
  'We can compromise on the places.': ['meet halfway', at(0, 0, 0.85, MAP) + at(20, -20, 0.5, HEART)],
  'Only my place counts.': ['only mine', at(0, 6, 0.85, MAP) + at(0, -18, 0.8, CROWN)],
  'I will not decide anything.': ['no choice', FACE('calm') + txt('?', 30, 24, -12, '#8b6fd0')],
  'We check the plan with everyone.': ['check it', at(-6, 0, 0.9, PAPER) + at(16, 10, 0.8, YES)],
  'We agree on a time that works.': ['pick a time', at(0, 0, 0.9, CLOCK) + at(20, 16, 0.6, YES)],
  'I change the plan without telling.': ['secret change', at(-6, 0, 0.9, PAPER) + at(16, -6, 0.7, ARROW)],
  'I walk off when we disagree.': ['walk off', ONE('sad') + AWAY],

  'Thanks, that is a good point.': ['good point', SAYS(YES, 0.8)],
  'Could we try your idea too?': ['try yours too?', SAYS(BULB, 0.65)],
  'That idea is silly.': ['silly', SAYS(NO, 0.8)],
  'No, mine is the best.': ['mine is best', SAYS(CROWN, 0.9)],
  'May I suggest something?': ['may I…?', SPEECH(txt('?', 28, 0, 4, '#8b6fd0'))],
  'What do you think of this idea?': ['your view?', SAYS(BULB, 0.65) + at(22, 20, 0.45, FACE('calm'))],
  'Do it my way.': ['do mine', SAYS(JAG, 0.6) + at(22, -22, 0.55, CROWN)],
  'You have not got a clue.': ['no clue', SAYS(FACE('sad'), 0.55)],
  'Okay, thank you for telling me.': ['thank you', SAYS(HEART, 0.8)],
  'Can you show me a better one?': ['show me?', SAYS(PAPER, 0.55)],
  'Then I am leaving.': ['leaving', ONE('sad') + AWAY],
  'You are being mean.': ['mean!', SAYS(JAG, 0.7)],
  'Let us try both and see.': ['try both', at(-14, 0, 0.8, BULB) + at(18, 0, 0.8, BULB)],
  'Your idea helps mine, thank you.': ['it helps', at(-8, 0, 0.9, BULB) + at(18, -14, 0.7, HEART)],
  'Mine only, no way.': ['mine only', at(0, 8, 0.8, BULB) + at(0, -20, 0.7, CROWN)],
  'Ideas are a waste of time.': ['waste', at(0, 6, 0.85, BIN) + at(0, -22, 0.5, BULB)],

  'Plants help clean the air.': ['clean air', at(-6, 2, 0.9, TREE) + at(18, -20, 0.4, CLOUD)],
  'Gardens give food to eat.': ['food', at(-12, 0, 0.9, APPLE) + at(16, 8, 0.5, BREAD)],
  'Everyone just knows it is cool.': ['cool', at(-8, 0, 0.85, FACE('happy')) + at(22, -18, 0.6, SPARK)],
  'I really, really want one.': ['I want it', at(0, 0, 1.6, HEART)],
  'Bikes make no smoke.': ['no smoke', at(0, 6, 0.9, BIKE) + at(14, -18, 0.6, YES)],
  'Cycling keeps our bodies strong.': ['strong', at(0, 10, 0.8, BIKE) + at(0, -18, 0.6, SPARK)],
  'My bike is my favourite.': ['favourite', at(0, 8, 0.85, BIKE) + at(0, -18, 0.8, HEART)],
  'It is just the best thing ever.': ['best ever', CROWN + at(22, -18, 0.6, SPARK)],
  'Twenty pupils wait for each book.': ['20 wait', at(-12, 2, 0.7, BOOK) + txt('20', 24, 18, 6)],
  'Reading helps us learn new words.': ['new words', at(0, 8, 0.8, BOOK) + txt('abc', 18, 0, -18)],
  'Books are amazing, obviously.': ['amazing', at(0, 6, 0.9, BOOK) + at(0, -20, 0.7, SPARK)],
  'I like it when it is big.': ['I like big', at(0, 6, 1.1, BOOK) + at(18, -20, 0.7, HEART)],
  'Clean water is limited.': ['not endless', P('M-20 -20 H20 L14 24 H-14Z', '#c9ecf7') + P('M-15 8 H15 L13 22 H-13Z', '#4fb3ea')],
  'A dripping tap wastes water all day.': ['drip, drip', at(-6, -4, 0.9, TAPW) + at(12, 24, 0.7, DROP)],
  'Water is the greatest.': ['greatest', at(0, 8, 1.2, DROP) + at(0, -18, 0.7, CROWN)],
  'I just feel it is right.': ['a feeling', at(-6, 0, 0.8, FACE('calm')) + at(18, -16, 0.8, HEART)],

  'Frogs begin as eggs.': ['start as eggs', EGGS],
  'Tadpoles grow into frogs.': ['become frogs', at(-12, 0, 0.8, TAD) + at(18, 18, 0.55, FROG)],
  'Tadpoles swim in a pond.': ['in a pond', at(0, 14, 0.9, PUDDLE) + at(0, 4, 0.6, TAD)],
  'Frogs like to hop a lot.': ['love to hop', JUMP],
  'A seed grows into a tree.': ['seed to tree', at(-20, 8, 0.6, SPROUT) + at(14, -2, 0.85, TREE)],
  'The tree makes new seeds.': ['new seeds', at(-6, -4, 0.85, TREE) + ([[12, 18], [22, 8], [24, 24]] as const).map(([x, y]) => C(x, y, 4, '#f2d38a')).join('')],
  'Leaves are green in the sun.': ['green leaves', at(-8, 8, 0.8, SPROUT) + at(18, -14, 0.6, SUN)],
  'The shoot is small.': ['tiny shoot', at(0, 6, 0.6, SPROUT)],
  'Water rises, then forms clouds.': ['up to cloud', at(0, -12, 0.6, CLOUD) + line('M0 24 V6 m-6 7 l6 -7 l6 7', '#4fb3ea', 4)],
  'The water returns as rain.': ['back as rain', at(0, -12, 0.6, CLOUD) + at(-12, 14, 0.6, DROP) + at(10, 18, 0.6, DROP)],
  'The sea is very big.': ['big sea', P('M-32 -6 q8 -8 16 0 t16 0 t16 0 t16 0 V22 H-32Z', '#4fb3ea')],
  'Clouds can look like animals.': ['cloud shapes', CLOUD + eye(-8, -10) + eye(8, -10)],
  'Bees carry pollen between flowers.': ['carry pollen', at(-18, 8, 0.6, FLOWER) + at(18, 8, 0.6, FLOWER) + line('M-14 -12 q14 -18 28 0', '#e8a013', 4)],
  'This helps flowers make fruit.': ['makes fruit', at(-14, 2, 0.7, FLOWER) + at(16, 6, 0.8, APPLE)],
  'Bees have yellow stripes.': ['stripes', `<ellipse rx="24" ry="16" fill="#ffcf3f" ${L}/>` + line('M-3 -15 V15 M9 -14 V14', INK, 5) + eye(-13, -3)],
  'Flowers smell sweet.': ['sweet smell', at(0, 6, 0.9, FLOWER) + line('M-18 -20 q6 -6 0 -12 M18 -20 q6 -6 0 -12', '#8b6fd0', 3)],
};

/** The picture at the top of a Challenge page and its short title, keyed by the first line of the question. */
export const SCENES: Record<string, [title: string, markup: string]> = {
  'Mia and Leo both want the slide.': ['The slide', SLIDE],
  'Sam is telling the group his idea.': ['Sam\'s idea', SAYS(BULB, 0.65)],
  'It is Pia\'s turn to roll the dice.': ['Pia\'s turn', DIE],
  'Two friends want the same book.': ['One book', BOOK],
  'Our team has to tidy the room.': ['Tidy the room', BROOM],
  'We build a sandcastle together.': ['Sandcastle', CASTLE],
  'We make a class pizza.': ['Class pizza', PIZZA],
  'We act out a short play.': ['Our play', MASK],
  'I saw a rainbow today. How do I tell my friends?': ['A rainbow', RAINBOW],
  'I found a frog by the pond.': ['A frog', at(0, 14, 1, FROG)],
  'I learned that clouds make rain.': ['Rain', CLOUD + at(-10, 20, 0.7, DROP) + at(12, 22, 0.7, DROP)],
  'I watched ants carry crumbs.': ['Ants', ANT],
  'I want to show how big a whale is.': ['A big whale', WHALE],
  'I want to tell the class about my trip.': ['My trip', MAP],
  'I want everyone to see my facts about owls.': ['Owl facts', OWL],
  'I want to show the colours of a butterfly.': ['A butterfly', BUTTERFLY],

  'Our group makes a poster.': ['Our poster', POSTER],
  'Our team builds a puzzle.': ['Our puzzle', PUZZLE],
  'Our class sings a song.': ['Our song', NOTE],
  'Our group plants a garden.': ['Our garden', FLOWER],
  'Two friends want the same crayon.': ['One red crayon', CRAYON],
  'Our block tower fell down.': ['The tower fell', at(-10, 8, 0.7, block('#ffcf3f')) + at(14, -4, 0.7, block('#62c24c'))],
  'We disagree about where to go first.': ['Where first?', MAP],
  'Someone painted over my picture by mistake.': ['My picture', PALETTE],
  'I explain how to plant a seed.': ['Plant a seed', SPROUT],
  'I explain how to make a sandwich.': ['A sandwich', BREAD],
  'I explain how to brush my teeth.': ['Brush teeth', FACE('happy')],
  'I explain how to get ready for school.': ['Ready for school', BAG],
  'I tell about my day to two listeners.': ['My day', SUN],
  'I ask for help from two listeners.': ['Please help', PUZZLE],
  'I share my news with two listeners.': ['My news', SPEECH(at(0, -5, 0.5, SPARK))],
  'I say hello to two listeners.': ['Hello', WORDS('Hi!')],

  'Our team must choose a class show.': ['Class show', MASK],
  'We plan a poster on recycling.': ['Recycling', BIN],
  'We plan a class trip day.': ['Class trip', MAP],
  'We plan a school tree day.': ['Tree day', TREE],
  'A teammate has a new idea.': ['A new idea', BULB],
  'I have an idea for our project.': ['My idea', BULB],
  'My friend does not like my idea.': ['Not so sure', FACE('calm')],
  'We have two different ideas.': ['Two ideas', at(-14, 0, 0.8, BULB) + at(18, 0, 0.8, BULB)],
  'I say: "Our school should have a garden."': ['A school garden', FLOWER],
  'I say: "We should cycle to school."': ['Cycle to school', BIKE],
  'I say: "We need a bigger library."': ['Our library', BOOK],
  'I say: "We must save water."': ['Save water', DROP],
  'Frogs start as eggs. The eggs become tadpoles that swim. The tadpoles grow legs and lungs. Then they hop onto land as frogs. Which two lines make the best short summary?': ['Frog story', FROG],
  'A seed sprouts roots and a shoot. The shoot grows leaves in the sun. The tree grows taller each year. Then it makes new seeds. Which two lines make the best short summary?': ['Tree story', TREE],
  'The sun warms the sea. Water rises as vapour. High up, it cools into clouds. Later the water falls as rain. Which two lines make the best short summary?': ['Rain story', CLOUD + at(0, 24, 0.7, DROP)],
  'Bees visit flowers for nectar. Pollen sticks to their legs. They carry pollen to other flowers. The flowers can then make fruit. Which two lines make the best short summary?': ['Bee story', FLOWER],
};
