'use strict';
// ───────── What stands in the way: every level of the first story has its own things, and nobody else has them ─────────
// Ashford:   cart [x]  beam [x]
// Forest:    vine [x,top,length]  branch [x,y,w]  biter [x]  idle:1 (roots come for whoever stands still)
// Village:   boat [x,w,range]  tide:{hi,lo}
// Fortress:  portc [x]  oil [x]  gate [x,id]  dbridge [x,y,w,id]  lever [x,y,id]
// Pass:      wind:1  icicle [x]  iceslab [x,y,w]
// Lair:      stone [x,y,w]  geyser [x]  flyby [x,length]
// Throne:    slab [x,y,w]  chand [x,length,w]  watcher [x]  rubble [x]
// INIT.kind(q) once, PROP.kind(q,p) every frame, HITS.kind(q,p,a) when a blade reaches it: return true to bounce on it
const INIT={},HITS={},WIDE=new Set(['cart','boat','chand','dbridge','gate','portc','stone','slab','iceslab','branch','watcher','vine','flyby']);
const mkProp=(k,x,b,c,d)=>{const q={k,x,b,c,d,on:0,t:0};q.y=L.terrain?surfaceAt(x):GY;if(INIT[k])INIT[k](q);return q};
const addPlat=o=>{plats.push(o);return o},cutPlat=o=>{plats=plats.filter(p=>p!==o)};
const nearBy=(p,x,r)=>Math.abs(p.x-x)<r,seen_=x=>x>cam-40&&x<cam+W+40;
const hot=['#ff7a1f','#ffd36b','#ff4a1a'];
// ── Ashford
Object.assign(PROP,{
  // a cart without a horse comes down the road. Jump, or strike it: then it rolls back
  cart(q,p){
    if(!q.on){if(p.x>q.x-330&&p.x<q.x&&!p.dead){q.on=1;q.v=-2.5;q.X=q.x;q.Y=q.y;text(q.x-20,q.y-50,'!','#ff6a4a');noise(.5,.2,400)}return}
    if(q.on!==1)return;const was=q.Y;q.X+=q.v;const y=surfaceAt(q.X);q.v+=clamp((y-was)*.02,-.05,.05);q.r=(q.r||0)+q.v*.12;
    if(tick%14===0&&seen_(q.X)){noise(.06,.08,500);burst(q.X-Math.sign(q.v)*14,y,2,['#b9a88c'],1.4)}
    if(!plats.some(o=>o.gr&&q.X>=o.x&&q.X<=o.x+o.w)||y<was-16||q.X<cam-80||q.X>L.len-W-20){q.on=2;if(seen_(q.X)){sfx.axe();shake=6;burst(q.X,was-14,30,['#7a5636','#a8794a','#d8c070'],5)}return}
    q.Y+=(y-q.Y)*.5;
    if(q.v<0){if(heroIn(q.X-17,q.X+17,q.Y-25,q.Y,TRAP))q.v*=.8}else hurtAll(q.X-20,q.X+20,q.Y-30,q.Y+3,5);
  },
  // the houses are burning
  beam(q,p){
    if(!q.on&&nearBy(p,q.x,58)&&p.on){q.on=1;q.t=0;noise(.35,.2,1800);text(q.x,q.y-90,'!','#ff6a4a')}
    if(q.on===1){q.t++;q.fy=q.t<30?q.y-150:q.y-150+Math.pow(q.t-30,2)*.55;if(q.t%5===0)parts.push({x:q.x+rnd(-26,26),y:q.y-150,vx:0,vy:1,g:.05,t:40,m:40,r:1.6,c:hot[q.t%3]});
      if(q.fy>=q.y-6){q.on=2;q.t=230;shake=Math.max(shake,9);sfx.boom();burst(q.x,q.y-8,34,hot.concat('#4a2f1b'),5);heroIn(q.x-32,q.x+32,q.y-32,q.y+2,TRAP);hurtAll(q.x-34,q.x+34,q.y-34,q.y+3,5)}}
    else if(q.on===2){if(q.t%9===0)parts.push({x:q.x+rnd(-24,24),y:q.y-12,vx:0,vy:-1.2,g:-.01,t:26,m:26,r:2.4,c:hot[q.t%3]});if(q.t>30)heroIn(q.x-22,q.x+22,q.y-15,q.y+2,TRAP);if(--q.t<=0)q.on=3}
  }
});
HITS.cart=(q,p,a)=>{if(q.on===1&&q.v<0){q.v=4.4;shake=6;sfx.clang();text(q.X,q.Y-44,'BACK TO YOU!','#8fdcff');return a.down}return false};
// ── The forest
const vineTip=q=>{const a=Math.sin(tick*.034+q.x)*.62;return{a,x:q.x+Math.sin(a)*q.c,y:q.b+Math.cos(a)*q.c}};
INIT.branch=q=>q.plat=addPlat({x:q.x,y:q.b,w:q.c,look:'none'});
Object.assign(PROP,{
  vine(q){if(q.rest>0){q.rest--;return}for(const p of alive()){if(p.on||p.vine||p.roll>0||p.dead||p.stun>0)continue;const t=vineTip(q);if(Math.abs(p.x-t.x)<23&&Math.abs(p.y-31-t.y)<27){p.vine=q;p.atk=null;noise(.12,.16,2200)}}},
  branch:q=>crumbleStep(q),
  // it only bites whoever is slow. One strike is enough
  biter(q){
    if(q.on===3)return;if(q.t>0)q.t--;
    if(!q.on&&!q.t&&alive().some(p=>nearBy(p,q.x,46)&&p.y>q.y-60)){q.on=1;q.t=26;noise(.1,.12,1500)}
    else if(q.on===1&&!q.t){q.on=2;q.t=16;sfx.clang();heroIn(q.x-24,q.x+24,q.y-38,q.y+2,TRAP)}
    else if(q.on===2){if(q.t>10)heroIn(q.x-22,q.x+22,q.y-36,q.y+2,TRAP);if(!q.t){q.on=0;q.t=70}}
  }
});
HITS.biter=(q,p,a)=>{if(q.on===3)return false;q.on=3;sfx.hit();burst(q.x,q.y-20,22,['#4f7a37','#b0304a','#7fae5a'],4);G.score+=20;return a.down};
function rootsStep(p){ // the trees listen
  if(p.dead||clearT||wild.chase&&wild.chase.on<3){wild.still=0;return}
  if(Math.abs(p.x-(wild.sx??p.x))>26||!p.on&&!p.vine){wild.sx=p.x;wild.still=0}else{wild.sx??=p.x;wild.still=(wild.still||0)+1}
  if(wild.still>=(boss?170:95)&&p.on){wild.ps.push(mkProp('root',p.x));wild.still=0;wild.sx=p.x}
}
PROP.root=q=>{q.t++;if(q.t<40){if(q.t%6===1){burst(q.x+rnd(-14,14),q.y,3,['#5a4430','#3a2a1e'],1.8);noise(.08,.1,300)}}else if(q.t===40){shake=5;sfx.axe();burst(q.x,q.y,16,['#5a4430','#4f7a37'],4)}if(q.t>=40&&q.t<72)heroIn(q.x-17,q.x+17,q.y-44,q.y+2,TRAP);if(q.t>100)q.gone=1};
// ── The village: the water rises and falls
const waterY=()=>{const T=L.tide;if(!T||!wild)return 1e9;const at=boss||cam>=L.len-W-2,hi=at?T.boss:T.hi,c=(wild.wt||0)%960,k=c<330?0:c<500?(c-330)/170:c<810?1:1-(c-810)/150;return T.lo+(hi-T.lo)*(k*k*(3-2*k))};
function tideStep(p){
  wild.wt=(wild.wt||0)+1;const c=wild.wt%960,y=waterY();if(c===330&&!clearT){text(p.x,p.y-64,'THE WATER RISES','#8fdcff');sfx.bell()}
  if(p.dead||p.vine)return;const d=p.y-y;
  if(d>11){if(!(p.wet>0)){splashAt(p.x);p.wet=1}p.wet++;
    if(d>17){p.vy=Math.max(-2.6,Math.min(p.vy*.86,2.4)-.62);if(p.atk&&p.atk.down)p.atk=null}p.coy=Math.max(p.coy,3);p.dj=Math.max(p.dj,1);p.vx*=.84;
    if(p.wet%12===0)parts.push({x:p.x+rnd(-8,8),y:p.y-6,vx:0,vy:-1,g:-.01,t:26,m:26,r:1.8,c:'#bfe6f0'});
    if(p.wet===75)text(p.x,p.y-56,'Something is in the water!','#ff9a8a');
    if(p.wet>=135){p.wet=45;burst(p.x,p.y,14,['#4f8c86','#9fe0d0'],3);heroIn(p.x-6,p.x+6,p.y-30,p.y+4,TRAP)}}
  else if(p.wet>0)p.wet=Math.max(0,p.wet-3);
}
INIT.boat=q=>q.plat=addPlat({x:q.x-q.b/2,y:315,w:q.b,move:1,look:'none'});
PROP.boat=q=>{movePlat(q.plat,q.x-q.b/2+Math.sin(tick*.011+q.x)*q.c,Math.min(waterY()-5,q.y-7)+Math.sin(tick*.05+q.x)*1.4)};
// ── The fortress
const doorOpen=id=>!!wild&&wild.ps.some(q=>q.k==='lever'&&q.c===id&&q.on);
INIT.portc=q=>{q.top=q.y-190;q.plat={x:q.x-6,y:q.top,w:12,solid:1,shut:1}};
INIT.gate=q=>{q.top=q.y-230;q.plat=addPlat({x:q.x-8,y:q.top,w:16,solid:1,shut:1});q.h=1};
INIT.dbridge=q=>{q.y=q.b;q.h=0;q.plat=addPlat({x:q.x+q.c,y:-60,w:14,solid:1,shut:1})};
const portT=q=>(tick+q.x*3|0)%210; // up, warning, falls, down, goes up
Object.assign(PROP,{
  portc(q){const t=portT(q);q.h=t<96?0:t<120?0:t<127?(t-119)/7:t<186?1:1-(t-185)/25;
    if(t===96&&seen_(q.x))noise(.18,.14,2600);
    if(t>=120&&t<=127&&heroIn(q.x-11,q.x+11,q.y-190*q.h,q.y+2,TRAP)){for(const p of alive())if(nearBy(p,q.x,12))p.x=q.x+(p.x<q.x?-16:16)}
    if(t===127){if(seen_(q.x)){shake=Math.max(shake,5);sfx.clang();burst(q.x,q.y,10,['#998','#665'],2.6)}for(const e of ens)if(!e.boss&&!e.gone&&Math.abs(e.x-q.x)<12)damage(e,8*(L.hpx||1),'blast',1,0)}
    const shut=t>=127&&t<190;if(shut&&!q.in){q.in=1;plats.push(q.plat)}else if(!shut&&q.in){q.in=0;cutPlat(q.plat)}},
  gate(q){if(doorOpen(q.b)){q.h=Math.max(0,q.h-.03);if(q.plat&&q.h<.5){cutPlat(q.plat);q.plat=null}}},
  dbridge(q){if(q.on||!doorOpen(q.d))return;if(q.plat){cutPlat(q.plat);q.plat=null}q.h=Math.min(1,q.h+.025);if(q.h>=1){q.on=1;addPlat({x:q.x-4,y:q.b,w:q.c+8,gr:true,look:'none',plank_:1});shake=9;sfx.boom();burst(q.x+q.c,q.b,16,['#a98','#dcb'],3)}},
  lever(q){if(q.t>0)q.t--},
  oil(q){const t=(tick+q.x*2|0)%230;q.p=t;if(t===130&&seen_(q.x))noise(.3,.08,900);if(t>=160&&t<205){if(t%3===0)burst(q.x+rnd(-9,9),q.y-2,2,['#ffb04a','#d8802a'],2);heroIn(q.x-13,q.x+13,q.y-150,q.y+2,TRAP);if(t%12===0)hurtAll(q.x-14,q.x+14,q.y-120,q.y+3,2.4)}}
});
function pull(q){if(q.on)return;q.on=1;q.t=20;sfx.clang();noise(.5,.16,500);text(q.x,q.b-44,'Click!','#9dff8a')}
HITS.lever=q=>{pull(q);return false};
// ── The pass
function windStep(p){
  if(wild.chase&&wild.chase.on<3){wild.gust=0;return}
  const n=wild.wn=(wild.wn||0)+1,c=n%430,d=(n/430|0)%2?1:-1;wild.gd=d;wild.gust=c<190?0:c<360?d*Math.min(1,(c-190)/24,(360-c)/20):0;
  if(c===140&&!clearT){text(p.x,p.y-62,d>0?'THE WIND TURNS  >>>':'<<<  THE WIND TURNS','#dff4fc');noise(.8,.12,900)}
  if(wild.gust){if(tick%40===0)noise(.7,.07,1200);for(let i=0;i<2;i++)parts.push({x:d>0?cam-5:cam+W+5,y:rnd(30,300),vx:d*rnd(8,12),vy:.4,g:0,t:70,m:70,r:rnd(.7,1.6),c:'#fff'});
    for(const e of ens)if(!e.boss&&!e.gone&&e.k==='garg')e.x+=wild.gust*.7}
}
const fallY=q=>q.t<24?52:52+Math.pow(q.t-24,2)*.36;
const fallStep=(cols,f)=>(q,p)=>{if(!q.on&&Math.abs(p.x+p.vx*20-q.x)<26){q.on=1;q.t=0;noise(.12,.16,f)}if(q.on!==1)return;q.t++;const y=fallY(q);
  if(q.t>24){heroIn(q.x-9,q.x+9,y-26,y+3,TRAP);if(y>=q.y){q.on=2;shake=Math.max(shake,5);noise(.2,.3,f);burst(q.x,q.y-4,20,cols,3.8);hurtAll(q.x-18,q.x+18,q.y-40,q.y+4,6)}}};
PROP.icicle=fallStep(['#e8fbff','#8fdcff','#fff'],5000);PROP.rubble=fallStep(['#8a7a6a','#5e4d46','#c8b8a0'],800);
// ── Ground that does not hold: ice, the floor of the hall, stones in the lava
INIT.slab=INIT.iceslab=q=>{q.plat=addPlat({x:q.x,y:q.b,w:q.c,gr:true,slab:q.k})};
const slabStep=wait=>q=>{
  if(!q.on&&alive().some(p=>p.on&&p.plat===q.plat)){q.on=1;q.t=wait;noise(.25,.2,q.k==='iceslab'?4200:700)}
  if(q.on===1){if(q.t%6===0)burst(rnd(q.x,q.x+q.c),q.b+6,2,q.k==='iceslab'?['#fff','#8fdcff']:['#8a7a6a','#3d3230'],1.6);if(--q.t<=0){q.on=2;q.v=0;q.t=0;shake=Math.max(shake,4);sfx.axe()}}
  else if(q.on===2){q.v+=.3;movePlat(q.plat,q.x,q.plat.y+q.v);if(q.plat.y>H+90){q.on=3;q.t=260;cutPlat(q.plat)}}
  else if(q.on===3&&--q.t<=0){q.on=0;q.plat.y=q.b;plats.push(q.plat)}};
PROP.slab=slabStep(46);PROP.iceslab=slabStep(34);
INIT.stone=q=>q.plat=addPlat({x:q.x,y:q.b,w:q.c,move:1,look:'none'});
Object.assign(PROP,{
  stone(q){const on=alive().some(p=>p.on&&p.plat===q.plat);q.s=clamp((q.s||0)+(on?.55:-.5),0,72);movePlat(q.plat,q.x,q.b+q.s+(q.s?0:Math.sin(tick*.04+q.x)*2));if(on&&q.s>14&&tick%7===0)burst(rnd(q.x,q.x+q.c),334,2,hot,2)},
  geyser(q){const t=geyT(q);if(t===70&&seen_(q.x))noise(.4,.1,500);if(t===104&&seen_(q.x)){sfx.fire();shake=Math.max(shake,3)}if(t>=106&&t<150){heroIn(q.x-11,q.x+11,q.y-geyH(q),q.y+20,TRAP);if(t%12===0)hurtAll(q.x-12,q.x+12,q.y-geyH(q),q.y+4,3);if(t%2===0)parts.push({x:q.x+rnd(-8,8),y:q.y-geyH(q),vx:rnd(-1.8,1.8),vy:-2,g:.14,t:34,m:34,r:rnd(1.4,3),c:hot[t%3]})}},
  // the dragon looks who is walking there. The road burns, what is high above it does not
  flyby(q,p){
    if(!q.on&&p.x>q.x-20&&!p.dead){q.on=1;q.t=0;sfx.roar();shake=8;text(p.x,p.y-66,'HE HAS SEEN YOU! UP!','#ff6a4a')}
    if(q.on!==1)return;q.t++;const a=q.x+40,b=a+q.b;
    if(q.t>=80&&q.t<215){if(q.t===80){sfx.fire();shake=14}const to=a+(b-a)*Math.min(1,(q.t-80)/26);for(const h of alive())if(h.x>a&&h.x<to&&h.y>surfaceAt(h.x)-30&&h.inv<=0){hurtPlayer(h,false,TRAP);h.vy=-7}if(q.t%14===0)hurtAll(a,to,q.y-34,q.y+30,3);if(q.t%2===0){const x=rnd(a,to);parts.push({x,y:surfaceAt(x)-10,vx:0,vy:-1.6,g:-.01,t:26,m:26,r:3,c:hot[q.t%3]})}}
    if(q.t>=215)q.on=2}
});
INIT.geyser=q=>{if(!groundAt(q.x))q.y=338};
const geyT=q=>(tick+q.x*2|0)%190,geyH=q=>{const t=geyT(q);return 150*Math.min(1,(t-104)/7,(152-t)/9)};
// ── The throne
INIT.chand=q=>{q.y=0;q.plat=addPlat({x:q.x-q.c/2,y:q.b,w:q.c,move:1,look:'none'})};
const chandA=q=>Math.sin(tick*.021+q.x)*.36;
INIT.watcher=q=>{q.X=q.x;q.hp=4};
Object.assign(PROP,{
  chand(q){const a=chandA(q);movePlat(q.plat,q.x+Math.sin(a)*q.b-q.c/2,Math.cos(a)*q.b)},
  // it only moves when nobody looks
  watcher(q,p){
    if(q.on===3||p.dead)return;const dx=p.x-q.X,ad=Math.abs(dx),s=Math.sign(dx)||1;if(q.t>0){q.t--;return}
    if(ad>300||Math.abs(p.y-q.y)>90)return;const looks=(p.face>0)===(q.X>p.x);q.look=looks;
    if(!looks&&ad>13){const nx=q.X+s*1.9;if(nx<L.len-W-12&&plats.some(o=>o.gr&&!o.slab&&nx>o.x+10&&nx<o.x+o.w-10&&Math.abs(topAt(o,nx)-q.y)<3)){q.X=nx;q.f=s;if(tick%9===0)noise(.05,.12,260)}}
    if(ad<17&&p.y>q.y-50&&!looks&&heroIn(q.X-15,q.X+15,q.y-46,q.y+2,TRAP))q.t=70}
});
HITS.watcher=(q,p,a)=>{if(q.on===3)return false;q.hp--;sfx.clang();burst(q.X,q.y-26,10,['#8d8a94','#cfcbd8'],3);if(q.hp<=0){q.on=3;sfx.boom();shake=8;burst(q.X,q.y-24,50,['#8d8a94','#66636e','#cfcbd8'],5);G.score+=150;text(q.X,q.y-60,'+150','#ffe9a8')}return a.down};
const HITBOX={cart:q=>[q.X,q.Y-13,18,13],biter:q=>[q.x,q.y-18,12,18],lever:q=>[q.x,q.b-14,12,18],watcher:q=>[q.X,q.y-24,12,24]};
function strikeHazards(p,a,hits){for(const q of wild.ps){if(a.hits.has(q)||!HITS[q.k]||q.k==='cart'&&q.on!==1)continue;const b=HITBOX[q.k](q);if(!hits(...b))continue;a.hits.add(q);if(HITS[q.k](q,p,a))bounce(p)}}
function shotHazards(s){for(const q of wild.ps)if(q.k==='lever'&&!q.on&&Math.abs(s.x-q.x)<13&&Math.abs(s.y-q.b+14)<20){pull(q);s.dead=1}else if(q.k==='biter'&&q.on!==3&&Math.abs(s.x-q.x)<12&&s.y>q.y-38&&s.y<q.y){HITS.biter(q,null,{});s.dead=1}}
// ── What the place does during the fight with the boss
const BOSS_FX={
  home(p,t){if(t%330===200)drop_('beam',p)},
  fortress(p,t){if(t%300===150)drop_('pour',p)},
  lair(p,t){if(t%290===140)drop_('spout',p)},
  throne(p,t){if(t%260===120)drop_('rubble',p)}
};
const drop_=(k,p)=>{const q=mkProp(k,clamp(p.x+p.vx*12,L.len-W+40,L.len-40));q.on=1;q.t=0;q.once=1;wild.ps.push(q);text(q.x,q.y-88,'!','#ff6a4a')};
PROP.pour=q=>{q.t++;q.p=q.t<46?130+q.t*.6:q.t<92?170:300;if(q.t>=46&&q.t<92){heroIn(q.x-13,q.x+13,q.y-200,q.y+2,TRAP);if(q.t%3===0)burst(q.x+rnd(-9,9),q.y-2,2,['#ffb04a','#d8802a'],2)}if(q.t>100)q.gone=1};
PROP.spout=q=>{q.t++;if(q.t%5===0&&q.t<46)burst(q.x+rnd(-9,9),q.y,2,hot,1.6);if(q.t===46){sfx.fire();shake=5}if(q.t>=46&&q.t<86){heroIn(q.x-11,q.x+11,q.y-130,q.y+2,TRAP);parts.push({x:q.x+rnd(-7,7),y:q.y-130,vx:rnd(-1.8,1.8),vy:-2,g:.14,t:30,m:30,r:2,c:hot[q.t%3]})}if(q.t>92)q.gone=1};
function hazardStep(p){
  if(L.idle)rootsStep(p);if(L.tide)tideStep(p);if(L.wind)windStep(p);
  if(boss&&!clearT&&!bossIntro&&BOSS_FX[L.id]&&!p.dead)BOSS_FX[L.id](p,boss.age);
  if(tick%30===0)wild.ps=wild.ps.filter(q=>!q.gone&&!(q.once&&(q.on===3||q.on===2&&q.k==='rubble')));
}
// ───────── Pictures
const spokes=(x,y,r,a,c)=>{circ(x,y,r,c);circ(x,y,r-2.4,'#2a1c14');for(let i=0;i<3;i++)line(c,1.8,x-Math.cos(a+i*1.05)*r,y-Math.sin(a+i*1.05)*r,x+Math.cos(a+i*1.05)*r,y+Math.sin(a+i*1.05)*r);circ(x,y,2.4,c)};
const flame=(x,y,h)=>{const s=Math.sin(tick*.4+x)*3;poly('#ff6a1f',x-6,y,x+s,y-h,x+6,y);poly('#ffd36b',x-3,y,x+s*.6,y-h*.6,x+3,y)};
const portcullis=(x,y,h,full)=>{if(h<=0)return;const b=y-full+full*h;for(let i=-1;i<2;i++){rect(x+i*7-1.6,y-full-20,3.2,b-y+full+14,'#5d6370');poly('#aeb9c6',x+i*7-2.6,b-7,x+i*7,b+(h>=1?0:2),x+i*7+2.6,b-7)}for(let k=b-20;k>y-full-14;k-=22)rect(x-11,k,22,3,'#3a3f4a')};
Object.assign(PIC,{
  cart(q){if(q.on>1)return;const x=q.X??q.x,y=q.Y??q.y;g.save();g.translate(x,y);poly('#7a5636',-21,-24,21,-24,17,-10,-17,-10);line('#5a3c24',2,-20,-17,20,-17);line('#5a3c24',3,18,-14,33,-7);g.fillStyle='#c9a84a';g.beginPath();g.ellipse(0,-24,17,9,0,Math.PI,TAU);g.fill();for(let i=-12;i<13;i+=5)line('#a88a34',1.2,i,-25,i+3,-33);spokes(-10,-8,8,q.r||0,'#8a6240');spokes(11,-8,8,q.r||0,'#8a6240');g.restore()},
  beam(q){if(q.on===3)return;const y=q.on===2?q.y-5:q.on?q.fy:q.y-150;if(!q.on){rect(q.x-36,y-3,72,7,'#3a2418');for(const s of[-24,0,24])flame(q.x+s,y-2,7+Math.sin(tick*.2+s)*2);line('#3a2418',3,q.x-34,y,q.x-34,0);line('#3a2418',3,q.x+34,y,q.x+34,0);return}rect(q.x-33,y-5,66,9,'#3a2418');rect(q.x-33,y-5,66,2,'#ff8a3a');const k=q.on===2?Math.min(1,q.t/60):1;for(const s of[-22,-8,7,21])flame(q.x+s,y-3,(18+Math.sin(tick*.3+s)*4)*k)},
  vine(q){const t=vineTip(q);g.lineCap='round';g.strokeStyle='#3f6130';g.lineWidth=3.4;g.beginPath();g.moveTo(q.x,-10);g.lineTo(q.x,q.b);g.quadraticCurveTo(q.x+Math.sin(t.a)*q.c*.42,q.b+q.c*.55,t.x,t.y+8);g.stroke();for(let i=2;i<9;i++){const k=i/9,x=q.x+(t.x-q.x)*k*k,y=q.b+(t.y-q.b)*k;poly('#5f8f3e',x,y,x+(i%2?9:-9),y-3,x+(i%2?6:-6),y+5)}circ(t.x,t.y+6,4.4,'#7fae5a');if(!G.ps[0].vine&&tick%80<40)circ(t.x,t.y+6,8,'rgba(200,255,160,.25)')},
  branch(q){if(q.on===2)return;const s=q.on===1?Math.sin(tick*1.5)*1.6:0,x=q.x+s,y=q.b,r=hash(q.x)>.5;const tx=r?x+q.c+3:x-15;rect(tx,-5,12,H+10,'#241a14');rect(tx,-5,4,H+10,'#33251b');poly('#5a4030',r?tx+4:tx+8,y+10,r?x+q.c-10:x+10,y+1,r?x+4:x+q.c-4,y,r?x:x+q.c,y+3,r?tx-8:tx+20,y+13);rect(x,y,q.c,4,'#6b4c33');for(let i=6;i<q.c;i+=15){circ(x+i,y+5,5,'#2f4a22');circ(x+i+5,y+7,3.6,'#47692f')}if(q.on===1)line('#e8d8b0',1.4,x+q.c*.5,y,x+q.c*.46,y+7)},
  biter(q){if(q.on===3){rect(q.x-2,q.y-8,4,8,'#3f6130');return}const y=q.y,o=q.on===1?1:q.on===2?0:.28+Math.sin(tick*.06+q.x)*.08,h=q.on===2?30:q.on===1?27:21;line('#3f6130',4,q.x,y,q.x+Math.sin(tick*.05)*2,y-h+6);for(const s of[-1,1]){poly('#4f7a37',q.x,y-3,q.x+s*15,y-8,q.x+s*7,y);g.save();g.translate(q.x,y-h+5);g.rotate(s*(.12+o*.85));poly('#b0304a',0,2,s*3,-20,s*11,-15,s*9,-2);poly('#7fae5a',s*3,-20,s*11,-15,s*9,-2,s*13,-6,s*14,-16);for(let i=0;i<3;i++)poly('#f3eee2',s*1,-5-i*5,-s*4,-7-i*5,s*1.4,-9-i*5);g.restore()}},
  root(q){const k=q.t<40?.12:q.t<72?1:Math.max(0,1-(q.t-72)/28);for(let i=-2;i<3;i++){const h=(46-Math.abs(i)*8)*k,x=q.x+i*7;poly(i%2?'#4a3626':'#5a4430',x-4,q.y+2,x+i*2+Math.sin(tick*.2+i)*2,q.y-h,x+4,q.y+2)}},
  boat(q){const p=q.plat,x=p.x,y=p.y;poly('#4a3222',x-7,y-3,x+p.w+7,y-3,x+p.w-8,y+13,x+8,y+13);poly('#6b4a2c',x-7,y-3,x+p.w+7,y-3,x+p.w+3,y+2,x-3,y+2);rect(x+2,y,p.w-4,2.4,'#8a6240');line('#5a3c24',2,x+p.w*.5,y,x+p.w*.5,y-30);circ(x+p.w*.5,y-26,3.4,'#ffcf70');circ(x+p.w*.5,y-26,13,'rgba(255,207,112,.15)')},
  portc(q){const t=portT(q),s=t>=96&&t<120?Math.sin(tick*2)*1.4:0;rect(q.x-17,q.y-206,34,14,'#5a5a68');rect(q.x-20,q.y-206,40,5,'#7d7f8c');portcullis(q.x+s,q.y,Math.max(.06,q.h||0),190);if(t<127)for(let i=-14;i<15;i+=7)rect(q.x+i-1.5,q.y,3,2.4,t>=96?'#ff6a4a':'#23232b')},
  gate(q){rect(q.x-20,q.y-240,40,18,'#5a5a68');rect(q.x-23,q.y-240,46,5,'#7d7f8c');portcullis(q.x-6,q.y,q.h,225);portcullis(q.x+6,q.y,q.h,225);if(q.h>=1){circ(q.x,q.y-60,8,'#3a3f4a');circ(q.x,q.y-60,5,'#d6ad4a')}},
  dbridge(q){if(q.h<1)portcullis(q.x+q.c+7,q.b,1-q.h,q.b+10);g.save();g.translate(q.x+q.c,q.b);g.rotate((1-q.h)*1.42);rect(-q.c,0,q.c,8,'#6b4a2c');rect(-q.c,0,q.c,2,'#a8794a');for(let i=8;i<q.c;i+=14)rect(-i,1,1.4,7,'#3a2618');g.restore();if(q.h<1)line('#8b8f9b',1.6,q.x+q.c+8,q.b-110,q.x+q.c-Math.cos((1-q.h)*1.42)*q.c,q.b-Math.sin((1-q.h)*1.42)*q.c);rect(q.x+q.c+3,q.b-116,9,116,'#4a4a57')},
  lever(q){rect(q.x-10,q.b-6,20,6,'#4a4a57');g.save();g.translate(q.x,q.b-5);g.rotate(q.on?.75:-.75);rect(-1.8,-24,3.6,24,'#8a5f38');circ(0,-25,4.6,q.on?'#9dff8a':'#ff6a4a');g.restore();if(!q.on){circ(q.x-16,q.b-24,11+Math.sin(tick*.12)*2,'rgba(255,140,90,.16)');if(nearBy(G.ps[0],q.x,120)&&state==='play')txt('Strike it',q.x,q.b-44,10.5,'#ffe9a8')}},
  oil(q){const t=q.p||0,tilt=t<130?0:t<160?(t-130)/30:t<205?1:Math.max(0,1-(t-205)/20),y=q.y-158;line('#3a3f4a',2.4,q.x-15,0,q.x-15,y);line('#3a3f4a',2.4,q.x+15,0,q.x+15,y);g.save();g.translate(q.x,y);g.rotate(tilt*1.3);poly('#23232b',-15,-9,15,-9,11,11,-11,11);rect(-17,-11,34,4,'#4b5361');rect(-13,-10,26,2.4,'#ffb04a');g.restore();
    if(t>=130&&t<160){for(let i=0;i<3;i++)circ(q.x+rnd(-7,7),q.y-rnd(4,20),1.5,'#ffb04a');rect(q.x-13,q.y-1,26,2.4,'#ff8a3a')}if(t>=160&&t<205){const h=Math.min(1,(t-158)/7);poly('#d8802a',q.x-6,y+8,q.x+6,y+8,q.x+11,y+10+146*h,q.x-11,y+10+146*h);poly('#ffd36b',q.x-2,y+8,q.x+3,y+8,q.x+4+Math.sin(tick*.6)*2,y+10+146*h,q.x-4,y+10+146*h);if(h>=1)for(const s of[-10,0,10])flame(q.x+s,q.y,11)}},
  pour(q){PIC.oil(q)},
  icicle(q){if(q.on===2)return;const y=fallY(q),s=q.on===1&&q.t<24?Math.sin(q.t*2)*1.7:0;if(q.t<24)poly('#7fb0c8',q.x-17,0,q.x+17,0,q.x+10,12,q.x-10,12);if(q.t<24)rect(q.x-3+s,0,6,y-44,'#a8d4e8');poly('#8fc4de',q.x-10+s,y-46,q.x+10+s,y-46,q.x+s,y);poly('#eafaff',q.x-10+s,y-46,q.x-3+s,y-46,q.x+s,y)},
  rubble(q){if(q.on===2)return;const y=fallY(q),s=q.t<24?Math.sin(q.t*2)*2:0;if(!q.on||q.t<24)poly('#3d3230',q.x-22,0,q.x+22,0,q.x+12,9,q.x-14,8);g.save();g.translate(q.x+s,y-14);g.rotate(q.t*.03);poly('#5e4d46',-13,-9,3,-15,14,-6,11,10,-6,13,-15,4);poly('#8a7a6a',-13,-9,3,-15,6,-7,-7,-2);g.restore()},
  iceslab(){},slab(){},
  stone(q){const p=q.plat,y=p.y,h=17;poly('#4a2624',p.x-3,y+5,p.x+6,y,p.x+p.w-6,y,p.x+p.w+3,y+5,p.x+p.w-9,y+h,p.x+9,y+h);poly('#8a5a4a',p.x-3,y+5,p.x+6,y,p.x+p.w-6,y,p.x+p.w+3,y+5);const k=Math.min(1,(q.s||0)/50);if(k>.1)for(let i=0;i<3;i++)line('rgba(255,'+(150-90*k|0)+',40,'+k+')',1.8,p.x+10+i*p.w*.28,y+4,p.x+15+i*p.w*.28,y+13)},
  geyser(q){const t=geyT(q),y=q.y;poly('#3a1a16',q.x-16,y+5,q.x-8,y-7,q.x+8,y-7,q.x+16,y+5);g.fillStyle=t>70?'#ffb04a':'#b8330e';g.beginPath();g.ellipse(q.x,y-6,7,2.4,0,0,TAU);g.fill();if(t>70&&t<104)for(let i=0;i<4;i++)circ(q.x+Math.sin(tick*.7+i*2)*7,y-8-(tick*2+i*9)%22,2,hot[i%3]);if(t>=104&&t<152)jetOf(q.x,y,geyH(q)+y-q.y)},
  spout(q){if(q.t<46){g.globalAlpha=.4+.4*Math.sin(tick*.6);g.fillStyle='#ff7a1f';g.beginPath();g.ellipse(q.x,q.y,13,3,0,0,TAU);g.fill();g.globalAlpha=1}else if(q.t<86)jetOf(q.x,q.y,130*Math.min(1,(q.t-45)/6,(87-q.t)/7))},
  flyby(q){if(q.on!==1)return;const a=q.x+40,b=a+q.b;if(q.t<80){g.globalAlpha=.25+.25*Math.sin(tick*.5);for(let x=a;x<b;x+=16){const y=surfaceAt(x);rect(x,y-2,14,4,'#ff5a1a')}g.globalAlpha=1}
    const x=cam-140+(q.t-20)*(W+320)/95;if(q.t>20&&q.t<125){g.save();g.translate(x,58+Math.sin(tick*.1)*5);const f=Math.sin(tick*.24)*24;poly('#1a0608',-70,2,-18,-7,28,-8,58,-16,76,-9,60,-1,34,9,-14,10,-66,14);poly('#2a0a0c',-6,-4,-40,-46-f,10,-34-f*.6,26,-5);poly('#3a1012',2,-2,-14,-38-f*.8,24,-6);circ(64,-11,2,'#ffd36b');g.restore()}
    if(q.t>=80&&q.t<215){const to=a+(b-a)*Math.min(1,(q.t-80)/26),k=Math.min(1,(215-q.t)/30);for(let x=a;x<to;x+=9)flame(x,surfaceAt(x)+2,(27+hash(x)*14+Math.sin(tick*.5+x)*6)*k)}},
  chand(q){const p=q.plat,x=p.x+p.w/2,y=p.y;line('#8b8f9b',2.2,q.x,0,x,y-26);line('#8b8f9b',1.4,x,y-26,p.x+5,y);line('#8b8f9b',1.4,x,y-26,p.x+p.w-5,y);rect(p.x,y,p.w,5,'#d6ad4a');rect(p.x,y,p.w,1.6,'#ffe9a8');poly('#8a6a2a',p.x+4,y+5,p.x+p.w-4,y+5,x+8,y+14,x-8,y+14);for(let i=8;i<p.w;i+=16){rect(p.x+i-2,y+5,4,8,'#efe6d2');circ(p.x+i,y+17,8,'rgba(255,190,90,.13)');poly('#ffb03a',p.x+i-2,y+13,p.x+i,y+22,p.x+i+2,y+13)}},
  watcher(q){if(q.on===3){rect(q.X-13,q.y-7,26,7,'#66636e');return}g.save();g.translate(q.X,q.y);g.scale(q.f||-1,1);const c='#8d8a94',d='#66636e';poly(d,-12,0,-10,-30,10,-30,13,0);poly(c,-9,0,-7,-34,7,-34,8,0);circ(0,-41,7,c);poly(d,-8,-42,0,-54,8,-42);const w=q.look===false&&!q.t;line(c,5,5,-30,w?17:3,w?-34:-22);line(c,5,-4,-30,w?14:1,w?-27:-22);circ(3,-41,1.5,w?'#ff4a3a':'#3a3840');for(let i=0;i<4-q.hp;i++)line('#3a3840',1.2,-6+i*4,-28+i*3,-1+i*3,-14+i*2);g.restore()}
});
function jetOf(x,y,h){if(h<=0)return;poly('#ff5a1a',x-10,y,x-6,y-h,x+6,y-h,x+10,y);poly('#ffd36b',x-4,y,x-3+Math.sin(tick*.6)*2,y-h,x+3,y-h,x+4,y);for(let i=0;i<4;i++)circ(x-8+i*5,y-h+Math.sin(tick*.7+i)*4,5,hot[i%3])}
function drawSlab(p){
  const ice=p.slab==='iceslab',q=wild&&wild.ps.find(o=>o.plat===p),s=q&&q.on===1?Math.sin(tick*1.6)*1.5:0,x=p.x+s,T=TH[L.theme],h=ice?20:34;
  poly(ice?'#8fc4de':T.soil,x+1,p.y,x+p.w-1,p.y,x+p.w-(ice?7:3),p.y+h,x+p.w*.55,p.y+h+(ice?12:9),x+(ice?8:4),p.y+h-3);rect(x+1,p.y,p.w-2,6,ice?'#eafaff':T.top);
  if(!ice){line('rgba(0,0,0,.4)',1.2,x+p.w*.5,p.y+6,x+p.w*.45,p.y+h);line('rgba(0,0,0,.4)',1.2,x+4,p.y+19,x+p.w-4,p.y+19)}if(q&&q.on===1)line(ice?'#3f6f8f':'#1a1010',2,x+p.w*.2,p.y+1,x+p.w*.5,p.y+13,x+p.w*.75,p.y+2);
}
function drawWater(){
  if(!L.tide||!wild||L.room)return;const y=waterY();if(y>H)return;g.globalAlpha=.5;poly('#2f6a6a',cam-20,y,cam+W+20,y,cam+W+20,H+10,cam-20,H+10);g.globalAlpha=.85;
  for(let x=Math.floor(cam/18)*18-18;x<cam+W+18;x+=18)rect(x,y+Math.sin(tick*.05+x)*2,18,2.4,'#8fd0c8');g.globalAlpha=1;
  for(const p of G.ps)if(p.wet>60&&!p.dead)for(let i=-1;i<2;i++){const h=8+(p.wet-60)*.3,x=p.x+i*11;line('#7fae9a',3,x,p.y+12,x+Math.sin(tick*.2+i)*3,p.y+8-h);for(const d of[-3,0,3])line('#7fae9a',1.3,x,p.y+8-h,x+d,p.y+3-h)}
}
