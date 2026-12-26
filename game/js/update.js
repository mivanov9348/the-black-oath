'use strict';
// ───────────────────────── One frame of play ─────────────────────────
const say=(id,done)=>{ // plays a dialogue once per game
  if(!id||G.seen[id]){done&&done();return}
  G.seen[id]=1;startTalk(TALK[id],done);
};
function pickUp(it,p){
  const note=(s,c)=>text(it.x,it.y-12,s,c);
  if(it.k==='coin'){gain(p,Math.round(it.v*(1+.5*rel(p,'coin'))));sfx.coin();return}
  sfx.pick();G.score+=50;
  if(it.k==='thing'){G.found++;const n=L.items.filter(q=>q[0]==='thing').length;note(L.find.n+': '+G.found+' of '+n,'#ffe9a8')}
  else if(it.k==='heart'){if(p.hearts<p.maxH){p.hearts++;note('+1 heart','#ff8a8a')}else{gain(p,5);note('+5 gold','#ffd24a')}}
  else if(it.k==='purse'){gain(p,20);note('+20 gold','#ffd24a')}
  else if(it.k==='potion'){p.potions++;note('Healing potion (U)','#ff8aa8')}
  else if(it.k==='letter'){G.letters.push(it.id);saveLetters();openLetter(it.id,()=>setState('play'))}
  else if(it.k==='life'){p.lives++;note('+1 life','#ffe9a8')}
  else if(it.k==='charm'){p.maxH=Math.min(MAX_HEARTS+(p.vit||0),p.maxH+1);p.hearts=p.maxH;note('+1 heart, forever','#ff8a8a')}
  else if(isArmor(it.k))giveArmor(p,it.k.slice(0,-1),+it.k.slice(-1),it);
  else if(BOWS[it.k]){const w=BOWS[it.k];giveBow(p,it.k,w.ar);note(w.n+': '+w.ar+' arrows (T)',w.c)}
  else giveSword(p,+it.k[1],it);
}
function giveSword(p,n,it=p){
  if(n>p.mel){p.mel=n;shake=5;burst(it.x,it.y,24,[SW[n].c,'#fff'],4);text(it.x,it.y-12,'New weapon: '+SW[n].n,SW[n].c)}else{gain(p,30);text(it.x,it.y-12,'You have a better one: +30 gold','#ffd24a')}
}
function giveArmor(p,s,n,it=p){
  if(n>p[s]){p[s]=n;if(s==='body')p.arm=n+(p.plate||0);shake=3;burst(it.x,it.y,20,['#cdd6e0','#fff'],3.5);text(it.x,it.y-12,'You put on: '+ARMOR[s].n[n],'#dfe6ee')}
  else{gain(p,15);text(it.x,it.y-12,'You have a better one: +15 gold','#ffd24a')}
}
function saveLetters(){meta.letters=Math.max(meta.letters,G.letters.length);checkUnlocks();checkBlades();const s=store.get('save');if(s&&G.camp!=='run'&&!G.replay){s.letters=G.letters;store.set('save',s)}} // letters stay found after a retry
function finishBoss(){
  const b=L.bosses[G.bi],p=G.ps[0];
  if(b.give)giveSword(p,+b.give[1]);if(b.learn)p[b.learn]=1;
  const next=()=>{
    G.bi++;clearT=0;boss=null;
    if(G.bi<L.bosses.length)setState('play');
    else if(L.ending&&!G.replay){levelDone();openClear(openChoice)}
    else nextStage();
  };
  say(b.after,()=>b.choice&&!G.flags[b.choice.flag]?decide(b.choice,next):b.more?say(b.more(),next):next());
}
function nearNpc(){const p=G.ps[0];if(!p||!p.on||p.dead)return null;return npcs.find(n=>Math.abs(n.x-p.x)<30&&Math.abs(n.y-p.y)<30)||null}
function nearDoor(){const p=G.ps[0];if(!p||!p.on||p.dead||boss||clearT)return null;return doors.find(d=>d.open&&!d.used&&Math.abs(d.x-p.x)<22&&Math.abs(d.y-p.y)<12)||null}
function nearRelic(){const p=G.ps[0];if(!p||!p.on||p.dead)return null;return items.find(i=>i.k==='relic'&&!i.got&&Math.abs(i.x-p.x)<26)||null}
// ── Secret rooms. The level waits outside while the hero is in the room.
function enterRoom(d){
  if(!d.used&&G.tally)G.tally.doorsOn++;d.used=true;const p=G.ps[0];if(ME&&!ME.rooms[L.id]){ME.rooms[L.id]=1;gainXp(50+ME.lv*10);checkBlades()}
  stash={L,plats,ens,shots:[],bad:[],items,npcs,boss,cam,queue,spawnT,doors,stains,x:d.x,y:d.y};
  L={id:L.id,name:L.name,theme:L.theme==='home'?'castle':L.theme,town:true,room:d.kind,len:W};plats=[{x:0,y:GY,w:W+100,gr:true}];
  ens=[];shots=[];bad=[];parts=[];texts=[];items=[];npcs=[];doors=[];stains=[];boss=null;cam=0;p.x=60;p.y=GY;p.vx=p.vy=0;
  const R=ROOMS[d.kind];if(R.theme)L.theme=R.theme;R.fill(d);sfx.pick();text(W/2,90,R.n,'#f0d48a');
}
function leaveRoom(){
  const p=G.ps[0],s=stash;stash=null;({L,plats,ens,shots,bad,items,npcs,boss,cam,queue,spawnT,doors,stains}=s);
  parts=[];texts=[];Object.assign(p,{x:s.x,y:s.y,vx:0,vy:0,on:true});p.inv=Math.max(p.inv,60);
}
const ROOMS={
  loot:{n:'A forgotten cellar',fill(d){(d.loot||[]).forEach((k,i,a)=>items.push({k,x:W/2+(i-(a.length-1)/2)*80,y:270}))}},
  treasure:{n:'Treasure room: choose one',fill(){relicChoices(3).forEach((id,i)=>items.push({k:'relic',id,x:210+i*110,y:262}))}},
  curse:{n:'Cursed altar: every relic costs one heart',fill(){relicChoices(2).forEach((id,i)=>items.push({k:'relic',id,cost:1,x:260+i*130,y:262}))}},
  dice:{n:'Someone lives down here',fill(){npcs=[npcAt(['finn_cellar',330])]}},
  // the lives that the hero has lived, in the last story
  life_prince:{n:'The life of the Prince',theme:'dawn',fill(){npcs=[npcAt(['gate_prince',330])];items.push({k:'heart',x:450,y:270})}},
  life_black:{n:'The life of the Black King',theme:'throne',fill(){npcs=[npcAt(['gate_black',330])];items.push({k:'heart',x:450,y:270})}},
  life_rebel:{n:'The life of the Rebel',theme:'ice',fill(){npcs=[npcAt(['gate_rebel',330])];items.push({k:'heart',x:450,y:270})}}
};
function takeRelic(it){
  const p=G.ps[0];if(it.cost){if(p.maxH<=it.cost){text(p.x,p.y-46,'You have no heart to spare','#ff8a8a');return}p.maxH-=it.cost;p.hearts=Math.min(p.hearts,p.maxH);bleed(p.x,p.y-20,0,20)}
  items=items.filter(i=>i.k!=='relic');addRelic(p,it.id);
}
function addRelic(p,id){p.relics.push(id);addStat('relics');const r=RELICS[id];if(r.take)r.take(p);sfx.pick();shake=5;burst(p.x,p.y-20,26,[r.c,'#fff'],4);text(p.x,p.y-50,r.n+'!',r.c)}
// ── The falcon hunts beside the Prince
const hasFalcon=p=>p.cls==='prince'||rel(p,'falcon')>0;
function updFalcon(p){
  const f=p.fal=p.fal&&Math.abs(p.fal.x-p.x)<W?p.fal:{x:p.x-30,y:p.y-60,cd:60,vx:0};let tx=p.x-p.face*26,ty=p.y-62+Math.sin(tick*.07)*6;
  if(f.cd>0)f.cd--;
  if(!f.e&&f.cd<=0&&!bossIntro)f.e=ens.filter(e=>!e.gone&&!e.hidden&&!own(e)&&onScreen(e)).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
  if(f.e){const e=f.e;if(e.gone||e.hidden)f.e=null;else{tx=e.x;ty=e.y-e.h*.7;if(Math.hypot(f.x-tx,f.y-ty)<14){damage(e,bladeDmg(p)*(.8+.4*rel(p,'falcon')),'fire',Math.sign(tx-p.x)||1,0);f.e=null;f.cd=L.arena&&A.duel?500:170}}}
  const q=f.e?.16:.09;f.vx=(tx-f.x)*q;f.x+=f.vx;f.y+=(ty-f.y)*q;
}

function updPlay(){
  if(L.arena&&A.intro>0){introStep();return}
  if(freeze>0){freeze--;frozen=true;return}
  if(slowT>0&&slowT--%3){frozen=true;return} // the last blow of a big fight is seen slowly
  tick++;music(!!boss&&!clearT);G.lt++;addStat('t');if(tick%1800===0&&G.stats)saveStats();
  const p=G.ps[0];
  for(const q of G.ps){
    actor=q;updPlayer(q);if(hasFalcon(q)&&!q.dead&&!q.out&&!L.town)updFalcon(q);
    for(const s of shots)if(!s.by)s.by=q; // whose arrow it is
  }
  updAllies(p);mateStep(p);namesStep(p);if(!L.arena)gravesStep(p);actor=null;
  if(!p.dead&&!p.out){let t=clamp(p.x-W*.42,0,L.len-W);
    if(L.find)for(const i of items)if(i.k==='thing'){t=Math.min(t,i.x-70);if(p.x>cam+W-40&&tick%110===0&&i.x<cam+W)text(i.x,i.y-26,'Do not forget this!','#ffe9a8')} // nothing is left behind
    if(L.town)cam+=(t-cam)*.12;else if(t>cam)cam+=Math.min((t-cam)*.12,4)}
  if(L.props)wildStep(p);
  if(hit.Enter){if(nearCaptive()){freeCaptive();return}const q=nearGuest();if(q){wakeGuest(q);return}const n=nearNpc();if(n){talkTo(n);return}const d=nearDoor();if(d){enterRoom(d);return}const r=nearRelic();if(r){takeRelic(r);return}}
  if(L.arena)updArena(p);
  else if(L.town){if(p.x>L.len-46){L.room?leaveRoom():nextStage();return}}
  else{
    for(const t of L.talks||[])if(p.x>t[0]&&p.on&&!G.seen[t[1]]){const c=t[2];say(t[1],()=>c&&!G.flags[c.flag]?decide(c,()=>{if(c.flag==='song'&&G.flags.song==='yes'){for(const d of doors)if(d.kind==='samodiva'){d.used=true;if(G.tally)G.tally.doorsOn++}setState('play');enterRoom({x:G.ps[0].x,y:G.ps[0].y,kind:'samodiva',used:true})}else setState('play')}):setState('play'));return}
    if(!L.bosses.length&&p.x>L.len-50){nextStage();return}
    if(cam>L.len-W-1&&!boss&&!clearT&&L.bosses.length){
      const B=L.bosses[G.bi],t=B.t;cam=L.len-W;boss=spawn(t,L.len-90,EN[t].fly?60:80);boss.boss=true;if(B.hp)boss.hp=boss.max=B.hp*foeScale();boss.name=B.name;boss.tm=60;bossIntro=110;G.bowT=300;sfx.roar();if(G.tally)G.tally.foes-=queue.filter(q=>q.star).length;queue=[];
    }
    if(bossIntro>0){
      bossIntro--;if(EN[boss.t].fly)boss.y+=((BOSS_Y[boss.t]||150)-boss.y)*.04;
      const b=L.bosses[G.bi];if(bossIntro===30&&b.before&&!G.seen[b.before]){say(b.before,()=>b.offer&&!G.flags[b.offer.flag]?decide(b.offer,()=>setState('play')):setState('play'));return}
      if(bossIntro===30&&b.offer&&!G.flags[b.offer.flag]){decide(b.offer,()=>setState('play'));return}
    }
    while(queue.length&&queue[0].x<cam+W+30){const q=queue.shift(),e=spawn(q.t,q.x,q.y);if(q.o)e[q.o]=1;if(q.star)e.star=1}
    if(!boss&&--spawnT<=0){spawnT=rnd(230,340)/pace()|0;const r=L.roam||['skel','skel','wolf'];if(r.length&&ens.length<4&&groundAt(cam+W+20))spawn(r[Math.random()*r.length|0],cam+W+20,GY)}
    // a new bow drops now and then during boss fights
    if(boss&&!clearT&&!bossIntro&&++G.bowT>720){G.bowT=0;if(!p.ar&&!items.some(i=>BOWS[i.k]))items.push({k:L.bow||'bow',x:rnd(cam+120,cam+W-120),y:GY-26})}
  }
  for(const e of ens.slice())if(!e.gone)updEnemy(e);
  bladeStep();
  // contact
  for(const p of alive()){
    const b=pbox(p);
    for(const e of ens){if(e.gone||e.pl||e.hidden||e.calm||e.stun>0||e.st==='land'||(e.boss&&bossIntro>0))continue;const q=ebox(e),m=e.boss?6:3;
      if(b.x1>q.x0+m&&b.x0<q.x1-m&&b.y1>q.y0+m&&b.y0<q.y1-m)hurtPlayer(p,false,e)}
    for(const it of items){
      if(it.fall&&it.age>25&&Math.abs(it.x-p.x)<60&&Math.abs(it.y-p.y)<50){it.x+=Math.sign(p.x-it.x)*3;it.y+=(p.y-8-it.y)*.15}
      if(!it.got&&it.k!=='relic'&&!(it.age<12)&&Math.abs(it.x-p.x)<18&&it.y>p.y-46&&it.y<p.y+8){it.got=1;pickUp(it,p)}
    }
  }
  for(const it of items)if(it.fall){it.age++;phys(it);if(it.on)it.vx*=.8;if(it.y>H+20)it.got=1}
  updProjectiles();updParts();
  shots=shots.filter(s=>!s.dead);bad=bad.filter(s=>!s.dead);ens=ens.filter(e=>!e.gone);items=items.filter(i=>!i.got);
  if(shake>0)shake*=.88;if(shake<.3)shake=0;
  if(state!=='play')return;
  if(clearT&&++clearT>170&&!p.dead){finishBoss();return}
  if(L.arena?A.duel?G.ps.some(q=>q.out):G.ps.every(q=>q.out):p.out){saveBest();L.arena?arenaEnd():G.camp==='run'?loseRun():setState('over')}
}
// Blood, sparks and flying words
function updParts(){
  updBodies();
  for(const q of parts){const y=q.y;q.vy+=q.g;q.x+=q.vx;q.y+=q.vy;q.t--;
    if(q.b&&q.vy>0)for(const w of plats)if(y<=w.y&&q.y>=w.y&&q.x>w.x&&q.x<w.x+w.w){q.t=0;stain(q.x,w.y,q.r,q.c);break}}
  for(const q of texts){q.y-=.45;q.t--}
  parts=parts.filter(q=>q.t>0);if(parts.length>600)parts.splice(0,parts.length-600);
  texts=texts.filter(q=>q.t>0);
}
function updProjectiles(){
  for(const s of shots){
    actor=s.by||null;s.vy+=s.g;s.x+=s.vx;s.y+=s.vy;
    if(s.upd){s.t--;s.upd(s);if(s.t<=0)s.dead=1;continue} // moves and strikes by its own rules
    if(--s.t<=0||s.x<cam-20||s.x>cam+W+20||s.y<-30||s.y>H+20){s.dead=1;continue}
    if(L.terrain?inGround(s.x,s.y):s.y>GY&&groundAt(s.x)){s.dead=1;burst(s.x,s.y,3,['#a98','#dcb'],1.5);continue}
    if(s.k==='fire'&&tick%2===0)parts.push({x:s.x,y:s.y,vx:0,vy:-.3,g:0,t:12,m:12,r:3,c:'#ff7a2a'});
    for(const e of ens)if(!s.dead&&!s.hits.has(e)&&boxHit(e,s.x,s.y,4,4)){
      if(s.volley&&!s.volley.hit){s.volley.hit=true;addStat('ahits')}s.hits.add(e);const blocked=damage(e,s.d,s.k,s.vx,s.vy);if(!blocked)rareArrow(s);
      burst(s.x,s.y,3,['#fff',s.k==='arrow'?'#d9c48a':'#ff9a3d'],2);
      if(blocked||s.k==='arrow'||e.boss)s.dead=1;
    }
  }
  actor=null;
  for(const b of bad.slice()){
    if(b.dead)continue;
    if(b.kind==='spike'){
      if(--b.t<=0)b.dead=1;if(b.t===b.on)sfx.hit();
      if(b.t<=b.on&&b.t>3)for(const p of alive())if(Math.abs(p.x-b.x)<16&&p.y>GY-26&&p.inv<=0)hurtPlayer(p);
      continue;
    }
    if(b.wait>0){b.wait--;continue}
    b.vy+=b.g;b.x+=b.vx;b.y+=b.vy;
    if(--b.t<=0||b.x<cam-30||b.x>cam+W+30||b.y>H+30||b.y<-80){b.dead=1;continue}
    if(b.kind==='bell'&&b.y>GY-14){b.dead=1;shake=10;sfx.bell();burst(b.x,GY,16,['#e6c15a','#8a6a2a','#fff'],4);for(const s of[-1,1])eshot(b.x+s*16,GY-7,s*2.7,0,'shock',0,8);continue}
    if(b.kind==='shock'){if(!groundAt(b.x)){b.dead=1;continue}if(L.terrain){const y=surfaceAt(b.x)-7;if(y<b.y-14){b.dead=1;continue}b.y=y}if(tick%3===0)parts.push({x:b.x,y:b.y+5,vx:0,vy:-1,g:.05,t:14,m:14,r:2.5,c:'#b9a88c'})}
    else if(b.kind!=='wave'&&(L.terrain?inGround(b.x,b.y):b.vy>0&&b.y>GY-2&&groundAt(b.x))){b.dead=1;burst(b.x,L.terrain?b.y:GY,b.kind==='rock'?9:4,b.kind==='fire'?['#ff9a3d','#ffd36b']:b.kind==='ice'?['#bff0ff','#fff']:['#998','#665'],2.4);continue}
    for(const p of alive()){const q=pbox(p),r=b.r*.7;if(b.x+r>q.x0&&b.x-r<q.x1&&b.y+r>q.y0&&b.y-r<q.y1&&p.inv<=0){hurtPlayer(p,false,b);if(!UNBLOCKABLE.has(b.kind))b.dead=1}}
  }
}
