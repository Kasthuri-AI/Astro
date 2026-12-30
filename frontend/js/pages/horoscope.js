import { $, $$, esc, stag } from '../lib/dom.js';
import { state, nm, t, applyI18n, onLang } from '../i18n.js';
import { RASI, PL, NAK_EN, NAK_TA } from '../data/names.js';
import { api } from '../api.js';
import { load, save } from '../lib/store.js';
import { dmsDeg, jd2date, fmtDate } from '../lib/format.js';
import { southChart } from '../ui/charts.js';
import { personFields, bindPerson, fillPerson, clearPerson, readPerson } from '../ui/forms.js';
import { handleError, withLoading, skeleton } from '../ui/errors.js';
import { showTip, hideTip } from '../ui/tooltip.js';
import { copyText } from '../ui/clipboard.js';
import { toast } from '../ui/toast.js';
import { has3D, Stage, drag, enablePick } from '../three/stage.js';
import { buildSky } from '../three/sky.js';

export const SAMPLE = { name: 'Lakshmi', gender: 'Female', date: '1996-05-14', time: '06:30', place: 'Hyderabad', lat: 17.385, lon: 78.4867, ayan: 'lahiri' };
let chart = null, stage = null, started = false;
const starName = (i) => nm({ ta: NAK_TA[i], en: NAK_EN[i] });

export function initHoroscope() {
  $('#jg-fields').innerHTML = personFields('jg', true); bindPerson('jg');
  fillPerson('jg', load('jg', SAMPLE));
  $('#jg-form').addEventListener('submit', (e) => { e.preventDefault(); run(true); });
  $('#jg-use').addEventListener('click', () => { fillPerson('jg', SAMPLE); $('#jg-sample').hidden = false; run(false); });
  $('#jg-reset').addEventListener('click', () => { clearPerson('jg'); $('#jg-sample').hidden = true; toast(t('toast.reset', 'Form reset')); });
  $('#jg-copy').addEventListener('click', (e) => chart && copyText(summary(), e.currentTarget));
  const rc = $('#jg-rasi'), nc = $('#jg-nav');
  [rc, nc].forEach((box) => {
    box.addEventListener('pointerover', (e) => hover(e, true)); box.addEventListener('pointermove', (e) => hover(e, true));
    box.addEventListener('pointerout', () => { hideTip(); $$('tr.hl').forEach((r) => r.classList.remove('hl')); });
    box.addEventListener('focusin', (e) => { const r = e.target.getBoundingClientRect(); hover({ target: e.target, clientX: r.right, clientY: r.top }, true); });
    box.addEventListener('focusout', () => hideTip());
  });
  onLang(() => render());
}
export function enterHoroscope() { if (!started) { started = true; run(false); } }

function hover(e) {
  const el = e.target.closest?.('.planet-t'); if (!el || !chart) { hideTip(); return; }
  const k = el.dataset.p; $$('tr.hl').forEach((r) => r.classList.remove('hl'));
  if (k === 'lagna') { showTip(`<b>${esc(t('r.lagna', 'Lagna'))}</b>${esc(nm(RASI[chart.lagna]))} ${dmsDeg(chart.asc)}`, e.clientX, e.clientY); return; }
  const p = chart.planets[+k]; $(`#jg-table tr[data-p="${k}"]`)?.classList.add('hl');
  showTip(`<b>${esc(nm(PL[p.i]))}</b>${esc(nm(RASI[p.rasi]))} ${dmsDeg(p.lon)}<br><small>${esc(starName(p.star.i))} · pada ${p.star.pada} · ${t('th.house', 'House')} ${p.house}</small>`, e.clientX, e.clientY);
}

async function run(user) {
  const person = readPerson('jg'); if (!person) return;
  const btn = $('#jg-form button[type="submit"]'), res = $('#jg-result');
  skeleton(res, true);
  try {
    const data = await withLoading(btn, () => api.horoscope(person));
    chart = data.chart; save('jg', person); if (user) $('#jg-sample').hidden = true;
    res.hidden = false; render(); if (user) res.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) { handleError(err, 'jg'); } finally { skeleton(res, false); }
}

function summary() {
  const c = chart, d = c.dashas[c.cur];
  return `${c.inp.name}: Lagna ${RASI[c.lagna].en}, Moon sign ${RASI[c.rasi].en}, birth star ${NAK_EN[c.nak]} pada ${c.moon.star.pada}, running dasa ${d ? PL[d.p].en : '-'}${d ? ' until ' + fmtDate(jd2date(d.end)) : ''}. Made with Jothidam.`;
}

function render() {
  const c = chart; if (!c) return; const inp = c.inp, mo = c.moon, d = c.dashas[c.cur];
  $('#jg-sub').textContent = (inp.gender ? t(inp.gender === 'Male' ? 'f.male' : 'f.female', inp.gender) : 'Jathakam') + ' · ' + inp.place;
  $('#jg-name').textContent = inp.name;
  $('#jg-facts').innerHTML = [
    [t('r.lagna', 'Lagna'), nm(RASI[c.lagna])], [t('r.moonsign', 'Moon sign'), nm(RASI[c.rasi])], [t('r.star', 'Birth star'), starName(c.nak) + ' · pada ' + mo.star.pada],
    [t('r.starlord', 'Star lord'), nm(PL[mo.star.lord])], [t('r.dasa', 'Running dasa'), d ? nm(PL[d.p]) : '-'], [t('r.dasaends', 'Dasa ends'), d ? fmtDate(jd2date(d.end)) : '-'],
  ].map((x) => `<div class="fact"><small>${esc(x[0])}</small><b>${esc(x[1])}</b></div>`).join('');
  $('#jg-meta').textContent = `${inp.date.split('-').reverse().join('-')}, ${inp.time} IST · lat ${inp.lat.toFixed(2)}, lon ${inp.lon.toFixed(2)} · ${inp.ayan === 'kp' ? 'KP' : 'Lahiri'} ayanamsa ${c.ay.toFixed(2)}°`;
  $('#jg-ayanl').textContent = (inp.ayan === 'kp' ? 'KP' : 'Lahiri') + ' ayanamsa ' + c.ay.toFixed(2) + '°';
  const cells = [...Array(12)].map(() => []), ncells = [...Array(12)].map(() => []);
  c.planets.forEach((p) => { cells[p.rasi].push(p.i); ncells[p.nav].push(p.i); });
  const te = state.lang === 'te';
  $('#jg-rasi').innerHTML = southChart(cells, c.lagna, te ? 'రాశి' : 'Rasi', inp.name);
  $('#jg-nav').innerHTML = southChart(ncells, c.navLagna, te ? 'నవాంశ' : 'Navamsa', inp.name);
  const row = (key, name, rasi, deg, nak, pada, lord, sub, house, colr) => `<tr data-p="${key}"><td><span class="dot" style="background:${colr}"></span><b>${esc(name)}</b></td><td>${esc(rasi)}</td><td>${deg}</td><td>${esc(nak)} (${pada})</td><td>${esc(lord)}</td><td>${esc(sub)}</td><td>${house}</td></tr>`;
  let rows = row('lagna', t('r.lagna', 'Lagna'), nm(RASI[c.lagna]), dmsDeg(c.asc), starName(c.ls.i), c.ls.pada, nm(PL[c.ls.lord]), nm(PL[c.ls.sub]), 1, '#D4213D');
  c.planets.forEach((p) => { rows += row(p.i, nm(PL[p.i]), nm(RASI[p.rasi]), dmsDeg(p.lon), starName(p.star.i), p.star.pada, nm(PL[p.star.lord]), nm(PL[p.star.sub]), p.house, PL[p.i].c); });
  $('#jg-table').innerHTML = `<thead><tr><th>${t('th.planet', 'Planet')}</th><th>${t('th.rasi', 'Rasi')}</th><th>${t('th.degree', 'Degree')}</th><th>${t('th.nak', 'Nakshatra (pada)')}</th><th>${t('r.starlord', 'Star lord')}</th><th>${t('th.sub', 'KP sub-lord')}</th><th>${t('th.house', 'House')}</th></tr></thead><tbody>${rows}</tbody>`;
  $('#jg-dasha').innerHTML = c.dashas.map((x, i) => `<div class="${i === c.cur ? 'now' : ''}" style="flex:${x.yrs} 1 0;background:${PL[x.p].c}" title="${esc(nm(PL[x.p]))}: ${fmtDate(jd2date(x.start))} – ${fmtDate(jd2date(x.end))}"><b>${PL[x.p].s}</b>${x.yrs}y</div>`).join('');
  if (d) {
    let s = d.start; const len = d.end - d.start, k = c.dashas.findIndex((z) => z.p === d.p), order = [8, 5, 0, 1, 2, 7, 4, 6, 3], yrs = [6, 10, 7, 17, 16, 20, 19, 18, 7], o0 = order.indexOf(d.p);
    $('#jg-antar').innerHTML = [...Array(9)].map((_, j) => { const p = order[(o0 + j) % 9], l = len * yrs[p] / 120, a = s, b = s + l; s = b; const on = c.nowJD >= a && c.nowJD < b; return `<span class="${on ? 'now' : ''}"><b>${esc(nm(PL[d.p]))} – ${esc(nm(PL[p]))}</b> ${fmtDate(jd2date(b))}</span>`; }).join('');
    void k;
  }
  const strong = c.hit.length >= 2 && c.hit.includes(7);
  const card = (cls, st, title, text) => `<div class="dcard ${cls}"><span class="st">${esc(st)}</span><h4>${esc(title)}</h4><p>${esc(text)}</p></div>`;
  $('#jg-dosha').innerHTML =
    card(c.mangal ? 'warn' : 'ok', c.mangal ? t('s.present', 'Present') : t('s.notpresent', 'Not present'), t('d.kuja', 'Kuja (Mangal) dosham'), `Mars is in house ${c.mars} from the Lagna.`) +
    card(c.kaal ? 'warn' : 'ok', c.kaal ? t('s.present', 'Present') : t('s.notpresent', 'Not present'), t('d.kaal', 'Kaal Sarpa dosham'), c.kaal ? 'All seven planets lie on one side of the Rahu-Ketu axis.' : 'The planets are on both sides of the Rahu-Ketu axis.') +
    card(c.hit.length ? 'ok' : 'na', strong ? t('s.strong', 'Strong') : c.hit.length ? t('s.indicated', 'Indicated') : t('s.notindicated', 'Not indicated'), t('d.kp', 'KP: marriage promise'), `Sub-lord of the 7th cusp is ${PL[c.c7s.sub].en}. It signifies houses ${c.subSig.join(', ')}. Houses 2, 7 and 11 matched: ${c.hit.join(', ') || 'none'}.`);
  ['#jg-facts', '#jg-dasha', '#jg-antar', '#jg-dosha'].forEach((s) => stag($(s)));
  applyI18n($('#jg-result'));
  if (has3D()) {
    if (!stage) { stage = new Stage($('#jg-canvas'), { pos: [0, 7.6, 8.4], look: [0, 0, .5], fov: 36 }); drag(stage, $('#jg-canvas')); enablePick(stage, (o, x, y) => (o && o.userData.tip ? showTip(o.userData.tip, x, y) : hideTip())); }
    buildSky(stage, c);
  }
}
