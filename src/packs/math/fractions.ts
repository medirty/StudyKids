import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, randInt, shuffle } from '../../core/rng';
import { DENOMINATORS, fractionWords } from '../../toys/math/fractions/words';

/** Colour n slices of a pizza that is cut into `den` equal parts. */
export type PizzaQuestion = Question & { kind?: 'pizza'; num: number; den: number; target: number };
/** Pick the right answer from a short list. `tip` is a soft nudge, `note` the explanation. */
export type QuizQuestion = Question & { kind: 'quiz'; target: string; options: string[]; tip: string; note: string };
export type FractionQuestion = PizzaQuestion | QuizQuestion;
export type FractionResponse = number | string | null;

export const isQuiz = (q: FractionQuestion): q is QuizQuestion => q.kind === 'quiz';

// ---- fraction helpers ----
type Frac = readonly [number, number];
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;
const fr = ([n, d]: Frac) => (d === 1 ? String(n) : `${n}/${d}`);
const reduced = ([n, d]: Frac): Frac => { const g = gcd(n, d); return [n / g, d / g]; };
const sameValue = (a: Frac, b: Frac) => a[0] * b[1] === a[1] * b[0];
const mixed = (w: number, r: number, d: number) => `${w} ${r}/${d}`;
const properFracs = (dens: number[]): Frac[] => dens.flatMap(d => Array.from({ length: d - 1 }, (_, i) => [i + 1, d] as Frac));

// ---- spoken text: "3/4" -> "three quarters", symbols -> words ----
const sayFrac = (n: number, d: number) => (DENOMINATORS.includes(d) && n <= 10 ? fractionWords(n, d) : `${n} over ${d}`);
export function spokenize(text: string): string {
  return text
    .replace(/\?\/(\d+)/g, 'something over $1')
    .replace(/(\d+) (\d+)\/(\d+)/g, (_m, w: string, n: string, d: string) => `${w} and ${sayFrac(+n, +d)}`)
    .replace(/(\d+)\/(\d+)/g, (_m, n: string, d: string) => sayFrac(+n, +d))
    .replace(/ − /g, ' minus ').replace(/ \+ /g, ' plus ').replace(/ × /g, ' times ')
    .replace(/ ÷ /g, ' divided by ').replace(/ = /g, ' equals ');
}

// ---- quiz builders ----
type Maker = (rng: Rng) => Omit<QuizQuestion, 'id'>;

function quiz(rng: Rng, prompt: string, answer: string, wrong: string[], tip: string, note: string): Omit<QuizQuestion, 'id'> {
  const others = shuffle(rng, [...new Set(wrong)].filter(w => w !== answer)).slice(0, 3);
  const spoken = spokenize(prompt);
  return { kind: 'quiz', prompt, spoken: spoken === prompt ? undefined : spoken, target: answer, options: shuffle(rng, [answer, ...others]), tip, note };
}

/** Fraction answer. Wrong choices that have the same value as the answer are dropped, unless sameOk. */
function fracQuiz(rng: Rng, prompt: string, ans: Frac, wrong: Frac[], tip: string, note: string, opts: { show?: (f: Frac) => string; sameOk?: boolean } = {}) {
  const show = opts.show ?? fr;
  const fillers: Frac[] = [[ans[0] + 1, ans[1]], [ans[0], ans[1] + 1], [ans[0] + 2, ans[1]], [ans[1], Math.max(ans[0], 1)], [ans[0], ans[1] * 2]];
  const pool = [...wrong, ...fillers].filter(f => f[1] > 0 && f[0] >= 0 && Number.isInteger(f[0]) && Number.isInteger(f[1]) && (opts.sameOk || !sameValue(f, ans)));
  return quiz(rng, prompt, show(ans), pool.map(show), tip, note);
}

function numQuiz(rng: Rng, prompt: string, ans: number, wrong: number[], tip: string, note: string) {
  const pool = [...new Set([...wrong, ans + 1, ans - 1, ans + 2, ans * 2, ans + 10])].filter(w => Number.isInteger(w) && w > 0 && w !== ans);
  return quiz(rng, prompt, String(ans), pool.map(String), tip, note);
}

const FOODS = ['pizza', 'cake', 'pie', 'pancake', 'chocolate bar', 'pear'];
const NAMES = ['Tom', 'Ana', 'Mia', 'Sam', 'Lina', 'Omar'];
const THINGS = ['marbles', 'sweets', 'stickers', 'beads', 'buttons', 'shells'];
const COLOURS = ['red', 'blue', 'green', 'yellow'];
const STRIPS = ['ribbon', 'rope', 'stick', 'paper strip'];

// ---- stage 1-2: equal parts, names, halves and quarters ----
const equalParts = (parts: 2 | 4): Maker => rng => {
  const food = pick(rng, FOODS), name = pick(rng, NAMES);
  const word = parts === 2 ? 'two' : 'four';
  const good = `${word[0].toUpperCase()}${word.slice(1)} parts the same size`;
  const wrong = [
    parts === 2 ? 'Two parts, one bigger than the other' : 'Four parts, some bigger than others',
    'Three parts the same size',
    parts === 2 ? 'Four parts the same size' : 'Two parts the same size',
  ];
  return quiz(rng, `${name} cuts a ${food} into ${parts === 2 ? 'halves' : 'quarters'}. Which cut did ${name} make?`, good, wrong,
    `${parts === 2 ? 'Halves' : 'Quarters'} are parts that are all the same size.`,
    `${parts === 2 ? 'Halves are two' : 'Quarters are four'} equal parts. Equal means the same size.`);
};

const partName = (parts: 2 | 4): Maker => rng => {
  const food = pick(rng, FOODS), name = pick(rng, NAMES);
  const good = parts === 2 ? 'A half' : 'A quarter';
  const wrong = (parts === 2 ? ['A quarter', 'A third', 'A whole'] : ['A half', 'A third', 'A whole']);
  return quiz(rng, `${name} cuts a ${food} into ${parts} equal parts. What do we call one part?`, good, wrong,
    `Count the equal parts. Then think of its name.`,
    `${parts} equal parts: one part is ${good.toLowerCase()}.`);
};

/** "What is half of 8?" k is how many parts each group holds. */
const ofMaker = (label: string, num: number, den: number, kMin: number, kMax: number): Maker => rng => {
  const k = randInt(rng, kMin, kMax);
  const n = k * den, ans = k * num;
  return numQuiz(rng, `What is ${label} of ${n}?`, ans, [n, n - ans, k],
    num === 1 ? 'Share the number into equal groups. Each group is one part.' : 'Find one part first. Then take the number of parts you need.',
    `${n} ÷ ${den} = ${k}${num > 1 ? `, and ${k} × ${num} = ${ans}` : ''}.`);
};

const halvesToWholes: Maker = rng => {
  const k = randInt(rng, 1, 5);
  return numQuiz(rng, `How many wholes do ${2 * k} halves make?`, k, [2 * k], 'Two halves make one whole.', `Two halves make one whole, so ${2 * k} halves make ${k}.`);
};
const wholesToHalves: Maker = rng => {
  const k = randInt(rng, 1, 5);
  return numQuiz(rng, `How many halves are in ${k} wholes?`, 2 * k, [k], 'Every whole has two halves.', `Every whole has 2 halves, so ${k} wholes have ${2 * k} halves.`);
};
const fixedCount = (prompt: string, ans: number, tip: string, note: string): Maker => rng => numQuiz(rng, prompt, ans, [], tip, note);
const wholesToQuarters: Maker = rng => {
  const k = randInt(rng, 1, 3);
  return numQuiz(rng, `How many quarters are in ${k} ${k === 1 ? 'whole' : 'wholes'}?`, 4 * k, [2 * k, k], 'Every whole has four quarters.', `Every whole has 4 quarters, so ${k} ${k === 1 ? 'whole has' : 'wholes have'} ${4 * k}.`);
};
const wholesInHalves: Maker = rng => {
  const k = randInt(rng, 2, 6);
  return numQuiz(rng, `How many halves are in ${k} wholes?`, 2 * k, [k], 'Every whole has two halves.', `Every whole has 2 halves, so ${k} wholes have ${2 * k} halves.`);
};

const stripPart: Maker = rng => {
  const thing = pick(rng, STRIPS), d = pick(rng, [2, 4]);
  return fracQuiz(rng, `Cut a ${thing} into ${d} equal parts. What fraction of the ${thing} is one part?`, [1, d],
    [[1, d === 2 ? 4 : 2], [1, 3], [2, d]], 'One part out of all the equal parts.', `${d} equal parts, so one part is 1/${d}.`);
};

// ---- equivalence ----
/** a/b is the same as (a*k)/(b*k). Forward asks for the big one, reverse for the small one. */
const equivMaker = (pairs: [number, number, number][], reverse: boolean): Maker => rng => {
  const [a, b, k] = pick(rng, pairs);
  const small: Frac = [a, b], big: Frac = [a * k, b * k];
  const [shown, ans] = reverse ? [big, small] : [small, big];
  return fracQuiz(rng, `Which fraction is the same as ${fr(shown)}?`, ans,
    [[a, b * k], [a * k, b], [a * k + 1, b * k], [a + 1, b]],
    'Equal fractions show the same amount. Multiply or divide the top and bottom by the same number.',
    `${fr(small)} = ${fr(big)}. We multiply the top and bottom by ${k}.`);
};
const fixedEquiv = (shown: Frac, ans: Frac): Maker => rng =>
  fracQuiz(rng, `Which fraction is the same as ${fr(shown)}?`, ans, [[1, 4], [1, 3], [3, 4]],
    'Equal fractions show the same amount.', `${fr(shown)} and ${fr(ans)} show the same amount.`);

/** a/b = ?/(b*k) */
const missingTop = (pairs: [number, number, number][]): Maker => rng => {
  const [a, b, k] = pick(rng, pairs);
  return numQuiz(rng, `${fr([a, b])} = ?/${b * k}`, a * k, [a, b, a + k], 'Multiply the top and bottom by the same number.', `${b} × ${k} = ${b * k}, so ${a} × ${k} = ${a * k}. ${fr([a, b])} = ${fr([a * k, b * k])}.`);
};

// ---- ordering ----
const orderMaker = (pools: Frac[][]): Maker => rng => {
  const chosen: Frac[] = [];
  for (const f of shuffle(rng, pick(rng, pools))) {
    if (!chosen.some(c => sameValue(c, f))) chosen.push(f);
    if (chosen.length === 3) break;
  }
  const big = rng() < 0.5;
  const sorted = [...chosen].sort((x, y) => x[0] * y[1] - y[0] * x[1]);
  const ans = big ? sorted[2] : sorted[0];
  return quiz(rng, `Which is the ${big ? 'biggest' : 'smallest'}: ${chosen.map(fr).join(', ')}?`, fr(ans),
    chosen.filter(f => f !== ans).map(fr),
    big ? 'Think about which one is the most of the whole.' : 'Think about which one is the least of the whole.',
    `From smallest to biggest: ${sorted.map(fr).join(', ')}.`);
};

// ---- stage 3: parts of a whole, sets, sharing ----
const bigSmall: Maker = rng => {
  const food = pick(rng, FOODS);
  const [a, b] = shuffle(rng, NAMES);
  return quiz(rng, `${a} eats half of a big ${food}. ${b} eats half of a small ${food}. Who eats more?`, a,
    [b, 'They eat the same'], 'A half of a bigger whole is a bigger part.', `Half of a big ${food} is more than half of a small ${food}.`);
};
const ofSet = (dens: number[]): Maker => rng => {
  const d = pick(rng, dens), n = randInt(rng, 1, d - 1);
  const thing = pick(rng, THINGS), colour = pick(rng, COLOURS);
  return fracQuiz(rng, `A bag has ${d} ${thing}. ${n} of them ${n === 1 ? 'is' : 'are'} ${colour}. What fraction of the ${thing} are ${colour}?`, [n, d],
    [[d - n, d], [n, d + 1], [d, n]], 'The bottom number is all of the group. The top number is the part we want.', `${n} of the ${d} are ${colour}, so ${n}/${d} are ${colour}.`);
};
const shareOne = (dens: number[]): Maker => rng => {
  const food = pick(rng, FOODS), d = pick(rng, dens);
  return fracQuiz(rng, `Share 1 ${food} equally between ${d} friends. How much does each friend get?`, [1, d],
    [[d, 1], [1, d + 1], [d - 1, d]], 'Cut it into equal parts, one for each friend.', `1 ÷ ${d} = 1/${d}. Each friend gets one part out of ${d}.`);
};
const unitOf = (dens: number[], kMax: number): Maker => rng => {
  const d = pick(rng, dens), k = randInt(rng, 2, Math.min(kMax, Math.floor(100 / d)));
  return numQuiz(rng, `What is 1/${d} of ${d * k}?`, k, [d, d * k - 1, d + k], 'Share the number into equal groups. One group is the answer.', `${d * k} ÷ ${d} = ${k}, so 1/${d} of ${d * k} is ${k}.`);
};
const sameDen = (dens: number[], sub: boolean, fromWhole = false): Maker => rng => {
  const d = pick(rng, dens);
  if (fromWhole) {
    const b = randInt(rng, 1, d - 1);
    return fracQuiz(rng, `What is 1 − ${fr([b, d])}?`, [d - b, d], [[b, d], [d - b, 1], [d - b, 2 * d]],
      'One whole is all the parts. Take some away.', `1 whole = ${d}/${d}. ${d} − ${b} = ${d - b}, so the answer is ${fr([d - b, d])}.`);
  }
  const a = sub ? randInt(rng, 2, d - 1) : randInt(rng, 1, d - 2);
  const b = sub ? randInt(rng, 1, a - 1) : randInt(rng, 1, d - 1 - a);
  const top = sub ? a - b : a + b;
  return fracQuiz(rng, `What is ${fr([a, d])} ${sub ? '−' : '+'} ${fr([b, d])}?`, [top, d],
    [[top, 2 * d], [top + 1, d], [top - 1, d], [sub ? a + b : Math.abs(a - b), d]],
    'The parts are the same size. Change only the top number. Keep the bottom number the same.',
    `${a} ${sub ? '−' : '+'} ${b} = ${top}. The parts stay the same size, so the answer is ${fr([top, d])}.`);
};

// ---- stage 4 ----
const partsSize: Maker = rng => {
  const food = pick(rng, FOODS), pair = shuffle(rng, [2, 3, 4, 5, 6, 8, 10]).slice(0, 2).sort((x, y) => x - y);
  const [a, b] = pair;
  return quiz(rng, `Two ${food}s are the same size. One is cut into ${a} equal parts, the other into ${b} equal parts. Which has bigger parts?`,
    `The one cut into ${a}`, [`The one cut into ${b}`, 'They are the same'],
    'The more parts we cut, the smaller each part is.', `Cutting into ${b} parts makes smaller parts than cutting into ${a}.`);
};
const shareMany: Maker = rng => {
  const food = pick(rng, FOODS), name = pick(rng, ['children', 'friends']);
  const [n, d] = rng() < 0.35 ? [3, 4] : [1, pick(rng, [2, 3, 4, 5, 6, 8, 10])];
  return fracQuiz(rng, `Share ${n} ${food}${n > 1 ? 's' : ''} equally between ${d} ${name}. How much does each get?`, [n, d],
    [[d, n], [n, d + 1], [d - n, d]], 'Each one gets an equal part. Think of the top number as what we share.', `${n} ÷ ${d} = ${fr([n, d])}. Each one gets ${fr([n, d])}.`);
};
const EQ_4: [number, number, number][] = [];
for (const b of [2, 3, 4, 5, 6]) for (let a = 1; a < b; a++) if (gcd(a, b) === 1) for (const k of [2, 3, 4]) if (b * k <= 12) EQ_4.push([a, b, k]);

// ---- stage 5 ----
const shareFrac = (denPool: number[]): Maker => rng => {
  let a = 0, b = 0;
  do { b = pick(rng, denPool); a = randInt(rng, 1, Math.min(b - 1, 9)); } while (gcd(a, b) !== 1);
  return fracQuiz(rng, `Write ${a} ÷ ${b} as a fraction.`, [a, b], [[b, a], [a, b + 1], [a + 1, b]],
    'The number you divide goes on top. The number you divide by goes on the bottom.', `${a} ÷ ${b} = ${fr([a, b])}.`);
};
const properOf = (dens: number[], improper: boolean): Maker => rng => {
  const b = pick(rng, dens), k = randInt(rng, 2, 8);
  const a = improper ? randInt(rng, b + 1, 2 * b - 1) : randInt(rng, 2, b - 1);
  return numQuiz(rng, `What is ${fr([a, b])} of ${b * k}?`, a * k, [k, b * k, (b - a) * k, a + k],
    'Find one part first. Then take the number of parts you need.', `${b * k} ÷ ${b} = ${k}, and ${k} × ${a} = ${a * k}.`);
};
const toMixed: Maker = rng => {
  const d = pick(rng, [2, 3, 4, 5, 8, 10]), w = randInt(rng, 1, 4), r = randInt(rng, 1, d - 1);
  const n = w * d + r;
  return quiz(rng, `Write ${fr([n, d])} as a mixed number.`, mixed(w, r, d),
    [mixed(w + 1, r, d), mixed(w, d - r, d), mixed(w, r + 1, d), mixed(r, w, d)],
    'Find how many whole ones fit in. The rest is a fraction.', `${n} ÷ ${d} = ${w} remainder ${r}, so ${fr([n, d])} = ${mixed(w, r, d)}.`);
};
const toImproper: Maker = rng => {
  const d = pick(rng, [2, 3, 4, 5, 8, 10]), w = randInt(rng, 1, 4), r = randInt(rng, 1, d - 1);
  const n = w * d + r;
  return fracQuiz(rng, `Write ${mixed(w, r, d)} as an improper fraction.`, [n, d], [[w * r + d, d], [n, w + d], [n + d, d], [n - d, d]],
    'Turn each whole into parts. Then add the extra parts.', `${w} × ${d} = ${w * d}, and ${w * d} + ${r} = ${n}, so ${mixed(w, r, d)} = ${fr([n, d])}.`);
};
const unitTimes: Maker = rng => {
  let b = 0, n = 0;
  do { b = pick(rng, [3, 4, 5, 6, 8, 10]); n = randInt(rng, 2, b - 1); } while (gcd(n, b) !== 1);
  return fracQuiz(rng, `What is 1/${b} × ${n}?`, [n, b], [[1, b * n], [n, b * n], [b, n]],
    'Multiply the top number. The parts stay the same size.', `${n} lots of 1/${b} make ${fr([n, b])}.`);
};
const unitDivide: Maker = rng => {
  const b = pick(rng, [2, 3, 4, 5]), n = randInt(rng, 2, 5);
  return fracQuiz(rng, `What is 1/${b} ÷ ${n}?`, [1, b * n], [[n, b], [1, b + n], [1, b]],
    'Sharing a part into more parts makes each part smaller.', `Cut each 1/${b} into ${n} parts. ${b} × ${n} = ${b * n}, so we get ${fr([1, b * n])}.`);
};

/** Add or take away fractions. Answer is between 0 and 1. In simplest form only if wanted; coprime keeps grade 5 easy. */
const addSubMaker = (dpairs: [number, number][], simplest: boolean): Maker => rng => {
  for (let t = 0; t < 500; t++) {
    const [b, d] = pick(rng, dpairs);
    const a = randInt(rng, 1, b - 1), c = randInt(rng, 1, d - 1);
    const add = rng() < 0.5, L = lcm(b, d);
    const x = a * (L / b), y = c * (L / d), top = add ? x + y : x - y;
    if (top <= 0 || top >= L) continue;
    const ans = reduced([top, L]);
    if (!simplest && ans[0] !== top) continue;
    const op = add ? '+' : '−';
    const wrong: Frac[] = [add ? [a + c, b + d] : [Math.max(1, Math.abs(a - c)), Math.max(b, d)], [ans[0] + 1, ans[1]], [ans[0], ans[1] + 1], [ans[1] - ans[0], ans[1]]];
    const same = b === d;
    return fracQuiz(rng, `What is ${fr([a, b])} ${op} ${fr([c, d])}?${simplest ? ' Give the answer in its simplest form.' : ''}`, ans, wrong,
      same ? 'The parts are the same size. Change only the top number.' : 'Make the bottom numbers the same first. Then add or take away the tops.',
      (same ? `Same bottom number: ${a} ${op} ${c} = ${top}, so ${fr([top, L])}` : `${fr([a, b])} = ${fr([x, L])} and ${fr([c, d])} = ${fr([y, L])}. ${x} ${op} ${y} = ${top}, so ${fr([top, L])}`)
      + (ans[1] !== L ? ` = ${fr(ans)}.` : '.'));
  }
  throw new Error('addSubMaker: no question found');
};
const ADD_SUB_5: [number, number][] = [[2, 4], [4, 2], [2, 8], [4, 8], [8, 4], [3, 6], [6, 3], [5, 10], [10, 5], [2, 10], [2, 6], [5, 5], [8, 8], [10, 10], [6, 6]];
const ADD_SUB_6: [number, number][] = [[2, 3], [3, 2], [2, 5], [3, 4], [4, 3], [3, 5], [5, 3], [4, 5], [5, 4], [5, 6], [3, 8], [6, 6], [8, 8]];

// ---- stage 6 ----
const divideImproper: Maker = rng => {
  let a = 0, b = 0;
  do { b = pick(rng, [2, 3, 4, 5, 6, 7, 8]); a = randInt(rng, b + 1, 2 * b + 3); } while (gcd(a, b) !== 1);
  return fracQuiz(rng, `Write ${a} ÷ ${b} as a fraction.`, [a, b], [[b, a], [a, b + 1], [a - b, b]],
    'The number you divide goes on top. The number you divide by goes on the bottom.', `${a} ÷ ${b} = ${fr([a, b])}. It is more than one whole, so it is an improper fraction.`);
};
const simplest: Maker = rng => {
  let p = 0, q = 0, k = 0;
  do { q = randInt(rng, 3, 12); p = randInt(rng, 1, q - 1); k = randInt(rng, 2, 6); } while (gcd(p, q) !== 1);
  const partial: Frac[] = [2, 3, 4, 5, 6].filter(g => k % g === 0 && g < k).map(g => [p * (k / g), q * (k / g)] as Frac);
  return fracQuiz(rng, `Write ${fr([p * k, q * k])} in its simplest form.`, [p, q], [...partial, [p, q + 1], [p + 1, q], [q, p]],
    'Find the biggest number that goes into both the top and the bottom.', `Divide the top and bottom by ${k}: ${fr([p * k, q * k])} = ${fr([p, q])}.`, { sameOk: true });
};
const timesDivide = (div: boolean): Maker => rng => {
  const b = pick(rng, [3, 4, 5, 6, 8]), a = randInt(rng, 1, b - 1), n = randInt(rng, 2, 6);
  const raw: Frac = div ? [a, b * n] : [a * n, b], ans = reduced(raw);
  const wrong: Frac[] = div ? [[a * n, b], [a, b + n], [a + n, b]] : [[a, b * n], [a + n, b], [a * n, b * n]];
  const tail = fr(ans) !== fr(raw) ? ` = ${fr(ans)}` : '';
  return fracQuiz(rng, `What is ${fr([a, b])} ${div ? '÷' : '×'} ${n}? Give the answer in its simplest form.`, ans, wrong,
    div ? 'Sharing into more parts makes the parts smaller. Change the bottom number.' : 'Multiply the top number. The parts stay the same size.',
    div ? `${b} × ${n} = ${b * n}, so ${fr([a, b])} ÷ ${n} = ${fr(raw)}${tail}.` : `${a} × ${n} = ${a * n}, so ${fr([a, b])} × ${n} = ${fr(raw)}${tail}.`);
};

// ---- makers per grade ----
const EQ_3: [number, number, number][] = [[1, 2, 2], [1, 2, 5], [1, 5, 2], [2, 5, 2], [3, 5, 2]];
const ORDER_3 = [4, 5, 8, 10].map(d => properFracs([d]));
const UNITS = [[1, 2], [1, 3], [1, 4], [1, 5], [1, 8], [1, 10]] as Frac[];
const OF_5 = [3, 4, 5, 6, 8, 10];

const QUIZ: Record<Stage, Maker[]> = {
  1: [equalParts(2), partName(2), ofMaker('half', 1, 2, 1, 10), ofMaker('half', 1, 2, 1, 10), halvesToWholes, wholesToHalves],
  2: [equalParts(4), equalParts(2), partName(4), stripPart,
    ofMaker('half', 1, 2, 1, 20), ofMaker('a quarter', 1, 4, 1, 10), ofMaker('three quarters', 3, 4, 1, 10),
    orderMaker([[[1, 4], [1, 2], [3, 4], [1, 1]]]),
    fixedCount('How many quarters make 1 whole?', 4, 'Every whole has four quarters.', 'A whole cut into 4 equal parts has 4 quarters.'),
    fixedCount('How many quarters make 1 half?', 2, 'Cut a half into two equal parts.', 'Two quarters fit in one half.'),
    wholesToQuarters, wholesInHalves,
    fixedEquiv([1, 2], [2, 4]), fixedEquiv([2, 4], [1, 2]), fixedEquiv([2, 2], [1, 1])],
  3: [bigSmall, ofSet([2, 3, 4, 5, 10]), shareOne([2, 3, 4, 5, 10]), unitOf([2, 3, 4, 5, 10], 10),
    equivMaker(EQ_3, false), equivMaker(EQ_3, true),
    sameDen([3, 4, 5, 8, 10], false), sameDen([3, 4, 5, 8, 10], true),
    orderMaker(ORDER_3), orderMaker([UNITS])],
  4: [partsSize, shareMany, unitOf([2, 3, 4, 5, 6, 8, 10], 10), unitOf([2, 3, 4, 5, 6, 8, 10], 10),
    equivMaker(EQ_4, false), equivMaker(EQ_4, true), missingTop(EQ_4),
    sameDen([4, 5, 6, 8, 10], false), sameDen([4, 5, 6, 8, 10], true), sameDen([4, 5, 6, 8, 10], false, true),
    orderMaker([properFracs([2, 4, 8]), properFracs([2, 5, 10]), properFracs([3, 6]), properFracs([2, 3, 6]), properFracs([4, 8])])],
  5: [shareFrac([3, 4, 5, 8, 10, 100]), properOf(OF_5, false), properOf(OF_5, false), toMixed, toImproper,
    addSubMaker(ADD_SUB_5, false), addSubMaker(ADD_SUB_5, false), unitTimes, unitDivide],
  6: [shareFrac([3, 4, 5, 7, 8, 9]), divideImproper, properOf(OF_5, false), properOf(OF_5, true), simplest, simplest,
    addSubMaker(ADD_SUB_6, true), addSubMaker(ADD_SUB_6, true), timesDivide(false), timesDivide(true)],
};

const PIZZA_DENS: Record<Stage, number[]> = { 1: [2], 2: [2, 4], 3: DENOMINATORS, 4: [3, 4, 5, 6, 8, 10], 5: [3, 4, 5, 6, 8, 10], 6: [3, 4, 5, 6, 8, 10] };

function pizzaQuestion(stage: Stage, rng: Rng): Omit<PizzaQuestion, 'id'> {
  const den = pick(rng, PIZZA_DENS[stage]);
  const num = randInt(rng, 1, stage === 1 ? den : den - 1); // grade 1 also colours 2 halves = one whole
  return { prompt: `Colour ${num}/${den} of the pizza`, spoken: `Colour ${fractionWords(num, den)} of the pizza`, num, den, target: num };
}

function generateQuestions(stage: Stage, count: number, rng: Rng): FractionQuestion[] {
  const out: FractionQuestion[] = [];
  const seen: string[] = [];
  for (let i = 0; i < count; i++) {
    const q = drawFresh(seen, () => i % 5 === 0 ? pizzaQuestion(stage, rng) : pick(rng, QUIZ[stage])(rng), x => x.prompt);
    out.push({ ...q, id: `q${i + 1}` } as FractionQuestion);
  }
  return out;
}

/** Fresh questions for the Explore "Show me" demo (not scored, not seeded). */
export const sampleFractionQuestions = (stage: Stage, count = 4): FractionQuestion[] => generateQuestions(stage, count, Math.random);

export const fractionsPack: ContentPack<FractionQuestion, FractionResponse> = {
  generateQuestions,
  check(q, answer) {
    if (isQuiz(q)) {
      if (typeof answer !== 'string') return { correct: false, hint: 'Tap an answer first!' };
      return answer === q.target ? { correct: true } : { correct: false, hint: q.tip };
    }
    if (answer === q.num) return { correct: true };
    return { correct: false, hint: `The pizza has ${q.den} equal parts. Colour ${q.num} of them.` };
  },
  explain(q, answer) {
    if (isQuiz(q)) return { why: typeof answer === 'string' ? `You picked ${answer}.` : 'No answer was picked yet.', how: q.note };
    return {
      why: `You coloured ${answer} out of ${q.den}.`,
      how: `${q.num}/${q.den} means ${q.num} of ${q.den} equal parts.`,
    };
  },
};
