import type { Stage, SubjectId, ToyEngine } from '../core/types';
import { META } from './toyMeta';

// A toy in the list: only its meta is needed. Its code and content load when it opens (resolveToy in src/content/packs.ts).
export type AnyToyEntry = Pick<ToyEngine, 'meta'>;

export const TOYS: AnyToyEntry[] = Object.values(META).map(meta => ({ meta }));

export function toysFor(subject: SubjectId, stage: Stage): AnyToyEntry[] {
  return TOYS.filter(t => t.meta.subject === subject && t.meta.stages.includes(stage));
}

export function findToy(id: string): AnyToyEntry | undefined {
  return TOYS.find(t => t.meta.id === id);
}
