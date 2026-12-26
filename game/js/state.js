'use strict';
// ───────────────────────── State, saving and stage loading ─────────────────────────
let state='menu',G={lv:0,ps:[],letters:[],flags:{},seen:{}},freeze=0,frozen=false,tick=0,stateT=0;
let L=STAGES[0],plats=[],ens=[],shots=[],bad=[],parts=[],items=[],texts=[],npcs=[],doors=[],stains=[],stash=null,boss=null,allies=[],cam=0,shake=0,spawnT=0,queue=[],bossIntro=0,clearT=0;
// Every hero has his own story, Trials, statistics and unlocks. who: the hero who is chosen, see hero.js
const OWN=['hero','save','run','stats','meta'];let who=0;
const keyOf=(k,i=who)=>'blackoath_'+(OWN.includes(k)?'h'+i+'_':'')+k;
const store={
  get(k){return store.at(who,k)},at(i,k){try{return JSON.parse(localStorage.getItem(keyOf(k,i)))}catch(e){return null}},
  set(k,v){try{localStorage.setItem(keyOf(k),JSON.stringify(v))}catch(e){}},
  del(k){store.wipe(who,k)},wipe(i,k){try{localStorage.removeItem(keyOf(k,i))}catch(e){}}
};
// ── A copy of all saves, made once by every new version before it writes anything. The last two copies are kept
const SAVES='blackoath_',COPY='blackoath_copy';
const copies=()=>{try{const l=JSON.parse(localStorage.getItem(COPY));return Array.isArray(l)?l.filter(q=>q&&q.k):[]}catch(e){return[]}};
function copySaves(now){
  try{
    const old=copies(),k={};if(!now||old[0]&&old[0].v===now)return false;
    for(const q of Object.keys(localStorage))if(q.startsWith(SAVES)&&q!==COPY)k[q]=localStorage[q];
    if(!Object.keys(k).length)return false;
    const l=[{v:now,at:Date.now(),k},...old.slice(0,1)];
    try{localStorage.setItem(COPY,JSON.stringify(l))}catch(e){localStorage.setItem(COPY,JSON.stringify(l.slice(0,1)))} // no room for two
    return true;
  }catch(e){return false}
}
// Everything as it was before this version was started for the first time
function bringBack(){
  const c=copies()[0];if(!c)return false;
  for(const q of Object.keys(localStorage))if(q.startsWith(SAVES)&&q!==COPY)localStorage.removeItem(q);
  for(const q in c.k)if(q.startsWith(SAVES)&&q!==COPY)localStorage.setItem(q,c.k[q]);return true;
}
copySaves(window.gameVersion);
who=clamp(+store.get('who')|0,0,2);
let best=store.get('best')||0;
muted=!!store.get('muted');
const opts={blood:store.get('blood')!==false};
function setState(s){state=s;stateT=0}

// Everything the hero carries from stage to stage. Add a field here and in mkPlayer to have it saved.
// cls: 'boy', 'prince' or 'black'. relics: list of relic ids
const GEAR=['cls','mel','bow','ar','rage','gold','potions','maxH','sharp','lives','head','body','hands','feet','relics','parry'];
const gearOf=p=>({...Object.fromEntries(GEAR.map(k=>[k,Array.isArray(p[k])?p[k].slice():p[k]])),maxH:p.maxH-(p.vit||0)}); // p.vit: hearts that come from the level of the hero
const rel=(p,id)=>p.relics.reduce((n,k)=>n+(k===id),0); // how many of a relic the hero has
function mkPlayer(){return{x:60,y:GY-60,vx:0,vy:0,face:1,ax:1,ay:0,on:false,plat:null,crouch:false,inv:120,hearts:HP,cd:0,ph:0,drop:0,dead:0,out:false,recoil:0,coy:0,
  atk:null,buf:null,bt:0,rcd:0,dj:1,flip:0,roll:0,rest:0,pogo:0,stuck:0,vine:null,fling:0,wet:0,safe:0,wall:0,
  cls:'boy',head:0,body:0,hands:0,feet:0,relics:[],arm:0,souls:0,combo:0,
  vit:0,mel:0,bow:null,ar:0,rage:0,gold:0,potions:0,maxH:HP,sharp:0,lives:5,parry:0,calm:99}}

// ── Campaigns: lists of stages. A trial builds its own list.
const CAMPS={main:STAGES,prince:PRINCE,black:BLACK,rebel:REBEL,last:LAST};
const stagesOf=()=>G.camp==='run'?G.run.stages:CAMPS[G.camp||'main'];
const slot=()=>G.replay?'replay':G.camp==='run'?'run':G.camp==='mission'?'mission':'save'; // the story and the Trials are saved separately, a mission is not saved
const heroName=()=>G.name||'Rowan';
const named=s=>s.replace(/Rowan/g,()=>heroName()).replace(/\{king\}/g,()=>kingOf().n).replace(/\{fallen\}/g,()=>fallenOne().n);
const freshGame=(camp,name)=>({camp,name,lv:0,score:0,kills:0,ps:[mkPlayer()],letters:[],flags:{},seen:{},stats:newStats()});
function newGame(name='Rowan'){G=freshGame('main',name);career.games++;loadStage(0)}
// Gear of a hero who starts a later life directly from the menu
const LIFE_GEAR={
  prince:{cls:'prince',mel:7,head:2,body:3,hands:2,feet:2,maxH:7,sharp:2,gold:120,potions:2},
  black:{cls:'black',mel:8,head:2,body:3,hands:2,feet:2,maxH:6,sharp:2,gold:120,potions:1},
  rebel:{cls:'rebel',mel:1,body:1,feet:1,maxH:5,sharp:1,gold:40,potions:2,other:'Robin'}, // other: somebody else, so nothing is kept from the life before
  last:{cls:'boy',mel:7,head:1,body:3,hands:3,feet:3,maxH:9,sharp:3,gold:0,potions:3,parry:1,bow:'tri',ar:8} // all lives at once
};
const gearFor=(camp,p)=>{const o=LIFE_GEAR[camp],n=mkPlayer();if(o.other)Object.assign(n,o);else Object.assign(n,gearOf(p),{cls:camp,mel:o.mel});return gearOf(n)};
function newLife(camp,name){G=freshGame(camp,name);career.games++;Object.assign(G.ps[0],lifeGear(camp));loadStage(0)}
// Goes on after an ending with everything the hero has
function nextLife(camp){
  const p=G.ps[0];Object.assign(p,gearFor(camp,p));p.out=false;p.dead=0;G.camp=camp;loadStage(0);
}
function saveGame(){
  if(ME&&!L.arena){if(inPower()&&G.camp!=='mission'&&!G.replay)ME.gear={...gearOf(G.ps[0]),cls:'boy',relics:[]};ME.been[L.id]=1;saveHero()}
  if(G.replay||G.camp==='arena'||G.camp==='mission')return;store.set(slot(),{v:3,camp:G.camp,name:G.name,run:G.run,id:L.id,score:G.score,kills:G.kills,gear:G.real||gearOf(G.ps[0]),letters:G.letters,flags:G.flags,seen:G.seen,stats:G.stats,ng:G.ng})}
function continueGame(key='save'){
  const s=store.get(key);if(!s)return newGame();
  G={...freshGame(s.camp||'main',s.name||'Rowan'),run:s.run,score:s.score||0,kills:s.kills||0,ps:[Object.assign(mkPlayer(),s.gear)],letters:s.letters||[],flags:s.flags||{},seen:s.seen||{},ng:s.ng};
  if(s.stats)G.stats=s.stats;
  loadStage(Math.max(0,stagesOf().findIndex(q=>q.id===s.id))); // by id, so new stages can be inserted later
}
function loadStage(i){
  G.lv=i;L=stagesOf()[i];enliven(L);stash=null;stains=[];
  plats=L.ground.map(groundPlat).concat((L.blocks||[]).map(blockPlat),(L.plats||[]).concat(L.high||[]).map(a=>({x:a[0],y:a[1],w:a[2],look:a[3]})));
  ens=[];shots=[];bad=[];parts=[];texts=[];bodies=[];slowT=0;streak=0;boss=null;cam=0;shake=0;spawnT=300;bossIntro=0;clearT=0;mt=0;freeze=0;
  G.bi=0;G.bowT=0;G.lt=0;G.at={...(G.stats?levelStat(G.stats):{})};G.talked={};
  queue=(L.en||[]).concat(L.extra||[]).map(e=>({t:e[0],x:e[1],y:e[2]||GY,o:e[3]})).sort((a,b)=>a.x-b.x);
  items=(L.items||[]).concat(L.finds||[]).filter(a=>a[0]!=='letter'||!G.letters.includes(a[3])).map(a=>({k:a[0],x:a[1],y:a[2],id:a[3]}));
  npcs=(L.npcs||[]).map(npcAt);
  doors=(L.doors||[]).map(a=>({x:a[0],y:a[1],kind:a[2],loot:a[3],open:!!a[4],used:false}));
  allies=[];G.found=0;wild=L.props?makeWild():null;
  const p=G.ps[0];let keep=G.real||gearOf(p);G.real=null;
  if(L.as){G.real=keep;keep={...keep,...L.as}} // a dream about somebody else: the hero gets everything back afterwards
  Object.assign(p,mkPlayer(),keep,{lives:G.camp==='run'||L.arena?keep.lives:Math.max(keep.lives,5),hearts:keep.maxH,arm:keep.body});
  if(L.terrain)p.y=surfaceAt(p.x);if(!L.arena)asHero(p);bfx=[];later=[];G.xp=0;
  G.start={score:G.score,kills:G.kills,gear:G.real||gearOf(p),flags:{...G.flags},hero:ME?JSON.stringify(ME):''};
  placeMates(p);placeNames(p);placeGraves();starCount();
  if(G.camp==='run'){meta.floor=Math.max(meta.floor,L.floor);checkUnlocks();checkBlades()}
  saveGame();if(G.stats)saveStats();setState('card');
}
const npcAt=a=>({id:a[0],x:a[1],y:a[2]||GY,d:NPCS[a[0]]});
// Closes the books of a level: best time and unlocks
function levelDone(){
  G.won=giveStars();
  for(const s of G.stats?[G.stats,career]:[]){const l=levelStat(s);l.clears++;if(!l.best||G.lt<l.best){if(s===career)G.record=l.best>0;l.best=G.lt}else if(s===career)G.record=false}
  if(ME){if(inPower()&&(L.bosses||[]).length&&(levelStat(G.stats).taken||0)===(G.at.taken||0))ME.clean++;if(!['run','mission'].includes(G.camp))ME.cleared[L.id]=1;gainXp((60+L.len/40)*(G.replay?1.3:1))}
  checkUnlocks();checkBlades();if(G.stats)saveStats();
}
function nextStage(){
  saveBest();const more=G.lv+1<stagesOf().length,go=()=>loadStage(G.lv+1);
  if(G.camp==='mission'){startTalk(TALK[L.done],()=>{levelDone();openClear(finishMission)});return}
  if(G.replay){if(L.town)endReplay();else{levelDone();openClear(endReplay)}return}
  if(L.town)return go();
  levelDone();openClear(G.camp!=='run'?go:more?()=>openBoon(go):winRun);
}
function retry(){
  const s=G.start;G.score=s.score;G.kills=s.kills;G.flags={...s.flags};
  G.real=null;Object.assign(G.ps[0],mkPlayer(),s.gear,{relics:s.gear.relics.slice()});loadStage(G.lv);
}
function saveBest(){if(L.arena||G.camp==='mission')return;if(G.score>best){best=G.score;store.set('best',best)}}

// Enemies start slow and speed up with progress
const pace=()=>(L.pace||1)+.12*cam/L.len;
function gain(p,n){p.gold+=n;addStat('gold',n)}
const alive=()=>G.ps.filter(p=>!p.dead&&!p.out);
function nearest(e){
  if(e&&!e.boss&&mate&&mate.k==='shield'&&!mate.dead&&!L.arena&&!L.town){const d=Math.abs(mate.x-e.x),h=G.ps[0];if(d<190&&d<Math.abs(h.x-e.x)+70)return mate} // the shieldbearer draws them away
  const l=alive();return l.length>1&&e?l.sort((a,b)=>Math.abs(a.x-e.x)-Math.abs(b.x-e.x))[0]:l[0]||null}
let actor=null; // the hero whose strike is being counted
const own=e=>!!e.pl&&e.pl===actor; // in a duel every hero is also a target in ens, see arena.js
function dropGold(x,y,n){
  if(L.arena)return;
  const c=Math.min(8,Math.ceil(n/5));
  for(let i=0;i<c;i++)items.push({k:'coin',v:Math.floor(n/c)+(i<n%c?1:0),x,y,vx:rnd(-2,2),vy:rnd(-5,-2.5),fall:true,age:0});
}
