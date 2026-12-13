export type ShapeId = 'circle' | 'triangle' | 'square' | 'rectangle' | 'pentagon' | 'hexagon' | 'octagon' | 'cube' | 'cuboid' | 'sphere' | 'cylinder' | 'cone' | 'pyramid';
export interface ShapeInfo { name: string; dim: 2 | 3; fact: string }

export const SHAPES: Record<ShapeId, ShapeInfo> = {
  circle: { name: 'circle', dim: 2, fact: 'A circle is round. It has no corners.' },
  triangle: { name: 'triangle', dim: 2, fact: 'A triangle has 3 sides and 3 corners.' },
  square: { name: 'square', dim: 2, fact: 'A square has 4 equal sides and 4 corners.' },
  rectangle: { name: 'rectangle', dim: 2, fact: 'A rectangle has 4 sides and 4 corners. Opposite sides are the same length.' },
  pentagon: { name: 'pentagon', dim: 2, fact: 'A pentagon has 5 sides and 5 corners.' },
  hexagon: { name: 'hexagon', dim: 2, fact: 'A hexagon has 6 sides and 6 corners.' },
  octagon: { name: 'octagon', dim: 2, fact: 'An octagon has 8 sides and 8 corners.' },
  cube: { name: 'cube', dim: 3, fact: 'A cube has 6 square faces.' },
  cuboid: { name: 'cuboid', dim: 3, fact: 'A cuboid has 6 flat faces. They are rectangles, like a box.' },
  sphere: { name: 'sphere', dim: 3, fact: 'A sphere is round like a ball. It can roll.' },
  cylinder: { name: 'cylinder', dim: 3, fact: 'A cylinder has 2 flat circle faces and a curved side. It can roll.' },
  cone: { name: 'cone', dim: 3, fact: 'A cone has 1 flat circle face and 1 point at the top.' },
  pyramid: { name: 'pyramid', dim: 3, fact: 'A pyramid has a flat bottom and triangle sides that meet at a point.' },
};

export const IDS = Object.keys(SHAPES) as ShapeId[];
export const TWO_D = IDS.filter(i => SHAPES[i].dim === 2);
export const THREE_D = IDS.filter(i => SHAPES[i].dim === 3);

// Grade 1 only uses the first ten shapes. Pentagon, hexagon and octagon join in from grade 2.
export const POLYGONS: ShapeId[] = ['pentagon', 'hexagon', 'octagon'];
export const GRADE1_IDS = IDS.filter(i => !POLYGONS.includes(i));
export const GRADE1_TWO_D = TWO_D.filter(i => !POLYGONS.includes(i));

// Extra sentences that Explore adds from grade 2 and 3, so it teaches what Challenge asks at that grade.
const MORE_2: Partial<Record<ShapeId, string>> = {
  circle: 'A clock face is a circle. The dot in the middle is the centre. The line all around is the boundary.',
  triangle: 'Corners are also called vertices.',
  square: 'A square is a regular shape: every side is the same length.',
  rectangle: 'A window is usually a rectangle.',
  pentagon: 'Count the sides one by one.',
  hexagon: 'A regular shape has sides that are all the same length.',
  octagon: 'A stop sign is an octagon.',
  cube: 'A cube has 12 edges and 8 corners. A dice is a cube.',
  cuboid: 'A cuboid has 12 edges and 8 corners. A shoe box is a cuboid.',
  sphere: 'A ball is a sphere.',
  cylinder: 'A tin of beans is a cylinder.',
  cone: 'A party hat is a cone.',
  pyramid: 'A square-based pyramid has 5 corners: 4 on the base and 1 at the top.',
};
const MORE_3: Partial<Record<ShapeId, string>> = {
  triangle: 'If all 3 sides are equal it is an equilateral triangle, a regular polygon.',
  square: 'Its sides and angles are all equal, so it is a regular polygon.',
  rectangle: 'A rectangle that is not a square has sides that are not all equal, so it is irregular.',
  pentagon: 'If all sides and angles are equal, it is regular. If one side is different, it is irregular.',
  hexagon: 'If all sides and angles are equal, it is a regular polygon.',
  octagon: 'If all sides and angles are equal, it is a regular polygon.',
  pyramid: 'A square-based pyramid has 4 triangle faces and 1 square face.',
  sphere: 'A sphere has no flat faces at all.',
};

/** The fact shown in Explore for a grade. Grade 1 keeps the short fact. */
export const factFor = (id: ShapeId, grade: number): string =>
  [SHAPES[id].fact, grade >= 2 ? MORE_2[id] : '', grade >= 3 ? MORE_3[id] : ''].filter(Boolean).join(' ');

// Grades 2-6: short multiple-choice questions, some with a picture (a solid, a flat net, or a circle part).
export type CirclePart = 'radius' | 'diameter' | 'centre' | 'boundary';
export interface Cell { x: number; y: number; w: number; h: number }
export type Visual =
  | { type: 'shape'; id: ShapeId }
  | { type: 'net'; cells: Cell[] }
  | { type: 'circle'; part: CirclePart };
