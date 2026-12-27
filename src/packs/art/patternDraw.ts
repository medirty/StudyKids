/** Our own simple drawings: four place patterns (grade 2) and pictures made of shapes (grade 3). */
export interface PlaceDef { id: string; name: string; emoji: string; art: string; fact: string }
export const PLACES: PlaceDef[] = [
  { id: 'indonesia', name: 'Indonesia', emoji: '🏝️', art: 'batik cloth', fact: 'Batik cloth from Indonesia. Look for four ovals in a ring.' },
  { id: 'ghana', name: 'Ghana', emoji: '🥁', art: 'kente cloth', fact: 'Kente cloth from Ghana. Look for bright woven blocks and stripes.' },
  { id: 'morocco', name: 'Morocco', emoji: '🐪', art: 'star tiles', fact: 'Zellige tiles from Morocco. Look for stars that fit together.' },
  { id: 'china', name: 'China', emoji: '🐼', art: 'blue and white pottery', fact: 'Blue and white pottery from China. Look for blue flowers on white.' },
];
export const placeOf = (id: string) => PLACES.find(p => p.id === id)!;

const svg = (body: string) => `<svg viewBox="0 0 60 60" class="w-full h-full" aria-hidden="true">${body}</svg>`;
const bg = (c: string) => `<rect width="60" height="60" rx="6" fill="${c}"/>`;
const at = (points: [number, number][], draw: (x: number, y: number) => string) => points.map(([x, y]) => draw(x, y)).join('');
const FOUR: [number, number][] = [[15, 15], [45, 15], [15, 45], [45, 45]];
/** One motif in its own group, so a scene can show it being made. */
const mo = (body: string) => `<g class="mo">${body}</g>`;

const DRAWERS: Record<string, (v: number) => string> = {
  indonesia: v => bg(v ? '#78350F' : '#451A03') + at(FOUR, (x, y) => mo(
    [0, 90, 180, 270].map(a => `<ellipse cx="${x}" cy="${y - 7}" rx="4.5" ry="7" fill="#FDE68A" transform="rotate(${a + 45} ${x} ${y})"/>`).join('') +
    `<circle cx="${x}" cy="${y}" r="2" fill="#92400E"/>`)),
  ghana: v => bg('#FBBF24') + [0, 1, 2, 3].map(r => mo([0, 1, 2, 3].map(c => (r + c) % 2
    ? [0, 1, 2].map(i => `<rect x="${c * 15}" y="${r * 15 + 1 + i * 5}" width="15" height="3" fill="${v ? '#B91C1C' : '#15803D'}"/>`).join('')
    : [0, 1, 2].map(i => `<rect x="${c * 15 + 1 + i * 5}" y="${r * 15}" width="3" height="15" fill="#111827"/>`).join('')).join(''))).join(''),
  morocco: v => bg('#FEF3C7') + at(FOUR, (x, y) => mo(
    [0, 45].map(a => `<rect x="${x - 9}" y="${y - 9}" width="18" height="18" fill="${v ? '#0F766E' : '#1D4ED8'}" transform="rotate(${a} ${x} ${y})"/>`).join('') +
    `<circle cx="${x}" cy="${y}" r="4" fill="#F59E0B"/>`)),
  china: v => bg('#F8FAFC') + at(v ? [[30, 30]] : FOUR, (x, y) => {
    const k = v ? 2 : 1;
    return mo([0, 72, 144, 216, 288].map(a => `<circle cx="${x}" cy="${y - 6 * k}" r="${4 * k}" fill="none" stroke="#1E40AF" stroke-width="${1.6 * k}" transform="rotate(${a} ${x} ${y})"/>`).join('') +
      `<circle cx="${x}" cy="${y}" r="${2.5 * k}" fill="#1E40AF"/>`);
  }) + `<rect x="2" y="2" width="56" height="56" rx="5" fill="none" stroke="#1E40AF" stroke-width="2"/>`,
};
export const placeSvg = (id: string, variant = 0) => svg(DRAWERS[id](variant));

export type ShapeId = 'triangle' | 'square' | 'circle' | 'rectangle';
export const SHAPE_LABEL: Record<ShapeId, string> = { triangle: '🔺 Triangle', square: '🟦 Square', circle: '🟡 Circle', rectangle: '🟫 Long box' };

export interface PictureDef { id: string; name: string; emoji: string; parts: ShapeId[] }
/** `parts` are listed from top to bottom. */
export const PICTURES: PictureDef[] = [
  { id: 'house', name: 'house', emoji: '🏠', parts: ['triangle', 'square', 'rectangle'] },
  { id: 'icecream', name: 'ice cream', emoji: '🍦', parts: ['circle', 'circle', 'triangle'] },
  { id: 'rocket', name: 'rocket', emoji: '🚀', parts: ['triangle', 'rectangle', 'triangle'] },
  { id: 'tree', name: 'tree in a pot', emoji: '🌳', parts: ['circle', 'rectangle', 'square'] },
  { id: 'robot', name: 'robot', emoji: '🤖', parts: ['circle', 'square', 'rectangle'] },
  { id: 'lamp', name: 'lamp', emoji: '💡', parts: ['triangle', 'rectangle', 'circle'] },
  { id: 'doll', name: 'paper doll', emoji: '🧍', parts: ['circle', 'triangle', 'rectangle'] },
];

const SHAPE_DRAW: Record<ShapeId, (y: number) => string> = {
  triangle: y => `<path d="M30 ${y + 1} L46 ${y + 23} H14 Z" fill="#EF4444"/>`,
  square: y => `<rect x="19" y="${y + 1}" width="22" height="22" fill="#3B82F6"/>`,
  circle: y => `<circle cx="30" cy="${y + 12}" r="11" fill="#FACC15"/>`,
  rectangle: y => `<rect x="24" y="${y + 1}" width="12" height="22" fill="#92400E"/>`,
};
/** A picture stacked from top to bottom. `gap` pulls the shapes apart. */
export const pictureSvg = (parts: ShapeId[], gap = 0) =>
  `<svg viewBox="0 0 60 ${parts.length * 24 + (parts.length - 1) * gap}" class="w-full h-full" aria-hidden="true">${parts.map((p, i) => SHAPE_DRAW[p](i * (24 + gap))).join('')}</svg>`;
