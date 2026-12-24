'use strict';
// ───────────────────────── One frame of play ─────────────────────────
const say=(id,done)=>{ // plays a dialogue once per game
  if(!id||G.seen[id]){done&&done();return}
  G.seen[id]=1;startTalk(TALK[id],done);
};
function pickUp(it,p){
  const note=(s,c)=>text(it.x,it.y-12,s,c);
  if(it.k==='coin'){p.gold+=it.v;sfx.coin();return}
  sfx.pick();G.score+=50;
  if(it.k==='heart'){if(p.hearts<p.maxH){p.hearts++;note('+1 heart','#ff8a8a')}else{p.gold+=5;note('+5 gold','#ffd24a')}}
  else if(it.k==='purse'){p.gold+=20;note('+20 gold','#ffd24a')}
  else if(it.k==='potion'){p.potions++;note('Healing potion (U)','#ff8aa8')}
  else if(it.k==='letter'){G.letters.push(it.id);saveLetters();openLetter(it.id,()=>setState('play'))}
  else if(BOWS[it.k]){const w=BOWS[it.k];giveBow(p,it.k,w.ar);note(w.n+': '+w.ar+' arrows (T)',w.c)}
  else giveSword(p,+it.k[1],it);
}
function giveSword(p,n,it=p){
  if(n>p.mel){p.mel=n;shake=5;burst(it.x,it.y,24,[SW[n].c,'#fff'],4);text(it.x,it.y-12,'New weapon: '+SW[n].n,SW[n].c)}else p.gold+=30;
}
function saveLetters(){const s=store.get('save');if(s){s.letters=G.letters;store.set('save',s)}} // letters stay found after a retry
function finishBoss(){
  const b=L.bosses[G.bi],p=G.ps[0];
  if(b.give)giveSword(p,+b.give[1]);
  say(b.after,()=>{
    G.bi++;clearT=0;boss=null;
    if(G.bi<L.bosses.length)setState('play');
    else if(L.ending)openChoice();
    else nextStage();
  });
}
function nearNpc(){const p=G.ps[0];if(!p||!p.on||p.dead)return null;return npcs.find(n=>Math.abs(n.x-p.x)<30&&Math.abs(n.y-p.y)<30)||null}

function updPlay(){
  if(freeze>0){freeze--;frozen=true;return}
  tick++;music(!!boss&&!clearT);
  const p=G.ps[0];
  updPlayer(p);
  if(!p.dead&&!p.out){const t=clamp(p.x-W*.42,0,L.len-W);if(L.town)cam+=(t-cam)*.12;else if(t>cam)cam+=Math.min((t-cam)*.12,4)}
  if(hit.Enter){const n=nearNpc();if(n){talkTo(n);return}}
  if(L.town){if(p.x>L.len-46){nextStage();return}}
  else{
    for(const t of L.talks||[])if(p.x>t[0]&&p.on&&!G.seen[t[1]]){say(t[1],()=>setState('play'));return}
    if(cam>L.len-W-1&&!boss&&!clearT){
      const t=L.bosses[G.bi].t;cam=L.len-W;boss=spawn(t,L.len-90,EN[t].fly?60:80);boss.boss=true;boss.tm=60;bossIntro=110;G.bowT=300;sfx.roar();queue=[];
    }
    if(bossIntro>0){
      bossIntro--;if(EN[boss.t].fly)boss.y+=((BOSS_Y[boss.t]||150)-boss.y)*.04;
      const b=L.bosses[G.bi];if(bossIntro===30&&b.before&&!G.seen[b.before]){say(b.before,()=>setState('play'));return}
    }
    while(queue.length&&queue[0].x<cam+W+30){const q=queue.shift();spawn(q.t,q.x,q.y)}
    if(!boss&&--spawnT<=0){spawnT=rnd(230,340)/pace()|0;const r=L.roam||['skel','skel','wolf'];if(ens.length<4&&groundAt(cam+W+20))spawn(r[Math.random()*r.length|0],cam+W+20,GY)}
    // a new bow drops now and then during boss fights
    if(boss&&!clearT&&!bossIntro&&++G.bowT>720){G.bowT=0;if(!p.ar&&!items.some(i=>BOWS[i.k]))items.push({k:L.bow||'bow',x:rnd(cam+120,cam+W-120),y:GY-26})}
  }
  for(const e of ens.slice())if(!e.gone)updEnemy(e);
  // contact
  if(!p.dead&&!p.out){
    const b=pbox(p);
    for(const e of ens){if(e.gone||e.hidden||e.stun>0||e.st==='land'||(e.boss&&bossIntro>0))continue;const q=ebox(e),m=e.boss?6:3;
      if(b.x1>q.x0+m&&b.x0<q.x1-m&&b.y1>q.y0+m&&b.y0<q.y1-m)hurtPlayer(p)}
    for(const it of items){
      if(it.fall&&it.age>25&&Math.abs(it.x-p.x)<60&&Math.abs(it.y-p.y)<50){it.x+=Math.sign(p.x-it.x)*3;it.y+=(p.y-8-it.y)*.15}
      if(!it.got&&!(it.age<12)&&Math.abs(it.x-p.x)<18&&it.y>p.y-46&&it.y<p.y+8){it.got=1;pickUp(it,p)}
    }
  }
  for(const it of items)if(it.fall){it.age++;phys(it);if(it.on)it.vx*=.8;if(it.y>H+20)it.got=1}
  updProjectiles();
  for(const q of parts){q.vy+=q.g;q.x+=q.vx;q.y+=q.vy;q.t--}
  for(const q of texts){q.y-=.45;q.t--}
  shots=shots.filter(s=>!s.dead);bad=bad.filter(s=>!s.dead);ens=ens.filter(e=>!e.gone);
  parts=parts.filter(q=>q.t>0);if(parts.length>400)parts.splice(0,parts.length-400);
  texts=texts.filter(q=>q.t>0);items=items.filter(i=>!i.got);
  if(shake>0)shake*=.88;if(shake<.3)shake=0;
  if(state!=='play')return;
  if(clearT&&++clearT>170&&!p.dead){finishBoss();return}
  if(p.out){saveBest();setState('over')}
}
function updProjectiles(){
  for(const s of shots){
    s.vy+=s.g;s.x+=s.vx;s.y+=s.vy;
    if(--s.t<=0||s.x<cam-20||s.x>cam+W+20||s.y<-30||s.y>H+20){s.dead=1;continue}
    if(s.y>GY&&groundAt(s.x)){s.dead=1;burst(s.x,GY,3,['#a98','#dcb'],1.5);continue}
    if(s.k==='fire'&&tick%2===0)parts.push({x:s.x,y:s.y,vx:0,vy:-.3,g:0,t:12,m:12,r:3,c:'#ff7a2a'});
    for(const e of ens)if(!s.dead&&!s.hits.has(e)&&boxHit(e,s.x,s.y,4,4)){
      s.hits.add(e);const blocked=damage(e,s.d,s.k,s.vx,s.vy);
      burst(s.x,s.y,3,['#fff',s.k==='arrow'?'#d9c48a':'#ff9a3d'],2);
      if(blocked||s.k==='arrow'||e.boss)s.dead=1;
    }
  }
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
    if(b.kind==='shock'){if(!groundAt(b.x)){b.dead=1;continue}if(tick%3===0)parts.push({x:b.x,y:GY-2,vx:0,vy:-1,g:.05,t:14,m:14,r:2.5,c:'#b9a88c'})}
    else if(b.kind!=='wave'&&b.vy>0&&b.y>GY-2&&groundAt(b.x)){b.dead=1;burst(b.x,GY,b.kind==='rock'?9:4,b.kind==='fire'?['#ff9a3d','#ffd36b']:b.kind==='ice'?['#bff0ff','#fff']:['#998','#665'],2.4);continue}
    for(const p of alive()){const q=pbox(p),r=b.r*.7;if(b.x+r>q.x0&&b.x-r<q.x1&&b.y+r>q.y0&&b.y-r<q.y1&&p.inv<=0){hurtPlayer(p);if(!UNBLOCKABLE.has(b.kind))b.dead=1}}
  }
}
