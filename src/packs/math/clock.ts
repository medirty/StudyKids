import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { pick, randInt } from '../../core/rng';
import { hourMinute, sameTime, spokenTime } from '../../toys/math/clock/time';

export type ClockQuestion = Question & { target: number };

const STAGE3_MINUTES = [0, 0, 15, 15, 15, 30, 30, 30, 45, 45, 45, 5, 10, 20, 25, 35, 40, 50, 55];

function phraseOf(total: number): string {
  return spokenTime(total, false).phrase;
}

function minuteMatches(a: number, b: number): boolean {
  const d = Math.abs(hourMinute(a).minute - hourMinute(b).minute);
  return d <= 1 || d === 59;
}

function generateQuestions(stage: Stage, count: number, rng: Rng): ClockQuestion[] {
  const out: ClockQuestion[] = [];
  let prev = -1;
  for (let i = 0; i < count; i++) {
    let target: number;
    do {
      const hour = randInt(rng, 0, 11);
      const minute = stage === 1 ? pick(rng, [0, 30]) : pick(rng, STAGE3_MINUTES);
      target = hour * 60 + minute;
    } while (target === prev);
    prev = target;
    out.push({ id: `q${i + 1}`, prompt: `Show me ${phraseOf(target)}`, target });
  }
  return out;
}

export const clockPack: ContentPack<ClockQuestion, number> = {
  generateQuestions,
  check(q, answer) {
    if (sameTime(q.target, answer)) return { correct: true };
    const cur = hourMinute(answer);
    const tgt = hourMinute(q.target);
    let hint = `You set ${phraseOf(answer)}. `;
    if (!minuteMatches(q.target, answer)) {
      if (tgt.minute > 30 && cur.minute <= 30) hint += 'Hint: look at the long blue hand. "To" means the left (purple) side of the clock!';
      else if (tgt.minute > 0 && tgt.minute <= 30 && (cur.minute > 30 || cur.minute === 0)) hint += 'Hint: look at the long blue hand. "Past" means the right (green) side of the clock!';
      else hint += 'Check where the long blue hand is pointing!';
    } else if (tgt.minute > 30) {
      hint += `Your long blue hand is right! Now check the short red hand. It should be almost at ${tgt.nextHour12}!`;
    } else {
      hint += `Your long blue hand is right! Now point the short red hand toward ${tgt.hour12}!`;
    }
    return { correct: false, hint };
  },
  explain(q, answer) {
    const tgt = hourMinute(q.target);
    const { zone } = spokenTime(q.target, false);
    let why: string;
    if (!minuteMatches(q.target, answer)) {
      why = zone === 'to' ? '"to" means BEFORE the next hour, so the long hand goes on the left side.'
        : zone === 'past' ? '"past" means AFTER the hour, so the long hand goes on the right side.'
        : "At o'clock the long hand points straight up to 12.";
    } else {
      why = 'The long hand was right, but the short hand shows the hour.';
      if (zone === 'to') why += ` For "to" times the short hand is almost at ${tgt.nextHour12}.`;
    }
    const how = `Put the long blue hand on ${tgt.minute === 0 ? 12 : tgt.minute / 5} and the short red hand ${tgt.minute !== 0 ? 'near' : 'on'} ${tgt.hour12}.`;
    return { why, how };
  },
};
