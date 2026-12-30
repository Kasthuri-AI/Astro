// Shared 3D plumbing: renderer stage, render loop, materials, text labels, kolam texture, drag and picking.
import { MOTION } from '../lib/dom.js';

export const has3D=()=>typeof THREE!=='undefined';
export const stages=[];
export class Stage{
  constructor(canvas,o){ this.canvas=canvas; this.o=o; this.on=false; this.mx=0; this.my=0; this.tick=null; this.onsize=null;
    this.r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true}); this.r.setPixelRatio(Math.min(devicePixelRatio||1,2));
    this.scene=new THREE.Scene(); this.cam=new THREE.PerspectiveCamera(o.fov||38,1,.1,100); this.cam.position.set(...o.pos); this.cam.lookAt(...o.look);
    this.scene.add(new THREE.AmbientLight(0xffffff,.8)); const d=new THREE.DirectionalLight(0xfff1d6,.95); d.position.set(5,9,7); this.scene.add(d);
    const p=new THREE.PointLight(0xff9a6a,.5,30); p.position.set(-4,6,4); this.scene.add(p);
    this.content=new THREE.Group(); this.scene.add(this.content);
    const fit=()=>{ const w=canvas.clientWidth,h=canvas.clientHeight; if(!w||!h) return; this.r.setSize(w,h,false); this.cam.aspect=w/h; this.cam.updateProjectionMatrix(); this.onsize&&this.onsize(w/h); this.r.render(this.scene,this.cam); };
    new ResizeObserver(fit).observe(canvas); fit();
    new IntersectionObserver(e=>{ this.on=e[0].isIntersecting; },{threshold:0}).observe(canvas);
    stages.push(this); }
  clear(){ this.content.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material){ const m=o.material; if(m.map&&!m.map.userData.keep) m.map.dispose(); m.dispose(); } });
    this.scene.remove(this.content); this.content=new THREE.Group(); this.scene.add(this.content); this.tick=null; }
}
export const eb=x=>{ const c1=1.70158,c3=c1+1; return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2); };
let T0=performance.now();
export function loop(now){ requestAnimationFrame(loop); if(document.hidden) return; const t=(now-T0)/1000;
  for(const s of stages) if(s.on){ try{ s.tick&&s.tick(t); s.r.render(s.scene,s.cam);}catch(e){ s.on=false; console.error(e);} } }
export const mat=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.55,metalness:.05},o));
export const GOLD=()=>mat('#FFC62E',{roughness:.3,metalness:.35,emissive:'#7A4F00',emissiveIntensity:.35});
export function label(text,o={}){ const c=document.createElement('canvas'); c.width=256; c.height=128; const x=c.getContext('2d');
  x.fillStyle=o.bg||'rgba(255,255,255,.94)'; x.strokeStyle='#17203A'; x.lineWidth=7; const r=44; x.beginPath(); x.roundRect?x.roundRect(10,22,236,84,r):x.rect(10,22,236,84); x.fill(); x.stroke();
  x.fillStyle=o.color||'#17203A'; x.font='700 52px "Noto Sans Telugu","Hind Guntur",sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(text,128,66);
  const t=new THREE.CanvasTexture(c); const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false})); const k=o.size||1; s.scale.set(1.5*k,.75*k,1); s.renderOrder=10; return s; }
export let KOLAM=null;
export function kolamTex(){ if(KOLAM) return KOLAM; const S=1024,c=document.createElement('canvas'); c.width=c.height=S; const x=c.getContext('2d');
  const g=x.createRadialGradient(S/2,S/2,40,S/2,S/2,S/2); g.addColorStop(0,'#E23A55'); g.addColorStop(1,'#B4182F'); x.fillStyle=g; x.fillRect(0,0,S,S);
  x.translate(S/2,S/2); x.strokeStyle='#fff'; x.fillStyle='#fff'; x.lineCap='round';
  [470,440].forEach((r,i)=>{ x.lineWidth=i?4:10; x.beginPath(); x.arc(0,0,r,0,7); x.stroke(); });
  for(let ring=0;ring<4;ring++){ const R=390-ring*88,n=24-ring*3; for(let i=0;i<n;i++){ const a=i/n*Math.PI*2; x.beginPath(); x.arc(Math.cos(a)*R,Math.sin(a)*R,7,0,7); x.fill(); } }
  x.lineWidth=7; for(let i=0;i<16;i++){ x.save(); x.rotate(i/16*Math.PI*2); x.beginPath(); x.moveTo(0,-210); x.bezierCurveTo(60,-270,60,-340,0,-380); x.bezierCurveTo(-60,-340,-60,-270,0,-210); x.stroke(); x.restore(); }
  for(let i=0;i<8;i++){ x.save(); x.rotate(i/8*Math.PI*2); x.beginPath(); x.moveTo(0,-60); x.bezierCurveTo(40,-100,40,-170,0,-200); x.bezierCurveTo(-40,-170,-40,-100,0,-60); x.stroke(); x.restore(); }
  x.beginPath(); x.arc(0,0,30,0,7); x.fill();
  const t=new THREE.CanvasTexture(c); t.anisotropy=4; t.userData.keep=true; return KOLAM=t; }


export function drag(st,canvas){ let down=false,lx=0; st.rot=0; st.vel=0;
  canvas.addEventListener('pointerdown',e=>{ down=true; lx=e.clientX; try{canvas.setPointerCapture(e.pointerId)}catch(_){} });
  canvas.addEventListener('pointermove',e=>{ if(down){ const dx=e.clientX-lx; lx=e.clientX; st.vel=dx*.01; st.rot+=st.vel; } });
  ['pointerup','pointercancel'].forEach(n=>canvas.addEventListener(n,()=>{down=false}));
  st._down=()=>down; }


/** Hover picking: raycast against st.pick (array of meshes) and report the hovered mesh. */
export function enablePick(st, onHover) {
  const ray = new THREE.Raycaster(), v = new THREE.Vector2();
  st.canvas.addEventListener('pointermove', (e) => {
    if (st._down && st._down()) { onHover(null); return; }
    const r = st.canvas.getBoundingClientRect();
    v.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v, st.cam);
    const hit = ray.intersectObjects(st.pick || [], false)[0];
    const o = hit ? hit.object : null;
    st.hover = o; st.canvas.style.cursor = o ? 'pointer' : '';
    onHover(o, e.clientX, e.clientY);
  });
  st.canvas.addEventListener('pointerleave', () => { st.hover = null; onHover(null); });
}
