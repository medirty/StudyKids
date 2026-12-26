import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { pick, randInt, shuffle } from '../../core/rng';
import { FACE_PRINTS, GRADE1_IDS, GRADE1_TWO_D, SHAPES, THREE_D, cornersOf, type Cell, type ShapeId, type ShapeView, type Visual } from '../../toys/math/shapes/data';

/** Grade 1: tap the named shape. */
export type FindQuestion = Question & { kind?: 'find'; target: ShapeId; options: ShapeId[] };
/** Grades 2-6: pick the right answer from a short list. `tip` is a soft nudge, `note` the explanation. */
export type QuizQuestion = Question & { kind: 'quiz'; target: string; options: string[]; tip: string; note: string; visual?: Visual; view?: ShapeView };
export type ShapeQuestion = FindQuestion | QuizQuestion;

type Maker = (rng: Rng) => Omit<QuizQuestion, 'id'>;

/** One fixed question. `wrong` holds at least three wrong answers; three are picked at random. */
const item = (prompt: string, answer: string, wrong: string[], tip: string, note: string, visual?: Visual): Maker =>
  rng => ({
    kind: 'quiz', prompt, target: answer, tip, note, visual,
    options: shuffle(rng, [answer, ...shuffle(rng, [...new Set(wrong)].filter(w => w !== answer)).slice(0, 3)]),
  });

const sq = (...xy: [number, number][]): Cell[] => xy.map(([x, y]) => ({ x, y, w: 1, h: 1 }));
const net = (cells: Cell[]): Visual => ({ type: 'net', cells });

const CUBE_NETS = {
  cross: sq([1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]),
  offset: sq([0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]),
  stairs: sq([0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]),
  threeThree: sq([0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]),
};
const NOT_CUBE_NETS = {
  block: sq([0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [3, 0]),
  longRow: sq([0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [1, 1]),
  twoTwo: sq([0, 1], [1, 1], [2, 1], [3, 1], [0, 0], [1, 0]),
};
const CUBOID_NET: Cell[] = [
  { x: 1, y: 0, w: 2, h: 1 }, { x: 0, y: 1, w: 1, h: 1 }, { x: 1, y: 1, w: 2, h: 1 },
  { x: 3, y: 1, w: 1, h: 1 }, { x: 4, y: 1, w: 2, h: 1 }, { x: 1, y: 2, w: 2, h: 1 },
];

// Grades 2 and 3: questions played inside a pop-up scene.
const scene = (prompt: string, view: ShapeView, target: string, options: string[], tip: string, note: string): Omit<QuizQuestion, 'id'> =>
  ({ kind: 'quiz', prompt, view, target, options, tip, note });
/** The answer and three other solids, in random order. */
const solids = (rng: Rng, answer: ShapeId, pool: ShapeId[]): string[] =>
  shuffle(rng, [answer, ...shuffle(rng, pool.filter(s => s !== answer)).slice(0, 3)]);
const LIKE: Partial<Record<ShapeId, string>> = { sphere: 'A ball is a sphere.', cube: 'A dice is a cube.', cylinder: 'A tin of beans is a cylinder.', cone: 'A party hat is a cone.', cuboid: 'A shoe box is a cuboid.', pyramid: 'This tent is a pyramid.' };
const PRINTED: ShapeId[] = ['cube', 'cuboid', 'cylinder', 'cone', 'pyramid'];

const cornersMaker: Maker = rng => {
  const id = pick(rng, ['triangle', 'pentagon', 'hexagon', 'octagon'] as const), n = cornersOf(id);
  return scene('How many corners?', { type: 'corners', id }, String(n),
    Array.from({ length: 10 }, (_, i) => String(i + 1)), 'Touch each corner as you count.', `A ${id} has ${n} corners.`);
};
const spotMaker: Maker = rng => {
  const want = pick(rng, ['centre', 'boundary'] as const);
  return scene(`Tap the ${want}.`, { type: 'spot' }, want, ['centre', 'boundary', 'water', 'outside'],
    want === 'centre' ? 'Look for the very middle.' : 'Look for the line around the outside.',
    want === 'centre' ? 'The centre is the middle point of a circle.' : 'The boundary is the line all around a circle.');
};
const thingMaker: Maker = rng => {
  const id = pick(rng, THREE_D);
  return scene('Which solid is it like?', { type: 'thing', id }, id, solids(rng, id, THREE_D), 'Look at its faces and points.', LIKE[id]!);
};
const POLY = ['triangle', 'square', 'pentagon', 'hexagon'] as const;
const postMaker: Maker = rng => {
  const id = pick(rng, POLY), pull = rng() < 0.5 ? 0 : 36, answer = pull ? 'irregular' : 'regular';
  return scene('Regular or irregular?', { type: 'post', id, pull }, answer, ['regular', 'irregular'],
    'Compare the sides. Are they all the same?', pull ? 'The sides are not all equal.' : 'All its sides are equal.');
};
const printsMaker: Maker = rng => {
  const id = pick(rng, PRINTED), n = FACE_PRINTS[id]!.length;
  return scene('Which solid made these?', { type: 'prints', id }, id, solids(rng, id, THREE_D),
    'Count the prints and look at their shape.', `A ${id} has ${n} flat ${n === 1 ? 'face' : 'faces'} like these.`);
};
const mendMaker: Maker = rng => {
  const id = pick(rng, ['square', 'pentagon', 'hexagon'] as const), pull = pick(rng, [-36, 36, 48]);
  return scene('Make every side equal.', { type: 'mend', id, pull }, 'regular', ['regular', 'irregular'],
    'One corner sticks out or in. Slide until the sides match.', 'All sides are equal, so it is regular.');
};

const STAGE_2: Maker[] = [cornersMaker, spotMaker, thingMaker];
const STAGE_3: Maker[] = [postMaker, printsMaker, mendMaker];

const STAGE_4: Maker[] = [
  item('Which shape will not tile a floor without gaps?', 'circle', ['square', 'rectangle', 'equilateral triangle'], 'Think about the gaps between round coins.', 'Circles leave gaps. Squares, rectangles and triangles fit together.'),
  item('Shapes that fit together with no gaps are said to...', 'tessellate', ['rotate', 'reflect', 'estimate'], 'It is a long word about tiling.', 'Shapes that tile a surface with no gaps tessellate.'),
  item('Two squares joined side by side make a...', 'rectangle', ['triangle', 'circle', 'cube'], 'The new shape is longer than it is tall.', 'Two squares side by side make a rectangle.'),
  item('Two identical right-angled triangles can make a...', 'rectangle', ['circle', 'pentagon', 'cylinder'], 'Put the long sides together.', 'Two right-angled triangles joined on the long side make a rectangle.'),
  item('Four small squares make a bigger...', 'square', ['triangle', 'circle', 'cone'], 'Put them in 2 rows of 2.', 'Four squares in a 2 by 2 block make a bigger square.'),
  item('What flat shape are the faces of a cube?', 'squares', ['circles', 'triangles', 'pentagons'], 'Look at a dice.', 'All 6 faces of a cube are squares.'),
  item('What flat shape are the faces of a cuboid?', 'rectangles', ['circles', 'triangles', 'hexagons'], 'Look at a shoe box.', 'The faces of a cuboid are rectangles (some may be squares).'),
  item('What flat shape is the end of a cylinder?', 'circle', ['square', 'triangle', 'rectangle'], 'Look at the top of a tin.', 'Each end of a cylinder is a circle.'),
  item('A square-based pyramid has faces that are...', '1 square and 4 triangles', ['6 squares', '2 circles', '5 triangles'], 'Look at the base, then the sides.', 'The base is a square and the 4 sides are triangles.'),
  item('Which flat net folds into this solid?', 'cube', ['cuboid', 'pyramid', 'cylinder'], 'Count the squares in the net.', 'Six equal squares fold into a cube.', net(CUBE_NETS.cross)),
  item('Which flat net folds into this solid?', 'cuboid', ['cube', 'pyramid', 'sphere'], 'The pieces are rectangles, not all squares.', 'Six rectangles fold into a cuboid.', net(CUBOID_NET)),
  item('How many faces are in a net of a cube?', '6', ['4', '5', '8', '12'], 'One flat piece for each face.', 'A cube has 6 faces, so its net has 6 squares.', net(CUBE_NETS.offset)),
  item('How many flat pieces are in a net of a cuboid?', '6', ['4', '5', '8', '12'], 'One piece for each face.', 'A cuboid has 6 faces, so its net has 6 pieces.', net(CUBOID_NET)),
  item('A net with 1 square and 4 triangles folds into a...', 'pyramid', ['cube', 'cone', 'cylinder'], 'The triangles meet at the top.', 'A square and 4 triangles fold into a square-based pyramid.'),
];

const triangleKind = (a: number, b: number, c: number): string =>
  a === b && b === c ? 'equilateral' : a === b || b === c || a === c ? 'isosceles' : 'scalene';
const TRI_TIP = 'Compare the three side lengths.';
const triangleMaker: Maker = rng => {
  const kind = pick(rng, ['equilateral', 'isosceles', 'scalene', 'isosceles', 'scalene']);
  let sides: number[];
  if (kind === 'equilateral') { const a = randInt(rng, 3, 12); sides = [a, a, a]; }
  else if (kind === 'isosceles') {
    const a = randInt(rng, 4, 12);
    let b = randInt(rng, 2, 2 * a - 1);
    if (b === a) b = a + 1;
    sides = shuffle(rng, [a, a, b]);
  } else {
    let a: number, b: number, c: number;
    do { a = randInt(rng, 3, 12); b = randInt(rng, 3, 12); c = randInt(rng, 3, 12); }
    while (new Set([a, b, c]).size < 3 || a + b <= c || a + c <= b || b + c <= a);
    sides = [a, b, c];
  }
  const answer = triangleKind(sides[0], sides[1], sides[2]);
  const notes: Record<string, string> = {
    equilateral: 'All 3 sides are equal, so it is equilateral.',
    isosceles: 'Exactly 2 sides are equal, so it is isosceles.',
    scalene: 'No sides are equal, so it is scalene.',
  };
  return item(`A triangle has sides ${sides.join(' cm, ')} cm. What kind is it?`, answer,
    ['equilateral', 'isosceles', 'scalene'], TRI_TIP, notes[answer])(rng);
};

const STAGE_5: Maker[] = [
  triangleMaker, triangleMaker, triangleMaker,
  item('Which triangle has 3 equal sides?', 'equilateral', ['isosceles', 'scalene', 'right-angled'], 'The word starts like "equal".', 'An equilateral triangle has 3 equal sides.'),
  item('Which triangle has exactly 2 equal sides?', 'isosceles', ['equilateral', 'scalene', 'square'], 'Two sides match and one is different.', 'An isosceles triangle has 2 equal sides.'),
  item('Which triangle has no equal sides?', 'scalene', ['equilateral', 'isosceles', 'regular'], 'All three sides are different lengths.', 'A scalene triangle has 3 different side lengths.'),
  item('A cube is turned so another face is on top. How many faces does it have now?', '6', ['4', '5', '3', '12'], 'Turning a shape does not change it.', 'Turning a solid never changes its number of faces.'),
  item('A cylinder lies on its side. How many flat faces does it have?', '2', ['1', '3', '0', '4'], 'Lying down does not change the shape.', 'It still has 2 flat circle faces.'),
  item('A pyramid is turned upside down. How many corners does it have?', '5', ['4', '6', '8', '3'], 'Turning does not change the corners.', 'A square-based pyramid always has 5 corners.'),
  item('A cuboid is turned on its side. Which stays the same?', 'its number of faces', ['its height', 'which face is the base', 'the face on top'], 'Think about what turning cannot change.', 'Faces, edges and corners stay the same when a solid is turned.'),
  item('Will this net fold into a cube?', 'yes', ['no'], 'Imagine folding the squares up around one face.', 'This is one of the 11 nets of a cube.', net(CUBE_NETS.cross)),
  item('Will this net fold into a cube?', 'yes', ['no'], 'Imagine folding the squares up around one face.', 'This is one of the 11 nets of a cube.', net(CUBE_NETS.offset)),
  item('Will this net fold into a cube?', 'yes', ['no'], 'Imagine folding the squares up around one face.', 'This is one of the 11 nets of a cube.', net(CUBE_NETS.stairs)),
  item('Will this net fold into a cube?', 'yes', ['no'], 'Imagine folding the squares up around one face.', 'This is one of the 11 nets of a cube.', net(CUBE_NETS.threeThree)),
  item('Will this net fold into a cube?', 'no', ['yes'], 'Look for squares that would land on top of each other.', 'Two squares would overlap, so it cannot make a cube.', net(NOT_CUBE_NETS.block)),
  item('Will this net fold into a cube?', 'no', ['yes'], 'Look for squares that would land on top of each other.', 'A row of 5 squares wraps around and overlaps.', net(NOT_CUBE_NETS.longRow)),
  item('Will this net fold into a cube?', 'no', ['yes'], 'Look for squares that would land on top of each other.', 'The 2 by 2 block would overlap when folded.', net(NOT_CUBE_NETS.twoTwo)),
];

const QUADS: [string, string, string[]][] = [
  ['4 equal sides, 4 right angles', 'square', ['rhombus', 'rectangle', 'kite']],
  ['2 pairs of equal sides and 4 right angles, but not all sides equal', 'rectangle', ['square', 'rhombus', 'trapezium']],
  ['4 equal sides, opposite sides parallel, no right angles', 'rhombus', ['square', 'rectangle', 'kite']],
  ['only one pair of parallel sides', 'trapezium', ['rectangle', 'rhombus', 'square']],
  ['2 pairs of equal sides that sit next to each other', 'kite', ['rectangle', 'trapezium', 'square']],
  ['opposite sides equal and parallel, but no right angles', 'parallelogram', ['square', 'kite', 'trapezium']],
];
const quadMakers: Maker[] = QUADS.map(([clue, name, wrong]) =>
  item(`A quadrilateral has ${clue}. What is it?`, name, wrong, 'Check which sides match and which are parallel.', `A shape with ${clue} is a ${name}.`));

const compoundMaker: Maker = rng => {
  const [a, b, c] = shuffle(rng, [randInt(rng, 1, 4), randInt(rng, 2, 4), randInt(rng, 1, 3)]);
  const total = a * b * c;
  const wrong = new Set<number>();
  for (const w of [a + b + c, a * b + c, total + a, total - 1, total + 2]) if (w !== total && w > 0) wrong.add(w);
  return item(`A block is ${a} cubes long, ${b} wide and ${c} high. How many cubes is that?`, String(total),
    [...wrong].map(String), 'Count one layer first, then count the layers.', `${a} × ${b} × ${c} =${total} cubes.`)(rng);
};
const radiusMaker: Maker = rng => {
  const r = randInt(rng, 2, 15);
  return item(`A circle has a radius of ${r} cm. What is its diameter?`, `${2 * r} cm`,
    [`${r} cm`, `${r + 2} cm`, `${3 * r} cm`, `${r * r} cm`], 'The diameter goes right across the circle.', `The diameter is twice the radius: ${r} + ${r} = ${2 * r} cm.`)(rng);
};
const diameterMaker: Maker = rng => {
  const r = randInt(rng, 2, 15);
  return item(`A circle has a diameter of ${2 * r} cm. What is its radius?`, `${r} cm`,
    [`${2 * r} cm`, `${r + 2} cm`, `${4 * r} cm`, `${r + 1} cm`], 'The radius goes from the centre to the edge.', `The radius is half the diameter: ${2 * r} ÷ 2 = ${r} cm.`)(rng);
};

const STAGE_6: Maker[] = [
  ...quadMakers,
  item('What is the marked line from the centre to the edge?', 'radius', ['diameter', 'centre', 'circumference'], 'It starts at the middle.', 'A radius goes from the centre to the edge.', { type: 'circle', part: 'radius' }),
  item('What is the marked line straight across through the centre?', 'diameter', ['radius', 'centre', 'circumference'], 'It goes all the way across.', 'A diameter goes across the circle through the centre.', { type: 'circle', part: 'diameter' }),
  item('What is the distance all the way around a circle called?', 'circumference', ['radius', 'diameter', 'centre'], 'It is the length of the boundary.', 'The circumference is the distance around a circle.', { type: 'circle', part: 'boundary' }),
  item('What is the marked point in the middle of the circle?', 'centre', ['radius', 'diameter', 'circumference'], 'It is the same distance from every edge point.', 'The centre is the middle point of a circle.', { type: 'circle', part: 'centre' }),
  radiusMaker, diameterMaker, compoundMaker, compoundMaker,
  item('Two identical cubes joined face to face make a...', 'cuboid', ['cube', 'pyramid', 'cylinder'], 'The new solid is longer on one side.', 'Two cubes joined face to face make a cuboid.'),
  item('A cone on top of a cylinder looks like a sharpened...', 'pencil', ['ball', 'dice', 'brick'], 'Think about what you write with.', 'A cone on a cylinder makes a pencil shape.'),
  item('A net has 2 circles and 1 long rectangle. It folds into a...', 'cylinder', ['cone', 'cuboid', 'pyramid'], 'The rectangle wraps around the circles.', 'The rectangle curls into the side of a cylinder.'),
  item('A net has 2 triangles and 3 rectangles. It folds into a...', 'triangular prism', ['pyramid', 'cuboid', 'cone'], 'It has 5 faces.', 'A triangular prism has 2 triangle ends and 3 rectangle sides.'),
  item('A net has 1 square and 4 triangles. It folds into a...', 'square-based pyramid', ['cube', 'triangular prism', 'cone'], 'The triangles meet at one point.', 'The square is the base and the 4 triangles meet at the top.'),
  item('Which solid is made from this net?', 'cuboid', ['cube', 'pyramid', 'cylinder'], 'The pieces are rectangles.', 'Six rectangles fold into a cuboid.', net(CUBOID_NET)),
  item('How many faces does a triangular prism have?', '5', ['3', '4', '6', '8'], 'Count the two ends and the sides.', '2 triangle ends and 3 rectangle sides make 5 faces.'),
  item('How many faces does a square-based pyramid have?', '5', ['4', '6', '8', '3'], 'One base and some sloping sides.', '1 square base and 4 triangle sides make 5 faces.'),
];

const QUIZ: Partial<Record<Stage, Maker[]>> = { 2: STAGE_2, 3: STAGE_3, 4: STAGE_4, 5: STAGE_5, 6: STAGE_6 };

const keyOf = (q: Omit<QuizQuestion, 'id'>) => `${q.prompt}|${q.target}|${JSON.stringify(q.visual ?? q.view ?? '')}`;

function generateQuiz(makers: Maker[], count: number, rng: Rng): QuizQuestion[] {
  const out: QuizQuestion[] = [];
  const used = new Set<string>();
  let prev = '';
  for (let i = 0; i < count; i++) {
    let q = pick(rng, makers)(rng);
    for (let tries = 0; tries < 200 && (keyOf(q) === prev || used.has(keyOf(q))); tries++) {
      if (tries === 80) used.clear(); // asked for more than the pool holds: start a fresh lap
      q = pick(rng, makers)(rng);
    }
    prev = keyOf(q);
    used.add(prev);
    out.push({ ...q, id: `q${i + 1}` });
  }
  return out;
}

function generateFind(count: number, rng: Rng): FindQuestion[] {
  const out: FindQuestion[] = [];
  let bag: ShapeId[] = [];
  let prev: ShapeId | null = null;
  for (let i = 0; i < count; i++) {
    if (bag.length === 0) {
      bag = shuffle(rng, GRADE1_IDS);
      if (bag[bag.length - 1] === prev) [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
    }
    const target = bag.pop()!;
    prev = target;
    const pool = SHAPES[target].dim === 2 ? GRADE1_TWO_D : THREE_D;
    const others = shuffle(rng, pool.filter(s => s !== target)).slice(0, 3);
    out.push({ id: `q${i + 1}`, prompt: `Find the ${SHAPES[target].name}`, target, options: shuffle(rng, [target, ...others]) });
  }
  return out;
}

const isQuiz = (q: ShapeQuestion): q is QuizQuestion => q.kind === 'quiz';


export const shapesPack: ContentPack<ShapeQuestion, string | null> = {
  generateQuestions(stage, count, rng) {
    const makers = QUIZ[stage];
    return makers ? generateQuiz(makers, count, rng) : generateFind(count, rng);
  },
  check(q, answer) {
    if (answer === null) return { correct: false, hint: isQuiz(q) ? 'Tap an answer first!' : 'Tap a shape first!' };
    if (answer === q.target) return { correct: true };
    return { correct: false, hint: isQuiz(q) ? q.tip : SHAPES[q.target].fact };
  },
  explain(q, answer) {
    if (isQuiz(q)) {
      return { why: answer === null ? 'No answer was picked yet.' : `You picked ${answer}.`, how: q.note };
    }
    return {
      why: answer === null ? 'No shape was picked yet.' : `That is a ${SHAPES[answer as ShapeId].name}.`,
      how: SHAPES[q.target].fact,
    };
  },
};
