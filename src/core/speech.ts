import type { Speech } from './types';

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
          // "____" (blank in a sentence) is read "underscore"; say "blank".
          const spoken = opts?.onWord
            ? text
            : text.replace(/\bRp\.?\s?(\d+(?:[,.]\d{3})*)/g, '$1 rupiah').replace(/_{2,}/g, 'blank');
          const u = new SpeechSynthesisUtterance(spoken);
          const voice = pickVoice(synth.getVoices());
          if (voice) u.voice = voice as SpeechSynthesisVoice;
          u.lang = voice?.lang ?? 'en-GB';
          u.rate = 0.92;
          u.pitch = 1.1;
          u.onend = finish;
          u.onerror = finish;
          if (opts?.onWord) {
            const onWord = opts.onWord;
            u.onboundary = (e) => {
              if (e.name === 'word' && !done) onWord(e.charIndex);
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
