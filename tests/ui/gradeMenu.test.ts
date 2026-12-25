import { describe, it, expect, vi } from 'vitest';
import { renderGradeMenu } from '../../src/ui/screens/gradeMenu';

describe('renderGradeMenu', () => {
  it('renders only the visible grades (1-3); open ones pick, closed ones are inert', () => {
    const el = document.createElement('div');
    const onPick = vi.fn();
    const view = renderGradeMenu(el, { openGrades: [1, 3], onPick });
    const cards = Array.from(el.querySelectorAll<HTMLElement>('[data-role="grade-card"]'));
    expect(cards.map(c => c.dataset.grade)).toEqual(['1', '2', '3']);
    cards[1].click();
    expect(onPick).not.toHaveBeenCalled();
    expect(cards[1].getAttribute('aria-disabled')).toBe('true');
    expect(cards[1].textContent).toContain('🔒 Soon');
    const play = el.querySelector<HTMLButtonElement>('[data-role="play-grade"]')!;
    expect(play.textContent).toBe('Play Grade 1');
    cards[2].click();
    expect(onPick).not.toHaveBeenCalled();
    expect(el.querySelectorAll('[data-role="preview-subject"]').length).toBe(3);
    expect(el.querySelector('[data-role="grade-preview"]')!.textContent).toContain('area, angles');
    play.click();
    expect(onPick).toHaveBeenCalledWith(3);
    expect(el.querySelectorAll('[data-role="speak"]').length).toBe(0);
    view.destroy();
    expect(el.children.length).toBe(0);
  });
});
