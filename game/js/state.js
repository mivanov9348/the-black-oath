'use strict';
// ───────────────────────── State, saving and stage loading ─────────────────────────
let state='menu',G={lv:0,ps:[],letters:[],flags:{},seen:{}},freeze=0,frozen=false,tick=0,stateT=0;
let L=STAGES[0],plats=[],ens=[],shots=[],bad=[],parts=[],items=[],texts=[],npcs=[],boss=null,cam=0,shake=0,spawnT=0,queue=[],bossIntro=0,clearT=0;
const store={
  get(k){try{return JSON.parse(localStorage.getItem('blackoath_'+k))}catch(e){return null}},
  set(k,v){try{localStorage.setItem('blackoath_'+k,JSON.stringify(v))}catch(e){}},
  del(k){try{localStorage.removeItem('blackoath_'+k)}catch(e){}}
};
let best=store.get('best')||0;
muted=!!store.get('muted');
function setState(s){state=s;stateT=0}

// Everything the hero carries from stage to stage. Add a field here and in mkPlayer to have it saved.
const GEAR=['mel','bow','ar','rage','gold','potions','maxH','sharp','lives'];
const gearOf=p=>Object.fromEntries(GEAR.map(k=>[k,p[k]]));
function mkPlayer(){return{x:60,y:GY-60,vx:0,vy:0,face:1,ax:1,ay:0,on:false,plat:null,crouch:false,inv:120,hearts:HP,cd:0,ph:0,drop:0,dead:0,out:false,recoil:0,coy:0,
  atk:null,buf:null,bt:0,rcd:0,dj:1,flip:0,
  mel:0,bow:null,ar:0,rage:0,gold:0,potions:0,maxH:HP,sharp:0,lives:5}}

function newGame(){G={lv:0,score:0,kills:0,ps:[mkPlayer()],letters:[],flags:{},seen:{}};loadStage(0)}
function saveGame(){store.set('save',{v:1,id:L.id,score:G.score,kills:G.kills,gear:gearOf(G.ps[0]),letters:G.letters,flags:G.flags,seen:G.seen})}
function continueGame(){
  const s=store.get('save');if(!s)return newGame();
  G={lv:0,score:s.score||0,kills:s.kills||0,ps:[Object.assign(mkPlayer(),s.gear)],letters:s.letters||[],flags:s.flags||{},seen:s.seen||{}};
  loadStage(Math.max(0,STAGES.findIndex(q=>q.id===s.id))); // by id, so new stages can be inserted later
}
function loadStage(i){
  G.lv=i;L=STAGES[i];
  plats=L.ground.map(a=>({x:a[0],y:GY,w:a[1]-a[0],gr:true})).concat((L.plats||[]).map(a=>({x:a[0],y:a[1],w:a[2]})));
  ens=[];shots=[];bad=[];parts=[];texts=[];boss=null;cam=0;shake=0;spawnT=300;bossIntro=0;clearT=0;mt=0;freeze=0;
  G.bi=0;G.bowT=0;G.talked={};
  queue=(L.en||[]).map(e=>({t:e[0],x:e[1],y:e[2]||GY})).sort((a,b)=>a.x-b.x);
  items=(L.items||[]).filter(a=>a[0]!=='letter'||!G.letters.includes(a[3])).map(a=>({k:a[0],x:a[1],y:a[2],id:a[3]}));
  npcs=(L.npcs||[]).map(a=>({id:a[0],x:a[1],y:a[2]||GY,d:NPCS[a[0]]}));
  const p=G.ps[0],keep=gearOf(p);
  Object.assign(p,mkPlayer(),keep,{lives:Math.max(keep.lives,5),hearts:keep.maxH});
  G.start={score:G.score,kills:G.kills,gear:gearOf(p),flags:{...G.flags}};
  saveGame();setState('card');
}
function nextStage(){saveBest();if(G.lv+1<STAGES.length)loadStage(G.lv+1);else setState('win')}
function retry(){
  const s=G.start;G.score=s.score;G.kills=s.kills;G.flags={...s.flags};
  Object.assign(G.ps[0],mkPlayer(),s.gear);loadStage(G.lv);
}
function saveBest(){if(G.score>best){best=G.score;store.set('best',best)}}

// Enemies start slow and speed up with progress
const pace=()=>(L.pace||1)+.12*cam/L.len;
const alive=()=>G.ps.filter(p=>!p.dead&&!p.out);
function nearest(){return alive()[0]||null}
function dropGold(x,y,n){
  const c=Math.min(8,Math.ceil(n/5));
  for(let i=0;i<c;i++)items.push({k:'coin',v:Math.floor(n/c)+(i<n%c?1:0),x,y,vx:rnd(-2,2),vy:rnd(-5,-2.5),fall:true,age:0});
}
