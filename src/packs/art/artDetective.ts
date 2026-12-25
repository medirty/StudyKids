import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, shuffle } from '../../core/rng';

export type ArtKind = 'like' | 'why' | 'around' | 'name' | 'change' | 'form' | 'compare' | 'kind' | 'time' | 'story';
export interface Bin { id: string; label: string; emoji: string }
export interface Card { id: string; text: string; bin: string }
/** A thing inside a picture. draw is a shape or line name, or emoji. */
export interface Spot { id: string; name: string; draw: string; colour?: string }

/**
 * Grade 1 ticks two emoji cards (like, why, around).
 * Grade 2 taps one thing inside a picture (name, change, form).
 * Grade 3 sorts cards into two boxes (compare, kind, time, story).
 */
type Base = Question & { kind: ArtKind; topic: string; art: string; tip: string; note: string };
export type ArtQuestion = Base & (
  | { kind: 'like' | 'why' | 'around'; options: string[]; right: string[] }
  | { kind: 'name' | 'change' | 'form'; spots: Spot[]; target: string }
  | { kind: 'compare' | 'kind' | 'time' | 'story'; bins: Bin[]; cards: Card[] }
);
/** Ticks: the chosen texts. Tap: spot id. Sort: card id to bin id. */
export type ArtAnswer = string[] | string | Record<string, string> | null;

type Made = ArtQuestion extends infer U ? (U extends unknown ? Omit<U, 'id'> : never) : never;

// ---------- grade 1 ----------
const PICTURES = [
  { topic: 'beach', things: ['☀️ Sun', '⛵ Boat', '🦀 Crab'], not: ['🚜 Tractor', '⛄ Snowman', '🦉 Owl'] },
  { topic: 'garden', things: ['🌷 Flower', '🦋 Butterfly', '🐌 Snail'], not: ['🚀 Rocket', '🐙 Octopus', '🚗 Car'] },
  { topic: 'night', things: ['🌙 Moon', '⭐ Star', '🦉 Owl'], not: ['🌽 Corn', '🐠 Fish', '🎈 Balloon'] },
  { topic: 'farm', things: ['🐄 Cow', '🚜 Tractor', '🐔 Hen'], not: ['🐳 Whale', '🪐 Planet', '⛄ Snowman'] },
  { topic: 'town', things: ['🏠 House', '🚌 Bus', '🌳 Tree'], not: ['🐚 Shell', '🚀 Rocket', '🐧 Penguin'] },
];
const REASONS = ['🎁 A gift', '📖 A story', '🏠 Decorate', '😊 A feeling', '📸 To remember'];
const NOT_REASONS = ['😴 To sleep', '🤧 To sneeze', '🗑️ To make rubbish', '🥶 To get cold'];
const MADE = ['🖼️ Painting', '🗿 Statue', '🎭 Mask', '🧶 Weaving', '🏺 Painted pot'];
const NOT_MADE = ['☁️ Cloud', '🪨 Rock', '💧 Puddle', '🍂 Dry leaf', '🍌 Banana'];

function ticks(rng: Rng, kind: 'like' | 'why' | 'around'): Made {
  if (kind === 'like') {
    const p = pick(rng, PICTURES);
    const mine = rng() < 0.5;
    const right = shuffle(rng, p.things).slice(0, 2);
    return {
      kind, topic: p.topic, art: shuffle(rng, p.things).map(t => t.split(' ')[0]).join(' '),
      prompt: mine ? 'This is your picture. Tick 2 things you can like in it.' : 'An artist made this. Tick 2 things you can like in it.',
      options: shuffle(rng, [...right, ...shuffle(rng, p.not).slice(0, 2)]), right,
      tip: 'Look at the picture. What can you point to?',
      note: `${right.join(' and ')} are in the picture. You can say: I like them!`,
    };
  }
  const [good, bad] = kind === 'why' ? [REASONS, NOT_REASONS] : [MADE, NOT_MADE];
  const right = shuffle(rng, good).slice(0, 2);
  return {
    kind, topic: [...right].sort().join(), art: kind === 'why' ? '🧑‍🎨' : '🔍',
    prompt: kind === 'why' ? 'Why do people make art? Tick 2.' : 'Which are art made by a person? Tick 2.',
    options: shuffle(rng, [...right, ...shuffle(rng, bad).slice(0, 2)]), right,
    tip: kind === 'why' ? 'What can art do for people?' : 'Which ones did someone make with their hands?',
    note: kind === 'why' ? `People make art for ${right.join(' and ')}.` : `A person made these as art: ${right.join(' and ')}.`,
  };
}

// ---------- grade 2 ----------
const COLOURS = ['red', 'blue', 'yellow', 'green'];
const SHAPES = ['circle', 'square', 'triangle'];
const LINES = ['straight line', 'wavy line', 'zigzag line'];
const spots = (rng: Rng, list: Omit<Spot, 'id'>[]): Spot[] => shuffle(rng, list).map((s, i) => ({ id: `s${i + 1}`, ...s }));

function nameSpot(rng: Rng): Made {
  const colours = shuffle(rng, COLOURS);
  const draws = [...shuffle(rng, SHAPES).slice(0, 2), ...shuffle(rng, LINES).slice(0, 2)];
  const list = spots(rng, draws.map((draw, i) => ({ draw, colour: colours[i], name: `${colours[i]} ${draw}` })));
  const t = pick(rng, list);
  return {
    kind: 'name', topic: t.name, art: '', prompt: `Look at the artwork. Tap the ${t.name}.`, spots: list, target: t.id,
    tip: 'Find the colour first. Then check the shape or line.', note: `This is the ${t.name}.`,
  };
}

const SCENES = [
  { topic: 'nightsky', feel: 'a night picture', fits: ['🌙', '⭐', '🦉'], odd: { draw: '☀️', name: 'bright sun' } },
  { topic: 'undersea', feel: 'an under the sea picture', fits: ['🐠', '🐙', '🐚'], odd: { draw: '🌵', name: 'cactus' } },
  { topic: 'snowday', feel: 'a snowy day picture', fits: ['⛄', '❄️', '🧤'], odd: { draw: '🏖️', name: 'beach umbrella' } },
  { topic: 'jungle', feel: 'a jungle picture', fits: ['🐒', '🌴', '🦜'], odd: { draw: '🐧', name: 'penguin' } },
  { topic: 'space', feel: 'a space picture', fits: ['🚀', '🪐', '🛰️'], odd: { draw: '🚜', name: 'tractor' } },
];

function changeSpot(rng: Rng): Made {
  const s = pick(rng, SCENES);
  const list = spots(rng, [...s.fits, s.odd.draw].map(draw => ({ draw, name: draw })));
  return {
    kind: 'change', topic: s.topic, art: '', prompt: `This is ${s.feel}. Tap the one thing you would change.`,
    spots: list, target: list.find(x => x.draw === s.odd.draw)!.id,
    tip: 'Which thing does not fit this picture?', note: `The ${s.odd.name} does not fit ${s.feel}. I would change it.`,
  };
}

const FORMS = [
  { draw: '🖼️', name: 'painting', clue: 'made with a brush and paint' },
  { draw: '🗿', name: 'sculpture', clue: 'you can walk all around' },
  { draw: '🐾🐾🐾', name: 'print', clue: 'stamped again and again' },
  { draw: '✏️', name: 'drawing', clue: 'made with a pencil' },
];

function formSpot(rng: Rng): Made {
  const list = spots(rng, FORMS.map(({ draw, name }) => ({ draw, name })));
  const f = pick(rng, FORMS);
  return {
    kind: 'form', topic: f.name, art: '', prompt: `In the gallery, tap the art ${f.clue}.`,
    spots: list, target: list.find(x => x.name === f.name)!.id,
    tip: 'Think how each one was made.', note: `A ${f.name} is art ${f.clue}.`,
  };
}

// ---------- grade 3 ----------
type Sort = { topic: string; art: string; prompt: string; bins: [Bin, Bin]; groups: [string[], string[]]; tip: string; note: string };
const bin = (id: string, emoji: string, label: string): Bin => ({ id, emoji, label });

const COMPARE = [
  { topic: 'sea-fire', art: '1️⃣ 🌊🐟🐚   2️⃣ 🔥🌋💥', one: ['cool colours', 'soft wavy lines'], two: ['warm colours', 'sharp zigzags'] },
  { topic: 'snow-desert', art: '1️⃣ ❄️⛄🌨️   2️⃣ 🌵🐪☀️', one: ['mostly white', 'a cold place'], two: ['mostly sandy', 'a hot place'] },
  { topic: 'city-forest', art: '1️⃣ 🏢🚗🚦   2️⃣ 🌳🦌🍄', one: ['straight edges', 'a busy street'], two: ['leafy shapes', 'a quiet wood'] },
  { topic: 'day-night', art: '1️⃣ ☀️🌻🐝   2️⃣ 🌙⭐🦇', one: ['bright light', 'daytime'], two: ['dark background', 'night time'] },
];
const COMMENTS = {
  kind: ['I like your bright sky. Maybe add a bird.', 'Your lines look fast! Could you colour them?', 'The big tree is great. Try adding roots.', 'I see a happy cat. A dark outline may help.', 'Nice pattern! You could repeat it once more.'],
  not: ['It is bad.', 'Mine is much better.', 'I do not care.', 'That is silly.', 'Do it all again.'],
};
const TIMES = {
  old: ['Hand prints on a cave wall', 'Animals scratched into rock', 'A portrait painted by candle light', 'A statue of a king with a horse cart'],
  now: ['A drawing made on a tablet', 'A collage of phone photos', 'Art made with electric lights', 'A mural of a rocket launch'],
};
const STORIES = [
  { topic: 'rainwalk', art: '🧒🐕🌧️☂️', who: ['A child and a dog', 'On a path outside'], what: ['Rain starts to fall', 'They open an umbrella'] },
  { topic: 'picnic', art: '👨‍👩‍👧🧺🐜', who: ['A family', 'In a grassy park'], what: ['Ants march to the food', 'Someone opens the basket'] },
  { topic: 'kite', art: '👧🪁🌳', who: ['A girl', 'Next to a tall tree'], what: ['The kite gets stuck', 'She pulls the string'] },
  { topic: 'harbour', art: '🧓⛵🌅', who: ['An old sailor', 'At the harbour'], what: ['The boat sails away', 'The sun goes down'] },
];

function sortArt(rng: Rng, kind: 'compare' | 'kind' | 'time' | 'story'): Made {
  let s: Sort;
  if (kind === 'compare') {
    const c = pick(rng, COMPARE);
    s = { topic: c.topic, art: c.art, prompt: 'Compare the two artworks. Put each clue with its picture.',
      bins: [bin('b1', '1️⃣', 'Picture 1'), bin('b2', '2️⃣', 'Picture 2')], groups: [c.one, c.two],
      tip: 'Look at one picture at a time.', note: `Picture 1: ${c.one.join(', ')}. Picture 2: ${c.two.join(', ')}.` };
  } else if (kind === 'kind') {
    const good = shuffle(rng, COMMENTS.kind).slice(0, 2);
    s = { topic: good[0], art: '🧒🎨💬', prompt: 'A friend shows you their art. Sort the comments.',
      bins: [bin('b1', '💛', 'Kind and helpful'), bin('b2', '🚫', 'Not helpful')], groups: [good, shuffle(rng, COMMENTS.not).slice(0, 2)],
      tip: 'Would it make your friend want to keep going?', note: 'Kind feedback says something good, then one idea to try.' };
  } else if (kind === 'time') {
    const old = shuffle(rng, TIMES.old).slice(0, 2);
    s = { topic: old[0], art: '🕰️', prompt: 'When was each artwork made? Sort them.',
      bins: [bin('b1', '🦣', 'Long ago'), bin('b2', '📱', 'Today')], groups: [old, shuffle(rng, TIMES.now).slice(0, 2)],
      tip: 'Which tools did people have then?', note: 'Art shows the tools and life of its time.' };
  } else {
    const t = pick(rng, STORIES);
    s = { topic: t.topic, art: t.art, prompt: 'This picture tells a story. Sort the clues.',
      bins: [bin('b1', '🧑', 'Who or where'), bin('b2', '🎬', 'What happens')], groups: [t.who, t.what],
      tip: 'Does the clue name a person or place, or an action?', note: `Who or where: ${t.who.join(', ')}. What happens: ${t.what.join(', ')}.` };
  }
  const mixed = shuffle(rng, s.groups.flatMap((g, i) => g.map(text => ({ text, bin: s.bins[i].id }))));
  return { kind, topic: s.topic, art: s.art, prompt: s.prompt, bins: s.bins, cards: mixed.map((c, i) => ({ id: `c${i + 1}`, ...c })), tip: s.tip, note: s.note };
}

const MAKERS: Partial<Record<Stage, ((rng: Rng) => Made)[]>> = {
  1: [rng => ticks(rng, 'like'), rng => ticks(rng, 'why'), rng => ticks(rng, 'around')],
  2: [nameSpot, changeSpot, formSpot],
  3: [rng => sortArt(rng, 'compare'), rng => sortArt(rng, 'kind'), rng => sortArt(rng, 'time'), rng => sortArt(rng, 'story')],
};

const keyOf = (x: Made) => `${x.kind}|${x.topic}`;

function generateQuestions(stage: Stage, count: number, rng: Rng): ArtQuestion[] {
  const makers = MAKERS[stage];
  if (!makers) return [];
  const seen: string[] = [];
  return Array.from({ length: count }, (_, i) => {
    const q = drawFresh(seen, () => pick(rng, makers)(rng), keyOf);
    return { ...q, id: `ad${stage}-${i}` } as ArtQuestion;
  });
}

// ---------- Explore (own examples) ----------
export interface Explore1 { title: string; intro: string; done: string; cards: { face: string; fact: string }[] }
export interface Explore2 {
  title: string; intro: string; done: string;
  lenses: { name: string; fact: string }[];
  kinds: { name: string; emoji: string; fact: string }[];
  change: { name: string; fact: string };
}
export interface Explore3 {
  title: string; intro: string; done: string;
  stops: { when: string; art: string; fact: string }[];
  stars: string[]; wishes: string[];
}
export interface ExploreAll { 1: Explore1; 2: Explore2; 3: Explore3 }
export const EXPLORE: ExploreAll = {
  1: {
    title: '🔍 Art walk', intro: 'Tap each card to look.', done: '🎉 You found art all around!',
    cards: [
      { face: '🧱🌈', fact: 'A wall painting in the street is art around us. I like the rainbow!' },
      { face: '💌', fact: 'A card for Gran is art made as a gift.' },
      { face: '📚', fact: 'A comic page is art that tells a story.' },
      { face: '🛋️🌸', fact: 'A flower cushion is art that makes home pretty. I like the pink!' },
    ],
  },
  2: {
    title: '🕵️ Art detective', intro: 'Try each lens on the artwork.', done: '🎉 You looked like a detective!',
    lenses: [
      { name: 'Colours', fact: 'Colours: the sun is yellow and the hill is green.' },
      { name: 'Lines', fact: 'Lines: the sea is a wavy line.' },
      { name: 'Shapes', fact: 'Shapes: a circle sun and a triangle sail.' },
    ],
    kinds: [
      { name: 'Painting', emoji: '🖼️', fact: 'A painting is made with a brush and paint.' },
      { name: 'Sculpture', emoji: '🗿', fact: 'A sculpture stands up. You can walk around it.' },
      { name: 'Print', emoji: '🐾', fact: 'A print is stamped, again and again.' },
      { name: 'Drawing', emoji: '✏️', fact: 'A drawing is made with a pencil or pen.' },
    ],
    change: { name: '🔁 Change one thing', fact: 'I would change the sun to a moon, to make it night.' },
  },
  3: {
    title: '⏳ Time machine', intro: 'Slide through time. Then build a kind comment.', done: '🎉 Time traveller and kind critic!',
    stops: [
      { when: 'Long ago', art: '🦬🖐️', fact: 'Long ago: cave art tells the story of a hunt, with colours from the ground.' },
      { when: 'Later', art: '👑🖼️', fact: 'Later: painters showed kings and queens with oil paint.' },
      { when: 'Today', art: '💻🚀', fact: 'Today: artists draw on screens and tell stories about space.' },
    ],
    stars: ['⭐ I like your colours.', '⭐ Your shapes are bold.'],
    wishes: ['💡 Maybe add a sky.', '💡 Try a thicker line.'],
  },
};

const sameSet = (a: string[], b: string[]) => a.length === b.length && b.every(x => a.includes(x));

export const artDetectivePack: ContentPack<ArtQuestion, ArtAnswer> & { explore: typeof EXPLORE } = {
  generateQuestions,
  explore: EXPLORE,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Try it first!' };
    let correct: boolean;
    if ('options' in q) correct = Array.isArray(answer) && sameSet(answer, q.right);
    else if ('spots' in q) correct = answer === q.target;
    else correct = typeof answer === 'object' && !Array.isArray(answer) && q.cards.every(c => answer[c.id] === c.bin);
    return correct ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    return { why: answer === null ? 'No answer was given yet.' : 'Here is how it works.', how: q.note };
  },
};
