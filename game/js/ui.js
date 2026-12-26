'use strict';
// ───────────────────────── Screens ─────────────────────────
// Every screen is SCREENS.name = {step(ok), draw()}; setState('name') switches to it.
const SCREENS={},ui={};
const OK=()=>hit.Enter||hit.NumpadEnter||hit.Space,ESC=()=>hit.Escape;
const UP=()=>hit.ArrowUp,DOWN=()=>hit.ArrowDown,LEFT=()=>hit.ArrowLeft,RIGHT=()=>hit.ArrowRight;
function overlay(a){g.fillStyle=`rgba(5,3,8,${a})`;g.fillRect(0,0,W,H)}
function panel(x,y,w,h,c='#e6c15a'){rect(x,y,w,h,'rgba(14,10,18,.94)');g.strokeStyle=c;g.lineWidth=1.5;g.strokeRect(x+3,y+3,w-6,h-6)}
function wrap(s,w,sz,b=false){
  g.font=(b?'bold ':'')+sz+'px Georgia,"Times New Roman",serif';const out=[];let l='';
  for(const q of s.split(' ')){const t=l?l+' '+q:q;if(g.measureText(t).width>w&&l){out.push(l);l=q}else l=t}
  out.push(l);return out;
}
// Vertical menus: list of [label, action, disabled?]
function menuStep(m,list){
  const n=list.length;m.i=Math.min(m.i||0,n-1);
  if(UP()){m.i=(m.i+n-1)%n;sfx.menu()}if(DOWN()){m.i=(m.i+1)%n;sfx.menu()}
  if(OK()&&!list[m.i][2]){sfx.menu();list[m.i][1]();return true}
}
function menuDraw(m,list,y,gap=24,sz=17){list.forEach((q,i)=>{const on=(m.i||0)===i;txt(on?'⚔ '+q[0]+' ⚔':q[0],W/2,y+i*gap,sz,q[2]?'#5d5962':on?'#ffd96b':'#bdb6a8')})}
function toggleSound(){muted=!muted;store.set('muted',muted);if(master)master.gain.value=muted?0:.35}
const soundLabel=()=>'Sound: '+(muted?'off':'on');

// ── Main menu
const mainMenu=()=>{
  const l=[];
  if(ME&&store.get('save'))l.push(['Continue: '+ME.n+', level '+ME.lv,()=>continueGame()]);
  l.push(['Play',openHeroes],['The Arena',openArenaMode],['Statistics',()=>openStats('menu')],['Chronicle',()=>{ui.chron={p:0,top:0};setState('chronicle')}],
    ['Controls',()=>openControls('menu')],['Options',()=>{ui.opt={};ui.back='menu';setState('options')}],['Quit',()=>window.close()]);
  return l;
};
function menuBack(shade=.25){
  drawBG('forest',tick*.4);overlay(shade);rect(0,300,W,60,'#10161a');
}
// The glowing words of data/quotes.js: chosen once per start, never the same twice in a row
function pickQuote(){
  const last=store.get('quote'),all=QUOTES.map(q=>typeof q==='string'?[q]:q).filter(q=>q[0]!==last&&(!q[1]||q[1]())),own=all.filter(q=>q[1]);
  const s=pickOf(Math.random,own.length&&Math.random()<.3?own:all)[0];store.set('quote',s);return s;
}
function drawQuote(s,x,y){
  const l=wrap(s,176,13.5,true),k=1+Math.sin(tick*.07)*.035;
  g.save();g.translate(x,y);g.rotate(-.13);g.scale(k,k);g.textAlign='center';g.font='bold 13.5px Georgia,"Times New Roman",serif';
  for(let i=0;i<7;i++){const t=(tick*.012+i*.37)%1;g.globalAlpha=(1-t)*.8;circ(-80+i*27+Math.sin(tick*.04+i)*4,10-t*34,1.1,i%2?'#ffb04a':'#ff6a2a')}g.globalAlpha=1;
  l.forEach((q,i)=>{const v=(i-(l.length-1)/2)*16;g.shadowColor='#ff5a1a';g.shadowBlur=14+Math.sin(tick*.07)*5;g.fillStyle='#ffb45a';g.fillText(q,0,v);g.shadowBlur=0;g.fillStyle='#ffe2a6';g.fillText(q,0,v)});
  g.restore();
}
SCREENS.menu={
  step(){tick++;if(newsLeft.n){openNews();return}if(UPD.v&&!UPD.asked){askUpdate();return}ui.main=ui.main||{};menuStep(ui.main,mainMenu())},
  draw(){
    menuBack();
    g.save();g.translate(110,300);g.scale(2.6,2.6);drawHero(dressMock(ui.menuHero||(ui.menuHero=mine(heroGear(who)))));g.restore();
    g.save();g.translate(530,300);g.scale(-2.17,2.17);drawKnight({ph:0,vx:0,st:'idle',at:0},true);g.restore();
    txt('THE BLACK OATH',W/2,84,46,'#f0d48a');txt('One knight against a cursed kingdom',W/2,107,13,'#d8d2c4','center',false);
    const l=mainMenu();menuDraw(ui.main||{},l,144-(l.length>8?6:0),l.length>7?19.5:22.5,l.length>7?15:16);
    drawQuote(ui.quote||(ui.quote=pickQuote()),528,130);
    if(window.gameVersion)txt('Version '+window.gameVersion,12,344,10.5,'#a8a294','left',false);
    if(best)txt('Best score: '+best,W/2,344,11,'#ffe9a8');
  }
};
function toMenu(){lanStop();if(G.stats)saveStats();ui.main={};ui.menuHero=null;setState('menu')}
// ── Which life to live
const LIVES=()=>[
  ['The Black Oath',()=>startStory('main'),ME.gear?'The story from the beginning, with everything your hero has.':'The story from the beginning. A boy, a dagger and a stolen sword.',!!store.get('save')],
  ['Life of the Prince',()=>startStory('prince'),meta.endings.break?'The crown is broken. Now the living want the throne.':'Locked. Break the Black Oath at the end of the story.',!!store.get('save'),!meta.endings.break],
  ['Life of the Black King',()=>startStory('black'),meta.endings.crown?'You kept the crown. Not everybody kneels.':'Locked. Take the crown at the end of the story.',!!store.get('save'),!meta.endings.crown],
  ['Life of the Rebel',()=>startStory('rebel'),meta.endings.eternal?'The Black King never left his throne. A child, Robin, takes a sword from the wall.':'Locked. Keep the crown at the end of the Black King’s life.',!!store.get('save'),!meta.endings.eternal],
  ['The Thousand and First',()=>startStory('last'),lastOpen()?'Every life ends at the same table. One chair is still empty.':'Locked. Finish the life of the Prince and the life of the Black King.',!!store.get('save'),!lastOpen()],
  ['The Names on the Wall',()=>startStory('names'),namesOpen()?'Somebody is knocking on the wall with the names. From the inside.':'Locked. Finish any story first.',!!store.get('save'),!namesOpen()],
  ['The Gravedigger',()=>startStory('graves'),namesOpen()?'Ten thousand people died in one night. Somebody is still digging.':'Locked. Finish any story first.',!!store.get('save'),!namesOpen()],
  ['Back',openCamp,'']];
SCREENS.newgame={
  step(){tick++;const l=LIVES(),i=ui.pick.i;if(ESC()){openCamp();return}
    if(OK()&&l[i||0][3]&&!l[i||0][4]&&!ui.pick.sure){ui.pick.sure=true;sfx.menu();return}
    menuStep(ui.pick,l.map(q=>[q[0],q[1],q[4]]));if(ui.pick.i!==i)ui.pick.sure=false},
  draw(){menuBack(.6);txt('STORIES',W/2,80,30,'#f0d48a');const l=LIVES(),q=l[ui.pick.i||0];menuDraw(ui.pick,l.map(q=>[q[0],0,q[4]]),116,24,17);
    txt(ui.pick.sure?'This replaces the story you are in. Your hero stays. Press Enter again to start.':q[2],W/2,316,12.5,ui.pick.sure?'#ff9a8a':'#d9cfae','center',false)}
};
// ── Options
const optMenu=()=>[[soundLabel(),toggleSound],['Blood: '+(opts.blood?'on':'off'),toggleBlood],...(ui.back==='menu'&&copies().length?[['Bring back the old saves',()=>{ui.sure=0;setState('oldsaves')}]]:[]),['Back',()=>setState(ui.back)]];
function toggleBlood(){opts.blood=!opts.blood;store.set('blood',opts.blood);if(!opts.blood)stains=[]}
SCREENS.options={
  step(){tick++;if(ESC()){sfx.menu();setState(ui.back);return}menuStep(ui.opt,optMenu())},
  draw(){menuBack(.6);txt('OPTIONS',W/2,100,30,'#f0d48a');menuDraw(ui.opt,optMenu(),168,32,18);txt('F11: full screen on or off',W/2,306,11.5,'#bdb6a8','center',false)}
};
// The copy that every new version makes of the saves
SCREENS.oldsaves={
  step(){tick++;if(ESC()){sfx.menu();setState('options');return}
    if(OK()&&stateT>20){if(!ui.sure){ui.sure=1;stateT=0;sfx.clang();return}ME=null;G={lv:0,ps:[],letters:[],flags:{},seen:{}};if(bringBack())location.reload()}},
  draw(){menuBack(.6);const c=copies()[0];if(!c)return;panel(90,96,W-180,150,'#e2485a');txt(ui.sure?'Are you quite sure?':'Bring back the old saves?',W/2,132,22,'#ffd96b');
    txt('Before version '+c.v+' was started for the first time, the game made a copy.',W/2,162,12.5,'#f3eee2','center',false);txt('It is from '+new Date(c.at).toISOString().slice(0,10)+'. Everything you have done since then would be lost.',W/2,180,12.5,'#ffb0a0','center',false);
    txt('Enter: '+(ui.sure?'yes, bring them back':'bring them back')+'     Esc: no',W/2,222,13,'#ffd96b')}
};
// ── Statistics: this game or all time, three pages
const STAT_PAGES=['Overview','Levels','Enemies'];
function openStats(back){ui.stats={back,p:0,top:0,all:back==='menu'};setState('stats')}
const statScope=()=>ui.stats.all?career:(ui.stats.back==='menu'?(store.get('save')||{}).stats:G.stats)||newStats();
SCREENS.stats={
  step(){
    tick++;const u=ui.stats;if(ESC()){sfx.menu();setState(u.back);return}
    if(LEFT()||RIGHT()){u.p=(u.p+(LEFT()?2:1))%3;u.top=0;sfx.menu()}
    if(OK()&&stateT>5){u.all=!u.all;u.top=0;u.c=null;sfx.menu()}
    const n=u.p===1?Object.keys(statScope().levels).length:0;if(UP())u.top=Math.max(0,u.top-1);if(DOWN())u.top=Math.max(0,Math.min(n-9,u.top+1));
  },
  draw(){
    const u=ui.stats,s=statScope(),T=s.total;menuBack(.66);panel(24,18,W-48,324);
    txt('STATISTICS',46,48,20,'#f0d48a','left');txt(u.all?'All time':'This story',W-46,48,14,'#9dff8a','right');
    STAT_PAGES.forEach((q,i)=>{txt(q,W/2+(i-1)*110,74,13,u.p===i?'#ffd96b':'#8d8790');if(u.p===i)rect(W/2+(i-1)*110-34,79,68,1.5,'#ffd96b')});
    if(u.p===0){
      const P=v=>Math.round(v)+'',l=[['Time played',fmtTime(T.t)],['Enemies defeated',P(T.kills)],['Bosses defeated',P(T.bosses)],['Times fallen',P(T.deaths)],['Hits taken',P(T.taken)],['Damage dealt',P(T.dealt)],['Accuracy',accuracy(T)],['Strikes made',P(T.swings)],['Arrows shot',P(T.arrows)]],
        r=[['Jumps',P(T.jumps)],['Potions drunk',P(T.potions)],['Gold earned',P(T.gold)],['Gold spent',P(T.spent)],['Won at dice and cups',P(T.won)],['Lost at dice and cups',P(T.lost)],['Hidden rooms found',P(T.doors)],...(u.all?[['Stories begun',P(career.games)],['Trials won',career.trialWins+' of '+career.trials]]:[['Relics',P(T.relics)]])];
      [l,r].forEach((c,k)=>c.forEach((q,i)=>{const x=k?338:50,y=108+i*22.5;txt(q[0],x,y,12.5,'#d9cfae','left',false);txt(q[1],x+250,y,13,'#fff','right')}));
    }else if(u.p===1){
      const l=Object.values(s.levels).sort((a,b)=>a.o-b.o),X=[258,318,368,416,462,518,590];
      txt('Level',46,102,10.5,'#8d8790','left');['Time','Best','Kills','Fallen','Accuracy','Gold'].forEach((q,i)=>txt(q,X[i+1],102,10.5,'#8d8790','right'));
      l.slice(u.top,u.top+9).forEach((q,i)=>{const y=124+i*21;txt(q.n.length>30?q.n.slice(0,29)+'…':q.n,46,y,12,'#f3eee2','left');[fmtTime(q.t),q.best?fmtTime(q.best):'-',q.kills,q.deaths,accuracy(q),Math.round(q.gold)].forEach((v,k)=>txt(v+'',X[k+1],y,12,k===1?'#9dff8a':'#fff','right',false))});
      if(!l.length)txt('Nothing here yet.',W/2,190,14,'#bdb6a8');if(l.length>9)txt('Up / Down: more levels ('+(u.top+1)+'-'+Math.min(l.length,u.top+9)+' of '+l.length+')',W/2,316,10,'#bdb6a8','center',false);
    }else{
      const l=Object.entries(s.foes).sort((a,b)=>b[1]-a[1]),nm=t=>ENEMY_NAMES[t]||(EN[t]&&EN[t].name?EN[t].name.toLowerCase().replace(/(^|[ -])[a-z]/g,c=>c.toUpperCase()):t);
      l.slice(0,33).forEach((q,i)=>{const x=46+(i/11|0)*186,y=106+(i%11)*18.5;txt(nm(q[0]).slice(0,24),x,y,11,'#d9cfae','left',false);txt(q[1]+'',x+172,y,11.5,'#fff','right')});
      if(!l.length)txt('Nobody has fallen yet.',W/2,190,14,'#bdb6a8');
    }
    txt('Left / Right: page     Enter: '+(u.all?'this story':'all time')+'     Esc: back',W/2,334,10.5,'#ffd96b');
  }
};
// ── Chronicle: finished lives and what can be unlocked
SCREENS.chronicle={
  step(){tick++;const u=ui.chron;if(ESC()){toMenu();return}if(LEFT()||RIGHT()){u.p^=1;u.top=0;sfx.menu()}
    if(UP())u.top=Math.max(0,u.top-1);if(DOWN())u.top=Math.max(0,Math.min((u.p?0:meta.chron.length)-6,u.top+1))},
  draw(){const u=ui.chron;menuBack(.66);panel(24,18,W-48,324);txt('CHRONICLE',46,48,20,'#f0d48a','left');
    ['Lives lived','Unlocked'].forEach((q,i)=>{txt(q,W-200+i*110,48,13,u.p===i?'#ffd96b':'#8d8790')});
    if(!u.p){const l=meta.chron.slice().reverse();if(!l.length)txt('The pages are still empty. Finish a story to write the first one.',W/2,180,13,'#bdb6a8','center',false);
      l.slice(u.top,u.top+6).forEach((q,i)=>{const y=88+i*38;txt((l.length-u.top-i)+'.',62,y,14,'#c9a86a','right');txt(q.n+' '+q.page+'.',74,y,13.5,'#f3eee2','left');txt(fmtTime(q.t)+' played, '+q.k+' enemies, '+q.d,74,y+15,10.5,'#a8a294','left',false)})}
    else Object.entries(UNLOCKS).forEach(([k,q],i)=>{const y=80+i*21.5,on=meta.un[k];txt(on?'✔':'·',58,y,13,'#9dff8a');txt(q.n,74,y,12.5,on?'#f3eee2':'#8d8790','left');txt(on?'unlocked':q.how,W-46,y,11.5,on?'#9dff8a':'#d9cfae','right',false)});
    txt('Left / Right: page     Esc: back',W/2,334,10.5,'#ffd96b')}
};
// ── After a level
function openClear(done){ui.clear={done,n:L.name,xp:G.xp||0,news:news.splice(0),rec:G.record,t:G.lt,st:G.won,at:G.at,c:{...levelStat(G.stats)},b:career.levels[L.id].best};setState('clear')}
SCREENS.clear={
  step(){tick++;starSound();if(stateT>20&&OK())ui.clear.done()},
  draw(){const c=ui.clear,d=k=>c.c[k]-(c.at[k]||0),x={swings:d('swings'),arrows:d('arrows'),landed:d('landed'),ahits:d('ahits')};drawPlay(true);overlay(.72);if(c.st){panel(40,40,W-80,280);rect(320,112,1,170,'#5a4a30');drawClearStars(c.st,456)}else panel(150,40,W-300,280);const X=c.st?62:186,R=c.st?300:454;
    txt(c.n,W/2,76,c.n.length>25?16.5:19,'#f0d48a');txt('Completed',W/2,95,11.5,'#d8d2c4','center',false);
    [['Time',fmtTime(c.t)],['Best time',fmtTime(c.b)+(c.rec?'  NEW!':'')],['Enemies defeated',d('kills')],['Hits taken',d('taken')],['Times fallen',d('deaths')],['Accuracy',accuracy(x)],['Gold earned',Math.round(d('gold'))]].forEach((q,i)=>{const y=122+i*20;txt(q[0],X,y,12.5,'#d9cfae','left',false);txt(q[1]+'',R,y,13,q[0]==='Best time'&&c.rec?'#9dff8a':'#fff','right')});
    if(ME){txt('Level '+ME.lv,X,262,12.5,'#9dff8a','left');xpBar(X+61,254,c.st?60:76,5);txt('+'+c.xp+(c.st?' exp.':' experience'),R,262,12,'#9dff8a','right')}
    c.news.slice(0,2).forEach((q,i)=>txt('Unlocked! '+q,W/2,(c.st?287:279)+i*(c.st?12:14),c.st?10.5:11.5,'#9dff8a'));
    if((stateT>>5)%2)txt('Press Enter',W/2,c.st?313:308,12,'#ffd96b')}
};
// ── Trials: hero, reward after every boss, the end
SCREENS.trialhero={
  step(){tick++;const k=Object.keys(TRIAL_HEROES),u=ui.cls;if(ESC()){openCamp();return}
    if(LEFT()){u.i=(u.i+2)%3;sfx.menu()}if(RIGHT()){u.i=(u.i+1)%3;sfx.menu()}
    if(OK()&&stateT>5){const c=k[u.i];if(c!=='boy'&&!meta.un[c]){sfx.clang();return}if(store.get('run')&&!ui.trialSure){ui.trialSure=1;sfx.menu();return}sfx.pick();newTrial(c)}},
  draw(){menuBack(.62);txt('WHO WALKS INTO THE DREAM?',W/2,70,24,'#f0d48a');
    Object.entries(TRIAL_HEROES).forEach(([k,h],i)=>{const x=W/2+(i-1)*180,on=ui.cls.i===i,un=k==='boy'||meta.un[k];panel(x-82,96,164,170,on?'#ffd96b':'#4a4452');
      g.save();g.globalAlpha=un?1:.25;g.translate(x,200);g.scale(2,2);drawHero(dressMock({...mine({...mkPlayer(),...h.gear}),blade:''}));g.restore();
      txt(un?h.n:'Locked',x,222,14,on?'#ffd96b':'#bdb6a8');wrap(un?h.d:UNLOCKS[k].how+' to unlock.',146,10.5).forEach((q,j)=>txt(q,x,239+j*12,10.5,'#d9cfae','center',false))});
    txt('Left / Right: choose     Enter: begin     Esc: back',W/2,300,11,'#bdb6a8');txt(ui.trialSure?'This replaces the saved run. Press Enter again to start.':'You have one life. The game is saved at the start of every floor.',W/2,322,10.5,ui.trialSure?'#ff9a8a':'#d9cfae','center',false)}
};
function openBoon(done){ui.boon={done,l:relicChoices(3),i:1};setState('boon')}
SCREENS.boon={
  step(){tick++;const u=ui.boon,n=u.l.length;if(!n){u.done();return}u.i=Math.min(u.i,n-1);
    if(LEFT()){u.i=(u.i+n-1)%n;sfx.menu()}if(RIGHT()){u.i=(u.i+1)%n;sfx.menu()}if(OK()&&stateT>15){addRelic(G.ps[0],u.l[u.i]);u.done()}},
  draw(){drawPlay(true);overlay(.74);txt('CHOOSE A RELIC',W/2,82,28,'#f0d48a');const u=ui.boon;
    u.l.forEach((id,i)=>{const r=RELICS[id],x=W/2+(i-(u.l.length-1)/2)*186,on=u.i===i;panel(x-86,108,172,152,on?'#ffd96b':'#4a4452');drawRelicAt(x,146,id,1.25);txt(r.n,x,214,14,on?'#ffd96b':'#f3eee2');wrap(r.d,150,11).forEach((q,j)=>txt(q,x,231+j*13,11,'#d9cfae','center',false))});
    txt('Left / Right: choose     Enter: take it',W/2,292,11,'#bdb6a8')}
};
SCREENS.trialend={
  step(){tick++;if(stateT>40){if(OK()){ui.cls={i:Object.keys(TRIAL_HEROES).indexOf(G.run.cls)};ui.trialSure=0;setState('trialhero')}else if(ESC())openCamp()}},
  draw(){const u=ui.trial;drawBG(u.won?'dawn':'throne',tick*.2);overlay(.6);txt(u.won?'YOU WOKE UP':'THE DREAM CLOSES',W/2,92,34,u.won?'#ffd96b':'#e2485a');
    txt(u.won?'All six floors are behind you.':'You reached floor '+u.floor+' of '+FLOORS.length+'.',W/2,122,14,'#f3eee2');txt('Time: '+fmtTime(u.t)+'     Enemies: '+G.stats.total.kills+'     Best floor: '+meta.floor,W/2,150,12.5,'#d8d2c4');
    u.relics.slice(0,12).forEach((id,i,a)=>{g.save();g.beginPath();drawRelicAt(W/2+(i-(a.length-1)/2)*36,196,id,.8);g.restore()});
    u.news.slice(0,3).forEach((q,i)=>txt('Unlocked! '+q,W/2,246+i*17,13,'#9dff8a'));txt('Enter: try again     Esc: back to the camp',W/2,316,12.5,'#ffd96b')}
};
// ── Controls
const CONTROLS=[
  ['Left / Right','move'],['Up','jump, press twice to jump higher'],['Ctrl','crouch, with Up: drop down'],['Space','roll. Nothing can hit you while you roll'],['In the air: Down + Q','dive with the point of the sword down, bounce off an enemy'],
  ['Q','quick strike'],['W','heavy strike, breaks shields'],['E','thrust forward'],['R','whirlwind, hits both sides'],['T','shoot the bow'],['Y','your oath, when the bar of rage is full. Change it in the camp'],['U','drink a healing potion'],
  ['Enter','talk, choose, continue, set a captive free'],['1-9, X, C','in the Arena: change the weapon, the bow. 0: the blades of your hero'],['H','in the Arena: mock the enemy. It fills your rage, if nobody hits you'],['Q in time','parry: stand calm, strike just as the blow lands'],['P or Esc','pause'],['Back + strike','turn around and hit at once'],['F11','full screen on or off']];
function openControls(back){ui.back=back;setState('controls')}
SCREENS.controls={
  step(){tick++;if(OK()||ESC()){sfx.menu();setState(ui.back)}},
  draw(){drawBG('forest',tick*.4);overlay(.62);txt('CONTROLS',W/2,46,26,'#f0d48a');
    CONTROLS.forEach((c,i)=>{txt(c[0],W/2-62,64+i*13.6,11.5,'#ffd96b','right');txt(c[1],W/2-44,64+i*13.6,11.5,'#f3eee2','left',false)});
    txt('Strikes and arrows go upward by themselves when the enemy is above you.',W/2,322,10.5,'#bdb6a8','center',false);txt('Enter: back',W/2,344,11,'#ffd96b')}
};
// ── Pause
const pauseMenu=()=>NET.role==='guest'?[['Resume',resumeGame],['Leave the game',lanLeave]]:L.arena?[['Resume',resumeGame],['Controls',()=>openControls('pause')],['Options',()=>{ui.opt={};ui.back='pause';setState('options')}],['End the fight',arenaEnd],[NET.role?'Leave the game':'Leave without a result',NET.role?lanLeave:toMenu]]:[['Resume',()=>setState('play')],['Controls',()=>openControls('pause')],['Letters ('+G.letters.length+' of '+Object.keys(LETTERS).length+')',()=>{ui.lett={};setState('letters')}],['Statistics',()=>openStats('pause')],['Options',()=>{ui.opt={};ui.back='pause';setState('options')}],...(inPower()?[['Hero'+(ME.pts||perksOwed()?'  (something to choose)':''),()=>openGrow('pause')],['Blades and rare gear',()=>openBlades('pause')]]:[]),...(G.camp!=='run'&&!stash?[['Start this level again',()=>setState('restart')]]:[]),[G.camp==='mission'?'Leave the mission':G.replay?'Back to the camp':'Save and go to the main menu',G.camp==='mission'?()=>openBoard():G.replay?openCamp:toMenu]].filter(q=>!(G.replay||['run','mission'].includes(G.camp))||!q[0].startsWith('Letters'));
SCREENS.pause={
  step(){ui.pause=stateT===1?{}:ui.pause||{};if(stateT>1&&(ESC()||hit.KeyP)){resumeGame();return}menuStep(ui.pause,pauseMenu())},
  draw(){drawPlay();overlay(.68);txt('PAUSED',W/2,82,32,'#ffd96b');relicRow(W/2,326);menuDraw(ui.pause||{},pauseMenu(),116,21,16);txt(L.arena?'1-9 or X: weapon     C: bow     H: mock the enemy':G.replay||G.camp==='mission'?'The level starts from the beginning when you leave it.':'The game is saved at the start of every stage.',W/2,306,10.5,'#bdb6a8','center',false)}
};
// ── Letters
SCREENS.letters={
  step(){const ids=Object.keys(LETTERS);if(ESC()){setState('pause');return}menuStep(ui.lett,ids.map(id=>['',()=>openLetter(id,()=>setState('letters')),!G.letters.includes(id)]))},
  draw(){drawPlay();overlay(.75);txt('LETTERS',W/2,70,28,'#f0d48a');menuDraw(ui.lett||{},Object.keys(LETTERS).map((id,i)=>[G.letters.includes(id)?LETTERS[id].t:'Chapter '+(i+1)+': not found yet',0,!G.letters.includes(id)]),118,27,15);txt('Enter: read     Esc: back',W/2,310,11,'#bdb6a8')}
};
function openLetter(id,done){ui.letter={id,done};setState('letter')}
SCREENS.letter={
  step(){if(stateT>15&&(OK()||ESC()))ui.letter.done()},
  draw(){drawPlay();overlay(.6);const l=LETTERS[ui.letter.id];
    g.save();g.translate(W/2,176);g.rotate(-.012);rect(-190,-112,380,224,'#d8c79a');rect(-186,-108,372,216,'#f1e6c8');g.textAlign='center';
    g.fillStyle='#6b2430';g.font='bold 17px Georgia,serif';g.fillText(l.t,0,-78);g.fillStyle='#3a2c1c';
    const t=wrap(named(l.x),320,14.5);t.forEach((s,i)=>{g.font='italic 14.5px Georgia,serif';g.fillText(s,0,-42+i*21)});
    circ(0,88,9,'#b3202c');circ(0,88,5.5,'#8a1420');g.restore();
    txt('Letter '+G.letters.length+' of '+Object.keys(LETTERS).length+'     Enter: put it away',W/2,318,11,'#ffd96b')}
};
// ── Chapter card
SCREENS.card={
  step(){tick++;if(stateT>15&&OK())storyStart()},
  draw(){drawBG(L.theme,300+stateT*.4);overlay(.6);txt(L.label,W/2,138,14,'#d8d2c4');txt(L.name,W/2,176,34,'#f0d48a');rect(W/2-90,192,180,1,'#8a7440');if((stateT>>5)%2)txt('Press Enter',W/2,250,13,'#ffd96b')}
};
// A new story remembers how the last one ended
function storyStart(){
  const go=()=>say(L.start,()=>setState('play')),c=meta.chron.filter(q=>!q.trial).pop();
  if(L.id==='home'&&c&&c.n!==heroName()&&!G.seen.next_life){G.seen.next_life=1;startTalk(TALK.next_life.map(q=>[q[0],q[1].replace('a hero who {page}',c.n+', who '+c.page)]),go)}else go();
}
function relicRow(x,y){const r=me().relics;r.slice(0,14).forEach((id,i,a)=>{g.save();drawRelicAt(x+(i-(a.length-1)/2)*30,y,id,.62);g.restore()})}
// ── Dialogue. backdrop: optional function that replaces the world behind the text
function startTalk(src,done,backdrop){const lines=src.map(q=>[q[0],named(q[1])]);ui.talk={src,lines,i:0,c:0,done,backdrop};setState('talk')}
SCREENS.talk={
  step(){
    const t=ui.talk,s=t.lines[t.i][1];tick++;
    if(t.c<s.length){t.c+=1.1;if((t.c|0)%4===0)sfx.blip()}
    if(ESC()&&stateT>10){t.done&&t.done();return}
    if(OK()&&stateT>5){if(t.c<s.length)t.c=s.length;else if(++t.i>=t.lines.length){t.i--;t.done&&t.done()}else t.c=0}
  },
  draw(){
    const t=ui.talk,[who,s]=t.lines[t.i],npc=NPCS[who],c=npc?{n:npc.name,c:'#ffd96b',s:npc.look.small?2.6:2.3,x:1,y:npc.look.small?-25:-32,pic(){drawPerson(npc.look)}}:CAST[who];
    // in the world the box sits at the top, so it never covers the hero
    if(t.backdrop){rect(0,0,W,H,'#07060a');g.save();g.translate(0,-62);t.backdrop();g.restore()}else drawPlay(true);
    const y=t.backdrop?250:12,x=c?104:36;panel(14,y,W-28,98);
    if(c){
      g.save();g.beginPath();g.rect(24,y+11,68,76);g.clip();rect(24,y+11,68,76,'#2a2436');g.translate(58,y+49);g.scale(c.s,c.s);g.translate(-c.x,-c.y);c.pic();g.restore();
      g.strokeStyle='#6b5a30';g.lineWidth=1.5;g.strokeRect(24,y+11,68,76);txt(c.n,x,y+25,13,c.c,'left');
    }
    const ls=wrap(s,W-28-x+2,14);let n=t.c|0;
    ls.forEach((l,i)=>{const q=l.slice(0,Math.max(0,n));n-=l.length+1;txt(q,x,y+(c?45:32)+i*18,14,c?'#f3eee2':'#d9cfae','left',false)});
    if(t.c>=s.length&&(tick>>4)%2)txt('▼',W-32,y+86,11,'#ffd96b');
    txt('Esc: skip',W-28,t.backdrop?y-5:y+109,8.5,'#bdb6a8','right',false);
  }
};
// ── People
function talkTo(n){
  const d=n.d,p=G.ps[0],k='met:'+n.id,v=G.talked[n.id]||0,first=!G.flags['gift:'+n.id]&&d.gift;
  G.talked[n.id]=v+1;const line=d.talk[Math.min((G.flags[k]||0),d.talk.length-1)];G.flags[k]=(G.flags[k]||0)+1;
  const lines=[[n.id,line]];
  if(first){
    G.flags['gift:'+n.id]=1;const got=[];
    for(const q in d.gift){q==='gold'?gain(p,d.gift[q]):p[q]+=d.gift[q];got.push(q==='gold'?d.gift[q]+' gold':q==='potions'?(d.gift[q]>1?d.gift[q]+' healing potions':'a healing potion'):q==='lives'?'an extra life':q)}
    lines.push(['narrator','You received '+got.join(' and ')+'.']);sfx.pick();
  }
  const open=SERVICES[d.service];
  startTalk(lines,()=>open?open(n):setState('play'));
}
// What an NPC offers after talking. Add a function here and use its name as 'service' in data/npcs.js
const SERVICES={
  shop(n){ui.shop={n,i:0,msg:''};setState('shop')},
  dice(n){ui.dice={n,bet:1,phase:'bet',msg:'How much do you dare to bet?',me:[1,2,3],foe:[4,5,6],held:[0,0,0]};setState('dice')},
  cups(n){ui.cups={n,bet:1,phase:'bet',msg:'Place your bet, then follow the pea.',streak:0,pos:[0,1,2],pea:1,sel:1};setState('cups')},
  letters(n){
    const fresh=G.letters.filter(id=>!G.flags['sold:'+id]),all=Object.keys(LETTERS).length;
    if(!fresh.length){startTalk([[n.id,G.letters.length<all?'You have shown me '+G.letters.length+' of '+all+' letters. There are more out there.':'All of them. The whole story, in their own hand. Thank you, knight.']],()=>setState('play'));return}
    for(const id of fresh)G.flags['sold:'+id]=1;const pay=fresh.length*35;gain(G.ps[0],pay);sfx.coin();
    startTalk([[n.id,fresh.length>1?'Letters! '+fresh.length+' of them! Let me copy them down.':'A letter! Let me copy it down. You can keep the original.'],['narrator','You received '+pay+' gold.']],()=>setState('play'));
  }
};
const goldLine=()=>{const p=G.ps[0];txt('Your gold: '+p.gold,W-52,68,13,'#ffd24a','right')};
SCREENS.shop={
  step(){
    const s=ui.shop,p=G.ps[0],w=s.n.d.wares;tick++;if(ESC()){sfx.menu();setState('play');return}
    if(UP()){s.i=(s.i+w.length)%(w.length+1);s.msg='';sfx.menu()}if(DOWN()){s.i=(s.i+1)%(w.length+1);s.msg='';sfx.menu()}
    if(OK()&&stateT>5){
      if(s.i===w.length){setState('play');return}
      const q=WARES[w[s.i]],c=priceOf(q,p),no=q.no(p);
      if(no){s.msg=no+'.';sfx.clang()}else if(p.gold<c){s.msg='You need '+(c-p.gold)+' more gold.';sfx.clang()}
      else{p.gold-=c;addStat('spent',c);q.buy(p);s.msg='Sold! '+q.n+'.';sfx.coin();sfx.pick()}
    }
  },
  draw(){
    const s=ui.shop,p=G.ps[0],w=s.n.d.wares;drawPlay(true);overlay(.5);panel(36,34,W-72,292);txt(s.n.d.name,54,68,18,'#f0d48a','left');goldLine();
    w.forEach((id,i)=>{const q=WARES[id],c=priceOf(q,p),on=s.i===i,no=q.no(p),y=100+i*27;if(on)rect(48,y-17,W-96,24,'rgba(230,193,90,.16)');
      txt(q.n,60,y,14,no?'#6d6872':on?'#ffd96b':'#f3eee2','left');txt(no?'—':c+' gold',W-60,y,13,no?'#6d6872':p.gold>=c?'#ffd24a':'#c46a5a','right')});
    const y=100+w.length*27,on=s.i===w.length;if(on)rect(48,y-17,W-96,24,'rgba(230,193,90,.16)');txt('Leave',60,y,14,on?'#ffd96b':'#bdb6a8','left');
    txt(s.msg||(on?'':WARES[w[s.i]].desc),W/2,290,12.5,s.msg?'#9dff8a':'#d9cfae','center',false);txt('Up / Down: choose     Enter: buy     Esc: leave',W/2,314,10,'#bdb6a8')
  }
};
// Friends of the Prince sell cheaper, fear of the Black King has its price
const priceOf=(q,p)=>{const c=typeof q.price==='function'?q.price(p):q.price,k=G.camp;return Math.round(c*(k==='prince'?.75:k==='black'?1.25:1)*(perk(p,'gold')?.8:1))};
// ── Dice: three dice, one re-roll. Three of a kind beats a pair, a pair beats the sum.
const BETS=[5,10,25,50,100];
function betStep(s,start){
  const p=G.ps[0];
  if(ESC()){sfx.menu();setState('play');return}
  if(LEFT()){s.bet=Math.max(0,s.bet-1);sfx.menu()}if(RIGHT()){s.bet=Math.min(BETS.length-1,s.bet+1);sfx.menu()}
  if(OK()&&stateT>5){const b=BETS[s.bet];if(p.gold<b){s.msg='You do not have '+b+' gold.';sfx.clang()}else{p.gold-=b;start()}}
}
function betDraw(s,y){BETS.forEach((b,i)=>{const x=W/2+(i-2)*62,on=i===s.bet;rect(x-26,y-16,52,24,on?'#8a6a2a':'rgba(255,255,255,.07)');txt(b+'',x,y+1,14,on?'#fff':'#bdb6a8')})}
const d6=()=>1+(Math.random()*6|0);
function handOf(a){const s=a.slice().sort((x,y)=>x-y);
  if(s[0]===s[2])return{v:200+s[0],n:'three of a kind'};
  if(s[0]===s[1]||s[1]===s[2])return{v:100+s[1]*10+(s[0]===s[1]?s[2]:s[0]),n:'a pair of '+s[1]+'s'};
  return{v:s[0]+s[1]+s[2],n:'a total of '+(s[0]+s[1]+s[2])}}
// The house re-rolls everything that is not part of a pair, just like a careful player
function foeRolls(){let a=[d6(),d6(),d6()];const first=a.slice();const s=a.slice().sort((x,y)=>x-y);if(s[0]!==s[2]){const pr=s[0]===s[1]||s[1]===s[2]?s[1]:0;a=a.map(v=>pr?(v===pr?v:d6()):v===s[2]?v:d6())}return[first,a]}
SCREENS.dice={
  step(){
    const s=ui.dice,p=G.ps[0];tick++;if(s.spin>0){s.spin--;if(s.spin%4===0)sfx.dice();return}
    if(s.phase==='bet')betStep(s,()=>{s.me=[d6(),d6(),d6()];s.held=handOf(s.me).v>=100?s.me.map(v=>s.me.filter(q=>q===v).length>1?1:0):[0,0,0];s.phase='hold';s.spin=34;s.spinning=[1,1,1];s.foe=null;s.msg='Keep dice with Q, W, E. Enter rolls the others once more.'});
    else if(s.phase==='hold'){
      ['KeyQ','KeyW','KeyE'].forEach((k,i)=>{if(hit[k]){s.held[i]^=1;sfx.menu()}});
      if(OK()){s.spinning=s.held.map(h=>!h);s.me=s.me.map((v,i)=>s.held[i]?v:d6());s.phase='foe';s.spin=s.held.every(h=>h)?1:34;s.msg=''}
    }else if(s.phase==='foe'){s.foe=foeRolls()[1];s.spinning=[0,0,0];s.foeSpin=1;s.phase='result';s.spin=40}
    else if(s.phase==='result'){
      s.foeSpin=0;const a=handOf(s.me),b=handOf(s.foe),bet=BETS[s.bet];
      if(a.v>b.v){p.gold+=bet*2;addStat('won',bet);checkUnlocks();s.msg='You win '+bet+' gold with '+a.n+'!';sfx.pick();sfx.coin()}else if(a.v<b.v){addStat('lost',bet);s.msg='You lose. '+s.n.d.name.split(' ')[0]+' has '+b.n+'.';sfx.hurt()}else{p.gold+=bet;s.msg='A draw. You get your bet back.'}
      s.phase='bet';
    }
  },
  draw(){
    const s=ui.dice;drawPlay(true);overlay(.5);panel(36,34,W-72,292);txt('Bones with '+s.n.d.name,54,68,18,'#f0d48a','left');goldLine();
    txt(s.n.d.name.split(' ')[0],92,112,13,'#d9cfae','left');txt('You',92,186,13,'#ffb0a8','left');
    for(let i=0;i<3;i++){const x=200+i*66;
      if(s.foe)drawDie(x,88,s.spin&&s.foeSpin?d6():s.foe[i],'#d9c9a8');else{rect(x,88,40,40,'rgba(255,255,255,.05)');txt('?',x+20,115,18,'#5d5962')}
      drawDie(x,162,s.spin&&s.spinning&&s.spinning[i]?d6():s.me[i],'#f6f1e6',s.phase==='hold'&&s.held[i]);
      if(s.phase==='hold')txt('QWE'[i]+(s.held[i]?': kept':''),x+20,216,11,s.held[i]?'#9dff8a':'#bdb6a8')}
    if(!s.spin&&s.phase==='hold')txt(handOf(s.me).n,420,186,12,'#d9cfae','left',false);
    txt(s.spin&&s.phase!=='bet'?'The dice are rolling...':s.msg,W/2,244,13,'#ffe9a8');
    if(s.phase==='bet'){betDraw(s,274);txt('Left / Right: bet     Enter: roll     Esc: leave',W/2,310,10,'#bdb6a8')}else txt('Three of a kind beats a pair, a pair beats the highest total.',W/2,310,10,'#bdb6a8')
  }
};
const PIPS={1:[[1,1]],2:[[0,0],[2,2]],3:[[0,0],[1,1],[2,2]],4:[[0,0],[2,0],[0,2],[2,2]],5:[[0,0],[2,0],[1,1],[0,2],[2,2]],6:[[0,0],[2,0],[0,1],[2,1],[0,2],[2,2]]};
function drawDie(x,y,v,c,held){if(held)rect(x-3,y-3,46,46,'#9dff8a');rect(x,y,40,40,'#8a7c62');rect(x,y,38,38,c);for(const q of PIPS[v])circ(x+9+q[0]*10,y+9+q[1]*10,3.4,'#3a1c1c')}
// ── Three cups: follow the pea. Every win makes the hands quicker.
SCREENS.cups={
  step(){
    const s=ui.cups,p=G.ps[0];tick++;
    if(s.phase==='bet')betStep(s,()=>{s.pos=[0,1,2];s.pea=Math.random()*3|0;s.phase='show';s.t=60;s.msg='Here is the pea...'});
    else if(s.phase==='show'){if(--s.t<=0){s.phase='mix';s.left=5+Math.min(7,s.streak);s.dur=Math.max(9,21-s.streak*2);s.msg='Follow it!';nextSwap(s)}}
    else if(s.phase==='mix'){if(++s.t>=s.dur){const q=s.pos[s.a];s.pos[s.a]=s.pos[s.b];s.pos[s.b]=q;if(--s.left>0)nextSwap(s);else{s.phase='pick';s.sel=1;s.msg='Which cup?'}}}
    else if(s.phase==='pick'){
      if(LEFT()){s.sel=Math.max(0,s.sel-1);sfx.menu()}if(RIGHT()){s.sel=Math.min(2,s.sel+1);sfx.menu()}
      if(OK()){const won=s.pos[s.pea]===s.sel,b=BETS[s.bet];if(won){p.gold+=b*2;addStat('won',b);checkUnlocks();s.streak++;s.msg='Sharp eyes! You win '+b+' gold.';sfx.pick();sfx.coin()}else{addStat('lost',b);s.streak=0;s.msg='Empty! The pea was somewhere else.';sfx.hurt()}s.phase='open';s.t=75}
    }else if(s.phase==='open'&&--s.t<=0)s.phase='bet';
  },
  draw(){
    const s=ui.cups;drawPlay(true);overlay(.5);panel(36,34,W-72,292);txt('Three cups with '+s.n.d.name,54,68,18,'#f0d48a','left');goldLine();rect(110,196,W-220,10,'#5c3a22');
    const open=s.phase==='show'||s.phase==='open';
    for(let i=0;i<3;i++){
      let q=s.pos[i],lift=0;const X=k=>W/2+(k-1)*110;let x=X(q),y=196;
      if(s.phase==='mix'&&(i===s.a||i===s.b)){const o=s.pos[i===s.a?s.b:s.a],f=s.t/s.dur,e=f*f*(3-2*f);x=X(q)+(X(o)-X(q))*e;y+=Math.sin(f*Math.PI)*(i===s.a?14:-14)}
      if(open&&i===s.pea){circ(x,y-7,6,'#7fd069');lift=34}
      poly('#8a4a2a',x-24,y-lift,x-17,y-46-lift,x+17,y-46-lift,x+24,y-lift);poly('#a8603a',x-24,y-lift,x-17,y-46-lift,x-4,y-46-lift,x-8,y-lift);rect(x-25,y-6-lift,50,5,'#e6c15a');
    }
    if(s.phase==='pick')poly('#ffd96b',W/2+(s.sel-1)*110-9,216,W/2+(s.sel-1)*110+9,216,W/2+(s.sel-1)*110,206);
    txt(s.msg,W/2,240,13,'#ffe9a8');
    if(s.phase==='bet'){betDraw(s,274);txt('Left / Right: bet     Enter: play     Esc: leave',W/2,310,10,'#bdb6a8')}else if(s.phase==='pick')txt('Left / Right: choose a cup     Enter: lift it',W/2,310,10,'#bdb6a8')
  }
};
function nextSwap(s){s.t=0;s.a=Math.random()*3|0;s.b=(s.a+1+(Math.random()*2|0))%3;sfx.sword()}
// ── The final choice and the endings
// camp: campaign it belongs to, page: line in the chronicle, next: campaign that continues the life
const ENDINGS={
  break:{camp:'main',label:'Break the Oath',hint:'Everyone is free. Everyone goes.',talk:'end_break',title:'THE OATH IS BROKEN',scene:'dawn',page:'broke the Black Oath and let everyone go',next:'prince',nextLabel:'Live on as the Prince'},
  crown:{camp:'main',label:'Take the Crown',hint:'Nobody has to leave. Not ever.',talk:'end_crown',title:'LONG LIVE THE BLACK KING',scene:'crown',page:'put on the crown and became the Black King',next:'black',nextLabel:'Live on as the Black King'},
  king:{camp:'prince',label:'Wear the crown of wheat',hint:'They asked. That is the difference.',talk:'end_king',title:'THE KING WHO WAS LATE',scene:'dawn',page:'ruled for forty-one years with the windows open'},
  free:{camp:'prince',label:'Give the crown back',hint:'A kingdom that needs no king.',talk:'end_free',title:'NOBODY’S PRINCE',scene:'dawn',page:'gave the crown away and walked the roads with a falcon'},
  mercy:{camp:'black',label:'Give Pip the crown',hint:'Let him win the last round.',talk:'end_mercy',title:'THE LAST ROUND',scene:'dawn',page:'gave up the crown and walked into the snow with a brother'},
  eternal:{camp:'black',label:'Keep the crown',hint:'Nobody leaves.',talk:'end_eternal',title:'THE LONGEST WINTER',scene:'crown',page:'kept the crown, and it is still winter there',next:'rebel',nextLabel:'Rise as the Rebel'},
  door:{camp:'black',label:'Look at the door',hint:'You let them go. Somebody is there.',talk:'end_door',title:'THE OPEN DOOR',scene:'dawn',page:'broke the crown with a table full of witnesses',ok:()=>LET_GO.every(k=>G.flags['fate_'+k]==='free'),tip:'There is one more ending, for a king who lets go of everyone.'},
  open:{camp:'rebel',label:'Open the windows',hint:'Stay with him until morning.',talk:'end_open',title:'THE FIRST DAY OF SPRING',scene:'dawn',page:'ended the longest winter and saw the grass'},
  guard:{camp:'rebel',label:'Put on the crown',hint:'Only until spring.',talk:'end_guard',title:'JUST ONE MORE WINTER',scene:'crown',page:'took the crown to keep it safe, only until spring'},
  table:{camp:'last',label:'Sit down',hint:'Your place is waiting.',talk:'end_table',title:'BUT YOU CAME',scene:'feast',page:'came to the feast at last, and opened the windows'}
};
const CHOICE_TITLE={main:'THE CROWN IS IN YOUR HANDS',prince:'THE PEOPLE ARE WAITING',black:'THE CROWN IS IN YOUR HANDS AGAIN',rebel:'THE CROWN LIES AT YOUR FEET'};
const endingsNow=()=>L.ending.filter(k=>!ENDINGS[k].ok||ENDINGS[k].ok());
function openChoice(){const k=endingsNow();if(k.length===1)playEnding(k[0]);else{ui.choice={i:0,k};setState('choice')}}
function playEnding(id){
  const e=ENDINGS[id];sfx.boom();dressMock();const end=()=>finishStory(id);
  startTalk(TALK[e.talk],()=>e.camp==='names'&&id!=='hammer'&&G.flags.face==='yes'?startTalk(TALK.n_face_back,end,()=>scene(e.scene)):e.camp==='main'&&G.letters.length>=Object.keys(LETTERS).length?startTalk(TALK.secret,end,()=>scene('snow')):end(),()=>scene(e.scene));
}
function finishStory(k){
  const oathsWere=Object.keys(OATHS).filter(knows),namesWere=namesOpen(),was=[lastOpen(),...BOARD_TABS.map(q=>heroOpen(q[0]))];
  if(k==='eternal'){const p=G.ps[0];meta.king={n:heroName(),maxH:p.maxH,sharp:p.sharp,head:p.head,body:p.body,hands:p.hands,feet:p.feet,bow:p.bow||'',look:p.look}} // waits for the Rebel
  const e=ENDINGS[k];ui.ending=e;meta.endings[k]=1;if(ME)ME.fin[e.camp]=1;if(e.done)e.done();meta.chron.push({n:heroName(),page:e.page,t:G.stats?G.stats.total.t:0,k:G.kills,d:new Date().toISOString().slice(0,10)});if(meta.chron.length>60)meta.chron.shift();
  checkUnlocks();checkBlades();for(const k in OATHS)if(!oathsWere.includes(k)&&knows(k))news.unshift('An oath: '+OATHS[k].n+' (Y)');{const was=openNow;openFighters();for(const k in openNow)if(!was[k])news.push('In the Arena: '+FIGHTERS[k].n)}if(!namesWere&&namesOpen())news.unshift('New stories: The Names on the Wall, The Gravedigger');if(ME&&inPower())ME.gear={...gearOf(G.ps[0]),cls:'boy',relics:[]};saveHero();if(!was[0]&&lastOpen())news.unshift('A new story: The Thousand and First');BOARD_TABS.forEach((q,i)=>{if(!was[i+1]&&heroOpen(q[0]))news.unshift('The Notice Board: missions for '+q[1].replace('The','the'))});
  ui.news=news.splice(0);saveBest();dressMock();
  if(e.next){ // the save moves on to the next life, so it can also be continued later from the menu
    const p=G.ps[0],o=LIFE_GEAR[e.next],s=store.get('save')||{};store.set('save',{...s,v:3,camp:e.next,name:o.other||G.name,run:null,id:CAMPS[e.next][0].id,score:G.score,kills:G.kills,gear:gearFor(e.next,p),letters:G.letters,flags:G.flags,seen:G.seen,stats:G.stats,ng:G.ng});
    store.set('meta',meta);store.set('stats',career)}
  else{saveStats();store.del('save')}
  setState('win');
}
SCREENS.choice={
  step(){tick++;const c=ui.choice,n=c.k.length;if(LEFT()||RIGHT()){c.i=(c.i+(LEFT()?n-1:1))%n;sfx.menu()}
    if(OK()&&stateT>30)playEnding(c.k[c.i])},
  draw(){drawPlay(true);overlay(.7);txt(CHOICE_TITLE[G.camp]||CHOICE_TITLE.main,W/2,92,24,'#f0d48a');
    g.save();g.translate(W/2,150);if(G.camp==='names'||G.camp==='graves')g.globalAlpha=0;g.scale(2.4,2.4);const [a,b]=G.camp==='prince'?['#e6c15a','#8a6a2a']:['#5a5560','#ff3a4a'];poly(a,-14,8,-16,-10,-7,0,0,-14,7,0,16,-10,14,8);line(b,1,-3,8,0,0,-2,-5);g.restore();
    ui.choice.k.forEach((k,i)=>{const e=ENDINGS[k],on=ui.choice.i===i,n=ui.choice.k.length,x=W/2+(i-(n-1)/2)*(n>2?206:260),w=n>2?100:120;panel(x-w,202,w*2,66,on?'#ffd96b':'#4a4452');txt(e.label,x,231,16,on?'#ffd96b':'#bdb6a8');txt(e.hint,x,252,11,on?'#f3eee2':'#7d7886','center',false)});
    txt('Left / Right: choose     Enter: decide',W/2,304,11,'#bdb6a8')}
};
function scene(k){
  if(k==='feast'){sceneFeast();return}if(k.startsWith('wall_')){sceneWall(k);return}if(k.startsWith('graves_')){sceneGraves(k);return}
  if(k==='crown'){drawBG('throne',200+tick*.1);rect(0,300,W,60,'#15080b');poly('#2a1216',250,300,262,120,320,84,378,120,390,300);rect(270,236,100,64,'#1d0c10');
    g.save();g.translate(320,300);g.scale(2.3,2.3);drawKnight({ph:0,vx:0,at:0,st:'idle',pal:['#4a4652','#25212c','#7c1426'],crown:true},true);g.restore();return}
  const snow=k==='snow',q=g.createLinearGradient(0,0,0,H);(snow?['#8fa8c0','#c9d8e4','#f0f4f8']:['#5a7fb0','#f0b27a','#ffe3a8']).forEach((c,i)=>q.addColorStop(i/2,c));g.fillStyle=q;g.fillRect(0,0,W,H);
  if(!snow){const y=210-Math.min(70,stateT*.15);circ(320,y,60,'rgba(255,240,190,.35)');circ(320,y,34,'#fff3c4')}
  for(let i=0;i<8;i++)poly(snow?'#a9bccd':'#8a7a96',i*95-70,300,i*95+10,190+hash(i)*50,i*95+95,300);
  rect(0,296,W,70,snow?'#eef4f8':'#6f8f4a');
  if(snow){for(const [x,s,c] of [[270,1.9,CEDRIC],[372,1.25,{skin:'#f0c8a0',coat:'#9c2330',trim:'#cdd6e0',hair:'#8a5a34',small:true}]]){g.save();g.translate(x,306);g.scale(x>320?-s:s,s);drawPerson(c,x);g.restore()}weather('snow',0)}
  else{g.save();g.translate(180,306);g.scale(1.8,1.8);drawHero(mock);g.restore();for(let i=0;i<14;i++){g.globalAlpha=.5+.4*Math.sin(tick*.05+i);circ(300+hash(i)*300,280-((tick*.4+hash(i+9)*200)%220),2.4,'#fff6d0')}g.globalAlpha=1}
}
const winMenu=()=>{const e=ui.ending||ENDINGS.break,l=[];if(e.next)l.push([e.nextLabel,()=>LIFE_GEAR[e.next].other?startStory(e.next):nextLife(e.next)]);if(ME)l.push(['To the camp',openCamp]);l.push(['Main menu',toMenu]);return l};
SCREENS.win={
  step(){tick++;ui.win=stateT===1?{}:ui.win||{};if(stateT>40)menuStep(ui.win,winMenu())},
  draw(){const e=ui.ending||ENDINGS.break,n=Object.keys(LETTERS).length;scene(e.scene);overlay(.55);txt(e.title,W/2,84,30,'#ffd96b');
    txt(heroName()+' '+e.page+'.',W/2,110,13,'#d8d2c4','center',false);
    txt('Time: '+fmtTime(G.stats?G.stats.total.t:0)+'     Score: '+G.score+'     Enemies: '+G.kills,W/2,142,14,'#f3eee2');
    if(e.camp==='main')txt('Letters found: '+G.letters.length+' of '+n+(G.letters.length<n?'. Find every letter to see one more scene.':''),W/2,166,12,'#bfe6ff','center',false);
    const o=Object.keys(ENDINGS).find(k=>ENDINGS[k].camp===e.camp&&ENDINGS[k]!==e&&!meta.endings[k]);if(o)txt(ENDINGS[o].tip||'There is another ending.',W/2,186,12,'#bfe6ff','center',false);
    (ui.news||[]).slice(0,3).forEach((q,i)=>txt('Unlocked! '+q,W/2,210+i*16,12,'#9dff8a'));
    menuDraw(ui.win||{},winMenu(),272,26,17)}
};
SCREENS.over={
  step(){if(stateT>30){if(hit.Enter||hit.NumpadEnter)retry();else if(ESC())toMenu()}},
  draw(){drawPlay();overlay(.68);txt('YOU HAVE FALLEN',W/2,148,36,'#e2485a');txt('Score: '+G.score,W/2,180,16,'#ffe9a8');txt('Enter: try this stage again     Esc: main menu',W/2,212,13,'#f3eee2')}
};
// ── The game itself
SCREENS.play={step(){if(hit.KeyP||hit.Escape)pauseGame();else if(NET.role)lanPlay();else updPlay()},draw(){drawPlay()}};
function drawPlay(noHud){
  drawBG(L.theme,cam);if(L.stands)drawStands();if(L.props)drawMist();
  g.save();g.translate(-cam+(shake?rnd(-shake,shake)*.5:0),shake?rnd(-shake,shake)*.5:0);
  if(L.hold&&wild)drawHoldBack();drawNamesBack();drawGravesBack();drawWorld();if(L.props)drawProps();if(L.arena)drawPlaceBack();for(const n of npcs)if(n.x>cam-80&&n.x<cam+W+80)drawNpc(n);
  for(const q of stains)if(q.x>cam-10&&q.x<cam+W+10){g.globalAlpha=.8;g.fillStyle=q.c;g.beginPath();g.ellipse(q.x,q.y+1.2,q.w,1.5,0,0,TAU);g.fill()}g.globalAlpha=1;
  for(const d of doors)drawDoor(d);
  if(L.town||L.bosses&&!L.bosses.length&&!L.arena)drawSign(L.len-52);
  for(const i of items)if(i.x>cam-30&&i.x<cam+W+30)drawItem(i);
  drawBodies();for(const e of ens){drawEnemy(e);if(e.ice>0){g.save();g.translate(0,0);drawStatus(e);g.restore()}}if(L.props)drawHunter();drawMates();drawNames();drawGraves();
  for(const p of G.ps)drawHero(p);if(L.arena&&G.ps.length>1)drawTags();
  if((G.camp==='black'||G.camp==='last'||G.camp==='main'&&G.seen.village_start&&!L.as)&&!L.room)drawWisp();
  for(const a of allies)drawAlly(a);
  for(const p of G.ps)if(p.fal&&hasFalcon(p)&&!L.town&&!p.dead&&!p.out)drawFalcon(p.fal,p.face);
  drawBladeFx();if(L.arena&&A)drawArenaFx();
  for(const s of shots)drawShot(s);for(const b of bad)drawBad(b);
  for(const q of parts){g.globalAlpha=clamp(q.t/q.m*1.4,0,1);circ(q.x,q.y,q.r,q.c)}g.globalAlpha=1;if(L.arena)drawPlaceFront();drawWater();if(L.props){drawNear();drawDark()}drawOwl(G.ps[0]);
  for(const q of texts){g.globalAlpha=clamp(q.t/25,0,1);txt(q.s,clamp(q.x,cam+90,cam+W-90),q.y,11,q.c)}g.globalAlpha=1;
  const n=state==='play'&&nearNpc();if(n)txt('Enter: talk to '+n.d.name,clamp(n.x,cam+90,cam+W-90),n.y-(n.d.look.stall?92:56),11,'#ffe9a8');
  if(state==='play'&&!n){const d=nearDoor(),r=nearRelic();if(d)txt('Enter: go inside',clamp(d.x,cam+90,cam+W-90),d.y-48,11,'#ffe9a8');
    if(r){const q=RELICS[r.id];txt(q.n,r.x,r.y-46,13,q.c);txt(q.d,clamp(r.x,150,W-150),r.y-31,10.5,'#f3eee2','center',false);txt('Enter: take it'+(r.cost?' for one heart':''),r.x,r.y-18,10.5,'#ffe9a8')}}
  g.restore();if(!noHud){hud();if(L.arena&&A)drawWords()}
}
// Elena follows the hero as a small light
function drawWisp(){const p=G.ps[0];if(p.dead||p.out)return;const x=p.x-p.face*24+Math.sin(tick*.05)*5,y=p.y-46+Math.sin(tick*.08)*4;circ(x,y,9,'rgba(170,220,255,.18)');circ(x,y,4.5,'rgba(200,235,255,.5)');circ(x,y,2,'#fff')}
function drawSign(x){rect(x,240,4,60,'#4a3020');poly('#8a5f38',x-30,238,x+24,238,x+36,250,x+24,262,x-30,262);txt('ONWARD',x-1,254,10,'#ffe9a8')}
function hud(){
  const p=me();
  for(let i=0;i<p.maxH;i++)heart(18+i*16,17,1.15,i<p.hearts&&!p.dead?'#e8374a':'rgba(0,0,0,.55)');
  const plates=p.body+(p.plate||0);for(let i=0;i<plates;i++)heart(18+(p.maxH+i)*16,17,1.15,i<p.arm&&!p.dead?'#aebccb':'rgba(0,0,0,.45)');
  txt('×'+livesName(p.lives),(p.maxH+plates)*16+20,21,11,'#fff','left');
  const S=swOf(p),X=ME&&!L.arena?19:0;txt(S.n+(p.sharp?' +'+p.sharp:''),12,39,11,S.c,'left');
  if(X){txt(ME.n+'   Lv '+ME.lv,W-12,16,12.5,'#fff','right');xpBar(W-102,20,90,3)}
  if(p.ar>0)txt(BOWS[p.bow].n+': '+p.ar+' arrows',12,53,10,BOWS[p.bow].c,'left');
  if(!L.arena||!A.duel)txt(String(G.score).padStart(6,'0'),W-12,18+X,13,'#ffe9a8','right');
  if(L.arena)arenaHud();else{circ(W-17,31+X,5,'#8a5a14');circ(W-17,31+X,3.8,'#ffd24a');txt(p.gold+'',W-27,35+X,12,'#ffd24a','right')}
  if(p.relics.length&&!L.arena)p.relics.slice(-12).forEach((id,i)=>poly(RELICS[id].c,W-18-i*13,44+X,W-13-i*13,49+X,W-18-i*13,57+X,W-23-i*13,49+X));
  if(p.cls==='black')txt('Fallen: '+p.souls+' of '+(12/(1+rel(p,'leech'))),12,p.ar>0?66:53,9.5,'#ff8a9a','left');
  // attack bar
  if(!L.town)[...ATTACKS,'u'].forEach((c,i)=>{
    const x=8+i*21,y=H-25,ok=c==='t'?p.ar>0:c==='r'?p.rcd<=0:c==='y'?p.rage>=100||(p.cls==='black'||p.power==='o_harvest')&&p.hearts>1:c==='u'?p.potions>0:true,f=c==='r'?1-p.rcd/150:c==='y'?p.rage/100:ok?1:0;
    rect(x,y,19,19,'rgba(8,6,12,.82)');rect(x,y+19-19*f,19,19*f,c==='y'?(ok&&(tick>>3)%2?'#ffb03a':'#8a3a1c'):c==='u'?'#8a2a48':ok?'#4d5a78':'#333845');
    if(p.atk&&p.atk.k===c)rect(x,y,19,19,'#d6ad4a');
    txt(c.toUpperCase(),x+9.5,y+13.5,11,ok?'#fff':'#8d8d95');if(c==='u'&&p.potions)txt(p.potions+'',x+17,y+2,8,'#ffd0da');
  });
  if(boss&&!clearT){const w=340,x=(W-w)/2+20;rect(x-2,H-19,w+4,11,'#000');rect(x,H-17,w,7,'#3a1015');rect(x,H-17,w*Math.max(0,boss.hp/boss.max),7,'#d8303f');txt(boss.name||EN[boss.t].name,x+w/2,H-23,10,'#ffd9b0')}
  if(bossIntro>0&&(bossIntro>>3)%2)txt('⚔  BEWARE  ⚔',W/2,130,26,'#ff5a45');
  if(L.find&&!L.room)txt(L.find.n+': '+(G.found||0)+' of '+L.items.filter(q=>q[0]==='thing').length,W/2,20,13,'#ffe9a8');
  if(clearT>40&&!L.town&&!(boss&&EN[boss.t].endless))txt('VICTORY!',W/2,150,40,'#ffd96b');
}
