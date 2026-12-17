// Drawing helpers for Line Texture (SVG strings and the line and texture lists). Shared by the engine and the question pack.

// ---------- grade 1: six kinds of line ----------
export interface LineDef { id: string; name: string; path: string; dash?: string; cap?: 'round' | 'butt' }
export const LINES: LineDef[] = [
  { id: 'straight', name: 'straight', path: 'M8 20 H112' },
  { id: 'curved', name: 'curved', path: 'M8 32 Q60 -8 112 32' },
  { id: 'wavy', name: 'wavy', path: 'M8 20 q13 -16 26 0 t26 0 t26 0 t26 0' },
  { id: 'zigzag', name: 'zigzag', path: 'M8 30 L28 10 L48 30 L68 10 L88 30 L108 10' },
  { id: 'dotted', name: 'dotted', path: 'M8 20 H112', dash: '1 11', cap: 'round' },
  { id: 'dashed', name: 'dashed', path: 'M8 20 H112', dash: '14 8', cap: 'butt' },
];
const LINE_BY_ID = Object.fromEntries(LINES.map(l => [l.id, l])) as Record<string, LineDef>;
const line = (id: string) => LINE_BY_ID[id];

/** SVG markup for one line. Vary the slant a little with `variant` (0 or 1). */
export function lineSvg(id: string, variant = 0, stroke = '#2563EB'): string {
  const d = line(id);
  const tilt = variant ? ' transform="rotate(-4 60 20)"' : '';
  return `<svg viewBox="0 0 120 40" class="w-full h-full" aria-hidden="true"><path d="${d.path}" fill="none" stroke="${stroke}" stroke-width="5" stroke-linecap="${d.cap ?? 'round'}" stroke-linejoin="round"${d.dash ? ` stroke-dasharray="${d.dash}"` : ''}${tilt}/></svg>`;
}

// ---------- grade 2: four textures, shown by marks ----------
export interface TextureDef { id: string; name: string; emoji: string; thing: string; feel: string }
export const TEXTURES: TextureDef[] = [
  { id: 'rough', name: 'rough', emoji: '🪨', thing: 'a rock', feel: 'Tiny dots look rough, like a rock.' },
  { id: 'smooth', name: 'smooth', emoji: '🥚', thing: 'an egg', feel: 'Long flat lines look smooth, like an egg.' },
  { id: 'spiky', name: 'spiky', emoji: '🦔', thing: 'a hedgehog', feel: 'Sharp points look spiky, like a hedgehog.' },
  { id: 'bumpy', name: 'bumpy', emoji: '🐊', thing: 'a crocodile', feel: 'Round humps look bumpy, like crocodile skin.' },
];
const TEX_BY_ID = Object.fromEntries(TEXTURES.map(t => [t.id, t])) as Record<string, TextureDef>;
export const tex = (id: string) => TEX_BY_ID[id];

const ROWS = 6;
/** The marks that make a texture. Six rows fill a 120 x 72 patch. */
export function textureMarks(id: string, variant = 0): string {
  let out = '';
  for (let r = 0; r < ROWS; r++) {
    const y = 10 + r * 11;
    if (id === 'rough') {
      for (let c = 0; c < 10; c++) {
        const cx = 8 + c * 12 + ((r * 7 + c * 3 + variant * 5) % 5) - 2;
        const cy = y + ((c * 5 + r + variant * 3) % 4) - 1;
        out += `<circle cx="${cx}" cy="${cy}" r="1.7"/>`;
      }
    } else if (id === 'smooth') {
      const o = variant ? 3 : 0;
      out += `<path d="M${6 + o} ${y} H${114 - o}" stroke-width="2.4" fill="none"/>`;
    } else if (id === 'spiky') {
      let d = `M6 ${y}`;
      for (let k = 0; k < 9; k++) d += ` L${12 + k * 12} ${y - (variant ? 9 : 8)} L${18 + k * 12} ${y}`;
      out += `<path d="${d}" stroke-width="1.8" fill="none" stroke-linejoin="miter"/>`;
    } else {
      let d = `M${variant ? 12 : 6} ${y}`;
      for (let k = 0; k < (variant ? 8 : 9); k++) d += ' a6 6 0 0 1 12 0';
      out += `<path d="${d}" stroke-width="2" fill="none"/>`;
    }
  }
  return out;
}
export function textureSvg(id: string, variant = 0, ink = '#92400E'): string {
  return `<svg viewBox="0 0 120 72" class="w-full h-full" aria-hidden="true"><g stroke="${ink}" fill="${ink}" stroke-linecap="round">${textureMarks(id, variant)}</g></svg>`;
}

