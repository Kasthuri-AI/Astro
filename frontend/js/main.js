import { $, $$, wait } from './lib/dom.js';
import { initLangButtons, onLang, applyI18n } from './i18n.js';
import { api } from './api.js';
import { initEffects } from './ui/effects.js';
import { initNav, setActive, ROUTES } from './ui/nav.js';
import { initOffline } from './ui/errors.js';
import { setCities } from './ui/forms.js';
import { loop } from './three/stage.js';
import { initHome } from './pages/home.js';
import { initHoroscope, enterHoroscope } from './pages/horoscope.js';
import { initMatching, enterMatching } from './pages/matching.js';
import { initStar, enterStar } from './pages/star.js';

const enter = { jathagam: enterHoroscope, matching: enterMatching, 'star-matching': enterStar };
let nav;

function go() {
  let r = location.hash.slice(1); if (!ROUTES.includes(r)) r = 'home';
  $$('.page').forEach((p) => { p.hidden = p.id !== 'p-' + r; });
  setActive(r); nav.close(); scrollTo(0, 0);
  const title = { home: '', jathagam: 'Horoscope', matching: 'Marriage Matching', 'star-matching': 'Star Matching', methods: 'Methods', about: 'About', contact: 'Contact' }[r];
  document.title = title ? `${title} · Jothidam` : 'Jothidam';
  try { enter[r]?.(); } catch (e) { console.error(e); }
}

async function waitForThree(ms = 3000) { const t0 = performance.now(); while (typeof THREE === 'undefined' && performance.now() - t0 < ms) await wait(100); }

async function boot() {
  initEffects(); nav = initNav(); initLangButtons(); initOffline();
  $('#ct-form').addEventListener('submit', (e) => { e.preventDefault(); $('#ct-ok').hidden = false; });
  await waitForThree();
  try { setCities((await api.cities()).cities); } catch { /* offline banner already shown */ }
  initHome(); initHoroscope(); initMatching(); initStar();
  onLang(() => applyI18n());
  addEventListener('hashchange', go);
  requestAnimationFrame(loop);
  go();
  const splash = $('#splash'); setTimeout(() => splash.classList.add('done'), 900); setTimeout(() => splash.remove(), 1700);
}
boot().catch((e) => { console.error(e); $('#splash')?.classList.add('done'); });
