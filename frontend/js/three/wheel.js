import { MOTION, esc } from '../lib/dom.js';
import { nm } from '../i18n.js';
import { POR_TA } from '../data/names.js';
import { mat, GOLD, label, kolamTex, eb } from './stage.js';

export function buildWheel(st,res,bridePic){ st.clear(); const g=st.content,w=new THREE.Group(); g.add(w);
  const floor=new THREE.Mesh(new THREE.CircleGeometry(4.1,64),new THREE.MeshStandardMaterial({map:kolamTex(),roughness:.9})); floor.rotation.x=-Math.PI/2; floor.position.y=-.9; g.add(floor);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(3.1,.08,10,96),GOLD()); ring.rotation.x=Math.PI/2; w.add(ring);
  const gems=[]; res.forEach((r,i)=>{ const a=i/12*Math.PI*2-Math.PI/2,ok=r.ok===true,na=r.ok===null;
    const m=new THREE.Mesh(new THREE.OctahedronGeometry(.34),ok?mat('#FFC62E',{roughness:.2,metalness:.3,emissive:'#FF9A00',emissiveIntensity:.55}):mat(na?'#C9CEDA':'#B7B3BF',{roughness:.7}));
    m.position.set(Math.cos(a)*3.1,0,Math.sin(a)*3.1); w.add(m);
    const l=label(String(i+1),{size:.5,color:ok?'#1E8E4E':na?'#667':'#C4283C'}); l.position.set(Math.cos(a)*3.75,.15,Math.sin(a)*3.75); w.add(l); m.userData.tip=`<b>${esc(nm({en:r.name,ta:POR_TA[i]}))}</b>${esc(r.what||'')}<br><small>${esc(r.why||'')}</small>`; gems.push({m,ok,l,a}); });
  const pair=new THREE.Group(); w.add(pair);
  const b=new THREE.Mesh(new THREE.SphereGeometry(.5,28,20),mat('#E94A80',{roughness:.3,emissive:'#E94A80',emissiveIntensity:.2})),gm=new THREE.Mesh(new THREE.SphereGeometry(.5,28,20),mat('#00A3AD',{roughness:.3,emissive:'#00A3AD',emissiveIntensity:.2}));
  pair.add(b,gm); const halo=new THREE.Mesh(new THREE.TorusGeometry(1.15,.05,8,64),GOLD()); halo.rotation.x=Math.PI/2.3; w.add(halo);
  const lb=label('♀',{size:.6,color:'#E94A80'}),lg=label('♂',{size:.6,color:'#007C89'}); lb.position.y=.9; lg.position.y=.9; b.add(lb); gm.add(lg);
  st.pick=gems.map(o=>o.m);
  w.rotation.x=.18;
  st.t0=undefined;
  st.tick=t=>{ const k=MOTION?1:0; if(st.t0===undefined) st.t0=t; const el=MOTION?t-st.t0:9,u=Math.min(1,el/1.6);
    w.rotation.y=t*.22*k+st.mx*.4+(1-u)*(1-u)*4; pair.scale.setScalar(Math.max(.001,eb(u))); pair.rotation.y=t*.9*k;
    b.position.set(.62,Math.sin(t*1.4)*.1*k,0); gm.position.set(-.62,Math.cos(t*1.4)*.1*k,0); halo.rotation.z=t*.4*k; halo.scale.setScalar(Math.max(.001,eb(u)));
    gems.forEach((o,i)=>{ const r=3.1*Math.max(0,eb(Math.min(1,Math.max(0,el-i*.06)/1.0))); o.m.position.set(Math.cos(o.a)*r,0,Math.sin(o.a)*r); o.l.position.set(Math.cos(o.a)*(r+.65),.15,Math.sin(o.a)*(r+.65));
      const s=o.ok?1+Math.sin(t*2+i)*.1*k:.85; o.hs=(o.hs||1)+((st.hover===o.m?1.5:1)-(o.hs||1))*.2; o.m.scale.setScalar(s*o.hs); o.m.rotation.y=t*(o.ok?1.2:.2)*k; }); };
}
