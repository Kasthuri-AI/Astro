import { DICT } from './data/dict.js';
import { load, save } from './lib/store.js';
import { $$ } from './lib/dom.js';

// Start in English by default; users can still switch to Telugu and their choice is saved.
const savedLang = load('lang', null);
export const state = { lang: savedLang === 'te' ? 'en' : (savedLang || 'en') };
save('lang', state.lang);
const listeners = [];
export const onLang = (fn) => listeners.push(fn);

/** t('key', 'English default') returns the Telugu text when Telugu is selected. */
export const t = (key, en) => (state.lang === 'te' && DICT.te[key]) || en;
export const nm = (o) => (state.lang === 'te' ? o.ta : o.en);

/** Translate every element marked data-i18n inside root. The English text is remembered on first run. */
export function applyI18n(root = document) {
  $$('[data-i18n]', root).forEach((el) => {
    if (el.dataset.en === undefined) el.dataset.en = el.textContent;
    el.textContent = t(el.dataset.i18n, el.dataset.en);
  });
  document.documentElement.lang = state.lang === 'te' ? 'te' : 'en';
}

export function setLang(l) {
  state.lang = l; save('lang', l);
  $$('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
  applyI18n();
  listeners.forEach((fn) => fn(l));
}
export const initLangButtons = () => {
  $$('[data-lang]').forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.lang === state.lang)); b.addEventListener('click', () => setLang(b.dataset.lang)); });
  applyI18n();
};
import { PL } from './data/names.js';
export const pn = (i) => (state.lang === 'te' ? PL[i].s : PL[i].e);
