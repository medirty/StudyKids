import type { Speech } from './types';
import { speechRate } from './demoSpeed';

type VoiceLike = Pick<SpeechSynthesisVoice, 'lang' | 'localService' | 'name'>;

const isEn = (v: VoiceLike) => v.lang.toLowerCase().startsWith('en');
const isGB = (v: VoiceLike) => v.lang.toLowerCase().replace('_', '-') === 'en-gb';

/** en-GB local → any en-* local → any en-* → null (browser default). */
export function pickVoice<T extends VoiceLike>(voices: T[]): T | null {
  return (
    voices.find((v) => isGB(v) && v.localService) ??
    voices.find((v) => isEn(v) && v.localService) ??
    voices.find(isEn) ??
    null
  );
}

const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const TENS = ' ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');

/** Whole numbers below a million as words. */
function words(n: number): string {
  const rest = (unit: number) => (n % unit ? ` ${words(n % unit)}` : '');
  if (n >= 1000) return `${words(Math.floor(n / 1000))} thousand${rest(1000)}`;
  if (n >= 100) return `${ONES[Math.floor(n / 100)]} hundred${rest(100)}`;
  if (n >= 20) return `${TENS[Math.floor(n / 10)]}${n % 10 ? `-${ONES[n % 10]}` : ''}`;
  return ONES[n];
}

/** Digits can be read wrongly ("at 4000" as "four oh oh"), so rupiah amounts are sent as words. */
const rupiahWords = (text: string) =>
  text.replace(/\b(\d{1,3}(?:,\d{3})+|\d+) rupiah\b/g, (m, d: string) => {
    const n = Number(d.replace(/,/g, ''));
    return n < 1_000_000 ? `${words(n)} rupiah` : m;
  });

/** Replaces each "____" with "blank" and maps a position in the spoken text back to the shown text. */
function blankify(text: string): { text: string; toShown: (i: number) => number } {
  const runs: { s: number; e: number; o: number; oe: number }[] = [];
  let shift = 0;
  const out = text.replace(/_{2,}/g, (m, at: number) => {
    runs.push({ s: at + shift, e: at + shift + 5, o: at, oe: at + m.length });
    shift += 5 - m.length;
    return 'blank';
  });
  return {
    text: out,
    toShown(i) {
      let d = 0;
      for (const r of runs) {
        if (i >= r.e) d = r.oe - r.e;
        else if (i >= r.s) return r.o;
        else break;
      }
      return i + d;
    },
  };
}

export function createSpeech(
  synth: SpeechSynthesis | undefined = (globalThis as { speechSynthesis?: SpeechSynthesis }).speechSynthesis,
): Speech {
  if (!synth) {
    return { available: false, speak: () => Promise.resolve(), stop: () => {} };
  }

  let finishCurrent: (() => void) | null = null;

  const settleCurrent = () => {
    const f = finishCurrent;
    finishCurrent = null;
    f?.();
  };

  // Phones and tablets only allow speech once something was spoken inside a tap, and many toys speak
  // after an animation. So the first tap speaks a silent line, unless that tap already spoke.
  globalThis.addEventListener?.('click', () => {
    try {
      if (synth.speaking || synth.pending) return;
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      synth.speak(u);
    } catch {
      /* speech is best-effort */
    }
  }, { once: true });

  return {
    available: true,
    speak(text, opts) {
      settleCurrent(); // superseded speak must not hang
      return new Promise<void>((resolve) => {
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          if (finishCurrent === finish) finishCurrent = null;
          resolve();
        };
        finishCurrent = finish;
        try {
          // Cancel only a busy engine: cancelling an idle one right before speak() makes iPad Safari
          // drop the next utterance, which breaks chained speech (e.g. paragraph-by-paragraph read-along).
          if (synth.speaking || synth.pending) synth.cancel();
          // "Rp 500" is read letter by letter; say "500 rupiah" (number first). Skipped for read-along: it needs original charIndex.
          // "____" (blank in a sentence) is read "underscore"; say "blank". Read-along maps the positions back (see blankify).
          const blanks = opts?.onWord ? blankify(text) : null;
          const spoken = blanks
            ? blanks.text
            : rupiahWords(text.replace(/\bRp\.?\s?(\d+(?:[,.]\d{3})*)/g, '$1 rupiah')).replace(/_{2,}/g, 'blank');
          const u = new SpeechSynthesisUtterance(spoken);
          // Bimo 2026-12-26: one voice everywhere (Explore and Challenge), chosen by the browser as the mockups do.
          // Never set u.voice for read-along only: that gave Challenge a different, robotic voice.
          u.lang = 'en-GB';
          u.rate = speechRate();
          u.onend = finish;
          u.onerror = finish;
          if (opts?.onWord) {
            const onWord = opts.onWord;
            u.onboundary = (e) => {
              if (e.name === 'word' && !done) onWord(blanks ? blanks.toShown(e.charIndex) : e.charIndex);
            };
          }
          synth.speak(u);
        } catch {
          finish();
        }
      });
    },
    stop() {
      settleCurrent();
      try {
        synth.cancel();
      } catch {
        /* ignore */
      }
    },
  };
}
