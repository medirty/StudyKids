import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, shuffle } from '../../core/rng';

export type MoodKind = 'feel' | 'subject' | 'plan' | 'ways' | 'combine' | 'improve';
export interface Bin { id: string; label: string; emoji: string }
export interface Card { id: string; emoji: string; bin: string }

/**
 * Grade 1 sorts colours into feelings and things into pictures (feel, subject).
 * Grade 2 orders a plan and picks new ways to try one idea (plan, ways).
 * Grade 3 ticks two ideas to combine, or two changes that improve a sketch (combine, improve).
 */
type Base = Question & { topic: string; emoji: string; tip: string; note: string };
/** One branch per kind, so TypeScript can tell them apart. */
type Of<K extends MoodKind, F> = K extends unknown ? Base & { kind: K } & F : never;
export type MoodBoardQuestion =
  | Of<'feel' | 'subject', { bins: Bin[]; cards: Card[] }>
  | Of<'plan' | 'ways', { tiles: string[]; order: string[] }>
  | Of<'combine' | 'improve', { options: string[]; right: string[] }>;
/** Sort: card id to bin id. Tiles and ticks: the chosen texts. */
export type MoodBoardAnswer = Record<string, string> | string[] | null;

type Made = MoodBoardQuestion extends infer U ? (U extends unknown ? Omit<U, 'id'> : never) : never;

// ---------- grade 1 ----------
const FEELINGS: (Bin & { things: string[] })[] = [
  { id: 'happy', label: 'Happy', emoji: '😄', things: ['🔴', '🟠', '🟡'] },
  { id: 'calm', label: 'Calm', emoji: '😌', things: ['🔵', '🟢', '🟣'] },
];
const SUBJECTS: (Bin & { things: string[] })[] = [
  { id: 'sea', label: 'Sea', emoji: '🌊', things: ['🐠', '🐚', '🐙', '⛵'] },
  { id: 'farm', label: 'Farm', emoji: '🏡', things: ['🐄', '🐔', '🚜', '🌽'] },
  { id: 'space', label: 'Space', emoji: '🌌', things: ['🚀', '🪐', '👩‍🚀', '🛰️'] },
  { id: 'forest', label: 'Forest', emoji: '🌳', things: ['🍄', '🦉', '🦌', '🐿️'] },
];

function sortInto(rng: Rng, kind: 'feel' | 'subject'): Made {
  const groups = kind === 'feel' ? FEELINGS : shuffle(rng, SUBJECTS).slice(0, 2);
  const mixed = shuffle(rng, groups.flatMap(g => shuffle(rng, g.things).slice(0, 2).map(emoji => ({ emoji, bin: g.id }))));
  return {
    kind, topic: mixed.map(c => c.emoji).sort().join(''), emoji: kind === 'feel' ? '🎨' : '🖼️',
    prompt: kind === 'feel' ? 'Which feeling does each colour show?' : 'Put each thing in its picture.',
    bins: groups.map(({ id, label, emoji }) => ({ id, label, emoji })),
    cards: mixed.map((c, i) => ({ id: `c${i + 1}`, ...c })),
    tip: kind === 'feel' ? 'Think of the warm sun and the cool water.' : 'Where would you see it?',
    note: kind === 'feel'
      ? 'Red, orange and yellow feel happy. Blue, green and purple feel calm.'
      : groups.map(g => `${g.label}: ${mixed.filter(c => c.bin === g.id).map(c => c.emoji).join(' ')}.`).join(' '),
  };
}

// ---------- grade 2 ----------
const IDEAS = [
  { emoji: '🐱', name: 'cat' }, { emoji: '🏠', name: 'house' }, { emoji: '🌳', name: 'tree' },
  { emoji: '🚗', name: 'car' }, { emoji: '🦋', name: 'butterfly' }, { emoji: '🍎', name: 'apple' },
];
const STEPS = ['💭 Idea', '✏️ Sketch', '🖌️ Colour', '🖼️ Show'];
const WAYS = ['paint', 'clay', 'torn paper', 'printing', 'chalk'];

function planSteps(rng: Rng): Made {
  const idea = pick(rng, IDEAS);
  let tiles = shuffle(rng, STEPS);
  if (tiles.join() === STEPS.join()) tiles = [...tiles].reverse();
  return { kind: 'plan', topic: idea.name, emoji: idea.emoji, prompt: `Plan your ${idea.name} picture. Put the steps in order.`,
    order: [...STEPS], tiles,
    tip: 'What do you need before you can draw?',
    note: 'First think of an idea, then sketch it, then add colour, then show it.' };
}

function newWays(rng: Rng): Made {
  const [idea, other] = shuffle(rng, IDEAS);
  const ways = shuffle(rng, WAYS);
  const order = ways.slice(0, 3).map(w => `${idea.emoji} ${w}`);
  return { kind: 'ways', topic: idea.name, emoji: idea.emoji, prompt: `Your idea is a ${idea.name}. Pick 3 ways to try the same idea.`,
    order, tiles: shuffle(rng, [...order, `${other.emoji} ${ways[3]}`]),
    tip: 'Keep the same idea. Change only how you make it.',
    note: `The idea stays a ${idea.name}. The way you make it changes: ${ways.slice(0, 3).join(', ')}.` };
}

// ---------- grade 3 ----------
const BRIEFS = [
  { topic: 'floathome', brief: 'a home that can float on water', right: ['🏠 House', '⛵ Boat'], other: ['🎩 Hat', '🌵 Cactus'] },
  { topic: 'lightcap', brief: 'something to wear that lights your way', right: ['🧢 Cap', '🔦 Torch'], other: ['🥁 Drum', '🍎 Apple'] },
  { topic: 'rollseat', brief: 'a seat that can roll along', right: ['🪑 Chair', '🛞 Wheels'], other: ['🍃 Leaf', '🔔 Bell'] },
  { topic: 'rainbag', brief: 'a bag that keeps the rain off you', right: ['🎒 Bag', '☂️ Umbrella'], other: ['🥄 Spoon', '⚽ Ball'] },
  { topic: 'flybed', brief: 'a bed that can float up in the sky', right: ['🛏️ Bed', '🎈 Balloon'], other: ['🧱 Brick', '🧦 Sock'] },
];
const SKETCHES = [
  { topic: 'cat', emoji: '🐱', goal: 'The cat must be easy to see.', right: ['Make the cat bigger', 'Put a dark cat on light paper'], other: ['Make the cat tiny', 'Hide it behind a tree'] },
  { topic: 'night', emoji: '🌃', goal: 'The picture must look like night.', right: ['Colour the sky dark blue', 'Add a moon and stars'], other: ['Add a bright sun', 'Colour the sky yellow'] },
  { topic: 'rocket', emoji: '🚀', goal: 'The rocket must look fast.', right: ['Add long flames', 'Draw speed lines behind it'], other: ['Park it on the ground', 'Give it a sleepy face'] },
  { topic: 'garden', emoji: '🌷', goal: 'The garden must look full of life.', right: ['Add more flowers', 'Draw bees and butterflies'], other: ['Rub out the plants', 'Colour it all grey'] },
  { topic: 'storm', emoji: '🌊', goal: 'The sea must look stormy.', right: ['Draw big waves', 'Add dark clouds'], other: ['Make the water flat', 'Add a smiling sun'] },
];

function combineIdeas(rng: Rng): Made {
  const b = pick(rng, BRIEFS);
  return { kind: 'combine', topic: b.topic, emoji: '💡', prompt: `Design ${b.brief}. Tap the 2 ideas to put together.`,
    options: shuffle(rng, [...b.right, ...b.other]), right: b.right,
    tip: 'Read the design again. Which idea does each part of it need?',
    note: `${b.right.join(' + ')} makes ${b.brief}.` };
}

function improveSketch(rng: Rng): Made {
  const s = pick(rng, SKETCHES);
  return { kind: 'improve', topic: s.topic, emoji: s.emoji, prompt: `Look at your sketch. ${s.goal} Tap 2 changes that help.`,
    options: shuffle(rng, [...s.right, ...s.other]), right: s.right,
    tip: 'Read the goal again. Does this change help it?',
    note: `${s.right.join(' and ')}. Both help the goal.` };
}

const MAKERS: Partial<Record<Stage, ((rng: Rng) => Made)[]>> = {
  1: [rng => sortInto(rng, 'feel'), rng => sortInto(rng, 'subject')],
  2: [planSteps, newWays],
  3: [combineIdeas, improveSketch],
};

const keyOf = (x: Made) => `${x.kind}|${x.topic}`;

function generateQuestions(stage: Stage, count: number, rng: Rng): MoodBoardQuestion[] {
  const makers = MAKERS[stage];
  if (!makers) return [];
  const seen: string[] = [];
  return Array.from({ length: count }, (_, i) => {
    const q = drawFresh(seen, () => pick(rng, makers)(rng), keyOf);
    return { ...q, id: `mb${stage}-${i}` } as MoodBoardQuestion;
  });
}

// ---------- Explore (own examples) ----------
export interface Explore1 {
  intro: string; first: string; pour: string; done: string;
  subjects: { id: string; name: string }[];
  feelings: { id: string; pot: string; fact: string }[];
}
export interface Explore2 {
  intro: string; notYet: string; steps: { name: string; fact: string }[]; done: string;
  waysIntro: string; ways: { name: string; fact: string }[]; waysDone: string;
}
export interface Explore3 {
  intro: string; first: string; other: string; better: string; compare: string; animals: string[]; machines: string[];
  fixes: { name: string; fact: string }[]; done: string;
}
export interface ExploreAll { 1: Explore1; 2: Explore2; 3: Explore3 }
export const EXPLORE: ExploreAll = {
  1: {
    intro: 'Pick a picture. Then pour in a feeling.', first: 'Pick a picture first.', pour: 'Now pick a paint pot.', done: 'You chose subjects and feelings!',
    subjects: [{ id: 'sea', name: 'Sea' }, { id: 'farm', name: 'Farm' }, { id: 'space', name: 'Space' }, { id: 'forest', name: 'Forest' }],
    feelings: [
      { id: 'happy', pot: 'Happy paint', fact: 'Red, orange and yellow feel happy.' },
      { id: 'calm', pot: 'Calm paint', fact: 'Blue, green and purple feel calm.' },
    ],
  },
  2: {
    intro: 'Plan a fish picture. What do you do first?', notYet: 'Not yet. What comes before that?',
    steps: [
      { name: 'Idea', fact: 'First, think: I will make a fish.' },
      { name: 'Sketch', fact: 'Next, draw a quick sketch.' },
      { name: 'Colour', fact: 'Then add colour.' },
      { name: 'Show', fact: 'Show it to someone.' },
    ],
    done: 'Your plan is done!',
    waysIntro: 'Tap a picture below to make the fish again.',
    ways: [
      { name: 'clay', fact: 'Same idea, new way: a clay fish.' },
      { name: 'torn paper', fact: 'Same idea, new way: a torn paper fish.' },
      { name: 'printing', fact: 'Same idea, new way: a printing fish.' },
    ],
    waysDone: 'One idea, many ways!',
  },
  3: {
    intro: 'Mix an animal and a machine.', first: 'Mix an animal and a machine first.', other: 'Now pick the other part.',
    better: 'Now make it better.', compare: 'Tap again to compare.',
    animals: ['Turtle', 'Elephant', 'Bee'], machines: ['Bus', 'Shower', 'Helicopter'],
    fixes: [
      { name: 'Bigger', fact: 'Bigger: the design is easy to see.' },
      { name: 'Colour', fact: 'Colour: the parts stand out.' },
      { name: 'Background', fact: 'Background: we see where it is.' },
    ],
    done: 'Your sketch got better!',
  },
};

const sameList = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);
const sameSet = (a: string[], b: string[]) => sameList([...a].sort(), [...b].sort());

export const moodBoardPack: ContentPack<MoodBoardQuestion, MoodBoardAnswer> & { explore: typeof EXPLORE } = {
  generateQuestions,
  explore: EXPLORE,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Try it first!' };
    const correct = q.kind === 'feel' || q.kind === 'subject'
      ? !Array.isArray(answer) && q.cards.every(c => answer[c.id] === c.bin)
      : Array.isArray(answer) && (q.kind === 'plan' ? sameList(answer, q.order) : sameSet(answer, q.kind === 'ways' ? q.order : q.right));
    return correct ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    return { why: answer === null ? 'No answer was given yet.' : 'Here is how it works.', how: q.note };
  },
};
