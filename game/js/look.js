'use strict';
// ───────── The face of the hero: hair, eyes, skin, beard and marks ─────────
// look: numbers, one for every row of LOOK. bare: 1 when the helmet is not shown
const LOOK={
  hair:{n:'Hair',l:['Messy','Short','Long','Ponytail','Curly','Bowl cut','Braid','Shaved']},
  hc:{n:'Hair colour',l:['Brown','Black','Blond','Red','Grey','White','Dark red','Blue'],c:['#8a5a34','#2a2026','#d9b04a','#c0562a','#8d8d95','#ece8e0','#6a2430','#3f5a9a']},
  eye:{n:'Eyes',l:['Round','Calm','Sharp','Sleepy']},
  ec:{n:'Eye colour',l:['Brown','Blue','Green','Grey','Amber','Violet'],c:['#5a3a20','#3a7ac8','#3f9a5a','#7a8694','#d08a20','#8a4ac0']},
  skin:{n:'Skin',l:['Fair','Light','Warm','Olive','Brown','Dark'],c:['#f6d9bd','#ecc19a','#dca578','#bd8a5a','#8f5f3c','#5f3d28'],d:['#d9b090','#c99a74','#b57f55','#96683f','#6d4529','#44291a']},
  beard:{n:'Beard',l:['None','Stubble','Moustache','Short','Long']},
  mark:{n:'Mark',l:['None','Freckles','Scar on the cheek','Scar over the eye','War paint']},
  bare:{n:'Helmet',l:['Shown','Hidden']}
};
const newLook=()=>({hair:0,hc:0,eye:0,ec:0,skin:1,beard:0,mark:0,bare:0});
const anyLook=()=>{const o=newLook();for(const k in LOOK)if(k!=='bare')o[k]=Math.random()*LOOK[k].l.length|0;if(Math.random()<.4)o.beard=0;return o};
// Whatever comes from a file or from a friend becomes a real look
function cleanLook(o){const r=newLook();for(const k in LOOK){const v=o&&+o[k];if(Number.isInteger(v)&&v>=0&&v<LOOK[k].l.length)r[k]=v}return r}
const lc=(l,k)=>LOOK[k].c[l[k]],skinOf=l=>l?lc(l,'skin'):SKIN,shade=l=>LOOK.skin.d[l.skin];
// The small head in the world. The origin is at the feet, like in drawHero. hd: quality of the helmet
function smallHead(l,hd){
  const s=skinOf(l),h=lc(l,'hc');
  if(l.hair===2&&hd<3)poly(h,-6,-37,-8,-22,-3,-21,-2,-34);
  if(l.hair===3&&hd<3)line(h,3,-5,-36,-10,-33,-11+Math.sin(tick*.1),-25);
  if(l.hair===6&&hd<3){line(h,2.6,-5,-34,-7,-28,-6,-20);circ(-6,-19,1.4,'#c9a86a')}
  circ(0,-33,5.8,s);rect(-1,-31,6,3.6,s);circ(6,-31.6,1.2,s);
  if(l.eye===3)line('#22140c',1,2.6,-33,4.4,-33);else{circ(3.4,-33,1.25,'#fff');circ(3.7,-33,.9,lc(l,'ec'))}
  if(l.eye===2)line('#22140c',.8,2,-34.6,5,-34);
  if(l.mark===2)line('#a8404a',.8,1,-31.4,3.4,-29.6);if(l.mark===3)line('#a8404a',.8,3.2,-36,3.8,-30.4);if(l.mark===4)line('#c0302c',1.3,0,-31.8,5,-31.2);if(l.mark===1){circ(1.4,-31.4,.4,shade(l));circ(3,-30.8,.4,shade(l))}
  if(l.beard===1)poly('rgba(40,28,24,.35)',-1,-30.6,5.4,-30.4,4,-27.4,0,-27.4);if(l.beard===2)line(h,1.4,2.6,-30.4,6,-30);
  if(l.beard===3)poly(h,-2,-31,1.6,-30,5.8,-30.2,4.6,-26.6,.4,-26.4);if(l.beard===4)poly(h,-2.4,-31,1.6,-30,5.8,-30.2,5,-25,2,-20.6,-1,-25);
  if(l.hair===0){poly(h,-6,-28,-7,-36,-3,-40,3,-40,6,-36,2,-36,-2,-33,-3,-28);if(!hd)poly(h,-5,-38,-8,-42,-1,-41,2,-43,5,-37)}
  else if(l.hair===4){for(const [x,y,r] of[[-5,-31,2.6],[-6,-35,3],[-3.4,-38.4,3],[1,-39.4,3],[4.6,-37.4,2.4]])circ(x,y,r,h)}
  else if(l.hair===5)poly(h,-7,-30,-7,-37,-3,-40.4,3,-40.4,7,-36,6.6,-34.4,-1,-34.4,-2,-30);
  else if(l.hair===7)poly('rgba(30,22,20,.25)',-5.4,-33,-5,-37,0,-39.2,4.6,-36.8,0,-37,-3,-33);
  else poly(h,-6.4,-31,-6.6,-36.6,-3,-39.8,3,-39.8,6,-36.4,1,-36.4,-3,-34,-3.4,-31);
}
// ── The big portrait, about 100 wide and 120 high around the middle. gear: what the shoulders wear
function drawFace(l,x,y,s,gear={}){
  const sk=skinOf(l),sd=shade(l),h=lc(l,'hc'),e=lc(l,'ec'),blink=tick%190<6,b=Math.sin(tick*.04)*.8,M=HERO_LOOK[gear.cls==='black'?'dark':'steel'][gear.body||0],V=HERO_CLS[gear.cls]||HERO_CLS.boy,[ca,cd]=M||V.shirt;
  const ell=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,TAU);g.fill()};
  g.save();g.translate(x,y);g.scale(s,s);
  if(l.hair===2)poly(h,-31,-22,-37,34,-24,44,24,44,37,34,31,-22);if(l.hair===3){poly(h,22,-30,44,-22,47,16,38,30,34,4,24,-10)}if(l.hair===6){for(let i=0;i<5;i++)ell(-31-i%2*2,2+i*10,6.5,6.5,h);rect(-37,48,11,4,'#c9a86a')}
  poly(cd,-54,64,-46,44,-16,34,16,34,46,44,54,64);poly(ca,-46,64,-40,47,-14,37,14,37,40,47,46,64);if((gear.body||0)>1){ell(-41,52,13,11,ca);ell(41,52,13,11,ca);line(cd,2,-52,55,-32,55);line(cd,2,32,55,52,55)}
  drawRareChest(gear);poly(sd,-11,20,11,20,13,40,0,46,-13,40);
  g.translate(0,b);
  ell(-29,-2,5,8,sd);ell(29,-2,5,8,sd);poly(sk,-28,-22,-28,8,-18,26,-7,33,7,33,18,26,28,8,28,-22,18,-36,-18,-36);poly('rgba(0,0,0,.07)',-28,-22,-28,8,-18,26,-7,33,-14,10,-18,-20);
  // eyes and brows
  for(const d of[-1,1]){const X=d*12.5,Y=-4,ry=[6.4,4.6,4.4,3.4][l.eye];
    if(blink)line('#3a241a',1.8,X-7,Y,X+7,Y);
    else{ell(X,Y,7.4,ry,'#fbf8f0');ell(X+Math.sin(tick*.017)*1.3,Y,ry*.8,ry*.86,e);ell(X+Math.sin(tick*.017)*1.3,Y,ry*.38,ry*.42,'#140c0a');circ(X+1.8,Y-1.8,1.3,'#fff');line('#3a241a',1.7,X-7.6,Y-(l.eye===2?d*-1.5:0)-ry*.35,X,Y-ry-.4,X+7.6,Y-(l.eye===2?d*1.5:0)-ry*.35);if(l.eye===3)poly(sk,X-8,Y-5,X+8,Y-5,X+8,Y-1.4,X-8,Y-1.4)}
    const w=l.eye===2?3.4:l.eye===1?-.6:0;line(l.hair===7&&l.hc===5?'#8a7a70':h,2.8,X-d*7,Y-10+w,X+d*7.5,Y-12-w*.4)}
  line(sd,2,1,-1,3.4,9,-1.6,10);line('#8a4038',2,-6.5,19,0,20.4,6.5,18.6);
  if(l.mark===1)for(const [a,q] of[[-19,6],[-15,9],[-11,6.4],[11,6.4],[15,9],[19,6]])circ(a,q,1.1,sd);
  if(l.mark===2){line('#b0525a',2.2,12,8,22,17);line('#b0525a',1.2,14,14,18,10)}if(l.mark===3){line('#b0525a',2.2,15,-20,11,12);line('#b0525a',1.2,10,-15,18,-13)}if(l.mark===4){poly('#b8302c',-25,3,-6,6,-7,10,-25,8);poly('#b8302c',25,3,6,6,7,10,25,8)}
  if(l.beard===1){g.globalAlpha=.28;poly(l.hc===5?'#8a8078':h,-26,8,-18,26,-7,33,7,33,18,26,26,8,14,15,-14,15);g.globalAlpha=1}
  if(l.beard===2||l.beard>2)poly(h,-12,17.4,-4,13.4,0,14.6,4,13.4,12,17.4,5,17,0,16.6,-5,17);
  if(l.beard>2){const q=l.beard===4?58:38;poly(h,-28,2,-26,14,-18,30,-6,q,6,q,18,30,26,14,28,2,20,13,11,16,9,23,-9,23,-11,16,-20,13);line('rgba(0,0,0,.18)',1.4,-6,28,-3,q-6);line('rgba(0,0,0,.18)',1.4,6,28,3,q-6)}
  // hair in front
  if(l.hair===0){poly(h,-31,-8,-34,-30,-22,-46,2,-50,22,-46,33,-28,30,-10,26,-24,14,-20,6,-29,-4,-19,-13,-28,-20,-17,-26,-22);poly(h,-22,-44,-30,-54,-8,-50,2,-60,12,-49,28,-52,24,-40)}
  else if(l.hair===1)poly(h,-30,-10,-32,-30,-20,-45,4,-48,24,-43,32,-28,30,-10,26,-25,8,-31,-12,-27,-25,-24);
  else if(l.hair===2||l.hair===3||l.hair===6)poly(h,-31,0,-34,-28,-22,-45,0,-49,22,-45,34,-28,31,0,27,-20,12,-33,0,-36,-14,-30,-26,-16);
  else if(l.hair===4){for(let i=0;i<13;i++){const a=Math.PI*(1.04+i/12*.92+(i%2?.02:0));ell(Math.cos(a)*30,-14+Math.sin(a)*29,10,10,h)}for(let i=0;i<5;i++)ell(-20+i*10,-33+Math.abs(i-2)*1.6,8,7,h);for(let i=0;i<4;i++)circ(-16+i*11,-39,2.2,'rgba(255,255,255,.12)')}
  else if(l.hair===5){poly(h,-33,4,-35,-28,-22,-46,0,-50,22,-46,35,-28,33,4,28,2,27,-17,-27,-17,-28,2);line('rgba(0,0,0,.15)',1.4,-10,-46,-13,-19);line('rgba(0,0,0,.15)',1.4,10,-46,13,-19)}
  else{g.globalAlpha=.3;poly(h,-28,-16,-28,-26,-18,-38,0,-41,18,-38,28,-26,28,-16,18,-30,-18,-30);g.globalAlpha=1}
  if(l.hair!==7&&l.hair!==4)line('rgba(255,255,255,.14)',2.4,-17,-39,2,-43);
  if(gear.cls==='prince')poly('#e6c15a',-27,-30,-29,-50,-15,-40,0,-56,15,-40,29,-50,27,-30);
  drawRareFace(gear,l.bare);g.restore();
}
