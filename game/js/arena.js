'use strict';
// ───────── The Arena: pick a fighter, pick the lives, fight until they run out ─────────
// Nothing here touches the saved story, the Trials or the statistics. Results are kept in blackoath_arena.
// gear: goes on the player (see mkPlayer). skin: own picture from SKINS. power: what Y does, from POWERS. arrow: frames until one more arrow
const FIGHTERS={
  boy:{n:'The Boy',d:'Fast, and jumps once more in the air.',y:'Two waves of fire',gear:{maxH:8,relics:['swift','feather']}},
  prince:{n:'The Prince',parry:1,d:'His falcon hunts beside him.',y:'A flock of falcons',power:'flock',gear:{cls:'prince',maxH:5,head:2,body:3,hands:2,feet:2}},
  black:{n:'The Black King',s:'Black King',d:'Every 12 fallen enemies give him a heart.',y:'The harvest. It can be paid with a heart',power:'harvest',gear:{cls:'black',maxH:4,head:2,body:3,hands:2,feet:2}},
  pip:{n:'Pip',d:'His arrows come back very quickly.',y:'It rains arrows',power:'rain',arrow:13,gear:{cls:'pip',maxH:6,body:2,hands:1,feet:2}},
  aurelia:{n:'Aurelia',d:'The best armour in the kingdom.',y:'Holy light, nothing can hurt her',power:'light',skin:'aurelia',gear:{maxH:5,body:3,hands:2,feet:1}},
  duke:{n:'Duke Varric',d:'His rage fills twice as fast.',y:'Spikes under every enemy',power:'spikes',skin:'duke',gear:{maxH:5,body:3,hands:2,feet:1,relics:['drum']}},
  dqkon:{n:'Blue Eyes White Dqkon',s:'Dqkon',d:'Fast, and hard to catch.',y:'Vanishes and strikes from behind',power:'leap',skin:'dqkon',gear:{maxH:6,body:1,hands:2,feet:3,relics:['swift']}},
  witch:{n:'The Bell Witch',s:'Bell Witch',d:'Fragile, but jumps twice more in the air.',y:'Bells fall on every head',power:'bells',skin:'witch',gear:{maxH:5,body:1,relics:['feather','feather','drum']}},
  marta:{n:'Marta the Merchant',s:'Marta',d:'Fights with a pan. Whoever hits her is sorry.',y:'Jars, jars, jars',power:'jars',skin:'marta',tool:'pan',gear:{maxH:8,relics:['thorn']}},
  hob:{n:'Hob the Smith',s:'Hob',d:'A long hammer with a long reach.',y:'The ground shakes, everyone is stunned',power:'quake',skin:'hob',tool:'hammer',gear:{maxH:7,body:2,hands:3,relics:['long']}},
  botev:{n:'Botev, the Poet Voivode',s:'Botev',d:'Proud and strong. Every strike fills him with fire.',y:'The Radetzky sails through the arena',power:'ship',skin:'botev',gear:{maxH:6,body:2,hands:3,feet:1,relics:['drum']}},
  kuker:{n:'The Kuker',s:'Kuker',d:'So big and loud that the first blows only shake his fur.',y:'The great dance. Everyone near the bells runs',power:'dance',skin:'kuker',gear:{maxH:6,body:3,hands:1,relics:['drum']}}
};
const LIVES_CHOICE=[1,3,5,10,Infinity];
const livesName=n=>n===Infinity?'∞':n+'';
// Damage of every weapon in the Arena: all of them are at their best
const ARENA_DMG=[3.6,3.7,3.9,4.7,4.2,4.1,4.3,4.6,4.8];
// Who comes, and from which second
const CROWD=[['rat',0],['thief',0],['skel',0],['wolf',12],['archer',25],['militia',40],['garg',50],['knight',70],['drowned',85],['rebel',100],['lancer',120],['wizard',140],['hunter',160],['ogre',185],['xbow',210],['sworn',235],['guard',260],['priest',285]];
const CROWD_MAX={archer:2,hunter:2,xbow:2,wizard:2,priest:2,ogre:2,garg:4,lancer:3};
const ARENA_BOSSES=['rook','troll','black','witch','harrow','vane','tomas_b','wyvern','aurelia','duke','dqkon','botev','kuker','joan','musashi','dracula','pip_b','dragon','mordren','shade'];
const BOSS_EVERY=7200;
let A=null; // the fight that is going on
const arenaStage=(place='old')=>({id:'arena',name:'The Arena',label:'',theme:'castle',arena:true,len:W,ground:[[-120,W+120]],plats:[[85,242,110],[265,188,110],[445,242,110]],pace:.8,bpace:.9,hpx:.8,bosses:[],...PLACES[place].stage}); // see places.js
CAMPS.arena=[arenaStage()];
// h: the last fighter by his number. nf: how many fighters there were then, because the own hero always comes after the last one
function arenaStore(){const s=Object.assign({h:0,l:2,p:0,top:{}},store.get('arena')),n=s.nf||15;if(n!==HERO_AT){if(s.h>=n)s.h=HERO_AT;s.nf=HERO_AT}return s}
function fighter(id){const F=FIGHTERS[id];return Object.assign(mkPlayer(),F.gear,{parry:F.parry||0,relics:(F.gear.relics||[]).slice(),perks:(F.gear.perks||[]).slice(),wear:(F.gear.wear||[]).slice(),skin:F.skin,tool:F.tool,power:F.power})}
// With the best weapon, except for the own hero, who brings what he has
function armed(id){const p=fighter(id);return p.own?p:Object.assign(p,{mel:id==='black'?8:7,sharp:4,potions:3})}
function startArena(id,lives,place){startFight([id],lives,'solo',place);A.sl=SAY[id].a}
// mode: 'solo', 'coop' (two against the monsters, shared points) or 'duel' (one against the other)
function startFight(ids,lives,mode,place='old'){
  const duel=mode==='duel';CAMPS.arena=[arenaStage(place)];
  G={camp:'arena',name:FIGHTERS[ids[0]].n,lv:0,score:0,kills:0,ps:ids.map(id=>Object.assign(armed(id),{id,lives},duel?{potions:1}:{})),letters:[],flags:{},seen:{}};
  A={id:ids[0],place,intro:0,n:0,mode,duel,lives,t:0,bosses:0,next:BOSS_EVERY,wait:50,heart:0,fx:[],last:''};
  loadStage(0);placePlats();
  G.ps.forEach((p,i)=>Object.assign(p,{x:ids.length>1?(i?W-150:150):W/2,y:GY,face:i?-1:1,inv:120,hearts:p.maxH,arm:p.body+(p.plate||0),...(p.own?{pick:p.bow0,bow:p.bow0,ar:p.bow0?12:0}:{pick:'tri',bow:'tri',ar:12}),chain:0,mult:1,topMult:1,bestChain:0,kills:0,landed:0,stun:0,taunt:0,tcd:0,tn:0}));
  if(duel)for(const p of G.ps)ens.push({pl:p,t:'pl',k:'pl',x:p.x,y:p.y,vx:0,vy:0,w:7,h:36,face:1,hp:1,max:1,fl:0,kb:0,stun:0,at:0,age:0,st:''});
  setState('play');text(W/2,120,'FIGHT!','#ffd96b');sfx.roar();
}
// ── One frame of the fight
function updArena(p){
  A.t++;const s=A.t/60,m=s/60;
  L.pace=Math.min(1.35,.8+m*.06);L.hpx=.8+m*.42;L.bpace=Math.min(1.3,.9+A.bosses*.05);
  for(const q of G.ps)if(!q.out)arenaKeys(q);
  placeStep();
  for(const f of A.fx)f.t--;A.fx=A.fx.filter(f=>f.t>0);
  if(A.duel){syncDuel();return}
  const two=G.ps.length>1;if(two){L.hpx*=1.3;p=pickOf(Math.random,alive().length?alive():G.ps)} // the next enemy comes for one of the two
  // bosses
  if(!boss&&--A.next<=0)arenaBossComes(p);
  if(bossIntro>0){bossIntro--;if(boss&&EN[boss.t].fly)boss.y+=((BOSS_Y[boss.t]||150)-boss.y)*.04}
  // everybody else
  const max=(boss?3:Math.min(13,4+s/22|0))+(two?2:0);
  if(--A.wait<=0){A.wait=Math.max(16,70-s/8)*rnd(.7,1.3)|0;if(ens.filter(e=>!e.boss&&!e.gone).length<max)arenaSpawn(p,s)}
  for(const e of ens)if(!e.boss){e.x=clamp(e.x,-40,W+40);if(e.y>H+40&&!L.planks)e.y=GY}
}
function arenaKeys(p){
  const {hit}=keysOf(p);
  const n=p.own?p.top+1:SW.length; // the own hero has only what he has found
  for(let i=0;i<n;i++)if(hit['Digit'+(i+1)]||hit['Numpad'+(i+1)])wield(p,i);
  if(hit.KeyX)wield(p,(p.mel+1)%n);
  if(p.blades&&p.blades.length&&(hit.Digit0||hit.Numpad0)){const l=['',...p.blades],b=l[(l.indexOf(p.blade)+1)%l.length];setBlade(p,b);sfx.sword();text(p.x,p.y-46,swOf(p).n,swOf(p).c)}
  if(hit.KeyC&&!p.own){const k=Object.keys(BOWS);p.pick=k[(k.indexOf(p.pick)+1)%k.length];p.bow=p.pick;sfx.pick();text(p.x,p.y-46,BOWS[p.pick].n,BOWS[p.pick].c)}
  if(!p.dead&&p.pick&&A.t%((FIGHTERS[p.id].arrow||38)*(A.duel?3:1))===0&&p.ar<12){p.bow=p.pick;p.ar++}
}
// ── A duel. Every hero has a target in ens, so all strikes, arrows and powers work on heroes too
function syncDuel(){
  for(const e of ens){const p=e.pl;
    if(e.kb){p.vx+=e.kb*1.5;e.kb=0}if(e.stun>60&&p.inv<=60)p.stun=Math.max(p.stun,45);e.stun=0;
    Object.assign(e,{x:p.x,y:p.y,vx:p.vx,face:p.face,h:p.crouch?18:36,hidden:!!(p.dead||p.out)})}
}
function duelHit(e,n,dx){
  const p=e.pl,by=actor;if(own(e)||p.dead||p.out||p.inv>0)return true;
  const h0=p.hearts,a0=p.arm;for(let i=(n>1)+(!!by&&(worn(by,'glass')||by.carved>0));i>0;i--){if(p.arm>0)p.arm--;else if(p.hearts>1)p.hearts--}
  if(by){by.landed++;if(by!==p)by.chain++;by.bestChain=Math.max(by.bestChain,by.chain)}
  if(hurtPlayer(p,false,by)){p.hearts=h0;p.arm=a0;return true}
  if(p.dead){if(by&&by!==p)by.kills++}else{p.inv=42;p.vx=(Math.sign(dx)||1)*(by&&by.shove?9:4.5);p.vy=-2.6;p.rage=Math.min(100,p.rage+6)}
  return false;
}
function wield(p,i){if(p.mel===i)return;p.mel=i;p.atk=null;sfx.sword();text(p.x,p.y-46,SW[i].n,SW[i].c)}
const puff=(x,y)=>burst(x,y-16,14,['#8d8790','#5d5962','#d8d2c4'],2.6);
function arenaSpawn(p,s){
  const l=CROWD.filter(([t,from])=>s>=from&&s<from+330&&ens.filter(e=>e.t===t&&!e.gone).length<(CROWD_MAX[t]||9));
  const t=pickOf(Math.random,l.length?l:[['guard']])[0],k=EN[t].like||t,side=Math.random()<.5?-1:1;let x=side<0?-26:W+26,y=GY;
  if(k==='garg')y=rnd(110,190);
  else if(k==='wizard'){x=clamp(p.x+(p.x>W/2?-1:1)*rnd(170,260),40,W-40);y=rnd(190,240);puff(x,y)}
  else if(k==='archer'){ // archers stand still, so they appear on a platform or at the wall, away from the hero
    const c=[[40,GY],[W-40,GY],...L.plats.map(q=>[q[0]+q[2]/2,q[1]])].filter(c=>Math.abs(c[0]-p.x)>120&&!ens.some(e=>Math.abs(e.x-c[0])<30&&Math.abs(e.y-c[1])<20));if(!c.length)return;[x,y]=pickOf(Math.random,c);puff(x,y)}
  const e=spawn(t,x,y);e.face=x<p.x?1:-1;if(k==='archer')e.cd=70;return e;
}
function arenaBossComes(p){
  const t=pickOf(Math.random,ARENA_BOSSES.filter(b=>b!==A.last&&!G.ps.some(q=>q.id===b.replace('_b',''))));A.last=t;A.next=BOSS_EVERY;A.bl=bossLine(t,p);
  const fly=EN[t].fly;boss=spawn(t,fly||p.x<W/2?W-80:80,fly?60:80);boss.boss=true;boss.face=boss.x<p.x?1:-1;boss.hp=boss.max=420*(1+.35*A.bosses)*(G.ps.length>1?1.6:1);boss.s=5000;boss.tm=60;bossIntro=110;sfx.roar();
}
// ── Points: every five enemies in a row without being hit raise the multiplier, up to ten
function arenaKill(e){
  const p=actor||G.ps[0];p.kills++;p.chain++;p.bestChain=Math.max(p.bestChain,p.chain);const m=Math.min(10,1+(p.chain/5|0));
  if(m>p.mult){p.mult=m;p.topMult=Math.max(p.topMult,m);text(p.x,p.y-58,'×'+m+(m===10?' THE CROWD ROARS!':''),'#ffd96b');tone(440+m*60,.12,'square',.08,660+m*60);if(m===10)sfx.roar()}
  if(!e.boss&&++A.heart>=30){A.heart=0;items.push({k:'heart',x:clamp(e.x,30,W-30),y:Math.min(e.y,GY)-20})}
  return e.s*p.mult;
}
function arenaHit(p){if(p.mult>1)text(p.x,p.y-60,'Streak lost: '+p.chain,'#ff8a8a');p.chain=0;p.mult=1}
function arenaBossDown(e){
  shake=26;sfx.boom();sfx.roar();boss=null;bossIntro=0;bad.length=0;A.bosses++;A.next=BOSS_EVERY;const x=clamp(e.x,70,W-70);
  text(W/2,130,EN[e.t].name+' FALLS!','#ffd96b');['heart','potion','heart'].forEach((k,i)=>items.push({k,x:x+(i-1)*34,y:GY-22}));
}
// ── What Y does
const foes=()=>ens.filter(e=>!e.gone&&!e.hidden&&!own(e)&&e.x>cam-10&&e.x<cam+W+10);
const smite=(p,e,k)=>e.pl?duelHit(e,k>=2?2:1,e.x-p.x):damage(e,bladeDmg(p)*k,'fire',Math.sign(e.x-p.x)||1,0);
function lob(p,o){shots.push(Object.assign({x:p.x,y:p.y-24,vx:0,vy:0,g:0,k:'power',d:0,t:240,hits:new Set()},o))}
// a jar or a bell that breaks on the ground or on an enemy and hurts everyone near it
function breaks(p,r,k,cols,snd){return s=>{
  if(s.y<GY-4&&!foes().some(e=>boxHit(e,s.x,s.y,7,7)))return true;
  s.dead=1;snd();burst(s.x,Math.min(s.y,GY),18,cols,4);for(const e of foes())if(Math.abs(e.x-s.x)<r+e.w&&Math.abs(e.y-e.h/2-s.y)<r+e.h/2)smite(p,e,k);return true}}
const POWERS={
  // every hop of the dance strikes and scares away whoever stands near
  dance(p){lob(p,{t:150,n:0,pic:'dance',upd:s=>{s.x=p.x;s.y=p.y;if(p.dead||p.out){s.dead=1;return}if(s.t%26!==0)return;shake=9;sfx.bell();burst(p.x,p.y,12,['#e6c15a','#c0302c','#fff'],4);
    for(const e of foes())if(Math.abs(e.x-p.x)<125&&Math.abs(e.y-p.y)<110){smite(p,e,1.6);if(!e.boss&&!e.pl){e.kb=(Math.sign(e.x-p.x)||1)*7;e.stun=40}}}})},
  // the whole village throws its torches
  rise(p){text(p.x,p.y-60,'THE VILLAGE RISES!','#ffb04a');for(let i=0;i<11;i++)lob(p,{x:cam+(i%2?W+10:-10),y:150+i*9,vx:(i%2?-1:1)*(1.6+i*.42),vy:-3.6-(i%3),g:.16,t:200,upd:breaks(p,40,2.6,['#ff9a3d','#ffd96b','#c33'],sfx.fire),pic:'torch'})},
  ship(p){const s=p.face;tone(196,.8,'sawtooth',.16);tone(147,.8,'sawtooth',.14);text(p.x,p.y-60,'FREEDOM OR DEATH!','#ffd96b');
    lob(p,{x:s>0?-50:W+50,y:GY,vx:s*5,t:230,pic:'ship',upd:q=>{shake=Math.max(shake,2);if(tick%5===0)parts.push({x:q.x-s*10,y:GY-52,vx:-s*.6,vy:-.8,g:-.01,t:40,m:40,r:4,c:'#6d6a72'});
      for(const e of foes())if(!q.hits.has(e)&&Math.abs(e.x-q.x)<44+e.w&&e.y>GY-72){q.hits.add(e);smite(p,e,4);if(!e.boss&&!e.pl){e.kb=s*6;e.stun=50}}if(q.x<-60||q.x>W+60)q.dead=1}})},
  flock(p){for(let i=0;i<6;i++)lob(p,{x:p.x-p.face*(20+i*14),y:40+i*16,vx:p.face*3,vy:1,t:260,n:3,cd:i*7,pic:'falcon',upd:s=>{
    if(s.cd>0)s.cd--;const e=foes().sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y))[0],tx=e?e.x:p.x,ty=e?e.y-e.h*.6:p.y-80,d=Math.hypot(tx-s.x,ty-s.y)||1;
    s.vx+=((tx-s.x)/d*6-s.vx)*.12;s.vy+=((ty-s.y)/d*6-s.vy)*.12;if(e&&s.cd<=0&&d<18+e.w*.5){smite(p,e,1.6);s.cd=16;s.vy=-4;if(--s.n<=0)s.dead=1}if(s.t<=0)s.dead=1;return true}})},
  harvest(p){for(const e of foes()){smite(p,e,2.6);A.fx.push({k:'soul',o:G.ps.indexOf(p),x:e.x,y:e.y-e.h/2,t:30,m:30})}},
  rain(p){for(let i=0;i<34;i++)shots.push({x:rnd(20,W-20),y:-rnd(0,28),vx:rnd(-.6,.6),vy:rnd(6,9),g:.05,k:'fire',d:bladeDmg(p)*1.1,t:120,hits:new Set()})},
  light(p){const t=A.duel?140:300;p.inv=Math.max(p.inv,t);A.fx.push({k:'halo',o:G.ps.indexOf(p),t,m:t});for(let i=0;i<14;i++){const a=i/14*TAU;shots.push({x:p.x,y:p.y-22,vx:Math.cos(a)*5,vy:Math.sin(a)*5,g:0,k:'power',d:bladeDmg(p)*1.6,t:80,hits:new Set(),pic:'light'})}},
  spikes(p){for(const e of foes()){A.fx.push({k:'spike',x:e.x,y:Math.min(GY,e.y),t:34,m:34});smite(p,e,3.2);if(!e.boss)e.stun=30}},
  leap(p){const l=foes().sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x)).slice(0,5);burst(p.x,p.y-20,20,['#fff','#c9d4e2'],4);text(p.x,p.y-60,'LION’S LEAP!','#ffd96b');p.inv=Math.max(p.inv,100);
    for(const e of l){A.fx.push({k:'cut',x:e.x,y:e.y-e.h/2,t:22,m:22});smite(p,e,4)}const e=l[l.length-1];if(e){const s=e.x>p.x?1:-1;p.x=clamp(e.x+s*30,14,W-14);p.y=Math.min(e.y,GY);p.vy=0;p.face=-s;burst(p.x,p.y-20,20,['#fff','#c9d4e2'],4)}},
  bells(p){const l=foes().slice(0,9).map(e=>e.x);while(l.length<5)l.push(rnd(60,W-60));l.forEach((x,i)=>lob(p,{x:clamp(x,20,W-20),y:-10-i*14,g:.32,t:300,upd:breaks(p,40,3,['#e6c15a','#8a6a2a','#fff'],sfx.bell),pic:'bell'}))},
  jars(p){for(let i=0;i<9;i++)lob(p,{vx:(i-4)*1.25,vy:-6.2-(i%3)*.7,g:.24,c:['#d6a03a','#b8434a','#6f9a4a'][i%3],upd:breaks(p,36,2.4,['#d6a03a','#b8434a','#fff'],sfx.clang),pic:'jar'})},
  quake(p){shake=22;for(const e of foes()){if(e.y>GY-30||e.boss)smite(p,e,2.2);if(!e.boss)e.stun=170}for(const s of[-1,1])for(let i=1;i<8;i++)burst(p.x+s*i*42,GY,7,['#a98','#dcb','#665'],3.5)}
};
const PICS={ // flying things, by name, so that they can also be sent to a friend
  dance(s){const q=s.t%26/26;g.globalAlpha=q*.6;g.strokeStyle='#ffd96b';g.lineWidth=3;g.beginPath();g.ellipse(0,-2,125*(1-q),14*(1-q)+2,0,0,TAU);g.stroke();g.globalAlpha=1;for(let i=0;i<6;i++){const a=tick*.09+i*TAU/6,x=Math.cos(a)*34,y=-24+Math.sin(a)*9-(1-q)*6;poly('#8a6420',x-5,y+5,x-3,y-5,x+3,y-5,x+5,y+5);poly('#e6c15a',x-5,y+5,x-3,y-5,x,y-5,x-1,y+5)}},
  torch(s){g.rotate(s.t*.25);rect(-2,-1.5,12,3,'#6b4526');circ(-3,0,6,'rgba(255,120,30,.45)');circ(-3,0,3.6,'#ffb04a');circ(-3,0,1.8,'#fff0a8')},
  ship(s){ // the steamship Radetzky, with its wheel on the side
    g.scale(s.vx<0?-1:1,1);poly('rgba(120,180,210,.5)',-60,0,-52,-7,50,-7,62,0);poly('#2a2430',-46,-20,54,-20,42,-2,-38,-2);rect(-46,-22,101,3,'#e6c15a');rect(-34,-36,56,14,'#efe6d2');for(let i=0;i<5;i++)rect(-30+i*10.5,-32,5.5,5.5,'#3a5a7a');rect(-36,-38,60,2.5,'#8a2a34');
    rect(-4,-60,9,23,'#23202a');rect(-4,-57,9,4,'#c33a3a');for(let i=0;i<3;i++)circ(-6-i*9,-66-i*5+Math.sin(tick*.1+i)*2,4+i*1.6,'rgba(190,186,196,.55)');line('#6b4526',1.6,36,-20,36,-58);poly('#ffffff',36,-58,20,-56,20,-52.6,36,-53.4);poly('#2f8a4a',36,-53.4,20,-52.6,20,-49.2,36,-49);poly('#c0303a',36,-49,20,-49.2,20,-45.6,36,-44.6);
    circ(-8,-10,12,'#8a5f38');circ(-8,-10,9,'#2a2430');for(let i=0;i<6;i++){const a=tick*.22+i*TAU/6;line('#c89a5c',2,-8,-10,-8+Math.cos(a)*11,-10+Math.sin(a)*11)}for(let i=0;i<4;i++)circ(44+i*5,-2-Math.abs(Math.sin(tick*.3+i))*5,2.4,'#dff2fa')},
  falcon(s){drawFalcon({x:0,y:0,vx:s.vx},s.vx<0?-1:1)},
  light(){circ(0,0,8,'rgba(255,230,140,.4)');circ(0,0,4,'#fff6d0')},
  bell(){poly('#6e5320',-14,10,-9,-6,-5,-13,5,-13,9,-6,14,10);poly('#c89a3c',-14,10,-9,-6,-5,-13,0,-13,-3,10);rect(-15,9,30,4,'#e6c15a')},
  jar(s){g.rotate(s.t*.2);rect(-5,-6,10,12,s.c);rect(-4,-9,8,3,'#efe6d2');rect(-3,-4,2,7,'rgba(255,255,255,.5)')}
};
// ── Pictures. A skin draws the body, the shared arm holds the weapon
const SKINS={
  aurelia:p=>{drawKnight({ph:p.ph,vx:p.vx,at:0,st:'idle',pal:EN.aurelia.pal,plume:EN.aurelia.plume,bare:true},true);return['#f3f6fa','#aebccb']},
  duke:p=>{drawKnight({ph:p.ph,vx:p.vx,at:0,st:'idle',pal:EN.duke.pal,crown:true,bare:true},true);return['#4a3a5c','#c89a3c']},
  dqkon:p=>{DRAW.dqkon({ph:p.ph,vx:p.vx,st:p.on?'idle':'air',bare:true});return['#2c4778','#f0c8a4']},
  kuker:p=>{g.save();g.scale(.74,.74);DRAW.kuker({ph:p.ph,vx:p.vx,st:p.on?'idle':'air',bare:true});g.restore();return['#8a7862','#b98a62']},
  botev:p=>{DRAW.botev({ph:p.ph,vx:p.vx,st:p.on?'idle':'air',bare:true});return['#2f5a41','#e8bd98']},
  witch:p=>{g.save();g.scale(.84,.84);DRAW.witch({st:'idle'});g.restore();return['#2f5048','#a9cbb8']},
  marta:p=>{g.save();if(p.on&&Math.abs(p.vx)>.4)g.rotate(Math.sin(p.ph)*.07);drawPerson(NPCS.marta.look);g.restore();return['#8a3f5c','#e8b98f']},
  hob:p=>{g.save();if(p.on&&Math.abs(p.vx)>.4)g.rotate(Math.sin(p.ph)*.07);drawPerson(NPCS.hob.look);g.restore();return['#5b4636','#c98d62']}
};
function drawSkin(p){
  g.save();g.translate(p.x,p.y);g.scale(p.face,1);
  if(p.flip>0){g.translate(0,-18);g.rotate((1-p.flip/22)*TAU);g.translate(0,18)}
  if(p.bats>0){drawBats(11,22);g.restore();return}
  if(p.crouch)g.scale(1.08,.62);
  const [sleeve,hand]=SKINS[p.skin](p);drawArm(p,sleeve,hand,null);g.restore();
}
const TOOLS={
  none(){}, // empty hands // instead of a sword. S: the chosen weapon, which gives the colour and the reach
  pan(S){const r=S.r+4;rect(-3,-1.3,r-10,2.6,'#3a2a20');circ(r-5,0,9.5,'#23242b');circ(r-5,0,7.2,S.c);circ(r-5,0,5.6,'#3a3c46')},
  hammer(S){const r=S.r+5;rect(-4,-1.5,r-4,3,'#6b4526');rect(r-10,-9,11,18,S.c);rect(r-10,-9,3.5,18,'rgba(0,0,0,.28)');rect(r-10,4,11,5,'rgba(0,0,0,.18)')}
};
function drawArenaFx(){
  for(const f of A.fx){const q=f.t/f.m,p=G.ps[f.o||0];g.save();
    if(f.k==='spike'){g.translate(f.x,f.y);const h=46*Math.min(1,(1-q)*6,q*3);for(const s of[-11,0,11]){poly('#4a3a5c',s-7,0,s,-h*(s?.72:1),s+7,0);poly('#c89a3c',s-2,0,s,-h*(s?.72:1),s+1.5,0)}}
    else if(f.k==='cut'){g.globalAlpha=q;g.translate(f.x,f.y);line('#fff',3,-30,18,30,-18);line('#a8d4ff',1.4,-34,14,34,-14)}
    else if(f.k==='soul'){g.globalAlpha=q;const x=f.x+(p.x-f.x)*(1-q),y=f.y+(p.y-22-f.y)*(1-q);circ(x,y,7,'rgba(255,60,90,.35)');circ(x,y,3.4,'#ff8a9a')}
    else if(f.k==='halo'&&!p.dead){g.globalAlpha=Math.min(1,f.t/40)*(.3+.1*Math.sin(tick*.2));circ(p.x,p.y-20,30,'#ffe9a0')}
    g.restore()}
}
// The audience: three rows of people who get louder with the multiplier
function drawStands(){
  const m=A?Math.max(...G.ps.map(p=>p.mult||1))+(A.duel?3:0):1;rect(0,196,W,110,'#241a2e');
  for(let r=0;r<3;r++){const y=212+r*21;rect(0,y+7,W,16,['#2d2138','#352842','#3d2f4c'][r]);
    for(let i=0;i<36;i++){const x=i*18.4+(r%2)*9,k=i+r*40,b=Math.max(0,Math.sin(tick*(.05+m*.012)+hash(k)*9))*(1+m*.75);circ(x,y-b,4,['#8a6a58','#a07c62','#6f5648'][k%3]);rect(x-5,y+4-b,10,8,['#5a3a4a','#3f4a62','#5a5038','#4a3a5c'][(k*7)%4]);if(m>4&&hash(k+9)>.6)line('#8a6a58',1.6,x+4,y+5-b,x+8,y-6-b)}}
  rect(0,274,W,30,'#4a4a57');rect(0,274,W,3,'#6a6b78');for(let i=0;i<13;i++)rect(i*52+8,281,1.5,20,'rgba(0,0,0,.35)');
  for(let i=0;i<4;i++){const x=70+i*165,f=Math.sin(tick*.05+i)*2;poly(i%2?'#7c1426':'#2f3f6a',x,274,x+26,274,x+26+f,298,x+13+f,291,x+f,298);circ(x+13+f*.5,283,3.4,'#e6c15a')}
}
function arenaHud(){
  const p=me(),m=p.mult,o=G.ps.length>1&&G.ps[1-G.ps.indexOf(p)];if(o)friendHud(o);txt(fmtTime(A.t),W/2,20,15,'#fff');
  if(!A.duel)txt(boss?'':'Next boss: '+fmtTime(A.next+59),W/2,34,9.5,'#bdb6a8','center',false);
  if(p.out)txt('You are out. Your friend fights on.',W/2,60,13,'#ff9a8a');
  if(p.chain>0&&!A.duel){txt('×'+m,W-12,56,m>4?24:18,m>=10?'#ff8a3a':'#ffd96b','right');txt('Streak: '+p.chain,W-12,70,9.5,'#f3eee2','right',false);if(m<10){rect(W-62,75,50,3,'rgba(0,0,0,.6)');rect(W-62,75,50*(p.chain%5)/5,3,'#ffd96b')}}
  if(A.t<900&&!A.intro)txt(A.t%600<300?(p.own?p.top?'X: weapon     ':'':'1-9 or X: weapon     ')+(p.blades&&p.blades.length?'0: your blades     ':'')+(p.own?'':'C: bow     ')+'Y: '+FIGHTERS[p.id].y:A.t%600<460?'Space: roll     In the air, Down + Q: dive with the sword':'H: mock the enemy. It fills your rage, if nobody hits you',402,H-7,10,'#ffe9a8');
}
// ── The end of a fight and the ten best
function arenaEnd(){
  if(NET.role){lanEnd();return}
  const p=G.ps[0];
  const r={s:G.score,t:A.t,k:G.kills,c:p.bestChain,b:A.bosses,l:A.lives===Infinity?0:A.lives,d:new Date().toISOString().slice(0,10)},s=arenaStore(),id=recordId(A.id);let place=-1;
  const old=s.top[id]||[],record=A.lives!==Infinity&&r.s>0&&(!old.length||r.s>old[0].s);
  if(A.lives!==Infinity&&r.s>0){const l=[...old,r].sort((a,b)=>b.s-a.s).slice(0,10);place=l.indexOf(r);s.top[id]=l;store.set('arena',s)}
  ui.arenaEnd={r,id:A.id,lives:A.lives,place,record,top:s.top[id]||[]};ui.aend={};bossIntro=0;boss=null;setState('arenaend');
}
function openArena(){enlistMe();const s=arenaStore();ui.arena={i:clamp(s.h,0,HERO_AT-(ME?0:1)),l:clamp(s.l,0,LIVES_CHOICE.length-1),p:clamp(s.p,0,SURPRISE),step:0,s};setState('arena')}
function topTable(l,x,y,gap,mark){
  ['Score','Time','Kills','Streak','Lives'].forEach((q,i)=>txt(q,x+[92,140,186,238,282][i],y,9.5,'#8d8790','right'));
  for(let i=0;i<10;i++){const r=l[i],yy=y+15+i*gap,c=i===mark?'#9dff8a':r?'#f3eee2':'#5d5962';txt(i+1+'.',x+20,yy,11,c,'right');
    if(r)[r.s,fmtTime(r.t),r.k,r.c,r.l].forEach((v,k)=>txt(v+'',x+[92,140,186,238,282][k],yy,11,c,'right',k===0));else txt('-',x+92,yy,11,c,'right')}
}
function drawFighter(id,x,y,s){g.save();g.translate(x,y);g.scale(s,s);drawHero(Object.assign(armed(id),{x:0,y:0,on:true,inv:0}));g.restore()}
// colour(i): colour of the frame around a fighter, or nothing
const COLS=12,cell=i=>{const n=N_FIGHTERS,r=i/COLS|0,k=Math.min(COLS,n-r*COLS);return[W/2+(i%COLS-(k-1)/2)*52.6,68+r*104]};
const rowMove=(i,n)=>i<COLS?Math.min(i+COLS,n-1):i-COLS;
function fighterGrid(colour){[...Object.keys(FIGHTERS),'h0'].forEach((k,i)=>{const [x,y]=cell(i),c=colour(i);panel(x-25,y,50,98,c||(k==='h0'?allStars()?GOLD_STAR:'#3f7a4a':'#4a4452'));if(!canPick(i)){txt('?',x,y+58,40,'#5d5962');txt(k==='h0'?'Your hero':'Locked',x,y+90,10,'#6d6872');return}g.save();g.beginPath();g.rect(x-23,y+4,46,74);g.clip();drawFighter(k,x-6,y+76,1.35);g.restore();txt(FIGHTERS[k].s||FIGHTERS[k].n,x,y+90,(FIGHTERS[k].s||FIGHTERS[k].n).length>10?6.9:(FIGHTERS[k].s||FIGHTERS[k].n).length>9?7.4:(FIGHTERS[k].s||FIGHTERS[k].n).length>7?8.1:10,c||'#bdb6a8')})}
SCREENS.arena={
  step(){
    tick++;const u=ui.arena,n=N_FIGHTERS;
    if(u.step===0){
      if(ESC()){sfx.menu();openArenaMode();return}const o=u.i;
      if(LEFT())u.i=(u.i+n-1)%n;if(RIGHT())u.i=(u.i+1)%n;if(UP()||DOWN())u.i=rowMove(u.i,n);if(u.i!==o)sfx.menu();
      if(OK()&&stateT>5){if(!canPick(u.i)){sfx.clang();return}sfx.pick();u.step=1}
    }else if(u.step===2){
      if(ESC()){sfx.menu();u.step=1;return}u.p=placeKeys(u.p);
      if(OK()){const s=arenaStore();s.h=u.i;s.l=u.l;s.p=u.p;store.set('arena',s);startArena(fighterId(u.i),LIVES_CHOICE[u.l],placeOf(u.p))}
    }else{
      if(ESC()){sfx.menu();u.step=0;return}
      if(LEFT()){u.l=Math.max(0,u.l-1);sfx.menu()}if(RIGHT()){u.l=Math.min(LIVES_CHOICE.length-1,u.l+1);sfx.menu()}
      if(OK()){sfx.pick();u.step=2}
    }
  },
  draw(){
    const u=ui.arena,id=fighterId(u.i),F=FIGHTERS[id];menuBack(.66);
    if(u.step===0){
      txt('THE ARENA',W/2,40,28,'#f0d48a');txt('Choose your fighter',W/2,58,11.5,'#d8d2c4','center',false);
      fighterGrid(i=>i===u.i?'#ffd96b':'');
      const b=(u.s.top[recordId(id)]||[])[0];if(!canPick(u.i))txt(whyNot(u.i),W/2,304,12.5,'#9dff8a');else txt(F.n+'. '+F.d,W/2,296,12,'#f3eee2');if(canPick(u.i))txt('Y: '+F.y+'.'+(b?'     Best score: '+b.s:''),W/2,314,11.5,'#ffb04a','center',false);txt('Arrows: choose     Enter: next     Esc: back',W/2,340,11,'#bdb6a8');
    }else if(u.step===2){txt('WHERE?',W/2,40,26,'#f0d48a');placeGrid(u.p);txt('Arrows: choose     Enter: fight     Esc: back',W/2,345,11,'#bdb6a8');
    }else{
      txt('HOW MANY LIVES?',W/2,46,26,'#f0d48a');
      LIVES_CHOICE.forEach((l,i)=>{const x=W/2+(i-2)*84,on=u.l===i;panel(x-34,60,68,48,on?'#ffd96b':'#4a4452');txt(livesName(l),x,93,l===Infinity?28:22,on?'#ffd96b':'#bdb6a8')});
      txt(LIVES_CHOICE[u.l]===Infinity?'Fight as long as you like. The score is not kept.':'When the last one is gone, the fight is over.',W/2,126,11.5,'#d9cfae','center',false);
      drawFighter(id,134,290,2.6);txt(F.n,140,308,13,'#ffd96b');panel(258,136,340,182,'#4a4452');txt('The ten best',428,153,12,'#f0d48a');topTable(u.s.top[recordId(id)]||[],278,166,14.2,-1);
      txt('Left / Right: choose     Enter: next     Esc: back',W/2,342,11,'#bdb6a8');
    }
  }
};
const arenaEndMenu=()=>[['Fight again',()=>startArena(ui.arenaEnd.id,ui.arenaEnd.lives,placeOf(arenaStore().p))],['Another fighter',openArena],['Main menu',toMenu]];
SCREENS.arenaend={
  step(){tick++;if(stateT>35){if(ESC())toMenu();else menuStep(ui.aend,arenaEndMenu())}},
  draw(){
    const u=ui.arenaEnd,r=u.r;drawPlay(true);overlay(.78);txt(u.record?'A NEW RECORD!':'THE FIGHT IS OVER',W/2,48,30,u.record?'#9dff8a':'#e2485a');
    txt(r.s+'',158,96,30,'#ffd96b');txt('points',158,111,10.5,'#d8d2c4','center',false);
    [['Fighter',FIGHTERS[u.id].s||FIGHTERS[u.id].n],['Lives',livesName(u.lives)],['Time',fmtTime(r.t)],['Enemies defeated',r.k],['Bosses defeated',r.b],['Longest streak',r.c]].forEach((q,i)=>{txt(q[0],58,136+i*17,11.5,'#d9cfae','left',false);txt(q[1]+'',258,136+i*17,12,'#fff','right')});
    panel(286,70,320,180,'#4a4452');txt('The ten best: '+(FIGHTERS[u.id].s||FIGHTERS[u.id].n),446,87,12,'#f0d48a');topTable(u.top,300,100,14.2,u.place);
    if(u.lives===Infinity)txt('With endless lives the score is not kept.',158,246,9.5,'#bdb6a8','center',false);
    menuDraw(ui.aend||{},arenaEndMenu(),284,23,15);
  }
};
