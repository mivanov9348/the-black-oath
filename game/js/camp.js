'use strict';
// ───────── Choosing a hero, making a new one, and the camp where he waits between the stories ─────────
const mine=o=>({...o,look:ME&&ME.look,blade:ME?ME.blade:'',wear:ME?ME.wear:[]}); // somebody dressed like o, with my face
const heroGear=i=>{const s=store.at(i,'save'),h=heroAt(i);return{...(h&&h.gear||s&&s.camp!=='rebel'&&s.gear||{cls:'boy',mel:0,head:0,body:0,hands:0,feet:0}),wear:h?cleanWear(h.wear):[]}};
const stageName=s=>{const q=s&&(CAMPS[s.camp]||[]).find(q=>q.id===s.id);return q?q.name:''};
function campScene(shade=.35){
  drawBG('forest',120+Math.sin(tick*.002)*30);overlay(.42);rect(0,296,W,64,'#141210');rect(0,296,W,2,'#2c2620');
  poly('#4a3a2c',18,298,70,226,122,298);poly('#6b5238',70,226,122,298,96,298);poly('#120d0a',58,298,70,250,82,298);line('#2c2018',2,70,226,70,218);
  if(ME&&ME.tree)drawTree(30,298);
  const f=Math.sin(tick*.23)*3;circ(196,284,46+f*2,'rgba(255,140,50,.08)');circ(196,284,26+f,'rgba(255,150,60,.13)');line('#4a3020',5,182,297,210,291);line('#5c3c26',5,182,291,210,297);
  poly('#ff7a2a',185,294,190,276+f,196,262-f,203,278-f,208,294);poly('#ffd36b',190,294,194,280,197,272+f,202,294);if(tick%9===0)ui.sparks=[...(ui.sparks||[]).filter(s=>s.t>0),{x:196+rnd(-6,6),t:60}];
  for(const s of ui.sparks||[]){s.t-=.5;g.globalAlpha=clamp(s.t/60,0,1);circ(s.x+Math.sin(s.t*.2)*5,262-(60-s.t)*1.7,1.2,'#ffb04a')}g.globalAlpha=1;if(shade)overlay(shade);
}
// ── Three places for three heroes
function openHeroes(){ui.heroes={i:who,sure:0};setState('heroes')}
SCREENS.heroes={
  step(){
    tick++;const u=ui.heroes,h=heroAt(u.i);if(ESC()){sfx.menu();if(u.sure){u.sure=0;return}toMenu();return}
    if(u.sure){if(hit.KeyY){dropHero(u.i);u.sure=0;sfx.hurt()}return}
    if(LEFT()){u.i=(u.i+HEROES-1)%HEROES;sfx.menu()}if(RIGHT()){u.i=(u.i+1)%HEROES;sfx.menu()}
    if(hit.Delete&&h){u.sure=1;sfx.clang();return}
    if(OK()&&stateT>5){sfx.pick();if(h){useHero(u.i);openCamp()}else openCreate(u.i)}
  },
  draw(){
    menuBack(.62);const u=ui.heroes;txt('CHOOSE YOUR HERO',W/2,48,28,'#f0d48a');
    for(let i=0;i<HEROES;i++){const x=W/2+(i-1)*200,on=u.i===i,h=heroAt(i);panel(x-94,64,188,232,on?'#ffd96b':'#4a4452');
      if(!h){txt('+',x,186,62,on?'#ffd96b':'#5d5962');txt('New hero',x,224,16,on?'#ffd96b':'#8d8790');continue}
      const s=store.at(i,'save'),q=heroGear(i),n=Object.keys(h.fin||{}).length,l=[s?stageName(s):'Resting in the camp',(n?n+(n>1?' stories':' story')+' finished':'First story')+', '+(h.blades||[]).length+' blades'];
      g.save();g.beginPath();g.rect(x-90,68,180,132);g.clip();rect(x-90,68,180,132,'rgba(60,46,70,.35)');drawFace(cleanLook(h.look),x,138,1.05,q);g.restore();
      txt(h.n,x,222,19,on?'#ffd96b':'#f3eee2');txt('Level '+(h.lv||1),x,241,13,'#9dff8a');l.forEach((t,k)=>txt(t,x,262+k*16,11,'#d9cfae','center',false))}
    if(u.sure){overlay(.6);panel(110,126,W-220,96,'#e2485a');txt('Delete '+heroAt(u.i).n+' for ever?',W/2,164,20,'#ff9a8a');txt('Level, blades and stories are lost.     Y: delete     Esc: keep',W/2,194,12.5,'#f3eee2')}
    else txt('Left / Right: choose     Enter: play     '+(heroAt(u.i)?'Delete: remove the hero     ':'')+'Esc: back',W/2,322,11.5,'#bdb6a8');
  }
};
// ── The face. slot: where the new hero will live, or nothing when a hero changes his looks
function openCreate(slot){const old=slot===undefined;ui.create={slot,i:0,v:old?ME.n:'',look:old?{...ME.look}:anyLook(),old,oath:0};typed='';setState('create')}
const createRows=u=>[...(u.old?[]:['name']),...Object.keys(LOOK).filter(k=>u.old||k!=='bare'),...(u.old?[]:['oath']),'any','go'];
SCREENS.create={
  step(){
    tick++;const u=ui.create,r=createRows(u),n=r.length;if(ESC()){sfx.menu();u.old?openCamp():openHeroes();return}
    if(UP()){u.i=(u.i+n-1)%n;sfx.menu()}if(DOWN()){u.i=(u.i+1)%n;sfx.menu()}const k=r[u.i];
    if(!u.old){if(hit.Backspace){u.v=u.v.slice(0,-1);sfx.menu()}for(const c of typed)if(/[\p{L}\p{N}'\-]/u.test(c)&&u.v.length<12){u.v+=c;sfx.blip()}}
    if(k==='oath'&&(LEFT()||RIGHT())){const m=STARTERS.length;u.oath=(u.oath+(LEFT()?m-1:1))%m;sfx.menu()}
    if(LOOK[k]&&(LEFT()||RIGHT())){const m=LOOK[k].l.length;u.look[k]=(u.look[k]+(LEFT()?m-1:1))%m;sfx.menu()}
    if((hit.Enter||hit.NumpadEnter)&&stateT>5){
      if(k==='any'){const b=u.look.bare;u.look=anyLook();u.look.bare=b;sfx.blip();return}if(k!=='go'){u.i=n-1;sfx.menu();return}
      sfx.pick();if(u.old){ME.look=cleanLook(u.look);saveHero();openCamp();return}
      makeHero(u.slot,u.v?u.v[0].toUpperCase()+u.v.slice(1):'Rowan',u.look,STARTERS[u.oath]);startStory('main')}
  },
  draw(){
    const u=ui.create,r=createRows(u),q=u.old?heroGear(who):{cls:'boy',mel:0,head:0,body:0,hands:0,feet:0};menuBack(.62);txt(u.old?'A NEW LOOK':'WHO ARE YOU?',W/2,42,26,'#f0d48a');
    panel(26,58,330,256);panel(372,58,242,256);
    r.forEach((k,i)=>{const y=82+i*(r.length>10?21.8:23.4),on=u.i===i,c=on?'#ffd96b':'#bdb6a8';if(on)rect(34,y-16,314,22,'rgba(230,193,90,.13)');
      if(k==='any'||k==='go'){txt(k==='any'?'Surprise me':u.old?'Keep this look':'Begin the story',191,y,k==='go'?16:14,k==='go'&&!on?'#9dff8a':c);return}
      if(k==='name'){txt('Name',48,y,13.5,c,'left');txt((u.v||(on?'':'Rowan'))+(on&&(tick>>4)%2?'|':''),336,y,15,u.v?'#fff':'#8d8790','right');return}
      if(k==='oath'){const o=OATHS[STARTERS[u.oath]];txt('Your oath (Y)',48,y,13.5,c,'left');txt((on?'◂  ':'')+o.n+(on?'  ▸':''),336,y,13.5,on?'#fff':o.c,'right');return}
      const o=LOOK[k],v=u.look[k];txt(o.n,48,y,13.5,c,'left');if(o.c){rect(318,y-11,18,14,'#0a070c');rect(319.5,y-9.5,15,11,o.c[v])}txt((on?'◂  ':'')+o.l[v]+(on?'  ▸':''),o.c?308:336,y,13.5,on?'#fff':'#d9cfae','right')});
    g.save();g.beginPath();g.rect(377,63,232,246);g.clip();rect(377,63,232,246,'#2a2436');circ(493,170,96,'rgba(255,200,120,.06)');drawFace(u.look,476,168,1.75,q);
    g.translate(574,300);g.scale(1.7,1.7);drawHero({...dressMock({...q,look:u.look,blade:u.old?ME.blade:''}),face:-1});g.restore();
    if(r[u.i]==='oath')txt(OATHS[STARTERS[u.oath]].d+' You can change it later.',W/2,324,11.5,'#f3eee2','center',false);
    txt((u.old?'':'Type a name.     ')+'Up / Down: row     Left / Right: change     Enter: next     Esc: back',W/2,338,11,'#bdb6a8');
  }
};
// ── The camp
function openCamp(){G.replay=false;boss=null;L=STAGES[0];ens=[];ui.campNews=(ui.campNews||[]).concat(news.splice(0)).slice(-3);ui.camp=ui.camp||{};saveHero();setState('camp')}
const campMenu=()=>{
  const l=[],s=store.get('save'),r=store.get('run'),p=ME.pts,o=perksOwed();
  if(s)l.push(['Continue: '+stageName(s),()=>continueGame(),CAMPS[s.camp]===REBEL?'The life of the Rebel goes on.':'The story goes on where you left it.']);
  if(r)l.push(['Continue the Trials: floor '+((r.run.stages.find(q=>q.id===r.id)||{}).floor||1),()=>continueGame('run'),'The dream is still waiting.']);
  l.push(['Stories',()=>{ui.pick={};setState('newgame')},'One life after the other. Your hero keeps everything.'],
    ['Play a level again  ('+starSum()+' of '+starMax()+' stars)',()=>{ui.levels={i:0};setState('levels')},'Every level you have reached. The enemies are as strong as you are.',!levelList().length],
    ['Hero'+(p||o?'  ('+[p?p+(p>1?' points':' point'):'',o?o+(o>1?' skills':' skill'):''].filter(q=>q).join(', ')+')':''),()=>openGrow('camp'),'Strength, vitality, agility and skills.'],
    ['Blades and rare gear  ('+(ME.blades.length+ME.rares.length)+' of '+(Object.keys(BLADES).length+Object.keys(RARES).length)+')',()=>openBlades('camp'),'What you find stays with you for ever.'],['Your oath: '+OATHS[ME.oath].n,()=>openOath(),'What you do with a full bar of rage (Y). Change it as often as you like.'],['Change your look',()=>openCreate(),'Hair, eyes, beard, and whether the helmet is shown.'],
    ['The Notice Board',()=>openBoard(),boardOpen()?'Short missions for heroes who have finished a story.':'Locked. '+BOARD_HOW.prince+'.',!boardOpen()],
    ['Trials of the Oath',()=>{ui.cls={i:0};ui.trialSure=0;setState('trialhero')},'Six floors that change every time. Your levels and blades stay outside.'],
    ['The fallen  ('+ME.wall.length+')',()=>{ui.wall={top:0};setState('wall')},'The names of those who walked beside you.'],['Main menu',toMenu,'']);
  return l;
};
SCREENS.camp={
  step(){tick++;if(!ME){openHeroes();return}if(ESC()){toMenu();return}if(menuStep(ui.camp,campMenu().map(q=>[q[0],q[1],q[3]])))ui.campNews=[]},
  draw(){
    if(!ME)return;campScene(.18);const l=campMenu(),q=heroGear(who);
    g.save();g.translate(132,297);g.scale(2,2);drawHero(dressMock(mine(q)));g.restore();if(ME.mate){g.save();g.translate(254,297);g.scale(1.8,1.8);drawMate({k:ME.mate.k,n:ME.mate.n,x:0,y:0,face:-1,hp:1,max:1,inv:0,at:0,on:true,vx:0,ph:0});g.restore();txt(ME.mate.n,254,320,10.5,'#d9cfae')}
    panel(16,14,232,108);g.save();g.beginPath();g.rect(22,20,78,96);g.clip();rect(22,20,78,96,'#2a2436');drawFace(ME.look,61,72,.72,q);g.restore();
    txt(ME.n,110,44,19,'#ffd96b','left');txt('Level '+ME.lv+(ME.lv>=MAX_LV?', the highest':''),110,63,13,'#9dff8a','left');xpBar(110,71,126,5);if(ME.lv<MAX_LV)txt(ME.xp+' of '+needXp(ME.lv),110,90,10,'#bdb6a8','left',false);
    txt(ME.blade?BLADES[ME.blade].n:SW[q.mel].n,110,108,11.5,ME.blade?BLADES[ME.blade].c:SW[q.mel].c,'left');
    const x=446,gap=l.length>11?21.5:l.length>10?22:24;panel(x-172,14,350,l.length*gap+20,'#6b5a30');l.forEach((m,i)=>{const on=(ui.camp.i||0)===i;txt(on?'⚔ '+m[0]+' ⚔':m[0],x,38+i*gap,15,m[3]?'#5d5962':on?'#ffd96b':'#d9cfae')});
    txt(l[ui.camp.i||0][2],W/2+60,338,12,'#f3eee2','center',false);(ui.campNews||[]).forEach((t,i)=>txt(t,132,144+i*15,11,'#9dff8a'));
  }
};
function xpBar(x,y,w,h){rect(x-1,y-1,w+2,h+2,'rgba(0,0,0,.6)');rect(x,y,w*(ME.lv>=MAX_LV?1:ME.xp/needXp(ME.lv)),h,'#9dff8a')}
// ── Levels to play again
const STORY_NAMES={main:'The Black Oath',prince:'The Prince',black:'The Black King',rebel:'The Rebel',last:'The Thousand and First',names:'The Names on the Wall',graves:'The Gravedigger'};
SCREENS.levels={
  step(){tick++;const u=ui.levels,l=levelList(),n=l.length;if(ESC()||!n){sfx.menu();openCamp();return}
    if(UP()){u.i=(u.i+n-1)%n;sfx.menu()}if(DOWN()){u.i=(u.i+1)%n;sfx.menu()}if(OK()&&stateT>5){sfx.pick();replayStage(l[u.i].camp,l[u.i].i)}},
  draw(){campScene(.55);const u=ui.levels,l=levelList(),n=10,from=clamp(u.i-5,0,Math.max(0,l.length-n));txt('PLAY A LEVEL AGAIN',W/2,42,24,'#f0d48a');drawStar(W-108,34,7,true);txt(starSum()+' of '+starMax(),W-96,38,12,GOLD_STAR,'left');panel(60,54,W-120,250);
    l.slice(from,from+n).forEach((q,k)=>{const y=82+k*22,on=from+k===u.i,b=(career.levels[q.s.id]||{}).best;if(on)rect(70,y-15,W-140,21,'rgba(230,193,90,.15)');
      txt(q.s.name,84,y,14,on?'#ffd96b':'#f3eee2','left');if(q.fresh)txt('NEW',330,y,11,'#9dff8a','left');txt(STORY_NAMES[q.camp],470,y,11.5,'#a8a294','right',false);txt(q.s.town?'town':b?fmtTime(b):'',W-84,y,12,'#d9cfae','right');if(starry(q.s))starRow(486,y-4,starBits(q.s.id))});
    txt('The enemies grow with you, and the gold and the experience grow with them.',W/2,322,12,'#d9cfae','center',false);txt('Up / Down: choose     Enter: go     Esc: back',W/2,344,11,'#bdb6a8')}
};
// ── The oath: what Y does
function openOath(){ui.oath={i:Object.keys(OATHS).indexOf(ME.oath)};setState('oath')}
SCREENS.oath={
  step(){tick++;const u=ui.oath,l=Object.keys(OATHS),n=l.length;if(ESC()){sfx.menu();openCamp();return}
    if(UP()){u.i=(u.i+n-1)%n;sfx.menu()}if(DOWN()){u.i=(u.i+1)%n;sfx.menu()}
    if(OK()&&stateT>5){if(!knows(l[u.i])){sfx.clang();return}ME.oath=l[u.i];saveHero();sfx.pick();sfx.bell()}},
  draw(){campScene(.55);const u=ui.oath,l=Object.keys(OATHS),id=l[u.i],o=OATHS[id],has=knows(id);txt('YOUR OATH',W/2,40,26,'#f0d48a');panel(24,56,250,254);panel(286,56,330,254,has?o.c:'#4a4452');
    l.forEach((k,i)=>{const y=84+i*25.4,on=u.i===i,h=knows(k);if(on)rect(32,y-17,234,23,'rgba(230,193,90,.15)');txt((ME.oath===k?'✔ ':'')+(h?OATHS[k].n:'? ? ?'),46,y,15.5,!h?(on?'#a8a294':'#5d5962'):on?'#ffd96b':OATHS[k].c,'left')});
    if(has){const s=.5+.5*Math.sin(tick*.08);circ(451,112,34+s*4,'rgba(255,240,200,.06)');g.save();g.beginPath();g.rect(290,60,322,100);g.clip();oathPic(id);g.restore()}else txt('?',451,136,60,'#5d5962');
    txt(has?o.n:'Not learned yet',451,186,20,has?o.c:'#8d8790');wrap(has?o.d:o.how+'.',290,14).forEach((t,i)=>txt(t,451,212+i*18,14,has?'#f3eee2':'#9dff8a','center',false));
    if(has)wrap('“'+o.story+'”',290,12.5).forEach((t,i)=>txt(t,451,264+i*16,12.5,'#c9b48a','center',false));if(ME.oath===id)txt('This is your oath.',451,300,11,'#9dff8a','center',false);
    txt('In the story, in the Arena and against friends.     Up / Down: choose     Enter: swear it     Esc: back',W/2,338,11,'#bdb6a8')}
};
// A small moving picture of every oath
function oathPic(id){
  const x=451,y=150,t=tick%90/90;g.save();g.translate(x,y);g.scale(1.5,1.5);
  const hero=(f=1,a=1)=>{g.save();g.globalAlpha=a;g.scale(f,1);drawHero({...dressMock(mine(heroGear(who))),x:0,y:0,face:1});g.restore()};
  if(id==='fires'){hero();for(const s of[-1,1]){g.save();g.translate(s*(14+t*74),-18);g.scale(s,1);g.globalAlpha=1-t;poly('#ff8a2a',-6,-17,8,-9,13,0,8,9,-6,17,3,0);poly('#fff0a8',1,-9,9,0,1,9,5,0);g.restore()}}
  else if(id==='breath'){g.globalAlpha=1-t;g.strokeStyle='#9dff8a';g.lineWidth=3;g.beginPath();g.ellipse(0,-14,10+t*80,6+t*30,0,0,TAU);g.stroke();g.globalAlpha=1;hero();for(const s of[-8,8])heart(s,-52-t*8,.9,'#e8374a')}
  else if(id==='arrows'){hero();for(let i=0;i<14;i++){const q=(tick*.02+hash(i))%1;g.save();g.translate(-90+i*13.5,-66+q*68);g.rotate(1.5);rect(-9,-1,14,2,'#ffb04a');poly('#fff0a8',5,-3,11,0,5,3);g.restore()}}
  else if(id==='earth'){g.translate(Math.sin(tick*1.3)*1.6*(1-t),0);hero();for(const s of[-1,1])for(let i=1;i<5;i++)poly('#c98a4a',s*i*20-6,0,s*i*20,-22*Math.max(0,Math.sin((t*5-i*.7)*1.3)),s*i*20+6,0)}
  else if(id==='light'){circ(0,-20,30+Math.sin(tick*.1)*2,'rgba(255,233,160,.3)');hero();for(let i=0;i<8;i++){const a=i/8*TAU;circ(Math.cos(a)*(26+t*40),-20+Math.sin(a)*(26+t*40),2.6,'rgba(255,246,208,'+(1-t)+')')}}
  else if(id==='shadow'){hero(1,t<.4?1:.12);g.translate(62,0);hero(-1,t<.4?.12:1);g.translate(-31,-20);if(t>.35&&t<.7)line('#b8a8ff',3,-22,14,22,-14)}
  else if(id==='harvest'){hero();for(let i=0;i<6;i++){const a=i*1.05,r=(1-t)*76+8;circ(Math.cos(a)*r,-22+Math.sin(a)*r*.5,3.4,'#ff5a6a')}}
  else if(id==='hands'){hero();for(const x of[-58,-34,36,60])drawGraveFx({k:'hands',x,y:0,t:60+Math.sin(tick*.04)*40,m:200},1)}
  else{const l=cleanFallen(ME.wall);while(l.length<3)l.push({n:'',k:['sword','shield','bow'][l.length]});hero();l.forEach((q,i)=>{g.save();g.translate([-34,34,-66][i],0);drawGhost(q.k,q.n,i===1?1:1,0,0,.6+.4*Math.sin(tick*.05+i));g.restore()})}
  g.restore();
}
// ── Points and skills
function openGrow(back){ui.grow={i:0,back,msg:''};setState('grow')}
const growRows=()=>[...Object.keys(GROWTH),...Object.keys(PERKS),'undo'];
SCREENS.grow={
  step(){
    tick++;const u=ui.grow,r=growRows(),n=r.length;if(ESC()){sfx.menu();saveHero();u.back==='camp'?openCamp():setState(u.back);return}
    if(UP()){u.i=(u.i+n-1)%n;u.msg='';sfx.menu()}if(DOWN()){u.i=(u.i+1)%n;u.msg='';sfx.menu()}
    if(OK()&&stateT>5){const k=r[u.i];
      if(k==='undo'){ME.pts+=ME.st.str+ME.st.vit+ME.st.agi;ME.st={str:0,vit:0,agi:0};ME.perks=[];u.msg='Choose again.';sfx.pick()}
      else if(GROWTH[k]){if(!ME.pts){u.msg='No points left. Every level gives one.';sfx.clang();return}if(ME.st[k]>=MAX_POINT){u.msg='That is as far as it goes.';sfx.clang();return}ME.pts--;ME.st[k]++;sfx.pick()}
      else{if(ME.perks.includes(k))return;if(!perksOwed()){u.msg='The next skill comes at level '+Math.min(MAX_LV,(ME.perks.length+1)*5)+'.';sfx.clang();return}ME.perks.push(k);sfx.pick();sfx.bell()}
      regrow();saveHero()}
  },
  draw(){
    const u=ui.grow,r=growRows(),o=perksOwed();u.back==='camp'?campScene(.55):(drawPlay(true),overlay(.6));panel(40,14,W-80,308);txt(ME.n+', level '+ME.lv,60,42,18,'#f0d48a','left');txt('Points: '+ME.pts+'     Skills to choose: '+o,W-60,42,13,ME.pts||o?'#9dff8a':'#bdb6a8','right');
    r.forEach((k,i)=>{const G_=GROWTH[k],P=PERKS[k],y=(G_?66:P?77:85)+i*17.2,on=u.i===i;if(on)rect(50,y-13,W-100,17,'rgba(230,193,90,.15)');
      if(G_){txt(G_.n,64,y,13.5,on?'#ffd96b':'#f3eee2','left');for(let j=0;j<MAX_POINT;j++)rect(150+j*11,y-9,9,9,j<ME.st[k]?G_.c:'rgba(255,255,255,.1)');txt(G_.d,W-64,y,11.5,'#d9cfae','right',false)}
      else if(P){const has=ME.perks.includes(k);txt((has?'✔ ':'')+P.n,64,y,13,has?'#9dff8a':on?'#ffd96b':o?'#f3eee2':'#8d8790','left');txt(P.d,W-64,y,11.5,has?'#f3eee2':'#a8a294','right',false)}
      else txt('Take all points and skills back',W/2,y,12.5,on?'#ffd96b':'#a8a294')});
    txt(u.msg||'Up / Down: choose     Enter: take     Esc: back',W/2,342,11.5,u.msg?'#ffb0a0':'#bdb6a8')}
};
function regrow(){const p=G.ps[0];if(!p||!inPower()||state==='camp'||ui.grow.back==='camp')return;const v=(ME.st.vit/3|0)-(p.blade==='blood');p.maxH+=v-p.vit;p.vit=v;p.hearts=clamp(p.hearts,1,p.maxH);p.str=ME.st.str;p.agi=ME.st.agi;p.perks=ME.perks.slice();p.plate=perk(p,'iron')?1:0;p.arm=Math.min(p.arm,p.body+p.plate)}
// ── Blades
function openBlades(back){ui.blades={i:Math.max(0,Object.keys(BLADES).indexOf(ME.blade)+1),back,tab:0,k:0,msg:''};setState('blades')}
SCREENS.blades={
  step(){
    tick++;const u=ui.blades,l=['',...Object.keys(BLADES)],n=l.length;if(ESC()){sfx.menu();u.back==='camp'?openCamp():setState(u.back);return}
    if(LEFT()||RIGHT()){u.tab=1-u.tab;u.msg='';sfx.menu();return}if(u.tab){rareStepMenu(u);return}
    if(UP()){u.i=(u.i+n-1)%n;sfx.menu()}if(DOWN()){u.i=(u.i+1)%n;sfx.menu()}
    if(OK()&&stateT>5){const id=l[u.i];if(id&&!ME.blades.includes(id)){sfx.clang();return}ME.blade=id;saveHero();sfx.sword();sfx.pick();if(u.back!=='camp'&&inPower())setBlade(G.ps[0],id)}
  },
  draw(){
    const u=ui.blades,l=['',...Object.keys(BLADES)],id=l[u.i],b=BLADES[id],has=!id||ME.blades.includes(id),q=u.back==='camp'?heroGear(who):G.ps[0];u.back==='camp'?campScene(.55):(drawPlay(true),overlay(.6));if(u.tab){rareDrawMenu(u,q);return}panel(24,14,250,316);panel(286,14,330,316,b&&b.leg?'#ffb04a':'#e6c15a');
    l.forEach((k,i)=>{const B=BLADES[k],y=35+i*(l.length>16?16.7:18.4),on=u.i===i,h=!k||ME.blades.includes(k);if(on)rect(32,y-12.5,234,16.5,'rgba(230,193,90,.15)');txt((ME.blade===k?'✔ ':'')+(!k?'Plain steel':h?B.n:'? ? ?'),44,y,13,!h?(on?'#a8a294':'#5d5962'):on?'#ffd96b':B?B.c:'#f3eee2','left');if(B&&B.leg)txt('legendary',262,y,9.5,h?'#ffb04a':'#6a5030','right')});
    g.save();g.translate(376,86);g.rotate(-.12);g.scale(4,4);if(!has)g.globalAlpha=.12;if(!id)drawSword(q.mel);else if(has)drawBlade(id,30);else rect(-4,-3,40,6,'#8d8790');g.restore();
    txt(!id?SW[q.mel].n:has?b.n:'Not found yet',451,156,20,!id?'#f3eee2':has?b.c:'#8d8790');if(b&&b.leg)txt('LEGENDARY',451,174,10.5,'#ffb04a');
    wrap(!id?'The steel you carry in the story. No tricks.':b.d,280,14).forEach((t,i)=>txt(t,451,200+i*18,14,'#f3eee2','center',false));if(b)wrap(has?'“'+b.story+'”':b.how+'.',280,12.5).forEach((t,i)=>txt(t,451,252+i*16,12.5,has?'#c9b48a':'#9dff8a','center',false));
    if(b&&has)txt('It strikes as hard as your best steel.',451,300,11,'#a8a294','center',false);txt('Up / Down: choose     Enter: take it     Left / Right: rare gear     Esc: back',W/2,347,11,'#bdb6a8')}
};
// ── Rare gear, the second page of the blades
const rareList=()=>SLOTS.flatMap(s=>Object.keys(RARES).filter(k=>RARES[k].slot===s));
function rareStepMenu(u){
  const l=rareList(),n=l.length;if(UP()){u.k=(u.k+n-1)%n;u.msg='';sfx.menu()}if(DOWN()){u.k=(u.k+1)%n;u.msg='';sfx.menu()}
  if(OK()&&stateT>5){const id=l[u.k];if(!ME.rares.includes(id)){sfx.clang();return}u.msg=toggleWear(id);if(u.msg){sfx.clang();return}saveHero();sfx.pick();if(u.back!=='camp'&&inPower())G.ps[0].wear=ME.wear.slice()}
}
function rareDrawMenu(u,q){
  const l=rareList(),id=l[u.k],b=RARES[id],has=ME.rares.includes(id);panel(24,14,250,316);panel(286,14,330,316,has?b.c2:'#4a4452');let y=32,slot='';
  l.forEach((k,i)=>{const B=RARES[k],on=u.k===i,h=ME.rares.includes(k);if(B.slot!==slot){slot=B.slot;txt(SLOT_NAMES[slot],36,y,10.5,'#a8a294','left');y+=18}if(on)rect(32,y-14,234,19,'rgba(230,193,90,.15)');txt((ME.wear.includes(k)?'✔ ':'')+(h?B.n:'? ? ?'),48,y,13,!h?(on?'#a8a294':'#5d5962'):on?'#ffd96b':'#f3eee2','left');y+=19});
  g.save();g.beginPath();g.rect(290,18,322,146);g.clip();rect(290,18,322,146,'rgba(60,46,70,.3)');const w=has?[id]:[],m={...dressMock(mine(q)),wear:w};m.look={...m.look,bare:0};g.save();g.translate(366,156);g.scale(2.7,2.7);drawHero(m);g.restore();drawFace(m.look,520,100,.95,{...q,wear:w});g.restore();
  txt(has?b.n:'Not found yet',451,188,20,has?b.c2:'#8d8790');wrap(b.d,290,14).forEach((t,i)=>txt(t,451,212+i*18,14,'#f3eee2','center',false));
  wrap(has?'“'+b.story+'”':b.how+'.',290,12.5).forEach((t,i)=>txt(t,451,260+i*16,12.5,has?'#c9b48a':'#9dff8a','center',false));
  txt(u.msg||'You wear '+ME.wear.length+' of '+MAX_WEAR+'. Your usual armour stays under it.',451,310,11,u.msg?'#ffb0a0':'#a8a294','center',false);txt('Up / Down: choose     Enter: put on or take off     Left / Right: blades     Esc: back',W/2,347,11,'#bdb6a8');
}
// ── The wall of names
SCREENS.wall={
  step(){tick++;const u=ui.wall;if(ESC()||OK()&&stateT>5){sfx.menu();openCamp();return}if(UP())u.top=Math.max(0,u.top-1);if(DOWN())u.top=clamp(u.top+1,0,Math.max(0,ME.wall.length-9))},
  draw(){campScene(.5);poly('#4a4650',110,330,122,52,W/2,30,W-122,52,W-110,330);poly('#5d5864',122,330,132,58,W/2,38,W-132,58,W-122,330);txt('THEY WALKED BESIDE US',W/2,76,20,'#e8e0d0');const l=ME.wall.slice().reverse();
    if(!l.length)txt('Nobody has fallen yet. Keep it that way.',W/2,180,14,'#c9c2d0','center',false);l.slice(ui.wall.top,ui.wall.top+9).forEach((q,i)=>txt(q.n+' the '+MATES[q.k].n+', '+q.l,W/2,108+i*22,13.5,'#d8d2dc','center',false));txt('Esc: back',W/2,350,11,'#bdb6a8')}
};
// ── The level from the beginning
SCREENS.restart={
  step(){tick++;if(ESC()){sfx.menu();setState('pause');return}if(OK()&&stateT>8)restartLevel()},
  draw(){drawPlay();overlay(.68);panel(100,118,W-200,116,'#e2485a');txt('Start this level again?',W/2,154,22,'#ffd96b');txt('Everything you won in it is lost. A fallen companion stays fallen.',W/2,182,12.5,'#f3eee2','center',false);txt('Enter: start again     Esc: back',W/2,212,13,'#ffd96b')}
};
