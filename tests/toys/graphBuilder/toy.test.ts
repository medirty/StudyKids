import { describe, it, expect } from 'vitest';
import { graphBuilderToy } from '../../../src/toys/math/graphBuilder';
import { MAX_COUNT, SORT_ITEMS, summary, twoWayBox, type GraphQuestion } from '../../../src/packs/math/graphBuilder';
import { toysFor } from '../../../src/content/registry';
import { mulberry32 } from '../../../src/core/rng';
import type { Stage, ToyContext } from '../../../src/core/types';

const mkCtx = (stage: Stage): ToyContext => ({
  stage, autoRead: false,
  speech: { speak: async () => {}, stop() {}, available: true },
  sfx: { tick() {}, success() {}, tryAgain() {} },
  celebrate() {},
});
const gen = (stage: Stage, n = 300, seed = 5) => graphBuilderToy.generateQuestions(stage, n, mulberry32(seed));
const $ = (el: HTMLElement, role: string) => el.querySelector<HTMLElement>(`[data-role="${role}"]`)!;
const all = (el: HTMLElement, role: string) => [...el.querySelectorAll<HTMLElement>(`[data-role="${role}"]`)];
const cats = (q: GraphQuestion) => { if (q.view.type !== 'chart') throw new Error('no chart'); return q.view.cats; };
const sum = (q: GraphQuestion) => cats(q).reduce((s, c) => s + c.n, 0);

describe('meta and registry', () => {
  it('is a statistics toy for grades 1 to 3', () => {
    expect(graphBuilderToy.meta.stages).toEqual([1, 2, 3]);
    expect(graphBuilderToy.meta.strand).toBe('statistics');
    for (const g of [1, 2, 3] as Stage[]) expect(toysFor('math', g).map(t => t.meta.id)).toContain('graphBuilder');
  });
});

describe('generateQuestions', () => {
  it.each([1, 2, 3] as Stage[])('grade %i: answer is among unique options, with a soft tip and note', stage => {
    for (const x of gen(stage)) {
      expect(x.options, x.prompt).toContain(x.target);
      expect(new Set(x.options).size).toBe(x.options.length);
      expect(x.options.length).toBeGreaterThanOrEqual(2);
      expect(x.options.length).toBeLessThanOrEqual(4);
      expect(x.tip.length).toBeGreaterThan(5);
      expect(x.note.length).toBeGreaterThan(5);
    }
  });

  it('each grade asks its own kinds of question', () => {
    expect(new Set(gen(1).map(x => x.kind))).toEqual(new Set(['read', 'most', 'least', 'count', 'sortBox']));
    expect(new Set(gen(2).map(x => x.kind))).toEqual(new Set(['read', 'most', 'least', 'diff', 'total', 'same', 'count', 'match', 'sortBox']));
    expect(new Set(gen(3).map(x => x.kind))).toEqual(new Set(['read', 'most', 'least', 'diff', 'range', 'total', 'same', 'match', 'sets']));
  });

  it('grade 1 has 3 kinds of thing and small numbers, grade 3 uses tally and bar charts', () => {
    for (const x of gen(1).filter(y => y.view.type === 'chart')) {
      expect(cats(x)).toHaveLength(3);
      for (const c of cats(x)) expect(c.n).toBeLessThanOrEqual(MAX_COUNT[1]);
    }
    const styles = new Set(gen(3).flatMap(x => (x.view.type === 'chart' ? [x.view.style] : [])));
    expect(styles).toEqual(new Set(['tally', 'bars', 'picto', 'table']));
    expect(new Set(gen(1).flatMap(x => (x.view.type === 'chart' ? [x.view.style] : [])))).toEqual(new Set(['blocks', 'picto', 'table']));
  });

  it('read, most, least, diff, range, total and same agree with the data', () => {
    for (const stage of [1, 2, 3] as Stage[]) for (const x of gen(stage, 400)) {
      if (x.view.type !== 'chart') continue;
      const c = cats(x), n = (l: string) => c.find(k => k.label === l)!.n;
      const by = [...c].sort((a, b) => b.n - a.n);
      if (x.kind === 'read') expect(x.target).toBe(String(n(x.prompt.replace('How many chose ', '').replace('?', ''))));
      if (x.kind === 'most') { expect(x.target).toBe(by[0].label); expect(by[0].n).toBeGreaterThan(by[1].n); }
      if (x.kind === 'least') { expect(x.target).toBe(by.at(-1)!.label); expect(by.at(-1)!.n).toBeLessThan(by.at(-2)!.n); }
      if (x.kind === 'range') expect(x.target).toBe(String(by[0].n - by.at(-1)!.n));
      if (x.kind === 'total') expect(x.target).toBe(String(sum(x)));
      if (x.kind === 'diff') {
        const m = /more chose (.+) than (.+)\?/.exec(x.prompt)!;
        expect(x.target).toBe(String(n(m[1]) - n(m[2])));
        expect(Number(x.target)).toBeGreaterThan(0);
      }
      if (x.kind === 'same') {
        const first = x.prompt.replace('Which one has the same number as ', '').replace('?', '');
        expect(n(x.target)).toBe(n(first));
        expect(x.target).not.toBe(first);
        expect(c.filter(k => k.n === n(first))).toHaveLength(2);
        expect(x.options).not.toContain(first);
      }
    }
  });

  it('count and match agree with the loose pictures', () => {
    for (const stage of [1, 2, 3] as Stage[]) for (const x of gen(stage, 300)) {
      if (x.view.type !== 'raw') continue;
      const items = x.view.items;
      if (x.kind === 'count') {
        expect(items.length).toBeLessThanOrEqual(18);
        expect(new Set(items).size).toBe(stage === 1 ? 2 : 3);
        // the question names a kind; the right number is how many of that kind's picture there are
        const counts = Object.values(items.reduce<Record<string, number>>((m, e) => ({ ...m, [e]: (m[e] ?? 0) + 1 }), {}));
        expect(counts).toContain(Number(x.target));
      }
      if (x.kind === 'match') {
        const counts = new Map<string, number>();
        for (const e of items) counts.set(e, (counts.get(e) ?? 0) + 1);
        const found = [...counts.values()].sort().join();
        const given = x.target.split(', ').map(s => Number(s.split(' ').at(-1))).sort().join();
        expect(given).toBe(found);
        expect(x.options).toHaveLength(4);
      }
    }
  });

  it('sort box: the answer is the colour of the item', () => {
    for (const x of gen(1, 200).filter(y => y.kind === 'sortBox')) {
      expect(x.options).toHaveLength(2);
      expect(x.options).toContain(x.target);
    }
  });

  it('sort box grade 2: four boxes, colour and fruit, one right answer', () => {
    const qs = gen(2, 300).filter(y => y.kind === 'sortBox');
    expect(qs.length).toBeGreaterThan(0);
    for (const x of qs) {
      expect(x.options).toHaveLength(4);
      expect(new Set(x.options).size).toBe(4);
      expect(x.options).toContain(x.target);
      const it = SORT_ITEMS.find(i => x.prompt.includes(`the ${i.name} `))!;
      expect(x.target).toBe(twoWayBox(it.colour, it.fruit));
    }
  });

  it('Venn and Carroll answers agree with the numbers', () => {
    const qs = gen(3, 400).filter(x => x.kind === 'sets');
    expect(new Set(qs.map(x => x.view.type === 'sets' && x.view.style))).toEqual(new Set(['venn', 'carroll']));
    for (const x of qs) {
      if (x.view.type !== 'sets') throw new Error('no sets');
      const d = x.view.data;
      const want = x.prompt.includes(' both ') ? d.both : x.prompt.includes(' only ') ? d.onlyA : x.prompt.includes(' neither ') ? d.neither : d.onlyA + d.both;
      expect(x.target).toBe(String(want));
    }
  });

  it('summary lists the counts in order', () => {
    expect(summary([{ label: 'Dog', emoji: '🐶', n: 3 }, { label: 'Cat', emoji: '🐱', n: 1 }])).toBe('Dog 3, Cat 1');
  });
});

describe('check', () => {
  it('accepts the right answer and gives a soft hint for a wrong one', () => {
    for (const stage of [1, 2, 3] as Stage[]) for (const x of gen(stage, 60)) {
      expect(graphBuilderToy.check(x, x.target).correct).toBe(true);
      const r = graphBuilderToy.check(x, x.options.find(o => o !== x.target)!);
      expect(r.correct).toBe(false);
      expect(r.hint).toBe(x.tip);
      expect(graphBuilderToy.check(x, null).correct).toBe(false);
    }
  });
});

describe('challenge view', () => {
  it('shows the picture and does not mark the answer', () => {
    for (const stage of [1, 2, 3] as Stage[]) for (const x of gen(stage, 80)) {
      const el = document.createElement('div');
      const v = graphBuilderToy.renderChallenge(el, x, mkCtx(stage));
      expect(all(el, 'graph-picture')).toHaveLength(1);
      expect(el.innerHTML).not.toContain('is-selected');
      expect(v.getAnswer()).toBeNull();
      all(el, 'choice')[0].click();
      expect(v.getAnswer()).toBe(x.options[0]);
      v.destroy();
    }
  });
  it('each chart style draws one box, row or bar per kind', () => {
    const el = document.createElement('div');
    for (const x of gen(3, 100).filter(y => y.view.type === 'chart')) {
      const host = document.createElement('div');
      graphBuilderToy.renderChallenge(host, x, mkCtx(3));
      expect(host.querySelectorAll('[data-role^="chart-"]')).toHaveLength(1);
      if (x.view.type === 'chart' && x.view.style === 'tally') expect(host.querySelectorAll('[data-role="tally"]')).toHaveLength(cats(x).length);
      el.append(host);
    }
  });
});

describe('explore teaches what challenge asks', () => {
  const open = (stage: Stage) => { const el = document.createElement('div'); const v = graphBuilderToy.explore(el, mkCtx(stage)); return { el, v }; };

  it('grade 1: adding votes changes the graph and says most and least', () => {
    const { el, v } = open(1);
    expect($(el, 'graph-verdict').textContent).toContain('The most is Grapes with 4');
    expect($(el, 'graph-verdict').textContent).not.toContain('Altogether');
    $(el, 'vote-1').click();
    $(el, 'vote-1').click();
    $(el, 'vote-1').click();
    expect($(el, 'graph-verdict').textContent).toContain('Banana');
    v.destroy();
  });

  it('grade 2: says how many more and how many altogether, and can start again', () => {
    const { el, v } = open(2);
    expect($(el, 'graph-verdict').textContent).toMatch(/more than/);
    expect($(el, 'graph-verdict').textContent).toContain('Altogether there are 10');
    $(el, 'style-table').click();
    expect(all(el, 'chart-table')).toHaveLength(1);
    $(el, 'graph-clear').click();
    expect($(el, 'graph-verdict').textContent).toContain('Tap a picture');
    v.destroy();
  });

  it('grade 3: tally and bar charts, and a Venn diagram you can tap', () => {
    const { el, v } = open(3);
    expect(all(el, 'chart-tally')).toHaveLength(1);
    $(el, 'style-bars').click();
    expect(all(el, 'chart-bars')).toHaveLength(1);
    expect($(el, 'graph-verdict').textContent).toContain('more than');
    el.querySelector<SVGElement>('[data-region="both"]')!.dispatchEvent(new Event('click'));
    expect($(el, 'sets-verdict').textContent).toContain('in both groups');
    $(el, 'sets-carroll-btn').click();
    el.querySelector<HTMLElement>('[data-region="onlyA"]')!.click();
    expect($(el, 'sets-verdict').textContent).toContain('only pizza');
    v.destroy();
  });

  it('grade 2 sorts by colour and fruit into four boxes, with a soft reply when it is wrong', () => {
    const { el, v } = open(2);
    $(el, 'box-Red fruit').click();
    expect($(el, 'sort-verdict').textContent).toContain('Yes!');
    $(el, 'box-Yellow fruit').click();
    expect($(el, 'sort-verdict').textContent).toContain('Is it a fruit?');
    expect($(el, 'sort-verdict').textContent).not.toMatch(/wrong/i);
    v.destroy();
  });

  it('grade 1 can sort an item into a box, with a soft reply when it is wrong', () => {
    const { el, v } = open(1);
    $(el, 'box-Red things').click();
    expect($(el, 'sort-verdict').textContent).toContain('Yes!');
    $(el, 'box-Yellow things').click();
    expect($(el, 'sort-verdict').textContent).toContain('Which box has that colour?');
    expect($(el, 'sort-verdict').textContent).not.toMatch(/wrong/i);
    v.destroy();
  });

  it.each([2, 3] as Stage[])('grade %i: count loose pictures, then write the counts in a table (what "match" asks)', stage => {
    const { el, v } = open(stage);
    expect(all(el, 'count-row')).toHaveLength(3);
    expect($(el, 'count-cell-0').textContent).toBe('?');
    $(el, 'count-row-0').click();
    expect($(el, 'count-cell-0').textContent).toMatch(/^\d+$/);
    expect($(el, 'count-cell-1').textContent).toBe('?');
    expect($(el, 'count-verdict').textContent).not.toContain('matches');
    $(el, 'count-row-1').click();
    $(el, 'count-row-2').click();
    expect($(el, 'count-verdict').textContent).toContain('matches the pictures');
    const total = all(el, 'count-pictures')[0].querySelectorAll('span').length;
    expect([0, 1, 2].reduce((s, i) => s + Number($(el, `count-cell-${i}`).textContent), 0)).toBe(total);
    $(el, 'count-next').click();
    expect($(el, 'count-cell-0').textContent).toBe('?');
    v.destroy();
  });

  it('grade 1: count loose pictures of two kinds (what "count" asks), no table', () => {
    const { el, v } = open(1);
    expect(all(el, 'count-row')).toHaveLength(2);
    expect($(el, 'count-cell-0').textContent).toBe('?');
    $(el, 'count-row-0').click();
    expect($(el, 'count-cell-0').textContent).toMatch(/^\d+$/);
    expect($(el, 'count-cell-1').textContent).toBe('?');
    expect($(el, 'count-verdict').textContent).not.toContain('table');
    $(el, 'count-row-1').click();
    expect($(el, 'count-verdict').textContent).toContain('You counted every kind');
    const total = all(el, 'count-pictures')[0].querySelectorAll('span').length;
    expect([0, 1].reduce((s, i) => s + Number($(el, `count-cell-${i}`).textContent), 0)).toBe(total);
    $(el, 'count-next').click();
    expect($(el, 'count-cell-0').textContent).toBe('?');
    v.destroy();
  });

  it('grade 3 Make a graph is not the same as grade 2: bigger numbers and the range', () => {
    const g2 = open(2), g3 = open(3);
    expect($(g2.el, 'graph-verdict').textContent).toContain('Altogether there are 10');
    expect($(g2.el, 'graph-verdict').textContent).not.toContain('range');
    expect($(g3.el, 'graph-verdict').textContent).toContain('Altogether there are 24');
    expect($(g3.el, 'graph-verdict').textContent).toContain('The range is 6');
    expect($(g3.el, 'graph-verdict').textContent).not.toBe($(g2.el, 'graph-verdict').textContent);
    expect(all(g2.el, 'chart-tally')).toHaveLength(0);
    g2.v.destroy(); g3.v.destroy();
  });

  it('the vote buttons stop at the top of the graph', () => {
    const { el, v } = open(1);
    for (let i = 0; i < 20; i++) $(el, 'vote-0').click();
    expect($(el, 'graph-verdict').textContent).toContain('most the graph can hold');
    v.destroy();
  });
});
