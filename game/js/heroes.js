'use strict';
// ───────── Joan, Musashi and the Count: pictures, portraits, arena fighters. And everyone who fights beside the hero ─────────
const TIRED=e=>e.st==='tired',STRIKES=new Set(['dash','slice','wave','knives','volley']);
// The arm that holds a weapon: r is the angle for every state
function armAngle(e,calm=-.5){const s=e.st;return s==='wind'||s==='cut'?-1.9:s==='air'?.7:TIRED(e)?1.2:STRIKES.has(s)?.05:calm+Math.sin((e.ph||0)*2)*.12}
const blade=(l,c='#eef3f8',d='#aeb9c6')=>{poly(c,2,-1.5,l-5,-1.1,l,0,l-5,1.2,2,1.5);line(d,.6,3,.2,l-4,.2)};

// ── Joan: a girl with short hair in plain armour, with a white banner
function drawBanner(x,y,h=52,torn=0){
  const w=Math.sin(tick*.12)*2.2;line('#8a5f38',1.8,x,y,x,y-h);circ(x,y-h-1,1.6,'#e6c15a');
  if(torn)poly('#e9e3d6',x-1,y-h+2,x-20,y-h+5+w,x-15,y-h+10,x-21,y-h+15-w,x-11,y-h+17,x-1,y-h+20);
  else poly('#ffffff',x-1,y-h+2,x-14,y-h+3+w*.5,x-26,y-h+5+w,x-20,y-h+11+w*.6,x-26,y-h+18+w,x-13,y-h+18+w*.4,x-1,y-h+20);
  for(const [a,b] of[[-6,7],[-12,12],[-6,15]])circ(x+a,y-h+b+w*.3,1.2,'#d8a840');
}
DRAW.joan=e=>{
  const s=e.st||'idle',mv=Math.abs(e.vx||0)>.1,A='#cfd8e2',D='#8d99a8',H='#5a3420',S='#f2cda8',w=Math.sin(tick*.12);
  g.save();if(!e.bare)g.scale(1.4,1.4);if(TIRED(e))g.translate(0,2);
  if(e.risen||s==='rise'){circ(0,-24,30+w*2,'rgba(255,190,80,.16)');circ(0,-24,20+w,'rgba(255,225,140,.2)')}
  if(!e.bare)drawBanner(-9,s==='banner'?0:-8,s==='banner'?58:50);
  legs(e.ph||0,mv,A,D,14,-14,D,'#6d7988');
  poly(A,-6,-28,6,-28,7,-19,5.5,-12,-5.5,-12,-7,-19);poly(D,-6,-28,-2,-28,-3,-12,-5.5,-12,-7,-19);
  poly('#f7f4ec',-2,-27,5,-27,6,-9+w*.4,-3,-9-w*.4);poly('#dcd5c4',-2,-27,.4,-27,-.4,-9,-3,-9-w*.4);circ(2.4,-21,1.3,'#d8a840');line('#d8a840',1,2.4,-24,2.4,-17);line('#d8a840',1,.4,-22,4.4,-22);
  rect(-6,-13.6,12,2,'#5a3a1e');circ(-6,-27,3.4,A);circ(6,-27,2.8,D);rect(-3,-30,6,2.6,D);
  circ(0,-35,5.6,S);circ(5.9,-33.8,1.1,S);poly(H,-6,-30.4,-6.9,-37,-4,-41.6,1,-42.6,5,-40.6,6.2,-36.6,3.4,-38.2,.2,-37.6,-1.8,-35,-2.2,-30);line('#7a4a2e',.8,-4,-40,.6,-41.2,4,-39.6);
  circ(3.6,-35.2,1.05,'#fff');circ(3.9,-35.2,.65,'#2f5a8a');line(H,.8,2.2,-37,5,-36.8);line('#c07a68',.8,3.4,-31.8,5.6,-32);
  if(e.bare){g.restore();return}
  g.save();g.translate(-2,-24);g.rotate(.9);line(D,3.6,0,0,8,0);circ(8.6,0,2,S);g.restore();
  g.save();g.translate(3,-24);g.rotate(s==='banner'||s==='rise'||s==='orbs'?-1.5:armAngle(e));line(A,3.8,0,0,8,0);circ(9,0,2.1,S);rect(9.8,-3.6,1.6,7.2,'#d8a840');g.translate(10.5,0);blade(24);g.restore();
  g.restore();
};
// ── Musashi: a dark robe, a knot of hair, a long and a short sword
DRAW.musashi=e=>{
  const s=e.st||'idle',mv=Math.abs(e.vx||0)>.1,w=Math.sin(tick*.1)*1.4,ph=e.ph||0,k=mv?Math.sin(ph)*4:0,U='#3a3f52',D='#262a3a',P='#6a5040',S='#e2b489',H='#1c1714';
  g.save();if(!e.bare)g.scale(1.4,1.4);if(TIRED(e))g.translate(0,2);
  line('#d8b98a',2.4,-3-k*.6,-4,-4-k,-.8);line('#d8b98a',2.4,3+k*.6,-4,4+k,-.8);rect(-7-k,-1.4,6,1.4,'#c9a86a');rect(1.4+k,-1.4,6,1.4,'#c9a86a');
  poly(P,-6,-15,6,-15,9+k*.7,-3,1,-3.4,0,-9,-1,-3.4,-9-k*.7,-3);poly('#4e3a2e',-6,-15,-1,-15,-1,-3.4,-9-k*.7,-3);
  poly(U,-6.4,-28,6.4,-28,7,-19,6,-13.6,-6,-13.6,-7,-19);poly(D,-6.4,-28,-2,-28,-3,-13.6,-6,-13.6,-7,-19);poly(S,.4,-28,5,-28,3,-21.4);line('#c9c2b0',1.1,.2,-28,3.2,-21,5.4,-28);
  rect(-6.4,-16,13,3,'#8a2a2a');poly('#8a2a2a',-5,-13.4,-9,-6+w,-6.6,-6.4+w,-3.6,-13.4);circ(-3,-22,1.5,'#c9c2b0');
  circ(0,-34.6,5.6,S);circ(5.9,-33.4,1.3,S);rect(1,-31.4,4.6,1.8,'rgba(40,30,26,.35)');
  poly(H,-5.6,-30,-6.8,-37,-3.6,-41,1.6,-41.4,5.4,-38.4,2,-37.8,-1.6,-36,-2.4,-31.6);poly(H,-3.6,-40,-6.6,-46+w*.4,-2.6,-45,.6,-47+w*.4,.2,-40.6);rect(-3.6,-41.4,3.6,1.4,'#8a2a2a');line(H,.9,-5.6,-31,-8.4,-28+w*.6);
  line(H,1.2,2,-36,5.4,-35.4);circ(3.8,-34.2,.8,'#141010');line('#8a5a48',.8,3,-30.4,5.4,-30.6);
  const cross=s==='guard',b2=cross?-.95:s==='cut'||s==='wind'?-2.4:TIRED(e)?1.3:.35;
  g.save();g.translate(cross?1:-2,-23.6);g.rotate(b2);line(D,3.8,0,0,7,0);circ(8,0,2,S);rect(9,-2.4,1.2,4.8,'#c9a23a');g.translate(9.6,0);blade(17,'#f4f7fb','#8fa0b4');g.restore();
  if(e.bare){g.restore();return}
  g.save();g.translate(3,-24);g.rotate(cross?-.55:armAngle(e,-.7));line(U,4,0,0,8,0);circ(9,0,2.1,S);rect(10,-2.8,1.3,5.6,'#c9a23a');g.translate(10.6,0);poly('#f4f7fb',1,-1.3,16,-2.4,27,-5.6,29,-4.4,18,.4,1,1.4);line('#8fa0b4',.6,3,.3,17,-.8,26,-4.2);g.restore();
  if(cross&&tick%20<10)circ(16,-36,2,'#fff');
  g.restore();
};
// ── The Count: a high red collar, white hair at the temples, very good manners
function drawBats(n=9,r=20){for(let i=0;i<n;i++){const a=tick*.13+i*2.4,x=Math.cos(a)*r*(.5+hash(i)*.7),y=-24+Math.sin(a*1.3+i)*r*.6,f=Math.sin(tick*.6+i)*5;poly('#6a4a72',x,y,x-10.4,y-5-f,x-6.4,y+2,x-3,y+2.2);poly('#6a4a72',x,y,x+10.4,y-5-f,x+6.4,y+2,x+3,y+2.2);poly('#2a1a30',x,y,x-8.4,y-3.4-f,x-5.6,y+.8,x-3,y+1);poly('#2a1a30',x,y,x+8.4,y-3.4-f,x+5.6,y+.8,x+3,y+1);circ(x,y,2.5,'#6a4a72');circ(x+1,y-.6,.6,'#ff4a4a')}}
DRAW.dracula=e=>{
  const s=e.st||'idle',mv=Math.abs(e.vx||0)>.1,w=Math.sin(tick*.1)*1.6,C='#1b1722',R='#8f1626',S='#e9e3e0',air=s==='air',open=s==='orbs'||s==='spikes';
  g.save();if(!e.bare)g.scale(1.4,1.4);
  if(s==='bats'){drawBats(13,24);g.restore();return}
  if(s==='fade')g.globalAlpha*=e.tm>27?Math.max(.08,(e.tm-27)/27):Math.min(1,(27-e.tm)/16+.08);if(TIRED(e))g.translate(0,2);
  const b=air?-24:-14-Math.abs(e.vx||0)*2;
  poly(C,-7,-31,6,-31,8,-12,b*-.5,-2,b,-1+w,b-2,-6+w);poly(R,-3,-29,5,-29,5,-10,0,-3,-6,-3+w*.5);
  legs(e.ph||0,mv,'#262130','#17131d',14,-14,'#0d0b10','#0d0b10');
  poly('#2c2636',-5.6,-28,5.6,-28,6.4,-19,5,-12,-5,-12,-6.4,-19);poly('#f3f0ec',.6,-28,4.4,-28,2.6,-20);poly(R,1.4,-27,3.8,-27,3.2,-23,2,-23);circ(-2.4,-21,1.5,'#e6c15a');line('#e6c15a',.8,-5,-26,-2.6,-22);rect(-5.4,-13.6,11,1.7,'#6b1020');
  poly(C,-8,-27,-9,-40+w*.2,-4,-33,3,-28.6);poly(R,-7,-28,-7.6,-37,-3.4,-32,1,-28.8);
  circ(0,-35.4,5.5,S);circ(5.8,-34.2,1.2,S);poly('#241d28',-5.6,-32,-6.4,-38,-3,-41.6,2,-41.8,5.6,-39,3,-39.4,3.6,-37.4,1,-39.4,-2.4,-37,-2.8,-32.6);poly('#d8d4d8',-5.4,-32,-6,-36.4,-3.4,-37,-2.8,-32.6);
  line('#241d28',.9,2,-37.2,5.2,-36);circ(3.8,-35.4,1,'#fff');circ(4,-35.4,.65,'#d01a2a');line('#d8d4d8',1.4,2,-32.4,4.4,-33,6.6,-32.2);poly('#fff',3.6,-31.8,4.2,-31.8,3.9,-30.4);
  if(e.bare){g.restore();return}
  g.save();g.translate(-2,-24);g.rotate(open?-2.1:.8);line(C,4,0,0,8,0);circ(9,0,2,S);if(open)circ(12,0,3+w*.6,'rgba(220,30,60,.7)');g.restore();
  g.save();g.translate(3,-24);g.rotate(open?-1.2:armAngle(e,-.35));line(C,4,0,0,8,0);circ(9,0,2,S);if(open)circ(12,0,3+w*.6,'rgba(220,30,60,.7)');else{rect(9.4,-1.1,3,2.2,'#e6c15a');g.translate(11.5,0);blade(23,'#e6e9f0','#8a8fa0')}g.restore();
  g.restore();
};
// ── The suit that was forged for the hero: nobody is inside
DRAW.suit=e=>{
  const q=Object.assign(Object.create(e),{pal:['#5c6474','#343a48','#23202c'],plume:null,st:e.st==='cut'?'wind':e.st==='slice'?'dash':e.st});g.save();g.scale(1.5,1.5);if(e.st==='fade')g.globalAlpha*=e.tm>27?Math.max(.08,(e.tm-27)/27):Math.min(1,(27-e.tm)/16+.08);
  drawKnight(q,true);rect(-1.6,-38.4,8.4,6.8,'#05040a');const f=.35+.2*Math.sin(tick*.08);circ(3.4,-35,2.4,'rgba(150,200,255,'+f+')');
  poly('#e8dcc0',-1,-27,7,-28,8,-21,0,-20);line('#8a7a5a',.6,.8,-24.8,6,-25.4);line('#8a7a5a',.6,1,-22.6,5,-23);g.restore();
};

const heroPic=(k,y=-36,s=2.1)=>({s,x:1,y:y*1.4,pic(){DRAW[k]({st:'idle',ph:0,vx:0})}});
Object.assign(CAST,{
  joan:{n:'Joan',c:'#ffe9a0',...heroPic('joan',-35,1.9)},musashi:{n:'Musashi',c:'#c8d4f0',...heroPic('musashi',-35,1.9)},dracula:{n:'The Count',c:'#ff8a9a',...heroPic('dracula',-35,1.9)},
  aldric:duelist('aldric','Aldric','#a8d8b8'),gorr:duelist('gorr','Gorr','#e8a080'),steward:duelist('steward','The Steward','#e8e0c8'),miller:duelist('miller','The Miller','#efe6d2'),
  v_king:duelist('v_king','The King','#ffe08a'),v_free:duelist('v_free','The Wanderer','#b8d08a'),v_black:duelist('v_black','The Tyrant','#e2485a'),
  mother:{n:'The mother of the bride',c:'#ff9ac0',s:2.1,x:1,y:-32,pic(){drawPerson(NPCS.marta.look)}},
  suit:{n:'The Suit',c:'#a8c8e8',s:1.7,x:1,y:-50,pic(){DRAW.suit({st:'idle',ph:0,vx:0,at:0})}}
});

// ── Arena
Object.assign(FIGHTERS,{
  joan:{n:'Joan, the Maid',s:'Joan',d:'Falls once, and gets up again in flames.',y:'Her banner heals her and burns whoever comes near',power:'banner',skin:'joan',gear:{maxH:5,body:2,hands:1,feet:1,relics:['phoenix']}},
  musashi:{n:'Musashi',d:'A calm quick strike parries any blow.',y:'Five rings, five cuts for everyone near',power:'rings',skin:'musashi',parry:1,gear:{maxH:6,body:1,hands:3,feet:2}},
  dracula:{n:'The Count',d:'Six fallen enemies give him a heart.',y:'Turns into bats and steals hearts',power:'bats',skin:'dracula',gear:{maxH:5,body:1,hands:2,feet:2,relics:['leech','leech']}}
});
Object.assign(POWERS,{
  banner(p){const x=p.x,y=p.y;text(x,y-60,'STAND WITH ME!','#ffe9a0');for(const e of foes())smite(p,e,1.8);let healed=0;
    lob(p,{x,y,t:360,pic:'banner',upd:s=>{if(p.out){s.dead=1;return}
      if(s.t%80===0&&healed<3&&!p.dead&&p.hearts<p.maxH&&Math.abs(p.x-x)<150){healed++;p.hearts++;text(p.x,p.y-46,'+1 heart','#ffe9a0');burst(p.x,p.y-20,12,['#ffe9a0','#fff'],2.5)}
      if(s.t%40===20)for(const e of foes())if(Math.abs(e.x-x)<115&&Math.abs(e.y-y)<110)smite(p,e,1)}})},
  rings(p){lob(p,{t:75,pic:'rings',upd:s=>{s.x=p.x;s.y=p.y-22;if(p.dead||p.out){s.dead=1;return}p.inv=Math.max(p.inv,8);if(s.t%15!==0)return;sfx.sword();
    for(const e of foes().sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x)).slice(0,4)){if(L.arena)A.fx.push({k:'cut',x:e.x,y:e.y-e.h/2,t:16,m:16});smite(p,e,1.5)}}})},
  bats(p){p.bats=160;let n=0,got=0;burst(p.x,p.y-20,26,['#1a1420','#8f1626','#8d8790'],4);
    lob(p,{t:160,pic:'none',upd:s=>{s.x=p.x;s.y=p.y;if(p.dead||p.out||p.bats<=0){p.bats=0;s.dead=1;return}if(s.t%14!==0)return;
      for(const e of foes())if(Math.abs(e.x-p.x)<46+e.w&&Math.abs(e.y-e.h/2-(p.y-20))<56){smite(p,e,1.5);if(++n%4===0&&got<3&&p.hearts<p.maxH){got++;p.hearts++;text(p.x,p.y-50,'+1 stolen heart','#ff5a6a')}}}})}
});
Object.assign(PICS,{
  none(){},
  banner(s){circ(0,-20,115,'rgba(255,233,160,'+(.05+.02*Math.sin(tick*.15))+')');drawBanner(0,0,64)},
  rings(s){const q=s.t%15/15;g.globalAlpha=q;g.strokeStyle='#c8e4ff';g.lineWidth=2.4;for(const r of[1,.7]){g.beginPath();g.ellipse(0,0,96*(1.2-q)*r,30*(1.2-q)*r,s.t*.3,0,TAU);g.stroke()}g.globalAlpha=1}
});
const bareSkin=(k,sleeve,hand)=>p=>{DRAW[k]({ph:p.ph,vx:p.vx,st:p.on?'idle':'air',bare:true});return[sleeve,hand]};
Object.assign(SKINS,{joan:bareSkin('joan','#cfd8e2','#f2cda8'),musashi:bareSkin('musashi','#3a3f52','#e2b489'),dracula:bareSkin('dracula','#1b1722','#e9e3e0')});

// ── Those who fight beside the hero. They cannot fall. Joan gives a heart back now and then
const helpers=()=>L.arena||L.town||!L.bosses?[]:[...new Set([...(L.ally?L.ally():[]),...(boss&&L.bosses[G.bi]&&L.bosses[G.bi].help?L.bosses[G.bi].help():[])])].filter(t=>!(boss&&boss.t===t));
function updAllies(p){
  const want=helpers();if(!want.length&&!allies.length)return;
  allies=allies.filter(a=>{if(want.includes(a.t))return true;burst(a.x,a.y-20,16,['#fff','#c9d4e2'],3);return false});
  for(const t of want)if(!allies.some(a=>a.t===t)){allies.push({t,x:clamp(p.x-40-allies.length*24,cam+14,cam+W-14),y:p.y,vx:0,vy:0,face:1,ph:0,at:0,st:'idle',cd:40,heal:0,on:false});burst(p.x-40,p.y-20,14,['#fff','#ffe9a0'],3)}
  allies.forEach((a,i)=>{
    if(a.cd>0)a.cd--;if(a.sw>0&&--a.sw===0)a.st='idle';
    const e=clearT||bossIntro>0?null:ens.filter(e=>!e.gone&&!e.hidden&&onScreen(e)&&Math.abs(e.x-a.x)<210&&Math.abs(e.y-a.y)<70).sort((q,r)=>Math.abs(q.x-a.x)-Math.abs(r.x-a.x))[0];
    let tx=p.x-p.face*(34+i*26),near=16;if(e){tx=e.x;near=20+e.w}
    const d=tx-a.x;a.vx=Math.abs(d)>near?clamp(d*.08,-2.5,2.5):0;if(e||Math.abs(d)>near)a.face=Math.sign(d)||a.face;if(a.vx)a.ph+=.22;
    if(e&&Math.abs(d)<=near+6&&a.cd<=0){a.cd=50;a.sw=14;a.st='dash';sfx.sword();damage(e,bladeDmg(p)*.55,'fire',a.face,0)}
    if(a.on&&a.vx&&!groundAt(a.x+a.face*22)&&a.y>GY-4||a.on&&p.y<a.y-46&&Math.abs(p.x-a.x)<60&&tick%40===0)a.vy=-7.8;
    phys(a);if(a.y>H+20||Math.abs(a.x-p.x)>430){a.x=clamp(p.x-p.face*30,cam+14,cam+W-14);a.y=p.y-2;a.vy=0;burst(a.x,a.y-20,10,['#fff','#c9d4e2'],2.5)}
    if(a.t==='joan'&&!p.dead&&p.hearts<p.maxH&&++a.heal>800){a.heal=0;p.hearts++;text(p.x,p.y-46,'+1 heart from the banner','#ffe9a0');burst(p.x,p.y-20,12,['#ffe9a0','#fff'],2.5)}
  });
}
function drawAlly(a){g.save();g.translate(a.x,a.y);g.scale(a.face*.72,.72);DRAW[a.t](a);g.restore()}
