import type { Rng, Sfx, Stage, Speech, Toy, ToyContext, View } from './core/types';
import { parseHash, toHash, type Route } from './core/router';
import { GRADES, VISIBLE_GRADES, clearLegacyStorage, gradeDefaults, getAutoRead, getLastGrade, setAutoRead, setLastGrade } from './core/grades';
import { createSpeech } from './core/speech';
import { createSfx } from './core/sfx';
import { celebrate as defaultCelebrate } from './core/celebrate';
import { mulberry32 } from './core/rng';
import { TOYS, type AnyToyEntry } from './content/registry';
import { isPlayable, resolveToy } from './content/packs';
import { button, h } from './ui/dom';
import { renderGradeMenu } from './ui/screens/gradeMenu';
import { renderToyList } from './ui/screens/toyList';
import { renderToyScreen } from './ui/screens/toyScreen';

export interface AppDeps {
  speech?: Speech;
  sfx?: Sfx;
  celebrate?: () => void;
  rng?: Rng;
  toys?: AnyToyEntry[];
}

export function startApp(root: HTMLElement, deps: AppDeps = {}): { destroy(): void } {
  const speech = deps.speech ?? createSpeech();
  const sfx = deps.sfx ?? createSfx();
  const celebrate = deps.celebrate ?? defaultCelebrate;
  const rng = deps.rng ?? mulberry32(Date.now());
  const toys = deps.toys ?? TOYS;

  const main = h('main', { class: 'w-full max-w-3xl mx-auto px-4 pb-10 flex flex-col gap-5' });
  clearLegacyStorage();
  const isOpen = (g: Stage) => VISIBLE_GRADES.includes(g) && toys.some(t => t.meta.stages.includes(g));

  // one colour per letter; a single span keeps the flex gap out of the word
  const wordmark = () => h('span', {}, ...[...'StudyKids'].map((letter, i) =>
    h('span', { class: ['text-coral', 'text-amber-toy', 'text-mint', 'text-ocean', 'text-violet-toy'][i % 5] }, letter)));
  const header = h('header', { class: 'w-full max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-2' });
  const actions = h('div', { class: 'flex items-center gap-2' });
  header.append(h('span', { class: 'font-display font-bold text-xl sm:text-2xl whitespace-nowrap shrink-0 flex items-center gap-2' },
    h('img', { class: 'w-7 h-7 sm:w-9 sm:h-9', attrs: { src: 'icon.svg', alt: '' } }), wordmark()), actions);
  root.append(header, main);

  function renderActions(grade: Stage, atHome: boolean) {
    actions.replaceChildren();
    const toggle = h('button', {
      class: 'toy-btn font-display font-bold rounded-2xl min-h-12 min-w-12 px-3 py-2 text-base sm:text-lg inline-flex items-center justify-center gap-1 cursor-pointer select-none border-2',
      role: 'autoread-toggle', attrs: { type: 'button' },
    });
    const paint = () => {
      const on = getAutoRead(grade);
      toggle.textContent = on ? '🔊 On' : '🔇 Off';
      toggle.setAttribute('aria-pressed', String(on));
      toggle.setAttribute('aria-label', `Read aloud: ${on ? 'on' : 'off'}`);
      toggle.classList.toggle('bg-mint', on);
      toggle.classList.toggle('border-mint', on);
      toggle.classList.toggle('text-white', on);
      toggle.classList.toggle('bg-white', !on);
      toggle.classList.toggle('border-slate-200', !on);
      toggle.classList.toggle('text-slate-700', !on);
    };
    toggle.addEventListener('click', () => {
      const next = !getAutoRead(grade);
      setAutoRead(grade, next);
      if (!next) speech.stop();
      paint();
    });
    paint();
    if (!atHome) actions.append(button('🏠 Home', () => go({ name: 'subjects', grade }), 'bg-white border-2 border-slate-200 text-slate-700 !px-3 text-base sm:text-lg', 'home-grades'));
    actions.append(toggle);
  }

  let current: View | null = null;
  let renderedHash: string | null = null;
  let destroyed = false;

  function go(route: Route, replace = false) {
    const hash = toHash(route);
    if (replace) history.replaceState(null, '', hash);
    else if (location.hash !== hash) location.hash = hash;
    render();
  }

  function render() {
    if (destroyed) return;
    let route = parseHash(location.hash);
    const raw = location.hash;
    if (route.name === 'grades' && (raw === '' || raw === '#')) {
      const last = getLastGrade();
      if (last !== null && isOpen(last)) {
        route = { name: 'subjects', grade: last };
        history.replaceState(null, '', toHash(route));
      }
    } else if (route.name === 'grades') {
      if (raw !== '#/') history.replaceState(null, '', toHash(route)); // normalise old/invalid links to #/
    } else if (!isOpen(route.grade)) {
      route = { name: 'grades' };
      history.replaceState(null, '', toHash(route));
    }
    const hash = location.hash;
    if (hash === renderedHash) return;
    renderedHash = hash;
    current?.destroy();
    current = null;
    speech.stop();
    main.replaceChildren();
    document.documentElement.scrollTop = 0;
    // The toy screen uses the full width of large screens (big clock face, side-by-side challenge).
    if (route.name === 'toys' || route.name === 'toy') renderActions(route.grade, false);
    for (const el of [main, header]) el.classList.toggle('lg:max-w-6xl', route.name === 'toy');

    switch (route.name) {
      case 'grades':
      case 'subjects': {
        const openGrades = GRADES.filter(isOpen);
        const wanted = route.name === 'subjects' ? route.grade : getLastGrade();
        const grade = wanted !== null && openGrades.includes(wanted) ? wanted : openGrades[0];
        renderActions(grade, true);
        current = renderGradeMenu(main, {
          openGrades, initial: grade, toys, speech,
          onGrade(g) {
            setLastGrade(g);
            speech.stop();
            history.replaceState(null, '', toHash({ name: 'subjects', grade: g }));
            renderedHash = location.hash;
            renderActions(g, true);
          },
          hrefFor: (g, s) => toHash({ name: 'toys', grade: g, subject: s as never }),
          onOpen(g, s) {
            setLastGrade(g);
            go({ name: 'toys', grade: g, subject: s as never });
          },
        });
        break;
      }
      case 'toys': {
        const r = route;
        if (!toys.some(t => t.meta.subject === r.subject && t.meta.stages.includes(r.grade))) {
          // locked subject (no toys for this grade yet): never show an empty list
          renderedHash = null;
          go({ name: 'subjects', grade: r.grade }, true);
          return;
        }
        const mode = gradeDefaults(r.grade).defaultMode;
        current = renderToyList(main, {
          subject: r.subject, stage: r.grade, toys, speech,
          hrefFor: id => toHash({ ...r, name: 'toy', toy: id, mode }),
          onOpen: id => go({ ...r, name: 'toy', toy: id, mode }),
          onBack: () => go({ name: 'subjects', grade: r.grade }),
        });
        break;
      }
      case 'toy': {
        const r = route;
        const toy = toys.find(t => t.meta.id === r.toy);
        if (!toy || !toy.meta.stages.includes(r.grade) || toy.meta.subject !== r.subject) {
          renderedHash = null;
          go({ name: 'toys', grade: r.grade, subject: r.subject }, true);
          return;
        }
        // autoRead is read live, so the header toggle affects the next prompt/feedback even mid-round.
        const ctx: ToyContext = { stage: r.grade, get autoRead() { return getAutoRead(r.grade); }, speech, sfx, celebrate };
        const open = (full: Toy<any, any>) => renderToyScreen(main, { // eslint-disable-line @typescript-eslint/no-explicit-any
          toy: full, stage: r.grade, mode: r.mode, ctx, rng,
          onHome: () => go({ name: 'subjects', grade: r.grade }),
          onBack: () => go({ name: 'toys', grade: r.grade, subject: r.subject }),
          onMode: mode => go({ ...r, mode }),
        });
        if (isPlayable(toy)) {
          current = open(toy);
          break;
        }
        current = renderLoading(toy, open);
        break;
      }
    }
  }

  /** Short wait while a toy's code and content pack load; a gentle retry if it fails. */
  function renderLoading(toy: AnyToyEntry, open: (full: Toy<any, any>) => View): View { // eslint-disable-line @typescript-eslint/no-explicit-any
    const box = h('div', { class: 'flex flex-col items-center gap-4 py-12 text-center', role: 'loading' });
    main.append(box);
    let screen: View | null = null;
    let gone = false;
    const load = () => {
      box.replaceChildren(h('p', { class: 'font-display font-bold text-xl text-slate-500 animate-pulse', text: `${toy.meta.icon} Getting ready…` }));
      resolveToy(toy).then(full => {
        if (gone) return;
        box.remove();
        screen = open(full);
      }, () => {
        if (gone) return;
        box.replaceChildren(
          h('p', { class: 'font-display font-bold text-xl text-slate-600', text: 'Oops, that did not load.' }),
          button('🔄 Try again', load, 'bg-mint text-white text-xl', 'retry-load'));
      });
    };
    load();
    return { destroy() { gone = true; screen?.destroy(); box.remove(); } };
  }

  const onHash = () => render();
  window.addEventListener('hashchange', onHash);
  render();

  return {
    destroy() {
      destroyed = true;
      window.removeEventListener('hashchange', onHash);
      current?.destroy();
      current = null;
      speech.stop();
      header.remove();
      main.remove();
    },
  };
}
