export type Rng = () => number; // [0,1)
export type Stage = 1 | 2 | 3 | 4 | 5 | 6;
export type SubjectId = 'math' | 'english' | 'science' | 'gp' | 'wellbeing' | 'art' | 'music' | 'computing';
export type Mode = 'explore' | 'challenge';
// prompt: shown (and spoken unless `spoken` is set). spoken: words for symbol-heavy prompts ("4 times 3").
export interface Question { id: string; prompt: string; spoken?: string }
export interface CheckResult { correct: boolean; hint?: string }
export interface Explanation { why: string; how: string }
export interface Speech { speak(text: string, opts?: { onWord?: (charIndex: number) => void }): Promise<void>; stop(): void; available: boolean }
export interface Sfx { tick(major?: boolean): void; success(): void; tryAgain(): void }
// pack: the toy's loaded content pack, added by composeToy. Engines use it (via packOf) for Explore and Show me,
// so they never import content themselves.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface ToyContext { stage: Stage; autoRead: boolean; speech: Speech; sfx: Sfx; celebrate(): void; pack?: ContentPack<any, any> }
export interface View { destroy(): void }
export interface ChallengeView<A> extends View { getAnswer(): A; reset(): void; /** Optional: resolves when the scene has finished acting out the answer; Check waits for it before the verdict. */ settle?(): Promise<void> | void; /** Optional: false while nothing is chosen yet, so Check does not count an attempt. */ hasAnswer?(): boolean }
// objective may differ per grade: { 1: '...', 4: '...' }
// strand groups the toy list for Math (Cambridge strands). Other subjects may omit it.
export type Strand = 'number' | 'geometry' | 'statistics';
export interface ToyMeta { id: string; strand?: Strand; subject: SubjectId; stages: Stage[]; title: string; icon: string; objective: string | Partial<Record<Stage, string>> }
// Engine: public part of a toy (UI and animation). Loaded when the toy opens (src/content/toyCode.ts); the menus only use its meta.
export interface ToyEngine<Q extends Question = Question, A = unknown> {
  meta: ToyMeta;
  explore(el: HTMLElement, ctx: ToyContext): View;
  renderChallenge(el: HTMLElement, q: Q, ctx: ToyContext): ChallengeView<A>;
  describeAnswer(q: Q, answer: A): string; // "You made 4:15 (15 past 4)"
  demonstrate?(el: HTMLElement, q: Q, ctx: ToyContext): Promise<View>; // renders and animates the correct answer
}
// Content pack: questions, hints and explanations. Loaded per toy via loadContentPack (src/content/packs.ts),
// so the server can withhold it for locked subjects (Phase 3).
export interface ContentPack<Q extends Question = Question, A = unknown> {
  generateQuestions(stage: Stage, count: number, rng: Rng): Q[];
  check(q: Q, answer: A): CheckResult;
  explain(q: Q, answer: A): Explanation;
}
export interface Toy<Q extends Question = Question, A = unknown> extends ToyEngine<Q, A>, ContentPack<Q, A> {}
