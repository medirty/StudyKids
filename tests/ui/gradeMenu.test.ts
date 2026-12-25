import { describe, it, expect, vi } from 'vitest';
import { renderGradeMenu } from '../../src/ui/screens/gradeMenu';
import { fakeToy } from '../fixtures/fakeToy';
import type { Speech } from '../../src/core/types';

describe('renderGradeMenu', () => {
  it('shows grades 1-3 and opens a subject straight from the home page', () => {
    const el = document.createElement('div');
    const onGrade = vi.fn();
    const onOpen = vi.fn();
    const speech = { available: true, speak: vi.fn(() => Promise.resolve()), stop: vi.fn() } as unknown as Speech;
    const view = renderGradeMenu(el, { openGrades: [1, 3], toys: [fakeToy], speech, onGrade, onOpen, hrefFor: (g, s) => `#/k/${g}/${s}` });
    const tabs = Array.from(el.querySelectorAll<HTMLElement>('[data-role="grade-card"]'));
    expect(tabs.map(c => c.dataset.grade)).toEqual(['1', '2', '3']);
    tabs[1].click();
    expect(onGrade).not.toHaveBeenCalled();
    expect(tabs[1].getAttribute('aria-disabled')).toBe('true');
    expect(tabs[1].textContent).toContain('🔒 Soon');
    expect(el.querySelector('[data-role="play-grade"]')).toBeNull();
    tabs[2].click();
    expect(onGrade).toHaveBeenCalledWith(3);
    expect(el.querySelectorAll('[data-role="subject"], [data-role="subject-locked"]').length).toBe(8);
    el.querySelector<HTMLElement>('[data-role="subject"]')!.click();
    expect(onOpen).toHaveBeenCalledWith(3, 'math');
    view.destroy();
    expect(el.children.length).toBe(0);
  });
});
