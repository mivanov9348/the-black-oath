'use strict';
// ───────── My hero: three heroes, each with a face, levels, skills, blades and a story of his own ─────────
// ME: the hero who is played now, or null. Kept in blackoath_h0_hero, h1 and h2. The story, the Trials and what is unlocked are kept beside it, see OWN in state.js
const HEROES=3,MAX_LV=30,MAX_POINT=12;
let ME=null;
const newHero=(name,look)=>({n:name,look:cleanLook(look),lv:1,xp:0,pts:0,st:{str:0,vit:0,agi:0},perks:[],blades:[],blade:'',rares:[],wear:[],clean:0,gear:null,beat:{},rooms:{},fin:{},been:{},cleared:{},got:{},saved:0,free:[],kinds:{},mate:null,wall:[],oath:'fires',back:null,tree:0,samo:0,stars:{},dug:{},at:Date.now()});
const beat=t=>ME.beat[t]||0;
const heroAt=i=>{const o=store.at(i,'hero');return o&&typeof o.n==='string'?o:null};
function saveHero(){if(ME)store.set('hero',ME)}
// Fills what an older hero does not have yet, so new things can be added later without losing anybody
function readHero(){const o=heroAt(who);ME=o?Object.assign(newHero(o.n,o.look),o,{look:cleanLook(o.look),wear:cleanWear(o.wear,o.rares||[]),oath:cleanOath(o.oath),stars:{...o.stars},dug:{...o.dug},st:{str:0,vit:0,agi:0,...o.st}}):null;return ME}
function useHero(i){
  who=i;store.set('who',i);readHero();readMeta();ui.menuHero=null;ui.main={};if(ME){checkUnlocks();news=[];checkBlades();store.set('name',ME.n)}
}
const forget=i=>{for(const k of OWN)store.wipe(i,k);const s=store.get('arena');if(s&&s.top){delete s.top['hero'+i];store.set('arena',s)}};
function makeHero(i,name,look,oath){forget(i);who=i;store.set('who',i);ME=newHero(name,look);ME.oath=cleanOath(oath);saveHero();useHero(i)}
function dropHero(i){forget(i);if(i===who)useHero(i)}
const needHero=name=>{if(!ME){ME=newHero(name||'Rowan',null);saveHero()}}; // a story always belongs to somebody

// ── Is it my hero who is playing now? The Rebel is somebody else, and so is Cedric in the dream
const isMe=()=>!!ME&&!G.real&&!L.arena&&(G.replay||['main','prince','black','last','names','graves','run'].includes(G.camp)||G.camp==='mission'&&!G.robin);
const inPower=()=>isMe()&&G.camp!=='run'; // in the Trials everybody starts from nothing
const perk=(p,id)=>!!p.perks&&p.perks.includes(id);
function asHero(p){
  const me=isMe(),full=inPower();p.look=me?ME.look:null;p.power=me?oathPower(ME.oath):'';p.fallen=me?cleanFallen(ME.wall):[];p.perks=full?ME.perks.slice():[];p.str=full?ME.st.str:0;p.agi=full?ME.st.agi:0;
  p.plate=perk(p,'iron')?1:0;p.breath=0;p.hung=0;p.bn=0;p.blade='';p.wear=full?ME.wear.slice():[];p.helm=0;p.wolf=0;p.ring=0;p.vit=full?ME.st.vit/3|0:0;p.maxH+=p.vit;if(full)setBlade(p,ME.blade);p.hearts=p.maxH;p.arm=p.body+p.plate;
}
function setBlade(p,id){
  const d=(id==='blood')-(p.blade==='blood');p.blade=BLADES[id]?id:'';p.vit=(p.vit||0)-d;p.maxH-=d;p.hearts=clamp(p.hearts,1,p.maxH);p.bn=0;p.hung=0;p.atk=null;
}

// ── Experience
const needXp=l=>Math.round(55*Math.pow(l,1.25));
const perksOwed=()=>Math.max(0,Math.min(Object.keys(PERKS).length,ME.lv/5|0)-ME.perks.length);
function gainXp(n){
  if(!ME||ME.lv>=MAX_LV||!(n>0))return;n=Math.max(1,Math.round(n));ME.xp+=n;G.xp=(G.xp||0)+n;
  while(ME.lv<MAX_LV&&ME.xp>=needXp(ME.lv)){
    ME.xp-=needXp(ME.lv);ME.lv++;ME.pts++;const p=G.ps[0];
    if(p&&!p.dead&&state==='play'&&!L.arena){p.hearts=Math.min(p.maxH,p.hearts+2);text(p.x,p.y-64,'LEVEL '+ME.lv+'!','#ffd96b');burst(p.x,p.y-20,34,['#ffd96b','#fff','#ffb03a'],5);sfx.pick();tone(660,.3,'triangle',.16,1320)}}
  if(ME.lv>=MAX_LV)ME.xp=0;
}
// ── How strong the enemies are. Nothing changes on the first way through a story, except a little for every level of the hero
const EXPECT={home:.75,forest:1,village:1.7,fortress:2.3,pass:3.6,lair:4.6,feast:4.6,throne:5.6,r_home:2,r_road:3,r_throne:4.5,l_chair:7.7,l_hall:7.7,l_suit:7.7};
function foeScale(){
  if(!inPower())return 1;const k=1+.01*(ME.lv-1);if(!G.replay&&!G.ng)return k;
  const p=G.ps[0],now=SW[p.mel].d*(1+.15*p.sharp)*(1+.07*p.hands);return k*clamp(Math.pow(now/(EXPECT[L.id]||6.4),.8),1,8);
}
// ── What the hero wears at the start of a story: his own things, or the things of that life, whichever is better
function lifeGear(camp,o=LIFE_GEAR[camp]){
  const h=ME&&ME.gear;if(o.other||!h)return o;const r={...h,...o,relics:[]};for(const k of['maxH','sharp','gold','potions','parry',...SLOTS])r[k]=Math.max(o[k]||0,h[k]||0);if(!o.bow&&h.bow){r.bow=h.bow;r.ar=h.ar}return r;
}
function startStory(camp){
  if(camp==='main'){if(ME&&ME.gear){G=freshGame('main',ME.n);G.ng=1;career.games++;Object.assign(G.ps[0],ME.gear,{cls:'boy',relics:[]});loadStage(0)}else newGame(ME?ME.n:'Rowan')}
  else newLife(camp,LIFE_GEAR[camp].other||(ME?ME.n:'Rowan'));
}
// ── A level once more, for gold, experience and blades. Nobody talks and nobody asks twice
function replayStage(camp,i){
  const s=CAMPS[camp][i];G=freshGame(camp,ME.n);G.replay=true;G.letters=Object.keys(LETTERS);for(const t in TALK)G.seen[t]=1;for(const n in NPCS)G.flags['gift:'+n]=1;
  for(const b of s.bosses||[]){if(b.choice)G.flags[b.choice.flag]='free';if(b.offer)G.flags[b.offer.flag]='no'}G.flags.song='no';
  Object.assign(G.ps[0],ME.gear||gearOf(mkPlayer()),{cls:camp==='prince'||camp==='black'?camp:'boy',relics:[]});loadStage(i);
}
function keepGear(){ // the story that waits for the hero gets what he found outside it
  ME.gear={...gearOf(G.ps[0]),cls:'boy',relics:[]};const s=store.get('save');if(s&&s.camp!=='rebel'){s.gear={...ME.gear,cls:s.gear.cls,mel:Math.max(s.gear.mel,ME.gear.mel)};store.set('save',s)}
}
function endReplay(){keepGear();saveHero();openCamp()}
function restartLevel(){
  if(ME&&G.start.hero){const wall=ME.wall,n=wall.length;ME=JSON.parse(G.start.hero);if(n>ME.wall.length){ME.wall=wall;ME.mate=null}}retry();
}
// Which levels can be played again: everything the hero has reached. When a new level is added between old ones, it opens by itself
function levelList(){
  const r=[];for(const c of['main','prince','black','rebel','last','names','graves'])CAMPS[c].forEach((s,i)=>{
    if(!s.as&&(ME.fin[c]||(s.town?ME.been:ME.cleared)[s.id]||CAMPS[c].some((q,k)=>k>i&&ME.cleared[q.id])))r.push({camp:c,i,s,fresh:!s.town&&!ME.cleared[s.id]})});return r;
}
// ── New blades and new rare gear
function checkBlades(){
  if(!ME)return;for(const id in BLADES)if(!ME.blades.includes(id)&&BLADES[id].ok()){
    const b=BLADES[id];ME.blades.push(id);news.push((b.leg?'Legendary blade: ':'Rare blade: ')+b.n);const p=G.ps[0];
    if(p&&state==='play'){text(p.x,p.y-78,(b.leg?'LEGENDARY BLADE: ':'RARE BLADE: ')+b.n,b.c);burst(p.x,p.y-24,40,[b.c,'#fff',b.c2],5);sfx.bell()}
    if(!ME.blade){ME.blade=id;if(p&&inPower()&&!L.town)setBlade(p,id)}}
  for(const id in RARES)if(!ME.rares.includes(id)&&RARES[id].ok()){
    const b=RARES[id],p=G.ps[0];ME.rares.push(id);news.push('Rare gear: '+b.n);
    if(p&&state==='play'){text(p.x,p.y-94,'RARE GEAR: '+b.n,b.c2);burst(p.x,p.y-24,40,[b.c,'#fff',b.c2],5);sfx.bell()}
    if(!b.keep&&ME.wear.length<MAX_WEAR&&!ME.wear.some(k=>RARES[k].slot===b.slot)){ME.wear.push(id);if(p&&inPower())p.wear=ME.wear.slice()}}
}
readHero();
