import { MOTION } from './dom.js';

export const dmsDeg = (l) => { const x = l % 30, d = Math.floor(x), m = Math.floor((x - d) * 60); return d + '°' + String(m).padStart(2, '0') + "'"; };
export const jd2date = (jd) => new Date((jd - 2440587.5) * 86400000);
export const fmtDate = (dt) => dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
export const fmt1 = (x) => (Number.isInteger(x) ? String(x) : x.toFixed(1));

export function countUp(el, to, dec = 0, ms = 1200) {
  const done = () => { el.textContent = to.toFixed(dec).replace(/\.0$/, ''); };
  if (!MOTION) return done();
  const t0 = performance.now();
  const f = (n) => { const k = Math.min(1, (n - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = (to * e).toFixed(dec).replace(/\.0$/, ''); if (k < 1) requestAnimationFrame(f); else done(); };
  requestAnimationFrame(f);
}
export function setRing(id, frac) {
  const e = document.getElementById(id); if (!e) return;
  e.style.strokeDashoffset = 452.4;
  requestAnimationFrame(() => requestAnimationFrame(() => { e.style.strokeDashoffset = 452.4 * (1 - frac); }));
}
