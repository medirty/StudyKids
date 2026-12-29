import type { Mode, Question, Rng, Stage, Toy, ToyContext, View, ChallengeView } from '../../core/types';
import { createRound, type Round } from '../../core/round';
import { setAutoRead } from '../../core/grades';
import { button, h } from '../dom';
import { hoho } from '../hoho';
import { readAloud } from '../readAloud';
import { renderResults } from './results';
import { SUBJECTS } from '../../content/subjects';

export interface ToyScreenProps {
  toy: Toy<any, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  stage: Stage;
  mode: Mode;
  ctx: ToyContext;
  rng: Rng;
  onHome(): void;
  onBack(): void;
  onMode(mode: Mode): void;
}

const ROUND_SIZE = 10;
const RETRY_LOCK_MS = 400;
const ADVANCE_MS = 1200;

export function renderToyScreen(el: HTMLElement, props: ToyScreenProps): View {
  const { toy, ctx } = props;
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const later = (fn: () => void, ms: number) => {
    const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
    timers.add(id);
  };
  let destroyed = false;
  let questionToken = 0;
  let bodyViews: View[] = [];
  const clearBody = () => {
    bodyViews.splice(0).forEach(v => v.destroy());
    body.replaceChildren();
  };
  const track = <T extends View>(v: T): T => { bodyViews.push(v); return v; };

  // Mode main (T-4): the game fills the screen. Grade 1 toys move over one by one.
  const play = ['measureIt', 'count20', 'placeValue', 'numberLine', 'moneyShop', 'patterns', 'fractions', 'shapes', 'clock', 'graphBuilder', 'mirrorMove', 'timeTrip', 'treasureMap', 'causeChain', 'myPlanet', 'questionQuest', 'sourceSleuth', 'teamUp', 'whoseView', 'colorLab', 'lineTexture', 'moodBoard', 'artDetective'].includes(toy.meta.id) && props.stage === 1;

  const modePill = h('div', { class: 'inline-flex rounded-full bg-sand p-1 border-2 border-amber-200' });
  for (const [m, label] of [['explore', '🧭 Explore'], ['challenge', '⭐ Challenge']] as const) {
    const on = m === props.mode;
    const b = h('button', {
      class: `font-display font-bold rounded-full min-h-12 px-4 cursor-pointer ${on ? 'subject-accent-bg text-white shadow' : 'text-slate-600'}`,
      role: 'mode', attrs: { type: 'button', 'data-mode': m, 'aria-pressed': String(on), 'aria-label': label.slice(label.indexOf(' ') + 1) },
    });
    const [icon, word] = label.split(' ');
    b.append(icon, h('span', { class: 'mode-word', text: ` ${word}` }));
    b.addEventListener('click', () => { if (!on) props.onMode(m); });
    modePill.append(b);
  }

  const title = h('h2', { class: 'font-display font-bold text-xl sm:text-2xl flex-1 min-w-0', text: `${toy.meta.icon} ${toy.meta.title}` });
  const count = h('span', { class: 'play-count', role: 'play-count' });
  const plain = 'bg-white border-2 border-slate-200 text-2xl';
  const header = h('div', { class: 'flex flex-wrap items-center gap-2 w-full' });
  if (play) {
    // The app header (and its sound switch) is covered, so the game brings its own.
    const close = button('✕', props.onBack, plain, 'back');
    close.setAttribute('aria-label', 'Close game');
    const sound = button('', () => { setAutoRead(props.stage, !ctx.autoRead); if (!ctx.autoRead) ctx.speech.stop(); paint(); }, plain, 'sound');
    const paint = () => {
      sound.textContent = ctx.autoRead ? '🔊' : '🔇';
      sound.setAttribute('aria-label', `Read aloud: ${ctx.autoRead ? 'on' : 'off'}`);
      sound.setAttribute('aria-pressed', String(ctx.autoRead));
    };
    paint();
    header.append(close, title, count, sound, modePill);
  } else {
    header.append(button('🏠', props.onHome, plain, 'home'), button('←', props.onBack, plain, 'back'), title, modePill);
  }
  const body = h('div', { class: 'w-full' });
  const wrap = h('section', { class: 'flex flex-col gap-4 w-full', attrs: { 'data-subject': toy.meta.subject, style: `--subject-color:${SUBJECTS.find(s => s.id === toy.meta.subject)?.color ?? '#F59E0B'}` } }, header, body);
  el.append(wrap);
  if (play) {
    wrap.classList.add('play-mode');
    // Phones and tablets: the first touch also hides the browser's address bar (browsers only allow it then).
    if (globalThis.matchMedia?.('(pointer: coarse)').matches) {
      // Some laptops also report a coarse pointer, so only a real finger tap counts, not a mouse or touchpad.
      let finger = false;
      wrap.addEventListener('pointerdown', e => { finger = e.pointerType === 'touch'; }, true);
      wrap.addEventListener('click', e => {
        const d = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => Promise<void> };
        if (!finger || document.fullscreenElement || (e.target as Element).closest('[data-role="back"]')) return;
        void (d.requestFullscreen ?? d.webkitRequestFullscreen)?.call(d)?.catch?.(() => {});
      }, true);
    }
  }

  // ---- challenge loop ----
  function startRound(questions: Question[]) {
    let round: Round<any, any> = createRound(questions); // eslint-disable-line @typescript-eslint/no-explicit-any
    showQuestion();

    function showQuestion() {
      clearBody();
      const myToken = ++questionToken;
      count.textContent = round.done ? '' : `${round.index + 1}/${round.total}`;
      if (round.done) return showResults();
      const q = round.current()!;
      const prompt = readAloud(q.prompt, ctx.speech, { auto: ctx.autoRead, spoken: q.spoken });
      const promptBox = h('div', { class: 'flex items-center gap-3 bg-white rounded-3xl border-4 border-sky-100 toy-card p-4', role: 'prompt' }, prompt.el);
      const target = (q as { target?: unknown }).target;
      if (typeof target === 'number') promptBox.dataset.target = String(target);
      const listen = button('🔊', () => { void prompt.play(); }, 'bg-white border-2 border-slate-200 text-xl rounded-full', 'speak');
      listen.setAttribute('aria-label', 'Read the question aloud');
      promptBox.append(listen);

      // Narrow: progress, prompt, toy, feedback, actions stacked. Wide landscape: toy on the left,
      // progress/prompt/feedback/actions on the right so Check stays above the fold.
      const stageBox = h('div', { class: 'stage-box bg-white rounded-3xl border-4 border-amber-100 toy-card p-3 sm:p-5 w-full overflow-hidden wide:col-start-1 wide:row-start-1 wide:row-span-4' });
      const view: ChallengeView<unknown> = toy.renderChallenge(stageBox, q, ctx);
      track(view);
      const feedback = h('div', { class: 'w-full' });
      const check = button('✅ Check', onCheck, 'bg-mint text-white text-2xl w-full py-4 disabled:opacity-50 check-arm', 'check');
      const actions = h('div', { class: 'flex flex-col gap-3 w-full' }, check);
      // Feedback and Check/Next stay pinned to the bottom of the viewport so tall toys never push them below the fold.
      const bar = h('div', {
        class: 'challenge-bar sticky bottom-0 z-10 flex flex-col gap-3 w-full bg-[#FFFDF7] pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-6px_8px_-6px_rgba(0,0,0,0.18)] wide:col-start-2 wide:row-start-3 wide:row-span-2',
        role: 'challenge-bar',
      }, feedback, actions);
      promptBox.classList.add('wide:col-start-2');
      body.append(h('div', { class: 'flex flex-col gap-4 w-full wide:grid wide:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] wide:grid-rows-[auto_auto_auto_1fr] wide:items-start', role: 'challenge-layout' },
        h('p', { class: 'font-display font-bold text-slate-500 text-center wide:col-start-2', text: `Question ${round.index + 1} of ${round.total}`, role: 'progress' }),
        promptBox, stageBox, bar));

      let busy = false;
      function onCheck() {
        if (busy || destroyed) return;
        if (view.hasAnswer && !view.hasAnswer()) {
          feedback.replaceChildren(h('div', { class: 'bg-amber-100 text-amber-900 rounded-2xl p-4 font-display font-bold text-xl text-center', role: 'hint', text: '👆 Pick an answer first!' }));
          return;
        }
        busy = true;
        check.disabled = true;
        const answer = view.getAnswer();
        const acting = view.settle?.();
        if (acting) void acting.then(() => { if (!destroyed && myToken === questionToken) verdict(answer); });
        else verdict(answer);
      }
      function verdict(answer: unknown) {
        const res = toy.check(q, answer);
        const outcome = round.submit(answer, res.correct);
        feedback.replaceChildren();
        if (outcome === 'correct') {
          ctx.sfx.success();
          ctx.celebrate();
          if (ctx.autoRead) void ctx.speech.speak('Great job!').catch(() => {});
          feedback.append(h('div', { class: 'bg-emerald-100 text-emerald-900 rounded-2xl p-3 font-display font-bold text-xl flex items-center justify-center gap-3' },
            hoho('happy', 52), h('span', { text: '🎉 Great job!' })));
          later(() => { round.advance(); showQuestion(); }, ADVANCE_MS);
        } else if (outcome === 'retry') {
          ctx.sfx.tryAgain();
          const hint = res.hint ?? 'Have another look';
          feedback.append(h('div', { class: 'bg-amber-100 text-amber-900 rounded-2xl p-3 font-display font-bold text-xl flex items-center gap-3', role: 'hint' },
            hoho('hint', 52), h('span', { text: `🤔 Almost! ${hint}` })));
          if (ctx.autoRead) void ctx.speech.speak(hint).catch(() => {});
          later(() => { busy = false; check.disabled = false; }, RETRY_LOCK_MS);
        } else {
          // Bimo 2026-12-15: no explanation here; the results screen explains the same thing at the end.
          ctx.sfx.tryAgain();
          feedback.append(h('div', { class: 'bg-sky-100 text-sky-900 rounded-2xl p-3 font-display font-bold text-xl flex items-center justify-center gap-3', role: 'reveal' },
            hoho('think', 52), h('span', { text: "Good try! Let's go on." })));
          if (ctx.autoRead) void ctx.speech.speak("Good try! Let's go on.").catch(() => {});
          check.remove();
          let advanced = false;
          const next = button('➡️ Next', () => { if (advanced) return; advanced = true; round.advance(); showQuestion(); }, 'bg-ocean text-white text-2xl w-full py-4 check-arm', 'next');
          actions.append(h('div', { class: 'flex flex-col gap-2 w-full' }, next));
        }
      }
    }

    function showResults() {
      const results = round.results();
      track(renderResults(body, {
        toy, results, ctx, speech: ctx.speech,
        onRetryMistakes: () => { clearBody(); startRound(results.mistakes.map(m => m.question)); },
        onNewRound: () => { clearBody(); startRound(toy.generateQuestions(props.stage, ROUND_SIZE, props.rng)); },
      }));
    }
  }

  if (props.mode === 'explore') {
    // Grade 1 cannot read much yet: Hoho points the way with very few words (T-2).
    if (props.stage === 1 && !play) {
      wrap.insertBefore(h('div', { class: 'flex items-center justify-center gap-3', role: 'guide' },
        hoho('hint', 56), h('span', { class: 'bg-white rounded-2xl border-2 border-slate-200 px-4 py-2 font-display font-bold text-xl', text: '👆 Try it!' })), body);
    }
    showExplore();
  } else {
    startRound(toy.generateQuestions(props.stage, ROUND_SIZE, props.rng));
  }

  // Every Explore gets a small reset button inside the game (top left): it rebuilds the game on the same tab.
  // Paper scenes hold it in the picture itself; other games get a frame that holds it.
  function showExplore() {
    const tabs = () => [...body.querySelectorAll<HTMLElement>('[data-role="scene-topic"], [data-role="tab"]')];
    const open = tabs().findIndex(t => t.getAttribute('aria-pressed') === 'true');
    ctx.speech.stop();
    clearBody();
    const reset = button('↻ Start again', showExplore, 'explore-reset', 'explore-reset');
    const holder = h('div', { class: 'w-full' });
    const frame = h('div', { class: 'explore-frame' }, reset, holder);
    body.append(frame);
    track(toy.explore(holder, ctx));
    // A tab draws a new picture, so the button moves into it (the tab's own click runs first).
    const place = () => {
      const scene = holder.querySelector('.mi-book');
      frame.classList.toggle('has-scene', !!scene);
      if (scene) scene.append(reset);
      else if (!frame.contains(reset)) frame.prepend(reset);
    };
    holder.addEventListener('click', place);
    place();
    if (open > 0) tabs()[open]?.click();
  }

  return {
    destroy() {
      destroyed = true;
      ctx.speech.stop();
      timers.forEach(clearTimeout);
      timers.clear();
      bodyViews.splice(0).forEach(v => v.destroy());
      wrap.remove();
      // Leaving the game brings the address bar back; switching Explore/Challenge keeps it hidden.
      queueMicrotask(() => { if (document.fullscreenElement && !document.querySelector('.play-mode')) void document.exitFullscreen(); });
    },
  };
}
