'use strict';
// ───────────────────────── Drawing: world ─────────────────────────
// base: which scenery to use, liquid: colours in the pits (none = spikes), fx: weather
const TH={
 home:{base:'town',liquid:['#3d6a86','#1f3d55'],sky:['#16203a','#3c4668','#a8786a'],moon:'#ffe9c0',far:'#28345a',mid:'#232a48',near:'#171c34',top:'#5a7f3e',soil:'#46362a',soil2:'#34281f',plat:'#6b4a2c'},
 dawn:{base:'forest',liquid:['#5a9ab8','#2f6f8f'],sky:['#5a86b8','#e8b48a','#ffe0a8'],moon:'#fff6d8',far:'#7f93b0',mid:'#55788a',near:'#38586a',top:'#6fa04a',soil:'#5a4430',soil2:'#443322',plat:'#7a5836'},
 forest:{base:'forest',liquid:['#3d6a86','#1f3d55'],sky:['#0f1a33','#2b3f5c','#7a6a6a'],moon:'#f3ecd0',far:'#1d2c45',mid:'#15263a',near:'#0e1c26',top:'#4f7a37',soil:'#3b2b20',soil2:'#2a1e17',plat:'#6b4a2c'},
 castle:{base:'castle',sky:['#150f22','#3a2140','#8a4048'],moon:'#e9896a',far:'#2a1a35',mid:'#20142b',near:'#170f20',top:'#7d7f8c',soil:'#4a4a57',soil2:'#33333f',plat:'#6a6b78'},
 cave:{base:'cave',fx:'embers',liquid:['#ff7a1f','#b8330e'],sky:['#0c0508','#2c0d0e','#6b210f'],far:'#260c0e',mid:'#1c080b',near:'#130508',top:'#6d3a30',soil:'#33191a',soil2:'#210f11',plat:'#5a3530'},
 village:{base:'village',fx:'rain',liquid:['#4f8c86','#1f4a4c'],sky:['#0c1a20','#1f3c42','#4a6a62'],far:'#17303a',mid:'#12262c',near:'#0b191d',top:'#5a6f4a',soil:'#38332a',soil2:'#28241d',plat:'#5c4a38'},
 ice:{base:'ice',fx:'snow',sky:['#16263f','#4a6e92','#b8cfdc'],moon:'#f4faff',far:'#5c7f9f',mid:'#3f5f7d',near:'#2a4560',top:'#e6f3fa',soil:'#5d7f98',soil2:'#4a6a84',plat:'#8fb4c8'},
 throne:{base:'castle',fx:'ash',sky:['#120a0c','#33161a','#7a2a1c'],moon:'#c8402c',far:'#2a1216',mid:'#1f0d11',near:'#15080b',top:'#8a7a6a',soil:'#3d3230',soil2:'#2a2120',plat:'#5e4d46'},
 town:{base:'town',liquid:['#3d6a86','#1f3d55'],sky:['#1a1c3a','#54406a','#d98a5c'],moon:'#ffe9c0',far:'#33305a',mid:'#2a2444',near:'#1c1830',top:'#8a7458',soil:'#4a3a2c',soil2:'#382b20',plat:'#6b4a2c'}
};
TH.bridge={...TH.home,liquid:['#4a7a9a','#2a4f6a'],top:'#a8764a',soil:'#6b4526',soil2:'#573719',plat:'#8a5f38'}; // planks over the water
TH.under={...TH.cave,fx:null,liquid:['#2f6a88','#123248'],sky:['#050a12','#0e2230','#1f4456'],far:'#0f2430',mid:'#0b1a24',near:'#071119',top:'#4a6a72',soil:'#22323a',soil2:'#172329',plat:'#3f5a62'}; // the road under the wall
TH.mirror={...TH.castle,sky:['#10141f','#2a3348','#4a5a78'],moon:0,far:'#1c2434',mid:'#1a2130',near:'#131926',top:'#a8b4c4',soil:'#3a4252',soil2:'#2a3140',plat:'#8a94a8'};
TH.hall={...TH.castle,sky:['#140d12','#3a2420','#7a4a2c'],moon:0,far:'#2a1a18',mid:'#241614',near:'#1a0f10',top:'#a8763f',soil:'#4a3426',soil2:'#38271d',plat:'#7a5836'};
TH.graves={...TH.village,fx:null,sky:['#0b0f1c','#232a3c','#4d5560'],far:'#1b2230',mid:'#141a24',near:'#0c1016',top:'#4f5a40',soil:'#3a2e22',soil2:'#2b2219',plat:'#5a4a38'}; // the field of the Gravedigger
TH.measured={...TH.graves,sky:['#1a1420','#4a3040','#a0684a'],far:'#33242e',mid:'#281b24',near:'#1a1118',top:'#6a5a44'};
TH.lastrow={...TH.graves,sky:['#12080c','#3a1820','#8a3a30'],far:'#2a141a',mid:'#200e14',near:'#14080c',top:'#5a4a3a'};
TH.fire={...TH.village,fx:'embers',liquid:['#ff7a1f','#b8330e'],sky:['#1a0a0c','#5a1a14','#d8602a'],far:'#3a1416',mid:'#2a0f12',near:'#1a090c',top:'#6a4a3a',soil:'#3a2620',soil2:'#2a1a16'}; // a village in flames
function drawBG(th,cx){
  const T=TH[th],B=T.base,gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,T.sky[0]);gr.addColorStop(.6,T.sky[1]);gr.addColorStop(1,T.sky[2]);
  g.fillStyle=gr;g.fillRect(0,0,W,H);
  if(T.moon){
    for(let i=0;i<60;i++){g.globalAlpha=.3+.5*Math.abs(Math.sin(tick*.01+i));rect(hash(i)*W,hash(i+99)*170,1.2,1.2,'#fff')}g.globalAlpha=1;
    const mc=T.moon;circ(500-cx*.02,72,48,'rgba(255,240,200,.07)');circ(500-cx*.02,72,30,mc);circ(490-cx*.02,65,5,'rgba(0,0,0,.08)');circ(508-cx*.02,82,7,'rgba(0,0,0,.08)');
  }
  // far layer
  let o=cx*.12;
  for(let i=Math.floor(o/90)-1;i<(o+W)/90+1;i++){const x=i*90-o,h=70+hash(i+T.far.charCodeAt(2))*90;poly(T.far,x-50,H,x+45,250-h,x+140,H);if(B==='forest'||B==='ice')poly('rgba(240,248,255,'+(B==='ice'?.6:.18)+')',x+45,250-h,x+33,250-h+16,x+45,250-h+12,x+55,250-h+17)}
  if(th==='forest'){const x=360-cx*.05;poly('#111a2c',x,215,x+16,170,x+32,215);rect(x+4,195,24,50,'#111a2c');rect(x-30,210,100,60,'#111a2c');rect(x+50,175,20,60,'#111a2c');poly('#111a2c',x+46,176,x+60,150,x+74,176);rect(x+13,203,4,7,'#ffb84d');rect(x+58,190,4,7,'#ffb84d')}
  // middle layer
  o=cx*.3;
  if(B==='forest'||B==='ice')for(let i=Math.floor(o/46)-1;i<(o+W)/46+1;i++){const x=i*46-o+hash(i)*20,h=100+hash(i+7)*70;rect(x-4,300-h*.5,8,h,T.mid);for(let k=0;k<3;k++)poly(T.mid,x-26+k*5,300-h*.35-k*h*.2,x,300-h*.62-k*h*.2,x+26-k*5,300-h*.35-k*h*.2)}
  if(B==='village'||B==='town')drawHouses(T,o,B==='village');
  if(B==='castle')for(let i=Math.floor(o/160)-1;i<(o+W)/160+1;i++){const x=i*160-o,h=90+hash(i)*60;rect(x,300-h,56,h+60,T.mid);for(let k=0;k<4;k++)rect(x-3+k*17,300-h-10,11,11,T.mid);rect(x+56,238,104,130,T.mid);for(let k=0;k<5;k++)rect(x+58+k*21,230,12,10,T.mid);g.globalAlpha=.65+.2*Math.sin(tick*.07+i);rect(x+23,300-h+22,9,16,'#ff9a45');g.globalAlpha=1}
  if(B==='cave')for(let i=Math.floor(o/60)-1;i<(o+W)/60+1;i++){const x=i*60-o,h=40+hash(i)*80;poly(T.mid,x-22,0,x+36,0,x+6,h);poly(T.mid,x-20,H,x+12,310-hash(i+5)*80,x+44,H)}
  // near layer
  o=cx*.55;
  if(B==='forest'||B==='village')for(let i=Math.floor(o/150)-1;i<(o+W)/150+1;i++){const x=i*150-o+hash(i+3)*60;poly(T.near,x-9,H,x-6,150,x-14,0,x+16,0,x+7,150,x+12,H);line(T.near,5,x,140,x+32,100,x+50,104);line(T.near,4,x,110,x-30,76)}
  if(B==='castle')for(let i=Math.floor(o/220)-1;i<(o+W)/220+1;i++){const x=i*220-o;rect(x,0,24,H,T.near);rect(x-5,60,34,8,T.near);const f=Math.sin(tick*.04+i)*3;poly('#5b1522',x+60,0,x+92,0,x+92+f,92,x+76+f,78,x+60+f,92);circ(x+76+f*.4,40,7,'#a8792c')}
  weather(T.fx,cx);
}
function drawHouses(T,o,sunk){
  for(let i=Math.floor(o/110)-1;i<(o+W)/110+1;i++){
    const x=i*110-o+hash(i+2)*24,h=54+hash(i+8)*46,w=66+hash(i+4)*22,y=300-h+(sunk?34:0);
    g.save();if(sunk){g.translate(x+w/2,300);g.rotate((hash(i+12)-.5)*.16);g.translate(-x-w/2,-300)}
    rect(x,y,w,h+60,T.mid);poly(T.near,x-9,y+3,x+w/2,y-34-hash(i)*14,x+w+9,y+3);rect(x+w*.72,y-32,8,24,T.near);
    const lit=!sunk||hash(i+20)>.75;
    for(let k=0;k<2;k++)rect(x+12+k*28,y+16,12,14,lit?'rgba(255,190,90,'+(.65+.2*Math.sin(tick*.05+i+k))+')':'rgba(0,0,0,.35)');
    g.restore();
  }
  if(!sunk)for(let i=Math.floor(o/64)-1;i<(o+W)/64+1;i++){const x=i*64-o;line('#1c1830',1,x,176,x+32,188,x+64,176);circ(x+32,193,4.5,'#ffcf70');circ(x+32,193,10,'rgba(255,207,112,.16)')}
}
function weather(fx,cx){
  if(!fx)return;
  const n=fx==='rain'?70:fx==='snow'?80:30;
  for(let i=0;i<n;i++){
    const up=fx==='embers'||fx==='ash',sp=fx==='rain'?7:.4+hash(i)*.9,f=(tick*sp+hash(i+30)*H)%H,y=up?H-f:f,x=((hash(i+60)*W*2-cx*.4-(fx==='rain'?tick*1.5:0))%W+W)%W;
    if(fx==='rain')line('rgba(180,215,225,.28)',1,x,y,x-3,y+11);
    else{g.globalAlpha=up?y/H:.8;circ(x+Math.sin(tick*.03+i)*8,y,fx==='snow'?1+hash(i+5):1.2,fx==='snow'?'#fff':fx==='ash'&&i%3?'#8d8480':'#ff8a3a')}
  }
  g.globalAlpha=1;
}
function drawWorld(){
  const th=L.theme,T=TH[th];
  if(T.liquid){const c=T.liquid;rect(cam,336,W,30,c[1]);for(let x=Math.floor(cam/16)*16;x<cam+W;x+=16)rect(x,334+Math.sin(tick*.06+x)*2,16,3,c[0])}
  else for(let x=Math.floor(cam/14)*14;x<cam+W;x+=14)poly(th==='ice'?'#bfe6f5':'#8b8f9b',x,H,x+7,336,x+14,H);
  if(L.terrain&&!L.room)drawTerrain();
  for(const p of plats){
    if(p.x>cam+W||p.x+p.w<cam)continue;if(L.terrain&&!L.room){if(firm(p)||p.look==='none')continue;if(p.look==='roof'){drawRoof(p);continue}}
    const a=Math.max(p.x,cam-20),b=Math.min(p.x+p.w,cam+W+20);
    if(p.plank){drawPlank(p);continue}
    if(p.gr){
      rect(a,GY,b-a,H-GY,T.soil);
      for(let i=Math.floor(a/32);i*32<b;i++)for(let r=0;r<2;r++){const x=i*32+(r%2)*16;if(x>a&&x+28<b)rect(x,GY+14+r*22,28,18,hash(i*3+r)>.5?T.soil2:'rgba(255,255,255,.035)')}
      rect(a,GY,b-a,7,T.top);rect(a,GY,b-a,1.5,'rgba(255,255,255,.22)');
      if(th==='forest'||th==='village'||th==='home'||th==='dawn')for(let x=Math.ceil(a/9)*9;x<b-4;x+=9)poly(T.top,x,GY+1,x+2+Math.sin(tick*.04+x),GY-5-hash(x)*4,x+4,GY+1);
      if(p.x>0){rect(p.x,GY,3,60,'rgba(0,0,0,.4)')}rect(p.x+p.w-3,GY,3,60,'rgba(0,0,0,.4)');
    }else{
      rect(p.x,p.y,p.w,10,T.plat);rect(p.x,p.y,p.w,2.5,th==='forest'||th==='ice'?T.top:'rgba(255,255,255,.28)');rect(p.x,p.y+8,p.w,2,'rgba(0,0,0,.35)');
      for(let x=p.x+18;x<p.x+p.w-4;x+=20)rect(x,p.y+2.5,1.2,6,'rgba(0,0,0,.35)');
      poly(T.plat,p.x+6,p.y+10,p.x+16,p.y+10,p.x+6,p.y+20);poly(T.plat,p.x+p.w-6,p.y+10,p.x+p.w-16,p.y+10,p.x+p.w-6,p.y+20);
    }
  }
}
function drawItem(i){
  if(i.k==='coin'){const s=Math.abs(Math.cos(tick*.12+i.x));g.fillStyle='#8a5a14';g.beginPath();g.ellipse(i.x,i.y-6,4.6*s+1,5.6,0,0,TAU);g.fill();g.fillStyle='#ffd24a';g.beginPath();g.ellipse(i.x,i.y-6,3.4*s+.6,4.4,0,0,TAU);g.fill();return}
  if(i.k==='relic'){drawRelicAt(i.x,i.y,i.id);return}
  const y=i.y+Math.sin(tick*.08+i.x)*3;if(i.k==='thing'){circ(i.x,y,17,'rgba(255,240,170,'+(.2+.08*Math.sin(tick*.1))+')');g.save();g.translate(i.x,y);THINGS[L.find.pic](i);g.restore();return}
  circ(i.x,y,15,'rgba(255,230,140,.16)');
  if(i.k==='heart'){heart(i.x,y,1.5,'#e8374a');return}
  g.save();g.translate(i.x,y);circ(0,0,11,'#2b2030');g.strokeStyle='#e6c15a';g.lineWidth=1.6;g.beginPath();g.arc(0,0,11,0,TAU);g.stroke();if(PICTURE[i.k])PICTURE[i.k]();else if(isArmor(i.k))drawArmorIcon(i.k.slice(0,-1),+i.k.slice(-1));else if(BOWS[i.k]){g.scale(.62,.62);g.translate(-9,0);drawBow(i.k)}else{g.rotate(-.8);g.scale(.6,.6);g.translate(-14,0);drawSword(+i.k[1])}g.restore();
}
function drawArmorIcon(s,n){
  const [a,d]=HERO_LOOK.steel[n];
  if(s==='head'){poly(a,-7,4,-7,-3,-3,-7,3,-7,7,-3,7,4);poly(d,-7,4,-7,-3,-3,-7,-2,4);rect(-1,-1,8,2,'#1a1a20')}
  if(s==='body'){poly(a,-7,-6,-3,-6,0,-3,3,-6,7,-6,6,7,-6,7);poly(d,-7,-6,-3,-6,-2,7,-6,7)}
  if(s==='hands'){poly(a,-4,7,-5,-2,-2,-7,0,-3,2,-7,5,-2,4,7);rect(-4,3,8,2,d)}
  if(s==='feet'){poly(a,-4,-7,2,-7,2,2,7,4,7,7,-4,7);rect(-4,5,11,2,d)}
}
// Relics are gems with their own colour and first letters
function drawRelicAt(x,y,id,big=1){
  const r=RELICS[id],f=Math.sin(tick*.06+x)*2.5;g.save();g.translate(x,y);g.scale(big,big);
  rect(-13,20,26,18,'#5d5650');rect(-16,18,32,4,'#8d8480');circ(0,f,17,'rgba(255,240,190,.14)');
  poly(r.c,0,-12+f,10,-3+f,0,13+f,-10,-3+f);poly('rgba(255,255,255,.45)',0,-12+f,-10,-3+f,-2,-2+f);poly('rgba(0,0,0,.25)',10,-3+f,0,13+f,1,-2+f);g.restore();
}
// Secret doors: a crack that opens when it is struck
function drawDoor(d){
  g.save();g.translate(d.x,d.y);
  if(!d.open){g.globalAlpha=.75;rect(-13,-34,26,34,'rgba(120,112,104,.5)');line('#0c0a10',1.4,-2,-33,3,-24,-3,-16,4,-8,0,0);line('#0c0a10',1,3,-24,9,-20);line('#0c0a10',1,-3,-16,-9,-12);if((tick>>5)%3===0)circ(4,-20+(tick%32)*.4,1,'#ffe9a8')}
  else{rect(-15,-38,30,38,'#5d5650');rect(-11,-34,22,34,d.used?'#1a161c':'#2a1a10');if(!d.used){g.globalAlpha=.5+.2*Math.sin(tick*.1);rect(-11,-34,22,34,'#ffb84d')}}
  g.restore();
}
function drawFalcon(f,face){
  const w=Math.sin(tick*.35)*7,d=Math.abs(f.vx)>.6?Math.sign(f.vx):face;g.save();g.translate(f.x,f.y);g.scale(d,1);
  poly('#6b4a30',-2,0,-10,-6-w,-3,-5);poly('#8a6240',-5,-2,5,-3,8,0,3,3,-6,2,-12,4);poly('#5a3c26',1,-1,-5,-9-w,6,-3);circ(6,-2,2.6,'#e8d8b8');poly('#e6a83a',8,-2.5,11.5,-1,8,-.4);circ(6.6,-2.6,.7,'#111');g.restore();
}
const PICTURE={
  charm(){heart(0,1,1.4,'#ffd24a')},
  life(){rect(-2.5,-4,5,11,'#efe6d2');poly('#ffb03a',-2.5,-4,0,-10,2.5,-4)},
  letter(){g.rotate(-.15);rect(-7,-5,14,10,'#f1e6c8');line('#a08a5c',1,-7,-5,0,1,7,-5);circ(0,1,2,'#b3202c')},
  purse(){circ(0,2,6,'#9a6a35');poly('#7a5228',-4,-3,4,-3,6,-7,-6,-7);line('#e6c15a',1.4,-4,-3,4,-3);circ(0,3,2,'#ffd24a')},
  potion(){circ(0,2,5.5,'#e8436a');rect(-2,-8,4,6,'#cfe6ee');rect(-3,-9,6,2,'#8a5a34');circ(-2,1,1.4,'#ffd0da')}
};
function heart(x,y,s,c){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=c;g.beginPath();g.moveTo(0,5);g.bezierCurveTo(-9,-1,-5,-7,0,-3);g.bezierCurveTo(5,-7,9,-1,0,5);g.fill();g.restore()}
function drawShot(s){
  g.save();g.translate(s.x,s.y);if(s.pic){PICS[s.pic](s);g.restore();return}
  if(s.k==='slash'){g.scale(Math.sign(s.vx),1);g.globalAlpha=Math.min(1,s.t/15);poly('#ff8a2a',-6,-17,8,-9,13,0,8,9,-6,17,3,0);poly('#fff0a8',1,-9,9,0,1,9,5,0)}
  else{g.rotate(Math.atan2(s.vy,s.vx));
    if(s.k==='fire'){circ(0,0,7,'rgba(255,120,30,.45)');rect(-12,-1.3,18,2.6,'#ffb04a');poly('#fff0a8',5,-4,14,0,5,4)}
    else{rect(-9,-1,14,2,s.k==='arrow'?'#a8dc8a':'#e8d49a');poly('#fff',5,-3,11,0,5,3)}}
  g.restore();
}
function drawBad(b){
  g.save();g.translate(b.x,b.y);
  if(b.kind==='arrow'){g.rotate(Math.atan2(b.vy,b.vx));rect(-9,-1,15,2,'#ff9d7a');poly('#ff4a3a',5,-3.5,12,0,5,3.5)}
  else if(b.kind==='orb'){circ(0,0,8+Math.sin(tick*.4),'rgba(180,92,255,.35)');circ(0,0,4.5,'#d9a5ff')}
  else if(b.kind==='ice'){g.rotate(Math.atan2(b.vy,b.vx));poly('rgba(140,220,255,.45)',-10,-6,12,0,-10,6);poly('#e8fbff',-7,-3,10,0,-7,3)}
  else if(b.kind==='spike'){const up=b.t<=b.on,c=TH[L.theme].base==='ice'?['#8fdcff','#eafaff']:['#5a1024','#ff4a5e'];
    if(!up){g.globalAlpha=.4+.4*Math.sin(tick*.6);rect(-13,-2,26,4,'#ff5a4a');g.globalAlpha=1}
    else{const h=34*Math.min(1,(b.on-b.t+1)/4,b.t/4);for(const s of[-9,0,9]){poly(c[0],s-6,0,s,-h*(s?0.75:1),s+6,0);poly(c[1],s-2,0,s,-h*(s?0.75:1),s+1,0)}}}
  else if(b.kind==='bell'){if(b.wait>0){g.globalAlpha=.35+.3*Math.sin(tick*.5);rect(-20,GY-b.y-3,40,3,'#ff5a4a');g.globalAlpha=1}
    g.rotate(Math.sin(tick*.4)*.1);poly('#6e5320',-16,12,-11,-6,-6,-15,6,-15,11,-6,16,12);poly('#c89a3c',-16,12,-11,-6,-6,-15,0,-15,-3,12);rect(-18,10,36,5,'#e6c15a');circ(0,18,4,'#3a2c10')}
  else if(b.kind==='ship'){g.translate(0,14);g.scale(.62,.62);PICS.ship(b)}
  else if(b.kind==='rock'){g.rotate(b.t*.15);poly('#a39b8c',-9,-3,-3,-9,6,-8,10,1,4,9,-6,7);poly('#77705f',-6,7,-9,-3,0,2)}
  else if(b.kind==='fire'){circ(0,0,8+Math.sin(tick*.5+b.x),'rgba(255,90,20,.4)');circ(0,0,5.5,'#ff8a2a');circ(0,0,2.8,'#fff0a0')}
  else if(b.kind==='shock'){poly('#d8c7a4',-9,8,-3,-4,0,-10,4,-3,9,8);poly('#fff3d4',-4,8,0,-4,4,8)}
  else if(b.kind==='wave'){g.scale(Math.sign(b.vx),1);poly('#ff3b55',-3,-13,8,-6,11,0,8,6,-3,13,3,0);poly('#ffd0d6',2,-7,8,0,2,7,5,0)}
  g.restore();
}
