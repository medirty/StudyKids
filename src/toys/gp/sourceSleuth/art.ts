// Cut-paper drawings for Source Sleuth (approved mockup phase2-sourcesleuth-popup.html). Centred on 0,0.
// Challenge pictures are keyed by the words in the question, so no pack is bundled.
import { L, friend } from '../../math/measureIt/art';
import { at, BIKE, C, CLOUD, DROP, FIG, FISH, HEART, INK, line, P, person, POOL, PUDDLE, SPIDER, SPROUT, SUN } from '../whoseView/art';
import { BEE, BREAD, COW, DUCK, MOON, TREE } from '../questionQuest/art';

export { BREAD };
const eye = (x: number, y: number) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="4.8" fill="${INK}"/><circle cx="${x + 1.2}" cy="${y - 1.8}" r="1.5" fill="#fff"/>`;
const txt = (t: string, size = 22, y = 8, fill = INK) => `<text y="${y}" font-size="${size}" fill="${fill}">${t}</text>`;
const glasses = `<circle cx="-7" cy="-50" r="6.5" fill="none" ${L}/><circle cx="7" cy="-50" r="6.5" fill="none" ${L}/>`;
const kid = (mood = 'calm') => person('#4fb3ea', INK, '', mood);
/** A person drawn from the feet up, moved so the middle sits at 0,0. */
const who = (markup: string) => at(0, 30, 0.95, markup);
const ask = (x: number, y: number) => at(x, y, 1, txt('?', 34, 0, '#8b6fd0'));

// ---------- pictures ----------
export const BOOK = P('M0 -16 Q-16 -26 -32 -18 V18 Q-16 10 0 20Z', '#fffdf7') + P('M0 -16 Q16 -26 32 -18 V18 Q16 10 0 20Z', '#fffdf7') + line('M-25 -8 h16 M-25 0 h16 M9 -8 h16 M9 0 h16', '#4fb3ea');
export const DOC = person('#fffdf7', '#8a5a34', line('M-6 -32 q-6 20 8 20 q10 0 8 -12') + C(10, -24, 4, '#c9d3da') + P('M-3 -28 h6 v5 h5 v6 h-5 v5 h-6 v-5 h-5 v-6 h5Z', '#e8413a', 'transform="translate(0 6) scale(.9)"'), 'happy');
export const BAKER = person('#fffdf7', '#8a5a34', C(0, -72, 12, '#fffdf7') + P('M-12 -72 H12 V-62 H-12Z', '#fffdf7'), 'happy');
export const GARDENER = person('#62a653', INK, P('M-24 -64 H24 Q12 -80 0 -80 Q-12 -80 -24 -64Z', '#f2d38a'), 'happy');
export const EXPERT = person('#fffdf7', '#c9d3da', glasses, 'happy');
export const UNKNOWN = person('#6b5648', INK);
export const FRIEND = person('#e8413a', INK, C(-20, -62, 7, INK) + C(20, -62, 7, INK));
export const HELPER = person('#62a653', '#8a5a34', '', 'happy');
export const KID_ME = kid();
export const BULB = C(0, -6, 15, '#ffe27a') + P('M-7 8 H7 V18 H-7Z', '#c9d3da') + line('M-24 -8 h-5 M24 -8 h5 M-17 -25 l-4 -4 M17 -25 l4 -4', '#e8a013', 3);
export const TAG = P('M-24 -14 H14 L28 0 L14 14 H-24Z', '#f6e3bd') + C(14, 0, 3, '#fffdf7') + line('M-16 -4 h18 M-16 5 h12', '#8a5a34', 3);
export const LENS = line('M12 12 L32 34', '#8a5a34', 10) + C(-4, -4, 23, '#c9ecf7');
export const CHECKED = LENS + line('M-13 -4 l6 6 l11 -13', '#047857', 4);
export const YES = C(0, 0, 16, '#62c24c') + line('M-8 0 l5 6 l10 -12', '#fffdf7', 4);
export const PLANET = C(0, 0, 20, '#ff8a3c') + `<ellipse rx="34" ry="9" fill="none" stroke="#8a5a34" stroke-width="4" transform="rotate(-18)"/>` + eye(-7, -5) + eye(7, -5);
export const VOLCANO = P('M-52 30 L-16 -26 H16 L52 30Z', '#8a5a34') + P('M-16 -26 L-9 -12 L-2 -22 L6 -8 L16 -26Z', '#e8413a');
export const RAINBOW = ['#e8413a', '#ffcf3f', '#62c24c', '#4fb3ea'].map((c, i) => line(`M${-54 + i * 9} 24 A${54 - i * 9} ${54 - i * 9} 0 0 1 ${54 - i * 9} 24`, c, 9)).join('');
export const SHELF = P('M-52 -70 H52 V54 H-52Z', '#c98b52') + [-42, 0, 42].map(y => line(`M-52 ${y} H52`, '#8a5a34', 5)).join('')
  + ['#e8413a', '#4fb3ea', '#62c24c', '#ffcf3f', '#8b6fd0', '#ff8a3c'].map((c, i) => P(`M${-46 + i * 15} -40 h11 v${-22 - (i % 3) * 3} h-11Z`, c) + P(`M${-46 + i * 15} 0 h11 v${-24 - ((i + 1) % 3) * 3} h-11Z`, c)).join('');

const PENGUIN = `<ellipse rx="17" ry="24" fill="${INK}" ${L}/><ellipse cy="5" rx="11" ry="16" fill="#fffdf7"/>` + eye(-6, -11) + eye(6, -11) + P('M-5 -5 H5 L0 2Z', '#ff8a3c') + P('M-12 22 h9 v5 h-9Z M3 22 h9 v5 h-9Z', '#ff8a3c');
export const SWIM = `<g transform="rotate(68) scale(.8)">${PENGUIN}</g>` + line('M-30 20 q8 -8 15 0 t15 0 t15 0 t15 0', '#4fb3ea', 4);
export const WARM_EGG = at(0, -4, 0.9, PENGUIN) + `<ellipse cy="22" rx="9" ry="11" fill="#f6e3bd" ${L}/>`;
export const SNOW = line('M0 -20 V20 M-17 -10 L17 10 M-17 10 L17 -10', '#4fb3ea', 4);
export const FISH_ART = FISH;

const flake = (x: number, y: number) => at(x, y, 0.4, SNOW);
const museum = P('M-32 -10 L0 -30 L32 -10Z', '#c98b52') + P('M-32 18 H32 V26 H-32Z', '#f6e3bd') + [-22, -4, 14].map(x => P(`M${x} -10 h9 v28 h-9Z`, '#fffdf7')).join('');
const screen = (m: string) => P('M-30 -24 H30 V16 H-30Z', INK) + P('M-25 -19 H25 V11 H-25Z', '#c9ecf7') + line('M-10 24 H10 M0 16 V24', INK, 4) + m;
const post = screen(at(0, -4, 1, txt('?', 26, 6, '#8b6fd0')));
const toon = screen(C(0, -4, 13, '#ffcf3f') + eye(-5, -7) + eye(5, -7) + line('M-7 0 q7 8 14 0'));
const guess = at(-10, 26, 0.8, kid()) + ask(18, -8);
const rumour = at(-16, 28, 0.7, kid()) + at(16, 28, 0.7, person('#e8413a', '#8a5a34')) + at(0, -22, 1, txt('pss…', 15, 0, '#8b6fd0'));
const chain = P('M-28 -18 H28 V18 H-28Z', '#fffdf7') + line('M-28 -18 L0 4 L28 -18') + ask(20, -12);
const scary = P('M-24 -26 H24 V26 H-24Z', '#3d3a6b') + at(0, 4, 1, txt('boo!', 18, 0, '#fffdf7'));
const poster = P('M-22 -28 H22 V28 H-22Z', '#ffcf3f') + C(0, -4, 13, '#fffdf7') + eye(-5, -7) + eye(5, -7) + line('M-7 0 q7 8 14 0') + line('M-12 18 H12');
const comic = P('M-28 -24 H28 V24 H-28Z', '#fffdf7') + line('M0 -24 V24 M-28 0 H28') + C(-14, -12, 7, '#ff8a3c') + C(14, 12, 7, '#4fb3ea');
const bookWith = (icon: string) => at(-4, 6, 1, BOOK) + at(24, -20, 0.5, icon);
const sweet = C(0, 0, 13, '#e8413a') + line('M-6 -5 q8 -4 12 6', '#fffdf7', 3) + P('M-13 0 L-24 -8 V8Z M13 0 L24 -8 V8Z', '#ffcf3f');
const advert = P('M-30 -22 H30 V24 H-30Z', '#ffb3c1') + sweet;
const tooth = P('M-20 -16 Q-10 -28 0 -20 Q10 -28 20 -16 Q24 0 14 8 L10 26 Q4 28 2 12 Q0 8 -2 12 Q-4 28 -10 26 L-14 8 Q-24 0 -20 -16Z', '#fffdf7') + eye(-7, -8) + eye(7, -8) + line('M-6 4 q6 -5 12 0');
const sickDog = at(-4, 28, 1, friend('Dog', 'hmm', 0.28)) + line('M10 2 L30 -10', '#c9d3da', 7) + C(30, -10, 5, '#e8413a');
const bus = P('M-30 -20 H24 Q32 -18 32 -6 V14 H-30Z', '#ffcf3f') + P('M-24 -13 H-10 V0 H-24Z M-4 -13 H10 V0 H-4Z M16 -13 H26 V0 H16Z', '#c9ecf7') + C(-18, 15, 8, INK) + C(20, 15, 8, INK);
const map = P('M-30 -20 L-10 -26 L10 -20 L30 -26 V20 L10 26 L-10 20 L-30 26Z', '#f6e3bd') + line('M-10 -26 V20 M10 -20 V26', '#c9a864') + C(14, -2, 6, '#e8413a');
const giraffe = line('M-6 26 V8 M10 26 V8', '#c9780a', 5) + P('M-12 10 Q-12 -4 4 -2 L8 -30 H18 L18 10Z', '#ffcf3f') + `<ellipse cx="18" cy="-32" rx="12" ry="8" fill="#ffcf3f" ${L}/>` + eye(17, -34) + line('M-30 -36 V26 M-30 -24 h8 M-30 -6 h8 M-30 12 h8', '#d8423a', 4);
const rabbit = `<ellipse cx="-7" cy="-20" rx="6" ry="16" fill="#fffdf7" ${L}/><ellipse cx="7" cy="-20" rx="6" ry="16" fill="#fffdf7" ${L}/>` + C(0, 6, 18, '#fffdf7') + eye(-7, 2) + eye(7, 2);
const throat = kid('sad') + P('M-16 -34 H16 V-24 H-16Z M6 -28 L18 -8 L8 -6 L0 -26Z', '#e8413a');
const calendar = P('M-28 -20 H28 V24 H-28Z', '#fffdf7') + P('M-28 -20 H28 V-6 H-28Z', '#d8423a') + at(0, 10, 1, txt('?', 28, 8));
const rainCloud = at(0, -8, 0.8, CLOUD) + [-16, 2, 18].map(x => at(x, 18, 0.6, DROP)).join('');
const cake = P('M-18 4 H18 V22 H-18Z', '#f6e3bd') + P('M-20 4 Q-20 -16 0 -16 Q20 -16 20 4Z', '#ffb3c1') + C(0, -19, 5, '#e8413a');
const brush = tooth + line('M-30 22 L18 -2', '#4fb3ea', 7) + line('M20 -4 l-4 -8 M27 -7 l-4 -8', INK, 3);
const rice = line('M-18 24 Q-14 0 -22 -20 M0 24 V-24 M18 24 Q14 0 22 -20', '#4f8f46', 4) + [[-22, -20], [0, -24], [22, -20]].map(([x, y]) => C(x, y, 7, '#f2d38a')).join('');
const elephantBig = friend('Elephant', 'happy', 0.3);
const swimmer = C(0, -8, 11, '#f6cfa6') + line('M-18 -2 L18 -16', '#f6cfa6', 7) + at(0, 8, 1, POOL);
const guitar = line('M4 -6 L26 -28', '#8a5a34', 7) + C(-10, 8, 18, '#e0a45c') + C(6, -6, 11, '#e0a45c') + C(-8, 6, 6, INK);
const forecast = screen(at(-8, -8, 0.5, SUN) + at(8, 0, 0.45, CLOUD));
const town = P('M-30 -8 L0 -28 L30 -8Z', '#d8423a') + P('M-26 -8 H26 V26 H-26Z', '#f6e3bd') + P('M-7 26 V6 H7 V26Z', '#8a5a34') + P('M-18 0 h9 v9 h-9Z M9 0 h9 v9 h-9Z', '#c9ecf7');
const board = line('M-16 0 V26 M16 0 V26', '#8a5a34', 5) + P('M-28 -22 H28 V6 H-28Z', '#f2d38a') + line('M-18 -14 h36 M-18 -4 h24', '#8a5a34', 3);
const police = person('#3b5b9a', INK, P('M-18 -64 Q0 -84 18 -64Z', '#3b5b9a') + C(0, -20, 5, '#ffcf3f'), 'happy');

/** The person or thing, with a small picture of what they know about. */
const knows = (body: string, icon: string) => at(-8, 30, 0.9, body) + at(24, -16, 0.55, icon);
/** A story, post or talk, with a small picture of the subject. */
const about = (m: string, icon: string) => at(-6, 4, 1, m) + at(26, -22, 0.4, icon);

/** [short label, drawing] */
export type Pictured = [label: string, markup: string];

// ---------- grade 1: one picture per question ----------
export const QUESTION_ART: Record<string, Pictured> = {
  'How tall is a giraffe?': ['giraffe', giraffe],
  'How do you spell "rabbit"?': ['spell rabbit', at(-12, 0, 0.9, rabbit) + at(24, -12, 1, txt('abc', 17))],
  'Where is Japan?': ['Japan', map],
  'When does the next bus come?': ['next bus', bus],
  'What does "enormous" mean?': ['enormous', at(-6, 26, 1.1, elephantBig) + ask(28, -8)],
  'How many days are in March?': ['days in March', calendar],
  'Will it rain tomorrow?': ['rain?', rainCloud],
  'How do you bake a cake?': ['bake a cake', at(0, 0, 1.2, cake)],
  'My throat is sore. What can help?': ['sore throat', at(0, 26, 0.9, throat)],
  'How can I brush my teeth well?': ['brush teeth', brush],
  'How do farmers grow rice?': ['grow rice', rice],
  'My bike is broken. Who can mend it?': ['broken bike', BIKE + line('M2 -28 l-6 8 h8 l-6 8', '#d8423a', 4)],
  'My tooth hurts. What should I do?': ['sore tooth', tooth],
  'How do I get better at swimming?': ['swim better', swimmer],
  'My puppy is sick. Who can check it?': ['sick puppy', sickDog],
  'Who can teach me to play the guitar?': ['guitar', guitar],
};

// ---------- grade 2: topics and sources ----------
const rocket = P('M0 -24 C14 -14 12 4 7 14 H-7 C-12 4 -14 -14 0 -24Z', '#e8413a') + C(0, -6, 6, '#c9ecf7') + P('M-7 6 L-18 20 L-6 14Z M7 6 L18 20 L6 14Z', '#ffcf3f');
const dino = P('M-30 18 Q-10 14 -10 0 Q-6 -14 8 -10 L10 -24 Q22 -32 30 -22 L18 -18 L20 4 Q20 14 12 18Z', '#62c24c') + eye(19, -23) + line('M-4 16 v8 M10 16 v8', '#4f8f46', 5);
const salad = C(-12, -6, 9, '#e8413a') + C(8, -10, 10, '#62c24c') + P('M-26 -2 H26 Q22 20 0 20 Q-22 20 -26 -2Z', '#c9ecf7');
const recycle = line('M-4 -18 L12 8 M10 12 H-14 M-18 8 L-6 -14', '#047857', 7);
const waves = line('M-28 -10 q9 -9 19 0 t19 0 t19 0 M-28 4 q9 -9 19 0 t19 0 t19 0 M-28 18 q9 -9 19 0 t19 0 t19 0', '#4fb3ea', 5);
const tractor = P('M-22 -4 H6 V-20 H20 V8 H-22Z', '#e8413a') + C(-14, 14, 9, INK) + C(16, 10, 14, INK) + C(16, 10, 5, '#ffcf3f');
const light = P('M-12 -28 H12 V26 H-12Z', INK) + C(0, -16, 7, '#e8413a') + C(0, 0, 7, '#ffcf3f') + C(0, 16, 7, '#62c24c');
const aid = `<rect x="-22" y="-8" width="44" height="16" rx="8" fill="#f2d38a" ${L} transform="rotate(-28)"/>` + C(0, 0, 4, '#fffdf7');

export const SUBJECT_ART: Record<string, string> = {
  planets: PLANET, dinosaurs: dino, 'healthy food': salad, weather: at(-10, -10, 0.8, SUN) + at(8, 6, 0.8, CLOUD), volcanoes: at(0, 0, 0.6, VOLCANO),
  recycling: recycle, oceans: waves, bees: BEE, spiders: SPIDER, teeth: tooth, farming: tractor, 'road safety': light,
  'animals at the zoo': giraffe, 'space rockets': rocket, plants: SPROUT, 'first aid': aid,
};

export const SOURCE_ART: Record<string, Pictured> = {
  'A science book written by an expert': ['expert book', bookWith(EXPERT)],
  'A museum website about space': ['museum site', museum],
  'A post from someone with no name': ['no-name post', post],
  'A friend who is just guessing': ['guessing', guess],
  'A joke video': ['joke video', toon],
  'A book by a dinosaur scientist': ['scientist book', bookWith(dino)],
  'A museum guide who studies fossils': ['museum guide', knows(EXPERT, museum)],
  'A rumor from the playground': ['rumour', rumour],
  'A cartoon made for fun': ['cartoon', toon],
  'A post that only says "trust me"': ['"trust me"', screen(txt('trust me', 12, 0))],
  'A doctor': ['doctor', who(DOC)],
  'A health book by a food expert': ['food book', bookWith(salad)],
  'An advert for sweets': ['sweet advert', advert],
  'A stranger\'s online post': ['stranger post', about(post, UNKNOWN)],
  'A friend who did not check': ['not checked', guess],
  'The official weather forecast': ['forecast', forecast],
  'A weather scientist': ['weather scientist', knows(EXPERT, SUN)],
  'A guess from a neighbour': ['neighbour guess', at(-8, 30, 0.9, FIG.neighbour('calm')) + ask(22, -14)],
  'A chain message with no name': ['chain message', chain],
  'A joke on a poster': ['joke poster', poster],
  'A school science book': ['school book', bookWith(SPROUT)],
  'A volcano scientist': ['volcano scientist', knows(EXPERT, VOLCANO)],
  'A scary story': ['scary story', scary],
  'A rumor with no author': ['rumour', rumour],
  'A friend who has not checked': ['not checked', guess],
  'The town recycling office': ['town office', knows(HELPER, town)],
  'A book by a teacher of nature': ['nature teacher', bookWith(TREE)],
  'A post with no author': ['no-name post', post],
  'A rumor on a chat': ['chat rumour', about(rumour, post)],
  'A sea scientist': ['sea scientist', knows(EXPERT, waves)],
  'An ocean book from the library': ['library book', bookWith(FISH)],
  'A made-up story': ['made-up story', about(scary, BOOK)],
  'A video with no facts': ['empty video', post],
  'A rumor from a stranger': ['stranger rumour', about(rumour, UNKNOWN)],
  'A beekeeper': ['beekeeper', knows(HELPER, BEE)],
  'A nature book by an expert': ['nature book', bookWith(BEE)],
  'A rumor from a friend': ['friend rumour', rumour],
  'A funny cartoon': ['funny cartoon', toon],
  'A post with no name': ['no-name post', post],
  'A scientist who studies spiders': ['spider scientist', knows(EXPERT, SPIDER)],
  'A nature museum website': ['museum site', museum],
  'A dentist': ['dentist', knows(DOC, tooth)],
  'A health book by a tooth expert': ['tooth book', bookWith(tooth)],
  'An advert for candy': ['candy advert', advert],
  'A farmer who grows crops': ['farmer', who(FIG.farmer('happy'))],
  'A farming book from the library': ['farm book', bookWith(tractor)],
  'A police officer': ['police', who(police)],
  'The town road safety website': ['town site', screen(at(0, -4, 0.45, town))],
  'A guess from a friend': ['guess', guess],
  'A funny video': ['funny video', toon],
  'A zoo keeper': ['zoo keeper', knows(HELPER, giraffe)],
  'A sign made by the zoo experts': ['zoo sign', board],
  'A space scientist': ['space scientist', knows(EXPERT, rocket)],
  'A science centre website': ['science site', screen(at(0, -4, 0.55, rocket))],
  'A comic book': ['comic', comic],
  'A gardener who grows plants': ['gardener', who(GARDENER)],
  'A plant book by an expert': ['plant book', bookWith(SPROUT)],
  'A rumor at school': ['school rumour', rumour],
  'A nurse': ['nurse', who(DOC)],
  'A first aid book by a doctor': ['first aid book', bookWith(aid)],
};

// ---------- grade 3: facts and proof ----------
const frog = FIG.frog('happy');
const eggs = PUDDLE.replace('rx="34" ry="8"', 'rx="38" ry="14"') + [[-16, -2], [-3, 4], [10, -4], [20, 4], [2, -8]].map(([x, y]) => C(x, y, 6, '#d8efff') + C(x, y, 2, INK)).join('');
const bug = at(-14, 24, 0.8, frog) + `<ellipse cx="24" cy="-14" rx="8" ry="5" fill="${INK}"/>` + line('M20 -20 q-4 -10 6 -8 M28 -20 q4 -10 10 -6', '#4fb3ea', 3) + line('M-4 8 Q14 6 20 -10', '#e8413a', 3);
const jump = line('M-34 22 Q-4 -40 30 8', '#8a5a34') + at(8, 4, 0.7, frog);
const tadpoles = [[-14, -8], [12, 8]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="8" fill="#4f8f46" ${L}/>` + line(`M${x + 10} ${y} q8 -8 14 0 t12 0`, '#4f8f46', 4) + eye(x - 4, y - 2)).join('');
const honey = P('M-18 -14 H18 Q24 24 0 24 Q-24 24 -18 -14Z', '#ffcf3f') + P('M-20 -22 H20 V-14 H-20Z', '#c98b52') + at(0, 4, 0.5, HEART);
const sixLegs = BEE + line('M-12 14 v12 M0 15 v12 M12 14 v12', INK, 3) + at(24, -22, 1, txt('6', 26, 0));
const hive = P('M-20 18 Q-22 -22 0 -22 Q22 -22 20 18Z', '#e8b04a') + line('M-18 -6 H18 M-21 6 H21', '#8a5a34', 3) + C(0, 14, 5, INK);
const bloom = line('M0 26 V2', '#4f8f46', 4) + [[0, -18], [13, -8], [8, 7], [-8, 7], [-13, -8]].map(([x, y]) => C(x, y, 9, '#ffb3c1')).join('') + C(0, -4, 8, '#ffcf3f') + at(24, -20, 0.5, BEE);
const orbit = `<ellipse rx="34" ry="20" fill="none" stroke="#8a5a34" stroke-width="2.5" stroke-dasharray="5 5"/>` + C(0, 0, 13, '#4fb3ea') + at(30, -10, 0.4, MOON);
const craters = C(0, 0, 26, '#f4f1d0') + C(-9, -8, 6, '#c9a864') + C(10, 2, 8, '#c9a864') + C(-4, 13, 4, '#c9a864');
const moonlight = at(-24, -14, 0.8, SUN) + line('M-2 -10 L14 0', '#e8a013', 4) + at(22, 10, 0.6, MOON);
const phases = [-26, 0, 26].map((x, i) => C(x, 0, 12, '#3d3a6b') + (i === 0 ? '' : at(x, 0, 0.45, i === 1 ? MOON : C(0, 0, 24, '#f4f1d0')))).join('');
const oxygen = at(-10, 0, 1, TREE) + [[18, -16], [28, 0], [20, 16]].map(([x, y]) => C(x, y, 7, '#c9ecf7')).join('');
const roots = at(0, -12, 0.8, TREE) + line('M0 12 L-18 28 M0 12 V30 M0 12 L18 28', '#8a5a34', 4) + at(24, 20, 0.6, DROP);
const falling = at(-10, 0, 1, TREE) + [[20, -8], [28, 10], [16, 24]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="4" fill="#ff8a3c" ${L}/>`).join('');
const nest = TREE + at(0, -14, 0.45, DUCK);
const toSea = line('M-30 -22 Q-4 -18 -10 0 Q-14 16 10 18', '#4fb3ea', 8) + at(18, 16, 0.5, waves);
const hill = P('M-32 24 L-6 -24 L14 24Z', '#8a5a34') + line('M-6 -22 Q6 -4 0 8 Q-4 18 24 24', '#4fb3ea', 6);
const riverFish = line('M-30 20 q9 -9 20 0 t20 0 t20 0', '#4fb3ea', 5) + at(0, -4, 1.1, FISH);
const stones = line('M-30 -4 q9 -9 20 0 t20 0 t20 0', '#4fb3ea', 5) + [[-18, 14], [0, 18], [18, 13]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="7" fill="#c9d3da" ${L}/>`).join('');
const cross = line('M-10 -10 L10 10 M10 -10 L-10 10', '#d8423a', 5);
const feathers = PENGUIN + at(24, -20, 0.6, DUCK);
const noFly = at(-8, 0, 1, PENGUIN) + at(22, -16, 1, line('M-12 4 q8 -12 14 0 q8 -12 14 0') + cross);
const icy = at(0, -4, 0.9, PENGUIN) + flake(-28, -16) + flake(28, -6) + line('M-30 26 H30', '#4fb3ea', 5);
const oven = P('M-28 -24 H28 V26 H-28Z', '#c9d3da') + P('M-20 -10 H20 V18 H-20Z', INK) + at(0, 8, 0.5, BREAD);
const flour = P('M-20 24 L-24 -14 L-12 -22 H12 L24 -14 L20 24Z', '#f6e3bd') + at(0, 6, 1, txt('flour', 13, 0));
const rising = at(0, 8, 0.8, BREAD) + line('M-14 -10 V-28 M-20 -22 L-14 -28 L-8 -22 M14 -10 V-28 M8 -22 L14 -28 L20 -22', '#047857', 4);
const toast = P('M-22 24 V-4 Q-30 -24 0 -24 Q30 -24 22 -4 V24Z', '#c98b52') + P('M-14 18 V-6 Q-18 -16 0 -16 Q18 -16 14 -6 V18Z', '#e0a45c');
const erupt = at(0, 8, 0.7, VOLCANO) + [-14, 2, 18].map((x, i) => C(x, -22 - (i % 2) * 6, 6, '#ff8a3c')).join('');
const lava = P('M-30 -6 Q-18 -18 0 -6 Q20 -20 30 -4 Q34 20 0 20 Q-34 20 -30 -6Z', '#ff8a3c') + at(0, -22, 1, txt('hot!', 17, 0, '#d8423a'));
const underSea = at(0, 12, 0.55, VOLCANO) + at(0, -10, 1, waves);
const ash = at(0, 12, 0.6, VOLCANO) + at(6, -18, 0.8, CLOUD);

export const FACT_ART: Record<string, Pictured> = {
  'Frogs lay eggs in water.': ['eggs in water', eggs],
  'Frogs eat insects.': ['eats insects', bug],
  'Frogs can jump far.': ['jumps far', jump],
  'Baby frogs are called tadpoles.': ['tadpoles', tadpoles],
  'Bees make honey.': ['honey', honey],
  'Bees have six legs.': ['six legs', sixLegs],
  'Bees live in hives.': ['hive', hive],
  'Bees visit flowers.': ['flowers', bloom],
  'The moon goes around the Earth.': ['goes around', orbit],
  'The moon has craters.': ['craters', craters],
  'The moon shines with light from the sun.': ['sun light', moonlight],
  'The moon changes shape in the sky.': ['new shapes', phases],
  'Trees make oxygen.': ['oxygen', oxygen],
  'Trees drink water with their roots.': ['roots drink', roots],
  'Some trees lose their leaves.': ['leaves fall', falling],
  'Trees give homes to animals.': ['animal home', nest],
  'Rivers flow to the sea.': ['to the sea', toSea],
  'Rivers start in high places.': ['start high', hill],
  'Fish live in rivers.': ['fish', riverFish],
  'Rivers carry small stones.': ['stones', stones],
  'Penguins are birds.': ['bird', feathers],
  'Penguins swim very well.': ['swims', SWIM],
  'Penguins cannot fly.': ['cannot fly', noFly],
  'Penguins live in cold places.': ['cold places', icy],
  'Bread is baked in an oven.': ['oven', oven],
  'Bread is made with flour.': ['flour', flour],
  'Yeast makes bread rise.': ['rises', rising],
  'Bread can be toasted.': ['toast', toast],
  'Volcanoes can erupt.': ['erupts', erupt],
  'Lava is very hot.': ['hot lava', lava],
  'Some volcanoes are under the sea.': ['under the sea', underSea],
  'Ash can rise into the sky.': ['ash', ash],
};

const bridge = P('M-32 20 V-2 Q0 -30 32 -2 V20 H18 Q0 -8 -18 20Z', '#c98b52') + line('M-32 -8 Q0 -36 32 -8', '#8a5a34', 4);
const bat = P('M0 -6 Q-12 -20 -34 -14 Q-24 -8 -26 6 Q-14 -2 -8 10 Q0 2 8 10 Q14 -2 26 6 Q24 -8 34 -14 Q12 -20 0 -6Z', '#6b5648') + C(0, -6, 9, '#6b5648') + eye(-3, -8) + eye(3, -8);
const park = at(-12, 0, 1, TREE) + line('M10 22 H30 M14 22 V10 M26 22 V10 M10 10 H30', '#8a5a34', 4);
const camera = P('M-24 -12 H-10 L-4 -20 H10 L16 -12 H24 V18 H-24Z', '#6b7280') + C(0, 3, 10, '#c9ecf7');
const photo = (icon: string) => P('M-30 -26 H30 V28 H-30Z', '#fffdf7') + at(0, -4, 0.6, icon) + at(22, 20, 0.45, camera);
const notes = P('M-16 -22 H16 V22 H-16Z', '#fffdf7') + line('M-10 -12 h20 M-10 -2 h20 M-10 8 h12', '#4fb3ea', 3);
const record = (icon: string) => at(-12, 2, 1.1, notes) + at(18, -12, 0.55, icon);
const hear = at(-20, 28, 0.7, kid()) + P('M-2 -30 H34 V-2 H16 L8 6 V-2 H-2Z', '#fffdf7') + at(16, -12, 1, txt('…', 24, 2));
const feeling = at(-10, 28, 0.8, kid()) + at(20, -18, 0.9, HEART);
const think = at(-10, 28, 0.8, kid()) + at(20, -14, 1, C(0, 0, 14, '#fffdf7') + txt('?', 20, 7, '#8b6fd0'));
const old = bridge + at(24, -22, 1, txt('old?', 16, 0));
const lamp = at(-20, 14, 0.8, SPROUT) + at(-20, -18, 0.55, SUN) + P('M2 -28 H32 V26 H2Z', INK) + at(17, 14, 0.8, SPROUT);
const sadDog = friend('Dog', 'hmm', 0.3);

export const TOPIC_PICTURE: Record<string, string> = {
  'Our town has a new park.': park,
  'Ice melts when it is warm.': P('M-18 -14 H12 L20 -6 V18 H-10 L-18 10Z', '#c9ecf7') + at(26, 16, 0.6, DROP) + at(-24, -20, 0.6, SUN),
  'Our class has 24 children.': at(-16, 24, 0.7, kid('happy')) + at(16, 24, 0.7, FRIEND) + at(0, -34, 1, txt('24', 22, 0)),
  'The pond has frogs.': PUDDLE + at(0, 0, 0.8, frog),
  'Plants need light.': at(-14, -12, 0.7, SUN) + at(14, 14, 1.2, SPROUT),
  'This bridge is 100 years old.': old,
  'Bats are not birds.': bat,
  'It rained yesterday.': rainCloud,
};

export const PROOF_ART: Record<string, Pictured> = {
  'A photo of the park with the opening date': ['photo + date', photo(park)],
  'A friend heard about it': ['heard it', hear],
  'Someone thinks it is true': ['thinks so', think],
  'A rumor on a chat': ['chat rumour', about(rumour, post)],
  'You watch ice melt in a warm room and write it down': ['watch and write', at(-20, 4, 0.8, P('M-18 -14 H12 L20 -6 V18 H-10 L-18 10Z', '#c9ecf7') + at(26, 16, 0.6, DROP)) + at(22, 0, 0.85, notes) + at(-20, -26, 0.4, SUN)],
  'A guess': ['a guess', guess],
  'Someone says so with no reason': ['someone said', hear],
  'A feeling that it is true': ['a feeling', feeling],
  'Count the names on the class list': ['class list', record(txt('24', 30, 8))],
  'It feels like about that many': ['feels like', feeling],
  'Someone said it once': ['said once', hear],
  'A guess from a friend': ['guess', guess],
  'Photos and notes from a visit to the pond': ['photos + notes', at(-14, 0, 0.8, photo(frog)) + at(22, 6, 0.8, notes)],
  'A story with no author': ['no author', about(scary, BOOK)],
  'A friend who has never been': ['never been', guess],
  'A rumor from a neighbour': ['neighbour rumour', about(rumour, FIG.neighbour('calm'))],
  'A test: one plant in the light, one in the dark': ['plant test', lamp],
  'A rumor': ['rumour', rumour],
  'A joke from a friend': ['a joke', poster],
  'A town record with the building date': ['town record', record(town)],
  'Maybe, it looks old': ['looks old', think],
  'A cousin said so once': ['cousin said', hear],
  'A guess from a passer-by': ['passer-by', at(-8, 30, 0.9, UNKNOWN) + ask(22, -14)],
  'A science book by an expert': ['expert book', bookWith(EXPERT)],
  'A cartoon bat': ['cartoon bat', screen(at(0, -4, 0.6, bat))],
  'A rumor at school': ['school rumour', rumour],
  'The weather record for that day': ['weather record', record(rainCloud)],
  'I think so': ['I think', think],
  'My dog looked sad': ['sad dog', at(0, 26, 1, sadDog)],
  'Someone said maybe': ['maybe', hear],
};
