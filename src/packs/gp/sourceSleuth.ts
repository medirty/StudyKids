import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, shuffle } from '../../core/rng';

export type SleuthKind = 'where' | 'trust' | 'twoSources' | 'proof';
/** Every question is three cards. `lines` are shown above the cards (a question, or what two sources say). */
export type SleuthQuestion = Question & { kind: SleuthKind; topic: string; emoji: string; lines: string[]; options: string[]; target: string; tip: string; note: string };

type Maker = (rng: Rng) => Omit<SleuthQuestion, 'id'>;

// 1Rs.02: say where to find an answer. `wrong` places clearly cannot answer the question.
interface Ask { emoji: string; ask: string; right: string; wrong: string[] }
const ASKS: Ask[] = [
  { emoji: '🩺', ask: 'What can help a sore throat?', right: 'Ask a doctor', wrong: ['Ask a bus driver', 'Ask a painter', 'Ask a singer'] },
  { emoji: '🦒', ask: 'How tall is a giraffe?', right: 'Look in an animal book', wrong: ['Look in a cookbook', 'Look in a toy box', 'Look in a shoe box'] },
  { emoji: '🚌', ask: 'When does the next bus come?', right: 'Look at the bus timetable', wrong: ['Look in a storybook', 'Ask a doctor', 'Look in a cookbook'] },
  { emoji: '🔤', ask: 'How do you spell "rabbit"?', right: 'Look in a dictionary', wrong: ['Look at a map', 'Look in a cookbook', 'Look at a clock'] },
  { emoji: '🍰', ask: 'How do you bake a cake?', right: 'Read a recipe book', wrong: ['Read a street map', 'Read a bus timetable', 'Read a calendar'] },
  { emoji: '🗺️', ask: 'Where is Japan?', right: 'Look at a map or a globe', wrong: ['Look in a cookbook', 'Look at a clock', 'Ask a baker'] },
  { emoji: '🌦️', ask: 'Will it rain tomorrow?', right: 'Check the weather forecast', wrong: ['Look in a dictionary', 'Count your toys', 'Read a storybook'] },
  { emoji: '🦷', ask: 'How can I brush my teeth well?', right: 'Ask a dentist', wrong: ['Ask a pilot', 'Ask a bus driver', 'Ask a singer'] },
  { emoji: '🌋', ask: 'How does a volcano erupt?', right: 'Search a kids\' science website with an adult', wrong: ['Look in a shoe shop', 'Ask your pet', 'Look at a clock'] },
  { emoji: '🧑‍🌾', ask: 'How do farmers grow rice?', right: 'Ask a farmer', wrong: ['Ask a dentist', 'Ask a pilot', 'Ask a singer'] },
];

const where: Maker = rng => {
  const a = pick(rng, ASKS);
  const target = a.right;
  return { kind: 'where', topic: a.ask, emoji: a.emoji, prompt: 'Where could you find the answer to this question?', lines: [a.ask],
    options: shuffle(rng, [target, ...shuffle(rng, a.wrong).slice(0, 2)]), target,
    tip: 'Think about who or what knows about this. Which one could really answer it?',
    note: `"${target}" is a good place to find this answer. The others do not know about it.` };
};

// 2Rs.02: tell a trusted source from a doubtful one.
interface Subject { name: string; emoji: string; trusted: string[]; doubtful: string[] }
const SUBJECTS: Subject[] = [
  { name: 'planets', emoji: '🪐', trusted: ['A science book written by an expert', 'A museum website about space'], doubtful: ['A post from someone with no name', 'A friend who is just guessing', 'A joke video'] },
  { name: 'dinosaurs', emoji: '🦕', trusted: ['A book by a dinosaur scientist', 'A museum guide who studies fossils'], doubtful: ['A rumor from the playground', 'A cartoon made for fun', 'A post that only says "trust me"'] },
  { name: 'healthy food', emoji: '🥗', trusted: ['A doctor', 'A health book by a food expert'], doubtful: ['An advert for sweets', 'A stranger\'s online post', 'A friend who did not check'] },
  { name: 'weather', emoji: '🌦️', trusted: ['The official weather forecast', 'A weather scientist'], doubtful: ['A guess from a neighbour', 'A chain message with no name', 'A joke on a poster'] },
  { name: 'volcanoes', emoji: '🌋', trusted: ['A school science book', 'A volcano scientist'], doubtful: ['A scary story', 'A rumor with no author', 'A friend who has not checked'] },
  { name: 'recycling', emoji: '♻️', trusted: ['The town recycling office', 'A book by a teacher of nature'], doubtful: ['A post with no author', 'A friend who has not checked', 'A rumor on a chat'] },
  { name: 'oceans', emoji: '🌊', trusted: ['A sea scientist', 'An ocean book from the library'], doubtful: ['A made-up story', 'A video with no facts', 'A rumor from a stranger'] },
  { name: 'bees', emoji: '🐝', trusted: ['A beekeeper', 'A nature book by an expert'], doubtful: ['A rumor from a friend', 'A funny cartoon', 'A post with no name'] },
];

const trust: Maker = rng => {
  const s = pick(rng, SUBJECTS);
  const target = pick(rng, s.trusted);
  return { kind: 'trust', topic: s.name, emoji: s.emoji, prompt: `You want facts about ${s.name}. Which source can you trust most?`, lines: [],
    options: shuffle(rng, [target, ...shuffle(rng, s.doubtful).slice(0, 2)]), target,
    tip: 'A trusted source knows the subject and says who made it. Which one does that?',
    note: `"${target}" knows the subject well, so we can trust it. The others may be guesses or just for fun.` };
};

// 3Rs.01: collect facts from two sources. The fact in both is the safest one.
interface FactTopic { name: string; emoji: string; facts: string[] }
const FACTS: FactTopic[] = [
  { name: 'frogs', emoji: '🐸', facts: ['Frogs lay eggs in water.', 'Frogs eat insects.', 'Frogs can jump far.', 'Baby frogs are called tadpoles.'] },
  { name: 'bees', emoji: '🐝', facts: ['Bees make honey.', 'Bees have six legs.', 'Bees live in hives.', 'Bees visit flowers.'] },
  { name: 'the moon', emoji: '🌙', facts: ['The moon goes around the Earth.', 'The moon has craters.', 'The moon shines with light from the sun.', 'The moon changes shape in the sky.'] },
  { name: 'trees', emoji: '🌳', facts: ['Trees make oxygen.', 'Trees drink water with their roots.', 'Some trees lose their leaves.', 'Trees give homes to animals.'] },
  { name: 'rivers', emoji: '🏞️', facts: ['Rivers flow to the sea.', 'Rivers start in high places.', 'Fish live in rivers.', 'Rivers carry small stones.'] },
  { name: 'penguins', emoji: '🐧', facts: ['Penguins are birds.', 'Penguins swim very well.', 'Penguins cannot fly.', 'Penguins live in cold places.'] },
  { name: 'bread', emoji: '🍞', facts: ['Bread is baked in an oven.', 'Bread is made with flour.', 'Yeast makes bread rise.', 'Bread can be toasted.'] },
  { name: 'volcanoes', emoji: '🌋', facts: ['Volcanoes can erupt.', 'Lava is very hot.', 'Some volcanoes are under the sea.', 'Ash can rise into the sky.'] },
];

const twoSources: Maker = rng => {
  const t = pick(rng, FACTS);
  const [shared, a, b] = shuffle(rng, t.facts);
  const book = shuffle(rng, [shared, a]).join(' ');
  const site = shuffle(rng, [shared, b]).join(' ');
  return { kind: 'twoSources', topic: t.name, emoji: t.emoji, prompt: `Two sources tell us about ${t.name}. Which fact is in both?`, lines: [`📘 Book: ${book}`, `💻 Website: ${site}`],
    options: shuffle(rng, [shared, a, b]), target: shared,
    tip: 'Read both sources. Look for the fact you see twice.',
    note: `"${shared}" is in the book and on the website. When two sources agree, the fact is safer.` };
};

// 3Ev.01: judge which source gives better proof.
interface Claim { emoji: string; claim: string; strong: string; weak: string[] }
const CLAIMS: Claim[] = [
  { emoji: '🌳', claim: 'Our town has a new park.', strong: 'A photo of the park with the opening date', weak: ['A friend heard about it', 'Someone thinks it is true', 'A rumor on a chat'] },
  { emoji: '🧊', claim: 'Ice melts when it is warm.', strong: 'You watch ice melt in a warm room and write it down', weak: ['A guess', 'Someone says so with no reason', 'A feeling that it is true'] },
  { emoji: '🏫', claim: 'Our class has 24 children.', strong: 'Count the names on the class list', weak: ['It feels like about that many', 'Someone said it once', 'A guess from a friend'] },
  { emoji: '🐸', claim: 'The pond has frogs.', strong: 'Photos and notes from a visit to the pond', weak: ['A story with no author', 'A friend who has never been', 'A rumor from a neighbour'] },
  { emoji: '🌱', claim: 'Plants need light.', strong: 'A test: one plant in the light, one in the dark', weak: ['A feeling that it is true', 'A rumor', 'A joke from a friend'] },
  { emoji: '🌉', claim: 'This bridge is 100 years old.', strong: 'A town record with the building date', weak: ['Maybe, it looks old', 'A cousin said so once', 'A guess from a passer-by'] },
  { emoji: '🦇', claim: 'Bats are not birds.', strong: 'A science book by an expert', weak: ['A cartoon bat', 'A guess', 'A rumor at school'] },
  { emoji: '☔', claim: 'It rained yesterday.', strong: 'The weather record for that day', weak: ['I think so', 'My dog looked sad', 'Someone said maybe'] },
];

const proof: Maker = rng => {
  const c = pick(rng, CLAIMS);
  return { kind: 'proof', topic: c.claim, emoji: c.emoji, prompt: `Mia says: "${c.claim}" Which proof is best?`, lines: [],
    options: shuffle(rng, [c.strong, ...shuffle(rng, c.weak).slice(0, 2)]), target: c.strong,
    tip: 'Good proof can be seen, counted or checked. Which one can you check?',
    note: `"${c.strong}" is real proof you can check. The others are guesses or only what someone said.` };
};

const MAKERS: Record<Stage, Maker[]> = { 1: [where], 2: [trust], 3: [twoSources, proof] } as Record<Stage, Maker[]>;

function generateQuestions(stage: Stage, count: number, rng: Rng): SleuthQuestion[] {
  const seen: string[] = [];
  return Array.from({ length: count }, (_, i) => {
    const q = drawFresh(seen, () => pick(rng, MAKERS[stage])(rng), x => `${x.kind}|${x.topic}|${x.target}`);
    return { ...q, id: `ss${stage}-${i}` };
  });
}

/** Explore sets: their own lines, not the Challenge bank. `verdict` is what a tap says. */
export interface ExploreItem { text: string; verdict: string; good?: boolean }
export interface ExploreSet { title: string; intro: string; items: ExploreItem[] }

const book = (what: string) => `📚 Look in ${what}.`;
const ask = (who: string) => `🧑 Ask ${who}.`;
const OK = '✅ A trusted source. It knows the subject.';
const NO = '🤔 Be careful. It may be a guess or just for fun.';
const STRONG = '✅ Strong proof. We can check it.';
const WEAK = '🤔 Weak proof. It is only what someone said or guessed.';

export const EXPLORE: Record<Stage, ExploreSet> = {
  1: { title: '🔎 Where to look', intro: 'Tap each question. Where could you find the answer?', items: [
    { text: 'How do I fix my bike?', verdict: ask('a bike mechanic') }, { text: 'What is a kangaroo?', verdict: book('an animal book') },
    { text: 'How do you say "hello" in French?', verdict: ask('a French speaker or a teacher') }, { text: 'What does a tadpole turn into?', verdict: book('a book about frogs') },
    { text: 'Is my cough serious?', verdict: ask('a doctor or a grown-up') }, { text: 'Where is Brazil?', verdict: '🗺️ Look at a map or a globe.' },
  ] },
  2: { title: '🕵️ Can we trust it?', intro: 'Tap each source. Is it trusted, or should we be careful?', items: [
    { text: 'A children\'s encyclopedia', verdict: OK, good: true }, { text: 'Something a stranger shouted', verdict: NO, good: false },
    { text: 'A zookeeper talking about animals', verdict: OK, good: true }, { text: 'An advert that wants you to buy', verdict: NO, good: false },
    { text: 'A teacher\'s lesson', verdict: OK, good: true }, { text: 'A story someone made up for fun', verdict: NO, good: false },
  ] },
  3: { title: '🔬 Good proof', intro: 'Tap each one. Is it strong proof, or weak proof? Facts seen in two sources are safer too.', items: [
    { text: 'Two books say the same fact', verdict: STRONG, good: true }, { text: '"Everyone knows it"', verdict: WEAK, good: false },
    { text: 'A scientist\'s measurement', verdict: STRONG, good: true }, { text: '"I saw it in a dream"', verdict: WEAK, good: false },
    { text: 'A dated photo of the event', verdict: STRONG, good: true }, { text: 'Only one friend said so', verdict: WEAK, good: false },
  ] },
};

export const sourceSleuthPack: ContentPack<SleuthQuestion, string | null> & { explore: typeof EXPLORE } = {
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
