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

/** Explore: play with no right or wrong, told with pictures. `long` is the spoken line. */
export interface Line { short: string; long: string }
export interface Explore1 {
  intro: Line; done: Line; open: string; book: string;
  pages: { id: string; short: string; long: string }[];
  people: { id: string; name: string; long: string }[];
}
export interface Explore2 {
  intro: Line; done: Line; message: string; nobody: string; author: string;
  clues: { id: string; name: string; off: string; on: string }[];
}
export interface Explore3 {
  sources: { tab: string; intro: Line; done: Line; apart: Line; book: string; site: string; slide: string };
  proof: {
    tab: string; intro: Line; done: Line; board: string; water: string; dry: string; next: string; nextName: string;
    day: string; passed: string; grown: string; friend: string; friendName: string; says: string[]; friendSays: string;
  };
}
export interface ExploreAll { 1: Explore1; 2: Explore2; 3: Explore3 }

export const EXPLORE: ExploreAll = {
  1: {
    intro: { short: 'Where is the answer?', long: 'Open the book to look things up. Or tap a person to ask.' },
    done: { short: 'Two ways!', long: 'Look it up in a book, or ask a person who knows.' },
    open: 'Open the book', book: 'book',
    pages: [
      { id: 'volcano', short: 'From a book: volcano', long: 'A book can show inside a volcano. People wrote it down, so we can look it up.' },
      { id: 'rainbow', short: 'From a book: rainbow', long: 'A book can tell the colours of a rainbow. People wrote it down, so we can look it up.' },
      { id: 'planets', short: 'From a book: planets', long: 'A book can show far away planets. People wrote it down, so we can look it up.' },
    ],
    people: [
      { id: 'doctor', name: 'doctor', long: 'A doctor listens to your heart. A doctor knows because it is their job.' },
      { id: 'baker', name: 'baker', long: 'A baker shows how bread rises. A baker knows by doing it every day.' },
      { id: 'gardener', name: 'gardener', long: 'A gardener helps a plant grow. A gardener knows because they care for plants.' },
    ],
  },
  2: {
    intro: { short: 'Fix the message.', long: 'This message looks funny. Switch the three clues on, and watch it change.' },
    done: { short: 'Now we trust it!', long: 'It knows, it was checked, and it has a name. Then we can trust it.' },
    message: 'A message about elephants', nobody: 'who?', author: 'Dr Kim',
    clues: [
      { id: 'knows', name: 'knows it', off: 'The writer is just guessing. Elephants with wings!', on: 'The writer knows elephants. No more wings.' },
      { id: 'checked', name: 'checked', off: 'Nobody checked, so the parts are mixed up.', on: 'Someone checked it. Now it fits together.' },
      { id: 'named', name: 'has a name', off: 'No name. We cannot ask who said it.', on: 'Dr Kim made it. We know who to ask.' },
    ],
  },
  3: {
    sources: {
      tab: 'Two sources',
      intro: { short: 'Slide them together.', long: 'A book and a website tell about penguins. Drag the website onto the book. What do both say?' },
      done: { short: 'Both say it!', long: 'The book and the website both say penguins swim, and keep eggs warm. Seen twice is safer.' },
      apart: { short: 'Two sources', long: 'Each one says different things. Put them together to compare.' },
      book: 'Book', site: 'Website', slide: 'Slide the website onto the book',
    },
    proof: {
      tab: 'Proof',
      intro: { short: 'Which can you check?', long: 'One pot gets water. Tap the can to pass a day. Then ask your friend about it.' },
      done: { short: 'Photos are proof!', long: 'We can look at the photos again. What people say can change. Proof you can check is better.' },
      board: 'Photo board', water: 'water', dry: 'no water', next: 'next day', nextName: 'Water the plant for one day',
      day: 'day', passed: 'One day passes. A photo goes on the board.', grown: 'Five days. Look at all the photos. You can see it grew.',
      friend: 'friend', friendName: 'Ask a friend', says: ['I think it is very tall!', 'No, it was tiny. I think.', 'Maybe it was purple?'], friendSays: 'My friend says...',
    },
  },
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
