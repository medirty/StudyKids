// "Heavy" (grade 1, mode main): the scene is laid out to the shape of the screen, and the friends
// in the picture are the buttons. A tapped friend flies onto the seesaw and flies home again later.
import type { ToyContext } from '../../../core/types';
import { seesaw } from './props';
import { item } from './rest';
import type { Stage2D } from './stage';

const ON = 0.82; // a little smaller on the plank

export function heavyScene(st: Stage2D, ctx: ToyContext, say: (text: string) => void, friends: [string, string, number][]) {
  let on: number[] = [];
  let drawn = 0; // width / height of the last drawing
  const line = () => {
    if (!on.length) return 'Drop two friends on the seesaw!';
    if (on.length === 1) return 'Down it goes! Add one more.';
    const [a, b] = on.map(i => friends[i]);
    return `The ${(b[2] > a[2] ? b : a)[1].replace(/^(a|an) /, '')} is heavier!`;
  };

  function draw() {
    const cw = st.root.clientWidth || 400, ch = st.root.clientHeight || 300;
    // Only a real change of shape (a turned tablet) redraws; a hiding address bar just rescales.
    if (drawn && Math.abs(cw / ch / drawn - 1) < 0.25) return;
    drawn = cw / ch;
    st.svg.querySelectorAll(':scope > :not(defs)').forEach(e => e.remove());
    const tall = ch > cw * 0.9;
    const W = tall ? 400 : Math.max(520, Math.round(280 * cw / ch));
    const H = tall ? Math.round(400 * ch / cw) : Math.round(W * ch / cw);
    st.svg.setAttribute('viewBox', `0 0 ${W} ${H}`);

    const ground = H * (tall ? 0.77 : 0.82);
    const all = { x: -900, y: -900, width: W + 1800, height: H + 1800 };
    st.el('rect', { ...all, fill: '#c9ecf7' });
    st.paper(st.el('circle', { cx: W - 44, cy: H * 0.07 + 20, r: 24, fill: '#ffcf5a' }));
    for (const [x, y] of [[W * 0.14, H * 0.09], [W * 0.56, H * 0.05]]) st.paper(st.el('path', { d: `M${x - 18} ${y + 8} c-14 0 -10 -22 6 -18 c2 -20 34 -20 36 0 c20 -8 28 18 8 18z`, fill: '#fffdf7' }));
    const hill = (y: number, h: number, fill: string) => st.el('path', { d: `M-400 ${y} ` + Array.from({ length: Math.ceil((W + 800) / 200) }, (_, i) => `q100 ${i % 2 ? -h : -h / 3} 200 0`).join(' ') + `V${H + 900}H-400Z`, fill, stroke: '#3a2a24', 'stroke-width': 2 });
    hill(ground - (tall ? 90 : 55), 44, '#b5e39a');
    hill(ground - (tall ? 34 : 20), 30, '#8fd06e');
    st.el('rect', { x: -900, y: ground, width: W + 1800, height: H + 900, fill: '#86c763' });
    st.el('rect', { ...all, fill: '#fffaf0', opacity: 0.6 });

    const k = tall ? 1.2 : 1;
    const top = ground + 18 - 252 * k;
    const big = st.el('g', { transform: `translate(${W / 2 - 200 * k} ${top}) scale(${k})` });
    const see = seesaw(st);
    big.append(...[...st.svg.children].slice(-2)); // base and plank
    const sides = [see.left, see.right];
    const hoho = st.hohoAt(tall ? 52 : W * 0.07 + 20, H - 8, tall ? Math.max(0.55, Math.min(1, (H - ground - 12) / 105)) : 0.75);

    const size = tall ? Math.min(72, H * 0.115) : Math.min(62, H * 0.23);
    const spots = tall
      ? [[68, 0.21], [200, 0.23], [332, 0.21], [112, 0.42], [288, 0.42]].map(([x, y]) => [x, H * y])
      : friends.map((_, i) => [W * (0.14 + i * 0.18), H * (i % 2 ? 0.36 : 0.3)]);
    const pics = friends.map((f, i) => {
      const p = item(st, spots[i][0], spots[i][1], f[0], size, f[1].replace(/^(a|an) /, ''), () => { void tap(i); });
      p.setAttribute('data-role', 'scene-pick');
      return p;
    });
    const bob = (i: number, yes: boolean) => pics[i].children[1].classList.toggle('mi-bob', yes);

    let angle = 0; // how far the plank leans, in degrees
    const lean = (d: number) => { angle = d * 15; see.tilt(d); };
    const balance = () => on.length < 2 ? (on.length ? -1 : 0) : Math.sign(friends[on[1]][2] - friends[on[0]][2]);
    /** Where the end of the plank is on the page. */
    const end = (side: number) => {
      const a = angle * Math.PI / 180, x = side ? 105 : -105, y = -12;
      return [W / 2 + (x * Math.cos(a) - y * Math.sin(a)) * k, top + (196 + x * Math.sin(a) + y * Math.cos(a)) * k];
    };
    const seat = (i: number, side: number) => { bob(i, false); sides[side].append(pics[i]); st.place(pics[i], 0, 0, 0, ON / k); };

    let busy = false;
    async function tap(i: number) {
      if (busy || on.includes(i)) return;
      busy = true;
      if (on.length > 1) { // the old pair flies home first
        const back = on.map((j, side) => {
          const [x, y] = end(side), p = pics[j];
          st.svg.append(p);
          st.place(p, x, y, angle, ON);
          return st.go(p, spots[j][0], spots[j][1], { ms: 450, ease: 'ease-in-out' }).then(() => bob(j, true));
        });
        on = [];
        lean(0);
        await Promise.all(back);
      }
      const side = on.length, [x, y] = end(side);
      on = [...on, i];
      bob(i, false);
      st.svg.append(pics[i]);
      await st.go(pics[i], x, y, { r: angle, s: ON, ms: 600, ease: 'cubic-bezier(.45,-0.35,.55,1)' });
      if (!st.alive() || !pics[i].isConnected) return;
      seat(i, side);
      st.play(pics[i].children[1], [{ scale: '1.2 .8' }, { scale: '1 1' }], { duration: 240 });
      lean(balance()); hoho.mood('wow'); hoho.jump(); ctx.sfx.tick();
      say(line());
      busy = false;
    }

    on.forEach(seat);
    if (on.length) lean(balance());
  }

  st.root.classList.add('mi-heavy');
  draw();
  if (typeof ResizeObserver === 'function') {
    const watch = new ResizeObserver(() => { if (st.alive()) draw(); else watch.disconnect(); });
    watch.observe(st.root);
  }
  say(line());
}
