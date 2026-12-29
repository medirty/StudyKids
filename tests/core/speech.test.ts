import { describe, it, expect, vi, beforeEach } from 'vitest';
import { pickVoice, createSpeech } from '../../src/core/speech';
import { createSfx } from '../../src/core/sfx';
import { celebrate } from '../../src/core/celebrate';

type V = { lang: string; localService: boolean; name: string };
const v = (lang: string, localService: boolean, name = lang): V => ({ lang, localService, name });

describe('pickVoice', () => {
  it('prefers local en-GB', () => {
    const list = [v('en-US', false), v('id-ID', true), v('en-GB', true)];
    expect(pickVoice(list)).toBe(list[2]);
  });
  it('falls back to any local en, then any en, then null', () => {
    const a = [v('en-US', false), v('en-AU', true), v('id-ID', true)];
    expect(pickVoice(a)).toBe(a[1]);
    const b = [v('id-ID', true), v('en-US', false)];
    expect(pickVoice(b)).toBe(b[1]);
    expect(pickVoice([v('id-ID', true)])).toBeNull();
  });
});

class FakeUtterance {
  rate = 1; pitch = 1; lang = ''; voice: unknown = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  onboundary: ((e: { name: string; charIndex: number }) => void) | null = null;
  constructor(public text: string) {}
}

function fakeSynth(voices: V[] = []) {
  const spoken: FakeUtterance[] = [];
  const listeners: Record<string, Array<() => void>> = {};
  const synth = {
    spoken,
    voices,
    speaking: false,
    pending: false,
    speak: vi.fn((u: FakeUtterance) => { spoken.push(u); synth.speaking = true; }),
    cancel: vi.fn(() => { synth.speaking = false; synth.pending = false; }),
    getVoices: () => synth.voices,
    addEventListener: (n: string, f: () => void) => { (listeners[n] ??= []).push(f); },
    fire: (n: string) => (listeners[n] ?? []).forEach((f) => f()),
  };
  return synth;
}

beforeEach(() => {
  (globalThis as unknown as { SpeechSynthesisUtterance: unknown }).SpeechSynthesisUtterance = FakeUtterance;
});

const make = (s: ReturnType<typeof fakeSynth>) => createSpeech(s as unknown as SpeechSynthesis);
const settled = async (p: Promise<void>) => {
  let done = false;
  void p.then(() => { done = true; });
  await Promise.resolve(); await Promise.resolve();
  return done;
};

describe('createSpeech', () => {
  it('unlocks on the first tap, so speech after an animation is heard on phones', () => {
    const s = fakeSynth();
    make(s);
    window.dispatchEvent(new Event('click'));
    window.dispatchEvent(new Event('click'));
    expect(s.spoken).toHaveLength(1);
  });

  it('is unavailable and silent without speechSynthesis', async () => {
    const s = createSpeech(undefined);
    expect(s.available).toBe(false);
    await expect(s.speak('hi')).resolves.toBeUndefined();
    expect(() => s.stop()).not.toThrow();
  });

  it('resolves on end and cancels previous', async () => {
    const synth = fakeSynth();
    const sp = make(synth);
    expect(sp.available).toBe(true);
    const p1 = sp.speak('a');
    const p2 = sp.speak('b');
    expect(synth.cancel).toHaveBeenCalledTimes(1); // only the busy engine is cancelled
    expect(synth.cancel.mock.invocationCallOrder[0]).toBeLessThan(synth.speak.mock.invocationCallOrder[1]);
    await p1; // superseded, must resolve
    expect(await settled(p2)).toBe(false);
    const u = synth.spoken[1];
    expect(u.rate).toBe(0.9);
    expect(u.voice).toBeNull(); // the browser picks its own, natural voice
    expect(u.lang).toBe('en-GB');
    u.onend!();
    await p2;
  });

  it('reads "Rp 500" as "500 rupiah" (number first) when there is no read-along', () => {
    const synth = fakeSynth();
    const sp = make(synth);
    sp.speak('It costs Rp 2,500. Rp500 more. Rp.500, ok. Rp 12,000 and Rp 500, plus Grape.');
    expect(synth.spoken[0].text).toBe('It costs two thousand five hundred rupiah. five hundred rupiah more. five hundred rupiah, ok. twelve thousand rupiah and five hundred rupiah, plus Grape.');
  });

  // Bimo 2026-12-26: "Start at 4000 rupiah" was read "four oh oh", like a clock time.
  it('says rupiah amounts in words', () => {
    const synth = fakeSynth();
    make(synth).speak('Start at 4000 rupiah. Count up to 100000 rupiah. 0 rupiah, 115,500 rupiah, 17 rupiah, 1000000 rupiah. 4000 cats.');
    expect(synth.spoken[0].text).toBe('Start at four thousand rupiah. Count up to one hundred thousand rupiah. zero rupiah, one hundred fifteen thousand five hundred rupiah, seventeen rupiah, 1000000 rupiah. 4000 cats.');
  });

  it('reads "____" as "blank", not "underscore"', () => {
    const synth = fakeSynth();
    make(synth).speak('Spin it! It ____ land on red.');
    expect(synth.spoken[0].text).toBe('Spin it! It blank land on red.');
  });

  it('read-along also says "blank" and maps word positions back to the shown text', () => {
    const synth = fakeSynth();
    const seen: number[] = [];
    const text = 'Spin it! It ____ land on red.';
    make(synth).speak(text, { onWord: i => seen.push(i) });
    const u = synth.spoken[0];
    expect(u.text).toBe('Spin it! It blank land on red.');
    const at = (word: string) => u.text.indexOf(word);
    u.onboundary?.({ name: 'word', charIndex: at('blank') } as SpeechSynthesisEvent);
    u.onboundary?.({ name: 'word', charIndex: at('land') } as SpeechSynthesisEvent);
    expect(seen).toEqual([text.indexOf('____'), text.indexOf('land')]);
  });

  it('does not cancel an idle engine before speaking (iPad Safari drops chained utterances otherwise)', () => {
    const synth = fakeSynth();
    make(synth).speak('a');
    expect(synth.cancel).not.toHaveBeenCalled();
    synth.speaking = false;
    synth.pending = true;
    make(synth).speak('b');
    expect(synth.cancel).toHaveBeenCalledTimes(1);
  });

  it('resolves even if onerror fires', async () => {
    const synth = fakeSynth();
    const p = make(synth).speak('a');
    synth.spoken[0].onerror!();
    await p;
  });

  it('stop() resolves a pending speak', async () => {
    const synth = fakeSynth();
    const sp = make(synth);
    const p = sp.speak('a');
    sp.stop();
    await p;
    expect(synth.cancel).toHaveBeenCalled();
  });

  it('a stale utterance ending late does not resolve the newer speak', async () => {
    const synth = fakeSynth();
    const sp = make(synth);
    sp.speak('a');
    const p2 = sp.speak('b');
    synth.spoken[0].onend!();
    expect(await settled(p2)).toBe(false);
    synth.spoken[1].onend!();
    await p2;
  });

  it('onWord receives charIndex from boundary events', () => {
    const synth = fakeSynth();
    const onWord = vi.fn();
    void make(synth).speak('hello there', { onWord });
    const u = synth.spoken[0];
    u.onboundary!({ name: 'word', charIndex: 3 });
    u.onboundary!({ name: 'sentence', charIndex: 9 });
    expect(onWord).toHaveBeenCalledTimes(1);
    expect(onWord).toHaveBeenCalledWith(3);
  });

  it('uses the same browser voice with and without read-along', () => {
    const synth = fakeSynth([v('en-GB', true, 'Installed')]);
    const sp = make(synth);
    void sp.speak('a');
    void sp.speak('b', { onWord() {} });
    expect(synth.spoken.map(u => [u.voice, u.lang])).toEqual([[null, 'en-GB'], [null, 'en-GB']]);
  });
});

describe('sfx and celebrate without audio/canvas', () => {
  it('do not throw when AudioContext is unavailable', () => {
    const sfx = createSfx();
    expect(() => { sfx.tick(); sfx.tick(true); sfx.success(); sfx.tryAgain(); }).not.toThrow();
  });
  it('celebrate does not throw in jsdom', () => {
    expect(() => celebrate()).not.toThrow();
  });
});
