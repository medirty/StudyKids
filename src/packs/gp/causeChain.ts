import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, shuffle } from '../../core/rng';

export type ChainKind = 'reason' | 'effect' | 'weigh' | 'chain' | 'rank';
/**
 * Grade 1 ticks the two good reasons. Grade 2 picks one card (what happens next, or the best choice with a reason).
 * Grade 3 builds an order from tiles (a chain of effects, or choices from helps fewest to helps most).
 */
type ChainBase = Question & { kind: ChainKind; topic: string; emoji: string; lines: string[]; tip: string; note: string };
export type ChainQuestion = ChainBase & (
  | { kind: 'reason'; options: string[]; targets: string[] }
  | { kind: 'effect' | 'weigh'; options: string[]; target: string }
  | { kind: 'chain' | 'rank'; tiles: string[]; order: string[] }
);
/** Tick answer: the chosen reasons. Card answer: the chosen text. Tile answer: the tiles in order. */
export type ChainAnswer = string[] | string | null;

type Made = ChainQuestion extends infer U ? (U extends unknown ? Omit<U, 'id'> : never) : never;
type Maker = (rng: Rng) => Made;

// 1Ev.02: choose a good reason for a choice.
interface Choice { emoji: string; choice: string; good: string[]; poor: string[] }
const CHOICES: Choice[] = [
  { emoji: '🧥', choice: 'Sam puts on a coat.', good: ['It is cold outside.', 'A coat keeps him warm.'], poor: ['Coats are a bit shiny.', 'His friend has a bike.'] },
  { emoji: '🦷', choice: 'Mia brushes her teeth.', good: ['It keeps her teeth clean.', 'It stops tooth pain.'], poor: ['The toothbrush is blue.', 'It is Tuesday.'] },
  { emoji: '🗑️', choice: 'Leo puts his rubbish in the bin.', good: ['It keeps the park clean.', 'Animals will not eat it.'], poor: ['Bins are round.', 'He wants to throw it far away.'] },
  { emoji: '💧', choice: 'Ana turns off the tap.', good: ['It saves water.', 'Water is precious.'], poor: ['The tap is shiny.', 'She likes the quiet.'] },
  { emoji: '🚲', choice: 'Ravi wears a helmet on his bike.', good: ['It protects his head.', 'It keeps him safe if he falls.'], poor: ['Helmets are fun to carry.', 'His shoes are red.'] },
  { emoji: '🤝', choice: 'Zoe shares her crayons.', good: ['Everyone can draw.', 'Sharing is kind.'], poor: ['Crayons are long.', 'She wants to keep them all.'] },
  { emoji: '🌱', choice: 'Ben waters the plants.', good: ['Plants need water to grow.', 'Dry plants can die.'], poor: ['Plants are green.', 'He likes the watering can colour.'] },
  { emoji: '🧢', choice: 'Tia wears a hat in the sun.', good: ['It shades her face.', 'It helps stop sunburn.'], poor: ['The hat has a button.', 'Her chair is brown.'] },
  { emoji: '😴', choice: 'Omar goes to bed early.', good: ['Sleep gives him energy.', 'He can wake up fresh.'], poor: ['His pillow is white.', 'The clock is round.'] },
  { emoji: '🥦', choice: 'Lila eats vegetables.', good: ['They help her body grow.', 'They help keep her healthy.'], poor: ['Her plate is big.', 'Green is a short word.'] },
  { emoji: '🚸', choice: 'Jon looks both ways before crossing.', good: ['He can see if a car is coming.', 'It keeps him safe.'], poor: ['The road is long.', 'His bag is new.'] },
  { emoji: '🧼', choice: 'Nina washes her hands.', good: ['It removes germs.', 'It helps her not get sick.'], poor: ['The soap is pink.', 'Her sink is square.'] },
  { emoji: '🧸', choice: 'Kai tidies his toys.', good: ['Nobody will trip over them.', 'He can find them next time.'], poor: ['Toys have names.', 'The door is open.'] },
  { emoji: '🚶', choice: 'Eva walks to school.', good: ['It is good exercise.', 'It makes less smoke in the air.'], poor: ['Her shoes have laces.', 'The school has a bell.'] },
  { emoji: '📚', choice: 'Raj returns his library book on time.', good: ['Others can read it too.', 'It is fair to the library.'], poor: ['The book has pages.', 'His desk is small.'] },
  { emoji: '🌳', choice: 'The class plants a tree.', good: ['Trees give shade.', 'Birds can live in it.'], poor: ['Tree is a short word.', 'The class has a clock.'] }
];

const reason: Maker = rng => {
  const c = pick(rng, CHOICES);
  const targets = shuffle(rng, c.good).slice(0, 2);
  return { kind: 'reason', topic: c.choice, emoji: c.emoji, prompt: 'Tap the 2 good reasons.', lines: [c.choice],
    options: shuffle(rng, [...targets, ...shuffle(rng, c.poor).slice(0, 2)]), targets,
    tip: 'A good reason tells us why the choice helps someone or something.',
    note: `"${targets[0]}" and "${targets[1]}" are good reasons. They explain why the choice helps.` };
};

// 2An.02: link a cause to its effect.
interface Link { emoji: string; cause: string; effect: string; other: string[] }
const LINKS: Link[] = [
  { emoji: '🌧️', cause: 'It rained all night.', effect: 'The ground is wet and muddy.', other: ['The sun is very hot.', 'The shops are closed.'] },
  { emoji: '🧊', cause: 'Dan left ice on the table.', effect: 'The ice melted into water.', other: ['The ice grew bigger.', 'The table turned blue.'] },
  { emoji: '🌱', cause: 'Nobody watered the plant.', effect: 'The plant went dry and droopy.', other: ['The plant grew very tall.', 'The plant made a loud noise.'] },
  { emoji: '🔋', cause: 'The torch battery ran out.', effect: 'The torch stopped shining.', other: ['The torch got brighter.', 'The torch began to sing.'] },
  { emoji: '🍦', cause: 'Lily dropped her ice cream.', effect: 'The ice cream fell on the floor.', other: ['The ice cream flew up high.', 'The floor became a cake.'] },
  { emoji: '🚦', cause: 'The traffic light turned red.', effect: 'The cars stopped.', other: ['The cars went faster.', 'The cars flew away.'] },
  { emoji: '🧼', cause: 'Kids washed their hands well.', effect: 'Fewer germs spread around.', other: ['More germs spread around.', 'The soap got angry.'] },
];

const effect: Maker = rng => {
  const l = pick(rng, LINKS);
  return { kind: 'effect', topic: l.cause, emoji: l.emoji, prompt: 'What happens because of this?', lines: [l.cause],
    options: shuffle(rng, [l.effect, ...shuffle(rng, l.other)]), target: l.effect,
    tip: 'A cause makes something happen. Which one could really happen next?',
    note: `${l.cause} So: ${l.effect}` };
};

// 2Ev.01: weigh two choices and give a reason.
interface Weigh { emoji: string; scene: string; right: string; wrong: string[] }
const WEIGHS: Weigh[] = [
  { emoji: '🚌', scene: 'The class picks a trip. One child cannot walk far.', right: 'The farm, because everyone can join in', wrong: ['The mountain, because it is the highest', 'The far hill, because it is a long walk'] },
  { emoji: '🍎', scene: 'The class chooses a snack for everyone. One child is allergic to nuts.', right: 'Apple slices, because everyone can eat them', wrong: ['Nut bars, because nuts are tasty', 'Nothing, because snacks are boring'] },
  { emoji: '🎮', scene: 'Two children want one game. They have ten minutes.', right: 'Take turns, because both get to play', wrong: ['The bigger child plays, because he is taller', 'Nobody plays, because it is too hard'] },
  { emoji: '🌳', scene: 'The town can plant trees or pave the park.', right: 'Plant trees, because they give shade and homes to birds', wrong: ['Pave it, because grey is a nice colour', 'Do nothing, because trees are green'] },
  { emoji: '🔌', scene: 'The room is empty but the lights are on.', right: 'Switch them off, because it saves energy', wrong: ['Leave them on, because lights look pretty', 'Turn on more, because it is fun'] },
  { emoji: '🥤', scene: 'A party can use plastic cups or cups to wash and reuse.', right: 'Reusable cups, because they make less rubbish', wrong: ['Plastic cups, because they are the biggest', 'No cups, because cups are round'] },
];

const weigh: Maker = rng => {
  const w = pick(rng, WEIGHS);
  return { kind: 'weigh', topic: w.scene, emoji: w.emoji, prompt: 'Which choice and reason is best?', lines: [w.scene],
    options: shuffle(rng, [w.right, ...shuffle(rng, w.wrong)]), target: w.right,
    tip: 'A good choice has a reason that thinks about other people or the planet.',
    note: `"${w.right}". A good choice looks after everyone.` };
};

// 3An.02: follow a chain of local and global effects. Links are listed in causal order.
interface Chain { emoji: string; start: string; links: string[] }
const CHAINS: Chain[] = [
  { emoji: '🏭', start: 'A factory pours waste into a river.', links: ['🐟 Fish in the river die', '🎣 Local fishers lose their catch', '🛒 Fish become rare in shops', '🌍 Far-away towns pay more for fish'] },
  { emoji: '🌳', start: 'People cut down a big forest.', links: ['🐒 Animals lose their homes', '🌧️ The soil washes away in rain', '🌾 Farm fields get poor soil', '🌍 Less forest means more carbon in the air'] },
  { emoji: '🗑️', start: 'A town leaves its rubbish in the street.', links: ['🐀 Pests come to the street', '🤒 Families get sick', '🌊 Rain washes rubbish to the sea', '🐢 Sea animals eat the plastic'] },
  { emoji: '☀️', start: 'A village puts solar panels on its roofs.', links: ['⚡ The village makes its own power', '💡 Families pay less for power', '🏫 The school gets money for books', '🌍 Less smoke goes into the air'] },
  { emoji: '🚲', start: 'A town builds safe bike lanes.', links: ['🚲 More people ride bikes', '🚗 Fewer cars use the roads', '😮‍💨 The air in town gets cleaner', '🌍 The town makes less global warming'] },
];

const chain: Maker = rng => {
  const c = pick(rng, CHAINS);
  return { kind: 'chain', topic: c.start, emoji: c.emoji, prompt: 'Put the effects in order, first to last.', lines: [c.start],
    tiles: shuffle(rng, c.links), order: c.links,
    tip: 'Each effect leads to the next one. Start close to home, then go further away.',
    note: `One thing led to the next: ${c.links.map(x => x.replace(/^\S+\s/, '')).join(', then ')}.` };
};

// 3Ev.02: say which choice helps more people. Numbers make the order clear.
interface Rank { emoji: string; scene: string; items: string[] }
const RANKS: Rank[] = [
  { emoji: '🍲', scene: 'A town can share food in three ways.', items: ['🍲 Feeds 3 families', '🍲 Feeds 30 families', '🍲 Feeds 300 families'] },
  { emoji: '💧', scene: 'A village can fix water in three ways.', items: ['💧 A tap for 5 homes', '💧 A tap for 50 homes', '💧 A pipe for 500 homes'] },
  { emoji: '📚', scene: 'A school can give books in three ways.', items: ['📚 Books for 10 children', '📚 Books for 100 children', '📚 Books for 1000 children'] },
  { emoji: '🌳', scene: 'A city can plant trees in three places.', items: ['🌳 Shade for 20 people', '🌳 Shade for 200 people', '🌳 Shade for 2000 people'] },
  { emoji: '🚑', scene: 'A hospital can help in three ways.', items: ['🚑 Helps 4 patients a day', '🚑 Helps 40 patients a day', '🚑 Helps 400 patients a day'] },
];

const rank: Maker = rng => {
  const r = pick(rng, RANKS);
  return { kind: 'rank', topic: r.scene, emoji: r.emoji, prompt: 'Order the choices from helps the fewest to helps the most.', lines: [r.scene],
    tiles: shuffle(rng, r.items), order: r.items,
    tip: 'Look at the numbers. Start with the smallest number of people.',
    note: `From fewest to most: ${r.items.map(x => x.replace(/^\S+\s/, '')).join(', ')}.` };
};

const MAKERS: Record<Stage, Maker[]> = { 1: [reason], 2: [effect, weigh], 3: [chain, rank] } as Record<Stage, Maker[]>;

const keyOf = (x: Made) => `${x.kind}|${x.topic}|${'target' in x ? x.target : 'targets' in x ? [...x.targets].sort().join('|') : x.order.join('|')}`;

function generateQuestions(stage: Stage, count: number, rng: Rng): ChainQuestion[] {
  const seen: string[] = [];
  return Array.from({ length: count }, (_, i) => {
    const q = drawFresh(seen, () => pick(rng, MAKERS[stage])(rng), keyOf);
    return { ...q, id: `cc${stage}-${i}` } as ChainQuestion;
  });
}

/** Explore: a cause-and-effect toy for each grade, no right or wrong. Short words on screen, the story in the voice. */
export interface Line { short: string; long: string }
export interface Named extends Line { id: string; name: string }
export interface Explore1 {
  wear: { tab: string; intro: Line; sky: string; skies: Named[]; items: { id: 'hat' | 'umbrella' | 'coat'; name: string }[]; off: Line; results: Record<string, Line & { mood: 'happy' | 'calm' | 'sad' }> };
  help: { tab: string; intro: Line; jobs: (Named & { undo: Line })[]; done: Line };
}
export interface Explore2 {
  chain: { tab: string; intro: Line; paths: { id: 'rain' | 'sun'; name: string; steps: Named[] }[]; done: Line };
  park: { tab: string; intro: Line; choices: (Named & { mood: 'happy' | 'hmm' })[] };
}
export interface Explore3 {
  ripples: { tab: string; intro: Line; near: string; far: string; tap: string; first: string; again: Line; drops: (Named & { start: string; steps: Named[] })[]; done: Line };
  pipe: { tab: string; intro: Line; add: string; none: Line & { count: string }; levels: Line[] };
}
export interface ExploreAll { 1: Explore1; 2: Explore2; 3: Explore3 }

const l = (short: string, long: string): Line => ({ short, long });
const n = (id: string, name: string, short: string, long: string): Named => ({ id, name, short, long });

export const EXPLORE: ExploreAll = {
  1: {
    wear: {
      tab: 'What to wear', intro: l('What does Kai need?', 'Tap the sky to change the weather. Then give Kai something, and see what happens.'), sky: 'sky',
      skies: [n('sun', 'sun', 'sun', 'The sun is hot.'), n('rain', 'rain', 'rain', 'It is raining.'), n('snow', 'snow', 'snow', 'It is cold and snowy.')],
      items: [{ id: 'hat', name: 'hat' }, { id: 'umbrella', name: 'umbrella' }, { id: 'coat', name: 'coat' }],
      off: l('Off it goes.', 'Kai takes it off.'),
      results: {
        'sun hat': { ...l('Shade!', 'Kai wears a hat because the sun is hot.'), mood: 'happy' },
        'sun umbrella': { ...l('A bit of shade.', 'The umbrella gives shade, but Kai has to hold it all day.'), mood: 'calm' },
        'sun coat': { ...l('Phew, hot!', 'The sun is hot. A coat makes Kai even hotter.'), mood: 'sad' },
        'rain hat': { ...l('Drip, drip!', 'The hat cannot stop all the rain. Kai gets wet.'), mood: 'sad' },
        'rain umbrella': { ...l('Dry!', 'Kai takes an umbrella because it is raining.'), mood: 'happy' },
        'rain coat': { ...l('A wet coat.', 'The coat keeps Kai warm, but the rain soaks it.'), mood: 'calm' },
        'snow hat': { ...l('Brr!', 'A sun hat does not keep Kai warm.'), mood: 'sad' },
        'snow umbrella': { ...l('Still cold.', 'The umbrella stops the snow, but not the cold.'), mood: 'calm' },
        'snow coat': { ...l('Warm!', 'Kai puts on a coat because it is cold.'), mood: 'happy' },
      },
    },
    help: {
      tab: 'Help out', intro: l('Help the park.', 'Tap a picture and watch what changes in the park. Tap it again to see the other way.'),
      jobs: [
        { ...n('rubbish', 'rubbish', 'Clean park!', 'Leo puts the rubbish in the bin because it keeps the park clean.'), undo: l('Oh!', 'The rubbish is on the grass again. A duck might try to eat it.') },
        { ...n('plant', 'plant', 'It grows!', 'Ben waters the plant because plants need water to grow.'), undo: l('Oh!', 'No water. The plant goes droopy.') },
        { ...n('tap', 'tap', 'Water saved!', 'Ana turns off the tap because it saves water.'), undo: l('Oh!', 'The tap is running. The water is running away.') },
      ],
      done: l('Good reasons!', 'Each choice has a reason. It helps someone or something.'),
    },
  },
  2: {
    chain: {
      tab: 'What happens?', intro: l('Start a chain.', 'Tap the cloud or the sun to start. Then tap the newest picture to see what happens next.'),
      paths: [
        { id: 'rain', name: 'cloud', steps: [n('rain', 'rain', 'rain', 'Rain falls from the cloud.'), n('drink', 'seed drinks', 'seed drinks', 'So the seed gets water.'), n('flower', 'flower', 'flower', 'So a flower opens.'), n('bee', 'bee comes', 'bee comes', 'So a bee comes to visit.')] },
        { id: 'sun', name: 'sun', steps: [n('hot', 'hot sun', 'hot sun', 'The sun gets hot.'), n('melt', 'ice melts', 'ice melts', 'So the ice starts to melt.'), n('puddle', 'puddle', 'puddle', 'So a puddle grows.'), n('duck', 'duck splash', 'duck splash', 'So a duck has a splash.')] },
      ],
      done: l('A chain!', 'One thing made the next thing happen. That is cause and effect.'),
    },
    park: {
      tab: 'Our park', intro: l('Trees, or pave it?', 'Our town can plant trees or pave the park. Tap one and see what it does. You can change your mind.'),
      choices: [
        { ...n('trees', 'trees', 'Shade and birds!', 'We plant trees. They give shade, and birds get homes.'), mood: 'happy' },
        { ...n('pave', 'pave it', 'Hot and grey.', 'We pave the park. It gets hot, and the birds have nowhere to live.'), mood: 'hmm' },
      ],
    },
  },
  3: {
    ripples: {
      tab: 'Ripples', intro: l('Make ripples.', 'Choose a picture. Then tap the water, and see how far the change goes.'),
      near: 'near', far: 'far', tap: 'tap', first: 'Choose a picture first.', again: l('Again!', 'Tap the water to start the ripples again.'),
      drops: [
        { ...n('bikes', 'bike lanes', 'bike lanes', 'A town builds safe bike lanes. Now tap the water to drop a stone.'), start: 'bike', steps: [n('more', 'more bikes', 'Near: more bikes', 'Near: more people ride bikes.'), n('cars', 'fewer cars', 'Near: fewer cars', 'Near: fewer cars use the roads.'), n('air', 'clean air', 'Far: clean air', 'Far: the air gets cleaner for more places.'), n('earth', 'cooler Earth', 'Far: cooler Earth', 'Far: it helps slow global warming.')] },
        { ...n('bags', 'cloth bags', 'cloth bags', 'A town stops giving out plastic bags. Now tap the water to drop a stone.'), start: 'bag', steps: [n('own', 'own bags', 'Near: own bags', 'Near: people bring their own bags.'), n('litter', 'less litter', 'Near: less litter', 'Near: the streets have less litter.'), n('sea', 'clean sea', 'Far: clean sea', 'Far: fewer bags float into the sea.'), n('turtle', 'safe turtles', 'Far: safe turtles', 'Far: ocean animals are safer.')] },
      ],
      done: l('It spreads!', 'One choice helped close to home, and then far away.'),
    },
    pipe: {
      tab: 'Water pipe', intro: l('How far can water go?', 'Tap to add more pipe, and see how many homes get water.'), add: 'add pipe',
      none: { ...l('No pipe.', 'Without a pipe, people walk far for water.'), count: '0 homes' },
      levels: [l('5 homes', 'The short pipe brings water to 5 homes.'), l('50 homes', 'A longer pipe brings water to 50 homes.'), l('500 homes', 'A big pipe brings water to 500 homes. Many more people are helped.')],
    },
  },
};

export const causeChainPack: ContentPack<ChainQuestion, ChainAnswer> & { explore: typeof EXPLORE } = {
  generateQuestions,
  explore: EXPLORE,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Finish your answer first!' };
    if ('target' in q) return answer === q.target ? { correct: true } : { correct: false, hint: q.tip };
    const picked = Array.isArray(answer) ? answer : [];
    if ('targets' in q) {
      return picked.length === q.targets.length && q.targets.every(t => picked.includes(t)) ? { correct: true } : { correct: false, hint: q.tip };
    }
    return picked.length === q.order.length && q.order.every((t, i) => picked[i] === t) ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    return { why: answer === null ? 'No answer was given yet.' : 'Here is how it works.', how: q.note };
  },
};
