// Grade 2 Explore in mode main: the same ideas as before, laid out to the shape of the screen.
// Every drawing is made again from what the child did, so turning the device keeps it.
import { box } from '../count20/scenes';
import { L } from '../measureIt/art';
import { tap } from '../measureIt/rest';
import type { Stage2D } from '../measureIt/stage';
import type { Page, Topic } from '../patterns/grade1';
import { boxBtn, flatBtn, flatCut, flatD, paper, shaped, solidCut, turtle, word, FLAT, type Flat } from './scenes';

const WHITE = '#fffdf7', RED = '#d8423a', BLUE = '#4fb3ea', GOLD = '#ffcf3f';

/**
 * The room reaches the edges of the screen; one layer of 388 x 460 (upright) or wide x 270 (wide)
 * sits on it as large as it fits. Wide screens keep the left side free for Hoho.
 */
export function scene(st: Stage2D, p: Page, wall: string, floorTall: number, floorWide: number, wide = 560) {
  const { W, H, tall } = p;
  const [lw, lh] = tall ? [388, 460] : [wide, 270];
  const y0 = tall ? 34 : 30, y1 = tall ? H - 62 : H - 6;
  const s = Math.min((W - (tall ? 12 : 110)) / lw, (y1 - y0) / lh);
  const tx = tall ? (W - lw * s) / 2 : Math.min(W - 10 - lw * s, Math.max(100, (W - lw * s) / 2));
  const ty = y0 + (y1 - y0 - lh * s) * 0.35;
  const top = ty + (tall ? floorTall : floorWide) * s;
  st.el('rect', { ...p.all, fill: wall });
  st.piece(`<path d="M-400 -900 H${W + 400} V14 ` + Array.from({ length: Math.ceil((W + 800) / 90) }, () => 'q-45 34 -90 0').join(' ') + `Z" fill="#f0a08a" ${L}/>`, 60);
  st.el('rect', { ...p.all, fill: '#fffaf0', opacity: 0.45 });
  box(st, -900, top, W + 1800, H + 900, '#e2b982', st.svg, 10);
  return st.el('g', { transform: `translate(${tx} ${ty}) scale(${s})` });
}

const popUp = (st: Stage2D, e: Element, delay: number) => {
  e.classList.add('mi-pop');
  st.play(e, [{ scale: '1 0' }, { scale: '1 1' }], { duration: 620, delay, easing: 'cubic-bezier(.3,1.7,.5,1)', fill: 'backwards' });
};
const fadeIn = (st: Stage2D, e: Element, delay: number) => st.play(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay, fill: 'backwards' });
const caption = (st: Stage2D, parent: Element, x: number, y: number, w: number, text: string, size = 24) => {
  paper(st, x, y, w, 44, WHITE, parent);
  return word(st, x, y + 8, text, size, parent);
};

/** Pop a number on every corner. */
const corners: Topic<{ id: Flat; seen: number[] }> = {
  name: 'Corners', hello: 'Tap every corner.', start: () => ({ id: 'pentagon', seen: [] }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, '#e3f1da', 372, 232);
    const [cx, cy, r] = p.tall ? [194, 214, 138] : [200, 155, 100];
    const area = st.el('g', {}, layer);
    const paint = (fresh = -1) => {
      area.replaceChildren();
      caption(st, area, cx, p.tall ? 32 : 20, p.tall ? 340 : 300, `${s.id}: ${s.seen.length} ${s.seen.length === 1 ? 'corner' : 'corners'}`);
      const pts = FLAT[s.id].p!(r);
      flatCut(st, s.id, r, st.g(cx, cy, area));
      pts.forEach(([x, y], i) => {
        const at = s.seen.indexOf(i);
        shaped(st, cx + x, cy + y, flatD('circle', 22), `Corner ${i + 1}`, () => {
          if (s.seen.includes(i)) return;
          s.seen.push(i);
          ctx.sfx.tick();
          paint(i);
          say(s.seen.length === pts.length ? `${pts.length} corners and ${pts.length} sides.` : String(s.seen.length));
        }, b => {
          const dot = flatCut(st, 'circle', 22, b, at < 0 ? WHITE : RED);
          if (at >= 0) word(st, 0, 8, at + 1, 23, b, WHITE);
          if (i === fresh) popUp(st, dot, 0);
        }, area, 66);
      });
    };
    const picks = (['pentagon', 'hexagon', 'octagon'] as const).map((id, i) => {
      const [x, y] = p.tall ? [72 + i * 122, 424] : [480, 48 + i * 87];
      const e = flatBtn(st, x, y, id, p.tall ? 34 : 32, id, () => {
        s.id = id;
        s.seen = [];
        picks.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
        ctx.sfx.tick();
        paint();
        say(`${id}. Tap every corner.`);
      }, layer);
      e.setAttribute('data-shape', id);
      e.setAttribute('aria-pressed', String(id === s.id));
      return e;
    });
    paint();
  },
};

/** The centre and the boundary of a round pond. */
const circle: Topic<{ part?: 'centre' | 'boundary' }> = {
  name: 'Circle', hello: 'Tap the line. Tap the dot.', start: () => ({}),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, '#c9ecf7', 372, 232);
    const [cx, cy, r] = p.tall ? [194, 240, 158] : [280, 158, 108];
    const label = caption(st, layer, cx, p.tall ? 32 : 20, 240, 'Tap the pond', 26);
    flatCut(st, 'circle', r, st.g(cx, cy, layer), BLUE);
    const rim = st.g(cx, cy, layer), rays = st.el('g', {}, layer);
    const line = st.el('circle', { r, fill: 'none', stroke: 'transparent', 'stroke-width': 10 }, rim);
    line.style.pointerEvents = 'none';
    st.el('circle', { r, fill: 'none', stroke: 'transparent', 'stroke-width': 62 }, rim);
    rays.style.pointerEvents = 'none';
    const bug = turtle(st, cx, cy + r, 0.3);
    layer.append(bug);
    const showLine = () => {
      label.textContent = 'boundary';
      line.setAttribute('stroke', RED);
    };
    const showMiddle = () => {
      label.textContent = 'centre';
      rays.replaceChildren();
      for (let i = 0; i < 8; i++) {
        const a = i * 0.785;
        fadeIn(st, st.el('line', { x1: cx + 24 * Math.cos(a), y1: cy + 24 * Math.sin(a), x2: cx + (r - 8) * Math.cos(a), y2: cy + (r - 8) * Math.sin(a), stroke: WHITE, 'stroke-width': 3, 'stroke-dasharray': '6 6' }, rays), i * 80);
      }
    };
    tap(rim, 'The outside line', () => {
      s.part = 'boundary';
      ctx.sfx.tick();
      rays.replaceChildren();
      showLine();
      say('The boundary goes all the way around.');
      const round = +(2 * Math.PI * r).toFixed(0);
      st.play(line, [{ strokeDasharray: `0 ${round}` }, { strokeDasharray: `${round} 0` }], { duration: 2200 });
      st.play(bug, Array.from({ length: 25 }, (_, i) => {
        const a = Math.PI + i / 24 * 6.283;
        return { transform: `translate(${cx + r * Math.sin(a)}px,${cy - r * Math.cos(a)}px)` };
      }), { duration: 2200 });
    });
    rim.dataset.part = 'boundary';
    shaped(st, cx, cy, flatD('circle', 20), 'The middle dot', () => {
      s.part = 'centre';
      ctx.sfx.tick();
      showMiddle();
      say('The centre is in the middle.');
    }, b => flatCut(st, 'circle', 18, b, GOLD), layer, 70).setAttribute('data-part', 'centre');
    if (s.part === 'boundary') showLine();
    if (s.part === 'centre') showMiddle();
  },
};

/** A cube, part by part. The points are those of the drawn cube (see SOLID in scenes.ts). */
const V: Record<string, [number, number]> = { a: [0, -42], b: [38, -22], c: [0, -2], d: [-38, -22], e: [0, 42], f: [38, 22], g: [-38, 22] };
const EDGES = ['ab', 'bc', 'cd', 'da', 'ce', 'bf', 'dg', 'ef', 'eg'];
const PART_LINE = {
  faces: ['6 faces (3 are hiding)', 'A face is a flat side. A cube has 6.'],
  edges: ['12 edges (3 are hiding)', 'An edge is where two faces meet. A cube has 12.'],
  corners: ['8 corners (1 is hiding)', 'A corner is where edges meet. A cube has 8.'],
} as const;
type Part = keyof typeof PART_LINE;

const cube: Topic<{ part: Part }> = {
  name: 'Cube', hello: 'A cube has faces, edges and corners.', start: () => ({ part: 'faces' }),
  draw({ st, p, say, ctx }, s) {
    const layer = scene(st, p, '#fdeccd', 366, 244);
    const [cx, cy, k] = p.tall ? [194, 222, 3.2] : [170, 160, 2.5];
    const area = st.el('g', {}, layer);
    const at = (x: number, y: number): [number, number] => [cx + x * k, cy + y * k];
    const paint = () => {
      area.replaceChildren();
      solidCut(st, 'cube', k, st.g(cx, cy, area));
      caption(st, area, p.tall ? 194 : 280, p.tall ? 32 : 20, p.tall ? 360 : 400, PART_LINE[s.part][0]);
      if (s.part === 'faces') {
        ([[0, -22], [-19, 10], [19, 10]] as const).forEach(([x, y], i) => {
          const o = st.g(...at(x, y), area);
          popUp(st, flatCut(st, 'circle', 22, o, WHITE), i * 300);
          word(st, 0, 8, i + 1, 24, o);
        });
      }
      if (s.part === 'edges') {
        EDGES.forEach((e, i) => {
          const a = at(...V[e[0]]), b = at(...V[e[1]]);
          fadeIn(st, st.el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: RED, 'stroke-width': 9, 'stroke-linecap': 'round' }, area), i * 180);
        });
      }
      if (s.part === 'corners') Object.values(V).forEach((v, i) => popUp(st, flatCut(st, 'circle', 16, st.g(...at(...v), area), GOLD), i * 200));
    };
    const w = p.tall ? 118 : 180;
    const picks = (['faces', 'edges', 'corners'] as const).map((part, i) => {
      const [x, y] = p.tall ? [66 + i * 128, 424] : [440, 76 + i * 80];
      const e = boxBtn(st, x, y, w, 68, part, () => {
        s.part = part;
        picks.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
        ctx.sfx.tick();
        paint();
        say(PART_LINE[part][1]);
      }, o => {
        paper(st, 0, 0, w - 2, 66, WHITE, o);
        word(st, 0, 9, part, 26, o);
      }, layer);
      e.setAttribute('data-part', part);
      e.setAttribute('aria-pressed', String(part === s.part));
      return e;
    });
    paint();
  },
};

export const GRADE2_TOPICS = [corners, circle, cube] as unknown as Topic<object>[];
