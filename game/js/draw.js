'use strict';
// ───────────────────────── Drawing: helpers ─────────────────────────
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function circ(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
function poly(c,...p){g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()}
function line(c,w,...p){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
function txt(s,x,y,sz,c,al='center',b=true){g.font=(b?'bold ':'')+sz+'px Georgia,"Times New Roman",serif';g.textAlign=al;g.fillStyle='rgba(0,0,0,.75)';g.fillText(s,x+1,y+1);g.fillStyle=c;g.fillText(s,x,y)}

// ───────────────────────── Drawing: characters ─────────────────────────
function legs(ph,moving,c1,c2,len=14,hip=-14){
  const s=moving?Math.sin(ph)*6:3,l=moving?Math.max(0,Math.cos(ph))*4:0,m=moving?Math.max(0,-Math.cos(ph))*4:0;
  line(c2,5,-2,hip,-s*.6,hip+len*.5-m*.4,-s,-2-m);rect(-s-2,-3-m,7,3,c2);
  line(c1,5,2,hip,s*.6+1,hip+len*.5-l*.4,s,-2-l);rect(s-2,-3-l,7,3,c1);
}
function drawBow(k){ // points right from (0,0)
  const c=k==='tri'?'#4d7a35':k==='fbow'?'#a33b1c':'#7a5230';
  line(c,2.4,8,-12,13,-6,14,0,13,6,8,12);line('#eee',.7,8,-12,3,0,8,12);rect(2,-.7,14,1.4,'#d8c79a');poly(k==='fbow'?'#ff8b3d':'#fff',14,-3,20,0,14,3);
}
function drawSword(n){
  const S=SW[n],r=S.r+6;
  if(S.axe){rect(-3,-1.4,r,2.8,'#6b4526');poly('#cfd8e2',r-15,-2,r-9,-11,r-1,-8,r+1,0,r-1,8,r-9,11,r-15,2);poly('#8d9bab',r-15,-2,r-9,-11,r-7,0,r-9,11,r-15,2);return}
  if(S.flame||S.chill){g.globalAlpha=.4;poly(S.flame?'#ff6a1f':'#4ab8ff',5,-5,r-6,-6-Math.sin(tick*.5)*2,r+5,0,r-6,6+Math.sin(tick*.4)*2,5,5);g.globalAlpha=1}
  rect(-4,-1.4,7,2.8,'#4a2f1b');rect(2,-4.5,2.6,9,n?'#d6ad4a':'#6d4a30');
  poly(S.c,4,-2.2,r-6,-1.8,r,0,r-6,1.8,4,2.2);if(n)line('rgba(255,255,255,.7)',.7,6,0,r-7,0);else{rect(10,-2.2,3,2,'#6d3f22');rect(17,0,3,1.8,'#6d3f22')}
}
function drawHero(p){
  if(p.out||p.dead||(p.inv>0&&(tick>>2)%2&&state==='play'))return;
  const c={a:'#cdd6e0',d:'#7f8b9b',cape:'#9c2330',pl:'#e0394a'};
  g.save();g.translate(p.x,p.y);g.scale(p.face,1);
  const mv=Math.abs(p.vx)>.4,bob=p.on&&mv?Math.abs(Math.sin(p.ph))*1.5:0;
  const sway=Math.sin(tick*.12)*2+Math.abs(p.vx)*2.5;
  if(p.flip>0){g.translate(0,-18);g.rotate((1-p.flip/22)*TAU);g.translate(0,18)}
  if(p.crouch){g.translate(0,12)}
  // cape
  poly(c.cape,-4,-29-bob,4,-29-bob,-3,-12,-8-sway,-7+Math.sin(tick*.2)*1.5,-13-sway,-10);
  if(p.crouch){rect(-8,-16,14,5,c.d);rect(2,-16,9,4,c.a)}
  else if(!p.on){line(c.d,5,-2,-14,-6,-8,-9,-9);line(c.a,5,2,-14,7,-10,5,-4)}
  else legs(p.ph,mv,c.a,c.d);
  g.translate(0,-bob);
  // armor
  poly(c.a,-6,-28,6,-28,7,-19,5,-12,-5,-12,-7,-19);poly(c.d,-6,-28,-2,-28,-3,-12,-5,-12,-7,-19);
  poly(c.cape,-1,-26,4,-26,4,-16,1.5,-13,-1,-16);rect(-6,-14,12,2.5,'#5a3a1e');rect(0,-14.5,3,3.5,'#e6c15a');
  // helmet
  circ(0,-33,6.2,c.a);rect(-6,-33,12.2,6,c.a);rect(-6,-33,4,6,c.d);rect(0,-34,7,2,'#15181d');rect(3,-31,1,3,'#15181d');rect(5,-31,1,3,'#15181d');
  line(c.pl,3.5,-1,-39,-6,-41,-11-sway*.4,-37+Math.sin(tick*.2));
  // arm and weapon
  if(p.atk){
    const a=p.atk,A=ATK[a.k],S=SW[p.mel],q=clamp((a.f-A.a+2)/(A.b-A.a),0,1),on=a.f>=A.a&&a.f<=A.b+2;let r=0,ext=0;
    if(a.k==='q')r=-2+q*2.8;
    else if(a.k==='w')r=a.f<A.a?-2.5-a.f*.02:-2.5+q*3.5;
    else if(a.k==='e')ext=on?10:-4;
    else if(a.k==='r')r=a.f/A.t*TAU*2;
    else r=a.f<A.a?-1.57:-1.57+q*2.4;
    g.translate(0,-23);if(a.up)g.rotate(-1.35);
    if(on&&a.k!=='e'){g.globalAlpha=.4;g.fillStyle=S.flame||a.k==='y'?'#ff9a3d':S.chill?'#8fdcff':'#fff';const R=S.r+13+(a.k==='y'?14:0);g.beginPath();g.moveTo(0,0);
      if(a.k==='r')g.arc(0,0,R,r-2.6,r);else g.arc(0,0,R,a.k==='w'?-2.3:-1.7,Math.max(r,-1.6));g.closePath();g.fill();g.globalAlpha=1}
    if(a.k==='y'&&a.f<A.a)circ(0,-20,12+Math.sin(tick)*4,'rgba(255,170,60,.45)');
    g.rotate(r);line(c.a,4,0,0,8+ext,0);g.translate(9+ext,0);drawSword(p.mel);
    if(a.k==='e'&&on){g.globalAlpha=.5;poly('#fff',4,-4,S.r+14,0,4,4);g.globalAlpha=1}
  }else if(p.recoil>0&&p.bowShown){
    g.translate(0,-23);g.rotate(Math.atan2(p.ay,p.ax*p.face));line(c.d,4,0,0,8,1);drawBow(p.bowShown);circ(0,0,3.6,c.a);
  }else{
    g.translate(0,-22);g.rotate(.5);line(c.a,4,0,0,8,0);circ(0,0,3.6,c.a);g.translate(8,0);g.rotate(-1.35+Math.sin(p.ph)*.08);drawSword(p.mel);
  }
  g.restore();
}
function drawSkel(e,bow){
  const b='#e6dec4',d='#a89d7c';
  legsBone(e.ph,!bow,b,d);
  line(b,2,0,-13,0,-26);for(let i=0;i<3;i++)line(i%2?d:b,1.6,-4.5,-24+i*3.4,4.5,-24+i*3.4);
  if(bow){poly('#3f5a2c',-6,-28,5,-28,4,-12,-7,-10)}
  circ(0,-31,5.4,b);rect(-1,-28,5.5,3.5,b);circ(2,-31.5,1.5,'#200');circ(2.2,-31.5,.7,'#ff3b2a');
  if(bow){poly('#33491f',-6,-31,-3,-38,3,-37,6,-33,0,-34);line(b,2,0,-24,10,-22);line('#6b4526',2,9,-33,14,-22,9,-11);line('#ddd',.6,9,-33,5,-22,9,-11);rect(4,-22.6,12,1.2,'#ddc')}
  else{rect(-5.5,-36,11,3.5,'#6d5a48');line(b,2,0,-24,8,-19+Math.sin(e.ph)*2);g.save();g.translate(8,-19+Math.sin(e.ph)*2);g.rotate(-.9);rect(0,-1.2,17,2.4,'#a7937c');rect(0,-4,2,8,'#5d4630');g.restore()}
}
function legsBone(ph,mv,b,d){const s=mv?Math.sin(ph)*7:3;line(d,2,0,-13,-s*.4,-7,-s,0);line(b,2,0,-13,s*.6+1,-7,s,0)}
function drawKnight(e,big){
  const P=e.pal,a=P?P[0]:big?'#2c2d38':'#76808f',d=P?P[1]:big?'#16161f':'#4b5361',cl=P?P[2]:big?'#7c1426':'#4d2b63',w=big?(e.st==='wind'||e.st==='wave'||e.st==='air'):e.at>0;
  if(big)poly(cl,-5,-31,4,-31,-5,-8,-17-Math.abs(e.vx)*2,-3+Math.sin(tick*.15)*2);
  legs(e.ph,Math.abs(e.vx)>.1,a,d);
  poly(a,-7,-30,7,-30,8,-20,6,-12,-6,-12,-8,-20);poly(d,-7,-30,-2,-30,-3,-12,-6,-12,-8,-20);poly(cl,0,-28,5,-28,5,-10,2,-7,0,-10);
  circ(-6,-28,4,d);circ(0,-35,6,a);rect(-6,-35,12,7,a);rect(0,-35.5,7,2,'#000');rect(3,-35.3,3,1.5,big?'#ff2a2a':'#ffb12a');
  if(e.crown)poly('#e6c15a',-6,-39,-7,-48,-3,-43,0,-50,3,-43,7,-48,6,-39);
  else if(big){line('#b9a27a',2.6,-4,-39,-9,-45,-7,-50);line('#d8c394',2.6,3,-40,8,-46,7,-51)}else poly('#8a2a34',-1,-41,-8,-44,-6,-37);
  let r=-.5;
  if(!big&&e.at>0)r=e.at>12?-2.3:.5;if(big)r=e.st==='wind'?0:w?-1.9:-.6;if(big&&e.st==='dash')r=.05;
  g.save();g.translate(4,-25);g.rotate(r);line(a,4,0,0,8,0);rect(8,-4.5,2.5,9,big?'#a22':'#997a3c');poly(big?'#e2485a':'#dde4ea',10,-2.2,30,-1.6,36,0,30,1.6,10,2.2);g.restore();
  if(!big&&e.at<=0&&e.shield){poly('#8a2a34',7,-30,15,-29,15,-17,11,-10,7,-14);line('#d6ad4a',1.4,7,-30,15,-29,15,-17,11,-10,7,-14,7,-30);line('#d6ad4a',1.6,11,-27,11,-14);line('#d6ad4a',1.6,8,-22,14,-22)}
}
function drawWolf(e){
  const s=Math.sin(e.ph*2)*6,c='#4b4655',d='#2f2b38';
  line(d,3,-9,-10,-9-s,0);line(d,3,8,-10,8+s,0);line(c,3,-7,-10,-7+s,0);line(c,3,10,-10,10-s,0);
  poly(c,-14,-15,-4,-18,10,-19,14,-12,6,-8,-12,-8);line(c,3.5,-13,-14,-20,-19);
  poly(c,8,-20,12,-26,14,-21,24,-16,22,-12,12,-12);poly('#eee',18,-13,19,-10,20,-13);circ(15,-18,1.3,'#ff4030');
  for(let i=0;i<4;i++)poly(d,-10+i*5,-17,-8+i*5,-22,-5+i*5,-17);
}
function drawGarg(e){
  const f=Math.sin(e.ph)*12,c='#776a90',d='#4b3f62';
  poly(d,-2,-14,-14,-22-f,-25,-14-f,-17,-12-f*.4,-12,-8);poly(c,2,-14,10,-24-f,24,-17-f,16,-13-f*.4,10,-8);
  poly(c,-6,-16,6,-16,5,-4,0,1,-5,-4);circ(3,-18,5,c);poly(d,0,-22,-2,-28,3,-23);poly(d,5,-22,8,-28,7,-21);circ(5,-18.5,1.3,'#ffe03a');line(d,2,-4,-4,-10,2,-14,-1);
}
function drawWizard(e){
  const c='#43246b',d='#2a1547',s=Math.sin(tick*.1)*2;
  poly(c,-5,-28,5,-28,9,-6,11+s,1,4,-2,0,3+s,-5,-2,-10+s,2,-9,-8);poly(d,-5,-28,0,-28,-2,-2,-5,-2,-10+s,2,-9,-8);
  poly(c,-7,-27,-6,-37,1,-43,7,-36,6,-27);poly('#08040f',-1,-28,0,-36,6,-35,6,-28);circ(3,-32,1.3,'#d08bff');circ(5.5,-32,1,'#d08bff');
  line(c,4,2,-24,11,-23);line('#7a5a38',2,13,-40,12,0);circ(13,-42,4,'#b45cff');circ(13,-42,7+s,'rgba(180,92,255,.25)');
}
function drawTroll(e,small){ // about 92px tall
  const c=small?'#8a9a55':'#647a5c',d=small?'#5f6d38':'#42543f';let arm=.5+Math.sin(e.ph)*.15,sq=0;
  if(small&&e.at>0)arm=e.at>18?-2.2:.7;if(!small){if(e.st==='throw')arm=-1.6+Math.sin(e.age*.3)*.7;if(e.st==='crouch')sq=10;if(e.st==='air')arm=-2}
  const s=Math.abs(e.vx)>.1?Math.sin(e.ph)*8:4;
  line(d,15,-10,-34+sq,-12-s,-6);rect(-22-s,-8,22,8,d);line(c,15,10,-34+sq,10+s,-6);rect(2+s,-8,22,8,c);
  g.translate(0,sq);
  line(d,12,-18,-66,-30,-44,-26,-28);circ(-26,-26,8,d);
  poly(c,-26,-70,-10,-80,14,-80,27,-66,26,-42,16,-28,-16,-28,-27,-44);poly(d,-26,-70,-14,-77,-10,-28,-16,-28,-27,-44);
  g.fillStyle='rgba(230,220,170,.28)';g.beginPath();g.ellipse(9,-46,14,16,0,0,TAU);g.fill();
  poly('#5b3b22',-20,-34,22,-34,18,-18,8,-24,2,-14,-6,-23,-16,-17);rect(-19,-37,41,5,'#3d2715');circ(4,-34,4,'#e6dec4');
  circ(12,-82,12,c);poly(c,2,-78,26,-80,24,-70,6,-68);poly(d,2,-86,-8,-94,5,-91);circ(18,-85,2.4,'#ffe03a');circ(19,-85,1,'#300');line(d,3,12,-90,23,-88);
  poly('#fff6d8',13,-72,15,-80,17,-72);poly('#fff6d8',20,-73,22,-80,24,-73);circ(22,-79,3,d);
  if(!small){for(let i=0;i<5;i++)circ(-20+i*7,-72-(i%2)*6,4.5,'#38552c')}
  g.save();g.translate(20,-64);g.rotate(arm);line(c,13,0,0,14,12,28,10);circ(29,10,8,c);
  if(small||e.st!=='throw'){g.translate(29,10);g.rotate(-.9);poly('#6b4526',-6,-4,34,-9,38,0,34,9,-6,4);for(let i=0;i<3;i++)poly('#cfd4da',14+i*8,-6,18+i*8,-14,21+i*8,-7)}
  else circ(38,8,9,'#8b8578');
  g.restore();
}
const DRAGON_PAL={fire:['#8f1f24','#54101a','#d99a4a','#a52a2c','#c8453c','rgba(255,150,40,.7)'],ice:['#3f7fa8','#234a68','#cfe6ee','#5fa3c8','#a8dcf0','rgba(170,235,255,.7)']};
function drawDragon(e){
  const f=Math.sin(e.ph)*30,[c,d,b,wg,wl,br]=DRAGON_PAL[e.t==='wyvern'?'ice':'fire'],h=dragonHead(e),hx=(h.x-e.x)*e.face,hy=h.y-e.y;
  poly(d,-6,-44,-34,-86-f,-88,-70-f*1.3,-70,-52-f*.6,-52,-46-f*.4,-38,-30);
  g.strokeStyle=c;g.lineCap='round';
  for(let i=0;i<9;i++){const t=i/9;line(c,20-t*17,-32-i*8,-20+Math.sin(e.age*.07+i*.5)*i*1.3,-40-i*8,-20+Math.sin(e.age*.07+(i+1)*.5)*(i+1)*1.3)}
  poly(c,-46,-30,-22,-50,22,-50,46,-34,34,-8,4,0,-30,-6);poly(b,-14,-8,40,-28,33,-8,4,0);
  for(let i=0;i<5;i++)line('#a86f2c',1.2,2+i*7,-3-i*1.6,8+i*6,-15-i*2);
  line(d,9,-18,-8,-26,8,-16,12);line(c,9,14,-6,8,10,20,13);for(const x of[-14,22])poly('#efe2c0',x,10,x+9,14,x,16);
  const nx=36,ny=-38;for(let i=0;i<=8;i++){const t=i/8,x=nx+(hx-nx)*t,y=ny+(hy-ny)*t-Math.sin(t*Math.PI)*14;circ(x,y,14-t*5,c);if(i<8)poly(d,x-4,y-10+t*3,x-1,y-20+t*5,x+4,y-10+t*3)}
  const op=(e.st==='breath'&&e.tm<78)||(e.st==='fan'&&e.tm<55)?8:2;
  poly(c,hx-13,hy-9,hx+4,hy-11,hx+25,hy-4,hx+26,hy+1,hx-10,hy+4);poly(d,hx-10,hy+3,hx+22,hy+2+op,hx+18,hy+6+op,hx-9,hy+9);
  for(let i=0;i<4;i++)poly('#fff6d8',hx+6+i*5,hy+1,hx+8+i*5,hy+6,hx+10+i*5,hy+1);
  line('#e5d2a4',3.5,hx-9,hy-8,hx-20,hy-17,hx-29,hy-17);circ(hx+4,hy-5,2.6,'#ffe03a');circ(hx+5,hy-5,1,'#200');
  if(op>5)circ(hx+20,hy+4,7+Math.sin(tick),br);
  poly(wg,6,-46,20,-96-f,86,-84-f*1.3,62,-62-f*.7,44,-54-f*.4,28,-34);
  line(wl,3,6,-46,20,-96-f,86,-84-f*1.3);line(wl,2,20,-96-f,62,-62-f*.7);line(wl,2,20,-96-f,44,-54-f*.4);
}
// Pictures of extra enemies and bosses: DRAW.id = function(e), origin at the feet, facing right
const DRAW={wyvern:e=>drawDragon(e)};
function drawEnemy(e){
  if(e.hidden)return;
  g.save();g.translate(e.x,e.y);
  if(e.fl>0&&e.fl%2){g.filter='brightness(2.2)'}
  g.scale(e.face,1);
  if(DRAW[e.t]){DRAW[e.t](e);g.restore();return}
  switch(e.t){
    case'skel':drawSkel(e);break;case'archer':drawSkel(e,true);break;case'knight':drawKnight(e);break;
    case'wolf':drawWolf(e);break;case'garg':drawGarg(e);break;case'wizard':drawWizard(e);break;
    case'ogre':g.scale(.62,.62);drawTroll(e,true);break;case'troll':drawTroll(e);break;
    case'black':g.scale(1.45,1.45);drawKnight(e,true);break;case'dragon':drawDragon(e);break;
  }
  g.restore();
}

