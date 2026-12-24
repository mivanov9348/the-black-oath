'use strict';
// ───────────────────────── Player ─────────────────────────
function pbox(p){return{x0:p.x-6,x1:p.x+6,y0:p.y-(p.crouch?18:34),y1:p.y}}
function hurtPlayer(p,pit){
  if(p.dead||p.out||(p.inv>0&&!pit)||clearT)return;
  p.hearts=pit?0:p.hearts-1;sfx.hurt();shake=Math.max(shake,6);
  burst(p.x,p.y-18,10,['#e33','#a11','#ccc']);
  if(p.hearts<=0){p.dead=80;p.lives--;p.bow=null;p.ar=0;p.atk=null;burst(p.x,p.y-18,24,['#dfe6ee','#8a97a8','#c33'],4)}
  else{p.inv=90;p.vy=-3.5}
}
function updPlayer(p){
  if(p.out)return;
  if(p.dead){
    if(--p.dead===0){
      if(p.lives<=0){p.dead=0;p.out=true}
      else Object.assign(p,{x:safeX(),y:40,vx:0,vy:0,hearts:p.maxH,inv:150,on:false,atk:null,flip:0});
    }
    return;
  }
  const k=input(),dx=(k.r?1:0)-(k.l?1:0);
  p.crouch=p.on&&k.d;
  if(dx&&!p.atk)p.face=dx;
  const slow=p.on&&p.atk&&p.atk.k!=='q'&&p.atk.k!=='r',sp=p.crouch?.9:slow?.6:2.25;
  p.vx+=(dx*sp-p.vx)*(L.ice&&p.on?.09:.35);
  if(hit.KeyU)drinkPotion(p);
  updAttack(p,k);
  if(p.on)p.dj=1;p.coy=p.on?6:p.coy-1;if(p.flip>0)p.flip--;
  if(k.jump){
    if(p.crouch&&p.plat&&!p.plat.gr){p.drop=12;p.on=false;p.coy=0}
    else if(p.coy>0){p.vy=-7.3;p.coy=0;sfx.jump();burst(p.x,p.y,4,['#a89'],1.2)}
    else if(p.dj){p.dj=0;p.vy=-7.8;p.flip=22;tone(330,.16,'square',.07,660);burst(p.x,p.y,9,['#fff','#cde'],2)}
  }
  if(!k.hold&&p.vy<-3&&!p.flip)p.vy=-3;
  if(p.drop>0)p.drop--;
  phys(p,p.drop>0);
  p.x=clamp(p.x,cam+12,cam+W-12);
  if(p.y>H+30){hurtPlayer(p,true);return}
  if(p.on&&Math.abs(p.vx)>.4)p.ph+=p.crouch?.14:.24;else if(p.on)p.ph=0;
  if(p.on)p.flip=0;
  if(p.inv>0)p.inv--;if(p.cd>0)p.cd--;if(p.recoil>0)p.recoil--;
}
function drinkPotion(p){
  if(p.potions<=0){text(p.x,p.y-46,'No potions left','#ccc');return}
  if(p.hearts>=p.maxH){text(p.x,p.y-46,'Already healthy','#ccc');return}
  p.potions--;p.hearts=Math.min(p.maxH,p.hearts+3);sfx.pick();burst(p.x,p.y-20,14,['#ff6a8a','#ffd0da'],2.5);text(p.x,p.y-46,'+3 hearts','#ff8a8a');
}
// Sword damage including sharpening
const bladeDmg=p=>SW[p.mel].d*(1+.15*p.sharp);
function updAttack(p,k){
  if(L.town){p.atk=null;return}
  for(const c of ATTACKS)if(k.atk[c]){p.buf=c;p.bt=10}
  if(p.bt>0)p.bt--;else p.buf=null;
  if(p.rcd>0)p.rcd--;
  if(p.atk){
    const a=p.atk,A=ATK[a.k];a.f++;
    if(a.k==='e'&&a.f<10&&!a.up)p.vx=p.face*4;
    if(a.f===A.a){
      if(a.k==='w'){sfx.axe();if(p.on&&!a.up){shake=Math.max(shake,3);burst(p.x+p.face*26,p.y,5,['#a98','#dcb'],2)}if(SW[p.mel].flame)slash(p,p.face,3)}
      if(a.k==='y'){shake=16;sfx.boom();burst(p.x,p.y-10,40,['#ffd96b','#ff8a3a','#fff'],6);slash(p,1,bladeDmg(p)*3);slash(p,-1,bladeDmg(p)*3)}
    }
    if(a.f>=A.a&&a.f<=A.b)strike(p,a,A);
    if(a.f>=A.t)p.atk=null;
  }
  if(!p.atk&&p.buf&&p.cd<=0){
    const c=p.buf;p.buf=null;
    if(c==='t'){if(p.ar>0)shoot(p);else{text(p.x,p.y-46,p.bow===null?'You have no bow':'Out of arrows','#ccc');tone(140,.06,'square',.08);p.cd=20}return}
    if(c==='r'&&p.rcd>0)return;
    if(c==='y'){if(p.rage<100){text(p.x,p.y-46,'Land hits to fill your rage','#ccc');p.cd=20;return}p.rage=0;p.inv=Math.max(p.inv,45);sfx.roar()}
    if(c==='r')p.rcd=150;
    p.atk={k:c,f:0,up:c!=='r'&&c!=='y'&&onlyAbove(p),hits:new Set()};if(c!=='w'&&c!=='y')sfx.sword();
  }
}
// Swings go upward by themselves when the only target in reach is overhead
function upBox(p){const S=SW[p.mel];return[p.x+p.face*5,p.y-34-S.r*.5,20,S.r*.5+16]}
function onlyAbove(p){
  const S=SW[p.mel],rx=S.r*.5+16,cx=p.x+p.face*(rx-4),u=upBox(p);
  if(ens.some(e=>boxHit(e,cx,p.y-20,rx,20)))return false;
  return ens.some(e=>boxHit(e,u[0],u[1],u[2]+14,u[3]+10));
}
// The bow aims at the nearest enemy in front of or above the hero
function autoAim(p){
  p.ax=p.face;p.ay=0;let best=520;
  for(const e of ens){
    if(e.gone||e.hidden||!onScreen(e))continue;
    const dx=e.x-p.x,dy=e.y-e.h/2-(p.y-(p.crouch?11:23));if(dx*p.face<-12)continue;
    const d=Math.hypot(dx,dy)+(e.shield?200:0);if(d<best){best=d;p.ax=dx;p.ay=dy}
  }
}
function slash(p,dir,d){shots.push({x:p.x+dir*26,y:p.y-(p.crouch?10:18),vx:dir*6.2,vy:0,g:0,k:'slash',d,t:42,hits:new Set()})}
function strike(p,a,A){
  const S=SW[p.mel],both=a.k==='r'||a.k==='y';
  let rx=S.r*.5+8+A.x,cx=p.x+p.face*(rx-4),cy=p.y-(p.crouch?12:20),ry=p.crouch?Math.min(A.ry,18):A.ry;
  if(both){cx=p.x;rx=S.r+12+A.x}
  if(a.up)[cx,cy,rx,ry]=upBox(p);
  for(const e of ens.slice())if(!a.hits.has(e)&&boxHit(e,cx,cy,rx,ry)){
    a.hits.add(e);const dir=both?(Math.sign(e.x-p.x)||1):p.face,bl=damage(e,bladeDmg(p)*A.d,a.k,dir,0);
    burst(clamp(e.x,cx-rx,cx+rx),cy,5,['#fff',S.c],2.5);
    if(bl)p.vx=-dir*2.5;
    else{freeze=a.k==='q'?2:4;if(a.k!=='y')p.rage=Math.min(100,p.rage+(a.k==='w'?11:7));
      if(!e.boss&&e.t!=='ogre'){e.kb=dir*(a.k==='w'?5:a.k==='y'?7:2.8);e.stun=(a.k==='q'?14:22)*(S.chill?1.8:1)|0;if(S.chill)burst(e.x,e.y-20,4,['#bff0ff','#fff'],2)}}
  }
  for(const b of bad)if(!b.dead&&!UNBLOCKABLE.has(b.kind)&&Math.abs(b.x-cx)<rx+6&&Math.abs(b.y-cy)<ry+6){
    b.dead=1;sfx.clang();burst(b.x,b.y,6,['#fff','#ffd36b']);
    shots.push({x:b.x,y:b.y,vx:p.face*7,vy:0,g:0,k:'arrow',d:2,t:60,hits:new Set()});
  }
}
function shoot(p){
  autoAim(p);
  const m=Math.hypot(p.ax,p.ay)||1,ux=p.ax/m,uy=p.ay/m,x=p.x+ux*17,y=p.y-(p.crouch?11:23)+uy*17,f=p.bow==='fbow';
  for(const a of p.bow==='tri'?[-.2,0,.2]:[0]){const c=Math.cos(a),n=Math.sin(a);
    shots.push({x,y,vx:(ux*c-uy*n)*8,vy:(ux*n+uy*c)*8,g:0,k:f?'fire':'arrow',d:f?5:2.5,t:75,hits:new Set()})}
  p.cd=16;p.recoil=14;p.bowShown=p.bow;f?sfx.fire():sfx.shoot();
  if(--p.ar<=0){p.ar=0;p.bow='';text(p.x,p.y-46,'Out of arrows!','#ff9a8a')}
}

