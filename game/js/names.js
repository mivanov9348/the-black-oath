'use strict';
// ───────── The Names on the Wall: lost shades, mirrors, the guests at the table, three bosses, three endings and four fighters ─────────
// Stages and words: data/names.js
const TOM={n:'Tom',k:'sword'};
const fallenOne=()=>G.flags&&G.flags.fallen||ME&&cleanFallen(ME.wall)[0]||TOM;
const namesOpen=()=>!!ME&&Object.keys(ME.fin).length>0;
// ── Shades who only look. Whoever strikes one of them wakes the others near him
AI.lost=(e,p,dx,ad,dir,v)=>{
  if(e.calm){e.vx=0;e.face=dir;phys(e);return}
  if(e.turn>0)e.turn--;else if(e.on&&e.age%36===1)e.face=dir;e.vx=e.face*1.55*v;e.ph+=.17;
  if(e.on&&onEdge(e,14)){e.vx=0;e.face*=-1;e.turn=rnd(70,150)|0}phys(e);
};
function wakeLost(e){for(const o of ens)if(o.calm&&o.t==='lost'&&Math.abs(o.x-e.x)<170){o.calm=0;o.turn=0;text(o.x,o.y-o.h-8,'!','#8fdcff')}tone(220,.5,'sine',.14,120)}
AI.stone=e=>{e.vx=0;phys(e)};
DRAW.lost=e=>{
  const w=Math.sin(tick*.05+e.x)*1.6,a=g.globalAlpha,on=!e.calm;g.globalAlpha=a*(on?.92:.6);const c=on?'#7f9fb8':'#8fa8b8',d=on?'#4f6f8a':'#647c8c';
  poly(c,-6,-28,6,-28,9,-8+w,5,1,1,-4,-3,2,-9,-6-w);poly(d,-6,-28,-1,-28,-3,-3,-9,-6-w);line(c,3.4,2,-24,on?12:6,on?-22+Math.sin(e.ph*3)*3:-12);line(d,3.4,-3,-24,on?10:-6,on?-18:-12);
  circ(0,-33,6,'#c4d6e2');poly(d,-7,-27,-7,-37,-1,-41,6,-38,2,-36,-3,-33);for(const x of[1,4.4])circ(x,-33,on?1.5:1.1,on?'#e8fbff':'#22303c');g.globalAlpha=a;
};
DRAW.stone=e=>{
  g.scale(e.face,1);poly('#4a4854',-15,0,-13,-32,-6,-40,6,-40,13,-32,15,0);poly('#77747f',-12,0,-10.5,-31,-5,-37,5,-37,10.5,-31,12,0);poly('#8d8a94',-12,0,-10.5,-31,-5,-37,-3,-37,-7,0);
  const n=typeof e.nm==='string'?e.nm:'';txt(n,0,-20,n.length>8?5.5:7,'#1a1820');for(let i=0;i<2;i++)rect(-6,-14+i*4,12,1,'rgba(0,0,0,.35)');if(tick%50<25)circ(0,-20,20,'rgba(255,80,60,.1)');
};
// Whoever lives only in the glass
const drawGlass=e=>{DRAW.rebel({...e,fl:0});};
DRAW.glass=e=>{const a=g.globalAlpha,seen=e.fl>0||e.stun>0||e.gone;g.globalAlpha=a*(seen?.5:.07);drawGlass(e);g.globalAlpha=a;if(!seen&&!e.gone&&Math.abs(e.vx)>.1&&tick%14===0&&state==='play')parts.push({x:e.x,y:e.y-2,vx:0,vy:-.3,g:0,t:18,m:18,r:1.6,c:'#cfe4f4'})};

// ── The mirrors on the wall show the hero one second late, and enemies whom nobody can see in the room
let echo_=[];
const LATE=60,PANE=150;
function mirrorStep(p){echo_.push({...p,atk:p.atk?{...p.atk}:null,inv:0,taunt:0});if(echo_.length>LATE)echo_.shift()}
function drawMirrors(){
  for(let i=Math.floor((cam-120)/PANE);i*PANE<cam+W;i++){
    const x=i*PANE+26,w=98,y=96,h=GY-y-4;if(x+w<cam||x>cam+W||x<0)continue;
    rect(x-6,y-6,w+12,h+10,'#6a5a2a');rect(x-4,y-4,w+8,h+6,'#d8b45a');rect(x-1.5,y-1.5,w+3,h+3,'#4a3c1c');circ(x+w/2,y-7,7,'#d8b45a');circ(x+w/2,y-7,3.4,'#8fb4c8');
    g.save();g.beginPath();g.rect(x,y,w,h);g.clip();const q=g.createLinearGradient(x,y,x+w,y+h);q.addColorStop(0,'#46586c');q.addColorStop(.5,'#2a3546');q.addColorStop(1,'#3a4a5e');g.fillStyle=q;g.fillRect(x,y,w,h);
    const o=echo_[0];g.globalAlpha=.85;if(o&&o.x>x-50&&o.x<x+w+50)drawHero({...o,y:o.y-5});
    for(const e of ens)if(!e.gone&&!e.hidden&&e.x>x-40&&e.x<x+w+40){g.save();g.translate(e.x,e.y-5);if(e.t==='glass'){g.globalAlpha=1;g.scale(e.face,1);circ(0,-20,24,'rgba(255,120,110,.13)');drawGlass(e)}else if(!e.boss){g.globalAlpha=.3;g.scale(e.face,1);rect(-e.w*.6,-e.h,e.w*1.2,e.h,'#1a2230')}g.restore()}
    g.globalAlpha=1;poly('rgba(255,255,255,.09)',x,y+h*.55,x+w*.6,y,x+w*.85,y,x,y+h*.8);poly('rgba(255,255,255,.06)',x+w*.3,y+h,x+w,y+h*.35,x+w,y+h*.5,x+w*.45,y+h);g.restore();
  }
}
// ── The long table, and those who are tied to it
let guests=[],pals=[];
function placeNames(p){
  echo_=[];guests=[];pals=[];
  if(G.camp==='names'&&!G.flags.fallen)G.flags.fallen=ME&&cleanFallen(ME.wall)[0]||{...TOM};
  if(!L.guests)return;const first=fallenOne(),l=[first,...cleanFallen(ME?ME.wall:[]).filter(q=>q.n!==first.n)].slice(0,3),busy=x=>(L.props||[]).some(q=>Math.abs(q[1]-x)<80||q[2]>=x-50&&q[1]<x&&q[2]<5000&&q[2]>q[1])||L.hold&&x>L.hold.x-60&&x<L.hold.x+W+40||(L.doors||[]).some(q=>Math.abs(q[0]-x)<60);
  l.forEach((q,i)=>{const at=L.len*[.2,.42,.72][i];for(let d=0;d<900;d+=20){const x=[at+d,at-d].find(x=>x>420&&x<L.len-W-80&&L.ground.some(q=>x-50>q[0]&&x+50<q[1])&&!busy(x)&&!guests.some(o=>Math.abs(o.x-x)<200));if(x){guests.push({...q,x,on:0});break}}});
}
const nearGuest=()=>{const p=G.ps[0];return L.guests&&p&&p.on&&!p.dead&&guests.find(q=>!q.on&&Math.abs(q.x-p.x)<30&&Math.abs(GY-p.y)<20)};
function wakeGuest(q){
  const p=G.ps[0];q.on=1;pals.push({x:q.x,y:GY,m:q.k,nm:q.n,f:1,ph:0,sw:0,cd:20,off:34+pals.length*24});sfx.bell();burst(q.x,GY-24,26,['#bfe6ff','#fff'],4);text(q.x,GY-66,q.n+' stands up!','#bfe6ff');gainXp(30+ME.lv*8);
}
function namesStep(p){
  if(L.mirrors&&!L.room)mirrorStep(p);
  if(!L.guests||L.room)return;const was=actor;actor=p;
  for(const s of pals){if(clearT||bossIntro>0){const d=p.x-p.face*s.off-s.x;s.x+=clamp(d*.1,-3,3);if(Math.abs(d)>4){s.f=Math.sign(d);s.ph+=.2}else s.ph=0;s.y+=(p.y-s.y)*.12}else ghostStep(s,p,.32,62);if(Math.abs(s.x-p.x)>430){s.x=p.x-p.face*30;s.y=p.y}}
  actor=was;
}
function drawTable(){
  const y=GY-26;for(let i=Math.floor(cam/64)-1;i*64<cam+W+40;i++){const x=i*64+20,l=ME&&ME.wall.length?ME.wall:[TOM],q=l[((i%l.length)+l.length)%l.length];if(x<80||x>L.len-W-20)continue;
    rect(x-13,y-34,26,50,'#2a1e1a');rect(x-10,y-31,20,30,'#3d2a20');g.save();g.translate(x,y+22);g.globalAlpha=.3;drawGhost(Object.hasOwn(MATES,q.k)?q.k:'sword','',i%2?1:-1,0,0,.36+.08*Math.sin(tick*.03+i));g.restore()}
  const a=Math.max(60,cam-20),b=Math.min(L.len-W,cam+W+20);if(b<=a)return;rect(a,y,b-a,7,'#8a5f38');rect(a,y+7,b-a,15,'#d8ccb0');for(let x=Math.ceil(a/32)*32;x<b;x+=32){poly('#c4b694',x,y+22,x+16,y+15,x+32,y+22);if(x%64===0){rect(x-1.6,y-15,3.4,15,'#f6f1e6');circ(x,y-18,2.6,'#ffb84d');circ(x,y-18,10,'rgba(255,190,90,.14)')}else{circ(x,y-2,7,'#c9c2b0');circ(x,y-3,4,'#8a5a34')}}
}
function drawNamesBack(){if(L.room)return;if(L.mirrors)drawMirrors();if(L.guests)drawTable();if(L.id==='n_road'&&cam>L.len-W-300){const x=L.len-70,w=Math.sin(tick*.05)*2;poly('#3a2a1e',x-56,GY-18+w,x+56,GY-18+w,x+40,GY+2+w,x-40,GY+2+w);rect(x-58,GY-21+w,116,4,'#6b4a2c');line('#6b4a2c',3,x+44,GY-18+w,x+44,GY-62+w);circ(x+44,GY-66+w,5,'#bfe6ff');circ(x+44,GY-66+w,16,'rgba(170,220,255,.15)')}}
function drawNames(){
  if(!L.guests||L.room)return;
  for(const q of guests)if(!q.on){g.save();g.translate(q.x,GY);rect(-12,-36,4,36,'#5c3c26');rect(-12,-16,20,4,'#5c3c26');drawGhost(q.k,q.n,1,0,0);g.restore();for(let i=0;i<3;i++)line('rgba(230,214,160,.75)',1.2,q.x-10,GY-12-i*6,q.x+11,GY-13-i*6+Math.sin(tick*.1+i));if(state==='play'&&nearGuest()===q)txt('Enter: give '+q.n+' your hand',clamp(q.x,cam+100,cam+W-100),GY-68,11,'#ffe9a8')}
  for(const s of pals){g.save();g.translate(s.x,s.y);PICS.fallen({...s,t:99});g.restore()}
}

// ── New moves of the bosses, see BOSS_AI.duel
Object.assign(MOVE_T,{rain:90,breath:52,tide:100,carve:58});
Object.assign(MOVES,{
  // burning arrows from above
  rain(e,p,dx,dir,rage,done){if(e.tm===88)text(e.x,e.y-e.h-12,'LOOK UP!','#ff6a4a');if(e.tm<76&&e.tm%(rage?6:8)===0)eshot(e.tm%3?rnd(cam+20,cam+W-20):p.x+p.vx*20,-8,0,3.1,'arrow');if(e.tm<=0)done()},
  // his second breath
  breath(e,p,dx,dir,rage,done){if(e.tm===50)text(e.x,e.y-e.h-12,'STAY AWAY!','#ff6a4a');if(e.tm%8===0)burst(e.x,e.y-20,3,['#9dff8a','#fff'],2);
    if(e.tm===16){e.hp=Math.min(e.max,e.hp+e.max*.05);bfx.push({k:'breath',x:e.x,y:e.y,t:28,m:28});tone(392,.5,'sine',.2,784);for(const q of alive())if(Math.abs(q.x-e.x)<130&&Math.abs(q.y-e.y)<90&&q.inv<=0){hurtPlayer(q,false,TRAP);q.vx=(Math.sign(q.x-e.x)||1)*10;q.vy=-4}}if(e.tm<=0)done()},
  // the river pulls everybody who stands on the ground towards him, then it comes from both sides
  tide(e,p,dx,dir,rage,done){e.face=dir;if(e.tm===98){text(e.x,e.y-e.h-12,'THE RIVER PULLS! JUMP!','#8fdcff');noise(1.2,.25,600)}
    if(e.tm<78&&e.tm>12){for(const q of alive())if(q.on&&!(q.roll>0))q.x-=(Math.sign(q.x-e.x)||1)*(rage?1.75:1.45);if(tick%2===0){const x=rnd(cam,cam+W);parts.push({x,y:GY-rnd(1,7),vx:Math.sign(e.x-x)*3,vy:0,g:0,t:26,m:26,r:2.2,c:tick%4?'#8fdcff':'#4f8ca8'})}}
    // whoever was pulled all the way to him meets the oar
    if(e.tm===8){sfx.sword();for(const q of alive())if(Math.abs(q.x-e.x)<38&&q.y>GY-46&&q.inv<=0)hurtPlayer(q,false,TRAP)}
    if(e.tm===6)for(const s of[-1,1])eshot(e.x+s*20,e.y-8,s*3.4,0,'shock',0,9);if(e.tm<=0)done()},
  // writes the name of the hero on a stone. While it stands, every blow of his costs one heart more
  carve(e,p,dx,dir,rage,done,A0,A1){e.face=dir;if(e.tm%14===0){sfx.clang();burst(e.x+e.face*26,GY-16,6,['#d8d2c4','#8d8a94'],2.6)}
    if(e.tm===16&&!ens.some(q=>q.t==='stone'&&!q.gone)){const x=clamp(e.x+(e.x>(A0+A1)/2?-1:1)*rnd(90,190),A0+10,A1-10),s=spawn('stone',x,GY);s.hp=s.max=bladeDmg(p)*3.4;s.nm=heroName();text(x,GY-58,'YOUR NAME! BREAK THE STONE!','#ff6a4a');shake=8;sfx.boom();burst(x,GY-14,20,['#8d8a94','#5d5962'],4)}
    if(e.tm<=0)done()}
});
const named_=()=>boss&&boss.t==='cutter'&&ens.some(q=>q.t==='stone'&&!q.gone);

// ── Pictures of the three bosses
DRAW.copy=e=>{circ(0,-26,34,'rgba(200,232,255,.12)');g.filter='saturate(.4) brightness(1.2)';g.scale(.92,.92);drawDuel(e);g.filter='none';if(tick%40<20)line('rgba(255,255,255,.7)',1.4,-12,-14,14,-52)};
function drawOar(l=30){rect(-16,-1.4,l+12,2.8,'#7a5a3a');poly('#9a7448',l-6,-2,l+4,-6,l+18,-5,l+20,0,l+18,5,l+4,6,l-6,2);line('#5a3f26',1,l+1,0,l+16,0)}
DRAW.ferryman=e=>{
  const s=e.st||'idle',w=Math.sin(tick*.07)*1.8,C='#2c3f4a',D='#1a2832',mv=Math.abs(e.vx||0)>.1,pull=s==='tide';
  g.save();if(!e.bare)g.scale(1.42,1.42);if(TIRED(e))g.translate(0,2);
  poly(C,-7,-30,6,-30,9,-8,11+w,1,5,-2,1,2,-4,-2,-11-w,1,-9,-10);poly(D,-7,-30,-2,-30,-4,-2,-11-w,1,-9,-10);if(mv)for(let i=0;i<3;i++)circ(-8-i*4,-1,1.6,'rgba(143,220,255,.5)');
  rect(-7,-16,14.5,2,'#8a7a52');line('#8a7a52',1.2,4,-15,5+w*.4,-6);line('#4f7a72',1.4,-5,-28,-6,-19);
  poly(C,-8,-27,-8.6,-37,-3,-43.5,3,-42,7.6,-36.5,6,-29);poly('#070b10',-1.6,-29.4,-1.4,-36,2.4,-39,6.6,-35.6,5.6,-29.4);circ(2.2,-34.4,1.2,'#8fdcff');circ(5,-34.4,1.1,'#8fdcff');line('#a8b8bc',1.6,2,-30,2.6,-24+w*.4);line('#c4d0d2',1.4,4,-30,5,-23+w*.4);
  if(e.bare){g.restore();return}
  g.save();g.translate(-3,-25);g.rotate(pull?-1.8:.9);line(D,4,0,0,8,0);circ(9,0,1.9,'#a8b8a8');if(!pull){line('#8a7a52',1,9,0,12,5);circ(13,8,3.4,'#ffe9a0');circ(13,8,8,'rgba(255,233,160,.18)')}g.restore();
  g.save();g.translate(3,-25);g.rotate(pull?-1.25+Math.sin(tick*.2)*.2:s==='wave'?-1.7:armAngle(e,-1.1));line(C,4,0,0,8,0);circ(9,0,2,'#a8b8a8');g.translate(9,0);drawOar(26);g.restore();
  g.restore();
};
DRAW.cutter=e=>{
  const s=e.st||'idle',w=Math.sin(tick*.08),mv=Math.abs(e.vx||0)>.1,S='#a8a4a0',C='#5a5660',D='#3f3b46';
  g.save();if(!e.bare)g.scale(1.45,1.45);if(TIRED(e))g.translate(0,2);
  legs(e.ph||0,mv,'#4a4652','#35313c',14,-14,'#2a2630','#211e28');poly(C,-9,-29,9,-29,9.5,-19,7,-11,-7,-11,-9.5,-19);poly(D,-9,-29,-3,-29,-4,-11,-7,-11,-9.5,-19);
  poly('#7a5a3e',-4,-27,6,-27,7,-7+w*.4,-4.6,-7-w*.4);rect(-7.4,-15.6,15,2.2,'#4a3422');for(let i=0;i<3;i++)rect(-3+i*3,-13,1.2,4,'#c9ced4');circ(-8.6,-27,3.8,C);circ(8.4,-27,3.2,D);
  circ(0,-35.4,6.2,S);circ(6.2,-34,1.5,S);rect(-5.6,-31,11,1.6,'rgba(40,36,44,.25)');poly('#d8d4cc',-3.4,-33,6.4,-33,5.6,-27,2.4,-22.6+w*.3,-1.6,-26);line('#6a6660',1,2.6,-31.6,5.4,-31.6);
  poly('#4a4652',-7,-35,-6.4,-41,0,-43.4,6,-41,7.2,-36.6,8.6,-36,-7.4,-35.4);circ(3.8,-35.6,1.1,'#f6f2ea');circ(4.1,-35.6,.65,'#3a3640');line('#8d8a94',1.2,2,-37.4,5.8,-37);for(let i=0;i<4;i++)circ(-5+i*3.6,-24+(i%2)*6,.8,'#d8d2c4');
  if(e.bare){g.restore();return}
  g.save();g.translate(-4,-25);g.rotate(s==='carve'?-.2:.8);line(D,5,0,0,9,0);circ(10,0,2.6,S);rect(10,-1,9,2.2,'#c9ced4');g.restore();
  g.save();g.translate(4,-25);g.rotate(s==='carve'?-1.4+Math.abs(Math.sin(e.tm*.22))*1.5:s==='wave'||s==='spikes'?-1.9+Math.abs(Math.sin((e.tm||0)*.12))*1.8:armAngle(e,-.8));line(C,5,0,0,9,0);circ(10,0,2.6,S);rect(8,-1.6,22,3.2,'#6b4526');rect(26,-9,12,18,'#8d8a94');rect(26,-9,4,18,'#6a6772');rect(26,4,12,5,'rgba(0,0,0,.2)');g.restore();
  g.restore();
};
DRAW.samodiva=e=>{
  const s=e.st||'idle',w=Math.sin(tick*.09)*2.4,mv=Math.abs(e.vx||0)>.1,air=s==='air',l=mv?Math.sin(e.ph||0)*4:1.5,S='#f6e2d0',H='#e6c878',v=Math.abs(e.vx||0)*2.4;
  g.save();if(!e.bare)g.scale(1.25,1.25);
  poly('rgba(214,240,232,.5)',-3,-29,-15-v,-30+w-(air?10:0),-21-v,-17+w,-12-v*.6,-8);line(S,2.4,-2,-8,-2-l,-1.5);line(S,2.4,2,-8,2+l,-1.5);circ(-1.4-l,-1.2,1.4,S);circ(2.8+l,-1.2,1.4,S);
  poly('#ffffff',-4.4,-28,4.4,-28,4,-18,9+w*.5,-6,3,-4.4,-2,-6,-10-v*.6+w*.4,-4.6,-4,-18);poly('#d6e6e0',-4.4,-28,-1.4,-28,-2,-7,-10-v*.6+w*.4,-4.6,-4,-18);rect(-4.4,-19.4,8.6,1.9,'#7fb890');circ(3,-18.4,1.2,'#ffd96b');
  poly(H,-5.6,-31,-6.6,-37,-3,-41,3,-41.2,5.8,-38,2,-37.6,-1.4,-35,-3,-24,-7-v*.5,-15+w,-11-v,-19+w,-7,-27);circ(0,-35,5.2,S);circ(5.4,-33.9,1.1,S);poly(H,-5.4,-32,-6,-38,-2,-41,3.4,-41,5.6,-38,1.6,-37.8,-2,-35);
  for(let i=0;i<5;i++){const x=-4.8+i*2.4,y=-39.4-Math.sin(i*.78)*1.8;circ(x,y,1.7,'#5f9a5a');circ(x+.4,y-.6,1.1,['#ff9ac0','#fff','#ffd96b','#fff','#ff9ac0'][i])}
  circ(3.4,-35,1,'#fff');circ(3.7,-35,.62,'#3f9a7a');line('#a88a4a',.7,2.2,-36.8,4.8,-36.8);line('#d8707a',.9,3,-32,5,-32.2);
  if(e.bare){g.restore();return}line(S,2.6,2.6,-25,10,-22+w*.4);circ(10.4,-22+w*.4,1.5,S);line(S,2.6,-2.6,-25,-8,-29-w*.4);g.restore();
};
Object.assign(CAST,{
  ferryman:{n:'The Ferryman',c:'#8fdcff',...heroPic('ferryman',-35,1.8)},cutter:{n:'The Stonecutter',c:'#d8d2c4',...heroPic('cutter',-35,1.7)},
  copy:{get n(){return heroName()+', one second ago'},c:'#cfe4f4',s:2.1,x:0,y:-33,pic(){g.filter='saturate(.4) brightness(1.2)';g.scale(-1,1);drawHero(dressMock());g.filter='none'}},
  guest:{get n(){return fallenOne().n},c:'#bfe6ff',s:2.2,x:0,y:-32,pic(){const q=fallenOne();drawGhost(q.k,q.n,1,0,0)}}
});
ROOMS.samodiva={n:'A meadow where no meadow can be',theme:'dawn',fill(){npcs=[npcAt(['samodiva',300])];items.push({k:'charm',x:420,y:270},{k:'heart',x:470,y:270});if(ME)ME.samo=1}};

// ── The endings. done: what happens to the hero
ENDINGS.home={camp:'names',get label(){return'Take '+fallenOne().n+' home'},hint:'One place at the fire. Only one.',talk:'end_home',title:'SOMEBODY CAME BACK',scene:'wall_two',get page(){return'went down and brought '+fallenOne().n+' home'},ok:()=>!!ME&&!ME.back,
  done(){const q=fallenOne(),i=ME.wall.map(w=>w.n+w.k).lastIndexOf(q.n+q.k);if(i>=0)ME.wall.splice(i,1);if(ME.mate)ME.free.push({k:ME.mate.k,n:ME.mate.n});ME.mate={k:q.k,n:q.n,back:1};ME.back={k:q.k,n:q.n};news.push(q.n+' walks beside you again, and does not fall for good any more')}};
ENDINGS.rest={camp:'names',label:'Let them all rest',hint:'You open your hand.',talk:'end_rest',title:'A GOOD QUIET',scene:'wall_tree',page:'read the names one last time, and let them go',done(){ME.tree=1}};
ENDINGS.hammer={camp:'names',label:'Take the hammer',hint:'Nobody will ever be forgotten.',talk:'end_hammer',title:'THE NEW STONECUTTER',scene:'wall_new',page:'took the hammer, and writes very beautifully',ok:()=>G.flags.face==='yes',tip:'There is one more ending, for whoever paid the Ferryman with a face.'};
CHOICE_TITLE.names='THE LAST WORD IS YOURS';
Object.assign(LIFE_GEAR,{names:{cls:'boy',mel:7,head:1,body:3,hands:3,feet:3,maxH:8,sharp:2,gold:0,potions:3,bow:'tri',ar:8}});
CAMPS.names=NAMES;Object.assign(EXPECT,{n_road:6.9,n_mirror:7.2,n_table:7.5});
// The wall in the camp. Captain Mira stands in front of it
function sceneWall(k){
  drawBG(k==='wall_new'?'home':'dawn',160);overlay(k==='wall_new'?.45:.12);rect(0,296,W,64,k==='wall_new'?'#1a1a20':'#4f6f3a');
  poly('#4a4650',196,300,206,96,W/2,72,W-206,96,W-196,300);poly('#77727e',208,300,216,102,W/2,80,W-216,102,W-208,300);const l=ME?ME.wall.slice(-10):[];
  l.forEach((q,i)=>{g.globalAlpha=k==='wall_tree'?.35:.8;txt(q.n,W/2+(i%2?52:-52),126+(i>>1)*26,14,'#e8e0d0')});g.globalAlpha=1;
  if(k==='wall_new'){txt('Mira',W/2,238,22,'#fff');circ(W/2,232,44,'rgba(255,255,255,.07)')}
  if(k==='wall_tree'){line('#6b4526',7,118,300,122,240,116,206);line('#6b4526',4,121,244,142,218);line('#6b4526',4,118,232,98,212);for(const [x,y,r] of[[116,196,26],[94,208,17],[142,212,19],[122,176,18]]){circ(x,y,r,'#5f9a4a');circ(x-r*.3,y-r*.3,r*.55,'#82ba62')}for(let i=0;i<8;i++)circ(92+hash(i)*60,180+hash(i+3)*44,2.2,'#fff')}
  g.save();g.translate(k==='wall_two'?452:470,300);g.scale(-1.9,1.9);drawPerson(NPCS.mira.look,3);g.restore();
  if(k!=='wall_new'){g.save();g.translate(k==='wall_two'?176:206,300);g.scale(1.9,1.9);drawHero({...mock,face:1});g.restore()}
  if(k==='wall_two'){const q=fallenOne();g.save();g.translate(122,300);g.scale(1.9,1.9);drawPerson(mateLook(q.k,q.n),7);g.restore()}
}
function drawTree(x,y){line('#5c3c26',6,x,y,x+2,y-46,x-3,y-70);line('#5c3c26',3,x+2,y-44,x+18,y-62);for(const [a,b,r] of[[-3,-80,20],[-20,-70,13],[18,-70,15],[2,-96,13]]){circ(x+a,y+b,r,'#3f6f3a');circ(x+a-r*.3,y+b-r*.3,r*.5,'#5f9a4a')}for(let i=0;i<6;i++)circ(x-22+hash(i)*42,y-98+hash(i+4)*38,1.8,'#fff')}

// ── Four new fighters. They have to be met first: open(hero, meta) is asked for all three heroes, and once open they stay open
Object.assign(FIGHTERS,{
  mira:{n:'Captain Mira',s:'Mira',d:'A long spear, and a long list of names.',y:'One of the fallen comes back and strikes with her',power:'muster',skin:'mira',tool:'spear',how:'Finish “The Names on the Wall”',open:h=>!!(h.fin||{}).names,gear:{maxH:6,body:2,hands:2,feet:1,relics:['long']}},
  ferryman:{n:'The Ferryman',s:'Ferryman',d:'Slow. His oar pushes everybody away.',y:'The river takes everybody to the edge',power:'river',skin:'ferryman',tool:'oar',how:'Beat him on the Road Down',open:h=>!!(h.beat||{}).ferryman,gear:{maxH:8,body:1,hands:3,shove:1,relics:['long']}},
  cutter:{n:'The Stonecutter',s:'Stonecutter',d:'A heavy hammer and very beautiful letters.',y:'A stone with your name. While it stands, he hits harder',power:'carve',skin:'cutter',tool:'hammer',how:'Take the hammer at the end of “The Names on the Wall”',open:(h,m)=>!!(m.endings||{}).hammer,gear:{maxH:6,body:2,hands:3}},
  samodiva:{n:'The Samodiva',s:'Samodiva',d:'Jumps high and falls slowly (hold Up).',y:'The horo. Left and right change places for the dancers',power:'horo',skin:'samodiva',how:'Listen to the song on the Road Down',open:h=>!!h.samo,gear:{maxH:7,feet:3,hands:3,body:1,light:1,relics:['feather','swift']}}
});
let openNow={};
function openFighters(){
  const s=arenaStore(),un={...s.un};let more=0;
  for(const id in FIGHTERS)if(FIGHTERS[id].open&&!un[id])for(let i=0;i<HEROES;i++){const h=i===who&&ME||store.at(i,'hero');if(h&&FIGHTERS[id].open(h,i===who&&ME?meta:store.at(i,'meta')||{})){un[id]=1;more=1}}
  if(more){s.un=un;store.set('arena',s)}openNow=un;
}
const isOpen=id=>!FIGHTERS[id]||!FIGHTERS[id].open||!!openNow[id];
Object.assign(SAY,{
  mira:{a:'Spell your name for me. Just in case.',b:'I have written down better people than you.',t:['Stand straight. This is not a tavern.','Next name, please.']},
  ferryman:{a:'One way or both ways?',b:'Everybody crosses. Some of them argue first.',t:['Mind the left side.','I have all the time there is.']},
  cutter:{a:'Hold still. I hate crooked letters.',b:'Is that with one L or with two?',t:['I have already started the first letter.','Granite talks less.']},
  samodiva:{a:'Dance with me. You will be sorry only tomorrow.',b:'You have stepped into my circle, dear.',t:['Left foot. The other left foot!','La, la, la.']}
});
Object.assign(PAIRS,{
  'mira|cutter':['You wrote my name without asking me.','And not one mistake in it.'],'ferryman|dracula':['You again. You never pay.','I never get out, either.'],
  'samodiva|kuker':['You jump like a cupboard.','HOP! The cupboard is happy.'],'samodiva|botev':['I have closed your eyes once, poet.','Then you know that I open them again.'],'mira|marta':['Two hundred names, and you sold boots to all of them.','Good boots! Ask anybody.']
});
Object.assign(TOOLS,{
  spear(S){const r=S.r+12;rect(-14,-1.2,r+8,2.4,'#7a5a3a');poly(S.c,r-8,-3.4,r+2,-2.6,r+10,0,r+2,2.6,r-8,3.4);rect(r-11,-2.4,3.4,4.8,'#9c2330')},
  oar(S){drawOar(S.r-2);circ(-15,0,1.8,S.c)}
});
Object.assign(SKINS,{
  mira:p=>{g.save();if(p.on&&Math.abs(p.vx)>.4)g.rotate(Math.sin(p.ph)*.07);drawPerson(NPCS.mira.look);g.restore();return['#6a2f3a','#dca578']},
  ferryman:bareSkin('ferryman','#2c3f4a','#a8b8a8'),cutter:bareSkin('cutter','#5a5660','#a8a4a0'),samodiva:bareSkin('samodiva','#f6e2d0','#f6e2d0')
});
Object.assign(POWERS,{
  muster(p){const l=p.fallen&&p.fallen.length?p.fallen:[{n:pickOf(Math.random,MATE_NAMES),k:pickOf(Math.random,['sword','shield','bow'])}],q=l[0],duel=inDuel();text(p.x,p.y-60,q.n.toUpperCase()+'!','#bfe6ff');sfx.bell();for(const e of foes())if(Math.abs(e.x-p.x)<110)smite(p,e,1.6);
    lob(p,{x:clamp(p.x-p.face*26,14,W-14),y:p.y,t:duel?300:420,pic:'fallen',m:q.k,nm:q.n,f:p.face,ph:0,sw:0,cd:14,n:duel?2:99,off:30,upd:s=>{if(p.out){s.dead=1;return}if(ghostStep(s,p,1.1,duel?70:32)&&--s.n<=0)s.t=Math.min(s.t,20)}})},
  river(p){noise(1.2,.3,700);text(p.x,p.y-60,'ALL ABOARD!','#8fdcff');for(const e of foes())smite(p,e,1.7);const from=p.x;
    lob(p,{x:p.x,y:GY,t:85,pic:'river',upd:s=>{for(const e of foes()){const d=Math.sign(e.x-from)||1;if(e.y<GY-34&&!e.boss)continue;if(e.pl){if(!(e.pl.roll>0))e.pl.x=clamp(e.pl.x+d*2.7,14,W-14)}else if(!e.boss&&!EN[e.t].fixed){e.x+=d*3;e.stun=Math.max(e.stun,20)}if(s.t===12&&!e.pl&&(e.x<60||e.x>W-60||e.boss))smite(p,e,1.7)}}})},
  carve(p){const x=clamp(p.x+p.face*36,24,W-24);shake=12;sfx.boom();sfx.clang();for(const e of foes())if(Math.abs(e.x-x)<130)smite(p,e,2);const duel=inDuel();
    lob(p,{x,y:GY,t:duel?420:600,n:3,cd:0,pic:'grave',nm:(G.ps.find(q=>q!==p)||{id:''}).id&&duel?(FIGHTERS[G.ps.find(q=>q!==p).id].s||FIGHTERS[G.ps.find(q=>q!==p).id].n):'Everybody',upd:s=>{if(p.out){s.dead=1;return}p.carved=3;if(s.cd>0)s.cd--;
      for(const q of G.ps)if(q!==p&&!q.dead&&q.atk&&q.atk.f>=ATK[q.atk.k].a&&q.atk.f<=ATK[q.atk.k].b&&s.cd<=0&&duel&&Math.abs(q.x+q.face*18-s.x)<30&&q.y>GY-50){s.cd=16;sfx.clang();burst(s.x,GY-20,10,['#8d8a94','#fff'],3);if(--s.n<=0){s.dead=1;p.carved=0;sfx.boom();text(s.x,GY-50,'The stone breaks!','#9dff8a')}}}})},
  horo(p){tone(523,.3,'triangle',.18,659);tone(659,.5,'triangle',.14,784);text(p.x,p.y-60,'HORO!','#ff9ac0');
    lob(p,{t:100,pic:'horo',upd:s=>{s.x=p.x;s.y=p.y;if(p.dead||p.out){s.dead=1;return}if(s.t%30!==20)return;sfx.pick();for(const e of foes())if(Math.abs(e.x-p.x)<118+e.w&&Math.abs(e.y-p.y)<110){
      if(e.pl){if(e.pl.inv<=0){smite(p,e,1);if(!(e.pl.mixed>0)){e.pl.mix=120;e.pl.mixed=720;text(e.pl.x,e.pl.y-62,'Left is right!','#ff9ac0')}}}else{smite(p,e,1.5);if(!e.gone&&!e.boss){e.stun=Math.max(e.stun,70);e.face*=-1}}}}})}
});
Object.assign(PICS,{
  river(s){const q=Math.min(1,s.t/18,(86-s.t)/12);g.globalAlpha=q*.8;for(const d of[-1,1])for(let i=0;i<11;i++){const x=d*((i*34+(85-s.t)*5)%370),h=9+Math.sin(tick*.3+i)*5;poly(i%2?'#8fdcff':'#4f9ab8',x-18,4,x+d*6,-h*1.6,x+18,4)}g.globalAlpha=1},
  grave(s){g.save();DRAW.stone({nm:typeof s.nm==='string'?s.nm.slice(0,12):'',face:1});g.restore();for(let i=0;i<(s.n||0);i++)circ(-6+i*6,-46,1.8,'#ff8a5a')},
  horo(s){for(let i=0;i<8;i++){const a=tick*.07+i*TAU/8,x=Math.cos(a)*92,y=Math.sin(a)*12-2,k=.6+Math.sin(a)*.15;g.save();g.globalAlpha=Math.min(1,s.t/20)*(.45+.2*Math.sin(a));g.translate(x,y);g.scale(Math.sin(a)>0?-k:k,k);DRAW.samodiva({st:'idle',ph:tick*.3,vx:1});g.restore()}}
});
