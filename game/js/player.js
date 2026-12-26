'use strict';
// ───────────────────────── Player ─────────────────────────
function pbox(p){return{x0:p.x-6,x1:p.x+6,y0:p.y-(p.crouch?18:34),y1:p.y}}
// src: the enemy or the projectile that hits. Returns true when the blow was parried
const PARRY=9; // frames after the start of a quick strike
const EASY=6;  // the same for a hero whom Musashi has not taught yet. In the Arena only some fighters can parry
function parried(p,src){
  if(!src||UNBLOCKABLE.has(src.kind)||!p.atk||p.atk.k!=='q'||p.atk.down||!p.atk.ok||p.atk.f>(p.parry?PARRY:L.arena&&!p.own?-1:EASY)+(perk(p,'calm')?5:0))return false;
  p.inv=Math.max(p.inv,34);p.rage=Math.min(100,p.rage+15);bladeParry(p);sfx.clang();tone(880,.18,'triangle',.14,1320);shake=Math.max(shake,5);freeze=L.arena&&G.ps.length>1?0:5;
  burst(p.x+p.face*16,p.y-24,18,['#fff','#ffe9a8','#8fdcff'],4);text(p.x,p.y-52,'PARRY!','#8fdcff');
  if(src.pl||src.maxH)(src.pl||src).stun=40;
  else if(src.kind)shots.push({x:src.x,y:src.y,vx:-Math.sign(src.vx||p.face)*8,vy:0,g:0,k:'arrow',d:bladeDmg(p),t:60,hits:new Set()});
  else if(src.boss){if(EN[src.t].duel&&!EN[src.t].endless&&src.on){src.vx=0;go(src,'tired',52)}}
  else{src.stun=85;src.kb=(Math.sign(src.x-p.x)||1)*4;src.shield=false}
  return true;
}
function hurtPlayer(p,pit,src){
  if(mate&&p===mate){if(mate.inv<=0)hurtMate(mate);return}
  if(p.dead||p.out||(p.inv>0&&!pit)||clearT&&!pit)return;
  if(!pit&&parried(p,src))return true;
  if(!pit&&boss&&EN[boss.t].endless&&p.hearts<=(worn(p,'glass')?2:1)&&p.arm<=0){p.inv=70;p.vy=-3;sfx.hurt();return} // this fight does not end by falling
  // with a single life, and in a level full of traps, a fall costs two hearts, not a whole life
  if(pit&&L.arena){splash(p.x);if(p.taunt>0)p.taunt=0;arenaHit(p)}
  if(pit&&(clearT||(G.camp==='run'||L.arena||L.props)&&p.hearts>2)){if(!clearT){p.hearts-=2;addStat('taken')}sfx.hurt();shake=6;Object.assign(p,{x:safeX(),y:40,vx:0,vy:0,on:false,atk:null,inv:110,roll:0,stuck:0});return}
  shake=Math.max(shake,6);addStat('taken');if(L.arena){arenaHit(p);p.inv=Math.max(p.inv,1);if(p.taunt>0)tauntBroken(p)}
  if(!pit&&named_()&&p.arm<=0&&p.hearts>2){p.hearts--;text(p.x,p.y-60,'Your name is on the stone!','#ff8a5a')}
  if(!pit&&worn(p,'glass')){if(p.arm>1)p.arm--;else if(p.hearts>1)p.hearts--}
  if(!pit&&p.arm>0){p.arm--;sfx.clang();burst(p.x,p.y-20,14,['#cdd6e0','#7f8b9b','#fff'],3);text(p.x,p.y-46,p.arm?'Armour hit':'Armour broken!','#cdd6e0')}
  else{p.hearts=pit?0:p.hearts-1;sfx.hurt();bleed(p.x,p.y-20,-p.face,16);p.hung=0}
  if(!pit)rareHurt(p,src);if(p.hearts<=0&&!pit)lastHelmet(p);
  if(p.hearts<=0&&!pit&&perk(p,'last')&&!p.breath){p.breath=1;p.hearts=1;sfx.bell();text(p.x,p.y-52,'One more breath!','#9dff8a')}
  if(rel(p,'thorn')&&!pit&&!(L.arena&&A.duel&&Math.random()<.65)){const was=actor;actor=p;for(const e of ens.slice())if(!e.gone&&!e.hidden&&!own(e)&&Math.abs(e.x-p.x)<70&&Math.abs(e.y-p.y)<60){damage(e,bladeDmg(p)*2,'fire',Math.sign(e.x-p.x)||1,0);burst(e.x,e.y-18,6,['#7fd069','#fff'],3)}actor=was}
  if(p.hearts<=0&&rel(p,'phoenix')&&(!pit||p.lives<=1)){
    p.relics.splice(p.relics.indexOf('phoenix'),1);p.hearts=Math.min(3,p.maxH);p.inv=160;sfx.boom();burst(p.x,p.y-20,50,['#ff8a2a','#ffd96b','#fff'],6);text(p.x,p.y-50,'The Phoenix Feather burns!','#ffb04a');
    if(pit)Object.assign(p,{x:safeX(),y:40,vx:0,vy:0});return;
  }
  if(p.hearts<=0){p.dead=80;p.lives--;addStat('deaths');bleed(p.x,p.y-18,0,40);p.bow=null;p.ar=0;p.atk=null;burst(p.x,p.y-18,24,['#dfe6ee','#8a97a8','#c33'],4)}
  else{p.inv=90+p.head*18;p.vy=-3.5;p.stuck=0;if(p.atk&&p.atk.down)p.atk=null}
  if(src&&src.t==='dracula'&&src.hp>0&&src.hp<src.max){src.hp=Math.min(src.max,src.hp+src.max*.04);text(src.x,src.y-src.h-10,'He drinks!','#ff5a6a')}
}
function updPlayer(p){
  if(p.out)return;
  if(p.dead){
    p.vine=null;p.wet=0;
    if(--p.dead===0){
      if(p.lives<=0){p.dead=0;p.out=true}
      else Object.assign(p,{x:safeX(),y:40,vx:0,vy:0,hearts:p.maxH,arm:p.body+(p.plate||0),inv:150,on:false,atk:null,flip:0,roll:0,stuck:0,pogo:0});
    }
    return;
  }
  let k=input(p);if(p.tcd>0)p.tcd--;if(L.arena&&keysOf(p).hit.KeyH)startTaunt(p);if(p.taunt>0){tauntStep(p);k={atk:{}}}
  if(p.stun>0){p.stun--;k={atk:{}}}
  if(p.stuck>0){p.stuck--;k={atk:{}}} // the sword is in the ground. A roll pulls it out at once
  if(p.mixed>0)p.mixed--;if(p.mix>0){p.mix--;k={...k,l:k.r,r:k.l}} // after the horo left is right
  if(p.carved>0)p.carved--;const dx=(k.r?1:0)-(k.l?1:0);
  p.crouch=p.on&&(k.d||p.stuck>0);
  if(dx&&(!p.atk||p.atk.f<6&&p.atk.k!=='y'))p.face=dx; // a strike that has just begun still turns
  p.calm=p.atk?0:p.calm+1;if(p.bats>0){p.bats--;p.inv=Math.max(p.inv,8)}
  const slow=p.on&&p.atk&&p.atk.k!=='q'&&p.atk.k!=='r',sp=p.crouch?.9:slow?.6:2.25*(1+.04*p.feet+.012*(p.agi||0)+.1*rel(p,'swift')+(p.wolf>0?.35:0));
  if(p.rest>0&&--p.rest===0)p.twice=0;if(p.pogo>0)p.pogo--;
  if(p.vine){vineStep(p,k);return}if(p.fling>0&&(p.on||--p.fling<=0))p.fling=0;
  if(keysOf(p).hit.Space&&!p.stun)startRoll(p,dx);
  if(p.roll>0){rollStep(p);k.atk={};p.crouch=false}else p.vx+=(dx*sp-p.vx)*(p.fling>0?.05:L.ice&&p.on?.09:.35);
  if(keysOf(p).hit.KeyU&&!p.taunt)drinkPotion(p);
  updAttack(p,k);
  if(p.on)p.dj=1+rel(p,'feather')+worn(p,'cloud');p.coy=p.on?6:p.coy-1;if(p.flip>0)p.flip--;
  if(k.jump){if(p.roll>0)p.roll=0;if(p.atk&&p.atk.down&&p.dj)p.atk=null;
    if(p.crouch&&p.plat&&!p.plat.gr&&!p.plat.solid){p.drop=12;p.on=false;p.coy=0}
    else if(p.coy>0){p.vy=p.light?-8.5:-7.3;p.coy=0;addStat('jumps');sfx.jump();burst(p.x,p.y,4,['#a89'],1.2)}
    else if(p.dj){p.dj--;addStat('jumps');p.vy=-7.8;p.flip=22;tone(330,.16,'square',.07,660);burst(p.x,p.y,9,['#fff','#cde'],2)}
  }
  if(!k.hold&&p.vy<-3&&!p.flip&&!p.pogo)p.vy=-3;
  if(p.light&&k.hold&&p.vy>1.5&&!(p.atk&&p.atk.down))p.vy=1.5; // the Samodiva falls slowly
  if(p.drop>0)p.drop--;
  const pushed=pushOn(p);p.vx+=pushed;phys(p,p.drop>0);if(!p.wall)p.vx-=pushed;keepSafe(p);
  p.x=clamp(p.x,cam+12,cam+W-12);
  if(p.y>H+30){hurtPlayer(p,true);return}
  if(p.on&&Math.abs(p.vx)>.4)p.ph+=p.crouch?.14:.24;else if(p.on)p.ph=0;
  if(p.on){p.flip=0;if(!(p.atk&&p.atk.down))p.dived=null}
  if((rel(p,'quiver')||perk(p,'quiver'))&&tick%240===0&&p.ar<15&&!L.town)giveBow(p,p.bow||'bow',1);
  if(opts.blood&&p.hearts<=1&&p.maxH>1&&tick%26===0)parts.push({x:p.x+rnd(-3,3),y:p.y-16,vx:0,vy:0,g:.17,t:60,m:20,r:1.3,c:'#b0101c',b:1});
  if(p.inv>0)p.inv--;if(p.cd>0)p.cd--;if(p.recoil>0)p.recoil--;
}
function drinkPotion(p){
  if(p.potions<=0){text(p.x,p.y-46,'No potions left','#ccc');return}
  if(p.hearts>=p.maxH){text(p.x,p.y-46,'Already healthy','#ccc');return}
  p.potions--;addStat('potions');p.hearts=Math.min(p.maxH,p.hearts+3);sfx.pick();burst(p.x,p.y-20,14,['#ff6a8a','#ffd0da'],2.5);text(p.x,p.y-46,'+3 hearts','#ff8a8a');
}
// ── Roll (Space) and downward strike (in the air: Down + Q)
const ROLL=22,ROLL_REST=26,DUEL_REST=55; // in a duel the next roll comes later, so nobody can roll all the time
function startRoll(p,dx){
  if(p.taunt>0||!p.on||p.roll>0||p.rest>0&&(p.twice||!perk(p,'roll2'))||p.atk&&p.atk.k==='y')return;
  p.twice=p.rest>0?1:0;  if(dx)p.face=dx;p.roll=ROLL;p.atk=null;p.stuck=0;p.buf=null;noise(.12,.14,1400);burst(p.x-p.face*6,p.y,6,['#a89','#cba'],1.6);rareRoll(p);
}
function rollStep(p){
  rareRolling(p);p.roll--;p.vx=p.face*(p.roll>5?4.5:2.6);p.inv=Math.max(p.inv,2);
  if(p.on&&p.roll%4===0)parts.push({x:p.x-p.face*7,y:p.y-2,vx:-p.face*.4,vy:-.5,g:.02,t:16,m:16,r:2.2,c:'#b9a88c'});
  if(!p.roll)p.rest=L.arena&&A.duel?DUEL_REST:ROLL_REST-(p.agi||0);
}
// The dive: a short breath in the air, then straight down with the point of the sword first
// One dive for every enemy: whoever was hit cannot be hit by another dive (p.dived) until the hero stands on the ground again. Other enemies can
const HANG=6,DIVE=12.5;
const downBox=p=>[p.x,p.y+7,15,20];
const diveDmg=(p,a)=>(1.35+clamp((p.y-a.y0)/150,0,1))*(perk(p,'dive')?1.4:1); // from higher it goes deeper
function diveStep(p,a){
  if(p.on&&a.f>1){landDive(p,a);return}
  if(a.f<=HANG){p.vy=-1.1;p.vx*=.5;if(a.f===HANG){noise(.16,.24,5000);tone(760,.16,'sawtooth',.07,180)}}
  else{p.vy=DIVE;p.vx*=.35;parts.push({x:p.x+rnd(-6,6),y:p.y-rnd(26,40),vx:0,vy:-.6,g:0,t:12,m:12,r:1.5,c:swOf(p).c})}
  if(a.f>2)strike(p,a,ATK.q);
}
function landDive(p,a){
  p.atk=null;p.stuck=L.arena&&A.duel?24:15;p.vx=0;const big=clamp((p.y-a.y0)/120,.35,1);shake=Math.max(shake,4+5*big);sfx.boom();sfx.clang();
  burst(p.x+p.face*5,p.y,10+14*big|0,['#b9a88c','#e8dcc0','#fff',swOf(p).c],2.4+2.4*big);
  for(const s of[-1,1])for(let i=0;i<5;i++)parts.push({x:p.x+s*(8+i*7),y:p.y-2,vx:s*1.6,vy:-.5-i*.1,g:.03,t:20,m:20,r:3-i*.35,c:'#b9a88c'});
  for(const e of ens.slice())if(!e.gone&&!e.hidden&&!e.boss&&!own(e)&&!a.hits.has(e)&&!(p.dived&&p.dived.has(e))&&Math.abs(e.x-p.x)<(34+22*big)*(perk(p,'dive')?1.5:1)&&Math.abs(e.y-p.y)<16){ // the ground shakes for those who stand near
    const d=Math.sign(e.x-p.x)||1;if(e.pl){if(e.pl.inv<=0){e.kb=d*6;e.pl.vy=-3;e.pl.on=false}continue} // another hero is only pushed away
    e.shield=false;damage(e,bladeDmg(p)*.5,'q',d,0);if(!e.gone&&e.k!=='ogre'){e.kb=d*3.4;e.vy=-2.6;e.stun=Math.max(e.stun,30)}}
  bladeDive(p);
}
function bounce(p){
  if(p.atk&&p.atk.down)p.atk=null;p.vy=-7.4;p.pogo=26;p.dj=Math.max(p.dj,1);p.flip=0;p.inv=Math.max(p.inv,14);p.on=false;tone(420,.1,'triangle',.14,760);burst(p.x,p.y+6,8,['#fff','#ffe9a8'],2.6)}
// Sword damage including sharpening
const bladeDmg=p=>(L.arena&&(!p.own||p.even)?ARENA_DMG[p.mel]:swOf(p).d)*(worn(p,'glass')?2:1)*(1+.03*(p.str||0))*bladeBoost(p)*(p.carved>0?1.5:1)*(1+.15*p.sharp)*(1+.07*p.hands)*(1+.2*rel(p,'whet'))*(1+.6*rel(p,'glass'));
const reach=p=>(p.even?36:swOf(p).r)+7*rel(p,'long');
function updAttack(p,k){
  if(L.town||L.calm){p.atk=null;return}
  const dx=(k.r?1:0)-(k.l?1:0);
  for(const c of ATTACKS)if(k.atk[c]){p.buf=c;p.bt=10;
    if(p.atk&&dx&&dx!==p.face&&'qwe'.includes(c)&&p.atk.k!=='y')p.atk=null} // arrow back + strike: turn and hit at once
  if(p.bt>0)p.bt--;else p.buf=null;
  if(p.rcd>0)p.rcd--;
  if(p.atk){
    const a=p.atk,A=ATK[a.k];a.f++;if(a.down){diveStep(p,a);return}
    if(a.k==='e'&&a.f<10&&!a.up)p.vx=p.face*4;
    if(a.f===A.a){bladeSwing(p,a);rareSwing(p,a);
      if(a.k==='w'){sfx.axe();if(p.on&&!a.up){shake=Math.max(shake,3);burst(p.x+p.face*26,p.y,5,['#a98','#dcb'],2)}if(swOf(p).flame)slash(p,p.face,3)}
      if(a.k==='y'){shake=16;sfx.boom();burst(p.x,p.y-10,40,['#ffd96b','#ff8a3a','#fff'],6);const w=p.power||(p.cls==='rebel'?'rise':'');if(w)POWERS[w](p);else{slash(p,1,bladeDmg(p)*3);slash(p,-1,bladeDmg(p)*3)}}
    }
    if(a.f>=A.a&&a.f<=A.b)strike(p,a,A);
    if(a.f>=A.t)p.atk=null;
  }
  if(!p.atk&&p.buf&&p.cd<=0){
    const c=p.buf;p.buf=null;if(dx)p.face=dx;
    if(c==='t'){if(p.ar>0)shoot(p);else{text(p.x,p.y-46,p.bow===null?'You have no bow':'Out of arrows','#ccc');tone(140,.06,'square',.08);p.cd=20}return}
    if(c==='r'&&p.rcd>0)return;
    if(c==='y'){if(p.rage<100){
        if(p.cls!=='black'&&p.power!=='o_harvest'||p.hearts<2){text(p.x,p.y-46,'Land hits to fill your rage','#ccc');p.cd=20;return}
        p.hearts--;bleed(p.x,p.y-20,0,14);text(p.x,p.y-46,'Paid in blood','#ff5a6a')} // the Black Knight may pay with a heart
      else p.rage=0;p.inv=Math.max(p.inv,45);sfx.roar()}
    const down=!p.on&&k.d&&c!=='r'&&c!=='y';
    if(c==='r')p.rcd=rel(p,'storm')?70:150;addStat('swings');
    if(down)p.flip=0;p.atk={k:down?'q':c,f:0,ok:p.calm>=12,down,y0:p.y,up:!down&&c!=='r'&&c!=='y'&&onlyAbove(p),hits:new Set()};if(c!=='w'&&c!=='y'||down)sfx.sword();
  }
}
// Swings go upward by themselves when the only target in reach is overhead
function upBox(p){const S=swOf(p),RR=reach(p);return[p.x+p.face*5,p.y-34-RR*.5,20,RR*.5+16]}
function onlyAbove(p){
  const S=swOf(p),RR=reach(p),rx=RR*.5+16,cx=p.x+p.face*(rx-4),u=upBox(p);
  if(ens.some(e=>boxHit(e,cx,p.y-20,rx,20)))return false;
  return ens.some(e=>boxHit(e,u[0],u[1],u[2]+14,u[3]+10));
}
// The bow aims at the nearest enemy in front of or above the hero
function autoAim(p){
  p.ax=p.face;p.ay=0;let near=520;
  for(const e of ens){
    if(e.gone||e.hidden||own(e)||!onScreen(e))continue;
    const dx=e.x-p.x,dy=e.y-e.h/2-(p.y-(p.crouch?11:23));if(dx*p.face<-12)continue;
    const d=Math.hypot(dx,dy)+(e.shield?200:0);if(d<near){near=d;p.ax=dx;p.ay=dy}
  }
}
function slash(p,dir,d){shots.push({x:p.x+dir*26,y:p.y-(p.crouch?10:18),vx:dir*6.2,vy:0,g:0,k:'slash',d,t:42,hits:new Set()})}
function strike(p,a,A){
  const S=swOf(p),RR=reach(p),both=a.k==='r'||a.k==='y';
  let rx=RR*.5+8+A.x,cx=p.x+p.face*(rx-4),cy=p.y-(p.crouch?12:20),ry=p.crouch?Math.min(A.ry,18):A.ry;
  if(both){cx=p.x;rx=RR+12+A.x}
  if(a.up)[cx,cy,rx,ry]=upBox(p);if(a.down)[cx,cy,rx,ry]=downBox(p);
  if(L.props)strikeProps(p,a,cx,cy,rx,ry);
  for(const e of ens.slice())if(!a.hits.has(e)&&!(a.down&&p.dived&&p.dived.has(e))&&boxHit(e,cx,cy,rx,ry)){
    if(!a.hits.size)addStat('landed');a.hits.add(e);const dir=both?(Math.sign(e.x-p.x)||1):p.face,bl=damage(e,bladeDmg(p)*(a.down?diveDmg(p,a):A.d),a.down?e.pl&&diveDmg(p,a)>1.85?'w':'dive':a.k,dir,0);
    burst(clamp(e.x,cx-rx,cx+rx),cy,3,['#fff',S.c],2.5);
    if(!bl&&rel(p,'ember')&&++p.combo%4===0){slash(p,dir,bladeDmg(p)*1.2);sfx.fire()}
    if(!bl){bladeHit(p,e);rareHit(p,e)}if(a.down){(p.dived=p.dived||new Set()).add(e);bounce(p);if(!bl)bladeDive(p);if(!bl){e.shield=false;e.stun=Math.max(e.stun,30);shake=Math.max(shake,5);noise(.12,.3,900);bleed(e.x,e.y-e.h,0,12,(EN[e.t]||{}).blood)}}
    if(bl){if(!a.down)p.vx=-dir*2.5}
    else{freeze=a.down?G.ps.length>1?4:7:a.k==='q'?2:4;if(a.k!=='y')p.rage=Math.min(100,p.rage+(a.k==='w'?11:7)*(1+rel(p,'drum')+(perk(p,'rage')?.5:0)));
      if(!e.boss&&e.k!=='ogre'){const held=Math.max(0,(e.held||0)-tick);e.kb=a.down||e.ice>0||held?0:dir*(a.k==='w'?5:a.k==='y'?7:2.8);e.stun=Math.max(e.ice||0,held,a.k==='y'?e.stun:0,(a.k==='q'?14:22)*(S.chill?1.8:1)|0);if(S.chill)burst(e.x,e.y-20,4,['#bff0ff','#fff'],2)}}
  }
  for(const d of doors)if(!d.open&&Math.abs(d.x-cx)<rx+14&&Math.abs(d.y-20-cy)<ry+22){d.open=true;shake=8;sfx.boom();addStat('doors');burst(d.x,d.y-20,30,['#8d8480','#5d5650','#ffe9a8'],4);text(d.x,d.y-56,'A hidden room!','#9dff8a')}
  for(const s of shots)if(s.by&&s.by!==p&&!s.dead&&/arrow|fire/.test(s.k)&&Math.abs(s.x-cx)<rx+6&&Math.abs(s.y-cy)<ry+6){s.dead=1;sfx.clang();burst(s.x,s.y,6,['#fff','#ffd36b'])}
  for(const b of bad)if(!b.dead&&!UNBLOCKABLE.has(b.kind)&&Math.abs(b.x-cx)<rx+6&&Math.abs(b.y-cy)<ry+6){
    b.dead=1;sfx.clang();burst(b.x,b.y,6,['#fff','#ffd36b']);
    shots.push({x:b.x,y:b.y,vx:p.face*7,vy:0,g:0,k:'arrow',d:2,t:60,hits:new Set()});
  }
}
function shoot(p){
  autoAim(p);
  const m=Math.hypot(p.ax,p.ay)||1,ux=p.ax/m,uy=p.ay/m,x=p.x+ux*17,y=p.y-(p.crouch?11:23)+uy*17,f=p.bow==='fbow',volley={hit:false};
  for(const a of p.bow==='tri'?[-.2,0,.2]:[0]){const c=Math.cos(a),n=Math.sin(a);
    shots.push({x,y,vx:(ux*c-uy*n)*8,vy:(ux*n+uy*c)*8,g:0,k:f?'fire':'arrow',d:f?5:2.5,t:75,volley,hits:new Set()})}
  addStat('arrows');p.cd=16;p.recoil=14;p.bowShown=p.bow;f?sfx.fire():sfx.shoot();
  if(--p.ar<=0){p.ar=0;p.bow='';text(p.x,p.y-46,'Out of arrows!','#ff9a8a')}
}

