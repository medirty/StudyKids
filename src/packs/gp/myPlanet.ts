import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, shuffle } from '../../core/rng';

export type PlanetKind = 'learnFeel' | 'again' | 'from' | 'life' | 'changed' | 'action';
export interface SortCard { id: string; label: string }
export interface SortBin { id: string; label: string; emoji: string }
/**
 * Grade 1 drags sentences into two bins (learned or felt, did well or try differently).
 * Grade 2 ticks the two answers that fit (learned from others, or used in my own life).
 * Grade 3 picks one card (how my view changed, or one action to care for my world).
 */
type PlanetBase = Question & { kind: PlanetKind; topic: string; emoji: string; lines: string[]; tip: string; note: string };
export type PlanetQuestion = PlanetBase & (
  | { kind: 'learnFeel' | 'again'; items: SortCard[]; bins: SortBin[]; correct: Record<string, string> }
  | { kind: 'from' | 'life'; options: string[]; targets: string[] }
  | { kind: 'changed' | 'action'; options: string[]; target: string }
);
/** Sort answer: card id to bin id. Tick answer: the chosen lines. Card answer: the chosen text. */
export type PlanetAnswer = Record<string, string> | string[] | string | null;

type Made = PlanetQuestion extends infer U ? (U extends unknown ? Omit<U, 'id'> : never) : never;
type Maker = (rng: Rng) => Made;

// 1Rf.01: say what I learned and how I felt.
interface Day { emoji: string; scene: string; learned: string[]; felt: string[] }
const DAYS: Day[] = [
  { emoji: '🌱', scene: 'We planted seeds at school.', learned: ['I learned that seeds need water.', 'I learned that plants need light.'], felt: ['I felt proud.', 'I felt excited.'] },
  { emoji: '🏊', scene: 'We went to the pool.', learned: ['I learned to kick my legs.', 'I learned to hold my breath.'], felt: ['I felt brave.', 'I felt happy.'] },
  { emoji: '🐢', scene: 'We visited the zoo.', learned: ['I learned that turtles live a long time.', 'I learned that turtles carry a shell.'], felt: ['I felt amazed.', 'I felt curious.'] },
  { emoji: '🍪', scene: 'We baked cookies.', learned: ['I learned to mix the dough.', 'I learned that ovens get hot.'], felt: ['I felt hungry.', 'I felt proud.'] },
  { emoji: '🎨', scene: 'We painted a big picture.', learned: ['I learned that blue and yellow make green.', 'I learned to wash my brush.'], felt: ['I felt calm.', 'I felt creative.'] },
  { emoji: '📚', scene: 'We visited the library.', learned: ['I learned to borrow a book.', 'I learned to whisper inside.'], felt: ['I felt quiet.', 'I felt interested.'] },
  { emoji: '🚒', scene: 'A firefighter came to class.', learned: ['I learned to stay low in smoke.', 'I learned what to do in a fire.'], felt: ['I felt safe.', 'I felt surprised.'] },
  { emoji: '🐞', scene: 'We looked for bugs outside.', learned: ['I learned that a ladybird has six legs.', 'I learned to be gentle with bugs.'], felt: ['I felt happy.', 'I felt a bit shy.'] },
  { emoji: '🎶', scene: 'We learned a new song.', learned: ['I learned to clap the beat.', 'I learned to sing softly.'], felt: ['I felt cheerful.', 'I felt proud.'] }
];

const learnFeel: Maker = rng => {
  const d = pick(rng, DAYS);
  const order = shuffle(rng, [...d.learned.map(x => [x, 'learned'] as const), ...d.felt.map(x => [x, 'felt'] as const)]);
  return { kind: 'learnFeel', topic: d.scene, emoji: d.emoji, prompt: 'Drag each sentence to Learned or Felt.', lines: [d.scene],
    items: order.map(([label], i) => ({ id: `c${i}`, label })),
    bins: [{ id: 'learned', label: 'Learned', emoji: '💡' }, { id: 'felt', label: 'Felt', emoji: '💗' }],
    correct: Object.fromEntries(order.map(([, bin], i) => [`c${i}`, bin])),
    tip: 'Learned is a new thing we know. Felt is what is inside our heart.',
    note: `"${d.learned[0]}" and "${d.learned[1]}" are things we learned. "${d.felt[0]}" and "${d.felt[1]}" are feelings.` };
};

// 1Rf.02: say what I would do differently.
interface Moment { emoji: string; scene: string; well: string[]; differ: string[] }
const MOMENTS: Moment[] = [
  { emoji: '🧱', scene: 'Our team built a block tower.', well: ['We shared the blocks.', 'We listened to each other.'], differ: ['We knocked it over on purpose.', 'We ran out of time.'] },
  { emoji: '⚽', scene: 'We played a game at break.', well: ['I took turns.', 'I said well done.'], differ: ['I shouted at my friend.', 'I left the ball on the grass.'] },
  { emoji: '🧹', scene: 'We tidied the classroom.', well: ['I put the books on the shelf.', 'I helped a friend.'], differ: ['I left the paper on the floor.', 'I forgot the pens.'] },
  { emoji: '🥕', scene: 'We made a class snack.', well: ['I washed my hands.', 'I tried a new food.'], differ: ['I dropped food on the floor.', 'I did not say thank you.'] },
  { emoji: '📖', scene: 'We read a story in a group.', well: ['We took turns to read.', 'We helped with hard words.'], differ: ['I talked while others read.', 'I grabbed the book.'] },
  { emoji: '🎨', scene: 'We painted a class poster.', well: ['I washed my brush.', 'We shared the paint.'], differ: ['I spilled water and left it.', 'I painted on a friend\'s part.'] },
  { emoji: '🌻', scene: 'We looked after the school garden.', well: ['I watered the plants gently.', 'I put the tools away.'], differ: ['I stepped on the flowers.', 'I left the tap running.'] },
  { emoji: '🧩', scene: 'We did a puzzle with a friend.', well: ['I waited for my turn.', 'I said thank you for the help.'], differ: ['I hid a puzzle piece.', 'I gave up and walked away.'] }
];

const again: Maker = rng => {
  const m = pick(rng, MOMENTS);
  const order = shuffle(rng, [...m.well.map(x => [x, 'well'] as const), ...m.differ.map(x => [x, 'differ'] as const)]);
  return { kind: 'again', topic: m.scene, emoji: m.emoji, prompt: 'Drag each sentence: did well, or try differently?', lines: [m.scene],
    items: order.map(([label], i) => ({ id: `c${i}`, label })),
    bins: [{ id: 'well', label: 'Did well', emoji: '✅' }, { id: 'differ', label: 'Try differently', emoji: '🔄' }],
    correct: Object.fromEntries(order.map(([, bin], i) => [`c${i}`, bin])),
    tip: 'Keep what went well. Next time, change what did not go so well.',
    note: `"${m.well[0]}" and "${m.well[1]}" went well. Next time we can change "${m.differ[0].replace(/\.$/, '')}" and "${m.differ[1].replace(/\.$/, '')}".` };
};

// 2Rf.01: name one thing I learned from others.
interface Others { emoji: string; scene: string; from: string[]; own: string[] }
const OTHERS: Others[] = [
  { emoji: '👵', scene: 'Grandma showed me how to bake bread.', from: ['I learned to knead dough from Grandma.', 'Grandma taught me to wait for it to rise.'], own: ['I like my red shoes.', 'I made up a song by myself.'] },
  { emoji: '🧑‍🏫', scene: 'My friend Ali taught me to fold a paper boat.', from: ['Ali showed me the first fold.', 'I learned the boat shape from Ali.'], own: ['I drew a cat yesterday.', 'I found a smooth stone.'] },
  { emoji: '👨‍🌾', scene: 'A farmer visited our class.', from: ['The farmer taught us how crops grow.', 'I learned from the farmer to save water.'], own: ['I tied my shoes alone.', 'I counted to twenty by myself.'] },
  { emoji: '👧', scene: 'My cousin Mei spoke a new language.', from: ['Mei taught me to say hello in her language.', 'I learned a new word from Mei.'], own: ['I jumped over a puddle.', 'I ate an apple at lunch.'] },
  { emoji: '👨', scene: 'Dad showed me how to plant beans.', from: ['I learned to plant beans from Dad.', 'Dad taught me to water them gently.'], own: ['I chose my blue cup.', 'I hopped on one foot.'] },
  { emoji: '🧑‍🚒', scene: 'A firefighter talked to us.', from: ['The firefighter showed us how to stay safe.', 'I learned an emergency number from the firefighter.'], own: ['I built a tower by myself.', 'I saw a yellow leaf.'] },
  { emoji: '👵', scene: 'Our neighbour taught me a game.', from: ['Our neighbour showed me the rules.', 'I learned the game from our neighbour.'], own: ['I hummed my own tune.', 'I put on my socks.'] },
  { emoji: '🧒', scene: 'My classmate Tom showed me sign language.', from: ['Tom taught me the sign for thank you.', 'I learned a new sign from Tom.'], own: ['I drank a glass of milk.', 'I counted my pencils.'] }
];

const from: Maker = rng => {
  const o = pick(rng, OTHERS);
  const targets = shuffle(rng, o.from).slice(0, 2);
  return { kind: 'from', topic: o.scene, emoji: o.emoji, prompt: 'Tap the 2 things I learned from others.', lines: [o.scene],
    options: shuffle(rng, [...targets, ...shuffle(rng, o.own).slice(0, 2)]), targets,
    tip: 'Things we learn from others come from someone who showed us or told us.',
    note: `"${targets[0]}" and "${targets[1]}" are things learned from another person.` };
};

// 2Rf.02: link what I learned to my own life.
interface Life { emoji: string; learned: string; use: string[]; odd: string[] }
const LIVES: Life[] = [
  { emoji: '💧', learned: 'I learned that water is precious.', use: ['I will turn off the tap when I brush my teeth.', 'I will use less water in the bath.'], odd: ['I will leave the tap on all day.', 'I will wash the dog every hour.'] },
  { emoji: '🗑️', learned: 'I learned that rubbish hurts animals.', use: ['I will put my rubbish in the bin.', 'I will pick up litter with my family.'], odd: ['I will throw my wrapper in the river.', 'I will leave it in the park.'] },
  { emoji: '🤝', learned: 'I learned that sharing is kind.', use: ['I will share my snack with a friend.', 'I will let others have a turn.'], odd: ['I will keep all the toys.', 'I will hide the crayons.'] },
  { emoji: '🌳', learned: 'I learned that trees clean the air.', use: ['I will help plant a tree at home.', 'I will not break the branches.'], odd: ['I will cut down the garden tree.', 'I will paint the leaves grey.'] },
  { emoji: '💡', learned: 'I learned that saving energy helps the Earth.', use: ['I will switch off the light when I leave.', 'I will turn off the TV after watching.'], odd: ['I will leave every light on.', 'I will keep the fridge door open.'] },
  { emoji: '🧼', learned: 'I learned that germs can spread.', use: ['I will wash my hands before I eat.', 'I will cover my mouth when I cough.'], odd: ['I will share my toothbrush.', 'I will sneeze on the food.'] },
  { emoji: '🐦', learned: 'I learned that birds need food and water.', use: ['I will put out water for birds.', 'I will watch birds quietly.'], odd: ['I will shout at the birds.', 'I will throw stones at a nest.'] },
  { emoji: '👂', learned: 'I learned that listening is polite.', use: ['I will let my sister finish talking.', 'I will look at my teacher when they speak.'], odd: ['I will talk over everyone.', 'I will cover my ears and sing.'] }
];

const life: Maker = rng => {
  const l = pick(rng, LIVES);
  const targets = shuffle(rng, l.use).slice(0, 2);
  return { kind: 'life', topic: l.learned, emoji: l.emoji, prompt: 'Tap the 2 ways I can use this at home.', lines: [l.learned],
    options: shuffle(rng, [...targets, ...shuffle(rng, l.odd).slice(0, 2)]), targets,
    tip: 'Link what you learned to your own day: something you can really do at home or at school.',
    note: `"${targets[0]}" and "${targets[1]}" put the lesson into real life.` };
};

// 3Rf.01: say how my view changed.
interface Shift { emoji: string; before: string; learn: string; right: string; wrong: string[] }
const SHIFTS: Shift[] = [
  { emoji: '🐍', before: 'I thought snakes were scary.', learn: 'Then a ranger showed us how snakes help farms.', right: 'Now I think snakes are useful and I feel calmer.', wrong: ['I still think the same and I did not listen.', 'Now I think nothing about snakes at all.'] },
  { emoji: '🌍', before: 'I thought my small actions did not matter.', learn: 'Then our class cleaned a beach and saw it change.', right: 'Now I see that small actions add up.', wrong: ['I still think nothing I do matters.', 'Now I think beaches are boring.'] },
  { emoji: '🥬', before: 'I thought vegetables were boring.', learn: 'Then we grew our own and tasted them fresh.', right: 'Now I like vegetables because I grew them.', wrong: ['I still think vegetables are boring.', 'Now I think plants are made of sweets.'] },
  { emoji: '🦜', before: 'I thought people far away were very different.', learn: 'Then I wrote to a pen friend in another country.', right: 'Now I see that we like many of the same things.', wrong: ['I still think we have nothing in common.', 'Now I think nobody lives far away.'] },
  { emoji: '🕷️', before: 'I thought all spiders were bad.', learn: 'Then we learned that spiders catch flies.', right: 'Now I think spiders can help us.', wrong: ['I still think all spiders are bad.', 'Now I think spiders are toys.'] },
  { emoji: '♻️', before: 'I thought old jars were only rubbish.', learn: 'Then we turned them into pencil pots.', right: 'Now I see that old things can be used again.', wrong: ['I still think every old thing is rubbish.', 'Now I think jars grow on trees.'] },
  { emoji: '🧓', before: 'I thought older people did not play games.', learn: 'Then my grandpa taught me a clever game.', right: 'Now I know older people can enjoy games too.', wrong: ['I still think they never play.', 'Now I think games are only for babies.'] },
  { emoji: '🌧️', before: 'I thought rain was just annoying.', learn: 'Then a farmer told us crops need rain.', right: 'Now I see that rain helps food grow.', wrong: ['I still think rain helps nobody.', 'Now I think rain is made by farmers.'] }
];

const changed: Maker = rng => {
  const s = pick(rng, SHIFTS);
  return { kind: 'changed', topic: s.before, emoji: s.emoji, prompt: 'How did my view change?', lines: [s.before, s.learn],
    options: shuffle(rng, [s.right, ...shuffle(rng, s.wrong)]), target: s.right,
    tip: 'A changed view says what I thought before and what I think now.',
    note: `"${s.right}" shows a view that changed after learning something new.` };
};

// 3Rf.02: choose one action to care for my world.
interface Act { emoji: string; problem: string; right: string; wrong: string[] }
const ACTS: Act[] = [
  { emoji: '🏖️', problem: 'Our local beach has plastic on it.', right: 'Join a beach clean-up with my class', wrong: ['Wait for someone else to do it', 'Bury the plastic in the sand'] },
  { emoji: '💡', problem: 'The school lights stay on all day.', right: 'Ask my class to switch off lights we do not use', wrong: ['Turn on more lights', 'Say that nothing can change'] },
  { emoji: '🍎', problem: 'Lots of lunch food ends up in the bin.', right: 'Take only what I can eat and share the rest', wrong: ['Take double and throw half', 'Hide my food in my bag'] },
  { emoji: '🚗', problem: 'Cars make the air near school dirty.', right: 'Walk or cycle to school with a grown-up', wrong: ['Ask for a longer car ride', 'Leave the car engine running'] },
  { emoji: '🚰', problem: 'A tap at school keeps dripping.', right: 'Tell a teacher so it can be fixed', wrong: ['Open the tap all the way', 'Walk past and say nothing'] },
  { emoji: '🌷', problem: 'The flowers in our school garden are dry.', right: 'Make a watering plan with my class', wrong: ['Pick all the flowers', 'Wait for the flowers to fix it'] },
  { emoji: '📄', problem: 'Our class throws away lots of paper.', right: 'Use both sides of each sheet', wrong: ['Take a new sheet for every word', 'Tear up the clean paper'] },
  { emoji: '🐕', problem: 'A new child at school sits alone.', right: 'Ask the new child to play with us', wrong: ['Stare and walk away', 'Tell others not to talk to them'] }
];

const action: Maker = rng => {
  const a = pick(rng, ACTS);
  return { kind: 'action', topic: a.problem, emoji: a.emoji, prompt: 'Which one action can I choose to care for my world?', lines: [a.problem],
    options: shuffle(rng, [a.right, ...shuffle(rng, a.wrong)]), target: a.right,
    tip: 'A good action is small, real, and something I can start myself.',
    note: `"${a.right}" is an action I can start now to care for my world.` };
};

const MAKERS: Record<Stage, Maker[]> = { 1: [learnFeel, again], 2: [from, life], 3: [changed, action] } as Record<Stage, Maker[]>;

const keyOf = (x: Made) => `${x.kind}|${x.topic}|${'target' in x ? x.target : 'targets' in x ? [...x.targets].sort().join('|') : x.items.map(i => i.label).sort().join('|')}`;

function generateQuestions(stage: Stage, count: number, rng: Rng): PlanetQuestion[] {
  const seen: string[] = [];
  return Array.from({ length: count }, (_, i) => {
    const q = drawFresh(seen, () => pick(rng, MAKERS[stage])(rng), keyOf);
    return { ...q, id: `mp${stage}-${i}` } as PlanetQuestion;
  });
}

/** Explore: each grade plays differently and uses its own lines, not the Challenge bank. A few words on screen, the story in the voice. */
export interface Line { short: string; long: string }
export interface Explore1 {
  day: { tab: string; intro: Line; learned: string; felt: string; done: Line; acts: (Line & { id: 'bike' | 'bake' | 'lost'; name: string; mood: 'happy' | 'sad' })[] };
  tower: { tab: string; intro: Line; ways: (Line & { id: 'fast' | 'slow'; name: string })[] };
}
export interface Explore2 {
  friends: { tab: string; intro: Line; first: Line; done: Line; mates: (Line & { id: 'mei' | 'grandpa' | 'sam'; name: string; use: Line[] })[]; places: { id: 'home' | 'school' | 'park'; name: string }[] };
  tree: { tab: string; intro: Line; done: Line; people: (Line & { id: 'read' | 'ride' | 'sing' | 'bake' })[] };
}
export interface Explore3 {
  view: { tab: string; before: string; after: string; done: string; topics: { id: 'spiders' | 'rain'; name: string; before: string; after: string; clues: (Line & { id: string })[] }[] };
  planet: { tab: string; intro: Line; stop: Line; done: Line; acts: (Line & { id: 'clean' | 'plant' | 'walk'; name: string })[] };
}
export interface ExploreAll { 1: Explore1; 2: Explore2; 3: Explore3 }

const line = (short: string, long: string): Line => ({ short, long });
const use = (home: string, school: string, park: string): Line[] => [line('At home!', home), line('At school!', school), line('At the park!', park)];

export const EXPLORE: ExploreAll = {
  1: {
    day: { tab: 'My day', intro: line('What will Kai do?', 'Tap a picture. See what Kai learns and how Kai feels.'), learned: 'learned', felt: 'felt',
      done: line('My day book!', 'Every day we learn something, and we feel something.'),
      acts: [
        { id: 'bike', name: 'bike', mood: 'happy', ...line('Learned: balance!', 'Kai rode a bike. Kai learned to balance, and felt happy.') },
        { id: 'bake', name: 'bake', mood: 'happy', ...line('Learned: mixing!', 'Kai baked a cake. Kai learned to mix, and felt proud.') },
        { id: 'lost', name: 'lost toy', mood: 'sad', ...line('Learned: look after it.', 'Kai lost a ball. Kai felt sad, and learned to put it away.') },
      ] },
    tower: { tab: 'Build it', intro: line('Build a tower.', 'Tap the rabbit to build fast, or the turtle to build slowly. See what changes.'), ways: [
      { id: 'fast', name: 'fast', ...line('Crash!', 'Very fast. The blocks fall down. You can try again another way.') },
      { id: 'slow', name: 'slow', ...line('It stands!', 'Slow and careful. The tower stands tall.') },
    ] },
  },
  2: {
    friends: { tab: 'Friends', intro: line('Who will teach Kai?', 'Tap a friend to learn something. Then tap a place to use it.'),
      first: line('Tap a friend first.', 'First tap a friend. Then tap a place.'),
      done: line('You used it!', 'We learn from others, and then we use it in our own life.'),
      mates: [
        { id: 'mei', name: 'Mei', ...line('Mei: hello', 'Mei taught Kai to say hello in her language.'), use: use('Kai says hello to Mei\'s family at home.', 'Kai says hello to a new classmate.', 'Kai says hello to a new friend in the park.') },
        { id: 'grandpa', name: 'Grandpa', ...line('Grandpa: beans', 'Grandpa taught Kai to plant beans.'), use: use('Kai grows beans in a pot at home.', 'Kai plants beans in the school garden.', 'Kai shows a friend how to plant in the park.') },
        { id: 'sam', name: 'Cook Sam', ...line('Cook Sam: wash hands', 'Sam taught Kai to wash hands before cooking.'), use: use('Kai washes hands before dinner at home.', 'Kai washes hands before lunch at school.', 'Kai washes hands before a picnic.') },
      ],
      places: [{ id: 'home', name: 'home' }, { id: 'school', name: 'school' }, { id: 'park', name: 'park' }] },
    tree: { tab: 'My tree', intro: line('Grow the tree.', 'Tap a person. What they teach you grows on your tree.'),
      done: line('A big tree!', 'Other people help our tree of learning grow.'),
      people: [
        { id: 'read', ...line('read', 'My teacher showed me how to use a book.') },
        { id: 'ride', ...line('ride', 'My cousin showed me how to ride a bike.') },
        { id: 'sing', ...line('sing', 'My friend taught me a new song.') },
        { id: 'bake', ...line('bake', 'My neighbour showed me how to bake bread.') },
      ] },
  },
  3: {
    view: { tab: 'New view', before: 'before', after: 'after', done: 'A new view!', topics: [
      { id: 'spiders', name: 'spiders', before: 'Kai thinks spiders are scary.', after: 'Now Kai thinks spiders can help us.', clues: [
        { id: 'look', ...line('look', 'Kai looks closely. The spider is very small.') },
        { id: 'web', ...line('its web', 'The web catches flies.') },
        { id: 'book', ...line('read', 'A book says most spiders do not hurt people.') },
      ] },
      { id: 'rain', name: 'rain', before: 'Kai thinks rain is only annoying.', after: 'Now Kai sees that rain helps food grow.', clues: [
        { id: 'farmer', ...line('farmer', 'A farmer says crops need rain.') },
        { id: 'seed', ...line('seed', 'A seed drinks the rain.') },
        { id: 'apple', ...line('apple', 'Later, there is an apple to eat.') },
      ] },
    ] },
    planet: { tab: 'Our planet', intro: line('Care for our planet.', 'Tap an action and watch the planet. Tap it again to stop.'),
      stop: line('Oh.', 'We stopped. The planet changes back.'),
      done: line('Happy planet!', 'One action can start. Many actions make a big change.'),
      acts: [
        { id: 'clean', name: 'clean up', ...line('clean up!', 'We pick up litter. The sea gets clean.') },
        { id: 'plant', name: 'plant', ...line('plant!', 'We plant trees. The land turns green.') },
        { id: 'walk', name: 'walk', ...line('walk!', 'We walk to school. The air gets clear.') },
      ] },
  },
};

export const myPlanetPack: ContentPack<PlanetQuestion, PlanetAnswer> & { explore: typeof EXPLORE } = {
  generateQuestions,
  explore: EXPLORE,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Finish your answer first!' };
    if ('target' in q) return answer === q.target ? { correct: true } : { correct: false, hint: q.tip };
    if ('targets' in q) {
      const picked = Array.isArray(answer) ? answer : [];
      return picked.length === q.targets.length && q.targets.every(t => picked.includes(t)) ? { correct: true } : { correct: false, hint: q.tip };
    }
    const placed = typeof answer === 'object' && !Array.isArray(answer) ? answer : {};
    return q.items.every(i => placed[i.id] === q.correct[i.id]) ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    return { why: answer === null ? 'No answer was given yet.' : 'Here is how it works.', how: q.note };
  },
};
