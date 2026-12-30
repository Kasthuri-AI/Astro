// Low-precision ephemeris (Paul Schlyter style orbital elements) plus ayanamsa and ascendant.
export const D2R=Math.PI/180,R2D=180/Math.PI;
export const norm=a=>((a%360)+360)%360;
export const sin=a=>Math.sin(a*D2R),cos=a=>Math.cos(a*D2R);

export function julian(y,m,d,h){ if(m<=2){y-=1;m+=12} const A=Math.floor(y/100),B=2-A+Math.floor(A/4);
  return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5+h/24; }
export function kepler(Md,e){ const M=Md*D2R; let E=M+e*Math.sin(M)*(1+e*Math.cos(M));
  for(let i=0;i<8;i++) E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E)); return E; }
export const EL={ // N0,N1,i0,i1,w0,w1,a,e0,e1,M0,M1
 Mercury:[48.3313,3.24587e-5,7.0047,5e-8,29.1241,1.01444e-5,0.387098,0.205635,5.59e-10,168.6562,4.0923344368],
 Venus:[76.6799,2.4659e-5,3.3946,2.75e-8,54.891,1.38374e-5,0.72333,0.006773,-1.302e-9,48.0052,1.6021302244],
 Mars:[49.5574,2.11081e-5,1.8497,-1.78e-8,286.5016,2.92961e-5,1.523688,0.093405,2.516e-9,18.6021,0.5240207766],
 Jupiter:[100.4542,2.76854e-5,1.303,-1.557e-7,273.8777,1.64505e-5,5.20256,0.048498,4.469e-9,19.895,0.0830853001],
 Saturn:[113.6634,2.3898e-5,2.4886,-1.081e-7,339.3939,2.97661e-5,9.55475,0.055546,-9.499e-9,316.967,0.0334442282]};
export function orbit(el,d){ const N=el[0]+el[1]*d,i=el[2]+el[3]*d,w=el[4]+el[5]*d,a=el[6],e=el[7]+el[8]*d,M=norm(el[9]+el[10]*d);
  const E=kepler(M,e),xv=a*(Math.cos(E)-e),yv=a*Math.sqrt(1-e*e)*Math.sin(E),v=Math.atan2(yv,xv)*R2D,r=Math.hypot(xv,yv);
  const u=v+w; return {x:r*(cos(N)*cos(u)-sin(N)*sin(u)*cos(i)),y:r*(sin(N)*cos(u)+cos(N)*sin(u)*cos(i)),N,i,w,M,v,r}; }
export function tropical(JD){ const d=JD-2451543.5,out=[];
  // Sun
  const ws=282.9404+4.70935e-5*d,es=0.016709-1.151e-9*d,Ms=norm(356.047+0.9856002585*d);
  const Es=kepler(Ms,es),xv=Math.cos(Es)-es,yv=Math.sqrt(1-es*es)*Math.sin(Es),vs=Math.atan2(yv,xv)*R2D,rs=Math.hypot(xv,yv);
  const sunLon=norm(vs+ws),xs=rs*cos(sunLon),ys=rs*sin(sunLon);
  // Moon
  const Nm=125.1228-0.0529538083*d,im=5.1454,wm=318.0634+0.1643573223*d,em=0.0549,Mm=norm(115.3654+13.0649929509*d);
  const Em=kepler(Mm,em),mx=60.2666*(Math.cos(Em)-em),my=60.2666*Math.sqrt(1-em*em)*Math.sin(Em),vm=Math.atan2(my,mx)*R2D,um=vm+wm;
  let moon=norm(Math.atan2(sin(Nm)*cos(um)+cos(Nm)*sin(um)*cos(im),cos(Nm)*cos(um)-sin(Nm)*sin(um)*cos(im))*R2D);
  const Ls=Ms+ws,Lm=Mm+wm+Nm,D=Lm-Ls,F=Lm-Nm;
  moon+=-1.274*sin(Mm-2*D)+0.658*sin(2*D)-0.186*sin(Ms)-0.059*sin(2*Mm-2*D)-0.057*sin(Mm-2*D+Ms)+0.053*sin(Mm+2*D)+0.046*sin(2*D-Ms)+0.041*sin(Mm-Ms)-0.035*sin(D)-0.031*sin(Mm+Ms)-0.015*sin(2*F-2*D)+0.011*sin(Mm-4*D);
  moon=norm(moon);
  const P={Sun:sunLon,Moon:moon};
  for(const k of ['Mercury','Venus','Mars','Jupiter','Saturn']){ const o=orbit(EL[k],d); P[k]=norm(Math.atan2(o.y+ys,o.x+xs)*R2D); }
  const Mj=orbit(EL.Jupiter,d).M,Msat=orbit(EL.Saturn,d).M;
  P.Jupiter=norm(P.Jupiter-0.332*sin(2*Mj-5*Msat-67.6)-0.056*sin(2*Mj-2*Msat+21)+0.042*sin(3*Mj-5*Msat+21)-0.036*sin(Mj-2*Msat)+0.022*cos(Mj-Msat)+0.023*sin(2*Mj-3*Msat+52)-0.016*sin(Mj-5*Msat-69));
  P.Saturn=norm(P.Saturn+0.812*sin(2*Mj-5*Msat-67.6)-0.229*cos(2*Mj-4*Msat-2)+0.119*sin(Mj-2*Msat-3)+0.046*sin(2*Mj-6*Msat-69)+0.014*sin(Mj-3*Msat+32));
  const rahu=norm(Nm);
  return [P.Sun,P.Moon,P.Mars,P.Mercury,P.Jupiter,P.Venus,P.Saturn,rahu,norm(rahu+180)];
}
export function ayanamsa(JD,kp){ const y=(JD-2451545)/365.25; return 23.853+0.013955*y-(kp?0.1:0); }
export function ascendant(JD,lat,lon){ const T=(JD-2451545)/36525,gmst=280.46061837+360.98564736629*(JD-2451545),ramc=norm(gmst+lon),eps=23.4392911-0.0130042*T;
  return norm(Math.atan2(cos(ramc),-(sin(ramc)*cos(eps)+Math.tan(lat*D2R)*sin(eps)))*R2D); }
