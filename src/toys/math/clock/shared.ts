// Plain helpers used by both the engine and the content pack (no questions or answers here).
import type { ClockQuestion } from '../../../packs/math/clock';
import { digital24, hour24 } from './time';

export function correctRead24(q: Extract<ClockQuestion, { kind: 'read24' }>): string {
  return digital24(hour24(q.target, q.pm), q.target % 60);
}
