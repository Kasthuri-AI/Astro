import { norm,sin,cos,D2R,R2D,julian,tropical,ayanamsa,ascendant } from './ephemeris.js';
import { DASA_ORDER,DASA_YRS,SIGN_LORD } from './constants.js';

export const SPAN=360/27;
export function starInfo(lon){ const i=Math.floor(lon/SPAN)%27,f=lon-i*SPAN,pada=Math.floor(f/(SPAN/4))+1,k=i%9,lord=DASA_ORDER[k];
  let acc=0,sub=lord; for(let j=0;j<9;j++){ const l=DASA_ORDER[(k+j)%9],w=DASA_YRS[l]/120*SPAN; if(f<acc+w+1e-9){sub=l;break} acc+=w; }
  return {i,pada,lord,sub,frac:f/SPAN}; }
export const jd2date=jd=>new Date((jd-2440587.5)*86400000);

export function dashaList(moon,JD){ const s=starInfo(moon),k=s.lord,yr=365.25;
  let start=JD-DASA_YRS[k]*s.frac*yr; const list=[];
  for(let j=0;j<9;j++){ const p=DASA_ORDER[(DASA_ORDER.indexOf(k)+j)%9],len=DASA_YRS[p]*yr; list.push({p,start,end:start+len,yrs:DASA_YRS[p]}); start+=len; }
  return list; }

export function makeChart(inp){
  const [y,m,d]=inp.date.split('-').map(Number),[hh,mm]=inp.time.split(':').map(Number);
  const JD=julian(y,m,d,hh+mm/60-5.5),ay=ayanamsa(JD,inp.ayan==='kp'),trop=tropical(JD);
  const lon=trop.map(x=>norm(x-ay)),asc=norm(ascendant(JD,inp.lat,inp.lon)-ay);
  const lagna=Math.floor(asc/30);
  const planets=lon.map((l,i)=>{ const si=starInfo(l),r=Math.floor(l/30); return {i,lon:l,rasi:r,house:(r-lagna+12)%12+1,star:si,nav:Math.floor(l*9/30)%12}; });
  const ls=starInfo(asc);
  const nowJD=Date.now()/86400000+2440587.5,dashas=dashaList(lon[1],JD);
  const cur=dashas.findIndex(x=>nowJD>=x.start&&nowJD<x.end);
  // equal-house KP cusps
  const cusps=[...Array(12)].map((_,i)=>norm(asc+30*i));
  const c7=cusps[6],c7s=starInfo(c7);
  const sig=p=>{ const pl=planets[p],set=new Set(); set.add(pl.house); const st=pl.star.lord; set.add(planets[st].house);
    SIGN_LORD.forEach((lord,r)=>{ if(lord===p||lord===st) set.add((r-lagna+12)%12+1); }); return [...set].sort((a,b)=>a-b); };
  const subSig=sig(c7s.sub),hit=[2,7,11].filter(h=>subSig.includes(h));
  const mars=planets[2].house,mangal=[1,2,4,7,8,12].includes(mars);
  const rahu=lon[7],side=lon.slice(0,7).map(l=>norm(l-rahu)<180),kaal=side.every(Boolean)||side.every(x=>!x);
  const malefic=[0,2,6,7,8].filter(p=>[1,2,4,7,8,12].includes(planets[p].house)).length;
  return {inp,JD,ay,asc,lagna,ls,planets,dashas,cur,nowJD,c7,c7s,subSig,hit,mangal,mars,kaal,malefic,
    moon:planets[1],nak:planets[1].star.i,rasi:planets[1].rasi,navLagna:Math.floor(asc*9/30)%12};
}

