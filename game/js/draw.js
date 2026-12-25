'use strict';
// ───────────────────────── Drawing: helpers ─────────────────────────
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function circ(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
function poly(c,...p){g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()}
function line(c,w,...p){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
function txt(s,x,y,sz,c,al='center',b=true){g.font=(b?'bold ':'')+sz+'px Georgia,"Times New Roman",serif';g.textAlign=al;g.fillStyle='rgba(0,0,0,.75)';g.fillText(s,x+1,y+1);g.fillStyle=c;g.fillText(s,x,y)}

// ───────────────────────── Drawing: characters ─────────────────────────
function legs(ph,moving,c1,c2,len=14,hip=-14,f1=c1,f2=c2){
  const s=moving?Math.sin(ph)*6:3,l=moving?Math.max(0,Math.cos(ph))*4:0,m=moving?Math.max(0,-Math.cos(ph))*4:0;
  line(c2,5,-2,hip,-s*.6,hip+len*.5-m*.4,-s,-2-m);rect(-s-2,-4-m,7,4,f2);
  line(c1,5,2,hip,s*.6+1,hip+len*.5-l*.4,s,-2-l);rect(s-2,-4-l,7,4,f1);
}
function drawBow(k){ // points right from (0,0)
  const c=k==='tri'?'#4d7a35':k==='fbow'?'#a33b1c':'#7a5230';
  line(c,2.4,8,-12,13,-6,14,0,13,6,8,12);line('#eee',.7,8,-12,3,0,8,12);rect(2,-.7,14,1.4,'#d8c79a');poly(k==='fbow'?'#ff8b3d':'#fff',14,-3,20,0,14,3);
}
function drawSword(n){
  const S=SW[n],r=n?S.r+6:16;
  if(S.axe){rect(-3,-1.4,r,2.8,'#6b4526');poly('#cfd8e2',r-15,-2,r-9,-11,r-1,-8,r+1,0,r-1,8,r-9,11,r-15,2);poly('#8d9bab',r-15,-2,r-9,-11,r-7,0,r-9,11,r-15,2);return}
  if(S.flame||S.chill){g.globalAlpha=.4;poly(S.flame?'#ff6a1f':'#4ab8ff',5,-5,r-6,-6-Math.sin(tick*.5)*2,r+5,0,r-6,6+Math.sin(tick*.4)*2,5,5);g.globalAlpha=1}
  if(S.dark){g.globalAlpha=.35;poly('#ff2a4a',5,-5,r-4,-5-Math.sin(tick*.3)*1.5,r+4,0,r-4,5,5,5);g.globalAlpha=1}
  rect(-4,-1.4,7,2.8,'#4a2f1b');rect(2,-4.5,2.6,9,S.old?'#6d4a30':S.dark?'#2a2030':'#d6ad4a');
  poly(S.dark?'#2a2430':S.c,4,-2.2,r-6,-1.8,r,0,r-6,1.8,4,2.2);if(!S.old)line(S.dark?'#ff5a6a':'rgba(255,255,255,.7)',.7,6,0,r-7,0);else if(n){rect(10,-2.2,3,2,'#6d3f22');rect(17,0,3,1.8,'#6d3f22')}
}
// ── The hero. Clothes and armour are drawn from p.head, p.body, p.hands and p.feet (0 to 3)
const HERO_LOOK={ // a: light, d: dark side of each quality of armour
  steel:[null,['#8a5a34','#64401f'],['#9aa4b0','#6f7985'],['#cdd6e0','#7f8b9b']],
  dark:[null,['#4a3a3a','#2e2226'],['#4a4a58','#2c2c38'],['#3a3946','#1c1b25']]
};
const HERO_CLS={ // cape, plume, shirt, hair
  boy:{cape:'#9c2330',pl:'#e0394a',shirt:['#d6c7a0','#a8976f'],hair:'#8a5a34'},
  prince:{cape:'#2f5fa8',pl:'#ffe08a',shirt:['#e8e4da','#b5b0a4'],hair:'#8a5a34',gold:true},
  black:{cape:'#5a1020',pl:'#e2485a',shirt:['#4a4048','#2e262c'],hair:'#3a2a24',dark:true},
  thief:{cape:'#3a3a2c',pl:'#6f7a4a',shirt:['#6b5a3e','#463a28'],hair:'#2a1c14',mask:true},
  cedric:{cape:'#9c2330',pl:'#e0394a',shirt:['#8792a3','#5e6876'],hair:'#6b3a1e'},
  thief2:{cape:'#4a5a3a',pl:'#8a9a5a',shirt:['#8a7a5a','#64563c'],hair:'#8a5a34'},
  rebel:{cape:'#c0392b',pl:'#f0d48a',shirt:['#c9b48a','#93805a'],hair:'#2f2018'},
  pipdark:{cape:'#2c3a24',pl:'#c9762e',shirt:['#4a4048','#2e262c'],hair:'#a05a24',dark:true},
  pip:{cape:'#5a7d3a',pl:'#c9762e',shirt:['#7a9a5a','#55703c'],hair:'#c9762e'}
};
const SKIN='#ecc19a';
function drawHero(p){
  if(p.dress)p={...p,...p.dress,dress:null}; // an equal duel: he looks as he is
  if(p.out||p.dead||(p.inv>0&&!(p.bats>0)&&!(p.roll>0||p.rest>ROLL_REST-3||p.pogo>10||p.atk&&p.atk.down)&&(tick>>2)%2&&state==='play'&&!(L.arena&&A&&A.intro>0)))return;
  if(p.pogo>24){drawHero({...p,pogo:0,y:p.y+9,flip:0,atk:{k:'q',f:HANG+3,down:true}});return} // the sword is still in the enemy
  if(p.roll>0){const q=p.roll;g.save();g.translate(p.x,p.y-9);g.rotate(p.face*(1-q/ROLL)*TAU);g.scale(.92,.92);g.translate(-p.x,-p.y+9);drawHero({...p,y:p.y-3,roll:0,rest:0,inv:0,atk:null,flip:0,crouch:true,on:true,vx:0});g.restore();return}
  if(p.taunt>0){const s=p.taunt;g.save();g.translate(p.x,p.y-Math.abs(Math.sin(s*.25))*7);g.rotate(Math.sin(s*.25)*.16);g.translate(-p.x,-p.y);drawHero({...p,taunt:0,face:(s>>4)%2?p.face:-p.face});g.restore();return} // a mocking dance
  if(p.skin){drawSkin(p);return}
  const V=HERO_CLS[p.cls]||HERO_CLS.boy,M=HERO_LOOK[V.dark?'dark':'steel'],[ba,bd]=M[p.body]||V.shirt,sleeve=p.body>1?ba:V.shirt[0];
  const la=p.body>1?ba:'#6a5540',ld=p.body>1?bd:'#4a3a2c',look=p.look,SK=skinOf(look),rh=headWear(p),rb=wearIn(p,'body'),rf=wearIn(p,'feet'),rg=wearIn(p,'hands'),hd=rh||look&&look.bare?0:p.head,[fa,fd]=FEET_C[rf]||M[p.feet]||[SK,look?shade(look):'#c99a74'],ha=HAND_C[rg]||(M[p.hands]||[SK])[0];
  g.save();g.translate(p.x,p.y);g.scale(p.face,1);
  const mv=Math.abs(p.vx)>.4,bob=p.on&&mv?Math.abs(Math.sin(p.ph))*1.5:0;
  const sway=Math.sin(tick*.12)*2+Math.abs(p.vx)*2.5;
  if(p.flip>0){g.translate(0,-18);g.rotate((1-p.flip/22)*TAU);g.translate(0,18)}
  if(p.crouch){g.translate(0,12)}
  if(p.body>1||p.cls!=='boy')poly(V.cape,-4,-29-bob,4,-29-bob,-3,-12,-8-sway,-7+Math.sin(tick*.2)*1.5,-13-sway,-10);
  if(p.crouch){rect(-8,-16,14,5,ld);rect(2,-16,9,4,la);rect(8,-16,4,4,fa)}
  else if(p.atk&&p.atk.down){line(ld,5,-2,-14,-7,-13,-10,-7);line(la,5,2,-14,6,-17,3,-9);rect(-13,-8,5,4,fd);rect(1,-10,5,4,fa)}
  else if(!p.on){line(ld,5,-2,-14,-6,-8,-9,-9);line(la,5,2,-14,7,-10,5,-4);rect(-11,-11,5,4,fd);rect(3,-5,6,3.5,fa)}
  else legs(p.ph,mv,la,ld,14,-14,fa,fd);
  if(rf)drawRareFeet(rf,p);g.translate(0,-bob);
  // chest
  poly(ba,-6,-28,6,-28,7,-19,5,-12,-5,-12,-7,-19);poly(bd,-6,-28,-2,-28,-3,-12,-5,-12,-7,-19);
  if(p.body===0){poly(SK,1,-28,5,-28,3,-23);rect(-6,-14.5,12,1.8,'#8a7a52');line('rgba(0,0,0,.18)',.8,1,-22,0,-15)}
  else if(p.body===1){line('#3e2612',1,2,-27,1,-15);for(let i=0;i<3;i++)rect(0,-25+i*4,3,1,'#d9b98a');rect(-6,-14,12,2.5,'#3e2612');rect(1,-14.5,3,3.5,'#c9a86a')}
  else{if(p.body===2)for(let i=0;i<4;i++)for(let j=0;j<4;j++)rect(-3+j*2.6+(i%2),-26+i*3.4,1.2,1.2,'rgba(0,0,0,.28)');
    poly(V.cape,-1,-26,4,-26,4,-16,1.5,-13,-1,-16);rect(-6,-14,12,2.5,'#5a3a1e');rect(0,-14.5,3,3.5,'#e6c15a');if(p.body===3){circ(-6,-27,3.6,ba);line(V.gold?'#e6c15a':bd,1,-6,-28,6,-28)}}
  if(rb)drawRareBody(rb,sway);
  // head
  const [qa,qd]=M[hd]||[V.hair,V.hair];
  if(hd<3){
    if(look)smallHead(look,hd);else{circ(0,-33,5.8,SKIN);rect(-1,-31,6,3.6,SKIN);circ(3.4,-33,1,V.dark?'#ff4a4a':'#22140c');circ(6,-31.6,1.2,SKIN);
    poly(V.hair,-6,-28,-7,-36,-3,-40,3,-40,6,-36,2,-36,-2,-33,-3,-28);if(hd===0)poly(V.hair,-5,-38,-8,-42,-1,-41,2,-43,5,-37)}
    if(V.mask)poly('#8a2a34',-4,-32,6.5,-31.5,5,-27,-3,-26);
    if(hd===1){poly(qa,-7,-34,-6,-40,0,-42,6,-39,7,-35);rect(-8,-35.5,16,2,qd)}
    if(hd===2){poly(qa,-7,-32,-7,-38,-2,-42,3,-42,7,-37,7,-34);poly(qd,-7,-28,-7,-38,-3,-40,-3,-28);rect(5,-36,1.8,6,qa);rect(-7,-35.5,14,1.6,V.gold?'#e6c15a':qd)}
    if(V.gold&&hd<2)poly('#e6c15a',-6,-37,-6,-41,-3,-39,0,-43,3,-39,6,-41,6,-37);
  }else{
    circ(0,-33,6.2,qa);rect(-6,-33,12.2,6,qa);rect(-6,-33,4,6,qd);rect(0,-34,7,2,'#15181d');rect(3,-31,1,3,'#15181d');rect(5,-31,1,3,'#15181d');if(V.dark)rect(3,-33.8,3,1.5,'#ff2a2a');if(V.gold)rect(-6,-36,12,1.6,'#e6c15a');
  }
  if(V.dark&&hd>1){line('#b9a27a',2,-4,-38,-8,-43,-6,-47);line('#d8c394',2,3,-39,7,-44,6,-48)}
  else if(hd===3)line(V.pl,3.5,-1,-39,-6,-41,-11-sway*.4,-37+Math.sin(tick*.2));
  if(rh)drawRareHead(rh);
  drawArm(p,sleeve,ha,p.body>1?ba:null);g.restore();
}
// Both hands on the hilt, the point of the sword straight down
function stabArms(p,sleeve,ha,hold){
  const a=p.atk,S=swOf(p),up=!p.stuck&&a.f<=HANG,x=p.stuck?9:4,y=p.stuck?-S.r-9+(p.stuck>12?2:0):up?-34-a.f*1.2:-18;
  if(!p.stuck&&!up){ // the air tears apart
    const h=Math.min(70,(a.f-HANG)*14);g.globalAlpha=.32;poly(S.flame?'#ff9a3d':S.dark?'#ff5a6a':S.c,x-11,-26-h,x,y+S.r+20,x+11,-26-h);g.globalAlpha=.6;poly('#fff',x-3.5,-20-h*.8,x,y+S.r+16,x+3.5,-20-h*.8);g.globalAlpha=1}
  if(up)circ(x,y+4,5+a.f*1.3,'rgba(255,255,255,.2)');
  g.save();g.translate(x,y);if(p.stuck)g.rotate(Math.sin(p.stuck*1.6)*.012*p.stuck);g.rotate(Math.PI/2);hold();g.restore();
  line(sleeve,4,-3,-24,x-1,y-1);line(sleeve,4,3,-24,x+1,y+2);circ(x-1,y-1,2.6,ha);circ(x+1,y+2.4,2.6,ha);
  if(p.stuck>9){g.globalAlpha=(p.stuck-9)/8;for(const s of[-1,1])line('#fff',1.4,x+s*4,8,x+s*(24-p.stuck),2);g.globalAlpha=1}
}
// The arm with the weapon, the bow or a strike. sleeve, ha (hand), pad (shoulder plate): colours
function drawArm(p,sleeve,ha,pad){
  const hold=()=>p.tool?TOOLS[p.tool](swOf(p)):p.blade?drawBlade(p.blade,swOf(p).r):drawSword(p.mel);
  if(p.stuck>0||p.atk&&p.atk.down){stabArms(p,sleeve,ha,hold);return}
  if(p.atk){
    const a=p.atk,A=ATK[a.k],S=swOf(p),q=clamp((a.f-A.a+2)/(A.b-A.a),0,1),on=a.f>=A.a&&a.f<=A.b+2;let r=0,ext=0;
    if(a.k==='q')r=-2+q*2.8;
    else if(a.k==='w')r=a.f<A.a?-2.5-a.f*.02:-2.5+q*3.5;
    else if(a.k==='e')ext=on?10:-4;
    else if(a.k==='r')r=a.f/A.t*TAU*2;
    else r=a.f<A.a?-1.57:-1.57+q*2.4;
    g.translate(0,-23);if(a.up)g.rotate(-1.35);
    if(on&&a.k!=='e'){g.globalAlpha=.4;g.fillStyle=S.flame||a.k==='y'?'#ff9a3d':S.dark?'#ff5a6a':S.chill?'#8fdcff':'#fff';const R=S.r+13+7*rel(p,'long')+(a.k==='y'?14:0);g.beginPath();g.moveTo(0,0);
      if(a.k==='r')g.arc(0,0,R,r-2.6,r);else g.arc(0,0,R,a.k==='w'?-2.3:-1.7,Math.max(r,-1.6));g.closePath();g.fill();g.globalAlpha=1}
    if(a.k==='y'&&a.f<A.a)circ(0,-20,12+Math.sin(tick)*4,'rgba(255,170,60,.45)');
    g.rotate(r);line(sleeve,4,0,0,8+ext,0);circ(8+ext,0,2.6,ha);g.translate(9+ext,0);hold();
    if(a.k==='e'&&on){g.globalAlpha=.5;poly('#fff',4,-4,S.r+14,0,4,4);g.globalAlpha=1}
  }else if(p.recoil>0&&p.bowShown){
    g.translate(0,-23);g.rotate(Math.atan2(p.ay,p.ax*p.face));line(sleeve,4,0,0,8,1);drawBow(p.bowShown);circ(8,1,2.6,ha);
  }else{
    g.translate(0,-22);g.rotate(.5);line(sleeve,4,0,0,8,0);if(pad)circ(0,0,3.6,pad);circ(8,0,2.6,ha);g.translate(8,0);g.rotate(-1.35+Math.sin(p.ph)*.08);hold();
  }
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
  circ(-6,-28,4,d);circ(0,-35,6,a);rect(-6,-35,12,7,a);rect(0,-35.5,7,2,'#000');rect(3,-35.3,3,1.5,e.plume?'#dfe6ee':big?'#ff2a2a':'#ffb12a');
  if(e.plume)line(e.plume,4,-1,-41,-8,-45,-14,-39+Math.sin(tick*.15)*2);
  else if(e.crown)poly('#e6c15a',-6,-39,-7,-48,-3,-43,0,-50,3,-43,7,-48,6,-39);
  else if(big){line('#b9a27a',2.6,-4,-39,-9,-45,-7,-50);line('#d8c394',2.6,3,-40,8,-46,7,-51)}else poly('#8a2a34',-1,-41,-8,-44,-6,-37);
  if(e.bare)return; // the arm is drawn by someone else
  let r=-.5;
  if(!big&&e.at>0)r=e.at>12?-2.3:.5;if(big)r=e.st==='wind'?0:w?-1.9:-.6;if(big&&e.st==='dash')r=.05;
  g.save();g.translate(4,-25);g.rotate(r);line(a,4,0,0,8,0);rect(8,-4.5,2.5,9,big&&!e.plume?'#a22':'#997a3c');poly(big&&!e.plume?'#e2485a':'#dde4ea',10,-2.2,30,-1.6,36,0,30,1.6,10,2.2);g.restore();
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
// Living soldiers, thieves and townsfolk with a weapon. o: coat, dark, hair, hat, arm ('knife','sword','fork','xbow')
function drawMan(e,o){
  legs(e.ph,Math.abs(e.vx)>.1,'#5a4a3c','#40342a',14,-14,'#3a281a','#2a1c12');
  poly(o.coat,-6,-28,6,-28,7,-19,6,-11,-6,-11,-7,-19);poly(o.dark,-6,-28,-2,-28,-3,-11,-6,-11,-7,-19);rect(-6,-15,12,2,'#3a281a');
  circ(0,-33,5.8,SKIN);circ(3.4,-33,1,'#22140c');circ(6,-31.6,1.2,SKIN);
  if(o.hat==='hood')poly(o.dark,-7,-27,-7,-37,-1,-42,6,-38,3,-36,-2,-34,-3,-27);
  else if(o.hat==='iron'){poly('#9aa4b0',-7,-34,-6,-40,0,-42,6,-40,7,-34);rect(-9,-35,18,1.8,'#6f7985')}
  else poly(o.hair||'#4a3020',-6,-29,-7,-37,-2,-41,5,-39,6,-36,0,-36,-3,-32);
  if(o.mask)poly(o.mask,-4,-32,6.5,-31.5,5,-27,-3,-26);
  g.save();g.translate(2,-23);
  if(o.arm==='xbow'){line(o.coat,4,0,0,8,1);rect(2,-1,16,2.6,'#6b4526');line('#4a2f1b',2,15,-8,18,0,15,8);line('#ddd',.6,15,-8,6,0,15,8)}
  else{g.rotate(-.5+Math.sin(e.ph*2)*.25);line(o.coat,4,0,0,8,0);circ(8,0,2.4,SKIN);
    if(o.arm==='fork'){rect(-6,-1,32,2,'#7a5a38');for(const y of[-4,0,4])rect(25,y-.7,9,1.4,'#b8c0c8');rect(24,-4.6,2,9.2,'#b8c0c8')}
    else{const l=o.arm==='knife'?11:21;rect(8,-3,2,6,'#6d4a30');poly('#dde4ea',10,-1.7,8+l,-1.2,11+l,0,8+l,1.2,10,1.7)}}
  g.restore();
}
function drawRat(e){
  const s=Math.sin(e.ph*3)*3;line('#c98a8a',1.6,-9,-4,-15,-5+s*.5,-19,-2);
  line('#4a3c30',2,-5,-3,-5-s,0);line('#4a3c30',2,5,-3,5+s,0);
  g.fillStyle='#6d5a4a';g.beginPath();g.ellipse(-1,-6,9,5,0,0,TAU);g.fill();poly('#6d5a4a',5,-10,14,-5,6,-2);circ(5,-10.5,2.4,'#8a6a5e');circ(9,-6.6,.9,'#ff3a2a');circ(14,-5,1,'#c98a8a');
}
const goldCrown=(y=0)=>{poly('#e6c15a',-6,-39+y,-7,-47+y,-3,-43+y,0,-49+y,3,-43+y,7,-47+y,6,-39+y);circ(0,-41.5+y,1.2,'#c0303a')};
// Bosses of the 'duel' kind: a big knight, or a figure dressed like the hero
function drawDuel(e){
  const D=EN[e.t];if(!D.fig){g.scale(1.45,1.45);drawKnight(Object.assign(Object.create(e),{pal:D.pal,crown:D.crown,plume:D.plume}),true);return}
  const s=e.st,k=s==='dash'?{k:'e',f:8}:s==='wind'?{k:'w',f:6}:s==='air'?{k:'w',f:16}:s==='wave'||s==='knives'||s==='volley'?{k:'q',f:4+(e.tm%20<8?4:0)}:null;
  g.scale(1.28,1.28);drawHero(Object.assign(mkPlayer(),D.fig,{x:0,y:0,face:1,on:e.on,inv:0,vx:e.vx,ph:e.ph,atk:k,crouch:s==='tired'}));if(D.crown)goldCrown(s==='tired'?12:0);
}
// Pictures of extra enemies and bosses: DRAW.id = function(e), origin at the feet, facing right
const DRAW={wyvern:e=>drawDragon(e),rat:drawRat,
  thief:e=>drawMan(e,{coat:'#5a4a3a',dark:'#3a2e24',hat:'hood',mask:'#7a2a30',arm:'knife'}),
  rebel:e=>drawMan(e,{coat:'#9a6a34',dark:'#6e4a22',hat:'iron',arm:'sword'}),
  xbow:e=>drawMan(e,{coat:'#8a5a2a',dark:'#5e3c1a',hat:'hood',arm:'xbow'}),
  militia:e=>drawMan(e,{coat:'#4a6a8a',dark:'#324a64',arm:'fork'}),
  hunter:e=>drawMan(e,{coat:'#4a6a8a',dark:'#2e4258',hat:'hood',arm:'xbow'}),
  priest(e){const s=Math.sin(tick*.1)*2;poly('#f1ead8',-6,-28,6,-28,10,-2+s*.3,-10,-2);poly('#cfc4a8',-6,-28,-1,-28,-3,-2,-10,-2);rect(0,-27,2.4,24,'#e6c15a');circ(0,-33,6,SKIN);poly('#f1ead8',-7,-26,-8,-37,-1,-42,6,-38,2,-36,-2,-34,-3,-26);circ(3.4,-33,1,'#22140c');line('#7a5a38',2,13,-42,12,0);circ(13,-44,4,'#ffe9a0');circ(13,-44,8+s,'rgba(255,225,130,.3)')}
};
for(const t in EN)if(EN[t].duel)DRAW[t]=drawDuel;
// Blue Eyes White Dqkon: fair hair, light eyes, a small moustache, a braided blue uniform and a white cloak
DRAW.dqkon=e=>{
  const s=e.st||'idle',mv=Math.abs(e.vx||0)>.1,w=Math.sin(tick*.12)*2,air=s==='air',U='#2c4778',D='#1d3056',CORD='#efe3b8',H='#dcb566',HD='#b98f45',S='#f0c8a4';
  g.save();if(!e.bare)g.scale(1.4,1.4);if(s==='fade')g.globalAlpha*=e.tm>27?Math.max(.08,(e.tm-27)/27):Math.min(1,(27-e.tm)/16+.08);
  if(s==='tired')g.translate(0,2);
  const back=air?-22:-13-Math.abs(e.vx||0)*2;
  poly('#cfd8e4',-6,-29,5,-29,1,-8,back+3,-3+w,back-2,-7+w);poly('#ffffff',-6,-29,1,-29,-4,-9,back+4,-4+w,back-1,-8+w);
  legs(e.ph||0,mv,'#33405c','#242f47',14,-14,'#1b1714','#120f0d');
  poly(U,-6,-28,6,-28,7,-19,6.5,-11,-6.5,-11,-7,-19);poly(D,-6,-28,-2.5,-28,-3.5,-11,-6.5,-11,-7,-19);
  for(let i=0;i<4;i++){line(CORD,1.1,-2.5,-25.6+i*3.2,5.6,-25.2+i*3.2);circ(-2.4,-25.6+i*3.2,.9,'#d8b44a');circ(5.6,-25.2+i*3.2,.9,'#d8b44a')}
  rect(-6.6,-13.4,13.4,2.2,'#4a2f1b');rect(.6,-13.8,3,3,'#e6c15a');
  poly('#ffffff',-7.5,-29.5,4,-29.5,-1,-25.5,-7.5,-22);circ(1.2,-28,1.4,'#e6c15a');
  rect(-3,-30.4,6.6,2.6,D);rect(-3,-30.4,6.6,.8,CORD);
  circ(0,-35,5.7,S);circ(-1.6,-34.4,1.3,'#dba981');circ(6,-33.8,1.3,S);
  poly(H,-6.2,-32.6,-6.8,-38,-4.4,-41.6,.6,-43,5,-41.2,6,-38.2,3.2,-39.2,.2,-38.6,-2.2,-36.6,-2.8,-33.4);poly(HD,-6.2,-32.6,-6.8,-38,-4.6,-41.2,-4,-36.8,-4,-33);line('#efd08a',.8,-3.4,-41,.4,-42,4,-40.6);
  rect(1.6,-37.4,3.4,.9,HD);poly('#ffffff',1.9,-35.2,2.7,-36.1,4.3,-36.1,5,-35.2,4.2,-34.4,2.6,-34.4);circ(3.8,-35.25,.85,'#4a9be8');circ(3.95,-35.25,.36,'#0d2440');line(HD,.5,1.8,-35.5,2.8,-36.3,5,-36);
  line('#c8964c',1,2.8,-32,4.8,-32.5,6.4,-31.9);
  if(e.bare){g.restore();return}
  // left hand: a small crossbow; right hand: the dagger
  const shoot=s==='volley'||s==='knives';
  g.save();g.translate(-1,-24);g.rotate(shoot?0:.75);line(D,3.6,0,0,8,1);circ(8.6,1,2,S);rect(8,-1.4,11,2.2,'#6b4526');line('#3a2516',1.6,16,-6,18.4,-.3,16,5.4);line('#eee',.5,16,-6,11,-.3,16,5.4);g.restore();
  g.save();g.translate(2.6,-24);g.rotate(s==='wind'?-1.9:s==='dash'?.05:air?.7:s==='tired'?1.2:shoot?1:-.35+Math.sin((e.ph||0)*2)*.15);line(U,3.8,0,0,8,0);rect(6,-2,2,4,CORD);circ(9,0,2.1,S);rect(10,-2.6,1.5,5.2,'#e6c15a');poly('#eef3f8',11.5,-1.5,21,-.9,25,.3,21,1.1,11.5,1.5);line('#aeb9c6',.6,12,.2,23,.2);g.restore();
  g.restore();
};
// The Kuker: a shaggy fur coat, a tall mask with horns, a red tongue and tassels, a belt of heavy bells
DRAW.kuker=e=>{
  const s=e.st||'idle',mv=Math.abs(e.vx||0)>.1,ph=e.ph||0,w=Math.sin(tick*.14)*1.6,j=mv||s==='dance'||s==='bells'?Math.sin(tick*.6)*2:Math.sin(tick*.08)*.6;
  g.save();if(!e.bare)g.scale(1.35,1.35);if(s==='tired')g.translate(0,3);
  legs(ph,mv,'#7a6a55','#5a4c3c',12,-12,'#3a2a1c','#2a1e14');
  poly('#5e5040',-9,-29,8,-29,11,-7,-11,-7);poly('#4a3e30',-9,-29,-3,-29,-4,-7,-11,-7);
  for(let r=0;r<4;r++)for(let i=0;i<6;i++){const x=-9.5-r*.4+i*(3.7+r*.15),y=-27+r*5.4;poly(['#8a7862','#a08c72','#6e5e4a'][(i+r)%3],x,y,x+4,y,x+2+w*.35+j*.2,y+8)}
  for(let i=0;i<4;i++){const x=-7.5+i*5,b=j*((i%2)*2-1);poly('#8a6420',x-2.8+b*.4,-7,x-1.6,-13,x+1.6,-13,x+2.8+b*.4,-7);poly('#d8a840',x-2.8+b*.4,-7,x-1.6,-13,x,-13,x-.6,-7);circ(x+b*.5,-6.3,1.1,'#3a2a10')}
  rect(-9.6,-15,19.6,2.4,'#7a2a22');
  poly('#3a2f28',-7,-28,-8,-52,-4,-60,4,-60,8,-52,7,-28);poly('#c0302c',-5,-30,-6,-50,-3,-56,4,-56,7,-50,6.6,-30);poly('#8c1f1f',-5,-30,-6,-50,-3,-56,-1.6,-56,-2.4,-30);
  for(let i=0;i<5;i++)circ(-3.4+i*2.3,-53+Math.abs(i-2)*.8,1.1,['#ffd96b','#5ab0d8','#ffffff','#7fd069','#ffd96b'][i]);
  circ(3.6,-46,2.6,'#fff6d8');circ(4.3,-46,1.2,'#141010');circ(-1.6,-46,2.2,'#fff6d8');circ(-1,-46,1,'#141010');line('#141010',1.4,-4,-50,.6,-48.4);line('#141010',1.4,7,-50,2.2,-48.4);
  poly('#e6a83a',1,-44,9.4,-40.5,1.4,-39.6);rect(-2.6,-38,8.6,3.4,'#2a0c0c');for(let i=0;i<4;i++)poly('#fff',-2.4+i*2.1,-38,-.6+i*2.1,-38,-1.5+i*2.1,-36.2);poly('#ff6a5a',1,-35.4,4.4,-35.4,3.4+w*.3,-30);
  line('#d8c9a0',3,-5,-57,-11,-62,-11.6,-70);line('#d8c9a0',3,5,-57,11,-62,11.6,-70);for(const x of[-11.6,11.6])poly('#e0394a',x-1,-69,x+1,-69,x+w*.8,-61);
  if(e.bare){g.restore();return}
  g.save();g.translate(-3,-25);g.rotate(s==='dance'||s==='bells'||s==='air'?-2.2+j*.1:.7);line('#6e5e4a',5,0,0,9,1);circ(10,1,2.2,'#b98a62');g.restore();
  g.save();g.translate(3.4,-25);g.rotate(s==='wind'?-2:s==='dash'?.05:s==='tired'?1.2:s==='dance'||s==='bells'||s==='air'?-1.5-j*.1:-.6);line('#8a7862',5,0,0,9,0);circ(10,0,2.3,'#b98a62');rect(8,-1.3,24,2.6,'#8a5a2c');for(let i=0;i<3;i++)rect(14+i*6,-1.6,2.4,3.2,'#c0302c');poly('#e0394a',31,-1,33,1,30+w,9,28+w*.5,3);g.restore();
  g.restore();
};
// The poet voivode: fur cap with a golden lion and a feather, long dark beard, green coat with cords, a sabre
DRAW.botev=e=>{
  const s=e.st||'idle',mv=Math.abs(e.vx||0)>.1,w=Math.sin(tick*.11)*1.6,air=s==='air',U='#2f5a41',D='#1e3d2c',CORD='#e8c867',H='#241a18',HL='#3d2c27',S='#e8bd98';
  g.save();if(!e.bare)g.scale(1.4,1.4);if(s==='tired')g.translate(0,2);
  legs(e.ph||0,mv,'#4a4038','#352d28',14,-14,'#1b1714','#120f0d');
  poly(U,-7,-28,7,-28,8,-18,8.5,-8,-8,-8+w*.4,-7.5,-19);poly(D,-7,-28,-3,-28,-3.6,-8,-8,-8+w*.4,-7.5,-19);
  for(let i=0;i<4;i++){line(CORD,1.1,-2.6,-25+i*3,6,-24.6+i*3);circ(6,-24.6+i*3,.9,'#fff0b8')}
  line('#5a3a22',2,-6,-28,6.5,-14);for(let i=0;i<4;i++)rect(-4+i*2.9,-26.4+i*3.3,1.5,2.2,'#d8b44a');
  rect(-7.6,-14,15.6,2.4,'#5a3a22');rect(.6,-14.4,3,3.1,'#e6c15a');line('#6b4526',2.4,-5,-13,-9.5,-9);
  poly(H,-6.6,-39,-8.2,-33,-7.6,-26.5+w*.3,-3.4,-27.5,-2,-34);circ(0,-35,5.7,S);circ(-1.4,-34.4,1.3,'#cf9f78');circ(6,-33.9,1.4,S);
  poly(H,-3.4,-33.4,-1,-31.6,2.4,-32.6,6.4,-32.2,6.2,-27,4.4,-22,2,-19.4+w*.2,-.6,-22,-2.8,-27);line(HL,.8,1,-30,2,-21.5);line(HL,.8,3.6,-30.4,3.6,-23);line(H,1.6,2.6,-32.6,7,-31.9);
  circ(3.7,-35.3,1.15,'#fff');circ(4,-35.3,.75,'#2a1a10');line(H,1.1,2,-37.1,5.6,-36.7);
  poly('#1a1513',-6.8,-37.6,-6.6,-44.6,-3,-46.6,3,-46.8,6.4,-45,6.6,-38);for(let i=0;i<6;i++)line('#352b28',.8,-5.4+i*2.1,-38.8,-5+i*2.1,-41.6-(i%2)*2);poly('#2f6b45',-5.4,-45.4,-2.6,-48.6,3,-48.8,5.4,-45.8);
  circ(3.6,-42,2,'#e6c15a');circ(4.2,-42.6,.9,'#fff0b8');line('#e6c15a',1,2.2,-40.6,5.2,-40.4);poly('#f3f0e6',.6,-44,-3.4,-55+w*.6,-6,-57+w,-4.6,-51+w*.5,-1.4,-43.6);line('#b9b2a0',.6,-.6,-44,-4.6,-55+w*.8);
  if(e.bare){g.restore();return}
  const shoot=s==='volley'||s==='knives';
  g.save();g.translate(-1,-24);g.rotate(shoot?0:s==='ship'||s==='call'?-1.9:.75);line(D,3.8,0,0,8,1);circ(8.8,1,2,S);if(shoot||s==='call'||s==='ship'){rect(8.6,-1.4,9,2,'#aeb9c6');line('#6b4526',2.4,9,0,8,4)}g.restore();
  g.save();g.translate(2.8,-24);g.rotate(s==='wind'||s==='wave'?-1.9:s==='dash'?.05:air?.6:s==='tired'?1.2:-.55+Math.sin((e.ph||0)*2)*.12);line(U,4,0,0,8,0);rect(6,-2,2,4,CORD);circ(9,0,2.1,S);
  g.strokeStyle='#e6c15a';g.lineWidth=1.3;g.beginPath();g.arc(10,1.4,3.2,-1.2,1.8);g.stroke();poly('#eef3f8',10.5,-1.3,20,-2.8,28,-6.4,33,-10.4,30,-4.6,22,-.2,10.5,1.3);line('#aeb9c6',.6,12,.2,23,-1.4);g.restore();
  g.restore();
};
function drawEnemy(e){
  if(e.hidden||e.pl)return;
  g.save();g.translate(e.x,e.y);
  if(e.fl>0&&e.fl%2){g.filter='brightness(2.2)'}
  g.scale(e.face,1);
  if(DRAW[e.t]){DRAW[e.t](e);g.restore();return}
  switch(e.k||e.t){
    case'skel':drawSkel(e);break;case'archer':drawSkel(e,true);break;case'knight':drawKnight(e);break;
    case'wolf':drawWolf(e);break;case'garg':drawGarg(e);break;case'wizard':drawWizard(e);break;
    case'ogre':g.scale(.62,.62);drawTroll(e,true);break;case'troll':drawTroll(e);break;
    case'black':g.scale(1.45,1.45);drawKnight(e,true);break;case'dragon':drawDragon(e);break;
  }
  g.restore();
}

