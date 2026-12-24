'use strict';
// ───────────────────────── Level builder ─────────────────────────
// Puts hand-made pieces together. The same seed always gives the same level.
function rngOf(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const GROUND=300; // the same as GY, which is loaded later
const pickOf=(r,a)=>a[r()*a.length|0];
function shuffled(r,a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
// One piece. w: width, pits [from,to], plats [x,y,width], door [x,y]: place for a secret door
// e: enemy places [class,x,y?], classes: g ground, a on a platform with a bow, f flying, h heavy, m magic
// i: places for finds, hi: high places for the better finds. Keep the first and last 60 pixels solid.
const CHUNKS=[
 {w:460,plats:[[120,245,110],[270,190,120]],e:[['g',200],['g',360],['a',330,190]],i:[[175,220]],hi:[[325,165]]},
 {w:480,pits:[[210,275]],plats:[[200,235,90]],e:[['g',130],['g',380],['f',240,80]],i:[[245,210]]},
 {w:640,pits:[[160,225],[430,495]],plats:[[250,245,110],[400,190,110],[530,130,90]],e:[['g',320],['a',450,190],['f',500,70],['g',580]],i:[[305,220]],hi:[[575,105]]},
 {w:560,plats:[[90,245,100],[230,190,100],[370,130,90]],e:[['g',180],['g',420],['a',280,190]],i:[[140,220]],hi:[[415,105]],door:[490,300]},
 {w:520,plats:[[180,245,140]],e:[['h',300],['g',430]],i:[[250,220]]},
 {w:500,pits:[[170,300]],plats:[[200,250,70]],e:[['f',250,80],['g',390],['g',440]],i:[[235,225]]},
 {w:600,plats:[[100,190,110],[240,245,110],[380,190,110]],e:[['a',155,190],['a',435,190],['g',300],['g',500]],i:[[295,220]],hi:[[435,165]]},
 {w:560,pits:[[140,205],[330,395]],plats:[[130,240,85],[320,240,85]],e:[['g',270],['a',362,240],['f',300,70],['g',480]],i:[[172,215]]},
 {w:600,plats:[[80,245,110],[230,190,130],[420,245,110]],e:[['g',150],['g',350],['h',500]],i:[[475,220]],door:[295,190]},
 {w:640,plats:[[60,245,90],[190,190,90],[320,135,90],[450,190,90]],e:[['g',200],['g',320],['h',520],['f',380,60]],i:[[105,220]],hi:[[365,110]]},
 {w:440,plats:[],e:[['g',150],['g',220],['g',290],['g',360]],i:[]},
 {w:520,plats:[[190,245,140],[220,190,80]],e:[['m',330,210],['g',120],['g',430]],hi:[[260,165]],i:[]},
 {w:500,pits:[[220,290]],plats:[[60,245,90],[130,190,90],[320,245,110]],e:[['a',175,190],['g',400],['f',300,80]],i:[[375,220]],door:[440,300]},
 {w:620,plats:[[80,245,200],[330,190,200]],e:[['a',150,245],['a',430,190],['g',200],['g',420],['h',550]],i:[[230,220]],hi:[[480,165]]}
];
// o: seed, n: pieces, den: share of enemy places that are used, roster: {g,a,f,h,m} lists of enemy ids,
// loot: finds, best: finds for high places, talks: [share of the way, dialogue], door: [kind, contents], base: all other stage fields
function makeStage(o){
  const r=rngOf(o.seed),pits=[],plats=[],en=[],lo=[],hi=[],doors=[],flat=[];let x=420,last=-1,bag=[];
  for(let k=0;k<o.n;k++){
    if(!bag.length)bag=shuffled(r,CHUNKS.map((c,i)=>i));if(bag[0]===last)bag.push(bag.shift());
    const c=CHUNKS[last=bag.shift()],X=x;
    for(const p of c.pits||[])pits.push([X+p[0],X+p[1]]);for(const p of c.plats)plats.push([X+p[0],p[1],p[2]]);
    for(const e of c.e){const l=o.roster[e[0]];if(l&&l.length&&r()<(o.den||1))en.push(e[2]?[pickOf(r,l),X+e[1],e[2]]:[pickOf(r,l),X+e[1]])}
    for(const e of c.e)if(e[0]==='g')flat.push([X+e[1],GROUND-16]);for(const i of c.i)lo.push([X+i[0],i[1]]);for(const i of c.hi||[])hi.push([X+i[0],i[1]]);if(c.door)doors.push([X+c.door[0],c.door[1]]);
    x+=c.w;
  }
  const len=x+760,ground=[];let a=0;for(const p of pits){ground.push([a,p[0]]);a=p[1]}ground.push([a,len+100]);
  plats.push([len-520,240,95],[len-360,185,95],[len-200,240,95]);
  const H_=shuffled(r,hi),L_=shuffled(r,lo),items=[];
  for(const k of o.best||[]){const s=H_.shift()||L_.shift();if(s)items.push([k,s[0],s[1]])}
  for(const k of o.loot||[]){const s=L_.shift()||H_.shift();if(s)items.push([k,s[0],s[1]])}
  // finds: things that must be collected, spread over the whole way. gates: doors that stand open
  if(o.finds){const c=[...L_,...flat].sort((a,b)=>a[0]-b[0]).filter((q,i,l)=>!i||q[0]-l[i-1][0]>40);for(let i=0;i<o.finds;i++){const s=c[Math.round((i+.5)/o.finds*(c.length-1))];items.push(['thing',s[0],s[1]])}}
  const gates=(o.gates||[]).map(([k,q])=>[flat.slice().sort((a,b)=>Math.abs(a[0]-len*q)-Math.abs(b[0]-len*q))[0][0],GROUND,k,[],true]);
  if(o.door&&!doors.length)doors.push([x+60,300]);
  return{...o.base,len,ground,plats,en,items,talks:(o.talks||[]).map(t=>[len*t[0]|0,t[1]]),doors:(o.door?[[...pickOf(r,doors),...o.door]]:[]).concat(gates)};
}
