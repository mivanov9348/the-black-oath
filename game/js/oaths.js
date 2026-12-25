'use strict';
// ───────── What the oaths of the own hero do. Names and texts: data/oaths.js ─────────
// They work in the story, in the Arena and over the network, so they use cam and addFx, never A alone.
// In a duel healing and light are weaker, and nobody is hit more often than by the powers of the other fighters.
const STARTERS=Object.keys(OATHS).filter(k=>OATHS[k].start);
const knows=id=>!!OATHS[id].start||!!ME&&!!OATHS[id].ok();
const cleanOath=id=>typeof id==='string'&&Object.hasOwn(OATHS,id)?id:'fires';
const oathPower=id=>'o_'+cleanOath(id);
const myOath=p=>p.power&&p.power.startsWith('o_')?p.power.slice(2):'fires';
// The last three names of a wall: who comes when they are called
const cleanFallen=l=>(Array.isArray(l)?l:[]).filter(q=>q&&typeof q.n==='string'&&Object.hasOwn(MATES,q.k)).slice(-3).reverse().map(q=>({n:q.n.replace(/[^\p{L}\p{N}'\-]/gu,'').slice(0,12),k:q.k}));
const pushAway=(p,e,f)=>{const d=Math.sign(e.x-p.x)||1;if(e.pl){if(e.pl.inv<=0){e.kb=d*f;e.pl.vy=-3.2;e.pl.on=false}}else if(!e.boss&&e.k!=='ogre'&&!EN[e.t].fixed){e.kb=d*f;e.vy=-2.8;e.stun=Math.max(e.stun,50)}};
// One step of somebody who came back: goes to the nearest enemy and strikes
function ghostStep(s,p,k,rest){
  s.f=s.f||1;if(s.cd>0)s.cd--;if(s.sw>0)s.sw--;
  const e=foes().filter(e=>!e.calm).sort((a,b)=>Math.abs(a.x-s.x)-Math.abs(b.x-s.x))[0],side=e?Math.sign(s.x-e.x)||1:0,tx=e?e.x+side*(15+e.w):p.x-p.face*s.off,ty=e?Math.min(GY,e.y):p.y,d=tx-s.x;
  s.x+=clamp(d*.12,-3.6,3.6);s.y+=clamp((ty-s.y)*.14,-4,4);if(Math.abs(d)>3){s.f=Math.sign(d);s.ph=(s.ph||0)+.22}else{if(e)s.f=-side;s.ph=0}
  if(e&&s.cd<=0&&Math.abs(d)<14&&Math.abs(ty-s.y)<26){s.cd=rest;s.sw=13;s.f=-side;sfx.sword();smite(p,e,k);burst(e.x,e.y-e.h/2,5,['#bfe6ff','#fff'],2.4);return true}
}
Object.assign(POWERS,{
  o_fires(p){slash(p,1,bladeDmg(p)*3);slash(p,-1,bladeDmg(p)*3)},
  o_breath(p){const n=Math.min(inDuel()?1:2,p.maxH-p.hearts);if(n>0){p.hearts+=n;text(p.x,p.y-46,n>1?'+2 hearts':'+1 heart','#9dff8a')}
    addFx({k:'breath',x:p.x,y:p.y,t:28});tone(392,.5,'sine',.2,784);noise(.4,.25,1800);burst(p.x,p.y-20,26,['#9dff8a','#fff'],4);
    for(const e of foes())if(Math.abs(e.x-p.x)<140+e.w&&Math.abs(e.y-p.y)<100){if(!e.pl)smite(p,e,1.5);if(!e.gone)pushAway(p,e,9)}},
  o_arrows(p){for(let i=0;i<32;i++)shots.push({x:rnd(cam+20,cam+W-20),y:-rnd(0,28),vx:rnd(-.6,.6),vy:rnd(5,9),g:.05,k:'fire',d:bladeDmg(p)*1.1,t:130,hits:new Set()})},
  o_earth(p){shake=22;sfx.boom();for(const e of foes()){if(e.boss||groundAt(e.x)&&e.y>GY-30)smite(p,e,2.2);else if(!e.on)continue;if(!e.gone&&!e.boss)e.stun=Math.max(e.stun,150)}for(const s of[-1,1])for(let i=1;i<8;i++)burst(p.x+s*i*42,GY,7,['#a98','#dcb','#665'],3.5)},
  o_light(p){const t=inDuel()?100:220;p.inv=Math.max(p.inv,t);addFx({k:'halo2',o:Math.max(0,G.ps.indexOf(p)),x:p.x,y:p.y,t});tone(660,.6,'sine',.18,990);
    for(let i=0;i<12;i++){const a=i/12*TAU;shots.push({x:p.x,y:p.y-22,vx:Math.cos(a)*5,vy:Math.sin(a)*5,g:0,k:'power',d:bladeDmg(p)*1.5,t:80,hits:new Set(),pic:'light'})}},
  o_shadow(p){const l=foes().sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x)).slice(0,5);burst(p.x,p.y-20,22,['#b8a8ff','#2a2438','#fff'],4);p.inv=Math.max(p.inv,inDuel()?60:90);
    for(const e of l){addFx({k:'cut2',x:e.x,y:e.y-e.h/2,t:22});smite(p,e,3.2)}
    // behind the last one, if there is ground under the feet
    const e=l[l.length-1];if(!e)return;const s=e.x>p.x?1:-1,x=clamp(e.x+s*(24+e.w),cam+14,cam+W-14),q=plats.filter(q=>x>q.x+8&&x<q.x+q.w-8&&q.y>=e.y-4).sort((a,b)=>a.y-b.y)[0];
    if(q&&!(L.props&&(thornsAt(x)||dangerAt(x)))){p.x=x;p.y=q.y;p.vy=0;p.face=-s;burst(p.x,p.y-20,22,['#b8a8ff','#2a2438','#fff'],4)}},
  o_harvest(p){tone(110,.6,'sawtooth',.2,55);for(const e of foes()){smite(p,e,2.4);addFx({k:'soul2',o:Math.max(0,G.ps.indexOf(p)),x:e.x,y:e.y-e.h/2,x2:p.x,y2:p.y-22,t:30})}},
  o_names(p){const l=p.fallen&&p.fallen.length?p.fallen:[{n:'',k:'sword'}],duel=inDuel();sfx.bell();
    l.slice(0,3).forEach((q,i)=>{const x=clamp(p.x-p.face*(22+i*24),cam+14,cam+W-14);burst(x,p.y-20,14,['#bfe6ff','#fff'],3);
      lob(p,{x,y:p.y,t:duel?210:330,pic:'fallen',m:q.k,nm:q.n,f:p.face,ph:0,sw:0,cd:12+i*14,off:26+i*22,upd:s=>{if(p.out){s.dead=1;return}if(ghostStep(s,p,duel?1:.5,44)&&duel)s.t=Math.min(s.t,16)}})})}
});
Object.assign(PICS,{fallen(s){drawGhost(Object.hasOwn(MATES,s.m)?s.m:'sword',typeof s.nm==='string'?s.nm.slice(0,12):'',s.f||1,s.ph||0,s.sw||0,Math.min(1,s.t/30))}});
// Somebody from the wall, made of light. Drawn around the feet
function drawGhost(k,n,f,ph,sw,a=1){
  g.save();g.globalAlpha=a*.2;circ(0,-20,25,'#9fd8ff');g.globalAlpha=a*(.66+.1*Math.sin(tick*.1));g.scale(f,1);if(ph)g.rotate(Math.sin(ph)*.06);
  const o=mateLook(k,n);drawPerson({...o,coat:'#9cc4e2',trim:'#e6f4ff',skin:'#dff0ff',hair:o.hair&&'#b4cfe4',beard:o.beard&&'#b4cfe4',hatc:'#84aece'});
  g.translate(9,-17);g.rotate(sw>0?-1.9+(1-sw/13)*2.7:-1.1);drawSword(2);g.restore();
  if(n){g.globalAlpha=a;txt(n,0,-50,9.5,'#bfe6ff');g.globalAlpha=1}
}
function drawOathFx(f,q){
  const p=G.ps[f.o||0];
  if(f.k==='breath'){for(const r of[1,.7]){g.globalAlpha=q*r;g.strokeStyle=r<1?'#fff':'#9dff8a';g.lineWidth=6*q+1;g.beginPath();g.ellipse(f.x,f.y-14,(1-q)*150*r+12,(1-q)*56*r+8,0,0,TAU);g.stroke()}g.globalAlpha=1}
  else if(f.k==='halo2'&&p&&!p.dead){g.globalAlpha=Math.min(1,f.t/40)*(.3+.1*Math.sin(tick*.2));circ(p.x,p.y-20,30,'#ffe9a0');g.globalAlpha=1}
  else if(f.k==='cut2'){g.globalAlpha=q;line('#fff',3,f.x-30,f.y+18,f.x+30,f.y-18);line('#b8a8ff',1.4,f.x-34,f.y+14,f.x+34,f.y-14);g.globalAlpha=1}
  else if(f.k==='soul2'){g.globalAlpha=q;const x=f.x+(f.x2-f.x)*(1-q),y=f.y+(f.y2-f.y)*(1-q);circ(x,y,7,'rgba(255,60,90,.35)');circ(x,y,3.4,'#ff8a9a');g.globalAlpha=1}
}
