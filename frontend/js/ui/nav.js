import { $, $$ } from '../lib/dom.js';

export const ROUTES = ['home', 'jathagam', 'matching', 'star-matching', 'methods', 'about', 'contact'];

/** Mobile menu button and the sliding pill under the active desktop link. */
export function initNav() {
  const burger = $('#burger'), links = $('#links');
  const close = () => { links.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => { const o = links.classList.toggle('open'); burger.setAttribute('aria-expanded', String(o)); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  document.addEventListener('click', (e) => { if (!e.target.closest('.nav')) close(); });
  addEventListener('resize', movePill);
  return { close };
}
export function setActive(route) {
  $$('[data-nav]').forEach((a) => a.classList.toggle('on', a.dataset.nav === route));
  movePill();
}
export function movePill() {
  const pill = $('#nav-pill'), on = $('#links a.on'); if (!pill) return;
  if (!on || innerWidth <= 1080) { pill.classList.remove('show'); return; }
  pill.style.width = on.offsetWidth + 'px'; pill.style.transform = `translateX(${on.offsetLeft}px)`; pill.classList.add('show');
}
