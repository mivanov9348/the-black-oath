'use strict';
// ───────── My own hero in the Arena: the sixteenth fighter ─────────
// h0: my hero (in a LAN game the hero of the host), h1: the hero of the friend. Both are hidden in FIGHTERS and SAY, so nothing that counts fighters sees them.
// card: everything a friend's computer has to know about a hero. Whatever comes from the network goes through cleanCard first
const HERO_AT=Object.keys(FIGHTERS).length,N_FIGHTERS=HERO_AT+1;
const myCard=()=>ME&&{n:ME.n,look:ME.look,lv:ME.lv,st:ME.st,perks:ME.perks,blade:ME.blade,blades:ME.blades};
function cleanCard(o){
  o=o&&typeof o==='object'?o:{};const n=(v,a,b)=>clamp(Math.round(+v)||0,a,b),list=(v,D,m)=>Array.isArray(v)?[...new Set(v)].filter(k=>typeof k==='string'&&Object.hasOwn(D,k)).slice(0,m):[],s=o.st||{},blades=list(o.blades,BLADES,99);
  return{n:(typeof o.n==='string'?o.n:'').replace(/[^\p{L}\p{N}'\-]/gu,'').slice(0,12)||'Rowan',look:cleanLook(o.look),lv:n(o.lv,1,MAX_LV),st:{str:n(s.str,0,MAX_POINT),vit:n(s.vit,0,MAX_POINT),agi:n(s.agi,0,MAX_POINT)},perks:list(o.perks,PERKS,6),blades,blade:blades.includes(o.blade)?o.blade:''};
}
// fair: in a duel both heroes are equally strong. Their looks, skills and blades stay
function champion(card,fair){
  const c=cleanCard(card),v=fair?0:c.st.vit/3|0;
  return{n:c.n,s:c.n,own:true,parry:1,lv:c.lv,d:'Level '+c.lv+'. Your own hero, with all skills and blades (key 0).',y:'Two waves of fire',
    gear:{maxH:6+v-(c.blade==='blood'),head:2,body:2,hands:2,feet:2,look:c.look,perks:c.perks,blades:c.blades,blade:c.blade,str:fair?0:c.st.str,agi:fair?0:c.st.agi,plate:c.perks.includes('iron')?1:0,vit:0}};
}
const hide=(o,k,value)=>Object.defineProperty(o,k,{value,enumerable:false,configurable:true,writable:true});
const HERO_SAY={a:'I walked a long way to stand here.',b:'Then you know how this ends.',t:['Is that all you learned on the road?','My little brother hits harder!']};
function enlist(id,card,fair){hide(FIGHTERS,id,champion(card,fair));hide(SAY,id,HERO_SAY)}
function enlistMe(){enlist('h0',myCard())}
enlistMe();enlist('h1');
const fighterId=(i,mine=true)=>i<HERO_AT?Object.keys(FIGHTERS)[i]:mine?'h0':'h1';
const recordId=id=>id==='h0'?'hero'+who:id; // every hero has a table of his own
const canPick=i=>i<HERO_AT||!!ME;
