import { MOTION, esc } from '../lib/dom.js';
import { state, nm, pn } from '../i18n.js';
import { RASI, PL, NAK_EN, NAK_TA } from '../data/names.js';
import { dmsDeg } from '../lib/format.js';
import { mat, GOLD, label, eb } from './stage.js';

const D2R = Math.PI / 180;

export function buildSky(st,chart){ st.clear(); const g=st.content,wheel=new THREE.Group(); g.add(wheel);
  const sl=['#FFC9B8','#CFEBD3','#FFE7A0','#BFE3F0'],R=4;
  const rot=lon=>(chart.asc-lon)*D2R-Math.PI/2, xz=(lon,r)=>[Math.cos(rot(lon))*r,-Math.sin(rot(lon))*r];
  const disc=new THREE.Mesh(new THREE.CylinderGeometry(4.45,4.6,.18,64),mat('#17203A')); disc.position.y=-.22; wheel.add(disc);
  for(let i=0;i<12;i++){     const m=new THREE.Mesh(new THREE.CylinderGeometry(R,R,.28,12,1,false,rot(i*30)+Math.PI/2,Math.PI/6),mat(sl[i%4])); wheel.add(m);
    const edge=new THREE.Mesh(new THREE.BoxGeometry(R,.34,.04),mat('#17203A')); const [ex,ez]=xz(i*30,R/2); edge.position.set(ex,0,ez); edge.rotation.y=rot(i*30); wheel.add(edge);
    const [lx,lz]=xz(i*30+15,R*1.12); const s=label(state.lang==='te'?RASI[i].s:RASI[i].en.slice(0,4),{size:.62,bg:'#fff'}); s.position.set(lx,.3,lz); wheel.add(s); }
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,.4,32),GOLD()); hub.position.y=.02; wheel.add(hub);
  const sun=new THREE.Mesh(new THREE.SphereGeometry(.5,24,18),mat('#FFB400',{emissive:'#FF8A00',emissiveIntensity:.5})); sun.position.y=.65; wheel.add(sun);
  const [ax,az]=xz(chart.asc,R+.35); const cone=new THREE.Mesh(new THREE.ConeGeometry(.28,.7,4),mat('#D4213D')); cone.position.set(ax,.75,az); cone.rotation.x=Math.PI; wheel.add(cone);
  const bob=[];
  chart.planets.forEach((p,i)=>{ const same=chart.planets.slice(0,i).filter(q=>Math.abs(q.lon-p.lon)<8).length; const r=3.0-same*.5,[x,z]=xz(p.lon,r);
    const m=new THREE.Mesh(new THREE.SphereGeometry(i===1?.32:.27,24,18),mat(PL[i].c,{roughness:.3,emissive:PL[i].c,emissiveIntensity:.2})); m.position.set(x,.5,z); wheel.add(m); m.userData.tip=`<b>${esc(nm(PL[i]))}</b>${esc(nm(RASI[p.rasi]))} ${dmsDeg(p.lon)}<br><small>${esc(nm({ta:NAK_TA[p.star.i],en:NAK_EN[p.star.i]}))} · pada ${p.star.pada}</small>`;
    const stem=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.4,6),mat('#17203A')); stem.position.set(x,.2,z); wheel.add(stem);
    const l=label(pn(i),{size:.62,color:PL[i].c}); l.position.set(x,1.15,z); wheel.add(l); bob.push({m,stem,l}); });
  st.pick=bob.map(o=>o.m); st.rot=0; st.vel=0; st.t0=undefined;
  st.tick=t=>{ if(st.t0===undefined) st.t0=t; const u=t-st.t0; if(!st._down||!st._down()){ st.vel*=.95; st.rot+=st.vel+(MOTION?.0035:0); }
    wheel.rotation.y=-st.rot-(MOTION?Math.pow(1-Math.min(1,u/1.4),2)*3:0); wheel.scale.setScalar(MOTION?Math.max(.01,eb(Math.min(1,u/1.2))):1);
    bob.forEach((o,i)=>{ const d=MOTION?Math.pow(1-Math.min(1,Math.max(0,(u-.5-i*.1)/.7)),2)*4:0,w=MOTION?Math.sin(t*1.6+i)*.06:0; o.m.position.y=.5+d+w; const sc=o.m.scale.x+((st.hover===o.m?1.5:1)-o.m.scale.x)*.2; o.m.scale.setScalar(sc); o.stem.position.y=.2+d; o.l.position.y=1.15+d; }); };
}

