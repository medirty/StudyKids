import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, shuffle } from '../../core/rng';

export type ViewKind = 'view' | 'fair' | 'factOpinion' | 'missing' | 'same' | 'differ';
/** Every question is three cards. `lines` are shown above the cards (a quote, a story, or two places). */
export type ViewQuestion = Question & { kind: ViewKind; topic: string; emoji: string; lines: string[]; options: string[]; target: string; tip: string; note: string };

type Maker = (rng: Rng) => Omit<ViewQuestion, 'id'>;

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
  const askFact = rng() < 0.5;
  const [target, ...others] = shuffle(rng, askFact ? FACTS : OPINIONS).slice(0, 1).concat(shuffle(rng, askFact ? OPINIONS : FACTS).slice(0, 2));
  return { kind: 'factOpinion', topic: askFact ? 'fact' : 'opinion', emoji: askFact ? '🔬' : '💭', prompt: askFact ? 'Which one is a fact?' : 'Which one is an opinion?', lines: [],
    options: shuffle(rng, [target, ...others]), target,
    tip: 'A fact can be checked and is true for everyone. An opinion is what someone thinks or feels.',
    note: askFact ? `"${target}" can be checked, so it is a fact. The others are what people think.` : `"${target}" is what someone thinks. Other people may think differently. The others are facts.` };
};

// 2Ev.02: spot a missing view in a story.
interface Story { emoji: string; setting: string; heard: [string, string][]; missing: string }
const STORIES: Story[] = [
  { emoji: '🛝', setting: 'The town plans a new playground.', heard: [['The mayor', 'Build it near the road.'], ['The builder', 'It is quick to build.']], missing: 'The children who will play' },
  { emoji: '🍽️', setting: 'The school plans a new lunch menu.', heard: [['The cook', 'This is easy to make.'], ['The head teacher', 'It is cheap.']], missing: 'The children who eat lunch' },
  { emoji: '🛣️', setting: 'A village plans a new road.', heard: [['The shop owner', 'More visitors will come.'], ['The bus driver', 'My trip will be faster.']], missing: 'The farmer whose field is in the way' },
  { emoji: '🦊', setting: 'A fox tells the story of the day he took some eggs.', heard: [['The fox', 'I was hungry.'], ['The fox\'s mother', 'He is a clever fox.']], missing: 'The hen who lost her eggs' },
  { emoji: '🚌', setting: 'The class plans a trip. The place is far away.', heard: [['The teacher', 'We will go by bus.'], ['The driver', 'I know the road.']], missing: 'A child who cannot walk far' },
  { emoji: '🌳', setting: 'People plan to cut down an old tree.', heard: [['The builder', 'It is in the way.'], ['The owner', 'It drops leaves.']], missing: 'The birds that live in the tree' },
];

const missing: Maker = rng => {
  const s = pick(rng, STORIES);
  return { kind: 'missing', topic: s.setting, emoji: s.emoji, prompt: 'Whose view is missing?', lines: [s.setting, ...s.heard.map(([who, says]) => `${who}: “${says}”`)],
    options: shuffle(rng, [...s.heard.map(h => h[0]), s.missing]), target: s.missing,
    tip: 'Who is affected but was not asked? Listen for the one nobody heard.',
    note: `"${s.missing}" are affected too, but nobody asked them. A good choice listens to everyone.` };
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

function compare(kind: 'same' | 'differ'): Maker {
  return rng => {
    const p = pick(rng, PAIRS);
    const lineFor = (name: string, own: string[]) => `${name}: ${shuffle(rng, [...p.both, ...own]).join(' ')}`;
    const lines = [lineFor(p.a, p.onlyA), lineFor(p.b, p.onlyB)];
    const [sharedFact] = shuffle(rng, p.both);
    const a = pick(rng, p.onlyA), b = pick(rng, p.onlyB);
    if (kind === 'same') {
      return { kind, topic: `${p.a} and ${p.b}`, emoji: '🌍', prompt: 'Which thing is the same in both places?', lines,
        options: shuffle(rng, [sharedFact, a, b]), target: sharedFact,
        tip: 'Read both places. Look for the sentence you can find in each one.',
        note: `"${sharedFact}" is true in both places. People live differently, but some things are alike.` };
    }
    const askA = rng() < 0.5;
    const target = askA ? a : b;
    return { kind, topic: `${p.a} and ${p.b} ${askA ? 'a' : 'b'}`, emoji: '🌍', prompt: `Which thing is true only in the ${(askA ? p.a : p.b).replace(/^\S+\s/, '').toLowerCase()}?`, lines,
      options: shuffle(rng, [target, sharedFact, askA ? b : a]), target,
      tip: 'Find the sentence that only one place has. The other place does not have it.',
      note: `"${target}" is only true there. Places can have different ways of life.` };
  };
}

const MAKERS: Record<Stage, Maker[]> = { 1: [view, fair], 2: [factOpinion, missing], 3: [compare('same'), compare('differ')] } as Record<Stage, Maker[]>;

function generateQuestions(stage: Stage, count: number, rng: Rng): ViewQuestion[] {
  const seen: string[] = [];
  return Array.from({ length: count }, (_, i) => {
    const q = drawFresh(seen, () => pick(rng, MAKERS[stage])(rng), x => `${x.kind}|${x.topic}|${x.target}`);
    return { ...q, id: `wv${stage}-${i}` };
  });
}

/** Explore sets: their own lines, not the Challenge bank. `verdict` is what a tap says. */
export interface ExploreItem { text: string; verdict: string; good?: boolean }
export interface ExploreSet { title: string; intro: string; items: ExploreItem[] }

const FACT = '✅ A fact. We can check it.';
const OPINION = '💭 An opinion. It is what someone thinks.';

export const EXPLORE: Record<Stage, ExploreSet> = {
  1: { title: '👀 Many views', intro: 'Tap each one. See how people can think differently, and what is fair.', items: [
    { text: 'Rain falls. A farmer smiles.', verdict: '🧑‍🌾 The crops get water, so the farmer is happy.' },
    { text: 'Rain falls. A child frowns.', verdict: '🧒 The child wanted to play outside. Same rain, different view.' },
    { text: 'A loud bell rings.', verdict: '🔔 A dog may be scared. A teacher may be glad it is time for class.' },
    { text: 'Ava has the swing for ages.', verdict: '⚖️ Fair means everyone gets a turn. Let Ben have a go.' },
    { text: 'One child gets the whole cake.', verdict: '🍰 Not fair. Cut equal slices so everyone gets some.' },
    { text: 'A new child arrives at the playground.', verdict: '🧒 Fair and kind: ask the new child to play.' },
  ] },
  2: { title: '💭 Fact, opinion, missing voice', intro: 'Tap each one. Is it a fact, an opinion, or a missing view?', items: [
    { text: 'A week has seven days.', verdict: FACT, good: true }, { text: 'Pizza is the yummiest food.', verdict: OPINION, good: false },
    { text: 'Fish live in water.', verdict: FACT, good: true }, { text: 'Blue is the best colour.', verdict: OPINION, good: false },
    { text: 'A new park is planned. Only adults were asked.', verdict: '🤔 The children\'s view is missing. Ask the people who will use it.' },
    { text: 'The fox tells his side. The hen says nothing.', verdict: '🤔 The hen\'s view is missing. Every side of a story matters.' },
  ] },
  3: { title: '🌍 Same and different', intro: 'Tap each one. See how places can be alike and different.', items: [
    { text: 'How children get to school', verdict: '🚌 By bus in a city, by boat by a river. Different ways, same goal: to learn.' },
    { text: 'What people eat', verdict: '🍽️ By the sea, fish. On a farm, crops. Everyone needs food, but it comes from different places.' },
    { text: 'Homes in a hot desert', verdict: '🏠 Thick walls keep out the heat. Homes fit the place.' },
    { text: 'Homes in a wet rainforest', verdict: '🏠 Raised floors keep out the wet ground. Different place, different home.' },
    { text: 'What every place needs', verdict: '💧 Clean water, homes and friendly neighbours. Some things are the same everywhere.' },
    { text: 'Why places differ', verdict: '🌦️ Weather, land and history shape how people live. Neither way is better.' },
  ] },
};

export const whoseViewPack: ContentPack<ViewQuestion, string | null> & { explore: typeof EXPLORE } = {
  generateQuestions,
  explore: EXPLORE,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Tap an answer first!' };
    return answer === q.target ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    return { why: answer === null ? 'No answer was picked yet.' : `You picked "${answer}".`, how: q.note };
  },
};
