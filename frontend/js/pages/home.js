import { $, stag } from '../lib/dom.js';
import { state, nm, applyI18n, onLang } from '../i18n.js';
import { RASI, PL, NAK_EN, NAK_TA } from '../data/names.js';
import { api } from '../api.js';
import { dmsDeg } from '../lib/format.js';
import { has3D, Stage } from '../three/stage.js';
import { buildHero } from '../three/hero.js';

let today = null, panchCities = [], panchRefreshTimer = null;
const SPAN = 360 / 27;

export function initHome() {
  $('#gems').innerHTML = [...Array(12)].map((_, i) => `<i class="${i % 4 === 1 ? 'f' : ''}" style="transform:rotate(${i * 30}deg) translate(0,-54px)"></i>`).join('');
  marquee(); onLang(() => { marquee(); renderToday(); if ($('#panch-city')) loadPanchang(); });
  api.cities().then((d) => {
    panchCities = d.cities || [];
    const sel = $('#panch-city');
    sel.innerHTML = panchCities.map(c => `<option value="${c.name}" data-lat="${c.lat}" data-lon="${c.lon}">${c.name}</option>`).join('');
    const saved = localStorage.getItem('jothidam-panch-city') || 'Bengaluru';
    if (panchCities.some(c => c.name === saved)) sel.value = saved;
    loadPanchang();
  }).catch(() => loadPanchang());
  $('#panch-city').addEventListener('change', () => {
    localStorage.setItem('jothidam-panch-city', $('#panch-city').value);
    loadPanchang();
  });
  renderRashiAndKutas();
  if (has3D()) {
    try {
      const st = new Stage($('#hero-canvas'), { pos: [0, 4.6, 16], look: [0, 3, 0], fov: 38 }); buildHero(st);
      const h = $('#hero');
      h.addEventListener('pointermove', (e) => { const r = h.getBoundingClientRect(); st.mx = ((e.clientX - r.left) / r.width - .5) * 2; st.my = ((e.clientY - r.top) / r.height - .5) * 2; });
      return;
    } catch (e) { console.error(e); }
  }
  document.documentElement.classList.add('nogl');
}


async function loadPanchang() {
  const sel = $('#panch-city');
  const opt = sel?.selectedOptions?.[0];
  const city = sel?.value || 'Bengaluru';
  const lat = Number(opt?.dataset.lat || 12.9716), lon = Number(opt?.dataset.lon || 77.5946);
  try {
    const d = await api.today(city, lat, lon); today = d; renderToday();
    const weekdayEn = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const weekdayTe = ['ఆదివారం','సోమవారం','మంగళవారం','బుధవారం','గురువారం','శుక్రవారం','శనివారం'];
    const put = (id, value) => { const el = $('#'+id); if (el) el.textContent = value ?? '—'; };
    put('panch-date', `${city} · ${new Date(d.date+'T12:00:00').toLocaleDateString(state.lang==='te'?'te-IN':'en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}`);
    const tithiTe = {'Shukla Padyami':'శుక్ల పాడ్యమి','Shukla Vidiya':'శుక్ల విదియ','Shukla Tadiya':'శుక్ల తదియ','Shukla Chavithi':'శుక్ల చవితి','Shukla Panchami':'శుక్ల పంచమి','Shukla Shashti':'శుక్ల షష్ఠి','Shukla Saptami':'శుక్ల సప్తమి','Shukla Ashtami':'శుక్ల అష్టమి','Shukla Navami':'శుక్ల నవమి','Shukla Dashami':'శుక్ల దశమి','Shukla Ekadashi':'శుక్ల ఏకాదశి','Shukla Dwadashi':'శుక్ల ద్వాదశి','Shukla Trayodashi':'శుక్ల త్రయోదశి','Shukla Chaturdashi':'శుక్ల చతుర్దశి','Pournami':'పౌర్ణమి','Amavasya':'అమావాస్య'};
    const nakIndex = d.nakshatraIndex ?? NAK_EN.indexOf(d.nakshatra);
    const moonIndex = RASI.findIndex(r=>r.en===d.moonRasi), sunIndex = RASI.findIndex(r=>r.en===d.sunRasi);
    put('p-tithi', state.lang==='te' ? (tithiTe[d.tithiName] || d.tithiName) : d.tithiName);
    put('p-vara', state.lang==='te'?weekdayTe[d.weekday]:weekdayEn[d.weekday]);
    put('p-nak', `${state.lang==='te' && nakIndex>=0 ? NAK_TA[nakIndex] : d.nakshatra} · ${state.lang==='te'?'పాదం':'Pada'} ${d.pada}`);
    put('p-yoga', d.yogam); put('p-karana',d.karanam);
    put('p-moon', state.lang==='te' && moonIndex>=0 ? RASI[moonIndex].ta : d.moonRasi);
    put('p-sun', state.lang==='te' && sunIndex>=0 ? RASI[sunIndex].ta : d.sunRasi); put('p-rise',d.sunrise); put('p-set',d.sunset);
    put('p-rahu',d.rahuKalam); put('p-yama',d.yamagandam); put('p-gulika',d.gulikaKalam);
    put('p-abhijit',d.abhijit); put('p-dur',d.durmuhurtham); put('p-note',d.note); if (panchRefreshTimer) clearTimeout(panchRefreshTimer);
    const now = new Date(), next = new Date(now); next.setHours(24,0,5,0);
    panchRefreshTimer = setTimeout(loadPanchang, Math.max(60000,next-now));
    const source = $('#p-source'); if (source) { source.href = d.sourceUrl || 'https://kaalsetu.com/developers'; source.textContent = d.source || 'Panchang source & methodology'; }
  } catch (e) { $('#panch-date').textContent = 'Panchang data unavailable. Start the backend and refresh.'; }
}
function renderRashiAndKutas() {
  const rashis = [
    ['మేషం','Mesha','Take initiative, but pause before making important commitments.'],
    ['వృషభం','Vrushabha','Steady effort supports work and financial planning; avoid stubbornness.'],
    ['మిథునం','Mithuna','Communication and learning are highlighted; verify details before acting.'],
    ['కర్కాటకం','Karkataka','Give attention to family and rest; respond calmly to emotional matters.'],
    ['సింహం','Simha','Leadership can help shared goals; listen to collaborators as well.'],
    ['కన్య','Kanya','Organise pending tasks and routines; avoid overthinking small issues.'],
    ['తుల','Tula','Cooperation is useful in relationships; aim for balanced decisions.'],
    ['వృశ్చికం','Vrushchika','Be patient with changes and keep plans practical and private.'],
    ['ధనుస్సు','Dhanus','Learning and travel plans may appeal; check schedules and budgets.'],
    ['మకరం','Makara','Consistency favours long-term work; make time for close relationships.'],
    ['కుంభం','Kumbha','Fresh ideas can be productive when paired with realistic steps.'],
    ['మీనం','Meena','Creative reflection is helpful; keep boundaries and priorities clear.']
  ];
  $('#rashi-grid').innerHTML = rashis.map((r,i)=>`<article class="rashi-card"><span>${String(i+1).padStart(2,'0')}</span><h3 class="ta">${r[0]}</h3><b>${r[1]}</b><p>${r[2]}</p></article>`).join('');
  const kutas = [
    ['దిన కూటం','Dina','Examines traditional star-based indications for health, well-being and day-to-day harmony.'],
    ['గణ కూటం','Gana','Compares temperament categories associated with the birth stars.'],
    ['మహేంద్ర కూటం','Mahendra','Traditionally associated with prosperity, growth and family welfare.'],
    ['స్త్రీ దీర్ఘ','Stree Deergha','A traditional measure related to the bride’s welfare and long-term prosperity.'],
    ['యోని కూటం','Yoni','Compares symbolic compatibility and physical harmony represented by the stars.'],
    ['రాశి కూటం','Rasi','Considers the relationship between the two Moon signs.'],
    ['రాశ్యాధిపతి','Rasi Adhipathi','Examines the relationship between the planetary lords of the Moon signs.'],
    ['వశ్య కూటం','Vasya','Represents mutual influence, attraction and adjustment.'],
    ['రజ్జు కూటం','Rajju','A traditionally important check associated with marital stability.'],
    ['వేధ కూటం','Vedha','Checks for specified star-pair combinations considered obstructive.'],
    ['నాడి కూటం','Nadi','Considers the birth-star Nadi classification in traditional matching.'],
    ['పాప సామ్యం','Papa Samyam','Compares malefic influences in both birth charts; requires complete charts.']
  ];
  $('#kuta-guide').innerHTML = kutas.map(k=>`<article><h3 class="ta">${k[0]}</h3><b>${k[1]}</b><p>${k[2]}</p></article>`).join('');
}
function marquee() {
  const one = NAK_TA.map((n, i) => `<span>${state.lang === 'te' ? n : NAK_EN[i]} <small style="font-weight:500;opacity:.75">${state.lang === 'te' ? NAK_EN[i] : n}</small></span>`).join('');
  $('#marq').innerHTML = one + one;
}

function renderToday() {
  if (!today) return;
  const mo = today.longitudes[1], i = Math.floor(mo / SPAN) % 27, pada = Math.floor((mo - i * SPAN) / (SPAN / 4)) + 1, r = Math.floor(mo / 30);
  $('#td-nak').textContent = nm({ ta: NAK_TA[i], en: NAK_EN[i] }) + ' · pada ' + pada;
  $('#td-rasi').textContent = nm(RASI[r]) + (state.lang === 'te' ? '' : ' (' + RASI[r].ta + ')');
  $('#td-tithi').textContent = today.tithiName;
  $('#td-date').textContent = new Date().toLocaleDateString(state.lang === 'te' ? 'te-IN' : 'en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  $('#td-chips').innerHTML = today.longitudes.map((l, k) => `<div class="chip"><span class="dot" style="background:${PL[k].c}"></span><div><b>${PL[k].en} ${dmsDeg(l)}</b><span>${nm(RASI[Math.floor(l / 30)])}</span></div></div>`).join('');
  stag($('#td-chips'));
}
void applyI18n;
