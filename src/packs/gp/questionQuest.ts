import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, shuffle } from '../../core/rng';

export type QuestKind = 'question' | 'fits' | 'open';
/** `tip` is a soft nudge, `note` the explanation. Grade 1 taps the 2 friends who ask, grade 2 picks the one question that fits a topic, grade 3 builds one question from word tiles. */
type QuestBase = Question & { topic: string; emoji: string; tip: string; note: string };
export type QuestQuestion = QuestBase & (
  | { kind: 'question'; options: string[]; targets: string[] }
  | { kind: 'fits'; options: string[]; target: string }
  | { kind: 'open'; words: string[]; target: string; reply: string }
);
/** Tick answer: the chosen lines. Card answer: the chosen text. Tile answer: the words in the order they were placed. */
export type QuestAnswer = string[] | string | null;

interface Topic { name: string; emoji: string; open: string[]; yesNo: string[]; says: string[] }

// open: start with What, Why, How, Where or Who. yesNo: start with Do, Does, Is, Are or Can. says: plain statements.
const TOPICS: Topic[] = [
  { name: 'dogs', emoji: '🐶', open: ['What do dogs eat?', 'Why do dogs bark?', 'How do dogs keep cool?'], yesNo: ['Do dogs have tails?', 'Can dogs swim?'], says: ['Dogs have four legs.', 'Dogs love to play.'] },
  { name: 'bees', emoji: '🐝', open: ['How do bees make honey?', 'Why do bees visit flowers?', 'Where do bees live?'], yesNo: ['Do bees have wings?', 'Can bees sting?'], says: ['Bees are small.', 'Bees buzz in the garden.'] },
  { name: 'rain', emoji: '🌧️', open: ['Why does rain fall?', 'What is rain made of?', 'How do clouds make rain?'], yesNo: ['Is rain wet?', 'Does rain fall from clouds?'], says: ['Rain fills the rivers.', 'Rain helps plants grow.'] },
  { name: 'trees', emoji: '🌳', open: ['Why do trees have roots?', 'How do trees grow?', 'What lives in a tree?'], yesNo: ['Are trees tall?', 'Do trees lose their leaves?'], says: ['Trees give us shade.', 'Trees have green leaves.'] },
  { name: 'the moon', emoji: '🌙', open: ['Why does the moon change shape?', 'How far away is the moon?', 'What can we see on the moon?'], yesNo: ['Is the moon round?', 'Can we see the moon in the day?'], says: ['The moon shines at night.', 'The moon is in the sky.'] },
  { name: 'bread', emoji: '🍞', open: ['How do people make bread?', 'What is bread made from?', 'Why does bread rise?'], yesNo: ['Is bread soft?', 'Can we toast bread?'], says: ['Bread smells good.', 'Bread comes in loaves.'] },
  { name: 'birds', emoji: '🐦', open: ['How do birds fly?', 'Where do birds sleep?', 'Why do birds sing?'], yesNo: ['Do birds lay eggs?', 'Are all birds able to fly?'], says: ['Birds have feathers.', 'Birds build nests.'] },
  { name: 'the sea', emoji: '🌊', open: ['What lives in the sea?', 'Why is the sea salty?', 'How do boats float?'], yesNo: ['Is the sea deep?', 'Can we swim in the sea?'], says: ['The sea is big.', 'The sea has waves.'] },
  { name: 'school', emoji: '🏫', open: ['What do we do at school?', 'Why do we go to school?', 'How do teachers help us?'], yesNo: ['Is school fun?', 'Do we read at school?'], says: ['School has many rooms.', 'Children learn at school.'] },
  { name: 'markets', emoji: '🛒', open: ['What can we buy at a market?', 'Who works at a market?', 'Why do people go to markets?'], yesNo: ['Is a market busy?', 'Do markets sell fruit?'], says: ['Markets have many stalls.', 'People meet at markets.'] },
];

// The friend's answer once the grade 3 question is built.
const REPLIES: Record<string, string> = {
  'What do dogs eat?': 'Meat, and dog food.',
  'Why do dogs bark?': 'To tell us something.',
  'How do dogs keep cool?': 'They pant with their tongues.',
  'How do bees make honey?': 'They collect nectar from flowers.',
  'Why do bees visit flowers?': 'To get nectar and pollen.',
  'Where do bees live?': 'In a hive.',
  'Why does rain fall?': 'The drops in a cloud get too heavy.',
  'What is rain made of?': 'Drops of water.',
  'How do clouds make rain?': 'Tiny drops join into big drops.',
  'Why do trees have roots?': 'To drink water and stand up.',
  'How do trees grow?': 'With water, sunlight, and air.',
  'What lives in a tree?': 'Birds, squirrels, and insects.',
  'Why does the moon change shape?': 'We see a different lit part each night.',
  'How far away is the moon?': 'Very far. Rockets take days to get there.',
  'What can we see on the moon?': 'Dark patches and round craters.',
  'How do people make bread?': 'They mix flour and water, then bake it.',
  'What is bread made from?': 'Flour, water, and often yeast.',
  'Why does bread rise?': 'Yeast makes bubbles of gas inside.',
  'How do birds fly?': 'They flap their wings.',
  'Where do birds sleep?': 'In trees, bushes, and nests.',
  'Why do birds sing?': 'To call to other birds.',
  'What lives in the sea?': 'Fish, crabs, whales, and more.',
  'Why is the sea salty?': 'Rivers carry salt from rocks into it.',
  'How do boats float?': 'The water pushes them up.',
  'What do we do at school?': 'We learn, play, and make friends.',
  'Why do we go to school?': 'To learn new things.',
  'How do teachers help us?': 'They explain things and answer questions.',
  'What can we buy at a market?': 'Fruit, vegetables, fish, and more.',
  'Who works at a market?': 'Sellers who look after stalls.',
  'Why do people go to markets?': 'To buy food and meet people.',
};

const OTHER_TOPICS = (t: Topic) => TOPICS.filter(x => x.name !== t.name);
const allQuestions = (t: Topic) => [...t.open, ...t.yesNo];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

type Made = QuestQuestion extends infer U ? (U extends unknown ? Omit<U, 'id'> : never) : never;
type Maker = (rng: Rng) => Made;

// 1Rs.01: tick the questions among questions and statements.
const question: Maker = rng => {
  const t = pick(rng, TOPICS);
  const qs = shuffle(rng, allQuestions(t)).slice(0, 2);
  return { kind: 'question', topic: t.name, emoji: t.emoji, prompt: `Tap the 2 questions about ${t.name}.`,
    options: shuffle(rng, [...qs, ...t.says]), targets: qs,
    tip: 'A question asks for an answer. A statement just tells us something.',
    note: `"${qs[0]}" and "${qs[1]}" ask something, so they are questions. The other two lines only tell us something.` };
};

// 2Rs.01: pick the question that fits the topic.
const fits: Maker = rng => {
  const [a, b, c] = shuffle(rng, TOPICS);
  const target = pick(rng, allQuestions(a));
  const others = [pick(rng, allQuestions(b)), pick(rng, allQuestions(c))];
  return { kind: 'fits', topic: a.name, emoji: a.emoji, prompt: `Which question is about ${a.name}?`,
    options: shuffle(rng, [target, ...others]), target,
    tip: 'Read each question. Which one is about the topic?',
    note: `"${target}" is about ${a.name}. The other questions are about ${b.name} and ${c.name}.` };
};

// 3Rs.02: build an open question (needs more than yes or no).
const open: Maker = rng => {
  const t = pick(rng, TOPICS);
  const target = pick(rng, t.open);
  const real = target.replace(/\?$/, '').split(' ');
  let words = shuffle(rng, real);
  for (let i = 0; i < 8 && words.join(' ') === real.join(' '); i++) words = shuffle(rng, real);
  return { kind: 'open', topic: t.name, emoji: t.emoji, prompt: `Put the words in order to make an open question about ${t.name}.`,
    words, target, reply: REPLIES[target],
    tip: 'An open question starts with What, Why, How, Where or Who. Which word comes first?',
    note: `"${target}" needs a longer answer, so it is open. Yes or no is not enough.` };
};

const MAKERS: Record<Stage, Maker> = { 1: question, 2: fits, 3: open } as Record<Stage, Maker>;

function generateQuestions(stage: Stage, count: number, rng: Rng): QuestQuestion[] {
  const seen: string[] = [];
  return Array.from({ length: count }, (_, i) => {
    const q = drawFresh(seen, () => MAKERS[stage](rng), x => `${x.topic}|${x.kind === 'question' ? [...x.targets].sort().join('|') : x.target}`);
    return { ...q, id: `qq${stage}-${i}` } as QuestQuestion;
  });
}

/** Explore: each grade plays differently and uses its own sentences, not the Challenge bank.
 * `short` lines are shown, `long` lines are spoken. */
export interface Line { short: string; long: string }
export interface Explore1 extends Line { ask: string; tell: string; miss: Line; asked: Line; told: Line; done: Line; items: { id: string; text: string; ask: boolean }[] }
export interface Explore2 extends Line { pickFirst: Line; notThis: string; about: string; all: string; yes: string; done: Line; topics: { id: string; name: string }[]; items: { id: string; text: string; topic: string }[] }
export interface Explore3 extends Line { one: string; many: string; pickFirst: string; guess: Line; guessAsk: string; miss: Line; oneNote: string; manyNote: string; done: Line; starters: { word: string; open: boolean; example: string; reply: string }[] }
export interface ExploreAll { 1: Explore1; 2: Explore2; 3: Explore3 }

export const EXPLORE: ExploreAll = {
  1: { short: 'Ask or tell?', long: 'Is the cat asking, or telling?', ask: 'Ask', tell: 'Tell',
    miss: { short: 'Try again.', long: 'Does it want an answer?' },
    asked: { short: 'Ask!', long: 'It asks, so a friend answers. We put a question mark.' },
    told: { short: 'Tell!', long: 'It just tells us something. We put a full stop.' },
    done: { short: 'All done!', long: 'Questions ask. Statements tell.' },
    items: [
      { id: 'eat', text: 'What do cats eat?', ask: true }, { id: 'milk', text: 'Cats like milk.', ask: false },
      { id: 'sleep', text: 'Where do cats sleep?', ask: true }, { id: 'climb', text: 'Cats can climb.', ask: false },
    ] },
  2: { short: 'Pick a picture.', long: 'Tap a picture, then tap the questions about it.',
    pickFirst: { short: 'Pick a picture.', long: 'Tap snow, ducks, or cows first.' },
    notThis: 'Not this one.', about: 'That one is about', all: 'Tap every question about', yes: 'Yes!',
    done: { short: 'All sorted!', long: 'Every question found its picture.' },
    topics: [{ id: 'snow', name: 'Snow' }, { id: 'ducks', name: 'Ducks' }, { id: 'cows', name: 'Cows' }],
    items: [
      { id: 'made', text: 'How is snow made?', topic: 'snow' }, { id: 'swim', text: 'Why do ducks swim?', topic: 'ducks' }, { id: 'eat', text: 'What do cows eat?', topic: 'cows' },
      { id: 'cold', text: 'Is snow cold?', topic: 'snow' }, { id: 'fly', text: 'Can ducks fly?', topic: 'ducks' }, { id: 'milk', text: 'Do cows give milk?', topic: 'cows' },
    ] },
  3: { short: 'Tap a word.', long: 'Tap a word. Then guess: a short answer, or a long one?', one: 'One word', many: 'Long answer',
    pickFirst: 'Tap a word.', guess: { short: 'Short or long?', long: 'Will the answer be one word, or longer?' }, guessAsk: 'Short or long?',
    miss: { short: 'Try again.', long: 'Think about what the answer needs.' }, oneNote: 'One word is enough.', manyNote: 'This needs a longer answer. It is an open question.',
    done: { short: 'All tried!', long: 'What, why, and how open up long answers.' },
    starters: [
      { word: 'What', open: true, example: 'What do elephants drink?', reply: 'Water from rivers and pools.' },
      { word: 'Why', open: true, example: 'Why do elephants flap their ears?', reply: 'To cool down.' },
      { word: 'How', open: true, example: 'How do elephants use their trunks?', reply: 'To pick up food and spray water.' },
      { word: 'Do', open: false, example: 'Do elephants live in groups?', reply: 'Yes.' },
      { word: 'Are', open: false, example: 'Are elephants big?', reply: 'Yes!' },
      { word: 'Can', open: false, example: 'Can elephants swim?', reply: 'Yes.' },
    ] },
};

export const questionQuestPack: ContentPack<QuestQuestion, QuestAnswer> & { explore: typeof EXPLORE } = {
  generateQuestions,
  explore: EXPLORE,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Finish the question first!' };
    if (q.kind === 'open') {
      const words = Array.isArray(answer) ? answer : [];
      return words.length === q.words.length && words.join(' ') === q.target.replace(/\?$/, '') ? { correct: true } : { correct: false, hint: q.tip };
    }
    if (q.kind === 'question') {
      const picked = Array.isArray(answer) ? answer : [];
      return picked.length === q.targets.length && q.targets.every(t => picked.includes(t)) ? { correct: true } : { correct: false, hint: q.tip };
    }
    return answer === q.target ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    return { why: answer === null ? 'Nothing was finished yet.' : 'Here is how it works.', how: q.note };
  },
};
