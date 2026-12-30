export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const MOTION = !matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Give each child a --n index so CSS can stagger its entrance. */
export const stag = (el) => { if (el) [...el.children].forEach((c, i) => c.style.setProperty('--n', i)); };
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
