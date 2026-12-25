'use strict';
// ───────── My own hero in the Arena: the sixteenth fighter ─────────
// h0: my hero (in a LAN game the hero of the host), h1: the hero of the friend. Both are hidden in FIGHTERS and SAY, so nothing that counts fighters sees them.
// card: everything a friend's computer has to know about a hero. Whatever comes from the network goes through cleanCard first
const HERO_AT=Object.keys(FIGHTERS).length,N_FIGHTERS=HERO_AT+1;
const myCard=()=>ME&&{n:ME.n,look:ME.look,oath:ME.oath,wall:cleanFallen(ME.wall).reverse(),lv:ME.lv,st:ME.st,perks:ME.perks,blade:ME.blade,blades:ME.blades,wear:ME.wear,gear:ME.gear||heroGear(who)};
function cleanCard(o){
  o=o&&typeof o==='object'?o:{};const n=(v,a,b)=>clamp(Math.round(+v)||0,a,b),list=(v,D,m)=>Array.isArray(v)?[...new Set(v)].filter(k=>typeof k==='string'&&Object.hasOwn(D,k)).slice(0,m):[],s=o.st||{},q=o.gear||{},blades=list(o.blades,BLADES,99);
  return{n:(typeof o.n==='string'?o.n:'').replace(/[^\p{L}\p{N}'\-]/gu,'').slice(0,12)||'Rowan',look:cleanLook(o.look),oath:cleanOath(o.oath),wall:Array.isArray(o.wall)?o.wall.slice(-3):[],lv:n(o.lv,1,MAX_LV),st:{str:n(s.str,0,MAX_POINT),vit:n(s.vit,0,MAX_POINT),agi:n(s.agi,0,MAX_POINT)},perks:list(o.perks,PERKS,6),blades,blade:blades.includes(o.blade)?o.blade:'',wear:cleanWear(o.wear),
    gear:{mel:n(q.mel,0,SW.length-1),sharp:n(q.sharp,0,4),...Object.fromEntries(SLOTS.map(k=>[k,n(q[k],0,3)])),maxH:n(q.maxH||HP,1,MAX_HEARTS),potions:n(q.potions,0,5),parry:n(q.parry,0,1),bow:typeof q.bow==='string'?(Object.hasOwn(BOWS,q.bow)?q.bow:'bow'):null}};
}
// He is exactly as in the story: his weapon, armour, hearts and bow.
// fair: in a duel both heroes are equally strong. Their looks (dress), skills, blades and rare gear stay
function champion(card,fair){
  const c=cleanCard(card),q=c.gear,v=c.st.vit/3|0,red=c.blade==='blood',dress=Object.fromEntries(SLOTS.map(k=>[k,q[k]]));
  return{n:c.n,s:c.n,own:true,parry:fair?1:q.parry,lv:c.lv,d:'Level '+c.lv+'. Your own hero, as strong as in the story.',y:OATHS[c.oath].y,power:oathPower(c.oath),
    gear:{own:true,mel:q.mel,top:q.mel,bow0:q.bow,...(fair?{even:true,dress,sharp:0,head:2,body:2,hands:2,feet:2,maxH:6-red}:{...dress,sharp:q.sharp,maxH:q.maxH+v-red,potions:q.potions}),wear:c.wear,look:c.look,perks:c.perks,blades:c.blades,blade:c.blade,fallen:cleanFallen(c.wall),str:fair?0:c.st.str,agi:fair?0:c.st.agi,plate:c.perks.includes('iron')?1:0,vit:0}};
}
const hide=(o,k,value)=>Object.defineProperty(o,k,{value,enumerable:false,configurable:true,writable:true});
const HERO_SAY={a:'I walked a long way to stand here.',b:'Then you know how this ends.',t:['Is that all you learned on the road?','My little brother hits harder!']};
function enlist(id,card,fair){hide(FIGHTERS,id,champion(card,fair));hide(SAY,id,HERO_SAY)}
function enlistMe(){openFighters();enlist('h0',myCard())}
enlistMe();enlist('h1');
const fighterId=(i,mine=true)=>i<HERO_AT?Object.keys(FIGHTERS)[i]:mine?'h0':'h1';
const recordId=id=>id==='h0'?'hero'+who:id; // every hero has a table of his own
const canPick=i=>i<HERO_AT?isOpen(fighterId(i)):!!ME;
// Shown instead of the fighter while he is locked
const whyNot=i=>i<HERO_AT?'Locked. '+FIGHTERS[fighterId(i)].how+'.':'Your own hero fights here. Make one first: main menu, Play.';
