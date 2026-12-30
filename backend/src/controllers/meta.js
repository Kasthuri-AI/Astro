import { today, NAKSHATRAS, PLANETS, RASIS } from '../engine/index.js';
import { CITIES } from '../data/cities.js';

const cache = new Map();
export const health = () => ({ ok: true, service: 'jothidam-api', time: new Date().toISOString() });
export const cities = () => ({ cities: CITIES.map(([name, lat, lon]) => ({ name, lat, lon })) });
export const names = () => ({ planets: PLANETS, rasis: RASIS, nakshatras: NAKSHATRAS });
const hhmm = (value) => {
  if (!value) return null;
  const d = new Date(value);
  if (!Number.isNaN(d.getTime())) return new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(d);
  return String(value).slice(0,5);
};
const intervalText = (obj) => obj?.start && obj?.end ? `${hhmm(obj.start)} – ${hhmm(obj.end)}` : null;
const mins = (s) => { const [h,m] = String(s || '00:00').split(':').map(Number); return h*60+m; };
const clock = (n) => `${String(Math.floor(n/60)%24).padStart(2,'0')}:${String(Math.round(n%60)).padStart(2,'0')}`;
const daySegment = (rise,set,segment) => { const start=mins(rise), len=(mins(set)-start)/8; return `${clock(start+(segment-1)*len)} – ${clock(start+segment*len)}`; };
function fallback(lat,lon,city) { return today(lat,lon,city); }
export async function todayPanchang(query = {}) {
  const lat = Number(query?.lat ?? 12.9716), lon = Number(query?.lon ?? 77.5946);
  const city = String(query?.city || 'Bengaluru').slice(0,80);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lon) || lon < -180 || lon > 180) {
    return fallback(12.9716,77.5946,'Bengaluru');
  }
  const localDate = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const key = `${localDate}:${lat.toFixed(4)}:${lon.toFixed(4)}`;
  const cached = cache.get(key);
  if (cached && Date.now()-cached.at < 30*60*1000) return cached.data;
  const base = fallback(lat,lon,city);
  try {
    const url = new URL('https://kaalsetu.com/api/public/panchang');
    url.searchParams.set('lat',String(lat)); url.searchParams.set('lng',String(lon));
    url.searchParams.set('tz','Asia/Kolkata'); url.searchParams.set('date',localDate);
    const response = await fetch(url, { signal: AbortSignal.timeout(6500), headers:{'Accept':'application/json'} });
    if (!response.ok) throw new Error(`Panchang provider returned ${response.status}`);
    const payload = await response.json();
    const p = payload?.panchang;
    if (!p) throw new Error('Panchang provider response was incomplete');
    const rise = hhmm(p.sunrise) || base.sunrise, set = hhmm(p.sunset) || base.sunset;
    const weekday = new Date(`${localDate}T12:00:00+05:30`).getUTCDay();
    const yamaSeg = [5,4,3,2,1,7,6][weekday], gulikaSeg = [7,6,5,4,3,2,1][weekday];
    const noon = (mins(rise)+mins(set))/2;
    const result = {
      ...base,
      date: payload.meta?.date || localDate,
      city: payload.meta?.location?.place || city,
      tithiName: p.tithi?.full || base.tithiName,
      nakshatra: p.nakshatra?.name || base.nakshatra,
      nakshatraIndex: Number.isInteger(p.nakshatra?.index) ? (p.nakshatra.index-1+27)%27 : base.nakshatraIndex,
      pada: p.nakshatra?.pada || base.pada,
      yogam: p.yoga?.name || base.yogam,
      karanam: p.karana?.name || base.karanam,
      sunrise: hhmm(p.sunrise) || base.sunrise,
      sunset: hhmm(p.sunset) || base.sunset,
      rahuKalam: intervalText(p.rahu_kaal) || base.rahuKalam,
      yamagandam: intervalText(p.yamaganda) || base.yamagandam,
      gulikaKalam: intervalText(p.gulika) || base.gulikaKalam,
      abhijit: intervalText(p.abhijit) || base.abhijit,
      durmuhurtham: intervalText(p.durmuhurta) || base.durmuhurtham,
      source: 'KaalSetu · Drik Ganita',
      sourceUrl: 'https://kaalsetu.com/developers',
      note: 'Panchang data from KaalSetu (Drik Ganita, Lahiri). If Yamagandam, Gulika, Abhijit or Durmuhurtham are absent from the provider response, their displayed windows are estimated from sunrise/sunset and weekday rules. Regional traditions may differ; verify ritual decisions with your local Panchangam.'
    };
    cache.set(key,{at:Date.now(),data:result});
    return result;
  } catch (error) {
    const result = {...base, source:'Local fallback calculation', sourceUrl:'https://kaalsetu.com/developers',
      note:'Live Panchang service was unavailable. These fallback calculations are approximate; verify ritual timings with a trusted local Panchangam.'};
    cache.set(key,{at:Date.now(),data:result});
    return result;
  }
}
