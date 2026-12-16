import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, shuffle } from '../../core/rng';

export type QuestKind = 'question' | 'fits' | 'open';
/** Every question is three cards. `tip` is a soft nudge, `note` the explanation. */
export type QuestQuestion = Question & { kind: QuestKind; topic: string; emoji: string; options: string[]; target: string; tip: string; note: string };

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

type Maker = (rng: Rng) => Omit<QuestQuestion, 'id'>;

// 1Rs.01: tell a question from a statement.
const question: Maker = rng => {
  const t = pick(rng, TOPICS);
  const target = pick(rng, allQuestions(t));
  return { kind: 'question', topic: t.name, emoji: t.emoji, prompt: `Which one is a question about ${t.name}?`,
    options: shuffle(rng, [target, ...shuffle(rng, t.says)]), target,
    tip: 'A question asks for an answer. Which one asks something?',
    note: `"${target}" asks something, so it is a question. The others only tell us something.` };
};

// 2Rs.01: pick the question that fits the topic.
const fits: Maker = rng => {
  const t = pick(rng, TOPICS);
  const target = pick(rng, allQuestions(t));
  const others = shuffle(rng, OTHER_TOPICS(t)).slice(0, 2).map(o => pick(rng, allQuestions(o)));
  return { kind: 'fits', topic: t.name, emoji: t.emoji, prompt: `Which question fits the topic "${cap(t.name)}"?`,
    options: shuffle(rng, [target, ...others]), target,
    tip: `Read each question. Which one is about ${t.name}?`,
    note: `"${target}" is about ${t.name}. The other questions are about different things.` };
};

// 3Rs.02: open questions need more than yes or no.
const open: Maker = rng => {
  const t = pick(rng, TOPICS);
  const target = pick(rng, t.open);
  return { kind: 'open', topic: t.name, emoji: t.emoji, prompt: `Which is an open question about ${t.name}?`,
    options: shuffle(rng, [target, ...t.yesNo]), target,
    tip: 'An open question needs more than yes or no. Could you answer it with just "yes"?',
    note: `"${target}" needs a longer answer, so it is open. You can answer the others with yes or no.` };
};

const MAKERS: Record<Stage, Maker> = { 1: question, 2: fits, 3: open } as Record<Stage, Maker>;

function generateQuestions(stage: Stage, count: number, rng: Rng): QuestQuestion[] {
  const seen: string[] = [];
  return Array.from({ length: count }, (_, i) => {
    const q = drawFresh(seen, () => MAKERS[stage](rng), x => `${x.topic}|${x.target}`);
    return { ...q, id: `qq${stage}-${i}` };
  });
}

/** Explore sets: their own sentences, not the Challenge bank. `verdict` is what a tap says. */
export interface ExploreItem { text: string; verdict: string; good?: boolean }
export interface ExploreSet { title: string; intro: string; items: ExploreItem[] }

const Q = '❓ A question! It asks for an answer.';
const S = '💬 A statement. It tells us something.';
const OPEN = '🌟 An open question. It needs a longer answer.';
const YES = '✅ A yes or no question. You can answer with "yes" or "no".';
const fit = (topic: string) => `👍 This one is about ${topic}.`;
const off = (topic: string, about: string) => `This one is about ${about}, not ${topic}. Try another!`;

export const EXPLORE: Record<Stage, ExploreSet> = {
  1: { title: '🐱 Cats', intro: 'Tap each line. Is it a question or a statement?', items: [
    { text: 'Cats like milk.', verdict: S }, { text: 'What do cats eat?', verdict: Q }, { text: 'Cats can climb.', verdict: S },
    { text: 'Where do cats sleep?', verdict: Q }, { text: 'Why do cats purr?', verdict: Q }, { text: 'Cats have whiskers.', verdict: S },
  ] },
  2: { title: '❄️ Snow', intro: 'Tap each question. Does it fit the topic "Snow"?', items: [
    { text: 'How is snow made?', verdict: fit('snow'), good: true }, { text: 'Why do ducks swim?', verdict: off('snow', 'ducks'), good: false },
    { text: 'Is snow cold?', verdict: fit('snow'), good: true }, { text: 'What do cows eat?', verdict: off('snow', 'cows'), good: false },
    { text: 'Can we build with snow?', verdict: fit('snow'), good: true }, { text: 'Where do trains go?', verdict: off('snow', 'trains'), good: false },
  ] },
  3: { title: '🐘 Elephants', intro: 'Tap each question. Is it open, or a yes or no question? Open ones often start with What, Why or How.', items: [
    { text: 'How do elephants use their trunks?', verdict: OPEN }, { text: 'Are elephants big?', verdict: YES },
    { text: 'Why do elephants flap their ears?', verdict: OPEN }, { text: 'Do elephants live in groups?', verdict: YES },
    { text: 'What do elephants drink?', verdict: OPEN }, { text: 'Can elephants swim?', verdict: YES },
  ] },
};

export const questionQuestPack: ContentPack<QuestQuestion, string | null> & { explore: typeof EXPLORE } = {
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
