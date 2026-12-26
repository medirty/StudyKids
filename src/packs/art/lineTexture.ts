import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, shuffle } from '../../core/rng';
import { LINES, TEXTURES, tex } from './lineDraw';

export type LineKind = 'find' | 'name' | 'marks' | 'feel';
export interface TextOption { id: string; label: string; emoji?: string }
/** A picture card. `variant` only changes small details, so the same id looks a little different each time. */
export interface Pic { id: string; variant: number }

/**
 * Grade 1 learns line kinds: tap the named line (find), or name the line you see (name).
 * Grade 2 learns texture marks: tap the marks that show a texture (marks), or say what texture marks show (feel).
 */
type LineBase = Question & { kind: LineKind; topic: string; emoji: string; tip: string; note: string };
export type LineQuestion = LineBase & (
  | { kind: 'find' | 'marks'; pics: Pic[]; target: string }
  | { kind: 'name' | 'feel'; show: Pic; options: TextOption[]; target: string }
);
/** The chosen picture id or option id. */
export type LineAnswer = string | null;

type Made = LineQuestion extends infer U ? (U extends unknown ? Omit<U, 'id'> : never) : never;

// ---------- questions ----------
const vary = (rng: Rng) => (rng() < 0.5 ? 0 : 1);
const optOf = (id: string, label: string, emoji?: string): TextOption => ({ id, label, emoji });

function findLine(rng: Rng): Made {
  const t = pick(rng, LINES);
  const others = shuffle(rng, LINES.filter(l => l.id !== t.id)).slice(0, 2);
  return { kind: 'find', topic: t.id, emoji: '🖍️', prompt: `Tap the ${t.name} line.`,
    pics: shuffle(rng, [t, ...others]).map(l => ({ id: l.id, variant: vary(rng) })), target: t.id,
    tip: `Look at how the line moves. Which one is ${t.name}?`,
    note: `A ${t.name} line looks like this.` };
}

function nameLine(rng: Rng): Made {
  const t = pick(rng, LINES);
  const others = shuffle(rng, LINES.filter(l => l.id !== t.id)).slice(0, 2);
  return { kind: 'name', topic: t.id, emoji: '✏️', prompt: 'What kind of line is this?',
    show: { id: t.id, variant: vary(rng) },
    options: shuffle(rng, [t, ...others]).map(l => optOf(l.id, l.name[0].toUpperCase() + l.name.slice(1))), target: t.id,
    tip: 'Follow the line with your finger. Does it bend, jump or go straight?',
    note: `This is a ${t.name} line.` };
}

function marksFor(rng: Rng): Made {
  const t = pick(rng, TEXTURES);
  const others = shuffle(rng, TEXTURES.filter(x => x.id !== t.id)).slice(0, 2);
  return { kind: 'marks', topic: t.id, emoji: t.emoji, prompt: `Which marks show something ${t.name}?`,
    pics: shuffle(rng, [t, ...others]).map(x => ({ id: x.id, variant: vary(rng) })), target: t.id,
    tip: `Picture ${t.thing}. How would you draw it with marks?`,
    note: tex(t.id).feel };
}

function feelOf(rng: Rng): Made {
  const t = pick(rng, TEXTURES);
  const others = shuffle(rng, TEXTURES.filter(x => x.id !== t.id)).slice(0, 2);
  const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
  return { kind: 'feel', topic: t.id, emoji: '🖐️', prompt: 'How would this feel to touch?',
    show: { id: t.id, variant: vary(rng) },
    options: shuffle(rng, [t, ...others]).map(x => optOf(x.id, cap(x.name), x.emoji)), target: t.id,
    tip: 'Look at the marks. Are they dots, long lines, points or humps?',
    note: tex(t.id).feel };
}

/** Things that are not the examples in TEXTURES, so the child has to think how they feel. */
const THINGS: Record<string, string[]> = {
  rough: ['tree bark', 'sandpaper'],
  smooth: ['a glass window', 'a balloon'],
  spiky: ['a cactus', 'a holly leaf'],
  bumpy: ['a toad', 'a stone path'],
};

function marksForThing(rng: Rng): Made {
  const t = pick(rng, TEXTURES);
  const thing = pick(rng, THINGS[t.id]);
  const others = shuffle(rng, TEXTURES.filter(x => x.id !== t.id)).slice(0, 2);
  return { kind: 'marks', topic: `${t.id}-${thing}`, emoji: '✏️', prompt: `Which marks would you use to draw ${thing}?`,
    pics: shuffle(rng, [t, ...others]).map(x => ({ id: x.id, variant: vary(rng) })), target: t.id,
    tip: 'Think how it feels to touch. Then look for marks that feel the same.',
    note: `It feels ${t.name}. ${tex(t.id).feel}` };
}

const MAKERS: Partial<Record<Stage, ((rng: Rng) => Made)[]>> = {
  1: [findLine, nameLine],
  2: [marksFor, marksForThing, feelOf],
};

const keyOf = (x: Made) => `${x.kind}|${x.topic}`;

function generateQuestions(stage: Stage, count: number, rng: Rng): LineQuestion[] {
  const makers = MAKERS[stage];
  if (!makers) return [];
  const seen: string[] = [];
  return Array.from({ length: count }, (_, i) => {
    const q = drawFresh(seen, () => pick(rng, makers)(rng), keyOf);
    return { ...q, id: `lt${stage}-${i}` } as LineQuestion;
  });
}

/** Explore: grade 1 draws each kind of line on paper, grade 2 stamps marks wherever you tap. Own examples, not the Challenge bank. */
export interface Explore1 { title: string; intro: string; again: string; done: string }
export interface Mark { id: string; name: string; emoji: string; texture: string }
export interface Explore2 { title: string; intro: string; marks: Mark[]; need: number; done: string }
export interface ExploreAll { 1: Explore1; 2: Explore2 }
export const EXPLORE: ExploreAll = {
  1: { title: '🖍️ Line paper', intro: 'Tap a line to draw it on the paper.', again: 'Try a different line.',
    done: '🎉 You drew every kind of line!' },
  2: { title: '🪨 Make a texture', intro: 'Pick a mark. Tap the paper to stamp it.',
    marks: [
      { id: 'dot', name: 'Dots', emoji: '⚫', texture: 'rough' },
      { id: 'dash', name: 'Long lines', emoji: '➖', texture: 'smooth' },
      { id: 'point', name: 'Points', emoji: '🔺', texture: 'spiky' },
      { id: 'hump', name: 'Humps', emoji: '🟤', texture: 'bumpy' },
    ],
    need: 4, done: '🎉 You made four textures!' },
};

export const lineTexturePack: ContentPack<LineQuestion, LineAnswer> & { explore: typeof EXPLORE } = {
  generateQuestions,
  explore: EXPLORE,
  check(q, answer) {
    if (answer === null) return { correct: false, hint: 'Pick one first!' };
    return answer === q.target ? { correct: true } : { correct: false, hint: q.tip };
  },
  explain(q, answer) {
    return { why: answer === null ? 'No answer was given yet.' : 'Here is how it works.', how: q.note };
  },
};
