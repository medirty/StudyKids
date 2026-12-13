import { describe, it, expect, vi } from 'vitest';
import { renderToyList } from '../../src/ui/screens/toyList';
import { TOYS } from '../../src/content/registry';
import type { Speech, Stage, ToyEngine } from '../../src/core/types';

const speech = (): Speech => ({ available: true, speak: vi.fn(() => Promise.resolve()), stop: vi.fn() });
const fake = (id: string, strand?: 'number' | 'geometry' | 'statistics') =>
  ({ meta: { id, subject: 'math', stages: [1], title: id, icon: '•', objective: 'x', strand } }) as unknown as ToyEngine;

function render(toys: ToyEngine[], subject: 'math' | 'english' = 'math', stage: Stage = 1) {
  const el = document.createElement('div');
  renderToyList(el, { subject, stage, toys, speech: speech(), hrefFor: id => `#/${id}`, onOpen: vi.fn(), onBack: vi.fn() });
  return el;
}

describe('renderToyList strands (F-1.6)', () => {
  it('groups math toys under Number, Geometry & Measure, Statistics & Probability, in that order', () => {
    const el = render([fake('g1', 'geometry'), fake('n1', 'number'), fake('s1', 'statistics'), fake('n2', 'number')]);
    const heads = Array.from(el.querySelectorAll('[data-role="strand-title"]')).map(x => x.textContent);
    expect(heads).toEqual(['Number', 'Geometry & Measure', 'Statistics & Probability']);
    const ids = Array.from(el.querySelectorAll<HTMLAnchorElement>('[data-role="toy-card"]')).map(a => a.getAttribute('href'));
    expect(ids).toEqual(['#/n1', '#/n2', '#/g1', '#/s1']);
  });

  it('skips a heading when no toy of that strand is open for the grade', () => {
    const el = render([fake('n1', 'number')]);
    expect(Array.from(el.querySelectorAll('[data-role="strand-title"]')).map(x => x.textContent)).toEqual(['Number']);
  });

  it('shows toys without a strand as a plain list with no headings', () => {
    const el = render([fake('a'), fake('b')]);
    expect(el.querySelectorAll('[data-role="strand-title"]').length).toBe(0);
    expect(el.querySelectorAll('[data-role="toy-card"]').length).toBe(2);
  });
});

describe('math toys in the registry', () => {
  it('every math toy declares a strand', () => {
    for (const t of TOYS.filter(x => x.meta.subject === 'math')) expect(t.meta.strand, t.meta.id).toBeTruthy();
  });
});
