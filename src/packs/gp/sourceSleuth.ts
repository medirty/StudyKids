import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, shuffle } from '../../core/rng';

export type SleuthKind = 'where' | 'trust' | 'twoSources' | 'proof';
export interface SortCard { id: string; label: string }
export interface SortBin { id: string; label: string; emoji: string }
/**
 * Grade 1 sorts four questions into two bins, grade 2 ticks the two trusted sources among four,
 * grade 3 picks one card (a fact seen in two sources, or the best proof; `lines` are shown above the cards).
 */
type SleuthBase = Question & { topic: string; emoji: string; tip: string; note: string };
export type SleuthQuestion = SleuthBase & (
  | { kind: 'where'; items: SortCard[]; bins: SortBin[]; correct: Record<string, string> }
  | { kind: 'trust'; options: string[]; targets: string[] }
  | { kind: 'twoSources' | 'proof'; lines: string[]; options: string[]; target: string }
);
/** Sort answer: card id to bin id. Tick answer: the chosen sources. Card answer: the chosen text. */
export type SleuthAnswer = Record<string, string> | string[] | string | null;

type Made = SleuthQuestion extends infer U ? (U extends unknown ? Omit<U, 'id'> : never) : never;
type Maker = (rng: Rng) => Made;

// 1Rs.02: sort questions by where the answer is found.
const LOOK = [
  'How tall is a giraffe?', 'How do you spell "rabbit"?', 'Where is Japan?', 'When does the next bus come?',
  'What does "enormous" mean?', 'How many days are in March?', 'Will it rain tomorrow?', 'How do you bake a cake?',
];
const ASK = [
  'My throat is sore. What can help?', 'How can I brush my teeth well?', 'How do farmers grow rice?', 'My bike is broken. Who can mend it?',
  'My tooth hurts. What should I do?', 'How do I get better at swimming?', 'My puppy is sick. Who can check it?', 'Who can teach me to play the guitar?',
];

const where: Maker = rng => {
  const look = shuffle(rng, LOOK).slice(0, 2);
  const ask = shuffle(rng, ASK).slice(0, 2);
  const order = shuffle(rng, [...look.map(x => [x, 'look'] as const), ...ask.map(x => [x, 'ask'] as const)]);
  return { kind: 'where', topic: 'where to look', emoji: '🔎', prompt: 'Drag each question to the best place to find its answer.',
    items: order.map(([label], i) => ({ id: `c${i}`, label })),
    bins: [{ id: 'look', label: 'Look it up', emoji: '📚' }, { id: 'ask', label: 'Ask someone', emoji: '🧑' }],
    correct: Object.fromEntries(order.map(([, bin], i) => [`c${i}`, bin])),
    tip: 'Some answers are in a book, a map or a timetable. Some are best from a person who knows.',
    note: `"${look[0]}" and "${look[1]}" can be looked up. "${ask[0]}" and "${ask[1]}" are best asked to a person who knows.` };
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
  { name: 'spiders', emoji: '🕷️', trusted: ['A scientist who studies spiders', 'A nature museum website'], doubtful: ['A scary story', 'A friend who is just guessing', 'A post with no name'] },
  { name: 'teeth', emoji: '🦷', trusted: ['A dentist', 'A health book by a tooth expert'], doubtful: ['An advert for candy', 'A rumor from the playground', 'A joke video'] },
  { name: 'farming', emoji: '🚜', trusted: ['A farmer who grows crops', 'A farming book from the library'], doubtful: ['A cartoon made for fun', 'A post that only says "trust me"', 'A friend who did not check'] },
  { name: 'road safety', emoji: '🚦', trusted: ['A police officer', 'The town road safety website'], doubtful: ['A guess from a friend', 'A chain message with no name', 'A funny video'] },
  { name: 'animals at the zoo', emoji: '🦒', trusted: ['A zoo keeper', 'A sign made by the zoo experts'], doubtful: ['A made-up story', 'A rumor from a stranger', 'A friend who has not checked'] },
  { name: 'space rockets', emoji: '🚀', trusted: ['A space scientist', 'A science centre website'], doubtful: ['A comic book', 'A post with no author', 'A guess from a neighbour'] },
  { name: 'plants', emoji: '🌱', trusted: ['A gardener who grows plants', 'A plant book by an expert'], doubtful: ['A rumor at school', 'A joke on a poster', 'A stranger\'s online post'] },
  { name: 'first aid', emoji: '🩹', trusted: ['A nurse', 'A first aid book by a doctor'], doubtful: ['A friend who is just guessing', 'A video with no facts', 'A post with no name'] }
];

const trust: Maker = rng => {
  const s = pick(rng, SUBJECTS);
  const targets = shuffle(rng, s.trusted).slice(0, 2);
  return { kind: 'trust', topic: s.name, emoji: s.emoji, prompt: `You want facts about ${s.name}. Tap the 2 sources you can trust.`,
    options: shuffle(rng, [...targets, ...shuffle(rng, s.doubtful).slice(0, 2)]), targets,
    tip: 'A trusted source knows the subject and says who made it. Which ones do that?',
    note: `"${targets[0]}" and "${targets[1]}" know the subject well, so we can trust them. The others may be guesses or just for fun.` };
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
const keyOf = (x: Made) => `${x.kind}|${x.topic}|${x.kind === 'where' ? x.items.map(i => i.label).sort().join('|') : x.kind === 'trust' ? [...x.targets].sort().join('|') : x.target}`;

function generateQuestions(stage: Stage, count: number, rng: Rng): SleuthQuestion[] {
  const seen: string[] = [];
  return Array.from({ length: count }, (_, i) => {
    const q = drawFresh(seen, () => pick(rng, MAKERS[stage])(rng), keyOf);
    return { ...q, id: `ss${stage}-${i}` } as SleuthQuestion;
  });
}

/** Explore: each grade plays differently and uses its own lines, not the Challenge bank. */
export interface Helper { label: string; good: boolean; verdict: string }
export interface Explore1 { title: string; intro: string; rounds: { ask: string; emoji: string; helpers: Helper[] }[] }
export interface Explore2 { title: string; intro: string; clues: string[]; sources: { text: string; clues: boolean[] }[] }
export interface Explore3 { title: string; intro: string; book: string[]; site: string[] }
export interface ExploreAll { 1: Explore1; 2: Explore2; 3: Explore3 }

const GOOD = (what: string) => `✅ Yes! ${what}`;
const NOPE = (why: string) => `🤔 Hmm, ${why} Try another.`;

export const EXPLORE: ExploreAll = {
  1: { title: '🧭 Pick a helper', intro: 'Read the question. Tap a helper. Who can really answer it?', rounds: [
    { ask: 'How do I say "thank you" in Spanish?', emoji: '🗣️', helpers: [
      { label: '🧑 A Spanish speaker', good: true, verdict: GOOD('A person who speaks Spanish knows.') },
      { label: '🍳 A cookbook', good: false, verdict: NOPE('a cookbook is about food.') },
      { label: '🕰️ A clock', good: false, verdict: NOPE('a clock only tells the time.') }] },
    { ask: 'What does a koala eat?', emoji: '🐨', helpers: [
      { label: '📗 An animal book', good: true, verdict: GOOD('An animal book tells us about koalas.') },
      { label: '🚲 A bike shop', good: false, verdict: NOPE('a bike shop sells bikes.') },
      { label: '🎵 A music teacher', good: false, verdict: NOPE('a music teacher knows about songs.') }] },
    { ask: 'I fell and my arm hurts. Who can help?', emoji: '🤕', helpers: [
      { label: '🩺 A doctor', good: true, verdict: GOOD('A doctor knows how to help hurt arms.') },
      { label: '🧁 A baker', good: false, verdict: NOPE('a baker makes bread and cakes.') },
      { label: '⚽ A football coach', good: false, verdict: NOPE('a coach teaches sport, not medicine.') }] },
  ] },
  2: { title: '🕵️ Trust check', intro: 'Tap the clues on each source. Three ticks mean we can trust it.', clues: ['Knows the subject?', 'Says who made it?', 'Facts checked?'], sources: [
    { text: '📚 A children\'s encyclopedia', clues: [true, true, true] },
    { text: '💬 A message sent to everyone, no author', clues: [false, false, false] },
    { text: '🏛️ A museum website', clues: [true, true, true] },
    { text: '🎭 A funny cartoon', clues: [false, true, false] },
  ] },
  3: { title: '🔗 Same fact?', intro: 'Tap a fact in the book, then a fact on the website. Find the facts that match.',
    book: ['Whales are mammals.', 'Whales breathe air.', 'Whales sing to each other.'],
    site: ['Whales sing to each other.', 'Whales can be very big.', 'Whales are mammals.'] },
};

export const sourceSleuthPack: ContentPack<SleuthQuestion, SleuthAnswer> & { explore: typeof EXPLORE } = {
  generateQuestions,
  explore: EXPLORE,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Finish your answer first!' };
    if (q.kind === 'where') {
      const placed = typeof answer === 'object' && !Array.isArray(answer) ? answer : {};
      return q.items.every(i => placed[i.id] === q.correct[i.id]) ? { correct: true } : { correct: false, hint: q.tip };
    }
    if (q.kind === 'trust') {
      const picked = Array.isArray(answer) ? answer : [];
      return picked.length === q.targets.length && q.targets.every(t => picked.includes(t)) ? { correct: true } : { correct: false, hint: q.tip };
    }
    return answer === q.target ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    return { why: answer === null ? 'No answer was given yet.' : 'Here is how it works.', how: q.note };
  },
};
