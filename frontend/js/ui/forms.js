import { $, $$ } from '../lib/dom.js';
import { applyI18n, t } from '../i18n.js';

let cities = [];
export function setCities(list) {
  cities = list;
  let dl = $('#city-list');
  if (!dl) { dl = document.createElement('datalist'); dl.id = 'city-list'; document.body.appendChild(dl); }
  dl.innerHTML = list.map((c) => `<option value="${c.name}"></option>`).join('');
}
const findCity = (name) => cities.find((c) => c.name.toLowerCase() === String(name).trim().toLowerCase());

const field = (p, id, label, input, extra = '') => `<div class="f ${extra}"><label for="${p}-${id}" data-i18n="f.${label[0]}">${label[1]}</label>${input}<span class="err" id="${p}-${id}-err" role="alert"></span></div>`;

export function personFields(p, withGender) {
  return `<div class="fgrid">
   ${field(p, 'name', ['name', 'Name'], `<input id="${p}-name" autocomplete="off" maxlength="60">`)}
   ${withGender ? field(p, 'gender', ['gender', 'Gender'], `<select id="${p}-gender"><option value="Female" data-i18n="f.female">Female</option><option value="Male" data-i18n="f.male">Male</option></select>`) : ''}
   ${field(p, 'date', ['dob', 'Date of birth'], `<input id="${p}-date" type="date" min="1800-01-01" max="2100-12-31">`)}
   ${field(p, 'time', ['tob', 'Time of birth'], `<input id="${p}-time" type="time">`)}
   ${field(p, 'place', ['place', 'Place of birth'], `<input id="${p}-place" list="city-list" autocomplete="off" placeholder="Start typing a city">`)}
   ${field(p, 'ayan', ['ayan', 'Ayanamsa'], `<select id="${p}-ayan"><option value="lahiri">Lahiri</option><option value="kp">KP</option></select>`)}
   ${field(p, 'lat', ['lat', 'Latitude (N)'], `<input id="${p}-lat" type="number" step="0.0001" min="-66" max="66" inputmode="decimal">`)}
   ${field(p, 'lon', ['lon', 'Longitude (E)'], `<input id="${p}-lon" type="number" step="0.0001" min="-180" max="180" inputmode="decimal">`)}
  </div>`;
}

export function bindPerson(p) {
  applyI18n($('#' + p + '-name').closest('.fgrid'));
  const place = $('#' + p + '-place');
  const sync = () => { const c = findCity(place.value); if (c) { $('#' + p + '-lat').value = c.lat; $('#' + p + '-lon').value = c.lon; place.value = c.name; clearErr(p, 'place'); clearErr(p, 'lat'); clearErr(p, 'lon'); } };
  place.addEventListener('change', sync); place.addEventListener('input', () => { if (findCity(place.value)) sync(); });
  $$('input,select', $('#' + p + '-name').closest('.fgrid')).forEach((e) => e.addEventListener('input', () => { e.classList.remove('bad'); const er = $('#' + e.id + '-err'); if (er) er.textContent = ''; }));
}

export function fillPerson(p, o) {
  Object.entries(o).forEach(([k, v]) => { const e = $('#' + p + '-' + k); if (e) { e.value = v; e.classList.remove('bad'); } });
  $$('.err', $('#' + p + '-name').closest('.fgrid')).forEach((e) => { e.textContent = ''; });
}
export function clearPerson(p) { fillPerson(p, { name: '', date: '', time: '', place: '', lat: '', lon: '' }); }

function clearErr(p, f) { const e = $('#' + p + '-' + f), er = $('#' + p + '-' + f + '-err'); if (e) e.classList.remove('bad'); if (er) er.textContent = ''; }
export function showFieldError(p, f, msg) {
  const map = { latitude: 'lat', longitude: 'lon' }; f = map[f] || f;
  const e = $('#' + p + '-' + f), er = $('#' + p + '-' + f + '-err'); if (!e) return false;
  e.classList.add('bad'); if (er) er.textContent = msg;
  const box = e.closest('.f'); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); e.focus({ preventScroll: false });
  return true;
}

/** Read and check the form. Returns the person, or null after showing inline errors. */
export function readPerson(p) {
  const v = (id) => $('#' + p + '-' + id)?.value ?? '';
  const bad = [];
  const date = v('date'), time = v('time');
  if (!date) bad.push(['date', t('e.date', 'Enter the date of birth.')]);
  if (!time) bad.push(['time', t('e.time', 'Enter the time of birth.')]);
  let lat = v('lat'), lon = v('lon');
  const c = findCity(v('place'));
  if (c && (lat === '' || lon === '')) { lat = c.lat; lon = c.lon; }
  if (lat === '' || lon === '' || Number.isNaN(Number(lat)) || Number.isNaN(Number(lon))) bad.push(['place', t('e.place', 'Pick a city from the list, or enter latitude and longitude.')]);
  if (bad.length) { bad.forEach(([f, m], i) => { if (i === 0) showFieldError(p, f, m); else { $('#' + p + '-' + f).classList.add('bad'); $('#' + p + '-' + f + '-err').textContent = m; } }); return null; }
  return { name: v('name').trim() || 'Unnamed', gender: v('gender'), date, time, place: v('place').trim(), lat: Number(lat), lon: Number(lon), ayan: v('ayan') || 'lahiri' };
}
