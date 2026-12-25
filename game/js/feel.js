'use strict';
// ───────── How a blow feels: the fallen fly away, the last blow of a big fight is slow. Not in the Arena ─────────
let bodies=[],slowT=0,streak=0,streakT=0;
const FLYER=new Set(['garg','wizard']);
function flyAway(e){
  if(L.arena||e.boss)return;
  const [d,k]=e.push||[0,'q'],hard=k==='w'||k==='y'||k==='blast'?1.7:1;
  bodies.push({e:Object.assign(Object.create(null),e,{x:0,y:0,fl:0,at:0,vx:0,hidden:false}),x:e.x,y:e.y-e.h/2,h:e.h,vx:(d||rnd(-1,1))*rnd(2.2,3.6)*hard*(e.k==='ogre'?.5:1),vy:-rnd(3,4.6)*Math.sqrt(hard),r:0,vr:(d||1)*rnd(.1,.2)*(e.k==='ogre'?.4:1),t:80,hops:0});
  if(k==='dive')Object.assign(bodies[bodies.length-1],{vx:rnd(-.7,.7),vy:3,vr:(d||1)*.16}); // nailed to the ground
  if(bodies.length>14)bodies.shift();
  streak=tick-streakT<150?streak+1:1;streakT=tick;
  if(streak>=3&&!boss&&!ens.some(q=>q!==e&&!q.gone&&onScreen(q))){slowT=40;streak=0;shake=Math.max(shake,5)}
}
function updBodies(){
  for(const b of bodies){
    const y=b.y;b.t--;b.vy+=.3;b.x+=b.vx;b.y+=b.vy;b.r+=b.vr;
    if(b.vy>0)for(const p of plats)if(b.x>p.x&&b.x<p.x+p.w&&y<=p.y-6&&b.y>=p.y-6){b.y=p.y-6;b.vy*=-.35;b.vx*=.55;b.vr*=.4;if(Math.abs(b.vy)<1){b.vy=0;b.vr=0;b.r=Math.round((b.r-Math.PI/2)/Math.PI)*Math.PI+Math.PI/2}break}
  }
  bodies=bodies.filter(b=>b.t>0&&b.y<H+60);
}
function drawBodies(){
  for(const b of bodies){g.save();g.globalAlpha=clamp(b.t/24,0,1);g.translate(b.x,b.y);g.rotate(b.r);g.translate(0,b.h/2);drawEnemy(b.e);g.restore()}
}
