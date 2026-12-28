import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, shuffle } from '../../core/rng';

export type TeamKind = 'turns' | 'jobs' | 'words' | 'way' | 'whyListen' | 'kindFix' | 'order' | 'match' | 'plan' | 'polite' | 'facts' | 'summary';
export interface SortCard { id: string; label: string }
export interface SortBin { id: string; label: string; emoji: string }
/**
 * Grade 1 picks one card (take turns, share jobs, few words, a way to share).
 * Grade 2 drags sentences into two bins (why listening helps, a kind fix, order of ideas, the right words for the listener).
 * Grade 3 ticks the two lines that fit (agree a plan, polite ideas, facts, a short summary).
 */
type TeamBase = Question & { kind: TeamKind; topic: string; emoji: string; lines: string[]; tip: string; note: string };
export type TeamQuestion = TeamBase & (
  | { kind: 'turns' | 'jobs' | 'words' | 'way'; options: string[]; target: string }
  | { kind: 'whyListen' | 'kindFix' | 'order' | 'match'; items: SortCard[]; bins: SortBin[]; correct: Record<string, string> }
  | { kind: 'plan' | 'polite' | 'facts' | 'summary'; options: string[]; targets: string[] }
);
/** Card answer: the chosen text. Sort answer: card id to bin id. Tick answer: the chosen lines. */
export type TeamAnswer = Record<string, string> | string[] | string | null;

type Made = TeamQuestion extends infer U ? (U extends unknown ? Omit<U, 'id'> : never) : never;
type Maker = (rng: Rng) => Made;

// Grade 1: pick one card.
interface Pick1 { emoji: string; scene: string; right: string; wrong: string[] }

function oneCard(kind: 'turns' | 'jobs' | 'words' | 'way', bank: Pick1[], prompt: string, tip: string): Maker {
  return rng => {
    const b = pick(rng, bank);
    return { kind, topic: b.scene, emoji: b.emoji, prompt, lines: [b.scene],
      options: shuffle(rng, [b.right, ...shuffle(rng, b.wrong).slice(0, 2)]), target: b.right, tip,
      note: `"${b.right}" is the best choice here.` };
  };
}

// 1Co.01: take turns and listen in a group.
const TURNS: Pick1[] = [
  { emoji: '🛝', scene: 'Mia and Leo both want the slide.', right: 'We take turns on the slide.', wrong: ['We both rush up at once.', 'Mia pushes Leo away.'] },
  { emoji: '🗣️', scene: 'Sam is telling the group his idea.', right: 'I listen until he finishes.', wrong: ['I talk over him.', 'I walk away.'] },
  { emoji: '🎲', scene: 'It is Pia\'s turn to roll the dice.', right: 'I wait and watch Pia roll.', wrong: ['I grab the dice.', 'I roll for her.'] },
  { emoji: '📚', scene: 'Two friends want the same book.', right: 'One reads first, then the other.', wrong: ['We pull the book hard.', 'We both hide it.'] },
];
// 1Co.02: share jobs in a team.
const JOBS: Pick1[] = [
  { emoji: '🧹', scene: 'Our team has to tidy the room.', right: 'Each of us does one job.', wrong: ['One of us does it all.', 'Nobody starts.'] },
  { emoji: '🏰', scene: 'We build a sandcastle together.', right: 'One digs, one pats, one decorates.', wrong: ['All of us only dig.', 'I build and others watch.'] },
  { emoji: '🍕', scene: 'We make a class pizza.', right: 'We share the jobs: dough, sauce, cheese.', wrong: ['I do the whole pizza.', 'We all spread sauce.'] },
  { emoji: '🎭', scene: 'We act out a short play.', right: 'Each of us gets a part.', wrong: ['Only one of us acts.', 'Nobody gets a part.'] },
];
// 1Cm.01: share what I found out in a few words.
const WORDS: Pick1[] = [
  { emoji: '🌈', scene: 'I saw a rainbow today. How do I tell my friends?', right: 'I saw a big rainbow.', wrong: ['Well, um, so first I woke up, and then, um, I had breakfast, and then we went out and, um...', 'Rainbow.'] },
  { emoji: '🐸', scene: 'I found a frog by the pond.', right: 'I found a green frog by the pond.', wrong: ['So there was a pond, and the pond was near, and the frog, well, it was a frog, and it sat, and...', 'Frog.'] },
  { emoji: '🌧️', scene: 'I learned that clouds make rain.', right: 'Clouds make the rain fall.', wrong: ['Clouds, and then, um, there is water, and, um, it is sort of up high, and then...', 'Rain.'] },
  { emoji: '🐜', scene: 'I watched ants carry crumbs.', right: 'Ants carry crumbs to their nest.', wrong: ['The ants were there, and then they did a thing, and the crumbs, um, were small, and...', 'Ants.'] },
];
// 1Cm.02: pick a way to share (poster, talk, drawing).
const WAYS: Pick1[] = [
  { emoji: '🐋', scene: 'I want to show how big a whale is.', right: 'Make a big drawing.', wrong: ['Whisper it to my shoes.', 'Keep it a secret.'] },
  { emoji: '🎤', scene: 'I want to tell the class about my trip.', right: 'Give a short talk.', wrong: ['Hide under the table.', 'Say nothing at all.'] },
  { emoji: '📋', scene: 'I want everyone to see my facts about owls.', right: 'Make a poster for the wall.', wrong: ['Put them in my pocket.', 'Tell only my bag.'] },
  { emoji: '🦋', scene: 'I want to show the colours of a butterfly.', right: 'Draw it with crayons.', wrong: ['Say "it is nice" once.', 'Keep it in my head.'] },
];

// Grade 2: drag sentences into two bins.
interface Sort2 { emoji: string; scene: string; a: string[]; b: string[] }

function twoBins(kind: 'whyListen' | 'kindFix' | 'order' | 'match', bank: Sort2[], bins: SortBin[], prompt: string, tip: string, noteOf: (s: Sort2) => string): Maker {
  return rng => {
    const s = pick(rng, bank);
    const order = shuffle(rng, [...s.a.map(x => [x, bins[0].id] as const), ...s.b.map(x => [x, bins[1].id] as const)]);
    return { kind, topic: s.scene, emoji: s.emoji, prompt, lines: [s.scene],
      items: order.map(([label], i) => ({ id: `c${i}`, label })), bins,
      correct: Object.fromEntries(order.map(([, bin], i) => [`c${i}`, bin])), tip, note: noteOf(s) };
  };
}

// 2Co.01: say why listening to others helps.
const LISTEN: Sort2[] = [
  { emoji: '👂', scene: 'Our group makes a poster.', a: ['We learn new ideas.', 'We know the plan.'], b: ['We talk over each other.', 'We miss the plan.'] },
  { emoji: '🧩', scene: 'Our team builds a puzzle.', a: ['We see where pieces go.', 'We get help fast.'], b: ['We repeat the same mistake.', 'We argue about pieces.'] },
  { emoji: '🎵', scene: 'Our class sings a song.', a: ['We start at the same time.', 'We hear the beat.'], b: ['We all sing different words.', 'We lose the tune.'] },
  { emoji: '🌱', scene: 'Our group plants a garden.', a: ['We learn where seeds go.', 'We share the work.'], b: ['We dig in the wrong place.', 'We do the same job twice.'] },
];
// 2Co.02: solve a team problem kindly.
const FIXES: Sort2[] = [
  { emoji: '🖍️', scene: 'Two friends want the same crayon.', a: ['We take turns.', 'We find a second crayon.'], b: ['We shout at each other.', 'We snatch it away.'] },
  { emoji: '🧱', scene: 'Our block tower fell down.', a: ['We say "never mind" and rebuild.', 'We ask who has an idea.'], b: ['We blame one friend.', 'We kick the blocks.'] },
  { emoji: '🗺️', scene: 'We disagree about where to go first.', a: ['We listen, then choose together.', 'We flip a coin fairly.'], b: ['I go alone and do not tell.', 'I say my way or nothing.'] },
  { emoji: '🎨', scene: 'Someone painted over my picture by mistake.', a: ['I say it kindly and we fix it.', 'We paint a new part together.'], b: ['I call them names.', 'I never speak to them again.'] },
];
// 2Cm.01: order ideas so others can follow.
const STEPS: Sort2[] = [
  { emoji: '🌱', scene: 'I explain how to plant a seed.', a: ['Dig a small hole.', 'Put the seed in.'], b: ['Cover it with soil.', 'Water it every day.'] },
  { emoji: '🥪', scene: 'I explain how to make a sandwich.', a: ['Get two slices of bread.', 'Spread the jam.'], b: ['Press the slices together.', 'Cut it in half.'] },
  { emoji: '🪥', scene: 'I explain how to brush my teeth.', a: ['Put paste on the brush.', 'Brush the front teeth.'], b: ['Spit out the foam.', 'Rinse and put the brush away.'] },
  { emoji: '🎒', scene: 'I explain how to get ready for school.', a: ['Wake up and get dressed.', 'Eat my breakfast.'], b: ['Put my books in my bag.', 'Walk to school.'] },
];
// 2Cm.02: match the message to the listener.
const LISTENERS: Sort2[] = [
  { emoji: '🗨️', scene: 'I tell about my day to two listeners.', a: ['Look, a big doggy! Woof woof!', 'Yum yum, we had apples!'], b: ['I learned about plants in class.', 'May I tell you about my project?'] },
  { emoji: '🗨️', scene: 'I ask for help from two listeners.', a: ['Can you hold my hand?', 'Come play, come play!'], b: ['Could you please help me with this?', 'Excuse me, I have a question.'] },
  { emoji: '🗨️', scene: 'I share my news with two listeners.', a: ['I got a new teddy bear!', 'The bunny hops, hop hop!'], b: ['I finished my reading book.', 'I would like to share my results.'] },
  { emoji: '🗨️', scene: 'I say hello to two listeners.', a: ['Hi hi, little one!', 'Wow, you are so tiny!'], b: ['Good morning, how are you?', 'Hello, nice to meet you.'] },
];

// Grade 3: tick the two lines that fit.
interface Tick3 { emoji: string; scene: string; good: string[]; bad: string[] }

function twoTicks(kind: 'plan' | 'polite' | 'facts' | 'summary', bank: Tick3[], prompt: string, tip: string): Maker {
  return rng => {
    const t = pick(rng, bank);
    const targets = shuffle(rng, t.good).slice(0, 2);
    return { kind, topic: t.scene, emoji: t.emoji, prompt, lines: [t.scene],
      options: shuffle(rng, [...targets, ...shuffle(rng, t.bad).slice(0, 2)]), targets, tip,
      note: `"${targets[0]}" and "${targets[1]}" are the two that fit.` };
  };
}

// 3Co.01: agree on a plan together.
const PLANS: Tick3[] = [
  { emoji: '🎪', scene: 'Our team must choose a class show.', good: ['Let us list every idea and vote.', 'We could mix two ideas, then pick.'], bad: ['I am doing it my way.', 'Whatever, I do not mind.'] },
  { emoji: '🗂️', scene: 'We plan a poster on recycling.', good: ['Each person says one idea, then we choose.', 'Let us agree who does which part.'], bad: ['I will just do it alone.', 'You pick, I will not help.'] },
  { emoji: '🚌', scene: 'We plan a class trip day.', good: ['Let us share our wishes and find the best fit.', 'We can compromise on the places.'], bad: ['Only my place counts.', 'I will not decide anything.'] },
  { emoji: '🌳', scene: 'We plan a school tree day.', good: ['We check the plan with everyone.', 'We agree on a time that works.'], bad: ['I change the plan without telling.', 'I walk off when we disagree.'] },
];
// 3Co.02: give and accept ideas politely.
const POLITE: Tick3[] = [
  { emoji: '💬', scene: 'A teammate has a new idea.', good: ['Thanks, that is a good point.', 'Could we try your idea too?'], bad: ['That idea is silly.', 'No, mine is the best.'] },
  { emoji: '💬', scene: 'I have an idea for our project.', good: ['May I suggest something?', 'What do you think of this idea?'], bad: ['Do it my way.', 'You have not got a clue.'] },
  { emoji: '💬', scene: 'My friend does not like my idea.', good: ['Okay, thank you for telling me.', 'Can you show me a better one?'], bad: ['Then I am leaving.', 'You are being mean.'] },
  { emoji: '💬', scene: 'We have two different ideas.', good: ['Let us try both and see.', 'Your idea helps mine, thank you.'], bad: ['Mine only, no way.', 'Ideas are a waste of time.'] },
];
// 3Cm.01: use facts to support what I say.
const FACTS: Tick3[] = [
  { emoji: '🌿', scene: 'I say: "Our school should have a garden."', good: ['Plants help clean the air.', 'Gardens give food to eat.'], bad: ['Everyone just knows it is cool.', 'I really, really want one.'] },
  { emoji: '🚲', scene: 'I say: "We should cycle to school."', good: ['Bikes make no smoke.', 'Cycling keeps our bodies strong.'], bad: ['My bike is my favourite.', 'It is just the best thing ever.'] },
  { emoji: '📚', scene: 'I say: "We need a bigger library."', good: ['Twenty pupils wait for each book.', 'Reading helps us learn new words.'], bad: ['Books are amazing, obviously.', 'I like it when it is big.'] },
  { emoji: '💧', scene: 'I say: "We must save water."', good: ['Clean water is limited.', 'A dripping tap wastes water all day.'], bad: ['Water is the greatest.', 'I just feel it is right.'] },
];
// 3Cm.02: give a short, clear summary.
const SUMMARIES: Tick3[] = [
  { emoji: '🐸', scene: 'Frogs start as eggs. The eggs become tadpoles that swim. The tadpoles grow legs and lungs. Then they hop onto land as frogs. Which two lines make the best short summary?', good: ['Frogs begin as eggs.', 'Tadpoles grow into frogs.'], bad: ['Tadpoles swim in a pond.', 'Frogs like to hop a lot.'] },
  { emoji: '🌳', scene: 'A seed sprouts roots and a shoot. The shoot grows leaves in the sun. The tree grows taller each year. Then it makes new seeds. Which two lines make the best short summary?', good: ['A seed grows into a tree.', 'The tree makes new seeds.'], bad: ['Leaves are green in the sun.', 'The shoot is small.'] },
  { emoji: '💧', scene: 'The sun warms the sea. Water rises as vapour. High up, it cools into clouds. Later the water falls as rain. Which two lines make the best short summary?', good: ['Water rises, then forms clouds.', 'The water returns as rain.'], bad: ['The sea is very big.', 'Clouds can look like animals.'] },
  { emoji: '🐝', scene: 'Bees visit flowers for nectar. Pollen sticks to their legs. They carry pollen to other flowers. The flowers can then make fruit. Which two lines make the best short summary?', good: ['Bees carry pollen between flowers.', 'This helps flowers make fruit.'], bad: ['Bees have yellow stripes.', 'Flowers smell sweet.'] },
];

const MAKERS: Record<Stage, Maker[]> = {
  1: [
    oneCard('turns', TURNS, 'What can I do?', 'Take turns, and listen until a friend finishes.'),
    oneCard('jobs', JOBS, 'What is the best team plan?', 'A team works best when each person has a job.'),
    oneCard('words', WORDS, 'Which one says it in a few words?', 'A few clear words are easy for friends to follow.'),
    oneCard('way', WAYS, 'Which way is best to share?', 'Pick the way that fits what you want to show.'),
  ],
  2: [
    twoBins('whyListen', LISTEN, [{ id: 'listen', label: 'We listen', emoji: '👂' }, { id: 'noListen', label: 'We do not listen', emoji: '🙉' }],
      'Drag each sentence: what happens when we listen, and when we do not?', 'When we listen, we learn and work well together.',
      s => `When we listen: "${s.a[0]}" and "${s.a[1]}". When we do not: "${s.b[0]}" and "${s.b[1]}".`),
    twoBins('kindFix', FIXES, [{ id: 'kind', label: 'Kind way', emoji: '💗' }, { id: 'unkind', label: 'Try another way', emoji: '🔄' }],
      'Drag each sentence: a kind way, or try another way?', 'A kind fix keeps everyone feeling safe and happy.',
      s => `"${s.a[0]}" and "${s.a[1]}" solve it kindly. We can try another way for "${s.b[0].replace(/\.$/, '')}" and "${s.b[1].replace(/\.$/, '')}".`),
    twoBins('order', STEPS, [{ id: 'first', label: 'Say first', emoji: '1️⃣' }, { id: 'last', label: 'Say last', emoji: '🏁' }],
      'Drag each step: say it first, or say it last?', 'Order ideas so a listener can follow them one by one.',
      s => `First: "${s.a[0]}" and "${s.a[1]}". Last: "${s.b[0]}" and "${s.b[1]}".`),
    twoBins('match', LISTENERS, [{ id: 'little', label: 'Little child', emoji: '👶' }, { id: 'teacher', label: 'Teacher', emoji: '🧑‍🏫' }],
      'Drag each message to the listener it fits.', 'Match your words to who is listening.',
      s => `"${s.a[0]}" and "${s.a[1]}" fit a little child. "${s.b[0]}" and "${s.b[1]}" fit a teacher.`),
  ],
  3: [
    twoTicks('plan', PLANS, 'Tap the 2 lines that help us agree.', 'Agreeing means everyone shares and then we choose together.'),
    twoTicks('polite', POLITE, 'Tap the 2 polite things to say.', 'Polite words respect a friend, even when we disagree.'),
    twoTicks('facts', FACTS, 'Tap the 2 facts that support it.', 'A fact can be checked. It is not just a feeling.'),
    twoTicks('summary', SUMMARIES, 'Tap the 2 lines for the summary.', 'A summary keeps the big points and leaves out small details.'),
  ],
} as Record<Stage, Maker[]>;

const keyOf = (x: Made) => `${x.kind}|${x.topic}|${'target' in x ? x.target : 'targets' in x ? [...x.targets].sort().join('|') : x.items.map(i => i.label).sort().join('|')}`;

function generateQuestions(stage: Stage, count: number, rng: Rng): TeamQuestion[] {
  const seen: string[] = [];
  return Array.from({ length: count }, (_, i) => {
    const q = drawFresh(seen, () => pick(rng, MAKERS[stage])(rng), keyOf);
    return { ...q, id: `tu${stage}-${i}` } as TeamQuestion;
  });
}

/** Explore: two pop-up pages per grade, with its own words (never the Challenge bank). `short` shows, `long` is read aloud. */
export interface Line { short: string; long: string }
export interface Explore1 {
  turns: { tab: string; intro: Line; waiting: string; done: Line; friends: (Line & { id: 'girl' | 'boy' | 'baby'; name: string })[] };
  share: { tab: string; intro: Line; ways: (Line & { id: 'draw' | 'talk' | 'poster'; name: string })[] };
}
export interface Explore2 {
  listen: {
    tab: string; intro: Line; needWho: Line; needVoice: Line;
    who: { id: 'baby' | 'teacher'; name: string }[];
    voices: { id: 'playful' | 'polite'; name: string; words: string }[];
    /** reactions[listener][voice] */
    reactions: (Line & { mood: 'happy' | 'hmm' })[][];
  };
  bridge: { tab: string; intro: Line; done: Line; ways: (Line & { id: 'all' | 'turns'; name: string })[] };
}
export interface Explore3 {
  plan: { tab: string; intro: Line; off: Line; done: Line; poster: string; ideas: (Line & { id: 'girl' | 'boy' | 'baby'; name: string })[] };
  garden: { tab: string; intro: Line; back: string; asks: [string, string, string]; words: { id: 'air' | 'food' | 'want' | 'cool'; name: string; long: string }[] };
}
export interface ExploreAll { 1: Explore1; 2: Explore2; 3: Explore3 }

const say = (short: string, long: string): Line => ({ short, long });

export const EXPLORE: ExploreAll = {
  1: {
    turns: { tab: 'Pass the star', intro: say('Pass the star.', 'Tap a friend to give them the star. Watch the poster.'),
      waiting: 'The others are waiting with their things.', done: say('Our poster!', 'Everyone had a turn and a job. We made it together.'),
      friends: [
        { id: 'girl', name: 'Mia', ...say('Mia draws the sun.', 'I will draw the sun.') },
        { id: 'boy', name: 'Leo', ...say('Leo cuts the tree.', 'I will cut the paper tree.') },
        { id: 'baby', name: 'Pia', ...say('Pia glues a flower.', 'I will glue the flower.') },
      ] },
    share: { tab: 'Share it', intro: say('Share your frog.', 'Kai found a frog. Tap a way to share it.'), ways: [
      { id: 'draw', name: 'draw', ...say('A big drawing!', 'A drawing shows how the frog looks.') },
      { id: 'talk', name: 'talk', ...say('A short talk!', 'A short talk tells what the frog did.') },
      { id: 'poster', name: 'poster', ...say('On the wall!', 'A poster stays on the wall, so friends can look again.') },
    ] },
  },
  2: {
    listen: { tab: 'Who listens?', intro: say('Tell about the bus.', 'Tap who listens. Then tap a voice. Watch the face.'),
      needWho: say('Who listens?', 'Now tap who is listening.'), needVoice: say('Pick a voice.', 'Now tap how you say it.'),
      who: [{ id: 'baby', name: 'little brother' }, { id: 'teacher', name: 'teacher' }],
      voices: [{ id: 'playful', name: 'playful', words: 'Look, a big red bus! Beep beep!' }, { id: 'polite', name: 'polite', words: 'May I show you my bus, please?' }],
      reactions: [
        [{ mood: 'happy', ...say('Hee hee!', 'Your little brother giggles and claps.') }, { mood: 'hmm', ...say('Hm?', 'Your little brother tilts his head.') }],
        [{ mood: 'hmm', ...say('Oh!', 'Your teacher looks up, a little surprised.') }, { mood: 'happy', ...say('Of course.', 'Your teacher smiles and bends to look.') }],
      ] },
    bridge: { tab: 'The bridge', intro: say('Build a bridge.', 'The duck wants to cross. Tap how the friends talk, and watch.'),
      done: say('Over we go!', 'One friend talks, the others listen. The bridge is ready and the duck walks across.'),
      ways: [
        { id: 'all', name: 'all talk', ...say('Splash!', 'Everyone talks at once. The blocks do not fit, and splash.') },
        { id: 'turns', name: 'take turns', ...say('Listen…', 'One talks, the others listen. Watch the bridge.') },
      ] },
  },
  3: {
    plan: { tab: 'Our plan', intro: say('Build our plan.', 'Tap a friend to hear their idea and add it to the poster.'),
      off: say('Off the board.', 'You took the idea off. Tap again to put it back.'),
      done: say('Our plan!', 'Three ideas, one plan. We all agreed.'), poster: 'Save water',
      ideas: [
        { id: 'girl', name: 'Mia', ...say('Thanks, Mia!', 'Thanks, Mia! A water drop is a good point.') },
        { id: 'boy', name: 'Leo', ...say('Thanks, Leo!', 'Thank you, Leo. Could we make three short tips?') },
        { id: 'baby', name: 'Pia', ...say('Thanks, Pia!', 'Nice idea, Pia. We agree on a bright blue title.') },
      ] },
    garden: { tab: 'Ask for it', intro: say('We want a garden.', 'Tap what you say to the head teacher, and watch.'),
      back: 'You took those words back.', asks: ['Tell me more.', 'I can see it.', 'Now that is a plan!'],
      words: [
        { id: 'air', name: 'clean air', long: 'Plants help clean the air.' },
        { id: 'food', name: 'grows food', long: 'A garden gives us food to eat.' },
        { id: 'want', name: 'I want it!', long: 'I really, really want a garden.' },
        { id: 'cool', name: 'it is cool', long: 'Everyone just knows it is cool.' },
      ] },
  },
};

export const teamUpPack: ContentPack<TeamQuestion, TeamAnswer> & { explore: typeof EXPLORE } = {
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
