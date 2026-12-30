import { tropical, ayanamsa, norm } from './ephemeris.js';
import { NAKSHATRAS, RASIS } from './constants.js';

export function today(lat = 12.9716, lon = 77.5946, city = 'Bengaluru') {
  const now = new Date();
  // Indian civil date/time (UTC+05:30); location controls solar events and weekday segments.
  const local = new Date(now.getTime() + 330 * 60000);
  const yy = local.getUTCFullYear(), mm = local.getUTCMonth(), dd = local.getUTCDate();
  const JD = Date.UTC(yy, mm, dd) / 86400000 + 2440587.5 + (now.getTime() - Date.UTC(yy,mm,dd) + 330*60000)/86400000;
  const t = tropical(JD), ay = ayanamsa(JD, false), longitudes = t.map(x => norm(x - ay));
  const ang = norm(t[1] - t[0]), tithi = Math.floor(ang / 12) + 1;
  const moon = longitudes[1], nakIndex = Math.floor(moon / (360 / 27)), pada = Math.floor((moon % (360/27)) / (360/108)) + 1;
  const weekday = new Date(Date.UTC(yy,mm,dd)).getUTCDay();
  const solar = solarTimes(yy,mm,dd,lat,lon);
  const dayLength = solar.sunset - solar.sunrise;
  const rahuSeg = [8,2,7,5,6,4,3][weekday], yamaSeg = [5,4,3,2,1,7,6][weekday], gulikaSeg = [7,6,5,4,3,2,1][weekday];
  const time = (mins) => `${String(Math.floor(mins/60)%24).padStart(2,'0')}:${String(Math.round(mins%60)).padStart(2,'0')}`;
  const span = dayLength / 8;
  const interval = (seg) => `${time(solar.sunrise + (seg-1)*span)} – ${time(solar.sunrise + seg*span)}`;
  const noon = (solar.sunrise + solar.sunset) / 2;
  const date = `${yy}-${String(mm+1).padStart(2,'0')}-${String(dd).padStart(2,'0')}`;
  const tithiName = makeTithiName(tithi);
  return {
    city, date, weekday, longitudes, tithi, tithiName,
    nakshatra: NAKSHATRAS[nakIndex], nakshatraIndex:nakIndex, pada,
    yogam: ['Vishkambha','Priti','Ayushman','Saubhagya','Shobhana','Atiganda','Sukarma','Dhriti','Shoola','Ganda','Vriddhi','Dhruva','Vyaghata','Harshana','Vajra','Siddhi','Vyatipata','Variyana','Parigha','Shiva','Siddha','Sadhya','Shubha','Shukla','Brahma','Indra','Vaidhriti'][Math.floor(norm(longitudes[0]+longitudes[1])/(360/27))],
    karanam: ['Bava','Balava','Kaulava','Taitila','Garaja','Vanija','Vishti','Shakuni','Chatushpada','Naga','Kimstughna'][Math.floor(((ang%12)/6)+((tithi-1)*2))%11],
    moonRasi: RASIS[Math.floor(moon/30)], sunRasi: RASIS[Math.floor(longitudes[0]/30)],
    sunrise: time(solar.sunrise), sunset: time(solar.sunset),
    rahuKalam: interval(rahuSeg), yamagandam: interval(yamaSeg), gulikaKalam: interval(gulikaSeg),
    abhijit: `${time(noon-24)} – ${time(noon+24)}`,
    durmuhurtham: `${time(solar.sunrise + dayLength*(weekday===0?0.15:weekday===1?0.4:weekday===2?0.25:weekday===3?0.5:weekday===4?0.3:weekday===5?0.45:0.2))} – ${time(solar.sunrise + dayLength*(weekday===0?0.15:weekday===1?0.4:weekday===2?0.25:weekday===3?0.5:weekday===4?0.3:weekday===5?0.45:0.2)+48)}`,
    note: 'Solar timings are approximate astronomical estimates; verify local observance with a trusted regional Panchangam.'
  };
}
function makeTithiName(n) {
  const names=['Padyami','Vidiya','Tadiya','Chavithi','Panchami','Shashti','Saptami','Ashtami','Navami','Dashami','Ekadashi','Dwadashi','Trayodashi','Chaturdashi'];
  return n===15?'Pournami':n===30?'Amavasya':`${n<15?'Shukla':'Krishna'} ${names[(n-1)%15]}`;
}
function solarTimes(y,m,d,lat,lon) {
  const rad=Math.PI/180, day=Math.floor((Date.UTC(y,m,d)-Date.UTC(y,0,0))/86400000);
  const gamma=2*Math.PI/365*(day-1);
  const eq=229.18*(0.000075+0.001868*Math.cos(gamma)-0.032077*Math.sin(gamma)-0.014615*Math.cos(2*gamma)-0.040849*Math.sin(2*gamma));
  const decl=0.006918-0.399912*Math.cos(gamma)+0.070257*Math.sin(gamma)-0.006758*Math.cos(2*gamma)+0.000907*Math.sin(2*gamma)-0.002697*Math.cos(3*gamma)+0.00148*Math.sin(3*gamma);
  const ha=Math.acos(Math.max(-1,Math.min(1,Math.cos(90.833*rad)/(Math.cos(lat*rad)*Math.cos(decl))-Math.tan(lat*rad)*Math.tan(decl))))/rad;
  const solarNoon=720-4*lon-eq+330;
  return {sunrise:solarNoon-4*ha,sunset:solarNoon+4*ha};
}
export const tithiName = makeTithiName;
