'use strict';
// ───────────────────────── Extra enemies and bosses: behaviour and pictures ─────────────────────────
// To add one: stats in data/enemies.js, behaviour in AI or BOSS_AI, picture in DRAW, then use its id in data/stages.js.
const BOSS_Y={witch:225,shade:275}; // hover height while a flying boss arrives (150 by default)
function spike(x,delay){if(groundAt(x))bad.push({x,y:GY,vx:0,vy:0,g:0,kind:'spike',r:11,on:18,t:18+delay})}
function dropBell(x){bad.push({x,y:58,vx:0,vy:0,g:.3,kind:'bell',r:18,t:200,wait:42});sfx.bell()}
function ring(x,y,n,s,kind,a0=0){for(let i=0;i<n;i++){const a=a0+i/n*TAU;eshot(x,y,Math.cos(a)*s,Math.sin(a)*s,kind)}}
const onEdge=(e,d)=>!plats.some(q=>e.x+e.face*d>q.x&&e.x+e.face*d<q.x+q.w&&Math.abs(q.y-e.y)<2);

// Drowned villager: slow, tough, never stops
AI.drowned=(e,p,dx,ad,dir,v)=>{
  if(e.turn>0)e.turn--;else if(e.on&&e.age%50===1)e.face=dir;
  e.vx=e.face*.62*v;e.ph+=.07;
  if(e.on&&onEdge(e,14)){e.vx=0;e.face*=-1;e.turn=rnd(90,200)|0}
  phys(e);
};
DRAW.drowned=e=>{
  const s=Math.sin(e.ph*2)*5,c='#4f8478',d='#2f5a55';
  line(d,4,-2,-14,-s,0);line(c,4,2,-14,s,0);
  poly('#5d5a48',-7,-28,6,-28,8,-10,3,-13,0,-8,-4,-12,-8,-9);poly('#46443a',-7,-28,-2,-28,-3,-11,-8,-9);
  circ(1,-32,6,c);poly('#28453c',-6,-34,-4,-40,4,-40,7,-34,3,-36,-3,-31,-7,-26);circ(4,-32,1.5,'#d8ffe8');rect(2,-28.5,4,1.2,'#1c3530');
  line(c,3.4,0,-24,12,-23+Math.sin(e.ph*3)*2);line(d,3.4,-2,-23,10,-19+Math.cos(e.ph*3)*2);
  line('#3f7a52',1.4,-5,-28,-7,-20,-5,-14);circ(-3+s*.3,-6,1,'#9fe0d0');
};
// Lancer: lines up, then charges in a straight line
AI.lancer=(e,p,dx,ad,dir,v)=>{
  if(e.at>0){
    e.at--;
    if(e.at>34)e.vx=0;
    else{e.vx=onEdge(e,18)?0:e.face*4.3*(.6+.4*v);e.ph+=.3;if(!e.vx)e.at=0}
    if(e.at===0){e.cd=80/v|0;e.vx=0}
  }else{
    if(e.turn>0)e.turn--;else if(e.age%30===1)e.face=dir;
    const edge=onEdge(e,16);if(edge&&e.on&&!e.turn){e.face*=-1;e.turn=rnd(80,170)|0}
    e.vx=edge?0:e.face*.7*v;e.ph+=.1;
    if(e.cd>0)e.cd--;else if(ad<190&&ad>30&&Math.abs(p.y-e.y)<50&&onScreen(e)){e.face=dir;e.turn=0;e.at=34+(26/v|0);text(e.x,e.y-48,'!','#ff6a4a')}
  }
  phys(e);
};
DRAW.lancer=e=>{
  const a='#8fb4cc',d='#4f7089',ch=e.at>0;
  legs(e.ph,Math.abs(e.vx)>.1,a,d);
  poly(a,-7,-29,7,-29,7,-12,-6,-12);poly(d,-7,-29,-2,-29,-3,-12,-6,-12);poly('#e8f2f8',0,-27,5,-27,4,-9,1,-12);
  circ(0,-34,6,a);poly(d,2,-37,10,-32,2,-30);rect(0,-35,7,1.8,'#08131c');line('#e8f2f8',3,-1,-40,-8,-42,-12,-36);
  g.save();g.translate(3,-22);g.rotate(ch?0:-.75);rect(-12,-1.2,42,2.4,'#6b4526');poly('#eafaff',29,-3.5,42,0,29,3.5);line(a,4,-3,0,5,0);g.restore();
};

// More moves: MOVES.id=(e,p,dx,dir,rage,done,A0,A1), MOVE_T.id: how long it takes. See js/names.js
const MOVES={},MOVE_T={};
// ── Bosses that fight on foot. Their moves are listed in EN[..].duel. Every fourth time they need to catch their breath.
BOSS_AI.duel=(e,p,dx,ad,dir,rage,A0,A1)=>{
  const D=EN[e.t],duel=D.duel,c=t=>go(e,'idle',t||(rage?34:56)*(D.slow||1));
  switch(e.st){
    case'idle':e.face=dir;e.vx=ad>60?dir*1.35*bpace():0;if(e.vx)e.ph+=.16;
      if(e.tm<=0){e.n=(e.n||0)+1;let m=duel[Math.random()*duel.length|0];if(m===e.lm)m=duel[Math.random()*duel.length|0];e.lm=m;
        if(e.n%4===0&&!D.endless){go(e,'tired',rage?80:110);text(e.x,e.y-e.h-12,'OUT OF BREATH! STRIKE!','#9dff8a')}
        else if(m==='dash')go(e,'wind',rage?26:36);
        else if(m==='bats'){go(e,'bats',150);e.face=dir;sfx.roar();burst(e.x,e.y-26,24,['#1a1420','#5a1020','#8d8790'],4);text(e.x,e.y-e.h-12,'BATS! DUCK!','#ff6a4a')}
        else if(m==='leap'){e.vy=-8.5;e.y-=1;e.vx=clamp(dx/47,-4.5,4.5);go(e,'air',999);sfx.jump();if(D.roar)text(e.x,e.y-e.h-12,D.roar,'#ffd96b')}
        else go(e,m,{wave:rage?64:50,knives:rage?70:56,volley:60,orbs:56,spikes:80,call:44,fade:54,ship:86,dance:rage?120:92,bells:100,cut:22,guard:rage?62:76,banner:120}[m]||MOVE_T[m])}break;
    default:if(MOVES[e.st]){e.vx=0;MOVES[e.st](e,p,dx,dir,rage,c,A0,A1)}break;
    case'rise':e.vx=0;if(e.tm%6===0)parts.push({x:e.x+rnd(-12,12),y:e.y,vx:0,vy:-2,g:-.02,t:40,m:40,r:3.4,c:'#ffb04a'});if(e.tm<=0)c();break;
    // two quick cuts, one after the other, the second one in the direction of the hero
    case'cut':e.vx=0;if(e.tm>4)e.face=dir;if(e.tm<=0){e.cuts=(e.cuts||0)+1;go(e,'slice',15);sfx.sword()}break;
    case'slice':e.vx=e.face*7.4*(.6+.4*bpace());e.ph+=.3;if(e.tm<=0||e.x<=A0||e.x>=A1){e.vx=0;if(e.cuts<(rage?3:2))go(e,'cut',13);else{e.cuts=0;c()}}break;
    // waits without moving. Strike him now, and he answers
    case'guard':e.vx=0;e.face=dir;if(e.tm<=0){const hot=e.hot;e.hot=e.gd=0;if(hot){eshot(e.x+e.face*24,e.y-20,e.face*4.6,0,'wave',0,9);go(e,'cut',8)}else go(e,'tired',rage?46:64)}break;
    // her banner heals her while it stands. One strike is enough to stop it
    case'banner':e.vx=0;if(e.tm===118){e.bh=e.hp;text(e.x,e.y-e.h-12,'THE BANNER HEALS HER!','#ffe9a0')}if(e.hp<e.bh-.5){text(e.x,e.y-e.h-12,'The banner falls','#9dff8a');c();break}if(e.tm<100){e.hp=e.bh=Math.min(e.max,e.hp+e.max*.0009);if(e.tm%8===0)parts.push({x:e.x+rnd(-14,14),y:e.y-rnd(0,40),vx:0,vy:-1,g:0,t:26,m:26,r:2.4,c:'#ffe9a0'})}if(e.tm<=0)c();break;
    // a cloud of bats crosses the arena at the height of a head: duck
    case'bats':e.vx=0;e.y+=((e.tm>120?GY-70:GY-24)-e.y)*.16;e.vy=0;if(e.tm<112){e.x+=e.face*(rage?5.2:4.4);if(e.x<=A0-10||e.x>=A1+10)e.tm=0}if(e.tm<=0){e.x=clamp(e.x,A0,A1);burst(e.x,e.y-26,20,['#1a1420','#5a1020'],4);c()}break;
    case'tired':e.vx=0;if(e.tm<=0)c();break;
    case'wind':e.vx=0;e.face=dir;if(e.tm<=0){go(e,'dash',40);sfx.sword()}break;
    case'dash':e.vx=e.face*6*(.55+.45*bpace());e.ph+=.3;if(e.tm<=0||e.x<=A0||e.x>=A1){e.vx=0;c()}break;
    case'air':if(e.on){e.vx=0;shake=7;sfx.boom();for(const s of[-1,1])eshot(e.x+s*18,e.y-7,s*3.2,0,'shock',0,8);c()}break;
    case'wave':e.vx=0;e.face=dir;if(e.tm===30||(rage&&e.tm===8)){eshot(e.x+e.face*26,Math.random()<.5?e.y-10:e.y-32,e.face*4.3,0,'wave',0,9);sfx.sword()}if(e.tm<=0)c();break;
    case'knives':e.vx=0;e.face=dir;if(e.tm%20===10){aimed(e,e.x+e.face*14,e.y-26,3.4*bpace(),'arrow');sfx.sword()}if(e.tm<=0)c();break;
    case'volley':e.vx=0;e.face=dir;if(e.tm===26){for(const s of[-.3,0,.3])aimed(e,e.x+e.face*14,e.y-28,3.3,'arrow',s);sfx.shoot()}if(e.tm<=0)c();break;
    // vanishes in a white cloud, comes back behind the hero and winds up before striking
    case'fade':e.vx=0;if(e.tm===53||e.tm===26)burst(e.x,e.y-28,16,['#ffffff','#e8edf4','#c9d4e2'],3);if(e.tm===27){e.x=clamp(p.x-p.face*78,A0,A1);sfx.jump()}e.face=dir;if(e.tm<=0){go(e,'wind',rage?26:34)}break;
    // three or four hops, each one sends a wave to both sides
    case'dance':e.face=dir;if(e.on){if(e.hop){e.hop=0;shake=6;sfx.bell();for(const s of[-1,1])eshot(e.x+s*18,e.y-7,s*2.9,0,'shock',0,8)}e.vx=0;if(e.tm<=0)c();else if(e.tm%30<2&&e.tm>8){e.vy=-4.6;e.y-=1;e.hop=1;e.vx=clamp(dx/40,-1.5,1.5)}}break;
    case'bells':e.vx=0;if(e.tm%30===5)dropBell(clamp(p.x+p.vx*14,cam+30,cam+W-30));if(e.tm<=0)c();break;
    // the steamship comes from the side that is further from the hero: jump over it
    case'ship':e.vx=0;e.face=dir;if(e.tm===84){const s=p.x>cam+W/2?1:-1;tone(196,.7,'sawtooth',.14);tone(147,.7,'sawtooth',.12);text(e.x,e.y-e.h-12,'THE RADETZKY! JUMP!','#ff6a4a');bad.push({x:s>0?cam-28:cam+W+28,y:GY-14,vx:s*(rage?3.9:3.3),vy:0,g:0,kind:'ship',r:20,t:270,wait:34})}if(e.tm<=0)c();break;
    case'orbs':e.vx=0;e.face=dir;if(e.tm===28||(rage&&e.tm===8)){for(const s of[-.45,-.15,.15,.45])aimed(e,e.x,e.y-46,2.5,'orb',s);tone(600,.3,'sine',.15,220)}if(e.tm<=0)c();break;
    case'spikes':e.vx=0;if(e.tm%26===10){for(const s of rage?[-55,0,55]:[-28,28])spike(clamp(p.x+p.vx*12+s,cam+20,cam+W-20),52);sfx.axe()}if(e.tm<=0)c();break;
    case'call':e.vx=0;if(e.tm===20&&D.adds&&ens.length<3){sfx.bell();for(const x of rage?[cam+24,cam+W-24]:[e.x>cam+W/2?cam+24:cam+W-24]){const a=spawn(D.adds[Math.random()*D.adds.length|0],x,GY);a.hp=a.max=a.hp*.5}}if(e.tm<=0)c();break;
  }
  if(e.st!=='bats')phys(e);
};
// It cannot be beaten. Whoever holds Down for a while kneels, and the dream is over
BOSS_AI.oath=(e,p,dx,ad,dir,rage,A0,A1)=>{
  if(clearT){e.vx=0;e.st='idle';return}
  if(p.crouch&&p.on&&e.age>150){e.kn=(e.kn||0)+1;e.vx=0;go(e,'idle',40);if(e.kn%12===0)bad.length=0;if(e.kn%30===1)sfx.bell();if(e.kn>100){clearT=1;bad.length=0;ens=ens.filter(q=>q===e);shake=10;sfx.boom()}phys(e);return}
  e.kn=0;if(e.age>420&&e.age%200===20)text(e.x,e.y-e.h-14,'KNEEL. (HOLD DOWN)','#ff8a9a');
  BOSS_AI.duel(e,p,dx,ad,dir,rage,A0,A1);
};

// ── The Bell Witch
BOSS_AI.witch=(e,p,dx,ad,dir,rage)=>{
  const c=()=>go(e,'idle',rage?45:75);
  e.face=dir;e.ph+=.06;
  if(e.st==='land')e.y+=(GY-e.y)*.08;
  else{const tx=clamp(p.x+(e.x>p.x?1:-1)*150,cam+50,cam+W-50);e.x+=clamp((tx-e.x)*.02,-1.5,1.5);e.y+=(222+Math.sin(e.age*.05)*14-e.y)*.08}
  switch(e.st){
    case'idle':if(e.tm<=0){const r=Math.random();e.n=(e.n||0)+1;
      if(e.n%3===0){go(e,'land',rage?140:180);text(e.x,e.y-60,'SHE IS OUT OF BREATH! STRIKE!','#9dff8a')}
      else if(r<.45)go(e,'bells',rage?130:100);else if(r<.8)go(e,'orbs',60);else go(e,'call',40)}break;
    case'bells':if(e.tm%30===5)dropBell(clamp(p.x+p.vx*14,cam+30,cam+W-30));if(e.tm<=0)c();break;
    case'orbs':if(e.tm===30||(rage&&e.tm===8)){for(const s of[-.45,-.15,.15,.45])aimed(e,e.x+e.face*14,e.y-34,2.3,'orb',s);tone(700,.3,'sine',.15,250)}if(e.tm<=0)c();break;
    case'call':if(e.tm===20&&ens.length<4){sfx.bell();for(const x of[cam+30,cam+W-30]){spawn('drowned',x,GY);burst(x,GY,10,['#9fe0d0','#4f8c86'],3)}}if(e.tm<=0)c();break;
    case'land':if(e.tm<=0)c();break;
  }
};
DRAW.witch=e=>{
  const c='#2f5048',d='#1b332f',s=Math.sin(tick*.1)*3;
  poly(c,-7,-38,7,-38,13,-10,17+s,2,8,-3,2,4,-5,-3,-14+s,3,-12,-12);poly(d,-7,-38,0,-38,-3,-3,-14+s,3,-12,-12);
  poly('#8fb0a0',-8,-41,-11,-24+s,-6,-30,-5,-44,6,-45,8,-38);circ(1,-42,6.5,'#a9cbb8');circ(4,-42.5,1.6,'#ffe66b');poly('#a9cbb8',6,-42,11,-39,6,-39);rect(2,-38,5,1.2,'#23302b');
  poly(d,-10,-45,-3,-48,2,-64+s*.5,6,-48,12,-46);
  line(c,4,3,-32,14,-34);line('#6e5320',2,14,-50,14,-10);
  g.save();g.translate(14,-52);g.rotate(Math.sin(tick*(e.st==='bells'?.5:.08))*.5);poly('#c89a3c',-8,12,-5,0,5,0,8,12);rect(-9,11,18,3,'#e6c15a');circ(0,16,2.4,'#3a2c10');g.restore();
};

// ── King Mordren, first form
const MORDREN_PAL=['#3a3440','#1d1924','#5a1030'];
BOSS_AI.mordren=(e,p,dx,ad,dir,rage,A0,A1)=>{
  e.pal=MORDREN_PAL;e.crown=true;
  const c=t=>go(e,'idle',t||(rage?32:52));
  switch(e.st){
    case'idle':e.hidden=false;e.face=dir;e.vx=ad>70?dir*1.4:0;if(e.vx)e.ph+=.16;
      if(e.tm<=0){const r=Math.random();if(r<.28)go(e,'wind',rage?24:32);else if(r<.52)go(e,'wave',rage?66:50);else if(r<.74)go(e,'orbs',54);else go(e,'vanish',62)}break;
    case'wind':e.vx=0;e.face=dir;if(e.tm<=0){go(e,'dash',42);sfx.sword()}break;
    case'dash':e.vx=e.face*6.6;e.ph+=.3;if(e.age%3===0)parts.push({x:e.x,y:e.y-26,vx:0,vy:0,g:0,t:14,m:14,r:9,c:'#5a1030'});if(e.tm<=0||e.x<=A0||e.x>=A1){e.vx=0;c()}break;
    case'wave':e.vx=0;e.face=dir;if(e.tm===30||(rage&&e.tm===8)){const low=Math.random()<.5;eshot(e.x+e.face*26,low?e.y-10:e.y-32,e.face*4.5,0,'wave',0,9);sfx.sword()}if(e.tm<=0)c();break;
    case'orbs':e.vx=0;if(e.tm===26){for(const s of[-.6,-.3,0,.3,.6])aimed(e,e.x,e.y-50,2.5,'orb',s);tone(500,.4,'sine',.16,160)}if(e.tm<=0)c();break;
    case'vanish':e.vx=0;if(e.tm===45){e.hidden=true;burst(e.x,e.y-25,20,['#5a1030','#e6c15a'],4)}
      if(e.tm===20){e.x=clamp(p.x-p.face*85,A0,A1);burst(e.x,e.y-25,20,['#5a1030','#e6c15a'],4)}
      if(e.tm<=0){e.hidden=false;e.face=dir;go(e,'wind',20)}break;
  }
  phys(e);
};
DRAW.mordren=e=>{e.pal=MORDREN_PAL;e.crown=true;g.scale(1.5,1.5);drawKnight(e,true)};

// ── The Black Oath itself
BOSS_AI.shade=(e,p,dx,ad,dir,rage,A0,A1)=>{
  const side=e.side||1,hx=side>0?A1-25:A0+25,c=()=>go(e,'idle',rage?40:65);
  e.face=dir;e.ph+=.05;e.x+=(hx-e.x)*.05;e.y+=((e.st==='land'?GY:270+Math.sin(e.age*.04)*10)-e.y)*.08;
  switch(e.st){
    case'idle':if(e.tm<=0){const r=Math.random();e.n=(e.n||0)+1;
      if(e.n%3===0){go(e,'land',rage?150:185);text(e.x-side*20,e.y-108,'ITS HEART IS OPEN! STRIKE!','#9dff8a')}
      else if(r<.34)go(e,'sweep',100);else if(r<.64)go(e,'ring',rage?80:56);else if(r<.82)go(e,'call',40);else{e.side=-side;go(e,'cross',70);burst(e.x,e.y-50,30,['#5a1030','#222','#ff3a4a'],5)}}break;
    case'sweep':if(e.tm===88)for(let i=1;i<16;i++)spike(e.x+e.face*(30+i*36),30+i*7);if(e.tm<=0)c();break;
    case'ring':if(e.tm===30||(rage&&e.tm===5)){ring(e.x,e.y-55,rage?11:9,2.3,'orb',Math.random());tone(300,.5,'sine',.2,90)}if(e.tm<=0)c();break;
    case'call':if(e.tm===20&&ens.length<4)for(const x of[cam+W*.35,cam+W*.65]){spawn(rage?'knight':'skel',x,GY);burst(x,GY,12,['#5a1030','#222'],3)}if(e.tm<=0)c();break;
    case'cross':e.hidden=e.tm>14;if(e.tm===14)burst(e.x,e.y-50,30,['#5a1030','#222','#ff3a4a'],5);if(e.tm<=0){e.hidden=false;c()}break;
    case'land':if(e.tm<=0)c();break;
  }
};
DRAW.shade=e=>{
  const s=Math.sin(tick*.07)*5,open=e.st==='land',c='#1a0d18',d='#0d060d';
  poly(d,-34,-58,-48,-20+s,-40,4,-26,-6,-14,6,0,-4,14,6,26,-6,40,4,46,-22-s,34,-58);
  poly(c,-36,-64,-16,-80,16,-80,36,-64,28,-20,12,-6,-12,-6,-28,-20);
  line(c,11,30,-60,50,-40+s,46,-20);line(c,11,-30,-60,-48,-38-s,-42,-18);for(const x of[-42,46])for(const k of[-6,0,6])line('#3a1626',2.6,x,-19,x+k,-8);
  circ(0,-86,14,c);poly('#8a6a2a',-14,-94,-16,-114,-7,-103,0,-118,7,-103,16,-114,14,-94);poly('#e6c15a',-11,-95,-12,-107,-5,-100,0,-111,5,-100,12,-107,11,-95);
  circ(-1,-87,2.6,'#ff3a4a');circ(8,-87,2.6,'#ff3a4a');
  const r=(open?12:6)+Math.sin(tick*.2)*2;circ(0,-48,r+7,'rgba(255,60,80,'+(open?.4:.18)+')');circ(0,-48,r,open?'#ff5a6a':'#7a1a2c');if(open)circ(0,-48,r*.5,'#ffe0d0');
};
