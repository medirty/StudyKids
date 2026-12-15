import { button } from './dom';
import { isFast, setFast } from '../core/demoSpeed';

/** "Faster" switch for explanations. Works for every subject and grade, and applies at once, even mid-demo. */
export function speedButton(): HTMLButtonElement {
  const b = button('', () => { setFast(!isFast()); paint(); }, 'bg-violet-100 text-violet-900 border-2 border-violet-200 text-base', 'speed');
  const paint = () => {
    b.textContent = isFast() ? '🐢 Normal speed' : '⏩ Faster';
    b.setAttribute('aria-pressed', String(isFast()));
  };
  paint();
  return b;
}
