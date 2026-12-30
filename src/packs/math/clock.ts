import type { ContentPack, Question, Rng, Stage } from '../../core/types';
import { drawFresh, pick, randInt, shuffle } from '../../core/rng';
import { mixKinds } from '../../core/mix';
import { correctRead24 } from '../../toys/math/clock/shared';
import { digital24, digitalTime, hour24, hourMinute, sameTime, spokenDigital, spokenTime } from '../../toys/math/clock/time';

export type ClockFormat = 'words' | 'digital12' | 'digital24';
export type ClockQuestion = Question & (
  | { kind: 'show'; target: number; format: ClockFormat }
  | { kind: 'read24'; target: number; pm: boolean; options: string[] }
);
/** show: minutes on the 12-hour cycle. read24: the chosen time, e.g. "16:05" ("" when nothing chosen). */
export type ClockAnswer = number | string;

const STAGE3_MINUTES = [0, 0, 15, 15, 15, 30, 30, 30, 45, 45, 45, 5, 10, 20, 25, 35, 40, 50, 55];
const FIVES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

export { correctRead24 };

function phraseOf(total: number): string {
  return spokenTime(total, false).phrase;
}

function minuteMatches(a: number, b: number): boolean {
  const d = Math.abs(hourMinute(a).minute - hourMinute(b).minute);
  return d <= 1 || d === 59;
}

function promptShow(target: number, format: ClockFormat, h24 = 0): { prompt: string; spoken?: string } {
  const { hour12, minute } = hourMinute(target);
  if (format === 'words') return { prompt: `Show me ${phraseOf(target)}` };
  if (format === 'digital12') return { prompt: `Show me ${digitalTime(target)}`, spoken: `Show me ${spokenDigital(hour12, minute, false)}` };
  const h = h24;
  return { prompt: `Show me ${digital24(h, minute)}`, spoken: `Show me ${spokenDigital(h, minute, true)}` };
}

function read24Options(rng: Rng, h24: number, m: number): string[] {
  const twin = h24 >= 12 ? h24 - 12 : h24 + 12;
  const near: [number, number][] = [[h24, (m + 5) % 60], [h24, (m + 55) % 60], [h24 === 23 ? 0 : h24 + 1, m], [h24 === 0 ? 23 : h24 - 1, m]];
  const correct = digital24(h24, m);
  const extra = shuffle(rng, near.map(([h, mm]) => digital24(h, mm)).filter(x => x !== correct && x !== digital24(twin, m))).slice(0, 2);
  return shuffle(rng, [correct, digital24(twin, m), ...extra]);
}

function generateQuestions(stage: Stage, count: number, rng: Rng): ClockQuestion[] {
  const out: ClockQuestion[] = [];
  const seen: string[] = [];
  const kinds: string[] = stage === 4 ? mixKinds(rng, count, { digital24: 6, read24: 4 })
    : stage === 3 ? mixKinds(rng, count, { words: 7, digital12: 3 })
    : stage === 2 ? mixKinds(rng, count, { words: 5, digital12: 5 })
    : Array<string>(count).fill('words');
  // Stage 4: half of each kind is afternoon or evening, so 24-hour times above 12 are common.
  const flags = (n: number) => shuffle(rng, Array.from({ length: n }, (_, i) => i % 2 === 0));
  const pmFlags = { show: flags(kinds.filter(k => k === 'digital24').length), read24: flags(kinds.filter(k => k === 'read24').length) };
  for (let i = 0; i < count; i++) {
    const kind = kinds[i];
    const id = `q${i + 1}`;
    if (kind === 'read24') {
      const pm = pmFlags.read24.pop()!;
      const target = drawFresh(seen, () => randInt(rng, 0, 11) * 60 + pick(rng, FIVES), t => `r${t}${pm}`);
      out.push({ id, kind: 'read24', prompt: 'What time is it on a 24-hour clock?', target, pm, options: read24Options(rng, hour24(target, pm), target % 60) });
      continue;
    }
    let format = kind as ClockFormat;
    const pm = format === 'digital24' ? pmFlags.show.pop()! : false;
    const target = drawFresh(seen, () => {
      const hour = randInt(rng, 0, 11);
      const minute = stage === 1 ? pick(rng, [0, 30]) : stage === 3 ? pick(rng, STAGE3_MINUTES) : pick(rng, FIVES);
      return hour * 60 + minute;
    }, t => `${stage === 2 && t % 60 > 30 ? 'digital12' : format}${t}${pm}`);
    // Grade 2 has not met "to" yet, so a time after half past is written in digits.
    if (stage === 2 && target % 60 > 30) format = 'digital12';
    out.push({ id, kind: 'show', format, target, ...promptShow(target, format, hour24(target, pm)) });
  }
  // never two identical times in a row (the pool is small at Stage 1)
  for (let i = 1; i < out.length; i++) {
    if (out[i].target === out[i - 1].target) {
      const j = out.findIndex((x, k) => k > i && x.target !== out[i].target && x.target !== out[i - 1].target);
      if (j > -1) [out[i], out[j]] = [out[j], out[i]];
    }
  }
  return out;
}

const NOON_HINT = 'Look at the ☀️ or 🌙 badge. After noon the hours keep counting up!';
const AFTERNOON_WHY = 'The badge shows afternoon or evening, so add 12 to the clock hour.';


export const clockPack: ContentPack<ClockQuestion, ClockAnswer> = {
  generateQuestions,
  check(q, answer) {
    if (q.kind === 'read24') {
      if (answer === correctRead24(q)) return { correct: true };
      const twin = typeof answer === 'string' && answer.slice(3) === correctRead24(q).slice(3);
      return { correct: false, hint: twin ? NOON_HINT : 'Read the clock face first, then think: morning or afternoon?' };
    }
    const mins = Number(answer);
    if (sameTime(q.target, mins)) return { correct: true };
    const cur = hourMinute(mins);
    const tgt = hourMinute(q.target);
    const words = q.format === 'words';
    let hint = `You set ${words ? phraseOf(mins) : digitalTime(mins)}. `;
    if (!minuteMatches(q.target, mins)) {
      if (words && tgt.minute > 30 && cur.minute <= 30) hint += 'Hint: look at the long blue hand. "To" means the left (purple) side of the clock!';
      else if (words && tgt.minute > 0 && tgt.minute <= 30 && (cur.minute > 30 || cur.minute === 0)) hint += 'Hint: look at the long blue hand. "Past" means the right (green) side of the clock!';
      else hint += 'Check where the long blue hand is pointing!';
    } else if (q.format !== 'words') {
      hint += 'Your long blue hand is right! Now check the short red hand. Which hour is in the time?';
    } else if (tgt.minute > 30) {
      hint += `Your long blue hand is right! Now check the short red hand. It should be almost at ${tgt.nextHour12}!`;
    } else {
      hint += `Your long blue hand is right! Now point the short red hand toward ${tgt.hour12}!`;
    }
    return { correct: false, hint };
  },
  explain(q, answer) {
    const tgt = hourMinute(q.target);
    if (q.kind === 'read24') {
      const read = digitalTime(q.target);
      const full = correctRead24(q);
      return {
        why: q.pm ? AFTERNOON_WHY : 'The badge shows morning, so the hour stays the same.',
        how: q.pm ? `Read the clock as ${read}, then add 12 hours: ${full}.` : `Read the clock as ${read}. In the morning it is written ${full}.`,
      };
    }
    const { zone } = spokenTime(q.target, false);
    let why: string;
    if (!minuteMatches(q.target, Number(answer))) {
      why = q.format !== 'words' ? 'The number after the dots tells where the long hand goes.'
        : zone === 'to' ? '"to" means BEFORE the next hour, so the long hand goes on the left side.'
        : zone === 'past' ? '"past" means AFTER the hour, so the long hand goes on the right side.'
        : "At o'clock the long hand points straight up to 12.";
    } else {
      why = 'The long hand was right, but the short hand shows the hour.';
      if (zone === 'to' && q.format === 'words') why += ` For "to" times the short hand is almost at ${tgt.nextHour12}.`;
    }
    let how = `Put the long blue hand on ${tgt.minute === 0 ? 12 : tgt.minute / 5} and the short red hand ${tgt.minute !== 0 ? 'near' : 'on'} ${tgt.hour12}.`;
    const h24 = Number(q.prompt.slice(8, 10));
    if (q.format === 'digital24' && h24 >= 12) how += ` For ${h24}, take away 12 to get ${h24 === 12 ? 12 : h24 - 12}.`;
    return { why, how };
  },
};
