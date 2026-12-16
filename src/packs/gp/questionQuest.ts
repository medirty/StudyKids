import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, shuffle } from '../../core/rng';

export type QuestKind = 'question' | 'fits' | 'open';
export interface SortCard { id: string; label: string }
export interface SortBin { id: string; label: string; emoji: string }
/** `tip` is a soft nudge, `note` the explanation. Grades 1 and 2 sort four cards into two bins; grade 3 builds one question from word tiles. */
type QuestBase = Question & { topic: string; emoji: string; tip: string; note: string };
export type QuestQuestion = QuestBase & (
  | { kind: 'question' | 'fits'; items: SortCard[]; bins: SortBin[]; correct: Record<string, string> }
  | { kind: 'open'; words: string[]; target: string }
);
/** Sort answer: card id to bin id. Tile answer: the words in the order they were placed. */
export type QuestAnswer = Record<string, string> | string[] | null;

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

const OTHER_TOPICS = (t: Topic) => TOPICS.filter(x => x.name !== t.name);
const allQuestions = (t: Topic) => [...t.open, ...t.yesNo];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

type Made = QuestQuestion extends infer U ? (U extends unknown ? Omit<U, 'id'> : never) : never;
type Maker = (rng: Rng) => Made;

const sortable = (rng: Rng, kind: 'question' | 'fits', t: Topic, bins: SortBin[], texts: [string, string][]): { kind: 'question' | 'fits'; topic: string; emoji: string; items: SortCard[]; bins: SortBin[]; correct: Record<string, string> } => {
  const order = shuffle(rng, texts);
  const items = order.map(([label], i) => ({ id: `c${i}`, label }));
  const correct = Object.fromEntries(order.map(([, bin], i) => [`c${i}`, bin]));
  return { kind, topic: t.name, emoji: t.emoji, items, bins, correct };
};

// 1Rs.01: sort lines into questions and statements.
const question: Maker = rng => {
  const t = pick(rng, TOPICS);
  const qs = shuffle(rng, allQuestions(t)).slice(0, 2);
  const base = sortable(rng, 'question', t, [{ id: 'question', label: 'Question', emoji: '❓' }, { id: 'statement', label: 'Statement', emoji: '💬' }],
    [...qs.map(x => [x, 'question'] as [string, string]), ...t.says.map(x => [x, 'statement'] as [string, string])]);
  return { ...base, prompt: `Drag each line about ${t.name} to Question or Statement.`,
    tip: 'A question asks for an answer. A statement just tells us something.',
    note: `"${qs[0]}" and "${qs[1]}" ask something, so they are questions. The other two lines only tell us something.` };
};

// 2Rs.01: sort questions under the topic they fit.
const fits: Maker = rng => {
  const [a, b] = shuffle(rng, TOPICS);
  const qa = shuffle(rng, allQuestions(a)).slice(0, 2);
  const qb = shuffle(rng, allQuestions(b)).slice(0, 2);
  const bin = (t: Topic): SortBin => ({ id: t.name, label: cap(t.name), emoji: t.emoji });
  const base = sortable(rng, 'fits', a, [bin(a), bin(b)],
    [...qa.map(x => [x, a.name] as [string, string]), ...qb.map(x => [x, b.name] as [string, string])]);
  return { ...base, prompt: `Drag each question to the topic it fits.`,
    tip: 'Read each question. Which topic is it about?',
    note: `"${qa[0]}" and "${qa[1]}" are about ${a.name}. "${qb[0]}" and "${qb[1]}" are about ${b.name}.` };
};

// 3Rs.02: build an open question (needs more than yes or no).
const open: Maker = rng => {
  const t = pick(rng, TOPICS);
  const target = pick(rng, t.open);
  const real = target.replace(/\?$/, '').split(' ');
  let words = shuffle(rng, real);
  for (let i = 0; i < 8 && words.join(' ') === real.join(' '); i++) words = shuffle(rng, real);
  return { kind: 'open', topic: t.name, emoji: t.emoji, prompt: `Put the words in order to make an open question about ${t.name}.`,
    words, target,
    tip: 'An open question starts with What, Why, How, Where or Who. Which word comes first?',
    note: `"${target}" needs a longer answer, so it is open. Yes or no is not enough.` };
};

const MAKERS: Record<Stage, Maker> = { 1: question, 2: fits, 3: open } as Record<Stage, Maker>;

function generateQuestions(stage: Stage, count: number, rng: Rng): QuestQuestion[] {
  const seen: string[] = [];
  return Array.from({ length: count }, (_, i) => {
    const q = drawFresh(seen, () => MAKERS[stage](rng), x => `${x.topic}|${x.kind === 'open' ? x.target : x.items.map(i => i.label).sort().join('|')}`);
    return { ...q, id: `qq${stage}-${i}` } as QuestQuestion;
  });
}

/** Explore: each grade plays differently and uses its own sentences, not the Challenge bank. */
export interface Explore1 { title: string; intro: string; items: { text: string; mark: '?' | '.'; verdict: string }[] }
export interface Explore2 { title: string; intro: string; topics: { id: string; label: string }[]; items: { text: string; topic: string }[] }
export interface Explore3 { title: string; intro: string; starters: { word: string; open: boolean; example: string; reply: string }[] }
export interface ExploreAll { 1: Explore1; 2: Explore2; 3: Explore3 }

const Q = '❓ A question! It asks for an answer, so it ends with a question mark.';
const S = '💬 A statement. It tells us something, so it ends with a full stop.';

export const EXPLORE: ExploreAll = {
  1: { title: '🐱 Cats', intro: 'Tap a line to finish it with the right mark.', items: [
    { text: 'Cats like milk', mark: '.', verdict: S }, { text: 'What do cats eat', mark: '?', verdict: Q }, { text: 'Cats can climb', mark: '.', verdict: S },
    { text: 'Where do cats sleep', mark: '?', verdict: Q }, { text: 'Why do cats purr', mark: '?', verdict: Q }, { text: 'Cats have whiskers', mark: '.', verdict: S },
  ] },
  2: { title: '🧩 Pick a topic', intro: 'Tap a topic. The questions that fit it light up.',
    topics: [{ id: 'snow', label: '❄️ Snow' }, { id: 'ducks', label: '🦆 Ducks' }, { id: 'cows', label: '🐄 Cows' }],
    items: [
      { text: 'How is snow made?', topic: 'snow' }, { text: 'Why do ducks swim?', topic: 'ducks' }, { text: 'What do cows eat?', topic: 'cows' },
      { text: 'Is snow cold?', topic: 'snow' }, { text: 'Can ducks fly?', topic: 'ducks' }, { text: 'Do cows give milk?', topic: 'cows' },
    ] },
  3: { title: '🐘 Elephants', intro: 'Tap a starter word. See the question, and how long the answer is.', starters: [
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
    const placed = Array.isArray(answer) ? {} : answer;
    return q.items.every(i => placed[i.id] === q.correct[i.id]) ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    return { why: answer === null ? 'Nothing was finished yet.' : 'Here is how it works.', how: q.note };
  },
};
