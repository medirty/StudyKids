// The meadow page and Hoho, shared by the Mirror & Move scenes.
import { L } from '../measureIt/art';
import type { Stage2D } from '../measureIt/stage';

export type Hoho = ReturnType<Stage2D['hohoAt']>;
export const BLUE_SKY = '#c9ecf7', PALE_GREEN = '#dff3d8';

export function meadow(st: Stage2D, sky: string) {
  st.el('rect', { width: 400, height: 300, fill: sky });
  st.piece(`<path d="M-10 262 V210 C60 170 130 220 200 196 C280 165 340 215 410 190 V262Z" fill="#b5e39a" ${L}/>`, 80);
  st.piece(`<path d="M-10 258 Q100 246 200 256 T410 254 V310 H-10Z" fill="#86c763" ${L}/>`, 0);
  st.el('rect', { width: 400, height: 300, fill: '#fffaf0', opacity: 0.45 });
}
export const guide = (st: Stage2D, x = 44, y = 296) => st.hohoAt(x, y, 0.62);
export function sad(st: Stage2D, pip: Hoho) { if (st.alive()) pip.mood('hmm'); }
