import { MOTION } from '../lib/dom.js';
import { PL } from '../data/names.js';
import { mat, GOLD, kolamTex, eb } from './stage.js';

export function buildHero(st){
  const g=st.content,tower=new THREE.Group(); g.add(tower);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(7.6,72),new THREE.MeshStandardMaterial({map:kolamTex(),roughness:.85})); floor.rotation.x=-Math.PI/2; g.add(floor);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(7.6,.14,10,96),GOLD()); rim.rotation.x=Math.PI/2; rim.position.y=.05; g.add(rim);
  const base=new THREE.Mesh(new THREE.BoxGeometry(6.2,.45,3.8),mat('#7C2A3A')); base.position.y=.22; tower.add(base);
  const steps=new THREE.Mesh(new THREE.BoxGeometry(5.4,.3,3.9),mat('#F2E2C4')); steps.position.set(0,.6,.05); tower.add(steps);
  const cols=['#E8456B','#FFB400','#12A1A8','#F26B4E','#FFD166','#1E88A8','#E8456B'],hs=[.95,.85,.76,.68,.6,.52,.46];
  let y=.75;
  cols.forEach((c,i)=>{ const w=4.7-i*.52,dp=2.8-i*.3,h=hs[i];
    const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,dp),mat(c)); b.position.y=y+h/2; tower.add(b);
    const cor=new THREE.Mesh(new THREE.BoxGeometry(w+.3,.1,dp+.3),GOLD()); cor.position.y=y+h+.05; tower.add(cor);
    const n=Math.max(2,Math.floor(w/.55)),sp=w/n;
    for(let k=0;k<n;k++){ for(const sd of [1,-1]){ const nx=-w/2+sp*(k+.5);
      const niche=new THREE.Mesh(new THREE.BoxGeometry(sp*.55,h*.5,.1),mat(i%2?'#FFF7E0':'#17203A')); niche.position.set(nx,y+h*.45,sd*(dp/2+.03)); tower.add(niche);
      const fig=new THREE.Mesh(new THREE.SphereGeometry(sp*.14,10,8),GOLD()); fig.position.set(nx,y+h*.5,sd*(dp/2+.1)); tower.add(fig); } }
    y+=h+.1; });
  const wTop=4.7-6*.52;
  const roof=new THREE.Mesh(new THREE.CylinderGeometry(.62,.62,wTop+.3,24),mat('#C73A52')); roof.rotation.z=Math.PI/2; roof.scale.set(1,1,1.6); roof.position.y=y+.1; tower.add(roof);
  for(const sx of [-1,1]){ const cap=new THREE.Mesh(new THREE.ConeGeometry(.3,.5,8),GOLD()); cap.position.set(sx*(wTop/2+.3),y+.1,0); cap.rotation.z=-sx*Math.PI/2; tower.add(cap); }
  [-.8,0,.8].forEach((kx,i)=>{ const h=i===1?1.2:.9; const pot=new THREE.Mesh(new THREE.SphereGeometry(.26,16,12),GOLD()); pot.position.set(kx,y+.75,0); pot.scale.y=1.2;
    const neck=new THREE.Mesh(new THREE.CylinderGeometry(.08,.2,.3,10),GOLD()); neck.position.set(kx,y+.55,0);
    const tip=new THREE.Mesh(new THREE.ConeGeometry(.1,h*.5,10),GOLD()); tip.position.set(kx,y+1.1+(i===1?.15:0),0); tower.add(pot,neck,tip); });
  const door=new THREE.Mesh(new THREE.BoxGeometry(1.1,1.2,.12),mat('#2A1520')); door.position.set(0,1.35,1.95); tower.add(door);
  const glow=new THREE.PointLight(0xffcc55,1,10); glow.position.set(0,y+1.2,2.2); tower.add(glow);
  // orbits
  const orb=[],cs=[0,1,2,3,4,5,6]; const orbitG=new THREE.Group(); orbitG.position.y=3.3; g.add(orbitG);
  [0,1,2,3,4,5,6,7].forEach(i=>{ const idx=i<7?i:7,R=3.5+i*.45,tilt=((i%3)-1)*.14;
    const grp=new THREE.Group(); grp.rotation.x=tilt; grp.rotation.z=((i%2)?.08:-.08); orbitG.add(grp);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(R,.015,6,128),new THREE.MeshBasicMaterial({color:'#E8A300',transparent:true,opacity:.55})); ring.rotation.x=Math.PI/2; grp.add(ring);
    const sz=[.34,.26,.22,.2,.38,.27,.3,.2][i];
    const p=new THREE.Mesh(new THREE.SphereGeometry(sz,24,18),mat(PL[idx].c,{roughness:.35,emissive:PL[idx].c,emissiveIntensity:.18})); grp.add(p);
    if(idx===6){ const sr=new THREE.Mesh(new THREE.TorusGeometry(sz*1.7,.04,6,40),mat('#E9D08A')); sr.rotation.x=Math.PI/2.4; p.add(sr); }
    let q=null; if(idx===7){ q=new THREE.Mesh(new THREE.SphereGeometry(sz,18,14),mat(PL[8].c)); grp.add(q); }
    orb.push({p,q,R,sp:.5/(1+i*.32),ph:i*.9}); });
  // zodiac tokens
  const zr=new THREE.Group(); g.add(zr);
  for(let i=0;i<12;i++){ const a=i/12*Math.PI*2,m=new THREE.Mesh(new THREE.OctahedronGeometry(.2),GOLD()); m.position.set(Math.cos(a)*6.9,.35,Math.sin(a)*6.9); zr.add(m); }
  // petals / dust
  const N=170,pos=new Float32Array(N*3),col=new Float32Array(N*3),pal=['#FFB400','#FFFFFF','#E94A80','#FFD166'].map(h=>new THREE.Color(h));
  for(let i=0;i<N;i++){ const a=Math.random()*6.28,r=1.5+Math.random()*6; pos.set([Math.cos(a)*r,Math.random()*9,Math.sin(a)*r],i*3); const c=pal[i%4]; col.set([c.r,c.g,c.b],i*3); }
  const pg=new THREE.BufferGeometry(); pg.setAttribute('position',new THREE.BufferAttribute(pos,3)); pg.setAttribute('color',new THREE.BufferAttribute(col,3));
  const pts=new THREE.Points(pg,new THREE.PointsMaterial({size:.14,vertexColors:true,transparent:true,opacity:.95,depthWrite:false})); g.add(pts);
  st.onsize=a=>{ g.position.x=a>1.25?3.3:0; g.position.y=a>1.25?-1.2:-3.4; const s=a>1.25?1:Math.min(1,a*1.05); g.scale.setScalar(a>1.25?1:Math.max(.55,s*.8)); st.cam.position.z=a>1.25?15.5:a<.9?20:17; st.cam.lookAt(0,3,0); };
  st.tick=t=>{ const k=MOTION?1:0;
    if(st.t0===undefined) st.t0=t; const u=MOTION?Math.min(1,(t-st.t0)/2.8):1,e=Math.max(.001,eb(u));
    tower.scale.setScalar(e); floor.scale.setScalar(e); orbitG.scale.setScalar(e); zr.scale.setScalar(e); rim.scale.setScalar(e); glow.intensity=.9+.6*Math.sin(t*2.2);
    tower.rotation.y=t*.16*k+st.mx*.55+(1-u)*(1-u)*5; floor.rotation.z=t*.05*k; zr.rotation.y=-t*.12*k;
    orb.forEach(o=>{ const a=o.ph+t*o.sp*k; o.p.position.set(Math.cos(a)*o.R,0,Math.sin(a)*o.R); if(o.q) o.q.position.set(-Math.cos(a)*o.R,0,-Math.sin(a)*o.R); o.p.rotation.y=t; });
    st.cam.position.y=4.6-st.my*.9; st.cam.lookAt(0,3,0);
    const p=pg.attributes.position.array; for(let i=0;i<N;i++){ p[i*3+1]+=.006*k; if(p[i*3+1]>9) p[i*3+1]=0; p[i*3]+=Math.sin(t+i)*.0015*k; } pg.attributes.position.needsUpdate=true; };
}

