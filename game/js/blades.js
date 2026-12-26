'use strict';
// ───────── What the rare blades do. Names and texts: data/blades.js ─────────
let bfx=[],later=[]; // pictures of the effects, and things that happen a moment later
const swords_={};
// The weapon in the hand: strength of the steel, looks of the blade
function swOf(p){
  const b=p.blade&&BLADES[p.blade];if(!b)return SW[p.mel];
  return swords_[p.blade+p.mel]||(swords_[p.blade+p.mel]={d:SW[p.mel].d,r:Math.max(30,SW[p.mel].r),n:b.n,c:b.c});
}
const fxList=()=>L.arena&&A?A.fx:bfx;
const addFx=o=>fxList().push({m:o.t,...o});
const inReach=(x,y,r,not)=>ens.filter(e=>e!==not&&!e.gone&&!e.hidden&&!e.pl&&onScreen(e)&&Math.hypot(e.x-x,e.y-e.h/2-y)<r+e.w).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x));
const sear=(p,e,k)=>{const was=actor;actor=p;damage(e,bladeDmg(p)*k,'fire',Math.sign(e.x-p.x)||1,0);actor=was};
// after a hit that was not blocked. a: the strike
const ON_HIT={
  frost(p,e){
    if(e.ice>0){e.ice=0;e.stun=20;sfx.clang();noise(.2,.3,5000);burst(e.x,e.y-e.h/2,26,['#bff0ff','#fff','#6ac0f0'],5);for(const o of inReach(e.x,e.y-e.h/2,72,e)){sear(p,o,.7);o.cold=(o.cold||0)+1}sear(p,e,1.8);return}
    e.cold=(e.cold||0)+1;burst(e.x,e.y-e.h/2,4,['#bff0ff','#fff'],2);if(e.cold<3)return;e.cold=0;tone(1200,.25,'triangle',.1,500);
    if(e.boss){burst(e.x,e.y-e.h/2,20,['#bff0ff','#fff'],4);sear(p,e,1.5)}else e.ice=e.stun=150},
  storm(p,e){if(++p.bn%3)return;const l=inReach(e.x,e.y-e.h/2,170,e).slice(0,2);noise(.18,.25,7000);tone(1400,.12,'sawtooth',.06,200);if(!l.length)l.push(e);let x=e.x,y=e.y-e.h/2;
    for(const o of l){addFx({k:'zap',x,y:o===e?y-120:y,x2:o.x,y2:o.y-o.h/2,t:14});x=o.x;y=o.y-o.h/2;burst(x,y,8,['#d8ceff','#fff'],3);sear(p,o,.9);if(!o.gone&&!o.boss)o.stun=Math.max(o.stun,24)}},
  ember(p,e){e.burn=160;e.by_=p},
  venom(p,e){e.ven=Math.min(5,(e.ven||0)+1);e.vent=200;e.by_=p},
  moon(p){if(++p.bn%5)return;slash(p,p.face,bladeDmg(p)*1.3);slash(p,-p.face,bladeDmg(p)*1.3);tone(900,.2,'triangle',.1,1500)}
};
// a duel is about the players, so there the blades are gentle
function duelBlade(p,q){p.bn++;if('frost venom bell'.includes(p.blade)){if(p.bn%4===0)q.stun=Math.max(q.stun,56)}else if(p.blade==='blood'){if(p.bn%6===0)p.hearts=Math.min(p.maxH,p.hearts+1)}else if(p.bn%3===0)p.rage=Math.min(100,p.rage+15)}
function bladeHit(p,e){if(!p.blade)return;if(e.pl){duelBlade(p,e.pl);return}if(!e.gone&&ON_HIT[p.blade])ON_HIT[p.blade](p,e)}
// a strike that has just become dangerous
function bladeSwing(p,a){
  if(p.blade==='tooth'&&a.k==='e'&&!(L.arena&&A.duel)){sfx.fire();for(let i=0;i<5;i++)shots.push({x:p.x+p.face*26,y:p.y-(p.crouch?12:22),vx:p.face*(4.4+i*.7),vy:(i-2)*.42,g:0,k:'fire',d:bladeDmg(p)*.55,t:20+i*3,hits:new Set()})}
  if(p.blade==='echo'&&a.k==='w'&&!(L.arena&&A.duel)){const x=p.x,y=p.y,f=p.face;addFx({k:'ghost',x,y,f,t:44});later.push({t:24,go(){shake=Math.max(shake,3);sfx.axe();for(const e of ens.slice())if(boxHit(e,x+f*24,y-20,40,32)){sear(p,e,1.7);burst(e.x,e.y-e.h/2,8,['#cfe4f4','#fff'],3)}}})}
}
// the end of a dive, on the ground or on an enemy
function bladeDive(p){
  if(L.arena&&A.duel)return;
  if(p.blade==='wind'){addFx({k:'whirl',x:p.x,y:p.y,t:30});noise(.4,.3,2500);for(const e of inReach(p.x,p.y-20,105)){sear(p,e,.7);if(!e.gone&&!e.boss&&e.k!=='ogre'){e.vy=-6;e.on=false;e.kb=(Math.sign(e.x-p.x)||1)*2.4;e.stun=Math.max(e.stun,50)}}}
  if(p.blade==='star'&&!(p.star>0)){p.star=70;const x=p.x,y=p.y;addFx({k:'star',x,y,t:22});later.push({t:22,go(){shake=14;sfx.boom();burst(x,y-6,40,['#ffd0f0','#fff','#ff8ad0'],7);for(const e of inReach(x,y-14,95))sear(p,e,1.9)}})}
}
function bladeParry(p){
  if(p.blade!=='bell')return;sfx.bell();addFx({k:'ring',x:p.x,y:p.y-20,t:26});if(L.arena&&A.duel)return;
  for(const e of inReach(p.x,p.y-20,140)){sear(p,e,.8);if(!e.gone&&!e.boss)e.stun=Math.max(e.stun,110)}
}
function bladeKill(e){const p=actor||G.ps[0];if(!p||!p.blade||p.dead)return;
  if(p.blade==='blood'&&++p.bn>=8){p.bn=0;if(p.hearts<p.maxH){p.hearts++;text(p.x,p.y-46,'+1 heart','#ff5a6a')}}
  if(p.blade==='spade')graveKill(p,e);
  if(p.blade==='hunger'){p.hung=Math.min(20,p.hung+1);if(p.hung%5===0)text(p.x,p.y-46,'+'+p.hung*3+'% strength','#b8a8d8')}
}
const bladeBoost=p=>p.blade==='nobody'?(mate||allies.length||pals.length?1:1.45):p.blade==='dawn'&&p.hearts<=2?1.6:p.blade==='hunger'?1+.03*(p.hung||0):1;
// every frame: fire, poison and whatever waits for its moment
function bladeStep(){
  for(const q of later)if(--q.t===0)q.go();later=later.filter(q=>q.t>0);for(const p of G.ps)if(p.star>0)p.star--;
  rareStep();if(!L.arena){for(const f of bfx)f.t--;bfx=bfx.filter(f=>f.t>0)}
  for(const e of ens.slice()){if(e.gone)continue;if(e.ice>0)e.ice--;const p=e.by_||G.ps[0];
    if(e.burn>0){e.burn--;if(tick%4===0)parts.push({x:e.x+rnd(-e.w,e.w),y:e.y-rnd(4,e.h),vx:0,vy:-1,g:-.02,t:18,m:18,r:rnd(1.4,3),c:tick%8?'#ff8a2a':'#ffd36b'});
      if(e.burn%32===0){for(const o of inReach(e.x,e.y-e.h/2,40,e))if(!(o.burn>0)&&!o.fired){o.burn=130;o.fired=1;o.by_=p}sear(p,e,.2)}}
    if(!e.gone&&e.vent>0){e.vent--;if(tick%9===0)parts.push({x:e.x+rnd(-e.w,e.w),y:e.y-rnd(4,e.h),vx:0,vy:-.6,g:0,t:20,m:20,r:1.8,c:'#9fe06a'});if(e.vent%40===0)sear(p,e,.09*e.ven);if(e.vent<=0)e.ven=0}}
}
function drawStatus(e){if(!(e.ice>0)||e.hidden)return;g.globalAlpha=.62;const w=e.w+7,h=e.h+7;poly('#a8e4ff',e.x-w,e.y,e.x-w-3,e.y-h*.6,e.x-w*.5,e.y-h,e.x+w*.4,e.y-h-4,e.x+w+3,e.y-h*.5,e.x+w,e.y);g.globalAlpha=.8;line('#fff',1.4,e.x-w*.6,e.y-h*.3,e.x-w*.2,e.y-h*.8);line('#fff',1.2,e.x+w*.3,e.y-h*.2,e.x+w*.5,e.y-h*.6);g.globalAlpha=1}
function drawBladeFx(){
  for(const f of fxList()){const q=f.t/f.m;drawRareFx(f,q);drawOathFx(f,q);drawGraveFx(f,q);
    if(f.k==='zap'){const n=7,l=[f.x,f.y];for(let i=1;i<n;i++)l.push(f.x+(f.x2-f.x)*i/n+Math.sin(tick*3+i*5)*8,f.y+(f.y2-f.y)*i/n+Math.cos(tick*2+i*7)*8);l.push(f.x2,f.y2);g.globalAlpha=q;line('rgba(150,120,255,.6)',6,...l);line('#f4f0ff',2,...l);g.globalAlpha=1}
    else if(f.k==='ring'){g.globalAlpha=q;g.strokeStyle='#ffe08a';g.lineWidth=5*q+1;g.beginPath();g.arc(f.x,f.y,20+(1-q)*125,0,TAU);g.stroke();g.globalAlpha=1}
    else if(f.k==='whirl'){g.globalAlpha=q*.8;for(let i=0;i<7;i++){const r=(16+i*9)*(1.25-q*.4),a=tick*.5+i;g.strokeStyle=i%2?'#e8fff4':'#8fd8bc';g.lineWidth=2.4;g.beginPath();g.ellipse(f.x+Math.sin(a)*5,f.y-4-i*13,r,r*.24,0,a,a+4.4);g.stroke()}g.globalAlpha=1}
    else if(f.k==='star'){const x=f.x+q*120,y=f.y-q*300;g.globalAlpha=.5;poly('#ff9ad8',x-7,y,x+7,y,x+q*60+44,y-130);g.globalAlpha=1;circ(x,y,9,'#ffd0f0');circ(x,y,5,'#fff')}
    else if(f.k==='ghost'){const k=1-q;g.save();g.globalAlpha=.55*Math.min(1,q*3);g.translate(f.x-f.f*8,f.y);g.scale(f.f,1);drawPerson(CEDRIC);g.translate(4,-23);g.rotate(k<.5?-2.2:-2.2+Math.min(1,(k-.5)*5)*3.2);drawSword(4);g.restore()}
  }
}
// ── The shapes. Points to the right from (0,0), r: length
function drawBlade(id,r){
  const b=BLADES[id],c=b.c,d=b.c2;r+=6;
  g.globalAlpha=b.leg?.36+Math.sin(tick*.12)*.1:.2;poly(c,4,-5.5,r-5,-6-Math.sin(tick*.3)*1.4,r+6,0,r-5,6+Math.cos(tick*.27)*1.4,4,5.5);g.globalAlpha=1;
  rect(-5,-1.5,8,3,'#3a2618');circ(-5.4,0,2,d);rect(2,-5,2.8,10,d);circ(3.4,0,1.5,c);
  if(b.shape==='flail'){rect(-4,-1.8,20,3.6,'#5a4030');const n=r-4,w=Math.sin(tick*.25)*2;for(let i=0;i<4;i++)circ(17+i*(n-20)/4,w*i*.4,1.5,d);circ(n,w*1.6,5.4,c);for(let i=0;i<6;i++){const a=i*TAU/6+tick*.05;poly(c,n+Math.cos(a-.3)*5,w*1.6+Math.sin(a-.3)*5,n+Math.cos(a)*9,w*1.6+Math.sin(a)*9,n+Math.cos(a+.3)*5,w*1.6+Math.sin(a+.3)*5)}circ(n-1.6,w*1.6-1.6,1.6,'#fff')}
  else if(b.shape==='spade')drawShovel(r-10);
  else if(b.shape==='broad'){poly(c,4.6,-3.4,r-8,-2.8,r,0,r-8,2.8,4.6,3.4);line(d,1,7,0,r-10,0)}
  else if(b.shape==='crystal'){poly(c,4.6,-2.2,12,-4.6,16,-2.6,24,-4.8,28,-2,r,0,27,2.4,20,4.4,14,2.4,9,4,4.6,2);poly('rgba(255,255,255,.6)',7,-1,24,-3,r-3,0,12,.4)}
  else if(b.shape==='wave'){const l=[];for(let i=0;i<=8;i++)l.push(4.6+(r-6)*i/8,-2.8*(1-i/9)+Math.sin(i*1.7)*1.3);for(let i=8;i>=0;i--)l.push(4.6+(r-6)*i/8,2.8*(1-i/9)+Math.sin(i*1.7)*1.3);poly(c,...l);line(d,.9,7,0,r-8,0)}
  else if(b.shape==='curve'){poly(c,4.6,-2,18,-4.4,r-4,-9,r,-10,r-6,-4,20,1.6,4.6,2.2);line(d,.9,7,.6,20,-1,r-6,-6)}
  else if(b.shape==='saw'){poly(c,4.6,-2.4,10,-4.8,12,-2.4,18,-4.6,20,-2.2,26,-4,28,-1.8,r,0,4.6,2.6);line(d,.9,7,.8,r-8,.2)}
  else if(b.shape==='fang'){poly(c,4.6,-4.4,16,-5,r-5,-1.6,r+2,3,r-9,2.8,16,3.6,4.6,4);line(d,1.2,7,1.4,r-9,1.8)}
  else{poly(c,4.6,-1.6,r-5,-1.2,r+2,0,r-5,1.2,4.6,1.6);line('#fff',.7,7,0,r-6,0)}
}
