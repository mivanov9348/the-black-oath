'use strict';
// ───────────────────────── Townsfolk, spirits and portraits ─────────────────────────
function drawPerson(k,seed=0){
  if(k.fig){DRAW[k.fig]({st:'idle',ph:0,vx:0,bare:0});return}
  const bob=Math.sin(tick*.05+seed)*.7;
  g.save();if(k.small)g.scale(.76,.76);
  rect(-6,-3,6,3,'#2d2018');rect(1,-3,6,3,'#2d2018');
  poly(k.coat,-7,-27+bob,7,-27+bob,10,-3,-10,-3);poly('rgba(0,0,0,.22)',-7,-27+bob,-2,-27+bob,-4,-3,-10,-3);
  rect(-8,-15,16,2.6,k.trim);rect(-1,-27+bob,2,12,k.trim);
  line(k.coat,4,-6,-24+bob,-9,-15);line(k.coat,4,6,-24+bob,10,-17+bob);circ(10,-16+bob,2,k.skin);
  g.translate(0,bob);
  if(k.hair&&!k.beard)poly(k.hair,-7,-36,-8,-26,-3,-28,-2,-38);
  circ(0,-33,6,k.skin);circ(3.6,-33.5,1,'#22140c');circ(6,-32,1.4,k.skin);
  if(k.hair)poly(k.hair,-7,-32,-6,-39,1,-41,6,-37,1,-36,-3,-32);
  if(k.beard)poly(k.beard,-3,-31,6,-31,5,-24,1,-20,-3,-25);
  if(k.eyepatch){rect(1.8,-35.5,4,3.6,'#111');line('#111',1,-6,-37,6,-34)}
  const hc=k.hatc||k.trim;
  if(k.hat==='cap'){poly(hc,-7,-36,-6,-42,4,-43,7,-37);rect(-8,-37,17,2,hc)}
  if(k.hat==='hood'){poly(hc,-8,-25,-8,-37,-1,-43,6,-39,2,-37,-2,-34,-3,-26)}
  if(k.hat==='helm'){poly('#8792a3',-7,-34,-6,-40,0,-43,6,-40,7,-34);rect(-9,-35,18,2,'#6d7785')}
  g.restore();
}
function drawStall(x,c){
  rect(x-42,232,3,68,'#4a3020');rect(x+39,232,3,68,'#4a3020');
  rect(x-44,276,88,24,'#6b4526');rect(x-44,276,88,3,'#8a5f38');for(let i=0;i<4;i++)rect(x-34+i*20,279,1.4,21,'rgba(0,0,0,.3)');
  for(let i=0;i<6;i++)poly(i%2?'#efe6d2':c,x-48+i*16,222,x-32+i*16,222,x-32+i*16,238,x-40+i*16,243,x-48+i*16,238);
  rect(x-49,219,98,4,'#3a2618');
  for(let i=0;i<4;i++)circ(x-30+i*18,273,3.4,['#d6a03a','#b8434a','#6f9a4a','#8fb4c8'][i]);
}
function drawNpc(n){
  const p=G.ps[0];if(n.d.look.stall)drawStall(n.x-6,n.d.look.stall);
  g.save();g.translate(n.x+(n.d.look.stall?30:0),n.y);g.scale(p&&p.x<n.x+(n.d.look.stall?30:0)?-1:1,1);drawPerson(n.d.look,n.x);g.restore();
}
function drawElena(){
  const s=Math.sin(tick*.06)*2;g.globalAlpha*=.88;
  circ(0,-26,26,'rgba(170,220,255,.13)');
  poly('#d8eefc',-6,-27,6,-27,9,-8,12+s,2,4,-3,-2,4,-8+s,-2,-11,3,-9,-10);poly('#b0d4ec',-6,-27,-1,-27,-4,-2,-11,3,-9,-10);
  circ(0,-32,6,'#eef8ff');poly('#c8dcf0',-7,-30,-7,-38,0,-41,7,-37,3,-36,-2,-34,-4,-20,-10,-16+s);circ(3.4,-32.5,1.1,'#4a6a8a');line('#ffe9a8',1.6,-5,-38,0,-39.5,5,-37.5);
}
// Speakers in dialogues. pic is drawn with the origin at the feet; s: zoom, x,y: which point is centred in the frame
const mock=mkPlayer();Object.assign(mock,{x:0,y:0,on:true,inv:0});
// The portrait wears what the hero wears
function dressMock(o=G.ps[0]){if(o)for(const k of['cls','mel',...SLOTS])mock[k]=o[k];if(o){mock.look=o.look;mock.blade=o.blade||'';mock.wear=o.wear||[]}return mock}
const duelPic=t=>()=>{const d=EN[t];if(d.fig)drawHero(Object.assign(mkPlayer(),d.fig,{x:0,y:0,on:true,inv:0}));else drawKnight({ph:0,vx:0,at:0,st:'idle',pal:d.pal,crown:d.crown,plume:d.plume},true)};
const duelist=(t,n,c)=>({n,c,s:2,x:1,y:EN[t].fig?-32:-37,pic:duelPic(t)});
const CEDRIC={skin:'#eac3a0',coat:'#8792a3',trim:'#9c2330',hair:'#6b3a1e'};
const CAST={
  rowan:{get n(){return heroName()},c:'#ffb0a8',get face(){return G.ps[0]&&G.ps[0].look},get s(){return this.face?.66:2.1},x:0,get y(){return this.face?2:-33},pic(){const p=G.ps[0];this.face?drawFace(p.look,0,0,1,p):drawHero(dressMock())}},
  elena:{n:'Elena',c:'#bfe6ff',s:2.2,x:0,y:-31,pic:drawElena},
  cedric:{n:'Cedric',c:'#e8d8b0',s:2.3,x:1,y:-32,pic(){drawPerson(CEDRIC)}},
  black:{n:'The Black Knight',c:'#e2485a',s:2,x:1,y:-37,pic(){drawKnight({ph:0,vx:0,at:0,st:'idle'},true)}},
  mordren:{n:'King Mordren',c:'#e6c15a',s:2,x:1,y:-38,pic(){drawKnight({ph:0,vx:0,at:0,st:'idle',pal:MORDREN_PAL,crown:true},true)}},
  rook:duelist('rook','Rook','#c9b48a'),harrow:duelist('harrow','Lord Harrow','#e8b85a'),vane:duelist('vane','Captain Vane','#b8c88a'),duke:duelist('duke','Duke Varric','#c8a8e8'),
  tomas_b:duelist('tomas_b','Tomas','#8fb4e8'),aurelia:duelist('aurelia','Aurelia','#ffe9a0'),pip_b:duelist('pip_b','Pip','#a8d88a'),
  dqkon:{n:'Blue Eyes White Dqkon',c:'#a8d4ff',s:2.1,x:1,y:-47,pic(){DRAW.dqkon({st:'idle',ph:0,vx:0})}},
  kuker:{n:'The Kuker',c:'#ff9a7a',s:1.6,x:1,y:-60,pic(){DRAW.kuker({st:'idle',ph:0,vx:0})}},
  pip_k:{n:'The smallest knight',c:'#a8d88a',s:2,x:1,y:-32,pic(){drawHero(Object.assign(mkPlayer(),EN.pip_k.fig,{x:0,y:0,on:true,inv:0}))}},
  you:{get n(){return 'King '+kingOf().n},c:'#e2485a',s:2,x:1,y:-34,pic(){drawHero(Object.assign(mkPlayer(),EN.you.fig,{x:0,y:0,on:true,inv:0}));goldCrown()}},
  botev:{n:'Botev',c:'#9fd08a',s:2,x:1,y:-48,pic(){DRAW.botev({st:'idle',ph:0,vx:0})}},
  cedric_b:{n:'Cedric',c:'#c86a7a',s:2,x:1,y:-37,pic(){drawKnight({ph:0,vx:0,at:0,st:'idle'},true)}},
  grum:{n:'Grum',c:'#a8c890',s:1.35,x:13,y:-80,pic(){drawTroll({ph:0,vx:0,st:'idle',at:0,age:0})}},
  witch:{n:'The Bell Witch',c:'#9fe0d0',s:1.9,x:2,y:-42,pic(){DRAW.witch({st:'idle'})}},
  azhdrak:{n:'Azhdrak',c:'#ff9a5a',s:1.1,x:88,y:-55,pic(){drawDragon({t:'dragon',x:0,y:0,face:1,ph:0,age:0,st:'idle',tm:0})}}
};
