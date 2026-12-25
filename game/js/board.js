'use strict';
// ───────── Choices during the story, the notice board with its missions, the last feast ─────────
// c: {flag, title, a:[label, hint, value, dialogue, effect(hero)], b:[...]}. The answer is kept in G.flags
function decide(c,done){ui.decide={c,done,i:0};setState('decide')}
SCREENS.decide={
  step(){tick++;const u=ui.decide;if(LEFT()||RIGHT()){u.i^=1;sfx.menu()}
    if(OK()&&stateT>25){const q=u.i?u.c.b:u.c.a;G.flags[u.c.flag]=q[2];sfx.bell();if(q[4])q[4](G.ps[0]);startTalk(TALK[q[3]],u.done)}},
  draw(){drawPlay(true);overlay(.66);const u=ui.decide;txt(u.c.title,W/2,112,25,'#f0d48a');rect(W/2-90,126,180,1,'#8a7440');
    [u.c.a,u.c.b].forEach((q,i)=>{const on=u.i===i,x=W/2+(i?142:-142);panel(x-132,156,264,74,on?'#ffd96b':'#4a4452');txt(q[0],x,189,18,on?'#ffd96b':'#bdb6a8');txt(q[1],x,212,11.5,on?'#f3eee2':'#7d7886','center',false)});
    txt('Left / Right: choose     Enter: decide',W/2,268,11,'#bdb6a8')}
};

// ── What is open after which ending
const ended=(...k)=>k.some(q=>meta.endings[q]);
const lastOpen=()=>ended('king','free')&&ended('mercy','eternal','door');
const BOARD_HOW={prince:'Finish the life of the Prince',black:'Finish the life of the Black King without the crown',rebel:'Finish the life of the Rebel and open the windows'};
const heroOpen=h=>h==='prince'?ended('king','free'):h==='black'?ended('mercy','door'):ended('open');
const boardOpen=()=>Object.keys(BOARD_HOW).some(heroOpen);
const missionDone=id=>!!(meta.missions||{})[id];

const BOARD_TABS=[['prince','The Prince'],['black','The Black King'],['rebel','The Rebel']];
function openBoard(){ui.board=ui.board||{h:Math.max(0,BOARD_TABS.findIndex(q=>heroOpen(q[0]))),i:0};setState('board')}
const missionsOf=h=>MISSIONS.filter(m=>m.hero===h);
function startMission(m){
  CAMPS.mission=[m.stage];const name=m.hero==='rebel'?'Robin':ME?ME.n:'Rowan';
  G=freshGame('mission',name);G.robin=m.hero==='rebel';Object.assign(G.ps[0],MISSION_GEAR[m.hero],{relics:[]});loadStage(0);
}
function finishMission(){
  const m=MISSIONS.find(q=>q.stage.id===L.id),end='end_'+m.hero,l=meta.missions=meta.missions||{};gainXp(l[L.id]?120:300);l[L.id]=1;
  if(!l[end]&&missionsOf(m.hero).every(q=>l[q.stage.id])){
    l[end]=1;meta.chron.push({n:heroName(),page:'answered every call on the notice board',t:missionsOf(m.hero).reduce((n,q)=>n+((career.levels[q.stage.id]||{}).best||0),0),k:G.kills,d:new Date().toISOString().slice(0,10)});
    checkBlades();saveStats();dressMock();startTalk(TALK[end+'_m'],openBoard,()=>scene('dawn'));return}
  saveStats();openBoard();
}
SCREENS.board={
  step(){
    tick++;const u=ui.board,h=BOARD_TABS[u.h][0],l=missionsOf(h);if(ESC()){sfx.menu();openCamp();return}
    if(LEFT()||RIGHT()){u.h=(u.h+(LEFT()?2:1))%3;u.i=0;sfx.menu()}
    if(UP()){u.i=(u.i+l.length-1)%l.length;sfx.menu()}if(DOWN()){u.i=(u.i+1)%l.length;sfx.menu()}
    if(OK()&&stateT>8){if(!heroOpen(h)){sfx.clang();return}sfx.pick();startMission(l[u.i])}
  },
  draw(){
    const u=ui.board,[h]=BOARD_TABS[u.h],l=missionsOf(h),open=heroOpen(h);menuBack(.62);
    rect(58,18,W-116,300,'#4a3020');rect(64,24,W-128,288,'#7a5836');for(let i=0;i<5;i++)rect(64,24+i*58,W-128,1.5,'rgba(0,0,0,.25)');
    txt('THE NOTICE BOARD',W/2,52,24,'#ffe9a8');
    BOARD_TABS.forEach(([k,n],i)=>{const x=W/2+(i-1)*160,on=u.h===i;txt(n+(missionsOf(k).every(m=>missionDone(m.stage.id))?' ✔':''),x,78,14,on?'#ffd96b':heroOpen(k)?'#d9cfae':'#8d7a60');if(on)rect(x-56,84,112,2,'#ffd96b')});
    l.forEach((m,i)=>{const on=u.i===i,y=96+i*33,t=(i%2?1:-1)*.006;g.save();g.translate(W/2,y+14);g.rotate(t);rect(-206,-13,412,28,'rgba(0,0,0,.3)');rect(-208,-15,412,28,open?(on?'#fff3cf':'#e6d8b2'):'#a8977a');circ(0,-12,2.6,'#b3202c');
      g.font='bold 14px Georgia,serif';g.textAlign='left';g.fillStyle=open?'#3a2c1c':'#6b5c46';g.fillText((on?'▸ ':'')+(open?m.stage.name:'?'),-194,5);if(missionDone(m.stage.id)){g.textAlign='right';g.fillStyle='#3f7a3a';g.fillText('✔ done',192,5)}g.restore()});
    const d=drawHero;g.save();g.translate(W-34,300);g.scale(-1.5,1.5);d(dressMock(h==='rebel'?{...mkPlayer(),...MISSION_GEAR[h]}:mine({...mkPlayer(),...MISSION_GEAR[h]})));g.restore();
    wrap(open?l[u.i].d:'Locked. '+BOARD_HOW[h]+'.',440,12.5).forEach((q,i)=>txt(q,W/2,280+i*16,12.5,open?'#fff':'#ffb0a0'));
    txt('Left / Right: hero     Up / Down: mission     Enter: go     Esc: back',W/2,342,11,'#ffd96b');
  }
};
// ── Things to find. Drawn around the middle
const THINGS={
  child(i){g.translate(0,13);g.scale(.8,.8);drawPerson({skin:'#f0c8a0',coat:['#5a7d3a','#b5562a','#4a6a8a','#8a3f5c','#c9a23a'][(i.x/97|0)%5],trim:'#efe6d2',hair:['#8a5a34','#3a241a','#d2a13a'][(i.x/61|0)%3],small:true},i.x)},
  feather(){g.rotate(.5);poly('#b8b4ac',0,-11,5,-4,3,8,0,12,-3,8,-5,-4);line('#7a766e',1.2,0,-9,0,13)},
  name(){rect(-10,-6,20,12,'#8a6a2a');rect(-9,-5,18,10,'#d8b45a');line('#5a4018',1,-6,-1.6,6,-1.6);line('#5a4018',1,-6,1.8,3,1.8)},
  poppy(){line('#4a7a3a',1.6,0,12,1,0);for(let k=0;k<4;k++){const a=k*TAU/4+.4;circ(Math.cos(a)*4+1,Math.sin(a)*4-3,4,'#d8303a')}circ(1,-3,2.2,'#1a1216')},
  candle(){rect(-3,-3,6,12,'#efe6d2');rect(-6,8,12,2.4,'#8a6a2a');poly('#ffb03a',-2.6,-4,0,-12-Math.sin(tick*.3)*1.5,2.6,-4);circ(0,-6,1.4,'#fff6d0')},
  seed(){poly('#9a6a35',-7,-4,7,-4,9,8,-9,8);poly('#7a5228',-7,-4,7,-4,4,-8,-4,-8);line('#4a7a3a',1.6,0,4,0,-1);poly('#6fae4a',0,-1,-4,-3,-1,1);poly('#6fae4a',0,0,4,-2,1,2)},
  bird(){const f=Math.sin(tick*.3)*2;circ(0,3,5,'#d8703a');circ(3.4,-1.4,3.2,'#4a6a9a');poly('#e6a83a',6,-2,9.4,-.8,6,.2);circ(4.4,-2,.7,'#111');poly('#4a6a9a',-2,2,-10,-1-f,-4,5);for(let k=-3;k<4;k++)line('#8a7a5a',.8,k*3.4,-11,k*3.4,10);line('#8a7a5a',1.4,-11,10,11,10);line('#8a7a5a',1.4,-11,-10,0,-14,11,-10)},
  colour(i){const c=['#d8303a','#f0c840','#3a7ad8','#5fae4a','#b06ad0'][(i.x/113|0)%5];circ(0,0,7,c);circ(-2,-2,2.4,'rgba(255,255,255,.7)');for(let k=0;k<3;k++)circ(Math.sin(tick*.05+k*2)*12,Math.cos(tick*.06+k*2)*10,1.5,c)}
};
// ── The hall of the feast. The windows open while the last words are said
function sceneFeast(){
  const o=state==='win'?1:ui.talk&&ui.talk.i>=ui.talk.lines.length-1?Math.min(1,ui.talk.c/ui.talk.lines[ui.talk.i][1].length):0;
  rect(0,0,W,H,'#2a1c24');for(let i=0;i<5;i++){const x=40+i*130,q=clamp(o*5-i,0,1);rect(x-4,84,68,132,'#4a3440');rect(x,88,60,124,'#0d1024');if(q>0){g.globalAlpha=q;rect(x,88,60,124,'#ffe3a8');poly('rgba(255,236,180,.22)',x,88,x+60,88,x+150,330,x+20,330);g.globalAlpha=1}rect(x+29,88,2.5,124,'#4a3440');rect(x,146,60,2.5,'#4a3440')}
  rect(0,300,W,60,'#3a2620');
  const l=[[70,{skin:'#d9a27a',coat:'#5e6d80',trim:'#3f7a5a',beard:'#6a4a2a',hair:'#6a4a2a'}],[130,{skin:'#eac3a0',coat:'#6b4a2e',trim:'#c9a86a',hair:'#d2a13a'}],[196,{skin:'#e2bd98',coat:'#4a3a5c',trim:'#e6c15a',hair:'#ddd',beard:'#eee'}],[262,null],[330,CEDRIC],[470,{skin:'#e6b48c',coat:'#7c1426',trim:'#e6c15a',hair:'#3a241a'}],[530,{skin:'#c98d62',coat:'#3f5a4a',trim:'#d9c48a',hair:'#222'}],[590,{skin:'#f0c8a0',coat:'#8a6a2a',trim:'#fff',hair:'#8a2f1c'}]];
  l.forEach(([x,k],i)=>{g.save();g.translate(x,292);g.scale(i>4?-1.7:1.7,1.7);k?drawPerson(k,x):drawElena();g.restore()});
  g.save();g.translate(400,292);g.scale(-1.7,1.7);drawHero({...mock,tool:'none'});g.restore();
  rect(20,262,W-40,9,'#8a5f38');rect(20,271,W-40,34,'#efe6d2');for(let i=0;i<20;i++)poly('#d8ccb0',20+i*30,305,35+i*30,298,50+i*30,305);
  for(let i=0;i<9;i++){const x=56+i*66;rect(x-1.6,246,3.4,16,'#f6f1e6');circ(x,243,2.6,'#ffb84d');circ(x,243,10,'rgba(255,190,90,.16)');circ(x+24,260,7,'#c9c2b0');circ(x+24,259,4,'#a8703a')}
}
