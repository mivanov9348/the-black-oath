'use strict';
// ───────── Ground that is not flat: steps, slopes, walls and things that move. Only for levels with terrain:1 (data/levels.js) ─────────
// ground:[[from,to,y,y2]]     y and y2: the height at both ends (300 when missing), so a slope is one entry
// blocks:[[x,y,w,look]]       solid down to the ground, you climb over it: 'house','crate','fence','log','well','merlon'
// plats:[[x,y,w,look]]        as always, from below you can jump through. look 'roof': the house under it is only a picture
// The last 640 pixels, where the boss waits, are always flat at 300. Bosses do not know anything else
const topAt=(p,x)=>p.y2===undefined?p.y:p.y+(p.y2-p.y)*clamp((x-p.x)/p.w,0,1);
const firm=p=>p.gr||p.solid;
const groundPlat=a=>({x:a[0],y:a[2]??GY,y2:a[3],w:a[1]-a[0],gr:true});
const blockPlat=a=>({x:a[0],y:a[1],w:a[2],look:a[3],solid:true});
// The height of the firm ground at x
function surfaceAt(x){let y=1e9;for(const p of plats)if(firm(p)&&!p.shut&&x>=p.x&&x<=p.x+p.w)y=Math.min(y,topAt(p,x));return y>H+200?GY:y}
const inGround=(x,y)=>plats.some(p=>firm(p)&&x>p.x&&x<p.x+p.w&&y>topAt(p,x)+1);
const STEP=9; // so high a step costs nothing
function physTerrain(e,through){
  const ox=e.x,oy=e.y,was=e.plat;e.vy=Math.min(e.vy+GRAV,e.atk&&e.atk.down?14:9);e.x+=e.vx;e.y+=e.vy;e.on=false;e.plat=null;e.wall=0;
  // walls: whoever comes from the side and is too low stays outside
  for(const p of plats)if(firm(p)){const l=p.x-6,r=p.x+p.w+6;
    if(e.x>l&&e.x<r&&(ox<=l||ox>=r)){const s=ox<=l?1:-1,t=topAt(p,s>0?p.x:p.x+p.w);if(oy>t+STEP&&e.y>t+STEP){e.x=s>0?l:r;e.vx=0;e.wall=s}}
    else if(e.x>l&&e.x<r&&p.solid&&oy>topAt(p,e.x)+STEP+16){e.x+=e.x<p.x+p.w/2?-3:3;e.wall=e.x<p.x+p.w/2?1:-1}} // something closed around him
  if(e.vy>=0){let best=null,by=1e9;
    for(const p of plats){if(through&&!firm(p))continue;if(e.x<=p.x-4||e.x>=p.x+p.w+4)continue;
      const t=topAt(p,e.x),f=firm(p),glue=was&&f&&e.vy<1.2?8:0; // downhill nobody flies
      if(oy<=t+(f?STEP:p.move?6:.01)&&e.y>=t-glue&&t<by){best=p;by=t}}
    if(best){e.y=by;e.vy=0;e.on=true;e.plat=best}}
}
// Everybody who stands on a thing goes with it
function movePlat(p,x,y){
  const dx=x-p.x,dy=y-p.y;p.x=x;p.y=y;
  for(const r of[...G.ps,...ens,...allies,...(mate?[mate]:[])])if(r.plat===p){r.x+=dx;r.y+=dy}
}
// Enemies: is there something to stand on? A step down is fine, a hole or a wall is not
const footing=(e,x,y=e.y)=>L.terrain?!e.wall&&plats.some(q=>x>q.x&&x<q.x+q.w&&(firm(q)?topAt(q,x)>=y-STEP-3:Math.abs(q.y-y)<3)):plats.some(q=>x>q.x&&x<q.x+q.w&&Math.abs(q.y-y)<2);
const levelWith=(e,x)=>L.terrain?!e.wall&&plats.some(q=>x>q.x&&x<q.x+q.w&&Math.abs(topAt(q,x)-e.y)<12):plats.some(q=>x>q.x&&x<q.x+q.w&&Math.abs(q.y-e.y)<2);
// Where a hero stood last who then fell
function keepSafe(p){if(L.terrain&&p.on&&p.plat&&(p.plat.gr||p.plat.solid)&&!p.plat.slab&&p.x>p.plat.x+14&&p.x<p.plat.x+p.plat.w-14)p.safe=p.x}
function safeTerrain(){
  const p=G.ps[0];if(p.safe>cam+24&&p.safe<cam+W-24)return p.safe;
  const ok=(x,f)=>plats.some(q=>f(q)&&x>q.x+12&&x<q.x+q.w-12);
  for(const f of[q=>firm(q)&&!q.slab&&!q.shut,firm,()=>true])for(let x=cam+40;x<cam+W-40;x+=8)if(ok(x,f))return x;
  return cam+120;
}
// ── What pushes the hero besides his own feet: wind, a slope of ice, the current
function pushOn(p){
  if(!L.terrain||L.room)return 0;let v=0;
  if(L.ice&&p.on&&p.plat&&p.plat.y2!==undefined)v+=clamp((p.plat.y2-p.plat.y)/p.plat.w,-.5,.5)*(p.crouch?9:4.6);
  if(wild&&wild.gust&&!(p.crouch&&p.on))v+=wild.gust*(p.on?.45:1.05);
  if(p.wet>0&&!p.on)v-=.35;
  return v;
}
// ── The hero hangs on a vine
function vineStep(p,k){
  const q=p.vine,t=vineTip(q),was=p.x;p.x=clamp(t.x,cam+12,cam+W-12);p.y=t.y+31;p.vx=p.vy=0;p.on=false;p.plat=null;p.atk=null;p.ph=0;p.dj=1;p.flip=0;if(k.l||k.r)p.face=k.r?1:-1;
  if(p.inv>0)p.inv--;
  if(k.jump||keysOf(p).hit.Space||wild.chase&&wild.chase.on===2&&p.x<wild.chase.x){p.vine=null;q.rest=34;const v=clamp((p.x-was)*1.15,-4.6,4.6);p.vx=Math.abs(v)<1.4?(k.r?2.2:k.l?-2.2:v):v;p.vy=-6.4;p.coy=0;p.fling=26;sfx.jump();burst(p.x,p.y-30,6,['#7fae5a','#4f7a37'],2)}
}
// ── Drawing
const BLOCK={
  house(p,b){const h=b-p.y;rect(p.x+4,p.y,p.w-8,h,'#5a4636');rect(p.x+4,p.y,5,h,'#3a2a1e');rect(p.x+p.w-9,p.y,5,h,'#3a2a1e');line('#3a2a1e',3,p.x+6,p.y+h*.55,p.x+p.w-6,p.y+h*.55);
    const n=Math.max(1,(p.w-30)/46|0);for(let i=0;i<n;i++){const x=p.x+22+i*46;rect(x,p.y+18,15,15,'#2a1c14');rect(x+1.5,p.y+19.5,12,12,L.id==='home'?'rgba(255,170,70,'+(.75+.2*Math.sin(tick*.2+x))+')':'#1c2a30');line('#3a2a1e',1.4,x+7.5,p.y+18,x+7.5,p.y+33)}
    poly('#4a2f22',p.x-7,p.y+9,p.x+2,p.y,p.x+p.w-2,p.y,p.x+p.w+7,p.y+9);rect(p.x-1,p.y,p.w+2,3,'#8a5a3a');for(let x=p.x+4;x<p.x+p.w;x+=11)line('rgba(0,0,0,.3)',1,x,p.y+2,x-3,p.y+9)},
  crate(p,b){const h=b-p.y;rect(p.x,p.y,p.w,h,'#7a5636');rect(p.x,p.y,p.w,3,'#a8794a');rect(p.x,p.y,3,h,'#5a3c24');rect(p.x+p.w-3,p.y,3,h,'#5a3c24');line('#5a3c24',3,p.x+3,p.y+4,p.x+p.w-3,b-2);line('#5a3c24',1.4,p.x,p.y+h*.5,p.x+p.w,p.y+h*.5)},
  fence(p,b){const m=p.x+p.w/2;for(const x of[-26,-13,0,13,26]){rect(m+x-3,p.y+(x?5:0),6,b-p.y-(x?5:0),x?'#6b4a2c':'#8a6240');poly(x?'#6b4a2c':'#8a6240',m+x-3,p.y+(x?5:0),m+x,p.y-4+(x?5:0),m+x+3,p.y+(x?5:0))}rect(m-31,p.y+10,62,3.5,'#5a3c24')},
  log(p,b){const r=(b-p.y)/2;rect(p.x+r*.5,p.y,p.w-r,r*2,'#4a3626');rect(p.x+r*.5,p.y,p.w-r,3.5,'#5f8a40');for(let x=p.x+r;x<p.x+p.w-r;x+=13)line('#362619',1.4,x,p.y+8,x+7,p.y+9+hash(x)*8);circ(p.x+r*.6,p.y+r,r,'#6b4c33');circ(p.x+r*.6,p.y+r,r*.66,'#a8794e');circ(p.x+r*.6,p.y+r,r*.32,'#7a5536');circ(p.x+p.w-r*.6,p.y+r,r,'#4a3626')},
  well(p,b){rect(p.x,p.y,p.w,b-p.y,'#6a6b78');for(let y=p.y;y<b;y+=8)line('#4a4a57',1,p.x,y,p.x+p.w,y);rect(p.x-2,p.y,p.w+4,4,'#8d8a94');for(const x of[p.x+3,p.x+p.w-6])rect(x,p.y-34,3,34,'#5a3c24');poly('#6b3a2a',p.x-7,p.y-32,p.x+p.w/2,p.y-48,p.x+p.w+7,p.y-32);line('#c9b48a',1.2,p.x+p.w/2,p.y-34,p.x+p.w/2,p.y-10)},
  merlon(p,b){ // part of the wall
    rect(p.x,p.y,p.w,b-p.y,TH[L.theme].soil);rect(p.x,p.y,p.w,4,TH[L.theme].top);rect(p.x+p.w-3,p.y+4,3,b-p.y-4,'rgba(0,0,0,.35)')},
  rock(p,b){poly('#3a2220',p.x-4,b,p.x,p.y+6,p.x+7,p.y,p.x+p.w-8,p.y,p.x+p.w,p.y+8,p.x+p.w+4,b);poly('#5a332c',p.x,p.y+6,p.x+7,p.y,p.x+p.w-8,p.y,p.x+p.w*.5,p.y+8)}
};
// the ground below a block, without the block itself
const baseAt=(x)=>{let y=1e9;for(const p of plats)if(p.gr&&x>=p.x&&x<=p.x+p.w)y=Math.min(y,topAt(p,x));return y>H+200?H:y};
function drawRoof(p){ // a sunken house: only a picture
  const b=H,T=TH[L.theme],x=p.x+7,w=p.w-14;poly('#2a3232',x,p.y,x+w,p.y,x+w+3,b,x-3,b);poly('#1e2526',x,p.y,x+8,p.y,x+6,b,x-3,b);const n=Math.max(1,(w-14)/42|0);for(let i=0;i<n;i++){const q=x+16+i*42;rect(q,p.y+20,15,17,'#0d1416');line('#3f4a48',1.6,q+7.5,p.y+20,q+7.5,p.y+37);if(hash(q)>.6&&(tick+q|0)%200<150)circ(q+5,p.y+28,1.3,'#7fe6c0')}
  poly('#4a3a30',p.x-8,p.y+12,p.x+6,p.y,p.x+p.w-6,p.y,p.x+p.w+8,p.y+12);rect(p.x+2,p.y,p.w-4,3,'#7a6450');for(let q=p.x+4;q<p.x+p.w;q+=12)line('rgba(0,0,0,.35)',1,q,p.y+3,q-4,p.y+11);for(let q=p.x+10;q<p.x+p.w-6;q+=23)line('#4f7a5a',1.6,q,p.y+11,q+Math.sin(tick*.04+q)*2,p.y+17+hash(q)*9)
}
function drawTerrain(){
  const th=L.theme,T=TH[th],st=styleOf(th);
  for(const p of plats){
    if(!p.gr||p.x>cam+W+30||p.x+p.w<cam-30||p.look==='none')continue;
    if(p.slab){drawSlab(p);continue}
    const a=Math.max(p.x,cam-20),b=Math.min(p.x+p.w,cam+W+20),ya=topAt(p,a),yb=topAt(p,b);
    poly(T.soil,a,ya,b,yb,b,H+10,a,H+10);
    g.save();g.beginPath();g.moveTo(a,ya+7);g.lineTo(b,yb+7);g.lineTo(b,H+10);g.lineTo(a,H+10);g.clip();
    if(st==='castle')for(let r=0,y=Math.min(ya,yb)-((Math.min(ya,yb))%22);y<H;y+=22,r++)for(let x=Math.floor(a/38)*38-(y/22&1?19:0);x<b;x+=38){rect(x+1,y+1,36,20,hash(x*3+y)>.55?T.soil2:'rgba(255,255,255,.04)')}
    else if(st==='ice')for(let i=Math.floor(a/54);i*54<b;i++){const x=i*54,y=topAt(p,x);poly('rgba(255,255,255,.11)',x,y+10,x+26,y+8,x+12,H);poly('rgba(20,50,80,.16)',x+30,y+14,x+48,y+12,x+36,H)}
    else if(st==='cave')for(let i=Math.floor(a/34);i*34<b;i++){const x=i*34,y=topAt(p,x)+16+hash(i)*30;poly(T.soil2,x,y,x+18,y-8,x+30,y+6,x+12,y+16);if(hash(i+3)>.7)line('rgba(255,110,40,'+(.35+.25*Math.sin(tick*.05+i))+')',1.6,x+4,y+22,x+14,y+30,x+11,y+44)}
    else for(let i=Math.floor(a/27);i*27<b;i++){const x=i*27+hash(i)*14,y=topAt(p,x)+16+hash(i+5)*44;g.fillStyle=i%3?T.soil2:'rgba(255,255,255,.05)';g.beginPath();g.ellipse(x,y,8+hash(i+1)*7,4+hash(i+2)*3,0,0,TAU);g.fill()}
    g.restore();
    poly(T.top,a,ya,b,yb,b,yb+7,a,ya+7);line('rgba(255,255,255,.28)',1.5,a,ya+.7,b,yb+.7);
    if(st!=='castle'&&st!=='cave'&&st!=='ice')for(let x=Math.ceil(a/9)*9;x<b-4;x+=9){const y=topAt(p,x);poly(T.top,x,y+1,x+2+Math.sin(tick*.04+x),y-5-hash(x)*4,x+4,y+1)}
    if(st==='ice')for(let x=Math.ceil(a/31)*31;x<b-6;x+=31){const y=topAt(p,x);line('rgba(255,255,255,.8)',1.4,x,y+3,x+11,topAt(p,x+11)+3)}
    if(p.x>0)rect(p.x,p.y,3,H-p.y,'rgba(0,0,0,.35)');rect(p.x+p.w-3,topAt(p,p.x+p.w),3,H,'rgba(0,0,0,.35)');
  }
  for(const p of plats)if(p.solid&&BLOCK[p.look]&&p.x<cam+W+40&&p.x+p.w>cam-40)BLOCK[p.look](p,baseAt(p.x+p.w/2)+(p.look==='house'||p.look==='rock'?3:0));
}
