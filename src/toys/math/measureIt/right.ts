/** A longer train is any train longer than the other one; every other question has one right answer. */
export const isRight = (q: { kind: string; target: string; given?: string }, answer: string | null) =>
  answer !== null && (q.kind === 'train' ? parseInt(answer, 10) > parseInt(q.given!, 10) : answer === q.target);
