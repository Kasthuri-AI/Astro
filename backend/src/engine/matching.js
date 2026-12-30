import { SIGN_LORD,REL,PLANETS } from './constants.js';

export const YONI=['Horse','Elephant','Sheep','Serpent','Serpent','Dog','Cat','Sheep','Cat','Rat','Rat','Cow','Buffalo','Tiger','Buffalo','Tiger','Deer','Deer','Dog','Monkey','Mongoose','Monkey','Lion','Horse','Lion','Cow','Elephant'];
export const YONI_ENEMY=[['Cow','Tiger'],['Elephant','Lion'],['Horse','Buffalo'],['Dog','Deer'],['Serpent','Mongoose'],['Monkey','Sheep'],['Cat','Rat']];
export const DEVA=[0,4,6,7,12,14,16,21,26],RAKSHASA=[2,8,9,13,15,17,18,22,23];
export const ganaOf=n=>DEVA.includes(n)?0:RAKSHASA.includes(n)?2:1;
export const GANA_NAME=['Deva','Manushya','Rakshasa'];
export const RAJJU=[[0,8,9,17,18,26],[1,7,10,16,19,25],[2,6,11,15,20,24],[3,5,12,14,21,23],[4,13,22]];
export const RAJJU_NAME=['Pada','Kati','Nabhi','Kantha','Siro'];
export const rajjuOf=n=>RAJJU.findIndex(g=>g.includes(n));
export const nadiOf=n=>[0,1,2,2,1,0][n%6];
export const VEDHA=[[0,17],[1,16],[2,15],[3,14],[5,21],[6,20],[7,19],[8,18],[9,26],[10,25],[11,24],[12,23],[4,22],[13,22]];
export const VASH=[[2,1,1.5,0,1],[1,2,1,0,1],[1.5,1,2,1,1],[0,0,1,2,0],[1,1,1,0,2]]; // Manava,Chatush,Jala,Vana,Keeta
export const vashGroup=(r,deg)=>[1,1,0,2,3,0,0,4,deg<15?0:1,deg<15?1:2,0,2][r];
export const varnaOf=r=>({3:4,7:4,11:4,0:3,4:3,8:3,1:2,5:2,9:2,2:1,6:1,10:1})[r];
export function lordFriend(a,b){ if(a===b) return 5; const x=REL[a][b],y=REL[b][a],s=x+y; if(s===2) return 5; if(s===1) return 4; if(s===0) return x===0?3:1; if(s===-1) return .5; return 0; }
export function ashtakoota(B,G){ // B,G: {nak,rasi,lon}
  const bd=B.lon%30,gd=G.lon%30,k=[];
  k.push({en:'Varna',max:1,v:varnaOf(G.rasi)>=varnaOf(B.rasi)?1:0});
  k.push({en:'Vashya',max:2,v:VASH[vashGroup(G.rasi,gd)][vashGroup(B.rasi,bd)]});
  const c1=((G.nak-B.nak+27)%27)+1,c2=((B.nak-G.nak+27)%27)+1,bad=c=>[3,5,7].includes(c%9);
  k.push({en:'Tara',max:3,v:(bad(c1)?0:1.5)+(bad(c2)?0:1.5)});
  const yb=YONI[B.nak],yg=YONI[G.nak],enemy=YONI_ENEMY.some(p=>(p[0]===yb&&p[1]===yg)||(p[1]===yb&&p[0]===yg));
  k.push({en:'Yoni',max:4,v:yb===yg?4:enemy?0:2});
  k.push({en:'Graha Maitri',max:5,v:lordFriend(SIGN_LORD[B.rasi],SIGN_LORD[G.rasi])});
  const gb=ganaOf(B.nak),gg=ganaOf(G.nak);
  k.push({en:'Gana',max:6,v:gb===gg?6:(gg===0&&gb===1)?6:(gg===1&&gb===0)?5:(gg===0&&gb===2)?1:0});
  const bp=((G.rasi-B.rasi+12)%12)+1,bq=((B.rasi-G.rasi+12)%12)+1,badb=[[2,12],[5,9],[6,8]].some(p=>(bp===p[0]&&bq===p[1])||(bp===p[1]&&bq===p[0]));
  k.push({en:'Bhakoot',max:7,v:badb?0:7});
  k.push({en:'Nadi',max:8,v:nadiOf(B.nak)===nadiOf(G.nak)?0:8});
  return {kootas:k.map(x=>({...x,percentage:Math.round((x.v/x.max)*100)})),total:k.reduce((s,x)=>s+x.v,0)};
}
export const POR=[
 {en:'Dina',what:'Daily well-being and health of the couple.'},
 {en:'Gana',what:'Match of temperament: Deva, Manushya or Rakshasa.'},
 {en:'Mahendra',what:'Growth of the family and children.'},
 {en:'Stree Deergha',what:"The bride's long-term welfare and prosperity."},
 {en:'Yoni',what:'Physical and emotional harmony.'},
 {en:'Rasi',what:'Continuity of the family line.'},
 {en:'Rasi Adhipathi',what:'Friendship between the lords of the two Moon signs.'},
 {en:'Vasya',what:'Mutual attraction and influence.'},
 {en:'Rajju',what:'Longevity of the marriage. Should not fail.'},
 {en:'Vedha',what:'Absence of afflicting star pairs. Should not fail.'},
 {en:'Nadi',what:'Health of the couple and their children.'},
 {en:'Papa Samyam',what:'Balance of malefic planets in the two charts.'}];
export function porutham(B,G,Bc,Gc){
  const cnt=((G.nak-B.nak+27)%27)+1,r=[];
  r.push({ok:[2,4,6,8,0].includes(cnt%9),why:`Count from bride's star to groom's is ${cnt}, remainder ${cnt%9} after dividing by 9. Remainders 2, 4, 6, 8 and 0 pass.`});
  const gb=ganaOf(B.nak),gg=ganaOf(G.nak);
  r.push({ok:gb===gg||(gb===0&&gg===1)||(gb===1&&gg===0),why:`Bride is ${GANA_NAME[gb]}, groom is ${GANA_NAME[gg]}.`});
  r.push({ok:[4,7,10,13,16,19,22,25].includes(cnt),why:`Count ${cnt}. Passes at 4, 7, 10, 13, 16, 19, 22 and 25.`});
  r.push({ok:cnt>13,why:`Count ${cnt}. Passes when the groom's star is more than 13 stars from the bride's.`});
  const yb=YONI[B.nak],yg=YONI[G.nak],enemy=YONI_ENEMY.some(p=>(p[0]===yb&&p[1]===yg)||(p[1]===yb&&p[0]===yg));
  r.push({ok:!enemy,why:`Bride's yoni is ${yb}, groom's is ${yg}${enemy?', natural enemies':''}.`});
  const pos=((G.rasi-B.rasi+12)%12)+1;
  r.push({ok:pos===1||[7,9,10,11,12].includes(pos),why:`Groom's sign is ${pos} from the bride's. 6 and 8 are avoided.`});
  const lb=SIGN_LORD[B.rasi],lg=SIGN_LORD[G.rasi];
  r.push({ok:lb===lg||(REL[lb][lg]>=0&&REL[lg][lb]>=0),why:`Sign lords are ${PLANETS[lb]} and ${PLANETS[lg]}.`});
  const vs=VASH[vashGroup(G.rasi,G.lon%30)][vashGroup(B.rasi,B.lon%30)];
  r.push({ok:vs>=1,why:vs>=1?'Vashya groups of the two Moon signs are compatible.':'Vashya groups of the two Moon signs are not compatible.'});
  const rb=rajjuOf(B.nak),rg=rajjuOf(G.nak);
  r.push({ok:rb!==rg,why:`Bride's rajju is ${RAJJU_NAME[rb]}, groom's is ${RAJJU_NAME[rg]}. Same rajju fails.`});
  const ved=VEDHA.some(p=>(p[0]===B.nak&&p[1]===G.nak)||(p[1]===B.nak&&p[0]===G.nak));
  r.push({ok:!ved,why:ved?'The two stars form a vedha pair.':'The two stars are not a vedha pair.'});
  r.push({ok:nadiOf(B.nak)!==nadiOf(G.nak),why:`Nadi of both is ${['Adi','Madhya','Antya'][nadiOf(B.nak)]}${nadiOf(B.nak)===nadiOf(G.nak)?'. Same nadi fails.':' and '+['Adi','Madhya','Antya'][nadiOf(G.nak)]+'.'}`});
  if(Bc&&Gc) r.push({ok:Math.abs(Bc.malefic-Gc.malefic)<=1,why:`Malefic planets in sensitive houses: bride ${Bc.malefic}, groom ${Gc.malefic}.`});
  else r.push({ok:null,why:'Needs both birth charts. Not checked from stars alone.'});
  return r;
}
