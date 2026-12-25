'use strict';
// ───────── What the rare gear does and how it looks. Names and texts: data/rares.js ─────────
// p.wear: the pieces a player wears. In a duel the effects are gentler, because every hit there costs a whole heart
const worn=(p,id)=>!!p.wear&&p.wear.includes(id);
const inDuel=()=>!!(L.arena&&A&&A.duel);
// Only real pieces, one for every place, not more than allowed
function cleanWear(l,own){const r=[],s=new Set();for(const id of Array.isArray(l)?l:[])if(typeof id==='string'&&Object.hasOwn(RARES,id)&&!s.has(RARES[id].slot)&&r.length<MAX_WEAR&&(!own||own.includes(id))){r.push(id);s.add(RARES[id].slot)}return r}
// Puts a piece on or takes it off. Returns the reason when it is not possible
function toggleWear(id){
  if(ME.wear.includes(id)){ME.wear=ME.wear.filter(k=>k!==id);return''}
  const l=ME.wear.filter(k=>RARES[k].slot!==RARES[id].slot);if(l.length>=MAX_WEAR)return'Two pieces at a time. Take one off first.';ME.wear=[...l,id];return'';
}
const rivals=p=>ens.filter(e=>!e.gone&&!e.hidden&&(e.pl?e.pl!==p&&e.pl.inv<=0:onScreen(e)));
const near=(p,e,r)=>Math.hypot(e.x-p.x,e.y-e.h/2-(p.y-18))<r+e.w;
const struck=(p,e,k)=>{const was=actor;actor=p;smite(p,e,k);actor=was};
// ── When something happens
function rareHurt(p,src){ // p has lost a heart or armour
  if(!worn(p,'thorns')||!src||src.kind)return;
  if(src.maxH){if(src!==p&&(p.tn2=(p.tn2||0)+1)%3===0){text(src.x,src.y-52,'Thorns!','#ff8a9a');hurtPlayer(src,false)}return}
  if(!src.t||src.gone)return;burst(src.x,src.y-src.h/2,10,['#c0303a','#a8764a','#fff'],3);const was=actor;actor=p;damage(src,bladeDmg(p)*1.8,'fire',Math.sign(src.x-p.x)||1,0);actor=was;
}
function lastHelmet(p){ // returns true when the helmet took the blow
  if(!worn(p,'last')||p.helm)return false;p.helm=1;p.hearts=1;sfx.clang();sfx.bell();shake=Math.max(shake,9);burst(p.x,p.y-34,30,['#9aa4b0','#e6c15a','#fff'],4.5);text(p.x,p.y-54,'The Last Helmet holds!','#e6c15a');
  for(const e of rivals(p))if(!e.boss&&near(p,e,80)){e.kb=(Math.sign(e.x-p.x)||1)*6;if(!e.pl)e.stun=Math.max(e.stun,50)}return true;
}
function raven(p,i){
  lob(p,{x:p.x-p.face*8,y:p.y-34-i*8,vx:p.face*(1+i),vy:-3-i,t:150,pic:'raven',upd:s=>{
    const e=foes().sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y))[i%2&&foes().length>1?1:0];if(!e){s.vy-=.1;return}
    const tx=e.x-s.x,ty=e.y-e.h*.6-s.y,d=Math.hypot(tx,ty)||1;s.vx+=(tx/d*6.4-s.vx)*.11;s.vy+=(ty/d*6.4-s.vy)*.11;
    if(s.t<138&&d<12+e.w*.6){smite(p,e,.9);s.dead=1;burst(s.x,s.y,8,['#2a2838','#6a78b0'],2.6)}}});
}
function rareHit(p,e){ // a strike of p has landed on e
  if(!p.wear||!p.wear.length)return;
  if(worn(p,'ravens')&&(p.rv=(p.rv||0)+1)%(inDuel()?7:4)===0){tone(520,.12,'sawtooth',.07,260);for(let i=0;i<(inDuel()?1:2);i++)raven(p,i)}
  if(worn(p,'thief')&&!e.pl&&!L.arena&&(e.robbed||0)<4&&Math.random()<.3){e.robbed=(e.robbed||0)+1;dropGold(e.x,e.y-e.h*.6,2+(ME?ME.lv/5|0:0))}
  if(worn(p,'thief')&&L.arena)p.rage=Math.min(100,p.rage+4);
  if(e.pl&&worn(p,'wolf'))p.wolf=90;
}
function rareSwing(p,a){ // the moment in which a strike becomes dangerous
  if(a.k!=='w'||!p.on||!worn(p,'giant'))return;shake=Math.max(shake,8);sfx.boom();const f=p.face;
  for(let i=1;i<6;i++){burst(p.x+f*i*25,p.y,4,['#b9a88c','#8d8a94','#e8dcc0'],2.8);addFx({k:'crack',x:p.x+f*i*25,y:p.y,t:26+i*3})}
  for(const e of rivals(p)){const d=(e.x-p.x)*f;if(d<6||d>140+e.w||Math.abs(e.y-p.y)>18)continue;
    if(e.pl){e.kb=f*4;e.pl.vy=-3.4;e.pl.on=false;continue}e.shield=false;struck(p,e,.9);if(!e.gone&&!e.boss&&e.k!=='ogre'){e.vy=-4;e.on=false;e.stun=Math.max(e.stun,45)}}
}
function rareKill(){const p=actor||G.ps[0];if(p&&!p.dead&&worn(p,'wolf'))p.wolf=240}
function rareRoll(p){ // a roll begins
  if(!worn(p,'bells')||p.ring>0)return;p.ring=inDuel()?300:100;sfx.bell();addFx({k:'chime',x:p.x,y:p.y-18,t:22});
  for(const e of rivals(p))if(near(p,e,78)){if(e.pl)e.pl.stun=Math.max(e.pl.stun||0,26);else if(!e.boss)e.stun=Math.max(e.stun,75)}
}
function rareRolling(p){if(worn(p,'ember')&&p.on&&p.roll%5===0&&!(inDuel()&&p.heat>0))addFx({k:'flame',x:p.x,y:p.y,t:inDuel()?46:120,by:p});if(p.roll===1&&inDuel()&&!(p.heat>0))p.heat=260}
function rareArrow(s){ // an arrow has hit
  const p=s.by;if(!p||!worn(p,'archer')||s.back||s.pic||!s.volley||s.volley.back)return;s.volley.back=1;if((p.ab=(p.ab||0)+1)%2)return;
  if(L.arena?p.ar<12:p.ar<30){giveBow(p,p.bow||p.bowShown||'bow',1);text(p.x,p.y-46,'+1 arrow','#d9c48a')}
}
function rareStep(){
  for(const p of G.ps)for(const k of['wolf','ring','heat'])if(p[k]>0)p[k]--;
  for(const p of G.ps)if(p.wolf>0&&p.on&&Math.abs(p.vx)>2&&tick%4===0)parts.push({x:p.x-p.face*8,y:p.y-rnd(2,20),vx:-p.face,vy:0,g:0,t:12,m:12,r:1.6,c:'#d8d2c4'});
  for(const f of fxList())if(f.k==='flame'&&f.by&&f.t%20===10)for(const e of rivals(f.by))if(Math.abs(e.x-f.x)<12+e.w&&e.y>f.y-12&&e.y-e.h<f.y)struck(f.by,e,.35);
}
// ── Pictures of the effects, in the world
PICS.raven=s=>{const f=s.vx<0?-1:1,w=Math.sin(tick*.6)*7;g.scale(f,1);poly('#15141f',-9,-1,-3,-3,5,-2,8,0,4,3,-4,3);poly('#2a2838',-3,-1,2,-1,-3,-3-w);circ(6,-1.6,2.6,'#15141f');poly('#c9a86a',8,-2,11.5,-.8,8,.2);circ(6.8,-2.2,.7,'#fff')};
function drawRareFx(f,q){
  if(f.k==='flame'){const w=Math.sin(tick*.4+f.x)*2,h=13*Math.min(1,q*3);g.globalAlpha=Math.min(1,q*3);poly('#ff7a2a',f.x-7,f.y,f.x-4,f.y-h*.6,f.x+w,f.y-h-3,f.x+5,f.y-h*.5,f.x+7,f.y);poly('#ffd36b',f.x-3.5,f.y,f.x+w*.5,f.y-h*.65,f.x+3.5,f.y);g.globalAlpha=1}
  else if(f.k==='crack'){const h=22*Math.min(1,q*2.4);g.globalAlpha=Math.min(1,q*2.5);poly('#6a6070',f.x-7,f.y,f.x-2,f.y-h,f.x+3,f.y-h*.7,f.x+8,f.y);poly('#b9a88c',f.x-3,f.y,f.x-1,f.y-h*.8,f.x+1.5,f.y);g.globalAlpha=1}
  else if(f.k==='chime'){g.globalAlpha=q;g.strokeStyle='#e6c15a';g.lineWidth=3*q+1;for(const r of[34,62]){g.beginPath();g.arc(f.x,f.y,r*(1.25-q*.5),0,TAU);g.stroke()}g.globalAlpha=1}
}
// What the owl sees: rooms behind the wall and everything that waits
const OWL=new Set(['bush','grave','statue','armour','drop','crumble','spear']);
function drawOwl(p){
  if(!worn(p,'owl')||L.town||L.arena||p.dead)return;const b=.55+Math.sin(tick*.09)*.25,eye=(x,y)=>{g.globalAlpha=b;for(const s of[-4.5,4.5]){circ(x+s,y,3.6,'#ffd24a');circ(x+s,y,1.5,'#1a120a')}g.globalAlpha=1};
  for(const d of doors)if(!d.open){if(d.x<cam+W+20&&d.x>cam-20){g.globalAlpha=b*.4;circ(d.x,d.y-20,30,'#ffd24a');g.globalAlpha=1;eye(d.x,d.y-52);txt('Strike here',d.x,d.y-60,10,'#ffe9a8')}
    else if(d.x>cam&&d.x<cam+W*2.5){eye(cam+W-26,118);txt('A hidden room ahead',cam+W-14,136,10,'#ffe9a8','right')}}
  if(wild)for(const q of wild.ps)if(OWL.has(q.k)&&!q.on&&!(q.plat&&q.t)){const x=q.k==='spear'?(q.x+q.b)/2:q.k==='crumble'?q.x+q.c/2:q.x,y=q.k==='statue'?q.b-34:q.k==='crumble'?q.b-10:q.k==='drop'?70:GY-44;if(x>cam&&x<cam+W)eye(x,y)}
}
// ── On the hero. The origin is at the feet, he looks to the right
const HAND_C={thief:'#4a3a5c',giant:'#8d8a94',archer:'#4f8a4a'},FEET_C={cloud:['#dfeaf6','#a8c0dc'],ember:['#7a3420','#5a2a20'],wolf:['#8d8d95','#5f5f68']};
const wearIn=(p,s)=>p.wear&&p.wear.find(k=>RARES[k].slot===s)||'';
const headWear=p=>p.look&&p.look.bare?'':wearIn(p,'head');
function drawRareBody(id,sway){
  if(id==='bells'){for(let i=0;i<5;i++)poly(i%2?'#8a6a48':'#6a4a30',-8+i*3,-29,-5+i*3,-29,-6.5+i*3,-22);rect(-7,-15,14,2.6,'#4a3020');for(const x of[-5,0,5]){circ(x,-10.4+Math.sin(tick*.2+x)*.8,2.7,'#e6c15a');circ(x,-9.4+Math.sin(tick*.2+x)*.8,.9,'#6e5320')}}
  else if(id==='ravens'){for(let i=0;i<4;i++)poly(i%2?'#2a2838':'#1a1926',-7,-29+i*3,-2,-27+i*3,-9-sway*.6-i,-14+i*4,-12-sway*.8,-15+i*3);poly('#23222f',-7,-29,6,-29,3,-23,-5,-22);line('#6a78b0',.9,-5,-27,-9-sway*.5,-14);line('#6a78b0',.9,-3,-25,-6-sway*.4,-9)}
  else if(id==='glass'){g.globalAlpha=.75;poly('#bfe6ff',-6.6,-28.6,6.6,-28.6,7.6,-19,5,-11.6,-5,-11.6,-7.6,-19);g.globalAlpha=1;poly('#8fc4ea',-6.6,-28.6,-1,-28.6,-4,-19,-7.6,-19);line('#fff',1.1,1,-27,4.6,-20,1,-13);if(tick%80<12)circ(4,-25,1.6,'#fff')}
}
function drawRareHead(id){
  if(id==='thorns'){line('#7a5230',2.4,-6.6,-36,-2,-38.4,3,-38.2,6.6,-35.6);for(const [x,y,a,b] of[[-6,-37,-9.4,-40],[-3,-38.4,-4.4,-43],[.6,-38.6,1.4,-43.6],[4,-37.8,6.4,-42],[6.4,-36,10,-38]]){line('#a8764a',1.5,x,y,a,b);circ(a,b,.9,'#c0303a')}}
  else if(id==='owl'){poly('#8a7252',-8,-26,-9,-37,-6,-43.5,-3,-41,3,-41,6,-44,7,-37,4,-37.6,-1,-36,-3,-30,-3,-26);poly('#6a5438',-8,-26,-9,-37,-6,-40,-5,-26);for(const x of[-1,4.2]){circ(x,-39.4,2.3,'#ffd24a');circ(x,-39.4,1,'#1a120a')}poly('#e6a83a',1,-38.6,2.6,-38.6,1.8,-36.6)}
  else{poly('#9aa4b0',-7,-27,-7.4,-37,-3,-42,3,-42,7.4,-37,7,-27);poly('#6f7985',-7,-27,-7.4,-37,-3,-42,-2.4,-27);rect(-.6,-35,8,2.2,'#15181d');rect(2.6,-35,1.8,8,'#e6c15a');line('#4a525e',1,-1,-41,1.4,-38,-.4,-36);line('#e6c15a',1.2,-7.4,-37,7.4,-37)}
}
function drawRareFeet(id,p){if(!p.on||p.crouch)return;const a=Math.sin(tick*.2);
  if(id==='cloud'){g.globalAlpha=.75;for(const x of[-7,-1,5])circ(x+a,-1.4,3.2,'#fff');g.globalAlpha=1}else if(id==='ember'){g.globalAlpha=.6;for(const x of[-5,4])poly('#ff9a3d',x-3,0,x+a,-7,x+3,0);g.globalAlpha=1}else if(id==='wolf')for(const x of[-5,4])line('#d8d2c4',1,x-2,-7,x+3,-7)}
// ── On the big portrait
function drawRareFace(gear,bare){
  const h=bare?'':wearIn(gear,'head');
  if(h==='thorns'){line('#7a5230',5,-31,-24,-16,-34,6,-36,31,-25);line('#a8764a',3,-31,-28,-10,-31,12,-39,31,-29);for(const [x,y,a,b] of[[-28,-27,-39,-38],[-18,-33,-23,-48],[-6,-35,-5,-52],[7,-36,12,-52],[19,-32,27,-46],[29,-27,40,-35]]){line('#a8764a',3.4,x,y,a,b);circ(a,b,2,'#c0303a')}}
  else if(h==='owl'){poly('#8a7252',-34,36,-42,-10,-38,-42,-34,-62,-20,-54,0,-58,20,-54,34,-62,38,-42,42,-10,34,36,27,6,25,-24,0,-34,-25,-24,-27,6);poly('#6a5438',-34,36,-42,-10,-38,-42,-32,-30,-31,4);for(const x of[-13,13]){circ(x,-44,9,'#e8dcc0');circ(x,-44,7,'#ffd24a');circ(x,-44,tick%230<7?.5:3.4,'#1a120a')}poly('#e6a83a',-3.5,-40,3.5,-40,0,-31)}
  else if(h==='last'){poly('#9aa4b0',-34,24,-36,-24,-24,-50,0,-58,24,-50,36,-24,34,24,24,20,25,-14,5,-17,4,8,-4,8,-5,-17,-25,-14,-24,20);poly('#6f7985',-34,24,-36,-24,-24,-50,-20,-46,-27,-18,-27,22);line('#e6c15a',3,-35,-22,0,-26,35,-22);line('#e6c15a',2.4,0,-57,0,-26);line('#3f4650',1.8,14,-52,9,-42,16,-34)}
}
function drawRareChest(gear){const id=wearIn(gear,'body');
  if(id==='bells'){for(let i=0;i<9;i++)poly(i%2?'#8a6a48':'#6a4a30',-50+i*11,46,-38+i*11,46,-44+i*11,66);for(const x of[-26,0,26]){circ(x,58,6,'#e6c15a');circ(x,61,1.8,'#6e5320')}}
  else if(id==='ravens'){for(let i=0;i<8;i++){const x=-52+i*13;poly(i%2?'#2a2838':'#1a1926',x,64,x+2,46-Math.abs(i-3.5)*-1.5,x+15,64);line('#6a78b0',1,x+4,62,x+5,52)}poly('#1a1926',-18,36,-30,52,-10,50);poly('#1a1926',18,36,30,52,10,50)}
  else if(id==='glass'){g.globalAlpha=.7;poly('#bfe6ff',-46,64,-40,46,-14,36,14,36,40,46,46,64);g.globalAlpha=1;line('#fff',2,-34,60,-22,46);line('#fff',2,18,62,30,47);line('#8fc4ea',1.6,-6,42,0,64)}
}
