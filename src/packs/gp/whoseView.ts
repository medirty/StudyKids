import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, shuffle } from '../../core/rng';

export type ViewKind = 'view' | 'fair' | 'factOpinion' | 'missing' | 'same' | 'differ';
export interface SortCard { id: string; label: string }
export interface SortBin { id: string; label: string; emoji: string }
/**
 * Grade 1 picks one card. Grade 2 drags sentences or people into two bins. Grade 3 ticks the two facts true in
 * both places, or the two true only in the starred place. `lines` hold the story (a quote, a story, or two places).
 */
type ViewBase = Question & { topic: string; emoji: string; lines: string[]; tip: string; note: string };
export type ViewQuestion = ViewBase & (
  | { kind: 'view' | 'fair'; options: string[]; target: string }
  | { kind: 'factOpinion' | 'missing'; items: SortCard[]; bins: SortBin[]; correct: Record<string, string> }
  | { kind: 'same'; options: string[]; targets: string[] }
  | { kind: 'differ'; options: string[]; targets: string[]; place: 0 | 1 }
);
/** Sort answer: card id to bin id. Tick answer: the chosen facts. Card answer: the chosen text. */
export type ViewAnswer = Record<string, string> | string[] | string | null;

type Made = ViewQuestion extends infer U ? (U extends unknown ? Omit<U, 'id'> : never) : never;
type Maker = (rng: Rng) => Made;

// 1An.02: match a view to the person who holds it.
interface Voice { emoji: string; quote: string; right: string; wrong: string[] }
const VOICES: Voice[] = [
  { emoji: '🌧️', quote: 'Rain! My plants will grow!', right: '🧑‍🌾 A farmer', wrong: ['🧒 A child with a picnic', '🧺 A person drying washing'] },
  { emoji: '🌧️', quote: 'Oh no, rain! Our picnic is spoilt.', right: '🧒 A child with a picnic', wrong: ['🧑‍🌾 A farmer with dry fields', '🐸 A happy frog'] },
  { emoji: '❄️', quote: 'Snow! Let us build a snowman!', right: '🧒 A child on holiday', wrong: ['🚌 A bus driver on an icy road', '🐕 A dog with a cold nose'] },
  { emoji: '🎆', quote: 'So loud! I want to hide.', right: '🐕 A scared dog', wrong: ['🧒 A child who loves fireworks', '🛒 A fireworks seller'] },
  { emoji: '🌞', quote: 'Hot sun! Great day for the pool.', right: '🏊 A swimmer', wrong: ['⛄ A snowman', '🧊 An ice cube'] },
  { emoji: '🥦', quote: 'Yum, broccoli is my favourite!', right: '🧒 A child who loves vegetables', wrong: ['🧒 A child who hates vegetables', '🍭 A child who wants only sweets'] },
  { emoji: '⚽', quote: 'A new playground! I can play ball!', right: '🧒 A child who loves sports', wrong: ['🧑 A neighbour who wants quiet', '🐦 A bird who nests there'] },
  { emoji: '🐝', quote: 'Lots of flowers! I can make honey.', right: '🧑 A beekeeper', wrong: ['🧒 A child who is afraid of bees', '🧑 A person who sells umbrellas'] },
];

const view: Maker = rng => {
  const v = pick(rng, VOICES);
  return { kind: 'view', topic: v.quote, emoji: v.emoji, prompt: 'Who might say this?', lines: [`“${v.quote}”`],
    options: shuffle(rng, [v.right, ...shuffle(rng, v.wrong).slice(0, 2)]), target: v.right,
    tip: 'Think about what each person wants or needs. Whose day gets better?',
    note: 'Different people can see the same thing in different ways. That is okay.' };
};

// 1Ev.01: say what is fair in a simple case.
interface Case { emoji: string; scene: string; right: string; wrong: string[] }
const CASES: Case[] = [
  { emoji: '🛝', scene: 'There is one swing. Ava has had a very long turn. Ben is waiting.', right: 'Let Ben have a turn now', wrong: ['Ava keeps the swing', 'Ben waits until tomorrow'] },
  { emoji: '🍰', scene: 'Mum has a cake for three children.', right: 'Cut three equal slices', wrong: ['Give one child most of it', 'Give one child no cake'] },
  { emoji: '🎲', scene: 'In a game, everyone has the same rules. Leo wants to break them to win.', right: 'Everyone follows the same rules', wrong: ['Leo can break the rules', 'Only some children follow the rules'] },
  { emoji: '✏️', scene: 'Mia has ten pencils. Tom has none. Both want to draw.', right: 'Share the pencils', wrong: ['Mia keeps all ten', 'Tom takes all ten'] },
  { emoji: '📖', scene: 'Two children want the same book.', right: 'Take turns, one after the other', wrong: ['The louder child gets it', 'The older child always gets it'] },
  { emoji: '🧒', scene: 'A new child comes to the playground.', right: 'Ask the new child to play', wrong: ['Tell the new child to go away', 'Let the new child only watch'] },
  { emoji: '🚶', scene: 'Ravi is last in the lunch line every day.', right: 'Take turns being first', wrong: ['Ravi is always last', 'The same child is always first'] },
];

const fair: Maker = rng => {
  const c = pick(rng, CASES);
  return { kind: 'fair', topic: c.scene, emoji: c.emoji, prompt: 'What is the fair thing to do?', lines: [c.scene],
    options: shuffle(rng, [c.right, ...shuffle(rng, c.wrong)]), target: c.right,
    tip: 'Fair means everyone gets a chance and the same rules. Which one does that?',
    note: `"${c.right}" is fair because everyone gets a chance.` };
};

// 2An.01: sort facts and opinions.
const FACTS = ['A cat has four legs.', 'Water freezes into ice.', 'A week has seven days.', 'The sun is a star.', 'Fish live in water.', 'Birds have feathers.', 'A triangle has three sides.', 'Frogs lay eggs.', 'The moon goes around the Earth.'];
const OPINIONS = ['Cats are the best pets.', 'Winter is the nicest season.', 'Pizza is the yummiest food.', 'Red is the prettiest colour.', 'Dogs are cuter than rabbits.', 'Rainy days are sad.', 'Swimming is the most fun sport.', 'Blue is the best colour.', 'Summer is better than winter.'];

const factOpinion: Maker = rng => {
  const facts = shuffle(rng, FACTS).slice(0, 2);
  const opinions = shuffle(rng, OPINIONS).slice(0, 2);
  const order = shuffle(rng, [...facts.map(x => [x, 'fact'] as const), ...opinions.map(x => [x, 'opinion'] as const)]);
  return { kind: 'factOpinion', topic: 'fact or opinion', emoji: '🔬', prompt: 'Drag each sentence to Fact or Opinion.', lines: [],
    items: order.map(([label], i) => ({ id: `c${i}`, label })),
    bins: [{ id: 'fact', label: 'Fact', emoji: '✅' }, { id: 'opinion', label: 'Opinion', emoji: '💭' }],
    correct: Object.fromEntries(order.map(([, bin], i) => [`c${i}`, bin])),
    tip: 'A fact can be checked and is true for everyone. An opinion is what someone thinks or feels.',
    note: `"${facts[0]}" and "${facts[1]}" can be checked, so they are facts. "${opinions[0]}" and "${opinions[1]}" are what people think.` };
};

// 2Ev.02: spot a missing view in a story.
interface Story { emoji: string; setting: string; heard: [string, string][]; missing: string; also: string }
const STORIES: Story[] = [
  { emoji: '🛝', setting: 'The town plans a new playground.', heard: [['The mayor', 'Build it near the road.'], ['The builder', 'It is quick to build.']], missing: 'The children who will play', also: 'The neighbours who live next door' },
  { emoji: '🍽️', setting: 'The school plans a new lunch menu.', heard: [['The cook', 'This is easy to make.'], ['The head teacher', 'It is cheap.']], missing: 'The children who eat lunch', also: 'The parents who pay for lunch' },
  { emoji: '🛣️', setting: 'A village plans a new road.', heard: [['The shop owner', 'More visitors will come.'], ['The bus driver', 'My trip will be faster.']], missing: 'The farmer whose field is in the way', also: 'The families who live by the road' },
  { emoji: '🦊', setting: 'A fox tells the story of the day he took some eggs.', heard: [['The fox', 'I was hungry.'], ['The fox\'s mother', 'He is a clever fox.']], missing: 'The hen who lost her eggs', also: 'The other hens in the coop' },
  { emoji: '🚌', setting: 'The class plans a trip. The place is far away.', heard: [['The teacher', 'We will go by bus.'], ['The driver', 'I know the road.']], missing: 'A child who cannot walk far', also: 'A child who is afraid of buses' },
  { emoji: '🌳', setting: 'People plan to cut down an old tree.', heard: [['The builder', 'It is in the way.'], ['The owner', 'It drops leaves.']], missing: 'The birds that live in the tree', also: 'The children who play in its shade' },
];

const missing: Maker = rng => {
  const s = pick(rng, STORIES);
  const order = shuffle(rng, [...s.heard.map(h => [h[0], 'spoke'] as const), [s.missing, 'unheard'] as const, [s.also, 'unheard'] as const]);
  return { kind: 'missing', topic: s.setting, emoji: s.emoji, prompt: 'Who spoke, and who was not asked? Drag each person.', lines: [s.setting, ...s.heard.map(([who, says]) => `${who}: “${says}”`)],
    items: order.map(([label], i) => ({ id: `c${i}`, label })),
    bins: [{ id: 'spoke', label: 'Spoke', emoji: '🗣️' }, { id: 'unheard', label: 'Not asked', emoji: '❓' }],
    correct: Object.fromEntries(order.map(([, bin], i) => [`c${i}`, bin])),
    tip: 'Who is affected but was not asked? Listen for the ones nobody heard.',
    note: `"${s.missing}" and "${s.also}" are affected too, but nobody asked them. A good choice listens to everyone.` };
};

// 3An.01: compare two places or ways of life. Made-up, general places.
interface Pair { a: string; b: string; both: string[]; onlyA: string[]; onlyB: string[] }
const PAIRS: Pair[] = [
  { a: '🏖️ Sea town', b: '🏔️ Mountain village', both: ['Children go to school.', 'Families eat together.'], onlyA: ['People catch fish.', 'Boats sit in the harbour.'], onlyB: ['People keep goats.', 'Snow falls in winter.'] },
  { a: '🏙️ Big city', b: '🌾 Farm village', both: ['People need clean water.', 'Neighbours help each other.'], onlyA: ['Many people ride trains.', 'Tall buildings stand close together.'], onlyB: ['Fields stretch far away.', 'Many people grow crops.'] },
  { a: '🏜️ Desert town', b: '🌴 Rainforest village', both: ['Children play games.', 'People build homes.'], onlyA: ['Rain is very rare.', 'Thick walls keep out the heat.'], onlyB: ['It rains often.', 'Homes are raised off the wet ground.'] },
  { a: '🏝️ Small island', b: '🏘️ Inland town', both: ['People celebrate festivals.', 'Shops sell food.'], onlyA: ['Ferries carry people to the mainland.', 'The sea is on every side.'], onlyB: ['Buses go to other towns.', 'The sea is far away.'] },
  { a: '🧊 Cold north', b: '🌞 Warm south', both: ['People wear clothes for the weather.', 'Families cook meals.'], onlyA: ['Winters are long and dark.', 'Children wear thick coats often.'], onlyB: ['Winters are mild.', 'Children play outside nearly all year.'] },
  { a: '🏫 City school', b: '🛶 River school', both: ['Children learn to read.', 'Teachers help children.'], onlyA: ['Children come by bus.', 'The playground has a fence.'], onlyB: ['Children come by boat.', 'The school stands on stilts.'] },
];

const same: Maker = rng => {
  const p = pick(rng, PAIRS);
  const lines = [p.a, p.b].map((name, i) => `${name}: ${shuffle(rng, [...p.both, ...(i ? p.onlyB : p.onlyA)]).join(' ')}`);
  const targets = shuffle(rng, p.both).slice(0, 2);
  return { kind: 'same', topic: `${p.a} and ${p.b}`, emoji: '🌍', prompt: 'Tap the 2 things that are true in both places.', lines,
    options: shuffle(rng, [...targets, pick(rng, p.onlyA), pick(rng, p.onlyB)]), targets,
    tip: 'Read both places. Look for the sentences you can find in each one.',
    note: `"${targets[0]}" and "${targets[1]}" are true in both places. People live differently, but some things are alike.` };
};

const differ: Maker = rng => {
  const p = pick(rng, PAIRS);
  const lines = [p.a, p.b].map((name, i) => `${name}: ${shuffle(rng, [...p.both, ...(i ? p.onlyB : p.onlyA)]).join(' ')}`);
  const place = pick(rng, [0, 1] as const);
  const targets = [...(place ? p.onlyB : p.onlyA)];
  const name = (place ? p.b : p.a).replace(/^\S+\s/, '');
  return { kind: 'differ', topic: `${p.a} and ${p.b}`, emoji: '🌍', prompt: `Tap the 2 things that are only in the ${name}.`, lines,
    options: shuffle(rng, [...p.onlyA, ...p.onlyB]), targets, place,
    tip: 'Look at the place with the star. Watch what happens only there.',
    note: `"${targets[0]}" and "${targets[1]}" are only in the ${name}. Places can have different ways of life.` };
};

const MAKERS: Record<Stage, Maker[]> = { 1: [view, fair], 2: [factOpinion, missing], 3: [same, differ] } as Record<Stage, Maker[]>;

const keyOf = (x: Made) => `${x.kind}|${x.topic}|${'target' in x ? x.target : 'targets' in x ? [...x.targets].sort().join('|') : x.items.map(i => i.label).sort().join('|')}`;

function generateQuestions(stage: Stage, count: number, rng: Rng): ViewQuestion[] {
  const seen: string[] = [];
  return Array.from({ length: count }, (_, i) => {
    const q = drawFresh(seen, () => pick(rng, MAKERS[stage])(rng), keyOf);
    return { ...q, id: `wv${stage}-${i}` } as ViewQuestion;
  });
}

/** Explore: each grade plays differently and uses its own lines, not the Challenge bank. `short` is shown, `long` is read aloud. */
interface Told { short: string; long: string }
interface Named extends Told { id: string; name: string }
export interface Explore1 {
  views: (Told & { id: string; tab: string; same: string; who: Named[] })[];
  cake: Told & { tab: string; done: string; ways: (Told & { name: string })[] };
}
export interface Explore2 {
  judge: { tab: string; ask: string; other: string; otherLong: string; answers: [string, string]; items: { id: string; tag: string; long: string; fact: boolean; why: string }[] };
  meeting: Told & { tab: string; ask: string; askLong: string; chair: string };
}
export interface Explore3 extends Told { tab: string; a: string; b: string; done: string; topics: (Named & { same: boolean })[] }
export interface ExploreAll { 1: Explore1; 2: Explore2; 3: Explore3 }

export const EXPLORE: ExploreAll = {
  1: {
    views: [
      { id: 'rain', tab: 'Rain', short: 'It is raining.', long: 'Look, it is raining. Tap each one.', same: 'Same rain, three views!', who: [
        { id: 'farmer', name: 'Farmer', short: 'Plants drink!', long: 'The farmer is happy. The plants get water.' },
        { id: 'kid', name: 'Child', short: 'No kite today.', long: 'The child is sad. The kite cannot fly.' },
        { id: 'frog', name: 'Frog', short: 'Puddles!', long: 'The frog is very happy. It loves puddles.' } ] },
      { id: 'bell', tab: 'Bell', short: 'Ding! Ding!', long: 'A loud bell rings. Tap each one.', same: 'Same bell, three views!', who: [
        { id: 'dog', name: 'Dog', short: 'Too loud!', long: 'The dog is scared. It is too loud.' },
        { id: 'teacher', name: 'Teacher', short: 'Class time!', long: 'The teacher is glad. It is time for class.' },
        { id: 'baby', name: 'Baby', short: 'Woken up!', long: 'The baby is woken up. Not happy.' } ] },
    ],
    cake: { tab: 'Cake', short: 'Cut the cake!', long: 'One cake, three children. Tap a way to cut it.', done: 'You tried every way.', ways: [
      { name: 'Even slices', short: 'Fair!', long: 'Everyone gets the same. That is fair.' },
      { name: 'One big slice', short: 'Not fair.', long: 'Two children get only a tiny piece.' },
      { name: 'All for one', short: 'Not fair.', long: 'One child gets it all. Two children get none.' } ] },
  },
  2: {
    judge: { tab: 'Fact or opinion', ask: 'Can we check it?', other: 'Try the other one.', otherLong: 'Can we check it? Try the other one.', answers: ['Fact', 'Opinion'], items: [
      { id: 'spider', tag: '8 legs', long: 'Spiders have eight legs.', fact: true, why: 'We can count the legs, so it is a fact.' },
      { id: 'broccoli', tag: 'Yucky?', long: 'Broccoli is yucky.', fact: false, why: 'Some love it, some do not. It is what someone thinks.' },
      { id: 'plant', tag: 'Needs light', long: 'Plants need light to grow.', fact: true, why: 'We can test it, so it is a fact.' } ] },
    meeting: { tab: 'Who is missing?', ask: 'Who else?', askLong: 'The town plans a new pool. The mayor and the builder spoke. Who else should we ask? Tap the chair.', chair: 'The empty chair',
      short: 'The children!', long: 'The children will swim there, but nobody asked them.' },
  },
  3: { tab: 'Same or different?', short: 'Same or different?', long: 'Two places. Tap a picture. Is it the same in both places?', a: 'Sea town', b: 'Mountain village', done: 'You looked at all three.', topics: [
    { id: 'water', name: 'Water', same: true, short: 'Same!', long: 'Every place needs clean water.' },
    { id: 'travel', name: 'Travel', same: false, short: 'Different!', long: 'Boats on the sea, bikes on the hill. The land shapes travel.' },
    { id: 'homes', name: 'Homes', same: false, short: 'Different!', long: 'Homes fit the place. Stilts by the sea, stone on the hill.' } ] },
};

export const whoseViewPack: ContentPack<ViewQuestion, ViewAnswer> & { explore: typeof EXPLORE } = {
  generateQuestions,
  explore: EXPLORE,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Finish your answer first!' };
    if ('target' in q) return answer === q.target ? { correct: true } : { correct: false, hint: q.tip };
    if ('targets' in q) {
      const picked = Array.isArray(answer) ? answer : [];
      return picked.length === q.targets.length && q.targets.every(t => picked.includes(t)) ? { correct: true } : { correct: false, hint: q.tip };
    }
    const placed = typeof answer === 'object' && !Array.isArray(answer) ? answer : {};
    return q.items.every(i => placed[i.id] === q.correct[i.id]) ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    return { why: answer === null ? 'No answer was given yet.' : 'Here is how it works.', how: q.note };
  },
};
