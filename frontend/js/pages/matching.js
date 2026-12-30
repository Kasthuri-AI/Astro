import { $, $$, esc, stag } from '../lib/dom.js';
import { state, nm, t, applyI18n, onLang } from '../i18n.js';
import { PL, KOOTA_TA } from '../data/names.js';
import { api } from '../api.js';
import { load, save } from '../lib/store.js';
import { countUp, setRing, fmt1 } from '../lib/format.js';
import { personFields, bindPerson, fillPerson, clearPerson, readPerson } from '../ui/forms.js';
import { handleError, withLoading, skeleton } from '../ui/errors.js';
import { showTip, hideTip } from '../ui/tooltip.js';
import { mountTiles, flagsHtml, agreeText } from '../ui/tiles.js';
import { petals } from '../ui/confetti.js';
import { toast } from '../ui/toast.js';
import { has3D, Stage, enablePick } from '../three/stage.js';
import { buildWheel } from '../three/wheel.js';

const SB = { name: 'Sravya', date: '1997-03-02', time: '10:15', place: 'Hyderabad', lat: 17.385, lon: 78.4867, ayan: 'lahiri' };
const SG = { name: 'Venkat', date: '1994-09-21', time: '05:40', place: 'Visakhapatnam', lat: 17.6868, lon: 83.2185, ayan: 'lahiri' };
let data = null, stage = null, started = false;
const LEVEL_CLS = { excellent: 'good', good: 'good', acceptable: 'mid', low: 'low', strong: 'good', fair: 'mid', weak: 'low' };

export function initMatching() {
  ['br', 'gm'].forEach((p) => { $('#' + p + '-fields').innerHTML = personFields(p, false); bindPerson(p); });
  fillPerson('br', load('br', SB)); fillPerson('gm', load('gm', SG));
  $('#mm-form').addEventListener('submit', (e) => { e.preventDefault(); run(true); });
  $('#mm-use').addEventListener('click', () => { fillPerson('br', SB); fillPerson('gm', SG); $$('#p-matching .sample-note').forEach((x) => { x.hidden = false; }); run(false); });
  $('#mm-reset').addEventListener('click', () => { clearPerson('br'); clearPerson('gm'); $$('#p-matching .sample-note').forEach((x) => { x.hidden = true; }); toast(t('toast.reset', 'Form reset')); });
  $('#mm-swap').addEventListener('click', () => {
    const grab = (p) => Object.fromEntries(['name', 'date', 'time', 'place', 'lat', 'lon', 'ayan'].map((k) => [k, $('#' + p + '-' + k).value]));
    const a = grab('br'), b = grab('gm'); fillPerson('br', b); fillPerson('gm', a); toast(t('toast.swapped', 'Bride and groom swapped'));
  });
  $$('[data-mm-tab]').forEach((tab) => tab.addEventListener('click', () => {
    const target = tab.dataset.mmTab;
    $$('[data-mm-tab]').forEach((item) => {
      const active = item === tab;
      item.classList.toggle('active', active);
      item.setAttribute('aria-selected', String(active));
    });
    $$('[data-mm-panel]').forEach((panel) => panel.classList.toggle('active', panel.dataset.mmPanel === target));
  }));
  onLang(() => render(false));
}
export function enterMatching() { if (!started) { started = true; run(false); } }

async function run(user) {
  const b = readPerson('br'); const g = b && readPerson('gm'); if (!b || !g) return;
  const btn = $('#mm-form button[type="submit"]'), res = $('#mm-result');
  skeleton(res, true);
  try {
    data = await withLoading(btn, () => api.matching(b, g));
    save('br', b); save('gm', g); if (user) $$('#p-matching .sample-note').forEach((x) => { x.hidden = true; });
    res.hidden = false; render(user); if (user) res.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) { handleError(err, 'br'); } finally { skeleton(res, false); }
}
function render(celebrate) {
  if (!data) return; const a = data.ashtakoota, por = data.porutham, bc = data.bride, gc = data.groom;
  $('#mm-names').textContent = `${bc.inp.name} & ${gc.inp.name}`;
  countUp($('#mm-score'), por.percentage ?? Math.round((por.passed / 12) * 100)); setRing('mm-ring', (por.percentage ?? por.passed / 12 * 100) / 100); countUp($('#mm-pscore'), a.total, a.total % 1 ? 1 : 0); setRing('mm-ring2', a.total / 36);
  const names = { strong: 'Strong traditional match', fair: 'Moderate traditional match', weak: 'Needs traditional review' };
  const ve = $('#mm-verdict'); ve.textContent = `${names[por.level] || 'Traditional match'} · ${agreeText(por.passed)}`; ve.className = 'verdict ' + LEVEL_CLS[por.level];
  $('#mm-flags').innerHTML = flagsHtml(por.flags);
  $('#mm-kootas').innerHTML = a.kootas.map((k, i) => {
    const pct = Number.isFinite(k.percentage) ? k.percentage : Math.round((k.v / k.max) * 100);
    return `<div class="koota"><div><b>${esc(state.lang === 'te' ? KOOTA_TA[i] : k.en)}</b><small>${esc(state.lang === 'te' ? k.en : KOOTA_TA[i])}</small></div><div class="bar"><i class="${k.v ? '' : 'zero'}" style="width:${Math.max(3, pct)}%;animation-delay:${i * 70}ms"></i></div><div class="sc">${fmt1(k.v)}/${k.max}<small>${pct}%</small></div></div>`;
  }).join('');
  mountTiles($('#mm-pgrid'), por.items);
  const d = data.doshas, kb = bc.mangal, kg = gc.mangal;
  const card = (cls, st, title, text) => `<div class="dcard ${cls}"><span class="st">${esc(st)}</span><h4>${esc(title)}</h4><p>${esc(text)}</p></div>`;
  const kp = (who, c) => card(c.hit.length ? 'ok' : 'na', c.hit.length ? t('s.indicated', 'Indicated') : t('s.notindicated', 'Not indicated'), `${t('d.kp', 'KP: marriage promise')} · ${who}`, `Sub-lord ${PL[c.c7s.sub].en} signifies houses ${c.subSig.join(', ')}. Matches with 2, 7, 11: ${c.hit.join(', ') || 'none'}.`);
  $('#mm-dosha').innerHTML =
    card(kb && kg ? 'ok' : kb || kg ? 'warn' : 'ok', kb && kg ? t('s.balanced', 'Balanced') : kb || kg ? t('s.review', 'Needs review') : t('s.none', 'None'), t('d.kuja', 'Kuja (Mangal) dosham'), `Bride: ${kb ? 'present' : 'not present'} (Mars in house ${bc.mars}). Groom: ${kg ? 'present' : 'not present'} (Mars in house ${gc.mars}).`) +
    card(d.nadi ? 'warn' : 'ok', d.nadi ? 'Nadi dosham' : t('s.clear', 'Clear'), t('d.nadi', 'Nadi'), d.nadi ? 'Both share the same nadi.' : 'The two nadis are different.') +
    card(d.bhakoot ? 'warn' : 'ok', d.bhakoot ? 'Bhakoot dosham' : t('s.clear', 'Clear'), t('d.bhakoot', 'Bhakoot'), d.bhakoot ? 'The Moon signs are in a 2-12, 5-9 or 6-8 relation.' : 'The Moon signs are in a favourable relation.') +
    kp(t('f.bride', 'Bride'), bc) + kp(t('f.groom', 'Groom'), gc);
  stag($('#mm-dosha')); applyI18n($('#mm-result'));
  if (has3D()) {
    if (!stage) { stage = new Stage($('#mm-canvas'), { pos: [0, 5.6, 8.2], look: [0, -.2, 0], fov: 38 }); const c = $('#mm-canvas'); c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); stage.mx = ((e.clientX - r.left) / r.width - .5) * 2; }); enablePick(stage, (o, x, y) => (o && o.userData.tip ? showTip(o.userData.tip, x, y) : hideTip())); }
    buildWheel(stage, por.items);
  }
  if (celebrate && (a.level === 'excellent' || a.level === 'good' || por.passed >= 9)) petals();
}
