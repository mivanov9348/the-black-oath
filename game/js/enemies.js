'use strict';
// ───────────────────────── Enemies ─────────────────────────
function ebox(e){return{x0:e.x-e.w,x1:e.x+e.w,y0:e.y-e.h,y1:e.y}}
function boxHit(e,x,y,rx,ry){
  if(e.gone||e.hidden||own(e)||e.pl&&e.pl.inv>0)return false;
  const b=ebox(e);if(x+rx>b.x0&&x-rx<b.x1&&y+ry>b.y0&&y-ry<b.y1)return true;
  if(WINGED.has(e.t)){const h=dragonHead(e);return Math.abs(x-h.x)<18+rx&&Math.abs(y-h.y)<13+ry}
  return false;
}
function spawn(t,x,y){
  const d=EN[t],k=d.like||t,hp=d.hp*(L.hpx||1)*foeScale(),e={t,k,x,y,vx:0,vy:0,face:-1,hp,max:hp,w:d.w,h:d.h,s:d.s,on:false,ph:rnd(0,6),cd:rnd(40,90)|0,at:0,fl:0,kb:0,stun:0,pal:d.pal,crown:d.crown,shield:k==='knight',by:y,st:'idle',tm:0,age:0};
  if(d.calm)e.calm=1;if(L.terrain&&!L.room&&y>=GY&&!d.fly&&x<L.len-W)e.y=e.by=surfaceAt(x);ens.push(e);return e;
}
function damage(e,d,kind,dx,dy){
  if(e.gone)return true;
  if(e.pl)return duelHit(e,kind==='w'||kind==='y'?2:1,dx);
  if(e.flung===1){flingBack(e,dx);return false}
  if(e.calm&&e.t==='lost')wakeLost(e);
  e.push=[Math.sign(dx),kind];
  if(e.boss&&bossIntro>0||e.st==='bats')return true;
  if(e.boss&&e.st==='guard'&&kind!=='fire'){ // two crossed swords or a raised shield: whoever strikes first pays for it
    sfx.clang();burst(e.x+e.face*14,e.y-28,10,['#fff','#ffe9a8'],3);if(!e.gd){e.gd=1;text(e.x,e.y-e.h-12,'PATIENCE!','#8fdcff');e.tm=Math.min(e.tm,3);e.hot=1}return true}
  if(EN[e.t].endless){sfx.clang();e.fl=5;burst(e.x,e.y-30,8,['#5a1030','#e6c15a'],3);if(e.age-(e.said||-999)>200){e.said=e.age;text(e.x,e.y-e.h-12,'It does not end.','#c86a7a')}return true}
  if(e.shield&&e.at<=0&&kind!=='fire'&&dx*e.face<0&&!(actor&&actor.blade==='flail')&&Math.abs(dy)<=Math.abs(dx)*.6){
    if(kind==='w'||kind==='y'||kind==='slash'){e.shield=false;sfx.clang();noise(.2,.3,2500);burst(e.x+e.face*12,e.y-22,18,['#8a2a34','#d6ad4a','#fff'],4);text(e.x,e.y-46,'Shield broken!')}
    else{sfx.clang();burst(e.x+e.face*13,e.y-20,4,['#fff','#ffd36b'],2);
      if(!G.tip||tick-G.tip>400){G.tip=tick;text(e.x,e.y-52,'Blocked! Break the shield with a heavy strike (W)')}
      return true}
  }
  addStat('dealt',Math.min(d,Math.max(0,e.hp)));e.hp-=d;e.fl=5;sfx.hit();bleed(clamp(e.x-Math.sign(dx)*e.w*.4,cam,cam+W),e.y-Math.min(e.h*.55,40),Math.sign(dx),kind==='w'||kind==='y'?14:7,EN[e.t].blood);
  if(e.hp<=0&&e.boss&&EN[e.t].rise&&!e.risen){ // falls, and gets up once more in light
    e.risen=1;e.hp=e.max*EN[e.t].rise;go(e,'rise',90);e.vx=0;bad.length=0;shake=16;sfx.boom();burst(e.x,e.y-26,60,['#ff8a2a','#ffd96b','#fff'],6);text(e.x,e.y-e.h-14,'SHE GETS UP AGAIN','#ffd96b');return false}
  if(e.hp<=0)kill(e);
  return false;
}
function kill(e){
  starFoe(e);e.gone=true;const pts=L.arena?arenaKill(e):e.s;G.score+=pts;text(e.x,e.y-e.h-4,'+'+pts);
  const c=EN[e.t].cols||['#ff9a3d','#ffe08a','#c33'];dropGold(e.x,e.y-10,(EN[e.t].gold||0)*(actor&&actor.blade==='gold'?2:1)*(G.replay?1.5:1)|0);
  burst(e.x,e.y-e.h/2,e.boss?60:8,c,e.boss?7:3.5);flyAway(e);bleed(e.x,e.y-e.h/2,0,e.boss?90:26,EN[e.t].blood);sfx.die();
  G.kills++;addStat('kills');addFoe(e.t);reapSoul(e);bladeKill(e);rareKill();if(!L.arena)gainXp((e.boss?e.s/30:e.s/12)*(G.replay?1.3:1));if(e.boss&&ME&&!L.arena){ME.beat[e.t]=beat(e.t)+1;checkBlades()}
  if(e.k==='ogre'){shake=8;sfx.boom();items.push({k:'heart',x:e.x,y:e.y-22})}
  if(e.boss&&L.arena)arenaBossDown(e);
  else if(e.boss){shake=26;sfx.boom();sfx.roar();clearT=1;addStat('bosses');bad.length=0;for(const o of ens)if(o!==e&&!o.gone){if(o.calm)starFoe(o);o.gone=true;burst(o.x,o.y-15,14,['#ccc','#888'])}}
}
// The Black Knight and the Vampire Tooth drink from the fallen
function reapSoul(e){
  const p=actor||G.ps[0];if(perk(p,'thirst')&&!p.dead&&(p.thirst=(p.thirst||0)+1)>=12){p.thirst=0;if(p.hearts<p.maxH){p.hearts++;text(p.x,p.y-46,'+1 heart','#ff5a6a')}}
  const n=(p.cls==='black')+rel(p,'leech');if(!n||p.dead)return;
  p.souls++;if(p.souls>=12/n){p.souls=0;if(p.hearts<p.maxH){p.hearts++;text(p.x,p.y-46,'+1 heart from the fallen','#ff5a6a');burst(p.x,p.y-20,12,['#7a1a2c','#ff5a6a'],2)}}
}
// Attacks that cannot be knocked away with the sword
const UNBLOCKABLE=new Set(['shock','wave','spike','bell','ship']);
const WINGED=new Set(['dragon','wyvern']);
// Behaviour of extra enemies and bosses: AI.id = function(e, player, dx, distance, direction, speed)
const AI={},BOSS_AI={};
function eshot(x,y,vx,vy,kind,gr=0,r=5){if(boss&&(kind==='shock'||kind==='wave'))vx*=bpace();bad.push({x,y,vx,vy,g:gr,kind,r,t:260})}
function aimed(e,x,y,s,kind,spread=0){const p=nearest(e);if(!p)return;const a=Math.atan2(p.y-18-y,p.x-x)+spread;eshot(x,y,Math.cos(a)*s,Math.sin(a)*s,kind)}
function updEnemy(e){
  if(e.pl)return;
  e.age++;if(e.fl>0)e.fl--;const v=pace()*(L.props&&drumming(e)?1.5:1)*(e.ven>0?1-.07*e.ven:1);
  const p=nearest(e)||{x:e.x-100,y:GY,vx:0,vy:0,face:1,on:true}; // nobody is standing: every field a boss asks for must be here
  const dx=p.x-e.x,ad=Math.abs(dx),dir=dx<0?-1:1;
  if(e.boss)return updBoss(e,p,dx,ad,dir);
  if(e.x<cam-60||e.y>H+60){if(e.y>H+60||e.calm)starFoe(e);e.gone=true;return}
  if(L.props&&wildEnemy(e,p,dx,ad,dir,v))return;
  if(e.kb){e.x+=e.kb;e.kb*=.8;if(Math.abs(e.kb)<.2)e.kb=0}
  if(e.stun>0){e.stun--;if(e.k!=='garg'&&e.k!=='wizard'){e.vx=0;phys(e)}return}
  if(AI[e.k]){AI[e.k](e,p,dx,ad,dir,v);return}
  switch(e.k){
    case'skel':case'wolf':{
      const wolf=e.k==='wolf',sp=(wolf?2.5:1.1)*v;
      if(e.turn>0)e.turn--;else if(e.on&&e.age%40===1)e.face=dir;
      e.vx=e.face*(wolf&&!e.on?2.6:sp);e.ph+=sp*.12;
      if(e.on&&!footing(e,e.x+e.face*14)&&(L.terrain||e.y>=GY-1)){if(wolf)e.vy=-6.8;else{e.vx=0;e.face*=-1;e.turn=rnd(90,220)|0}}
      if(wolf&&e.on&&ad<85&&ad>30&&Math.random()<.06)e.vy=-5;
      phys(e);break}
    case'knight':{
      if(e.at>0){
        e.at--;e.vx=0;
        if(e.at===12){sfx.sword();for(const q of alive())if((q.x-e.x)*e.face>-8&&(q.x-e.x)*e.face<38&&Math.abs(q.y-e.y)<34)hurtPlayer(q,false,e)}
        if(e.at===0)e.cd=60/v|0;
      }else{
        if(e.turn>0)e.turn--;else if(e.age%30===1)e.face=dir;
        const nx=e.x+e.face*16,ok=levelWith(e,nx);
        if(!ok&&e.on&&!e.turn){e.face*=-1;e.turn=rnd(90,200)|0}e.vx=ok&&(ad>24||e.turn>0)?e.face*.8*v:0;if(e.vx)e.ph+=.13*v;
        if(e.cd>0)e.cd--;else if(ad<40&&Math.abs(p.y-e.y)<40){e.face=dir;e.turn=0;e.at=12+(22/v|0)}
      }
      phys(e);break}
    case'archer':{
      e.face=dir;e.vx=0;phys(e);
      if(onScreen(e)&&--e.cd<=0){aimed(e,e.x+e.face*12,e.y-22,3.2*v,'arrow');e.cd=105/v|0;sfx.shoot()}break}
    case'garg':{
      e.ph+=.25;e.face=dir;
      e.vx+=clamp(dx*.002,-.06,.06);e.vx=clamp(e.vx,-2*v,2*v);
      const ty=ad<110?p.y-14:e.by+Math.sin(e.age*.05)*25;
      e.vy+=clamp((ty-e.y)*.004,-.09,.09);e.vy=clamp(e.vy*.98,-2.2,2.2);e.x+=e.vx;e.y+=e.vy;break}
    case'wizard':{
      e.face=dir;e.ph+=.06;e.y=e.by+Math.sin(e.age*.04)*8;
      const c=e.age%210;
      if(c===80&&onScreen(e)){for(const s of[-.28,0,.28])aimed(e,e.x+e.face*14,e.y-28,2.6*v,'orb',s);tone(700,.3,'sine',.15,250)}
      e.hidden=c>170;
      if(c===171)burst(e.x,e.y-20,12,['#a55cff','#e0b8ff']);
      if(c===195){e.x=clamp(p.x+(Math.random()<.5?-1:1)*rnd(130,200),cam+30,cam+W-30);e.by=rnd(190,250)}
      if(c===209)burst(e.x,e.y-20,12,['#a55cff','#e0b8ff']);
      break}
    case'ogre':{
      if(e.at>0){
        e.at--;e.vx=0;
        if(e.at===18){shake=7;sfx.boom();const x=e.x+e.face*30;burst(x,e.y,14,['#987','#654'],3);
          for(const s of[-1,1])eshot(x,e.y-7,s*3*v,0,'shock',0,8)}
        if(e.at===0)e.cd=70/v|0;
      }else{
        e.face=dir;const nx=e.x+dir*24;e.vx=(L.terrain?levelWith(e,nx):groundAt(nx))&&ad>30?dir*.7*v:0;e.ph+=.08*v;
        if(e.cd>0)e.cd--;else if(ad<150)e.at=18+(26/v|0);
      }
      phys(e);break}
  }
}
const onScreen=e=>e.x>cam+5&&e.x<cam+W-5;

