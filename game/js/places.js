'use strict';
// ───────── Places of the Arena, words before a fight, mocking and the score that is never forgotten ─────────
// Everything a place does follows from the time of the fight (A.t), so that a friend on another computer sees the same.
// stage: added to arenaStage. planks: [x, width] of the parts that fall. burn, dark: what happens there
const PLACES={
  old:{n:'The Old Arena',d:'Solid ground, loud people, no surprises.',stage:{stands:true}},
  bridge:{n:'Musashi’s Bridge',d:'The planks break again and again. The water costs two hearts.',stage:{theme:'bridge',ground:[[-120,150],[250,390],[490,W+120]],plats:[[25,242,100],[265,188,110],[515,242,100]],planks:[[150,100],[390,100]]}},
  burn:{n:'The Burning Village',d:'Fire comes from both sides. Stay in the middle.',stage:{theme:'fire',burn:true,plats:[[70,242,110],[250,192,140],[460,242,110]]}},
  hall:{n:'The Count’s Hall',d:'From time to time the candles go out.',stage:{theme:'hall',dark:true,plats:[[50,236,90],[225,190,190],[500,236,90]]}},
  lake:{n:'The Frozen Lake',d:'Nobody stops where they want to.',stage:{theme:'ice',ice:true,plats:[[100,236,90],[275,180,90],[450,236,90]]}}
};
TH.hall={...TH.castle,sky:['#0b0a18','#1f1636','#4a2250'],moon:'#e8e2f0',far:'#1d1732',mid:'#171128',near:'#100b1c',top:'#6a2436',soil:'#352c42',soil2:'#28203a',plat:'#54465f'}; // a red carpet on dark stone
const PLACE_IDS=Object.keys(PLACES),SURPRISE=PLACE_IDS.length;
const placeOf=i=>PLACE_IDS[i]||pickOf(Math.random,PLACE_IDS); // the last card is a surprise

// ── The bridge
const PLANK_T=1020,planksShake=t=>t%PLANK_T>=620&&t%PLANK_T<720,planksGone=t=>t%PLANK_T>=720;
function placePlats(){ // the same on both computers
  if(!L.planks)return;const has=plats.some(p=>p.plank),gone=planksGone(A.t);
  if(has&&gone)plats=plats.filter(p=>!p.plank);else if(!has&&!gone)for(const [x,w] of L.planks)plats.push({x,y:GY,w,gr:true,plank:true});
}
// ── The fire: how far it has come from each side. Every time it comes a little closer
const FIRE_T=1800;
function fireAt(t){const n=t/FIRE_T|0,q=t%FIRE_T,m=Math.min(215,150+22*n);return q<600?0:q<1080?m*(q-600)/480:q<1500?m:q<1740?m*(1-(q-1500)/240):0}
const inFire=(x,room=0)=>{const w=fireAt(A.t);return w>4&&(x<w+room||x>W-w-room)};
const dangerAt=x=>!!(L.burn&&A&&inFire(x,30));
// ── The dark: 0 is light, 1 is night
const DARK_T=1500;
function darkAt(t){const q=t%DARK_T;return q<900?0:q<960?((q>>3)%2?.45:0):q<1290?Math.min(1,(q-960)/20):q<1320?1-(q-1290)/30:0}

// One frame of a place, only where the fight is counted
function placeStep(){
  const t=A.t;
  if(L.planks){
    const q=t%PLANK_T;if(q===620)text(W/2,150,'The planks are cracking!','#ffb04a');
    if(planksShake(t)&&q%14===0){sfx.dice();for(const [x,w] of L.planks)burst(x+rnd(8,w-8),GY+4,3,['#a8764a','#6b4526'],1.6)}
    if(q===720){shake=9;sfx.boom();for(const [x,w] of L.planks)for(let i=0;i<5;i++)burst(x+w*(i+.5)/5,GY+8,5,['#a8764a','#6b4526','#d8a56a'],3)}
    if(q===0&&t)sfx.clang();
    placePlats();
    for(const e of ens)if(!e.boss&&!e.pl&&!e.gone&&e.y>H-6){e.gone=true;splash(e.x)} // no points for those who fell by themselves
  }
  if(L.burn){
    const q=t%FIRE_T;if(q===540){text(W/2,150,'The fire is coming!','#ff8a3a');sfx.fire()}if(q>600&&q<1500&&q%50===0)noise(.3,.08,500);
    for(const p of alive())if(p.inv<=0&&p.y>GY-95&&inFire(p.x)){hurtPlayer(p);if(!p.dead)p.vx=(p.x<W/2?1:-1)*4.5;burst(p.x,p.y-10,10,['#ff8a2a','#ffd96b'],3)}
  }
  if(L.dark){const q=t%DARK_T;if(q===900)text(W/2,150,'The candles flicker...','#c9b8ff');if(q===960)tone(110,.9,'sine',.3,55);if(q===1290)tone(330,.4,'triangle',.12,660)}
}
function splash(x){sfx.hit();burst(x,336,16,['#8fc8e0','#4a7a9a','#dff2fa'],4)}

// ── How the places look. cam is always 0 in the Arena
function drawPlank(p){
  const s=A&&planksShake(A.t)?Math.sin(tick*1.7)*1.6:0,n=p.w/10;
  for(let i=0;i<n;i++){const y=p.y+(s?s*(i%2?1:-1):0);rect(p.x+i*10+.5,y,9,8,i%3?'#8a5f38':'#7a5230');rect(p.x+i*10+.5,y,9,1.6,'rgba(255,255,255,.25)')}
  if(s)for(let i=0;i<3;i++)line('#2a1a10',1.2,p.x+16+i*32,p.y,p.x+20+i*32,p.y+7);
}
function drawPlaceBack(){
  for(const [x,w] of L.planks||[]){for(const k of[x+w*.25,x+w*.5,x+w*.75]){rect(k-3,GY+8,6,60,'#4a3020');rect(k-3,GY+8,2,60,'rgba(255,255,255,.12)')}
    line('#c9a86a',1.4,x,GY-26,x+w/2,GY-18,x+w,GY-26);for(const k of[x,x+w]){rect(k-2.5,GY-30,5,30,'#5a3a22');circ(k,GY-31,3.4,'#8a5f38')}}
  if(L.dark){const d=A?darkAt(A.t):0;for(const [x,y] of[[30,150],[170,120],[W-170,120],[W-30,150]]){line('#8a6a3a',1.4,x,0,x,y-8);rect(x-13,y-8,26,3,'#c89a3c');for(const k of[-10,0,10]){rect(x+k-1.4,y-16,2.8,8,'#efe6d2');if(d<.5){circ(x+k,y-19+Math.sin(tick*.3+k),2.2,'#ffd96b');circ(x+k,y-19,7,'rgba(255,200,90,.14)')}}}}
}
function drawPlaceFront(){
  if(L.burn&&A){const w=fireAt(A.t);if(w>4)for(const s of[0,1]){
    const at=x=>s?W-x:x;g.globalAlpha=.28;rect(s?W-w:0,GY-96,w,96,'#ff5a1a');g.globalAlpha=1;
    for(let x=0;x<w;x+=13){const h=60+hash(x+s*50)*46+Math.sin(tick*.21+x*1.3)*13,k=at(x),j=Math.sin(tick*.16+x)*4;poly('rgba(255,90,20,.85)',k-10,GY+2,k-7,GY-h*.45,k+j,GY-h,k+8,GY-h*.4,k+10,GY+2);poly('rgba(255,190,60,.9)',k-5,GY+2,k-3,GY-h*.28,k+j*.6,GY-h*.62,k+4,GY-h*.25,k+5,GY+2)}
    const e=at(w);line('rgba(255,235,150,.8)',2,e,GY,e+Math.sin(tick*.3)*3,GY-50)}}
  if(L.dark&&A){const d=darkAt(A.t);if(d>0){const p=me(),x=p.x,y=p.y-20,gr=g.createRadialGradient(x,y,26,x,y,86);gr.addColorStop(0,'rgba(4,2,10,0)');gr.addColorStop(1,`rgba(4,2,10,${.965*d})`);g.fillStyle=gr;g.fillRect(-40,-40,W+80,H+80);
    for(const e of ens)if(!e.pl&&!e.hidden&&!e.gone&&d>.6){circ(e.x+e.face*3-2,e.y-e.h*.85,1.2,'#ff4a3a');circ(e.x+e.face*3+2,e.y-e.h*.85,1.2,'#ff4a3a')} // only the eyes of the monsters
    for(const q of G.ps)if(q!==p&&!q.dead&&!q.out&&q.atk&&d>.6)line('rgba(255,255,255,.85)',1.6,q.x+q.face*8,q.y-24,q.x+q.face*34,q.y-14)}} // a strike glints
}
// Cards to choose a place
function drawPlace(id,x,y,s){
  const l=L,p=plats,a=A;g.save();g.beginPath();g.rect(x,y,W*s,H*s);g.clip();g.translate(x,y);g.scale(s,s);
  try{A=null;L=arenaStage(id);plats=L.ground.map(q=>({x:q[0],y:GY,w:q[1]-q[0],gr:true})).concat((L.planks||[]).map(q=>({x:q[0],y:GY,w:q[1],gr:true,plank:true})),L.plats.map(q=>({x:q[0],y:q[1],w:q[2]})));
    drawBG(L.theme,0);if(L.stands)drawStands();drawWorld();drawPlaceBack();if(L.burn){A={t:1200};drawPlaceFront()}}finally{L=l;plats=p;A=a;g.restore()}
}
function placeGrid(at){
  for(let i=0;i<=SURPRISE;i++){const x=W/2+(i%3-1)*196,y=54+(i/3|0)*128,on=i===at,id=PLACE_IDS[i];panel(x-94,y,188,122,on?'#ffd96b':'#4a4452');
    if(id)drawPlace(id,x-86,y+7,172/W);else{rect(x-86,y+7,172,97,'#17111f');txt('?',x,y+76,58,on?'#ffd96b':'#5d5962')}
    if(!on){g.globalAlpha=.35;rect(x-86,y+7,172,97,'#000');g.globalAlpha=1}txt(id?PLACES[id].n:'Surprise me',x,y+116,11,on?'#ffd96b':'#bdb6a8')}
  txt(at<SURPRISE?PLACES[PLACE_IDS[at]].d:'Somebody else decides. Every time.',W/2,324,12,'#f3eee2');
}
function placeKeys(i){
  const n=SURPRISE+1,o=i;if(LEFT())i=(i+n-1)%n;if(RIGHT())i=(i+1)%n;if(UP()||DOWN())i=(i+3)%n;if(i!==o)sfx.menu();return i;
}

// ── Words before a fight: [[who, words], [who, words]]
function introLines(ids,n){
  const [a,b]=ids;if(a===b)return[[n%2,SAME[0]],[1-n%2,SAME[1]]];
  if(PAIRS[a+'|'+b])return[[0,PAIRS[a+'|'+b][0]],[1,PAIRS[a+'|'+b][1]]];if(PAIRS[b+'|'+a])return[[1,PAIRS[b+'|'+a][0]],[0,PAIRS[b+'|'+a][1]]];
  const i=n%2;return[[i,SAY[ids[i]].a],[1-i,SAY[ids[1-i]].b]];
}
const INTRO=300;
function introStep(){
  tick++;music(false);const rc=G.ps[1]&&G.ps[1].rc,go=OK()||rc&&(rc.hit.Enter||rc.hit.Space);
  if(A.intro===INTRO-10||A.intro===INTRO/2)sfx.blip();
  if(go&&A.intro<INTRO-20)A.intro=A.intro>INTRO/2?INTRO/2+1:1;
  if(--A.intro<=0){A.intro=0;text(W/2,120,'FIGHT!','#ffd96b');sfx.roar()}
}
// What a boss who is also a fighter says to the hero
function bossLine(t,p){const id=t.replace('_b','');if(!SAY[id])return'';const a=PAIRS[id+'|'+p.id],b=PAIRS[p.id+'|'+id];return a?a[0]:b?b[1]:SAY[id].a}
function bubble(x,y,s,c='#ffd96b'){
  const l=wrap(s,190,11.5,true);let w=0;for(const q of l)w=Math.max(w,g.measureText(q).width);w+=20;const h=l.length*15+9,X=clamp(x,w/2+6,W-w/2-6),Y=Math.max(y,h+34);
  rect(X-w/2,Y-h,w,h,'rgba(250,244,226,.96)');poly('rgba(250,244,226,.96)',clamp(x-6,X-w/2+4,X+w/2-16),Y-.5,clamp(x+6,X-w/2+16,X+w/2-4),Y-.5,x,Y+9);g.strokeStyle=c;g.lineWidth=1.6;g.strokeRect(X-w/2+2,Y-h+2,w-4,h-4);
  g.font='bold 11.5px Georgia,"Times New Roman",serif';g.textAlign='center';g.fillStyle='#2a1c18';l.forEach((q,i)=>g.fillText(q,X,Y-h+17+i*15));
}
function drawWords(){
  if(A.intro>0){
    const l=introLines(G.ps.map(p=>p.id),A.n||0),[i,s]=l[A.intro>INTRO/2?0:1],p=G.ps[i],k=INTRO-A.intro,n=G.ps.map(p=>FIGHTERS[p.id].s||FIGHTERS[p.id].n);
    rect(0,58,W,40,'rgba(8,5,12,.72)');txt(n[0],W/2-26,85,20,'#ffd96b','right');txt('VS',W/2,84,13,'#e2485a');txt(n[1],W/2+26,85,20,'#ffd96b','left');
    if(k>8&&(k<INTRO/2||k>INTRO/2+6))bubble(p.x,p.y-74,s);txt('Enter: skip',W-12,H-9,9.5,'#bdb6a8','right',false);return}
  if(boss&&bossIntro>0&&A.bl)bubble(boss.x,boss.y-boss.h-16,A.bl,'#e2485a');
  if(A.sl&&A.t<170&&G.ps[0]&&!G.ps[0].dead&&!G.ps[0].taunt)bubble(G.ps[0].x,G.ps[0].y-60,A.sl);
  for(const p of G.ps)if(p.taunt>0&&!p.dead&&!p.out)bubble(p.x,p.y-(G.ps.length>1?74:62),SAY[p.id].t[(p.tn||0)%2],p===me()?'#ffd96b':FRIEND);
}

// ── Mocking: a second without defence. Whoever is left alone gets angrier, whoever is hit gets nothing
const TAUNT=62,TAUNT_REST=200,TAUNT_RAGE=22;
function startTaunt(p){
  if(!L.arena||p.taunt>0||p.dead||p.out||p.stun>0||!p.on||p.atk||p.bats>0)return;
  if(p.tcd>0){text(p.x,p.y-46,'Not again so soon','#ccc');return}
  if(p.inv>45)return; // nobody can mock from behind a holy light
  p.taunt=TAUNT;p.inv=0;p.tn=(p.tn||0)+1;p.buf=null;p.vx=0;[523,440,523,392].forEach((f,i)=>tone(f*(1+i*.02),.09+i*.03,'triangle',.12,f*.8));
}
function tauntStep(p){if(--p.taunt>0)return;p.taunt=0;p.tcd=TAUNT_REST;p.rage=Math.min(100,p.rage+TAUNT_RAGE);text(p.x,p.y-50,'The crowd laughs!  +rage','#ffb04a');sfx.pick();burst(p.x,p.y-24,10,['#ffb03a','#ffd96b'],2.4)}
function tauntBroken(p){p.taunt=0;p.tcd=TAUNT_REST;text(p.x,p.y-62,'Not so funny now!','#ff8a8a');for(let i=0;i<3;i++)burst(p.x+rnd(-8,8),p.y-26,5,['#d8303f','#ff6a4a'],2.6)} // tomatoes

// ── The score that is never forgotten: one row for every friend, by name
// {n: name, w: won, l: lost, vs: [[my fighter, his fighter, won, lost], ...]}
const duels=()=>{const l=store.get('duels');return Array.isArray(l)?l:[]};
const rival=n=>duels().find(q=>q.n===n)||{n,w:0,l:0,vs:[]};
function keepDuel(n,mine,his,won){
  const l=duels(),r=l.find(q=>q.n===n)||{n,w:0,l:0,vs:[]};won?r.w++:r.l++;let v=r.vs.find(q=>q[0]===mine&&q[1]===his);if(!v)r.vs.push(v=[mine,his,0,0]);v[won?2:3]++;
  store.set('duels',[r,...l.filter(q=>q!==r)].slice(0,40)); // whoever played last comes first
}
const shortName=id=>id==='own'?'Own hero':FIGHTERS[id]?FIGHTERS[id].s||FIGHTERS[id].n:'?';
function openRivals(){ui.riv={i:0,l:duels()};setState('rivals')}
SCREENS.rivals={
  step(){tick++;const u=ui.riv,n=u.l.length;if(ESC()||OK()&&stateT>5){sfx.menu();openArenaMode();return}if(n){const o=u.i;if(UP())u.i=(u.i+n-1)%n;if(DOWN())u.i=(u.i+1)%n;if(o!==u.i)sfx.menu()}},
  draw(){
    const u=ui.riv,l=u.l;menuBack(.66);txt('DUEL RECORDS',W/2,46,28,'#f0d48a');
    if(!l.length){txt('No duels yet.',W/2,160,16,'#f3eee2');txt('Host a LAN game, choose Duel, and settle it with a friend.',W/2,186,12.5,'#d9cfae','center',false)}
    else{
      const from=clamp(u.i-4,0,Math.max(0,l.length-9));panel(24,64,250,248,'#4a4452');l.slice(from,from+9).forEach((r,k)=>{const on=from+k===u.i,y=90+k*25,c=on?'#ffd96b':'#bdb6a8';if(on)rect(32,y-16,234,22,'rgba(255,217,107,.1)');txt(r.n,44,y,13.5,c,'left');txt(r.w+' : '+r.l,256,y,13.5,c,'right')});
      const r=l[u.i];panel(286,64,330,248,'#ffd96b');txt('You  '+r.w+' : '+r.l+'  '+r.n,451,94,19,'#ffd96b');txt(r.w>r.l?'You are ahead.':r.w<r.l?r.n+' is ahead. For now.':'Nobody is better. Yet.',451,112,11.5,'#d9cfae','center',false);
      txt('Your fighter against theirs',451,136,11,'#f0d48a');r.vs.slice().sort((a,b)=>b[2]+b[3]-a[2]-a[3]||b[2]-a[2]).slice(0,7).forEach((v,k)=>{const y=158+k*20;txt(shortName(v[0]),406,y,11.5,'#f3eee2','right');txt('vs',420,y,9.5,'#8d8790');txt(shortName(v[1]),434,y,11.5,'#f3eee2','left');txt(v[2]+' : '+v[3],600,y,12,v[2]>v[3]?'#9dff8a':v[2]<v[3]?'#ff8a8a':'#d8d2c4','right')});
    }
    txt((l.length>1?'Up / Down: friend     ':'')+'Esc: back',W/2,338,11.5,'#bdb6a8');
  }
};
