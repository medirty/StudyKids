export type ShapeId = 'circle' | 'triangle' | 'square' | 'rectangle' | 'cube' | 'cuboid' | 'sphere' | 'cylinder' | 'cone' | 'pyramid';
export interface ShapeInfo { name: string; dim: 2 | 3; fact: string }

export const SHAPES: Record<ShapeId, ShapeInfo> = {
  circle: { name: 'circle', dim: 2, fact: 'A circle is round. It has no corners.' },
  triangle: { name: 'triangle', dim: 2, fact: 'A triangle has 3 sides and 3 corners.' },
  square: { name: 'square', dim: 2, fact: 'A square has 4 equal sides and 4 corners.' },
  rectangle: { name: 'rectangle', dim: 2, fact: 'A rectangle has 4 sides and 4 corners. Opposite sides are the same length.' },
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

// Grades 2-6: short multiple-choice questions, some with a picture (a solid, a flat net, or a circle part).
export type CirclePart = 'radius' | 'diameter' | 'centre' | 'boundary';
export interface Cell { x: number; y: number; w: number; h: number }
export type Visual =
  | { type: 'shape'; id: ShapeId }
  | { type: 'net'; cells: Cell[] }
  | { type: 'circle'; part: CirclePart };
