'use strict';
// ───────── A living level: ambushes, traps, enemies who help each other and a chase ─────────
// A stage with a field props:[[kind,x,...]] uses this file, all other stages do not notice it.
//  sign [x,text]        a board with a short lesson
//  rope [x,from,to]     a post with a rope at x. Cut it and a tree trunk falls on everybody between from and to
//  barrel [x]           oil. A strike sends it rolling, it blows up at the first enemy. A fire arrow blows it up at once
//  swing [x,length]     a spiked log on chains. Hurts everybody, can be bounced on
//  thorns [from,to]     hurt the hero. Enemies who are knocked into them hurt themselves. Can be bounced on
//  lamp [x,y]           something to bounce on
//  bush [x,type]        a wolf, or somebody else, jumps out of it
//  grave [x,type]       a skeleton, or somebody else, climbs out of it
//  statue [x,y]         a gargoyle that plays a statue. It wakes up behind your back, or when you strike it first
//  spear [from,to]      comes out of the ground again and again: iron, fire or ice
//  jet [x]              water from below. It throws everybody up, and hurts nobody
//  drop [x]             falls from above when the hero is under it
//  armour [x,type]      an empty armour. It is not empty
//  fire [x]             a camp fire, only to look at
//  tree [x]             falls to the right when the hero passes, during the chase
//  crumble [x,y,width]  a platform that breaks under the hero and comes back
// birds:[x...]          birds that fly up when the hero comes near
// chase:{from,to,who}   something comes after the hero between these places: 'troll', 'herd', 'snow', 'flood', 'fire' or 'shadow'
// hold:{x,waves,lift}   the road is closed at x until all waves are beaten. lift: the floor goes up meanwhile
// dark:[from,to]        only a small light around the hero
// Levels without props get them from js/wildgen.js
// An enemy with a fourth field 'wait' stands still until the hero is near: ['skel',1200,300,'wait']
let wild=null;
const SWING=.026,THORN_H=14,BLAST=64;
const swingAt=q=>{const a=Math.sin(tick*SWING+q.x)*.62;return{a,x:q.x+Math.sin(a)*q.b,y:60+Math.cos(a)*q.b}};
const thornsAt=x=>!!wild&&wild.ps.some(q=>(q.k==='thorns'||q.k==='spear')&&x>q.x-16&&x<q.b+16);
function makeWild(){
  const w={hold:null,ps:L.props.map(a=>mkProp(...a)),birds:[],chase:null};
  for(const q of w.ps)if(q.k==='crumble')plats.push(q.plat={x:q.x,y:q.b,w:q.c,crumble:q});
  for(const x of L.birds||[])for(let i=0;i<5;i++)w.birds.push({x:x+i*9+hash(x+i)*6,y:GY-2,vx:0,vy:0,s:hash(x*3+i),up:0});
  return w;
}
const hurtAll=(x0,x1,y0,y1,d,kind='blast',skip)=>{for(const e of ens.slice())if(!e.gone&&!e.hidden&&e!==skip&&e.x+e.w>x0&&e.x-e.w<x1&&e.y>y0&&e.y-e.h<y1){e.shield=false;damage(e,d*(L.hpx||1),kind,e.x<(x0+x1)/2?-1:1,0);e.stun=Math.max(e.stun,30)}};
const heroIn=(x0,x1,y0,y1,src)=>{for(const p of alive()){const b=pbox(p);if(b.x1>x0&&b.x0<x1&&b.y1>y0&&b.y0<y1&&p.inv<=0){hurtPlayer(p,false,src);return true}}return false};
// Things of this file cannot be parried
UNBLOCKABLE.add('trap');const TRAP={kind:'trap'};

// ── The hero's sword against the things around
function strikeProps(p,a,cx,cy,rx,ry){
  const near=(x,y,w,h)=>Math.abs(x-cx)<rx+w&&Math.abs(y-cy)<ry+h;
  if(L.terrain)strikeHazards(p,a,near);
  for(const q of wild.ps){
    if(a.hits.has(q))continue;let hop=false;
    if(q.k==='rope'&&!q.on&&near(q.x,GY-24,6,22)){a.hits.add(q);cutRope(q)}
    else if(q.k==='barrel'&&!q.on&&near(q.x,GY-12,10,12)){a.hits.add(q);if(a.down){hop=true}else{q.on=1;q.v=p.face*4.6;q.t=90;sfx.hit();noise(.2,.2,500)}}
    else if(q.k==='statue'&&!q.on&&near(q.x,q.b-12,12,12)){a.hits.add(q);wakeStatue(q,true);hop=true}
    else if(q.k==='armour'&&!q.on&&near(q.x,GY-20,10,20)){a.hits.add(q);wakeArmour(q,true);hop=true}
    else if(q.k==='lamp'&&a.down&&near(q.x,q.b,11,12)){a.hits.add(q);q.t=30;hop=true}
    else if(q.k==='swing'&&a.down){const s=swingAt(q);if(near(s.x,s.y,26,12)){a.hits.add(q);hop=true}}
    else if((q.k==='thorns'||q.k==='spear'&&spearAt(q)===2)&&a.down&&p.vy>0&&p.x>q.x-10&&p.x<q.b+10&&p.y>GY-34){a.hits.add(q);hop=true}
    if(hop){if(a.down)bounce(p);sfx.clang();burst(cx,cy,5,['#fff','#ffe9a8'],2.4)}
  }
}
function cutRope(q){q.on=1;q.t=0;q.v=0;sfx.sword();noise(.2,.2,3500);burst(q.x,GY-30,8,['#d8c79a','#fff'],2.4)}
function wakeStatue(q,hit){
  q.on=1;const e=spawn('garg',q.x,q.b-2);e.by=q.b-60;burst(q.x,q.b-12,22,['#8d8a94','#66636e','#cfcbd8'],3.4);noise(.25,.3,900);
  if(hit){e.stun=70;e.hp*=.5;text(q.x,q.b-40,'CAUGHT YOU!','#9dff8a')}else e.vy=-2;
}
function blow(q){
  q.on=3;shake=Math.max(shake,14);sfx.boom();burst(q.x,GY-14,50,['#ff8a2a','#ffd96b','#fff','#6b4526'],6);freeze=4;
  hurtAll(q.x-BLAST,q.x+BLAST,GY-80,GY+8,9);heroIn(q.x-34,q.x+34,GY-50,GY+4,TRAP);
  for(const o of wild.ps)if(o.k==='barrel'&&o.on<2&&o!==q&&Math.abs(o.x-q.x)<BLAST+20){o.on=2;o.t=10}
  for(const o of wild.ps)if(o.k==='rope'&&!o.on&&Math.abs(o.x-q.x)<BLAST)cutRope(o);
}
// ── One frame
function wildStep(p){
  if(L.terrain)hazardStep(p);
  if(L.hold)holdStep(p);
  for(const q of wild.ps){
    if(q.k==='crumble'){crumbleStep(q);continue}
    if((q.k==='thorns'||q.k==='spear'?q.b:q.k==='rope'?q.c:q.x)<cam-(WIDE.has(q.k)?900:260)||q.x>cam+W+(WIDE.has(q.k)?500:260))continue;
    PROP[q.k]&&PROP[q.k](q,p);
  }
  if(L.terrain)for(const s of shots)if(!s.dead&&s.by)shotHazards(s);
  for(const s of shots)if(!s.dead&&s.by)for(const q of wild.ps){
    if(q.on)continue;
    if(q.k==='rope'&&Math.abs(s.x-q.x)<7&&s.y>GY-48){cutRope(q);s.dead=1}
    else if(q.k==='barrel'&&Math.abs(s.x-q.x)<11&&s.y>GY-26){if(s.k==='fire')blow(q);else{q.on=1;q.v=Math.sign(s.vx)*3.6;q.t=80}s.dead=1}
    else if(q.k==='statue'&&Math.abs(s.x-q.x)<12&&Math.abs(s.y-q.b+12)<13){wakeStatue(q,true);s.dead=1}
  }
  for(const b of wild.birds){
    if(!b.up&&Math.abs(p.x-b.x)<70+b.s*40){b.up=1;b.vx=(Math.sign(b.x-p.x)||1)*(1.2+b.s*1.6);b.vy=-1.8-b.s*1.7;if(b.s>.6)tone(1500+b.s*700,.07,'sine',.04,2300)}
    if(b.up){b.x+=b.vx;b.y+=b.vy;b.vy-=.012}
  }
  if(L.chase)chaseStep(p);
}
const PROP={
  rope(q){
    if(q.on!==1)return;q.t++;const y=trunkY(q);
    if(y>=GY-9){q.on=2;shake=16;sfx.boom();burst((q.b+q.c)/2,GY-6,46,['#6b4526','#a8764a','#7a9a5a','#cba'],6);hurtAll(q.b-6,q.c+6,GY-40,GY+4,14);heroIn(q.b,q.c,GY-26,GY,TRAP);freeze=5}
  },
  barrel(q){
    if(q.on===1){q.x+=q.v;q.t--;if(tick%4===0)parts.push({x:q.x,y:GY-20,vx:0,vy:-.6,g:0,t:18,m:18,r:2.4,c:'#ff8a3a'});
      if(!groundAt(q.x)){q.on=3;splashAt(q.x);return}
      if(q.t<=0||ens.some(e=>!e.gone&&Math.abs(e.x-q.x)<e.w+10&&e.y>GY-20))blow(q)}
    else if(q.on===2&&--q.t<=0)blow(q);
  },
  swing(q){const s=swingAt(q);heroIn(s.x-22,s.x+22,s.y-7,s.y+7,TRAP);
    if(tick%10===0)for(const e of ens)if(!e.gone&&!e.boss&&Math.abs(e.x-s.x)<22+e.w&&s.y>e.y-e.h&&s.y-8<e.y){damage(e,3,'blast',Math.cos(tick*SWING+q.x)>0?1:-1,0);e.stun=20}},
  thorns(q){heroIn(q.x+4,q.b-4,GY-THORN_H,GY+4,TRAP);
    for(const e of ens)if(!e.gone&&!e.boss&&e.y>GY-4&&e.x>q.x-4&&e.x<q.b+4&&(Math.abs(e.kb)>.5)&&!(e.thorn>tick)){e.thorn=tick+30;damage(e,3,'blast',Math.sign(e.kb),0);text(e.x,e.y-e.h-14,'OUCH!','#9dff8a')}},
  lamp(q){if(q.t>0)q.t--},
  bush(q,p){if(!q.on&&p.x>q.x-120&&!wild.chase){q.on=1;q.t=34;noise(.3,.14,2600)}
    if(q.on===1){if(q.t%5===0)burst(q.x,GY-14,3,['#4f7a37','#2f4a22'],1.8);if(--q.t<=0){q.on=2;const e=spawn(q.b||'wolf',q.x,GY-4);e.face=p.x<q.x?-1:1;e.vy=-5.6;e.turn=40;if(e.t==='wolf')sfx.roar();else tone(300,.12,'square',.1,520);burst(q.x,GY-14,18,['#4f7a37','#6f9a4a','#2f4a22'],3.6)}}},
  grave(q,p){if(!q.on&&p.x>q.x-80){q.on=1;q.t=44;noise(.4,.2,500)}
    if(q.on===1){if(q.t%4===0)burst(q.x,GY-1,3,['#3b2b20','#6a5040'],2);if(--q.t<=0){q.on=2;const e=spawn(q.b||'skel',q.x,GY);e.face=p.x<q.x?-1:1}}},
  armour(q,p){if(!q.on&&p.x>q.x-46&&!wild.chase){q.on=1;q.t=30;tone(500,.2,'square',.05,300)}if(q.on===1&&--q.t<=0)wakeArmour(q)},
  spear(q){const s=spearAt(q);if(s===2)heroIn(q.x+3,q.b-3,GY-30,GY+4,TRAP);if(s===2&&(tick+q.x|0)%150===96&&onScreen(q)){noise(.12,.12,L.theme==='cave'||L.theme==='fire'?700:4000)}
    if(s===2)for(const e of ens)if(!e.gone&&!e.boss&&e.y>GY-4&&e.x>q.x&&e.x<q.b&&(Math.abs(e.kb)>.5||e.stun>0)&&!(e.thorn>tick)){e.thorn=tick+40;damage(e,4*(L.hpx||1),'blast',Math.sign(e.kb)||1,0)}},
  jet(q){if(!jetUp(q))return;if(tick%3===0)parts.push({x:q.x+rnd(-7,7),y:GY-rnd(60,110),vx:rnd(-1,1),vy:-1,g:.12,t:26,m:26,r:1.8,c:'#bfe6f0'});
    for(const o of[...alive(),...ens])if(!o.boss&&!o.gone&&!o.fly&&Math.abs(o.x-q.x)<13&&o.y>GY-70&&o.vy>-3&&!EN[o.t]?.fly&&!FLYER.has(o.k)){o.vy=o.max?-7.5:-9.4;o.on=false;if(!o.max){o.pogo=30;o.dj=Math.max(o.dj,1);if(o.atk&&o.atk.down)o.atk=null;o.stuck=0}noise(.15,.16,2200)}},
  drop(q,p){if(!q.on&&Math.abs(p.x+p.vx*20-q.x)<24){q.on=1;q.t=0;noise(.1,.16,3000)}if(q.on!==1)return;q.t++;const y=dropY(q);
    if(q.t>22){heroIn(q.x-8,q.x+8,y-24,y+4,TRAP);if(y>=GY){q.on=2;q.t=0;const ice=TH[L.theme].base==='ice';shake=Math.max(shake,5);noise(.2,.3,ice?5000:900);burst(q.x,GY-4,18,ice?['#e8fbff','#8fdcff','#fff']:['#6d3a30','#8a5a4a','#33191a'],3.6);hurtAll(q.x-16,q.x+16,GY-40,GY+4,6)}}},
  statue(q,p){if(!q.on&&p.x>q.x+62&&p.on){wakeStatue(q)}},
  tree(q,p){
    if(!q.on&&wild.chase&&wild.chase.on===2&&p.x>q.x-60){q.on=1;q.t=0;noise(.5,.3,700);tone(140,.4,'sawtooth',.12,70)}
    if(q.on===1){q.t++;if(q.t===50){q.on=2;shake=12;sfx.boom();burst(q.x+70,GY-6,34,['#4f7a37','#6b4526','#a8764a'],5);heroIn(q.x+22,q.x+122,GY-24,GY+2,TRAP);hurtAll(q.x+14,q.x+122,GY-30,GY+2,20);plats.push(q.plat={x:q.x+12,y:GY-20,w:112,trunk:1})}}
    if(q.on===2&&wild.chase&&wild.chase.x>q.x-10){q.on=3;plats=plats.filter(o=>o!==q.plat);burst(q.x+50,GY-14,40,['#6b4526','#a8764a','#4f7a37'],6);shake=10;sfx.axe()}
  }
};
const spearAt=q=>{const t=(tick+q.x|0)%150;return t<62?0:t<96?1:2}; // down, warning, up
const jetUp=q=>(tick+q.x|0)%170>112,dropY=q=>q.t<22?46:46+Math.pow(q.t-22,2)*.34;
function wakeArmour(q,hit){q.on=2;const e=spawn(q.b||'knight',q.x,GY);e.face=G.ps[0].x<q.x?-1:1;burst(q.x,GY-20,12,['#fff','#ffb12a'],2.6);sfx.clang();if(hit){e.stun=80;e.shield=false;e.hp*=.5;text(q.x,GY-56,'CAUGHT YOU!','#9dff8a')}else text(q.x,GY-56,'!','#ff6a4a')}
const trunkY=q=>66+Math.min(q.t*q.t*.55,GY-75);
function splashAt(x){burst(x,334,16,['#8ab4cc','#cfe6f0','#3d6a86'],3.5);noise(.2,.2,1200)}
function crumbleStep(q){
  if(!q.on&&alive().some(p=>p.on&&p.plat===q.plat)){q.on=1;q.t=42;noise(.2,.18,900)}
  if(q.on===1){if(q.t%6===0)burst(rnd(q.x,q.x+q.c),q.b+8,2,['#6b4a2c','#a8764a'],1.4);if(--q.t<=0){q.on=2;q.t=170;plats=plats.filter(o=>o!==q.plat);burst(q.x+q.c/2,q.b+4,20,['#6b4a2c','#a8764a'],3);noise(.25,.25,600)}}
  else if(q.on===2&&--q.t<=0){q.on=0;plats.push(q.plat)}
}
// ── Enemies who think a little more. Returns true when the usual behaviour must wait
const drumming=e=>e.k!=='drummer'&&!e.boss&&ens.some(d=>d.k==='drummer'&&!d.gone&&d.stun<=0&&Math.abs(d.x-e.x)<330);
function flingBack(e,dx){e.flung=2;e.vx=(Math.sign(dx)||1)*6.2;e.vy=-2.6;e.by_=null;sfx.clang();freeze=5;text(e.x,e.y-44,'BACK TO YOU!','#8fdcff')}
function wildEnemy(e,p,dx,ad,dir,v){
  if(e.flung){
    e.kb=0;e.stun=0;e.ph+=.5;e.x+=e.vx;e.vy+=.2;e.y+=e.vy;
    if(e.flung===2)for(const o of ens)if(o!==e&&!o.gone&&!o.boss&&Math.abs(o.x-e.x)<o.w+e.w&&Math.abs(o.y-o.h/2-e.y+e.h/2)<o.h/2+16){e.flung=0;o.shield=false;damage(o,9,'blast',Math.sign(e.vx),0);o.stun=60;damage(e,99,'blast',-Math.sign(e.vx),0);shake=10;sfx.boom();return true}
    if(e.vy>0&&e.y>=GY&&groundAt(e.x)){e.y=GY;e.vy=0;e.vx=0;const k=e.flung;e.flung=0;e.stun=24;burst(e.x,GY,8,['#a98','#dcb'],2);if(k===2)damage(e,99,'blast',1,0)}
    return true;
  }
  if(e.wait){
    if(e.k!=='garg')phys(e);e.vx=0;e.face=dir;
    if(ad<118||e.hp<e.max||e.stun>0){for(const o of ens)if(o.wait&&Math.abs(o.x-e.x)<170){o.wait=0;o.cd=Math.max(o.cd,30);text(o.x,o.y-o.h-6,'!','#ff6a4a')}}
    if(e.wait)return true;
  }
  if(wild.chase&&wild.chase.on===2&&e.x<wild.chase.x+34){damage(e,99,'blast',1,0);return true} // the troll does not look where he runs
  if(e.k==='ogre'&&e.stun<=0){
    if(e.at===19)hurtAll(e.x+e.face*30-34,e.x+e.face*30+34,GY-30,GY+4,4,'blast',e); // friends should stand somewhere else
    if(e.lift>0){e.vx=0;phys(e);e.face=dir;const s=e.held;
      if(s.gone){e.lift=0;return true}
      s.x=e.x+e.face*8;s.y=e.y-50;s.vx=s.vy=0;s.kb=0;s.stun=2;s.face=dir;
      if(--e.lift<=0){const T=44;s.stun=0;s.flung=1;s.vx=clamp(dx/T,-5.5,5.5);s.vy=(p.y-s.y)/T-.1*T;sfx.axe();e.cd=90;e.hurl=tick+260}
      return true}
    if(!e.at&&ad>105&&ad<330&&!(e.hurl>tick)&&onScreen(e)){const s=ens.find(o=>o.k==='skel'&&!o.gone&&!o.flung&&o.stun<=0&&Math.abs(o.x-e.x)<70&&Math.abs(o.y-e.y)<20);
      if(s){e.held=s;e.lift=40;text(e.x,e.y-74,'COME HERE, YOU!','#ffb04a');sfx.roar();return true}}
  }
  return false;
}
AI.drummer=(e,p,dx,ad,dir,v)=>{ // everybody near him is faster. He himself is not a hero
  const to=-dir,nx=e.x+to*18,ok=groundAt(nx)&&!thornsAt(nx)&&nx<cam+W-16;e.face=ad<150&&ok?to:dir;e.vx=ad<150&&ok?to*1.5:0;if(e.vx)e.ph+=.2;phys(e);
  if(e.age%24===0&&onScreen(e)){tone(95,.12,'sine',.3,55);noise(.05,.14,300);e.beat=8;if(e.age%72===0)text(e.x,e.y-46,'BOOM!','#ffb04a')}if(e.beat>0)e.beat--;
};
DRAW.drummer=e=>{if(e.t==='drumman')drawMan(e,{coat:'#8a5a2a',dark:'#5e3c1a',hat:'iron',arm:'knife'});else drawSkel(e);const b=e.beat>0?2:0;g.fillStyle='#8a2a34';g.beginPath();g.ellipse(9,-15,9+b,7+b,0,0,TAU);g.fill();g.fillStyle='#e8dcc0';g.beginPath();g.ellipse(9,-18,8+b,3.4,0,0,TAU);g.fill();line('#6b4526',2,4,-24,9,-19-(e.beat>4?0:7));line('#d6ad4a',1.4,-5,-26,10,-14);
  if(e.beat>0){g.strokeStyle='rgba(255,176,74,'+e.beat/14+')';g.lineWidth=2;g.beginPath();g.arc(8,-18,(9-e.beat)*7+10,0,TAU);g.stroke()}};
DRAW.drumman=DRAW.drummer;
// ── The troll runs after the hero
function chaseStep(p){
  const C=L.chase;let c=wild.chase;
  if(!c){if(p.x>C.from&&p.x<C.to-200&&p.on&&!p.dead){c=wild.chase={on:1,t:80,x:cam-70,y:GY,vy:0,ph:0};sfx.roar();shake=8;text(p.x,p.y-64,WHO[C.who||'troll'],'#ff6a4a')}return}
  const wall=(C.who||'troll')!=='troll',low=C.who==='herd';
  if(c.on===3&&wall){c.x-=2.2;c.h=(c.h??1)*.965;if(c.h<.05||c.x<cam-90)c.on=4;return} // sinks back
  if(c.on===3){ // jumps over the hero and waits at the end
    c.x+=7;c.y+=c.vy;c.vy+=.3;c.ph+=.1;if(c.x>cam+W+120)c.on=4;return}
  if(c.on===4)return;
  spawnT=Math.max(spawnT,120);if(p.dead||p.out){c.rest=60;return}if(c.rest>0){c.rest--;return} // he waits for a hero who has just come back
  if(c.on===1){c.t--;if(c.t%16===0){shake=7;tone(60,.2,'sine',.4,34);burst(cam+rnd(0,40),rnd(120,280),8,['#4f7a37','#6b4526'],3)}
    if(c.t<=0){c.on=2;c.x=Math.max(cam-50,p.x-330);text(p.x,p.y-64,'RUN!','#ff4a3a');sfx.roar();shake=14;burst(cam+30,200,50,['#4f7a37','#6b4526','#a8764a'],7)}return}
  const v=(C.v||1.86)+.2*clamp((c.x-C.from)/(C.to-C.from),0,1);c.x=Math.max(c.x+v,cam+16);c.ph+=.2;c.t++;
  if(c.t%19===0){shake=Math.max(shake,5);tone(58,.16,'sine',.35,34);burst(c.x+20,GY,6,['#987','#654'],2.4)}
  if(wall){if(c.t%5===0)burst(c.x+rnd(0,26),rnd(140,GY),2,WALLS[C.who],2.4);if(c.t%130===90&&C.who!=='flood'&&!low)eshot(p.x+p.vx*52+rnd(-10,30),-8,0,1.2,C.who==='snow'?'ice':C.who==='shadow'?'orb':'fire',.09,7)}
  else if(c.t%150===90&&p.x-c.x>150){const T=46;eshot(c.x+34,GY-90,(p.x+p.vx*T*.8-c.x-34)/T,-2.6,'rock',.15,9);sfx.axe()}
  cam=clamp(Math.max(cam,c.x-24),0,L.len-W);
  const arm=wall&&!low?24:44;
  for(const q of alive())if(q.x<c.x+arm&&(wall&&!low||q.y>GY-(low?44:96))){if(q.inv<=0)hurtPlayer(q,false,TRAP);q.x=Math.max(q.x,c.x+arm+2);q.vx=5;q.vy=Math.min(q.vy,-4)}
  if(c.x>C.to||cam>=L.len-W-160){c.on=3;c.vy=-9;sfx.roar();shake=10}
}
const WHO={troll:'SOMETHING BIG IS COMING',snow:'THE MOUNTAIN IS FALLING',flood:'THE WATER IS COMING',fire:'THE FIRE IS COMING',herd:'STAMPEDE!',shadow:'THE DARK IS COMING'};
const WALLS={snow:['#fff','#dff2fa','#a8cfe4'],flood:['#8fc8d0','#4f8c86','#dff2fa'],fire:['#ff7a1f','#ffd36b','#ff4a1a'],herd:['#b9a88c','#8a765a','#d8c7a4'],shadow:['#2a0f3a','#5a1a6a','#120818']};
function drawBull(x,y,n){const s=Math.sin(tick*.45+n*2)*8,b=Math.abs(Math.cos(tick*.45+n*2))*4,k=['#4a3428','#5a4030','#3a2820'][n%3];g.save();g.translate(x,y-b);for(const [a,q] of[[-16,s],[-10,-s],[12,s],[18,-s]])line('#241812',4,a,-14,a+q,0);g.fillStyle=k;g.beginPath();g.ellipse(0,-22,26,13,0,0,TAU);g.fill();circ(14,-28,12,k);circ(28,-22,8,k);poly('#e8dcc0',27,-29,36,-38,32,-26);poly('#e8dcc0',22,-29,26,-40,27,-28);circ(30,-24,1.6,'#ff4a2a');line(k,3,-25,-24,-34,-30+s*.4);g.restore()}
function drawWall(c,who){
  if(who==='herd'){const h=c.h??1;g.save();g.globalAlpha=h;for(let i=0;i<14;i++)circ(c.x-90+hash(i)*110+Math.sin(tick*.2+i)*6,GY-8-hash(i+4)*50,12+hash(i+7)*16,'rgba(185,168,140,.22)');for(let i=5;i>=0;i--)drawBull(c.x+16-(i%3)*48-(i>2?22:0),GY-(i>2?9:0),i);g.restore();return}
  c={...c,x:c.x+12};const h=c.h??1,C=WALLS[who],lo={snow:'#6f9ab8',flood:'#24555a',fire:'#8a1f0c',shadow:'#050208'}[who],top=who==='flood'?120:70;g.save();g.globalAlpha=Math.min(1,h*1.6);
  const edge=(d,k,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(cam-20,H);const t=H-(H-top-d)*h;g.lineTo(cam-20,t);for(let y=t;y<=H;y+=12){const q=(y-t)/(H-t);g.lineTo(c.x+d*-.6+Math.sin(y*.05+tick*k)*7+(who==='fire'?Math.sin(y*.21-tick*.6)*8:0)+(who==='snow'?q*22:Math.sin(q*Math.PI)*22),y)}g.lineTo(cam-20,H);g.fill()};
  edge(0,.22,C[2]);edge(16,.18,C[1]);edge(34,.14,C[0]);edge(60,.1,who==='fire'?'#ffb04a':lo);
  for(let i=0;i<16;i++){const y=top+hash(i)*(H-top),x=c.x-hash(i+9)*70+Math.sin(tick*.2+i)*8;circ(x+(who==='snow'?16:6),y,3+hash(i+3)*8,C[i%3])}
  if(who==='shadow')for(let i=0;i<7;i++)if((tick+i*37)%160>12)for(const s of[0,8])circ(c.x-26-hash(i)*70+s,110+hash(i+5)*150+Math.sin(tick*.05+i)*8,2.2,'#ff3b55');
  g.restore();
}
function drawHunter(){
  const c=wild.chase;if(!c||c.on<2||c.on===4)return;
  if((L.chase.who||'troll')!=='troll'){drawWall(c,L.chase.who);return}
  g.save();g.translate(c.x,c.y);if(c.on===2)g.rotate(.09);drawTroll({ph:c.ph*1.6,vx:2,st:c.on===3?'air':'run',age:tick},false);g.restore();
}
// ── The road closes: beat everybody who comes. On a lift the walls run down meanwhile
function holdStep(p){
  const h=L.hold;let q=wild.hold;
  if(!q){if(cam<h.x||p.dead||p.out||p.x<h.x+90||boss)return;if(cam>h.x+60){wild.hold={on:3,run:0,y:0};return}
    q=wild.hold={on:1,n:0,t:50,foes:[],age:0,run:0,y:0};shake=9;sfx.boom();text(p.x,p.y-60,h.lift?'THE LIFT MOVES':'IT IS A TRAP','#ff6a4a');
    if(h.lift){q.kept=plats.filter(o=>o.x<h.x+W&&o.x+o.w>h.x&&!o.gr&&!o.crumble);plats=plats.filter(o=>!q.kept.includes(o));plats.unshift(q.floor={x:h.x-24,y:GY,w:W+48,gr:true,lift:1})}
    for(const e of ens)if(!e.gone&&e.x<h.x+20){starFoe(e);e.gone=true}}
  if(q.on!==1){if(q.run>0)q.run=Math.max(0,q.run-.02);q.y+=q.run*3;return}
  cam=h.x;spawnT=Math.max(spawnT,90);q.age++;if(h.lift){q.run=Math.min(1,q.run+.015);q.y+=q.run*3;if(tick%40===0)noise(.06,.07,260)}
  if(p.dead||p.out)return;
  if(q.age>2700||q.foes.filter(e=>!e.gone&&e.y<H).length<=(q.n<h.waves.length?1:0)&&--q.t<=0){ // nobody waits longer than 45 seconds
    if(q.n>=h.waves.length||q.age>2700){q.on=2;if(q.kept)plats.push(...q.kept);shake=8;sfx.boom();text(p.x,p.y-60,h.lift?'THE LIFT STOPS':'THE WAY IS OPEN','#9dff8a');return}
    const w=h.waves[q.n++];w.forEach((t,i)=>{let x=h.x+(i%2?W-70-i*22:70+i*22);if(!h.lift)for(let k=0;k<20&&!groundAt(x);k++)x+=x<h.x+W/2?12:-12;const e=spawn(t,x,EN[t].fly?80:-10);e.face=x<p.x?1:-1;burst(x,30,8,['#cba','#987'],2);q.foes.push(e)});q.t=50}
}
function drawHoldBack(){ // the shaft of the lift
  const q=wild.hold;if(!q||!L.hold.lift||q.y<=0||cam>L.hold.x+W)return;const T=TH[L.theme],a=q.on===1?Math.min(1,q.age/50):q.run;if(a<=0)return;
  g.save();g.globalAlpha=a;rect(cam,0,W,H,T.near);const o=q.y%44;for(let r=-1;r<9;r++)for(let i=-1;i<11;i++){const x=cam+i*64+((r+(q.y/44|0))%2?32:0),y=r*44+o;rect(x+2,y+2,60,40,hash(i*7+((r-(q.y/44|0))%50))>.6?T.mid:T.soil2)}
  for(let k=0;k<2;k++){const y=((q.y*1.0+k*260)%520)-80;circ(cam+W*(k?.78:.22),y+10,46,'rgba(255,160,70,.1)');rect(cam+W*(k?.78:.22)-9,y,18,26,'#0a070c');circ(cam+W*(k?.78:.22),y+13,5+Math.sin(tick*.4)*1.5,'#ffb04a')}
  g.globalAlpha=a;for(const x of[24,W-30]){rect(cam+x,0,6,GY,'#3a3a44');for(let y=-20+(q.y%20);y<GY;y+=20){circ(cam+x+3,y,4,'#8b8f9b');circ(cam+x+3,y,1.8,'#23232b')}}g.restore();
}
function drawHoldFront(){
  const h=L.hold,q=wild.hold;if(!q)return;
  if(q.on===1&&!h.lift||q.on===2&&!h.lift&&(q.gone=(q.gone||0)+.04)<1){const k=q.on===1?Math.min(1,q.age/14):1-q.gone,st=styleOf(L.theme);
    for(const x of[h.x+2,h.x+W-16]){const y=GY-150*k;for(let i=0;i<3;i++){if(st==='castle'||st==='fire'||st==='cave'){rect(x+i*5,y,3,150*k,'#5d6370');poly('#8b93a3',x+i*5-1,y,x+i*5+1.5,y-9,x+i*5+4,y)}else{poly(i%2?'#4a3626':'#6b4526',x+i*5-1,GY,x+i*5,y+i*7,x+i*5+3,y-10+i*7,x+i*5+5,GY)}}for(let j=1;j<5;j++)rect(x-1,GY-j*32*k,17,3,st==='castle'?'#3a3f4a':'#3a2618')}}
}
function drawDark(){
  const d=L.dark,p=G.ps[0];if(!d)return;const a=clamp((p.x-d[0])/140,0,1)*clamp((d[1]-p.x)/140,0,1);if(a<=0||boss)return;
  const x=clamp(p.x,cam,cam+W),y=p.y-20,R=112+Math.sin(tick*.13)*4+Math.sin(tick*.31)*2,gr=g.createRadialGradient(x,y,26,x,y,R);gr.addColorStop(0,'rgba(4,2,8,0)');gr.addColorStop(.55,'rgba(4,2,8,'+.45*a+')');gr.addColorStop(1,'rgba(4,2,8,'+.95*a+')');
  g.fillStyle=gr;g.fillRect(cam-20,-20,W+40,H+40);g.globalAlpha=a;for(const e of ens)if(!e.gone&&!e.hidden&&Math.hypot(e.x-x,e.y-y)>R*.7&&tick%90>4){for(const s of[0,5])circ(e.x+e.face*3+s*e.face,e.y-e.h*.82,1.4,'#ff4a2a')}
  for(const b of bad)circ(b.x,b.y,5,'rgba(255,170,90,.5)');g.globalAlpha=1;
}
// ── Pictures
const METAL=()=>['castle','cave','fire'].includes(styleOf(L.theme)),STONE=()=>TH[L.theme].base;
const spikes=(x0,x1,y,h,c)=>{for(let x=x0;x<x1;x+=8)poly(c,x,y,x+4,y-h-hash(x)*5,x+8,y)};
const PIC={ // the older things are drawn for ground at 300, drawProps moves them
  sign(q){rect(q.x-1.5,GY-26,3,26,'#4a3020');poly('#8a5f38',q.x-15,GY-40,q.x+15,GY-41,q.x+16,GY-25,q.x-14,GY-24);line('#4a3020',1,q.x-10,GY-35,q.x+10,GY-35.5);line('#4a3020',1,q.x-10,GY-30,q.x+6,GY-30.4);
    const p=G.ps[0],n=1-clamp((Math.abs(p.x-q.x)-95)/40,0,1);if(n>0&&state==='play'){g.globalAlpha=n;const l=q.b.split('|'),m=Math.max(130,...l.map(s=>s.length*3.5+8));l.forEach((s,i)=>txt(s,clamp(q.x,cam+m,cam+W-m),GY-52-(l.length-1-i)*15,12.5,i?'#f3eee2':'#ffe9a8'));g.globalAlpha=1}},
  rope(q){const y=q.on===2?GY-9:q.on?trunkY(q):66;
    if(!q.on){line('#c9b48a',1.6,q.x,GY-34,q.x+3,0);line('#c9b48a',1.6,q.b+16,y,q.b+16,0);line('#c9b48a',1.6,q.c-16,y,q.c-16,0)}
    rect(q.x-4,GY-30,8,30,'#5a3c24');rect(q.x-5,GY-31,10,3,'#8a5f38');if(!q.on){line('#e6d6a8',3,q.x-5,GY-22,q.x+5,GY-20);line('#e6d6a8',3,q.x-5,GY-17,q.x+5,GY-15);if((tick>>4)%3===0)circ(q.x+6,GY-24,1.4,'#fff')}
    if(styleOf(L.theme)==='castle'){const m=(q.b+q.c)/2;if(q.on!==2)line('#8b8f9b',2.4,m,q.on?y-40:0,m,y-14);poly('#8a6a2a',q.b,y-3,q.c,y-3,q.c-10,y+8,q.b+10,y+8);rect(q.b,y-6,q.c-q.b,4,'#d6ad4a');line('#d6ad4a',1.6,q.b+6,y-5,m,y-26,q.c-6,y-5);for(let x=q.b+8;x<q.c;x+=17){rect(x-2,y-14,4,9,'#efe6d2');if(q.on!==2){circ(x,y-18,7,'rgba(255,190,90,.18)');poly('#ffb03a',x-2.4,y-14,x+Math.sin(tick*.4+x)*1.4,y-23,x+2.4,y-14)}poly('#cfd4da',x-3,y+7,x,y+16,x+3,y+7)}return}
    if(STONE()==='cave'||STONE()==='ice'){const a=STONE()==='ice'?['#8fc4de','#dff4fc','#bfe6f5']:['#33191a','#6d3a30','#4a2624'];rect(q.b,y-14,q.c-q.b,16,a[0]);rect(q.b,y-14,q.c-q.b,4,a[1]);for(let x=q.b;x<q.c-8;x+=20)poly(a[(x/20|0)%2?2:0],x,y+1,x+10,y+14+hash(x)*12,x+20,y+1);return}
    rect(q.b,y-10,q.c-q.b,20,'#6b4526');rect(q.b,y-10,q.c-q.b,5,'#8a5f38');for(let x=q.b+14;x<q.c-6;x+=22)poly('#cfd4da',x-5,y+9,x,y+20,x+5,y+9);circ(q.b,y,10,'#a8764a');circ(q.b,y,5,'#8a5f38')},
  barrel(q){if(q.on===3)return;g.save();g.translate(q.x,GY-12);if(q.on===1){g.translate(0,2);g.rotate(tick*.3*Math.sign(q.v))}poly('#7a4a26',-8,-12,8,-12,10,0,8,12,-8,12,-10,0);rect(-9,-8,18,2.4,'#3a3a44');rect(-9,6,18,2.4,'#3a3a44');poly('#ff8a2a',0,-5,4,1,0,5,-4,1);g.restore()},
  swing(q){const s=swingAt(q);line('#8b8f9b',2,q.x-6,0,s.x-14,s.y);line('#8b8f9b',2,q.x+6,0,s.x+14,s.y);g.save();g.translate(s.x,s.y);g.rotate(-s.a*.4);if(METAL()){poly('#6d7480',-26,-4,26,-4,18,13,0,19,-18,13);poly('#dfe4ea',-24,3,24,3,17,12,0,18,-17,12);rect(-27,-8,54,6,'#4a2f1b');g.restore();return}for(let x=-18;x<=18;x+=9){poly('#dfe4ea',x-4,-5,x,-14,x+4,-5);poly('#dfe4ea',x-4,5,x,14,x+4,5)}rect(-25,-7,50,14,'#6b4526');rect(-25,-7,50,4,'#8a5f38');g.restore()},
  thorns(q){const b=STONE();if(b==='ice'||METAL()){const c=b==='ice'?['#8fc4de','#eafaff']:['#4b5361','#aeb9c6'];spikes(q.x,q.b,GY+1,15,c[0]);for(let x=q.x+2;x<q.b-4;x+=8)poly(c[1],x,GY+1,x+2,GY-12-hash(x-2)*5,x+3.4,GY+1);return}spikes(q.x,q.b,GY+1,15,'#1a1420');spikes(q.x+3,q.b-3,GY+1,10,'#5a2a3a');for(let x=q.x+6;x<q.b;x+=17)circ(x,GY-9-hash(x)*5,1.5,'#c0304a')},
  lamp(q){const s=q.t>0?Math.sin(q.t*.7)*q.t*.12:Math.sin(tick*.03+q.x)*1.5;line('#5a4a3a',1.4,q.x,0,q.x+s,q.b-10);circ(q.x+s,q.b,20,'rgba(140,235,200,.13)');circ(q.x+s,q.b,9,'#2f6a5a');circ(q.x+s,q.b,7,q.t>0?'#eafff4':'#7fe6c0');rect(q.x+s-5,q.b-11,10,3,'#3a2a1c')},
  bush(q){const ic=STONE()==='ice',s=q.on===1?Math.sin(tick*1.3)*2:0,c=ic?(q.on===2?'#a8c4d4':'#dcecf5'):METAL()?(q.on===2?'#241c1c':'#3a2c28'):q.on===2?'#22361c':'#2f4a22';for(const [x,y,r] of[[-14,-8,10],[0,-13,13],[14,-8,10]])circ(q.x+x+s,GY+y,r,c);for(let i=0;i<6;i++)circ(q.x-16+i*6+s,GY-8-(i%3)*5,3,ic?'#fff':METAL()?'#5a4638':'#47692f');if(!q.on&&tick%130<100){circ(q.x-3,GY-12,1.3,'#ff5a3a');circ(q.x+4,GY-12,1.3,'#ff5a3a')}},
  grave(q){poly('#5a5866',q.x+10,GY,q.x+10,GY-20,q.x+16,GY-26,q.x+22,GY-20,q.x+22,GY);line('#3a3844',1.4,q.x+16,GY-21,q.x+16,GY-12);line('#3a3844',1.4,q.x+13,GY-18,q.x+19,GY-18);poly('#4a382a',q.x-14,GY+1,q.x-6,GY-5,q.x+6,GY-5,q.x+12,GY+1);if(q.on===1){const h=(44-q.t)*.5;line('#e6dec4',3,q.x-2,GY,q.x-3+Math.sin(tick*.5)*2,GY-h);circ(q.x-3+Math.sin(tick*.5)*2,GY-h,2.6,'#e6dec4')}},
  armour(q){if(q.on===2)return;g.save();g.translate(q.x+(q.on?Math.sin(tick*1.6)*1.2:0),GY);g.scale(-1,1);const D=EN[q.b]||{};drawKnight({ph:0,vx:0,at:0,pal:D.pal,shield:true,st:'',bare:0});g.restore();g.save();g.globalAlpha=q.on?.2:.45;rect(q.x-16,GY-46,32,46,TH[L.theme].near);g.restore();rect(q.x-15,GY-4,30,4,'#55525e');if(q.on)circ(q.x-4,GY-35,1.8,'#ff3a2a')},
  spear(q){const s=spearAt(q),b=STONE(),hot=b==='cave'||L.theme==='fire',t=(tick+q.x|0)%150;rect(q.x,GY,q.b-q.x,4,'#0c0a10');for(let x=q.x+5;x<q.b;x+=9)circ(x,GY+2,2,hot?'#ff7a1f':'#3a3f4a');
    if(s===1){if(hot)for(let x=q.x+5;x<q.b;x+=9)circ(x+Math.sin(tick+x),GY-3-(tick+x)%8,1.6,'#ffb04a');else for(let x=q.x+4;x<q.b-4;x+=9)poly('#dfe4ea',x,GY+1,x+3,GY-6-Math.sin(tick)*1.5,x+6,GY+1)}
    if(s===2){const h=34*Math.min(1,(t-95)/5,(150-t)/6);if(hot)for(let x=q.x+4;x<q.b;x+=8){const f=h+Math.sin(tick*.7+x)*6;poly('#ff5a1a',x-6,GY,x,GY-f-6,x+6,GY);poly('#ffd36b',x-3,GY,x,GY-f*.6,x+3,GY)}
      else for(let x=q.x+4;x<q.b-4;x+=9){rect(x+1.6,GY-h+6,2.8,h-6,b==='ice'?'#8fc4de':'#6b4526');poly(b==='ice'?'#eafaff':'#dfe4ea',x-1,GY-h+8,x+3,GY-h-4,x+7,GY-h+8)}}},
  jet(q){const u=jetUp(q),t=(tick+q.x|0)%170;poly('#2a2a30',q.x-15,GY+3,q.x-10,GY-4,q.x+10,GY-4,q.x+15,GY+3);circ(q.x,GY-3,6,'#4f8c86');if(!u&&t>84&&tick%4<2)circ(q.x+rnd(-5,5),GY-8-rnd(0,8),1.8,'#cfe6f0');
    if(u){const h=108*Math.min(1,(t-112)/6,(170-t)/8);g.globalAlpha=.7;poly('#6fb0ac',q.x-9,GY-3,q.x-6,GY-h,q.x+6,GY-h,q.x+9,GY-3);poly('#dff2fa',q.x-3,GY-3,q.x-2+Math.sin(tick*.5)*2,GY-h,q.x+3,GY-h,q.x+3,GY-3);g.globalAlpha=1;for(let i=0;i<5;i++)circ(q.x-10+i*5,GY-h+Math.sin(tick*.6+i)*4,5,'#bfe6f0')}},
  drop(q){if(q.on===2)return;const y=dropY(q),s=q.on===1&&q.t<22?Math.sin(q.t*2)*1.6:0,c=STONE()==='ice'?['#8fc4de','#eafaff']:STONE()==='cave'?['#4a2624','#7a463c']:['#5a5866','#8d8a94'];if(!q.on||q.t<22)rect(q.x-11,0,22,14,c[0]);poly(c[0],q.x-10+s,y-44,q.x+10+s,y-44,q.x+s,y);poly(c[1],q.x-10+s,y-44,q.x-3+s,y-44,q.x+s,y)},
  statue(q){rect(q.x-12,q.b-4,24,4,'#55525e');if(!q.on){g.save();g.translate(q.x,q.b-2);g.scale(-1,1);g.filter='grayscale(1) brightness(1.15)';drawGarg({ph:.6});g.restore();if(tick%220<8)circ(q.x-5,q.b-20,1.4,'#ffe03a')}},
  fire(q){line('#5a3c24',4,q.x-9,GY-2,q.x+9,GY-5);line('#5a3c24',4,q.x+9,GY-2,q.x-9,GY-5);circ(q.x,GY-14,34,'rgba(255,150,50,.1)');const f=Math.sin(tick*.4)*3;poly('#ff7a2a',q.x-8,GY-4,q.x+f,GY-26,q.x+8,GY-4);poly('#ffe08a',q.x-4,GY-4,q.x+f*.6,GY-16,q.x+4,GY-4)},
  tree(q){if(q.on===3){rect(q.x-7,GY-20,14,20,'#2c2018');poly('#a8764a',q.x-7,GY-20,q.x-2,GY-27,q.x+2,GY-19,q.x+7,GY-24,q.x+7,GY-18);return}
    const f=q.on===2?1:q.on?Math.pow(clamp((q.t-16)/34,0,1),2.4):0,sh=q.on===1&&q.t<18?Math.sin(q.t*2)*.02:0;g.save();g.translate(q.x,GY-8*f);g.rotate(f*Math.PI/2*.985+sh);
    poly('#2c2018',-9,4,-6,-122,6,-122,10,4);poly('#4a3626',-9,4,-6,-122,-2,-122,-2,4);for(const [y,w] of[[-72,34],[-92,30],[-112,24]])poly('#1f3a22',-w*(1-f*.6),y,0,y-34,w*(1-f*.45),y);g.restore()},
  crumble(q){if(q.on===2)return;const s=q.on===1?Math.sin(tick*1.5)*1.6:0;for(let x=0;x<q.c;x+=20){rect(q.x+x+s,q.b+(x%40?1:0),18,8,x%40?'#7a5636':'#6b4a2c');line('#3a2618',1,q.x+x+5+s,q.b+1,q.x+x+9+s,q.b+7)}}
};
const OLD_PIC=new Set(['sign','bush','grave','fire']);
function drawProps(){
  for(const q of wild.ps)if(WIDE.has(q.k)?q.x<cam+W+700&&q.x>cam-900:q.x<cam+W+180&&(q.k==='thorns'?q.b:q.k==='rope'||q.k==='crumble'?q.x+260:q.x)>cam-180){const m=OLD_PIC.has(q.k)&&q.y!==GY;if(m){g.save();g.translate(0,q.y-GY)}PIC[q.k](q);if(m)g.restore()}
  for(const b of wild.birds)if(b.x>cam-20&&b.x<cam+W+20&&b.y>-20){const f=b.up?Math.sin(tick*.6+b.s*9)*4:0,d=b.vx<0?-1:1;if(b.up)poly('#141a24',b.x-6,b.y-3-f,b.x,b.y,b.x+6,b.y-3-f,b.x,b.y+2.4);else{circ(b.x,b.y-2,2.4,'#141a24');circ(b.x+2*d,b.y-5+(Math.sin(tick*.1+b.s*20)>.7?2:0),1.6,'#141a24')}}
}
// Fog behind the road
function drawMist(){if(METAL())return;for(let i=0;i<3;i++){const y=222+i*26,o=(cam*(.35+i*.12)+tick*(.12+i*.07))%320;g.globalAlpha=.075+i*.02;for(let k=-1;k<4;k++){g.fillStyle='#b8cbd8';g.beginPath();g.ellipse(k*320-o+160,y,210,15+i*4,0,0,TAU);g.fill()}}g.globalAlpha=1}
// Closer than the hero: grass that bends, leaves, and sometimes a dark tree
function drawNear(){
  drawHoldFront();const T=TH[L.theme],st=styleOf(L.theme),B=STONE();
  if(st==='wood'||st==='farm'||st==='water')  for(let x=Math.ceil(cam/13)*13;x<cam+W;x+=13){if(!groundAt(x)||hash(x)<.35)continue;let b=Math.sin(tick*.04+x)*1.6;for(const p of G.ps){const d=x-p.x;if(Math.abs(d)<26&&p.y>(L.terrain?surfaceAt(x):GY)-14)b+=(Math.sign(d)||1)*(26-Math.abs(d))*.32}const y=L.terrain?surfaceAt(x):GY;poly(hash(x+1)>.5?'#3d6130':T.top,x-1.6,y+4,x+b,y-7-hash(x+2)*6,x+1.8,y+4)}
  g.save();g.translate(cam,0);
  if(st==='wood')for(let i=0;i<16;i++){const y=(tick*(.35+hash(i)*.4)+hash(i+9)*H)%H,x=((hash(i+40)*W*2-cam*1.15-tick*.5+Math.sin(tick*.03+i)*14)%W+W)%W;poly(i%3?'#8a6a34':'#5f7f3a',x-3,y,x,y-1.6,x+3,y,x,y+1.6)}
  const o=cam*1.45;g.globalAlpha=.8;
  for(let i=Math.floor(o/1700)-1;i<(o+W)/1700+1;i++){const x=i*1700-o+900+hash(i+3)*300;const near=Math.abs(x-G.ps[0].x+cam);g.globalAlpha=.2+.6*clamp((near-40)/60,0,1);if(st==='castle'){rect(x-15,0,30,H,'#08060c');rect(x-21,40,42,9,'#08060c');rect(x-21,H-50,42,50,'#08060c')}else if(B==='cave')poly('#070304',x-34,0,x+34,0,x+9,120,x+5,190,x-7,130);else if(st==='wood'||st==='water')poly('#060b12',x-14,H,x-10,150,x-20,0,x+22,0,x+11,150,x+18,H);else if(st==='ice')poly('#0c1622',x-60,H,x-30,H-40,x+6,H-52,x+50,H-22,x+80,H)}g.globalAlpha=.8;
  for(let i=Math.floor(o/210)-1;i<(o+W)/210+1;i++){const x=i*210-o+hash(i)*70;if(METAL()||B==='ice'){poly('#070509',x-20,H,x-8,H-13,x+12,H-18,x+30,H-7,x+44,H);continue}for(let k=0;k<5;k++)poly('#060b12',x+k*9-4,H,x+k*9+(k-2)*5+Math.sin(tick*.03+i+k)*2,H-16-hash(i*5+k)*12,x+k*9+4,H)}
  g.globalAlpha=1;g.restore();
}
