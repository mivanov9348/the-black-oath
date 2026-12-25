'use strict';
// ───────── Trials of the Oath: a different kingdom every time ─────────
// Relics change the hero until the end of the run. lock: must be unlocked first (js/meta.js), many: can be found more than once
// Most effects are asked for with rel(p,'id') in js/player.js, js/enemies.js and js/update.js. take(p): happens once.
const RELICS={
  wolf:{n:'Wolf Heart',d:'One more heart, and all hearts are filled.',c:'#e8374a',many:true,take(p){p.maxH=Math.min(MAX_HEARTS+(p.vit||0),p.maxH+1);p.hearts=p.maxH}},
  whet:{n:'Whetstone',d:'Your strikes deal 20% more damage.',c:'#c3ccd6',many:true},
  swift:{n:'Hare’s Foot',d:'You run faster.',c:'#d9c48a'},
  long:{n:'Long Grip',d:'Every strike reaches further.',c:'#a8792c'},
  quiver:{n:'Endless Quiver',d:'Arrows grow back over time.',c:'#7fd069'},
  drum:{n:'War Drum',d:'Rage fills twice as fast.',c:'#ff8a3a'},
  shell:{n:'Turtle Shell',d:'Armour one level better.',c:'#5fa3c8',take(p){p.body=Math.min(3,p.body+1);p.arm=p.body}},
  falcon:{n:'Falcon Whistle',d:'A falcon hunts beside you.',c:'#c9b48a',lock:true},
  leech:{n:'Vampire Tooth',d:'Every 12 fallen enemies give back a heart.',c:'#7a1a2c',lock:true},
  phoenix:{n:'Phoenix Feather',d:'Saves you from one death.',c:'#ff8a2a',lock:true},
  ember:{n:'Ember Stone',d:'Every fourth hit throws a wave of fire.',c:'#ff6a1f',lock:true},
  glass:{n:'Glass Crown',d:'60% more damage, but two hearts fewer.',c:'#bfe6ff',lock:true,take(p){p.maxH=Math.max(1,p.maxH-2);p.hearts=Math.min(p.hearts,p.maxH)}},
  storm:{n:'Storm Bell',d:'The whirlwind (R) is ready twice as soon.',c:'#e6c15a',lock:true},
  coin:{n:'Golden Tooth',d:'Coins are worth half as much again.',c:'#ffd24a',lock:true},
  thorn:{n:'Coat of Thorns',d:'Whoever hits you gets hurt as well.',c:'#4f7a37',lock:true},
  feather:{n:'Griffin Feather',d:'One more jump in the air.',c:'#fff',lock:true}
};
function relicChoices(n){
  const p=G.ps[0],l=Object.keys(RELICS).filter(k=>(!RELICS[k].lock||meta.un[k])&&(RELICS[k].many||!rel(p,k))&&!(k==='glass'&&p.maxH<4)&&!(k==='shell'&&p.body>2));
  return shuffled(Math.random,l).slice(0,n);
}
// Six floors. boss: one of [id, health] is chosen
const FLOORS=[
  {name:['The Restless Woods','The Forgotten Road'],roster:{g:['rat','thief','skel'],a:['archer'],f:['garg'],h:['thief'],m:['archer']},boss:[['rook',22],['troll',30]],n:4,pace:.5,bpace:.68,hpx:.9},
  {name:['The Drowning Lanes','The Howling Path'],roster:{g:['skel','wolf','thief','drowned'],a:['archer'],f:['garg'],h:['knight'],m:['wizard']},boss:[['troll',46],['witch',46],['harrow',42]],n:4,pace:.56,bpace:.72,hpx:.85},
  {name:['The Hall of Echoes','The Broken Gate'],roster:{g:['skel','drowned','knight'],a:['archer'],f:['garg'],h:['ogre'],m:['wizard']},boss:[['black',95],['witch',95],['vane',90]],n:5,pace:.72,bpace:.86,hpx:1.1},
  {name:['The Silent Heights','The Crooked Keep'],roster:{g:['wolf','lancer','knight','rebel'],a:['archer','xbow'],f:['garg'],h:['ogre'],m:['wizard']},boss:[['wyvern',165],['tomas_b',165],['harrow',165]],n:6,pace:.86,bpace:.96,hpx:1.35},
  {name:['The Burning Deep','The White Dream'],roster:{g:['lancer','knight','sworn','guard'],a:['archer','hunter'],f:['garg'],h:['ogre'],m:['wizard','priest']},boss:[['dragon',260],['aurelia',260],['duke',260]],n:6,pace:.98,bpace:1.06,hpx:1.6},
  {name:['The Oath Remembers'],roster:{g:['drowned','knight','lancer'],a:['archer'],f:['garg'],h:['ogre'],m:['wizard']},boss:[['shade',400],['mordren',360]],n:7,pace:1.05,bpace:1.12,hpx:1.8}
];
const TRIAL_HEROES={
  boy:{n:'The Boy',d:'A shirt, a dagger and a lot of courage.',gear:{maxH:5,lives:1}},
  prince:{n:'The Prince',d:'A falcon and leather armour, but fewer hearts.',gear:{cls:'prince',maxH:4,lives:1,mel:1,body:1,head:1}},
  black:{n:'The Black Knight',d:'Strong and cursed: Y can be paid with a heart.',gear:{cls:'black',maxH:3,lives:1,mel:2,body:1,hands:1}}
};
function buildRun(){
  const R=Math.random,themes=[...shuffled(R,['forest','village','castle','ice','cave','dawn']).slice(0,5),'throne'],stages=[];
  FLOORS.forEach((F,f)=>{
    const b=pickOf(R,F.boss),q=1+(f>>1),arm=()=>pickOf(R,SLOTS)+Math.min(3,q),sw='m'+Math.min(6,1+f+(R()<.4?1:0)),theme=themes[f];
    stages.push(makeStage({seed:R()*1e9|0,n:F.n,den:.85,roster:F.roster,best:[sw,arm()],loot:['heart','heart',pickOf(R,['potion','purse','heart']),pickOf(R,['bow','tri',arm()])],
      door:f===5?null:[pickOf(R,['treasure','treasure','curse','dice'])],
      base:{id:'floor'+(f+1),floor:f+1,label:'TRIALS OF THE OATH, FLOOR '+(f+1)+' OF '+FLOORS.length,name:pickOf(R,F.name),theme,ice:theme==='ice',pace:F.pace,bpace:F.bpace,hpx:F.hpx,bow:['bow','tri','fbow'][f>>1],roam:F.roster.g.slice(0,2),bosses:[{t:b[0],hp:b[1]}]}}));
    if(f===1||f===3)stages.push({id:'camp'+f,floor:f+1,label:'A QUIET DREAM',name:'The Market Between',theme:'town',town:true,len:1500,ground:[[0,1700]],plats:[],npcs:[['marta_t',240],['brenna_t',470],['wren_t',700],[pickOf(R,['finn_t','silvia_t']),940]]});
  });
  return stages;
}
function newTrial(cls){
  G=freshGame('run',TRIAL_HEROES[cls].n);G.run={cls,stages:buildRun()};Object.assign(G.ps[0],TRIAL_HEROES[cls].gear);
  career.trials++;loadStage(0);
}
function endTrial(won){
  if(won)career.trialWins++;const p=G.ps[0];
  meta.chron.push({n:G.name,page:won?'walked through the Trials and woke up':'fell on floor '+L.floor+' of the Trials',t:G.stats.total.t,k:G.kills,d:new Date().toISOString().slice(0,10),trial:1});
  if(meta.chron.length>60)meta.chron.shift();
  checkUnlocks();checkBlades();store.del('run');saveStats();
  ui.trial={won,floor:L.floor,relics:p.relics.slice(),t:G.stats.total.t,news:news.splice(0)};setState('trialend');
}
const winRun=()=>endTrial(true),loseRun=()=>endTrial(false);
