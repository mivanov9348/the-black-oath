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
  const l=[],s=store.get('save');
  if(s)l.push(['Continue',continueGame]);
  l.push([ui.sure?'Erase the save and start over?':'New Game',()=>{if(s&&!ui.sure){ui.sure=true;return}ui.sure=false;newGame()}]);
  l.push(['Controls',()=>openControls('menu')],[soundLabel(),toggleSound],['Quit',()=>window.close()]);
  return l;
};
SCREENS.menu={
  step(){tick++;ui.main=ui.main||{};const i=ui.main.i;menuStep(ui.main,mainMenu());if(ui.main.i!==i)ui.sure=false},
  draw(){
    drawBG('forest',tick*.4);overlay(.25);rect(0,300,W,60,'#10161a');
    g.save();g.translate(110,300);g.scale(2.6,2.6);const w=mock.mel;mock.mel=3;drawHero(mock);mock.mel=w;g.restore();
    g.save();g.translate(530,300);g.scale(-2.17,2.17);drawKnight({ph:0,vx:0,st:'idle',at:0},true);g.restore();
    txt('THE BLACK OATH',W/2,92,46,'#f0d48a');txt('One knight against a cursed kingdom',W/2,116,13,'#d8d2c4','center',false);
    menuDraw(ui.main||{},mainMenu(),168);
    if(best)txt('Best score: '+best,W/2,338,11,'#ffe9a8');
  }
};
// ── Controls
const CONTROLS=[
  ['Left / Right','move'],['Up','jump, press twice to jump higher'],['Ctrl','crouch, with Up: drop down'],
  ['Q','quick strike'],['W','heavy strike, breaks shields'],['E','thrust forward'],['R','whirlwind, hits both sides'],['T','shoot the bow'],['Y','rage, when the bar is full'],['U','drink a healing potion'],
  ['Enter','talk, choose, continue'],['P or Esc','pause'],['F11','full screen on or off']];
function openControls(back){ui.back=back;setState('controls')}
SCREENS.controls={
  step(){tick++;if(OK()||ESC()){sfx.menu();setState(ui.back)}},
  draw(){drawBG('forest',tick*.4);overlay(.62);txt('CONTROLS',W/2,46,26,'#f0d48a');
    CONTROLS.forEach((c,i)=>{txt(c[0],W/2-62,76+i*18.5,12.5,'#ffd96b','right');txt(c[1],W/2-44,76+i*18.5,12.5,'#f3eee2','left',false)});
    txt('Strikes and arrows go upward by themselves when the enemy is above you.',W/2,322,10.5,'#bdb6a8','center',false);txt('Enter: back',W/2,344,11,'#ffd96b')}
};
// ── Pause
const pauseMenu=()=>[['Resume',()=>setState('play')],['Controls',()=>openControls('pause')],['Letters ('+G.letters.length+' of '+Object.keys(LETTERS).length+')',()=>{ui.lett={};setState('letters')}],[soundLabel(),toggleSound],['Save and go to the main menu',()=>{ui.main={};setState('menu')}]];
SCREENS.pause={
  step(){ui.pause=stateT===1?{}:ui.pause||{};if(stateT>1&&(ESC()||hit.KeyP)){setState('play');return}menuStep(ui.pause,pauseMenu())},
  draw(){drawPlay();overlay(.68);txt('PAUSED',W/2,108,34,'#ffd96b');menuDraw(ui.pause||{},pauseMenu(),156,26);txt('The game is saved at the start of every stage.',W/2,306,10.5,'#bdb6a8','center',false)}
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
    const t=wrap(l.x,320,14.5);t.forEach((s,i)=>{g.font='italic 14.5px Georgia,serif';g.fillText(s,0,-42+i*21)});
    circ(0,88,9,'#b3202c');circ(0,88,5.5,'#8a1420');g.restore();
    txt('Letter '+G.letters.length+' of '+Object.keys(LETTERS).length+'     Enter: put it away',W/2,318,11,'#ffd96b')}
};
// ── Chapter card
SCREENS.card={
  step(){tick++;if(stateT>15&&OK())say(L.start,()=>setState('play'))},
  draw(){drawBG(L.theme,300+stateT*.4);overlay(.6);txt(L.label,W/2,138,14,'#d8d2c4');txt(L.name,W/2,176,34,'#f0d48a');rect(W/2-90,192,180,1,'#8a7440');if((stateT>>5)%2)txt('Press Enter',W/2,250,13,'#ffd96b')}
};
// ── Dialogue. backdrop: optional function that replaces the world behind the text
function startTalk(lines,done,backdrop){ui.talk={lines,i:0,c:0,done,backdrop};setState('talk')}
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
    for(const q in d.gift){p[q]+=d.gift[q];got.push(q==='gold'?d.gift[q]+' gold':q==='potions'?(d.gift[q]>1?d.gift[q]+' healing potions':'a healing potion'):q==='lives'?'an extra life':q)}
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
    for(const id of fresh)G.flags['sold:'+id]=1;const pay=fresh.length*35;G.ps[0].gold+=pay;sfx.coin();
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
      else{p.gold-=c;q.buy(p);s.msg='Sold! '+q.n+'.';sfx.coin();sfx.pick()}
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
const priceOf=(q,p)=>typeof q.price==='function'?q.price(p):q.price;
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
      if(a.v>b.v){p.gold+=bet*2;s.msg='You win '+bet+' gold with '+a.n+'!';sfx.pick();sfx.coin()}else if(a.v<b.v){s.msg='You lose. '+s.n.d.name.split(' ')[0]+' has '+b.n+'.';sfx.hurt()}else{p.gold+=bet;s.msg='A draw. You get your bet back.'}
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
      if(OK()){const won=s.pos[s.pea]===s.sel,b=BETS[s.bet];if(won){p.gold+=b*2;s.streak++;s.msg='Sharp eyes! You win '+b+' gold.';sfx.pick();sfx.coin()}else{s.streak=0;s.msg='Empty! The pea was somewhere else.';sfx.hurt()}s.phase='open';s.t=75}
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
const ENDINGS={
  break:{label:'Break the Oath',hint:'Everyone is free. Everyone goes.',talk:'end_break',title:'THE OATH IS BROKEN',scene:'dawn'},
  crown:{label:'Take the Crown',hint:'Nobody has to leave. Not ever.',talk:'end_crown',title:'LONG LIVE THE BLACK KING',scene:'crown'}
};
function openChoice(){ui.choice={i:0};setState('choice')}
SCREENS.choice={
  step(){tick++;const k=Object.keys(ENDINGS);if(LEFT()||RIGHT()){ui.choice.i^=1;sfx.menu()}
    if(OK()&&stateT>30){const e=ENDINGS[k[ui.choice.i]];ui.ending=e;sfx.boom();
      const end=()=>{saveBest();store.del('save');setState('win')};
      startTalk(TALK[e.talk],()=>G.letters.length>=Object.keys(LETTERS).length?startTalk(TALK.secret,end,()=>scene('snow')):end(),()=>scene(e.scene))}},
  draw(){drawPlay(true);overlay(.7);txt('THE CROWN IS IN YOUR HANDS',W/2,92,24,'#f0d48a');
    g.save();g.translate(W/2,150);g.scale(2.4,2.4);poly('#5a5560',-14,8,-16,-10,-7,0,0,-14,7,0,16,-10,14,8);line('#ff3a4a',1,-3,8,0,0,-2,-5);g.restore();
    Object.values(ENDINGS).forEach((e,i)=>{const on=ui.choice.i===i,x=W/2+(i?130:-130);panel(x-115,202,230,66,on?'#ffd96b':'#4a4452');txt(e.label,x,231,17,on?'#ffd96b':'#bdb6a8');txt(e.hint,x,252,11,on?'#f3eee2':'#7d7886','center',false)});
    txt('Left / Right: choose     Enter: decide',W/2,304,11,'#bdb6a8')}
};
function scene(k){
  if(k==='crown'){drawBG('throne',200+tick*.1);rect(0,300,W,60,'#15080b');poly('#2a1216',250,300,262,120,320,84,378,120,390,300);rect(270,236,100,64,'#1d0c10');
    g.save();g.translate(320,300);g.scale(2.3,2.3);drawKnight({ph:0,vx:0,at:0,st:'idle',pal:['#4a4652','#25212c','#7c1426'],crown:true},true);g.restore();return}
  const snow=k==='snow',q=g.createLinearGradient(0,0,0,H);(snow?['#8fa8c0','#c9d8e4','#f0f4f8']:['#5a7fb0','#f0b27a','#ffe3a8']).forEach((c,i)=>q.addColorStop(i/2,c));g.fillStyle=q;g.fillRect(0,0,W,H);
  if(!snow){const y=210-Math.min(70,stateT*.15);circ(320,y,60,'rgba(255,240,190,.35)');circ(320,y,34,'#fff3c4')}
  for(let i=0;i<8;i++)poly(snow?'#a9bccd':'#8a7a96',i*95-70,300,i*95+10,190+hash(i)*50,i*95+95,300);
  rect(0,296,W,70,snow?'#eef4f8':'#6f8f4a');
  if(snow){for(const [x,s,c] of [[270,1.9,CEDRIC],[372,1.25,{skin:'#f0c8a0',coat:'#9c2330',trim:'#cdd6e0',hair:'#8a5a34',small:true}]]){g.save();g.translate(x,306);g.scale(x>320?-s:s,s);drawPerson(c,x);g.restore()}weather('snow',0)}
  else{g.save();g.translate(180,306);g.scale(1.8,1.8);drawHero(mock);g.restore();for(let i=0;i<14;i++){g.globalAlpha=.5+.4*Math.sin(tick*.05+i);circ(300+hash(i)*300,280-((tick*.4+hash(i+9)*200)%220),2.4,'#fff6d0')}g.globalAlpha=1}
}
SCREENS.win={
  step(){tick++;if(stateT>60&&OK()){ui.main={};setState('menu')}},
  draw(){const e=ui.ending||ENDINGS.break,n=Object.keys(LETTERS).length;scene(e.scene);overlay(.55);txt(e.title,W/2,104,32,'#ffd96b');
    txt('Score: '+G.score,W/2,154,17,'#f3eee2');txt('Enemies defeated: '+G.kills,W/2,180,14,'#d8d2c4');txt('Letters found: '+G.letters.length+' of '+n,W/2,202,14,'#d8d2c4');
    if(G.letters.length<n)txt('Find every letter to see one more scene.',W/2,230,12,'#bfe6ff','center',false);
    txt('There is another ending.',W/2,250,12,'#bfe6ff','center',false);txt('Press Enter for the menu',W/2,304,13,'#ffd96b')}
};
SCREENS.over={
  step(){if(stateT>30){if(hit.Enter||hit.NumpadEnter)retry();else if(ESC()){ui.main={};setState('menu')}}},
  draw(){drawPlay();overlay(.68);txt('YOU HAVE FALLEN',W/2,148,36,'#e2485a');txt('Score: '+G.score,W/2,180,16,'#ffe9a8');txt('Enter: try this stage again     Esc: main menu',W/2,212,13,'#f3eee2')}
};
// ── The game itself
SCREENS.play={step(){if(hit.KeyP||hit.Escape)setState('pause');else updPlay()},draw(){drawPlay()}};
function drawPlay(noHud){
  drawBG(L.theme,cam);
  g.save();g.translate(-cam+(shake?rnd(-shake,shake)*.5:0),shake?rnd(-shake,shake)*.5:0);
  drawWorld();for(const n of npcs)if(n.x>cam-80&&n.x<cam+W+80)drawNpc(n);
  if(L.town)drawSign(L.len-52);
  for(const i of items)if(i.x>cam-30&&i.x<cam+W+30)drawItem(i);
  for(const e of ens)drawEnemy(e);
  for(const p of G.ps)drawHero(p);
  if(G.seen.village_start&&L.id!=='market')drawWisp();
  for(const s of shots)drawShot(s);for(const b of bad)drawBad(b);
  for(const q of parts){g.globalAlpha=clamp(q.t/q.m*1.4,0,1);circ(q.x,q.y,q.r,q.c)}g.globalAlpha=1;
  for(const q of texts){g.globalAlpha=clamp(q.t/25,0,1);txt(q.s,clamp(q.x,cam+90,cam+W-90),q.y,11,q.c)}g.globalAlpha=1;
  const n=state==='play'&&nearNpc();if(n)txt('Enter: talk to '+n.d.name,clamp(n.x,cam+90,cam+W-90),n.y-(n.d.look.stall?92:56),11,'#ffe9a8');
  g.restore();if(!noHud)hud();
}
// Elena follows the hero as a small light
function drawWisp(){const p=G.ps[0];if(p.dead||p.out)return;const x=p.x-p.face*24+Math.sin(tick*.05)*5,y=p.y-46+Math.sin(tick*.08)*4;circ(x,y,9,'rgba(170,220,255,.18)');circ(x,y,4.5,'rgba(200,235,255,.5)');circ(x,y,2,'#fff')}
function drawSign(x){rect(x,240,4,60,'#4a3020');poly('#8a5f38',x-30,238,x+24,238,x+36,250,x+24,262,x-30,262);txt('ONWARD',x-1,254,10,'#ffe9a8')}
function hud(){
  const p=G.ps[0];
  for(let i=0;i<p.maxH;i++)heart(18+i*16,17,1.15,i<p.hearts&&!p.dead?'#e8374a':'rgba(0,0,0,.55)');
  txt('×'+p.lives,p.maxH*16+20,21,11,'#fff','left');
  txt(SW[p.mel].n+(p.sharp?' +'+p.sharp:''),12,39,11,SW[p.mel].c,'left');
  if(p.ar>0)txt(BOWS[p.bow].n+': '+p.ar+' arrows',12,53,10,BOWS[p.bow].c,'left');
  txt(String(G.score).padStart(6,'0'),W-12,18,13,'#ffe9a8','right');
  circ(W-17,31,5,'#8a5a14');circ(W-17,31,3.8,'#ffd24a');txt(p.gold+'',W-27,35,12,'#ffd24a','right');
  // attack bar
  if(!L.town)[...ATTACKS,'u'].forEach((c,i)=>{
    const x=8+i*21,y=H-25,ok=c==='t'?p.ar>0:c==='r'?p.rcd<=0:c==='y'?p.rage>=100:c==='u'?p.potions>0:true,f=c==='r'?1-p.rcd/150:c==='y'?p.rage/100:ok?1:0;
    rect(x,y,19,19,'rgba(8,6,12,.82)');rect(x,y+19-19*f,19,19*f,c==='y'?(ok&&(tick>>3)%2?'#ffb03a':'#8a3a1c'):c==='u'?'#8a2a48':ok?'#4d5a78':'#333845');
    if(p.atk&&p.atk.k===c)rect(x,y,19,19,'#d6ad4a');
    txt(c.toUpperCase(),x+9.5,y+13.5,11,ok?'#fff':'#8d8d95');if(c==='u'&&p.potions)txt(p.potions+'',x+17,y+2,8,'#ffd0da');
  });
  if(boss&&!clearT){const w=340,x=(W-w)/2+20;rect(x-2,H-19,w+4,11,'#000');rect(x,H-17,w,7,'#3a1015');rect(x,H-17,w*Math.max(0,boss.hp/boss.max),7,'#d8303f');txt(EN[boss.t].name,x+w/2,H-23,10,'#ffd9b0')}
  if(bossIntro>0&&(bossIntro>>3)%2)txt('⚔  BEWARE  ⚔',W/2,130,26,'#ff5a45');
  if(clearT>40)txt('VICTORY!',W/2,150,40,'#ffd96b');
}
