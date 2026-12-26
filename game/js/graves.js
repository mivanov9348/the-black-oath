'use strict';
// ───────── The Gravedigger: graves that open, three bosses, three endings, three fighters, two weapons and an oath ─────────
// Stages and words: data/graves.js
CAMPS.graves=GRAVES;Object.assign(EXPECT,{g_field:7.1,g_town:7.4,g_row:7.8});
Object.assign(LIFE_GEAR,{graves:{cls:'boy',mel:7,head:1,body:3,hands:3,feet:3,maxH:8,sharp:2,gold:0,potions:3,bow:'tri',ar:8}});
// ── A grave opens under the feet of whoever stands still
let pits_=[],pitT=0;const PIT_AT=46;
const openPit=(x,w=20)=>{if(!groundAt(x-w)||!groundAt(x+w))return false;pits_.push({x,w,t:0});noise(.3,.12,300);return true};
function placeGraves(){pits_=[];pitT=260}
function gravesStep(p){
  for(const b of bad)if(b.head){const a=Math.atan2(p.y-20-b.y,p.x-b.x);b.vx+=Math.cos(a)*.075;b.vy+=Math.sin(a)*.075;const v=Math.hypot(b.vx,b.vy);if(v>2.7){b.vx*=2.7/v;b.vy*=2.7/v}if(tick%3===0)parts.push({x:b.x,y:b.y,vx:0,vy:-.5,g:0,t:16,m:16,r:3,c:tick%2?'#ff8a2a':'#ffd36b'})}
  if(L.graves&&!L.room&&!boss&&!clearT&&!p.dead&&!(wild&&(wild.chase&&wild.chase.on<3||wild.hold&&wild.hold.on===1))&&--pitT<=0&&p.on&&p.y>=GY-1){pitT=openPit(clamp(p.x+p.vx*20,20,L.len-20))?rnd(230,340)|0:40}
  for(const q of pits_){q.t++;if(q.t<PIT_AT&&q.t%6===0)burst(q.x+rnd(-q.w,q.w),GY,3,['#5a4a34','#8a7a5a'],2);
    if(q.t===PIT_AT){sfx.boom();shake=Math.max(shake,5);burst(q.x,GY,24,['#5a4a34','#3a2e20','#8a7a5a'],5)}
    if(q.t>=PIT_AT&&q.t<PIT_AT+26&&!clearT)for(const h of alive())if(Math.abs(h.x-q.x)<q.w&&h.y>=GY-3&&h.inv<=0){hurtPlayer(h,false,TRAP);h.vy=-6;h.on=false}}
  pits_=pits_.filter(q=>q.t<PIT_AT+60);
}
function drawPit(x,w,t,at=PIT_AT,end=60){
  const k=t<at?0:Math.min(1,(t-at)/6,(at+end-t)/16);
  if(t<at){const a=t/at;for(let i=0;i<5;i++)line('#1a120c',1+a*1.6,x-w+i*w*.44,GY+1,x-w+i*w*.44+(i%2?7:-5)*a,GY+3+a*7);if(tick%10<6){g.globalAlpha=.5*a;rect(x-w,GY-2,w*2,3,'#ff8a5a');g.globalAlpha=1}return}
  if(k<=0)return;poly('#0c0806',x-w*k,GY-1,x+w*k,GY-1,x+w*k*.86,GY+34,x-w*k*.86,GY+34);poly('#5a4a34',x-w*k-9,GY,x-w*k-3,GY-7*k,x-w*k+2,GY);poly('#5a4a34',x+w*k+9,GY,x+w*k+3,GY-7*k,x+w*k-2,GY);
  for(let i=0;i<3;i++){const X=x+(i-1)*w*.6*k,s=Math.sin(tick*.2+i*2)*3;line('#c9bda0',2.6,X,GY+6,X+s,GY-14*k);for(const d of[-3,0,3])line('#c9bda0',1.2,X+s,GY-14*k,X+s+d,GY-19*k)}
}
// Stones on the way. In the last row they have the names of the fallen, and the last one has the name of the hero
function stone(x,h,n,c='#6d6a76'){poly('#2c2a33',x-14,GY,x-12,GY-h+8,x-5,GY-h,x+5,GY-h,x+12,GY-h+8,x+14,GY);poly(c,x-11,GY,x-9.6,GY-h+9,x-4,GY-h+2.6,x+4,GY-h+2.6,x+9.6,GY-h+9,x+11,GY);if(n){g.font='bold '+(n.length>7?5.4:7)+'px Georgia,serif';g.textAlign='center';g.fillStyle='#17151c';g.fillText(n,x,GY-h+19)}else{line('#3c3944',1.6,x,GY-h+10,x,GY-h+20);line('#3c3944',1.6,x-3.4,GY-h+13.4,x+3.4,GY-h+13.4)}}
function drawGravesBack(){
  if(L.room||!L.graves)return;const l=ME&&ME.wall.length?ME.wall:[{n:'Tom'}];
  for(let i=Math.floor(cam/58)-1;i*58<cam+W+40;i++){const x=i*58+hash(i)*26,q=hash(i+40);if(x<60||!groundAt(x-16)||!groundAt(x+16)||x>L.len-W&&L.stones)continue;
    if(L.id==='g_town'){if(i%4===0){rect(x-20,GY-2,40,4,'#0c0806');poly('#5a4a34',x+22,GY,x+34,GY-10,x+46,GY)}continue}
    g.globalAlpha=.75;g.fillStyle='#2b2a22';g.beginPath();g.ellipse(x+15,GY,20,6+q*4,0,Math.PI,TAU);g.fill();g.globalAlpha=1;if(q>.25)stone(x,30+q*12,L.stones&&i%3===0?l[((i/3|0)%l.length+l.length)%l.length].n:'')}
  if(L.stones){const x=L.len-W+330;stone(x,54,heroName(),'#8d8a98');rect(x+18,GY-1,46,4,'#0a0706');line('#3a2a1e',2,x-26,GY,x-26,GY-26);circ(x-26,GY-22,4.6,'#ffe9a0');circ(x-26,GY-22,17,'rgba(255,220,140,.16)')}
}
function drawGraves(){for(const q of pits_)drawPit(q.x,q.w,q.t);for(const b of bad)if(b.head)drawHead(b.x,b.y)}
function drawHead(x,y){circ(x,y,17,'rgba(255,130,40,.22)');poly('#ff8a2a',x-8,y,x-9,y-13-Math.sin(tick*.4)*3,x-2,y-8,x+1,y-18-Math.cos(tick*.5)*3,x+5,y-8,x+9,y-12,x+8,y);circ(x,y,8,'#e8dcc0');rect(x-4,y+4,8,5,'#d0c2a0');for(const s of[-3,3])circ(x+s,y-1,2.1,'#2a0c08');for(const s of[-2.5,0,2.5])rect(x+s-.4,y+5,1,4,'#5a4a34')}
// ── New moves of the bosses, see BOSS_AI.duel
Object.assign(MOVE_T,{dig:84,clods:66,head:56,net:40});
Object.assign(MOVES,{
  // graves open under the hero. Do not stand still
  dig(e,p,dx,dir,rage,done,A0,A1){e.face=dir;if(e.tm===82)text(e.x,e.y-e.h-12,'MOVE!','#ff6a4a');if(e.tm%(rage?22:30)===12)openPit(clamp(p.x+p.vx*10,A0+22,A1-22),22);if(e.tm<=0)done()},
  // shovels full of earth and stones
  clods(e,p,dx,dir,rage,done){e.face=dir;if(e.tm%(rage?14:20)===6){sfx.axe();const T=44;for(const s of[-.5,.5])eshot(e.x+dir*20,e.y-34,(p.x-e.x-dir*20)/T+s,-3.5,'rock',.15,7)}if(e.tm<=0)done()},
  // his burning head flies after the hero. A strike sends it away
  head(e,p,dx,dir,rage,done){e.face=dir;if(e.tm===54)text(e.x,e.y-e.h-12,'STRIKE THE HEAD!','#ffb04a');if(e.tm===26||rage&&e.tm===6){sfx.fire();eshot(e.x+dir*20,e.y-50,dir*2,-1.2,'fire',0,9);const b=bad[bad.length-1];b.head=1;b.t=230}if(e.tm<=0)done()},
  // a net: no harm, but it holds. A roll or a jump saves
  net(e,p,dx,dir,rage,done){e.face=dir;if(e.tm===38)text(e.x,e.y-e.h-12,'THE NET! JUMP!','#ffd96b');
    if(e.tm===10){sfx.axe();for(const q of alive())if(q.on&&!(q.roll>0)&&q.inv<=0&&(q.x-e.x)*dir>-14&&Math.abs(q.x-e.x)<150){q.stuck=36;text(q.x,q.y-56,'Caught!','#ff8a5a');bfx.push({k:'net',x:q.x,y:q.y,t:36,m:36})}}
    if(e.tm<=0){if(p.stuck>0&&Math.abs(dx)<170){e.cuts=0;go(e,'cut',14)}else done()}}
});
// ── Pictures
DRAW.unburied=e=>{
  const s=Math.sin(e.ph||0),mv=Math.abs(e.vx)>.1;legsBone(e.ph,mv,'#cfc2a0','#9a8c6c');poly('#a8977a',-7,-28,6,-28,8,-12+s,4,-6,1,-11,-3,-5,-8,-11-s);poly('#85765a',-7,-28,-2,-28,-3,-8,-8,-11-s);
  for(let i=0;i<3;i++)line('#6a5c44',1,-6,-24+i*5,6,-23+i*5);line('#cfc2a0',2.6,3,-25,12,e.at>0?-32:-20);line('#cfc2a0',2,-3,-25,8,-17);circ(1,-33,6,'#d8ccb0');poly('#85765a',-6,-30,-6,-38,1,-41,7,-37,3,-36,-2,-33);circ(3,-33,1.6,'#241a10');circ(3.2,-33,.7,'#ffb04a');rect(1,-29.6,4,1,'#5a4a34');poly('#4a3a28',-8,-40,-2,-43,3,-40);
};
function drawScythe(){rect(-14,-1.3,52,2.6,'#5a4030');poly('#c9ced8',36,-2,33,-13,20,-23,6,-26,20,-19,29,-9,31,-1);line('#fff',.8,33,-12,20,-22,8,-25.6)}
function drawShovel(l=32){rect(-16,-1.3,l+8,2.6,'#6b4a2c');rect(-19,-4,4,8,'#4a3220');poly('#8d929c',l-10,-6,l+4,-6.4,l+12,-3,l+15,0,l+12,3,l+4,6.4,l-10,6);poly('#6a4a30',l+3,-5,l+12,-3,l+15,0,l+12,3,l+3,5);line('#c9ced8',.9,l-8,-4.6,l+4,-5)}
DRAW.horseman=e=>{
  const s=e.st||'idle',mv=Math.abs(e.vx||0)>.1,w=Math.sin(tick*.1)*2,C='#2a2230',D='#17121c';g.save();if(!e.bare)g.scale(1.42,1.42);if(TIRED(e))g.translate(0,2);
  poly('#5a1a24',-6,-31,3,-31,-3,-9,-17-Math.abs(e.vx||0)*2,-3+w,-13,-16);legs(e.ph||0,mv,C,D,14,-14,'#120e16','#0c090f');poly(C,-7,-31,7,-31,8,-13,-7,-13);poly(D,-7,-31,-2,-31,-3,-13,-7,-13);for(let i=0;i<4;i++)circ(2,-28+i*4,.8,'#d8b45a');rect(-7,-17,15,2.2,'#6a5a2a');
  poly('#3a3044',-8,-33,8,-33,6,-28,-6,-28);circ(0,-33,3.4,'#6a1420');circ(0,-33.4,2,'#c03a3a');if(s!=='head')for(let i=0;i<3;i++)poly(i%2?'#ffd36b':'#ff8a2a',-3+i*1.4,-34,-1+i,-41-Math.sin(tick*.4+i*2)*3,1.4+i,-34);
  if(e.bare){g.restore();return}
  g.save();g.translate(-4,-27);g.rotate(.9);line(D,4,0,0,8,0);g.restore();if(s!=='head'){g.save();g.translate(-8,-17);g.scale(.62,.62);drawHead(0,0);g.restore()}
  g.save();g.translate(3,-27);g.rotate(armAngle(e,-1));line(C,4.4,0,0,9,0);circ(10,0,2,'#8a7a6a');g.translate(9,0);drawScythe();g.restore();g.restore();
};
DRAW.spartacus=e=>{
  const s=e.st||'idle',mv=Math.abs(e.vx||0)>.1,S='#c98f62',D='#a87048',B='#c9963c';g.save();if(!e.bare)g.scale(1.38,1.38);if(TIRED(e))g.translate(0,2);
  legs(e.ph||0,mv,S,D,14,-14,'#6b4526','#523318');poly('#8a2a2a',-7,-18,7,-18,8.6,-9,3,-10,0,-8,-3,-10,-8,-9);poly(S,-7.6,-31,7.6,-31,6,-17,-6,-17);poly(D,-7.6,-31,-3,-31,-3.6,-17,-6,-17);line(D,1,-1,-26,5,-26);line(D,1,2,-24,2,-18);rect(-7,-19,14,2.6,'#6b4526');circ(1,-17.8,1.8,B);line('#6b4526',2,-6,-31,5,-19);circ(-7.4,-29,3.6,B);
  circ(1,-36,5.6,S);poly(B,-5.6,-33,-6,-40,-1,-43,5,-42,7,-38,7,-36,3,-36.6,2,-31,-2,-31);poly('#a83030',-8,-37,-8,-44,-2,-49,5,-47,7,-43,1,-44.6,-4,-41);circ(4.4,-35.8,.9,'#2a1a10');line('#6a4a30',1,3,-32.4,6,-32.6);
  if(e.bare){g.restore();return}
  g.save();g.translate(-5,-27);g.rotate(s==='net'?-1.4:.7);line(D,4,0,0,9,0);for(let i=0;i<4;i++){line('#b8a880',.8,9+i*2.4,-4,13+i*2.4,9);line('#b8a880',.8,16-i*2.4,-4,9+i*1.2,9)}g.restore();
  g.save();g.translate(4,-27);g.rotate(armAngle(e,-.5));line(S,4.6,0,0,9,0);rect(6,-2.6,4,5.2,B);circ(10.4,0,2,S);rect(11,-4,2,8,B);poly('#dfe6ee',13,-2.6,27,-2.8,33,0,27,2.8,13,2.6);g.restore();g.restore();
};
DRAW.digger=e=>{
  const s=e.st||'idle',mv=Math.abs(e.vx||0)>.1,C='#3a3530',D='#24201d',S='#b9b0a0',w=Math.sin(tick*.05);g.save();if(!e.bare)g.scale(1.5,1.5);if(TIRED(e))g.translate(0,2);
  legs(e.ph||0,mv,'#2e2a28','#1e1b1a',15,-15,'#3a2a1c','#2c2016');poly(C,-7,-33,6,-33,8,-20,9,-7+w*.5,3,-6,1,-16,-3,-5,-10,-6-w*.5,-8,-20);poly(D,-7,-33,-2,-33,-4,-6,-10,-6-w*.5,-8,-20);poly('#4a3826',-10,-6,-8.6,-11,-3,-5);poly('#4a3826',9,-7,7.6,-12,3,-6);rect(-7,-21,14.6,1.8,'#6b4526');line('#d8c890',1.2,4,-20,6,-14);
  circ(1,-37.4,5,S);poly('#d0cabc',-2.6,-35.6,6,-36,5,-31,2,-28+w*.4,-1.4,-31);circ(3.8,-38,1.2,'#241c18');circ(4,-38,.6,'#ffe9a0');poly(D,-11,-40,-8,-42,-5,-42,-4,-50,5,-49.4,6,-42,10,-41.6,13,-39.4);rect(-4.6,-43.6,10.8,1.7,'#6a5a2a');
  if(e.bare){g.restore();return}
  g.save();g.translate(-4,-29);g.rotate(.7);line(D,4,0,0,10,0);circ(11,0,2,'#6a5a48');g.rotate(-.7);line('#8a7a52',1,8,7,8,11);rect(5,11,6.4,8,'#2a2420');rect(6,12,4.4,6,'#ffe08a');circ(8,15,15,'rgba(255,220,130,.17)');g.restore();
  g.save();g.translate(3,-29);g.rotate(s==='dig'?.9+Math.sin((e.tm||0)*.21)*.5:s==='clods'?-1.6+Math.abs(Math.sin((e.tm||0)*.16))*1.7:armAngle(e,-1.1));line(C,4.4,0,0,9,0);circ(10,0,2.1,'#6a5a48');g.translate(9,0);drawShovel(27);g.restore();g.restore();
};
Object.assign(CAST,{
  horseman:{n:'The Horseman',c:'#ffb04a',...heroPic('horseman',-34,1.8)},spartacus:{n:'Spartacus',c:'#ffb08a',...heroPic('spartacus',-36,1.9)},digger:{n:'The Gravedigger',c:'#d8ccb0',...heroPic('digger',-37,1.8)}
});
// ── The endings
ENDINGS.finish={camp:'graves',label:'Help him finish',hint:'Forty-one graves. Forty-one names.',talk:'end_finish',title:'EVERYBODY HAS A NAME',scene:'graves_field',page:'dug forty-one graves and asked for every name',done(){if(!ME.dug.finish){ME.dug.finish=1;ME.pts++;news.push('One more point for your hero')}}};
ENDINGS.bury={camp:'graves',label:'Bury him in yours',hint:'It is already open.',talk:'end_bury',title:'SOMEBODY ELSE LIES THERE',scene:'graves_yours',page:'filled up a grave, quickly, and said nothing',done(){if(!ME.dug.bury){ME.dug.bury=1;G.ps[0].gold+=400;news.push('400 gold from the grateful town')}}};
ENDINGS.shovel={camp:'graves',label:'Take the shovel',hint:'Only to be prepared.',talk:'end_shovel',title:'A VERY GOOD GRAVEDIGGER',scene:'graves_new',page:'took the shovel, and bought a measuring tape',done(){ME.dug.shovel=1}};
CHOICE_TITLE.graves='THE LAST GRAVE IS STILL OPEN';
function sceneGraves(k){
  drawBG(k==='graves_field'?'dawn':'graves',220);overlay(k==='graves_field'?.1:.35);rect(0,296,W,64,k==='graves_field'?'#4f6f3a':'#1e1c18');
  for(let i=0;i<11;i++){const x=30+i*58,y=300;g.fillStyle=k==='graves_field'?'#3f5a2e':'#2b2a22';g.beginPath();g.ellipse(x,y,24,11,0,Math.PI,TAU);g.fill();if(k==='graves_field')for(let j=0;j<4;j++){line('#6fae4a',2,x-14+j*9,y-6,x-16+j*9,y-20);circ(x-16+j*9,y-22,2.6,j%2?'#f3eee2':'#d8a0d0')}}
  if(k==='graves_yours'){g.save();g.translate(130,300-GY*2);g.scale(2,2);stone(0,48,ME?ME.n:'Rowan','#a5a2b2');g.restore()}
  if(k!=='graves_yours'){g.save();g.translate(150,300);g.scale(1.9,1.9);drawHero({...mock,face:1});if(k==='graves_new'&&mock.blade!=='spade'){g.translate(9,-18);g.rotate(-1.2);drawShovel(28)}g.restore()}
  if(k==='graves_field'){g.save();g.translate(490,300);g.scale(-1.7,1.7);DRAW.digger({st:'idle',ph:0,vx:0,bare:1});g.restore()}
}
// ── The oath: hands out of the ground
const HANDS_AT=25;
Object.assign(POWERS,{
  o_hands(p){shake=12;sfx.boom();const duel=inDuel();for(const e of foes())if(e.boss||e.pl||e.y>GY-60||e.on){smite(p,e,duel?1:e.boss?2.6:1.4);addFx({k:'hands',x:e.x,y:e.y,t:duel?50:200});if(!e.gone&&!e.boss){e.stun=Math.max(e.stun,duel?90:210);e.held=tick+210}}},
  // ── and the powers of the three fighters
  sixfeet(p){text(p.x,p.y-60,'SIX FEET.','#d8ccb0');const l=foes().sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x)).slice(0,inDuel()?1:5);if(!l.length)return;
    l.forEach((e,i)=>lob(p,{x:clamp(e.x,24,W-24),y:GY,t:PIT_AT+60,n:0,pic:'pit',upd:s=>{s.n++;if(s.n<PIT_AT-12&&!e.gone)s.x+=clamp(e.x-s.x,-1.9,1.9);if(s.n===PIT_AT){sfx.boom();shake=8;burst(s.x,GY,24,['#5a4a34','#8a7a5a'],5);for(const o of foes())if(Math.abs(o.x-s.x)<26+o.w&&(o.y>GY-16||o.boss)){smite(p,o,3.4);if(!o.gone&&!o.boss)o.stun=Math.max(o.stun,70)}}}}))},
  losthead(p){sfx.fire();text(p.x,p.y-60,'FETCH!','#ffb04a');const duel=inDuel();
    lob(p,{x:p.x+p.face*16,y:p.y-34,vx:p.face*3,vy:-1,t:duel?250:300,n:duel?2:9,cd:12,pic:'head',upd:s=>{const e=foes().sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y))[0];if(s.cd>0)s.cd--;if(!e||p.out)return;const ty=e.y-e.h/2,a=Math.atan2(ty-s.y,e.x-s.x),m=duel?2.9:4.2;s.vx+=Math.cos(a)*.3;s.vy+=Math.sin(a)*.3;const v=Math.hypot(s.vx,s.vy);if(v>m){s.vx*=m/v;s.vy*=m/v}
      if(s.cd<=0&&Math.hypot(e.x-s.x,ty-s.y)<16+e.w){s.cd=duel?60:22;s.vx*=-1.3;s.vy=-2.6;smite(p,e,1.7);burst(s.x,s.y,14,['#ff8a2a','#ffd36b'],4);if(--s.n<=0)s.dead=1}}})},
  gladiators(p){text(p.x,p.y-60,'I AM SPARTACUS!','#ffb08a');sfx.roar();const duel=inDuel(),n=duel?1:3,was=p.arm;p.arm+=n;for(const e of foes())if(Math.abs(e.x-p.x)<110)smite(p,e,1.5);
    for(let i=0;i<(duel?2:3);i++)lob(p,{x:clamp(p.x-p.face*(20+i*22),14,W-14),y:p.y,t:duel?230:380,i,pic:'gladiator',f:p.face,ph:0,sw:0,cd:14+i*16,off:24+i*22,upd:s=>{if(p.out||p.dead){s.dead=1;return}if(s.i===0&&s.t===1)p.arm=Math.min(p.arm,was);if(ghostStep(s,p,duel?1:.7,duel?70:40)&&duel)s.t=Math.min(s.t,18)}})}
});
Object.assign(PICS,{
  pit(s){g.translate(0,-GY);drawPit(0,24,s.n||0)},head(){drawHead(0,0)},
  gladiator(s){g.save();g.globalAlpha=Math.min(1,s.t/24)*.8;g.scale((s.f||1)*.9,.9);DRAW.spartacus({st:s.sw>0?'slice':'idle',ph:s.ph||0,vx:s.ph?1:0,bare:1});g.translate(5,-26);g.rotate(s.sw>0?-1.9+(1-s.sw/13)*2.7:-.8);drawSword(2);g.restore()}
});
function drawGraveFx(f,q){
  if(f.k==='hands'){const a=Math.min(1,f.t/14,(f.m-f.t)/8+.2);g.globalAlpha=a;for(let i=0;i<4;i++){const x=f.x-12+i*8,s=Math.sin(tick*.17+i*2)*2.4,h=(16+(i%2)*8)*a;line('#8a9a7a',3,x,f.y+2,x+s,f.y-h);for(const d of[-3,0,3])line('#8a9a7a',1.3,x+s,f.y-h,x+s+d,f.y-h-5)}g.globalAlpha=1}
  else if(f.k==='net'){g.globalAlpha=Math.min(1,f.t/8);for(let i=-3;i<4;i++){line('#d8c8a0',1,f.x+i*5,f.y-44,f.x+i*7,f.y);line('#d8c8a0',1,f.x-20,f.y-22+i*7,f.x+20,f.y-22+i*7)}g.globalAlpha=1}
  else if(f.k==='mound'){const x=f.x,y=f.y;g.globalAlpha=Math.min(1,(f.m-f.t)/6);poly('#5a4a34',x-15,y,x-6,y-9,x+6,y-9,x+15,y);poly('#6d6a76',x-5,y-7,x-4,y-20,x+4,y-20,x+5,y-7);if(f.t<14&&tick%4<2)circ(x,y-8,12,'rgba(255,150,60,.5)');g.globalAlpha=1}
}
// ── The three new fighters
Object.assign(FIGHTERS,{
  digger:{n:'The Gravedigger',s:'Digger',d:'Never hurries. He has measured you already.',y:'A grave opens under the enemy. Jump, or stay in it',power:'sixfeet',skin:'digger',tool:'shovel',how:'Beat him in “The Gravedigger”',open:h=>!!(h.beat||{}).digger,gear:{maxH:7,body:2,hands:2,relics:['long']}},
  horseman:{n:'The Headless Horseman',s:'Horseman',d:'Fast. He cannot see you, but he can hear you.',y:'His burning head flies after the enemy',power:'losthead',skin:'horseman',tool:'scythe',how:'Beat him on the thousand small hills',open:h=>!!(h.beat||{}).horseman,gear:{maxH:6,body:2,feet:3,hands:2,relics:['swift']}},
  spartacus:{n:'Spartacus',s:'Spartacus',d:'A short sword and a very long memory.',y:'Two gladiators stand up for him and take a blow',power:'gladiators',skin:'spartacus',how:'Beat him in the town that was measured',open:h=>!!(h.beat||{}).spartacus,gear:{maxH:7,body:1,feet:2,hands:2}}
});
Object.assign(SAY,{
  digger:{a:'I have already dug yours.',b:'Stand straight. I have to measure.',t:['No hurry.','It is a nice place. Quiet. Good neighbours.']},
  horseman:{a:'Is that my head on your shoulders?',b:'I hear a heart. It is beating too fast.',t:['I would shake my head, if I could.','Say something. I am over here.']},
  spartacus:{a:'I bow to nobody. My knees do not bend.',b:'Are you free, or do you only stand there?',t:['Stand up! I am not finished.','In Capua they paid to see this.']}
});
Object.assign(PAIRS,{
  'digger|horseman':['Two graves for one man. I have apologised.','Not to my face.'],'digger|dracula':['You are four hundred years late.','I sleep in a coffin. Is that not enough?'],
  'spartacus|botev':['You also died on a mountain for your people.','And you also came back to talk about it.'],'spartacus|black':['Another king who likes it when people kneel.','They stopped asking me why.'],'digger|marta':['One metre and sixty. With the hat.','Leave my hat out of it!']
});
Object.assign(TOOLS,{shovel(S){drawShovel(S.r)},scythe(){g.save();g.scale(.92,.92);drawScythe();g.restore()}});
Object.assign(SKINS,{digger:bareSkin('digger','#3a3530','#6a5a48'),horseman:bareSkin('horseman','#2a2230','#8a7a6a'),spartacus:bareSkin('spartacus','#c98f62','#c98f62')});
// ── The shovel: whoever falls leaves a small grave, and it bursts
function graveKill(p,e){if(e.boss||e.k==='garg'&&!groundAt(e.x))return;const x=e.x,y=e.y,duel=L.arena&&A.duel;if(duel)return;addFx({k:'mound',x,y,t:40});later.push({t:40,go(){sfx.boom();shake=Math.max(shake,5);burst(x,y-8,24,['#5a4a34','#8a7a5a','#ffb04a'],5);for(const o of inReach(x,y-14,62))sear(p,o,1.5)}})}
