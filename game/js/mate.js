'use strict';
// ───────── Companions: hired in a town, one at a time. They can fall, and then they are gone ─────────
// ME.mate: {k: kind, n: name}. ME.free: people who were freed and wait in the towns, ME.wall: the names of the fallen
let mate=null,captive=null;
const mateHp=k=>MATES[k].hp+(perk(G.ps[0],'leader')?3:0);
const withMate=()=>ME&&ME.mate&&MATES[ME.mate.k]&&!L.arena&&!L.as&&G.camp!=='run'&&!L.calm;
// People to be freed: one in every level with fighting, not in the first one. Always in the same place
const CAPTIVE_KIND=['bow','heal','shield','sword'];
function placeMates(p){
  mate=captive=null;
  if(withMate()){const k=ME.mate.k,hp=mateHp(k);mate={k,n:ME.mate.n,hp,max:hp,x:p.x-34,y:p.y,vx:0,vy:0,face:1,on:false,ph:0,cd:40,inv:60,at:0,heal:0,w:7,h:34,dead:0}}
  if(!ME||L.town||L.arena||L.as||L.calm||L.id==='home'||!['main','prince','black','rebel','last','graves'].includes(G.camp)||ME.got['cap:'+L.id]&&!G.replay||G.replay&&ME.free.length>2)return;
  const busy=x=>(L.props||[]).some(q=>Math.abs(q[1]-x)<95||q[2]>=x-60&&q[1]<x&&q[2]<5000&&q[2]>q[1])||(L.npcs||[]).some(q=>Math.abs(q[1]-x)<90)||(L.doors||[]).some(q=>Math.abs(q[0]-x)<70)||L.chase&&x>L.chase.from-160&&x<L.chase.to+80||L.hold&&x>L.hold.x-80&&x<L.hold.x+W+40||(L.items||[]).some(q=>q[0]==='thing'&&Math.abs(q[1]-x)<40);
  if(L.cap){at_(...L.cap);return}
  const fits=x=>x>700&&x<L.len-W-160&&L.ground.some(q=>x-75>q[0]&&x+75<q[1])&&!busy(x);let at=0;
  for(let d=0;d<L.len&&!at;d+=20)for(const s of[1,-1])if(!at&&fits(L.len*.45+d*s))at=L.len*.45+d*s;
  if(!at)return;
  at_(at);
}
function at_(at,h){
  let n=0;for(const c of L.id)n+=c.charCodeAt(0);const y=h||(L.terrain?surfaceAt(at):GY);
  captive={x:at,y,k:CAPTIVE_KIND[n%4],n:MATE_NAMES[(n+(G.replay?tick:0))%MATE_NAMES.length],on:0};
  const foot=(L.en||[]).map(e=>e[0]).filter(t=>['skel','knight'].includes(EN[t].like||t)||['militia','rebel','drowned'].includes(t)),t=i=>foot.length?foot[(n+i)%foot.length]:'skel';
  queue.push({t:t(0),x:at-48,y,o:'wait'},{t:t(1),x:at+46,y,o:'wait'});queue.sort((a,b)=>a.x-b.x);
}
const guarded=()=>captive&&(queue.some(q=>q.o==='wait'&&Math.abs(q.x-captive.x)<60)||ens.some(e=>!e.gone&&!e.hidden&&Math.abs(e.x-captive.x)<150&&Math.abs(e.y-captive.y)<60));
const nearCaptive=()=>{const p=G.ps[0];return captive&&!captive.on&&p.on&&!p.dead&&Math.abs(p.x-captive.x)<28&&Math.abs(p.y-captive.y)<20};
function freeCaptive(){
  const c=captive;if(guarded()){if(!(c.told>tick)){c.told=tick+90;text(c.x,c.y-56,'The guards first!','#ff9a8a')}return}
  if(G.tally)G.tally.capOn=1;c.on=1;c.t=0;ME.saved++;ME.got['cap:'+L.id]=1;const first=!ME.kinds[c.k];ME.kinds[c.k]=1;ME.free.push({k:c.k,n:c.n});if(ME.free.length>4)ME.free.shift();
  sfx.pick();burst(c.x,c.y-20,16,['#ffe9a8','#fff'],3);text(c.x,c.y-62,c.n+' is free!','#9dff8a');text(c.x,c.y-48,'I will wait for you in the town.','#f3eee2');gainXp(40+ME.lv*14);if(first&&MATES[c.k].need)news.push('Companion for hire: '+MATES[c.k].n);checkBlades();
}
function mateStep(p){
  if(L.room)return;
  if(captive){if(captive.on){captive.t++;if(captive.t>50)captive.x-=2.4}else if(nearCaptive()&&p.atk&&!guarded())freeCaptive()}
  const m=mate;if(!m)return;if(m.dead){m.dead--;if(!m.dead)mate=null;return}
  if(L.room)return;const M=MATES[m.k],hard=perk(p,'leader')?1.5:1;if(m.cd>0)m.cd--;if(m.inv>0)m.inv--;if(m.at>0)m.at--;
  const quiet=clearT||bossIntro>0||L.town,l=quiet?[]:ens.filter(e=>!e.gone&&!e.hidden&&onScreen(e)&&!e.wait&&!e.calm),e=l.filter(e=>Math.abs(e.x-m.x)<(m.k==='bow'?330:190)&&(m.k==='bow'||Math.abs(e.y-m.y)<60)).sort((a,b)=>Math.abs(a.x-m.x)-Math.abs(b.x-m.x))[0];
  const fights=m.k==='sword'||m.k==='shield';let tx=p.x-p.face*(m.k==='bow'||m.k==='heal'?62:38),near=16;
  if(e&&fights&&Math.abs(p.x-e.x)<300){tx=m.cd>22&&m.k==='sword'?e.x-Math.sign(e.x-m.x)*70:e.x;near=20+e.w} // strikes and steps back
  else if(e&&m.k==='bow'&&Math.abs(e.x-m.x)<90)tx=m.x-Math.sign(e.x-m.x)*60;
  tx=clamp(tx,cam+16,cam+W-16);const d=tx-m.x;m.vx=Math.abs(d)>near?clamp(d*.07,-2.5,2.5):0;if(e&&!(Math.abs(d)>150))m.face=Math.sign(e.x-m.x)||m.face;else if(m.vx)m.face=Math.sign(m.vx);if(m.vx)m.ph+=.22;
  if(e&&m.cd<=0){
    if(fights&&Math.abs(e.x-m.x)<30+e.w&&Math.abs(e.y-m.y)<50){m.cd=m.k==='sword'?56:74;m.at=14;sfx.sword();damage(e,bladeDmg(p)*(m.k==='sword'?.55:.3)*hard,'fire',m.face,0);if(!e.gone&&!e.boss&&e.k!=='ogre')e.kb=m.face*2.4}
    else if(m.k==='bow'){const a=Math.atan2(e.y-e.h/2-m.y+22,e.x-m.x);m.cd=88;m.at=16;sfx.shoot();shots.push({x:m.x+m.face*12,y:m.y-22,vx:Math.cos(a)*7.4,vy:Math.sin(a)*7.4,g:0,k:'arrow',d:bladeDmg(p)*.5*hard,t:70,hits:new Set(),by:p})}
  }
  if(m.k==='heal'&&!p.dead&&!L.town&&p.hearts<p.maxH&&++m.heal>(hard>1?620:840)){m.heal=0;m.at=30;p.hearts++;text(p.x,p.y-46,'+1 heart from '+m.n,'#9dff8a');burst(p.x,p.y-20,12,['#9dff8a','#fff'],2.4);sfx.coin()}
  // over holes, up to the hero, and back to him when the way is too hard
  if(m.on&&m.vx&&!plats.some(q=>m.x+m.face*20>q.x&&m.x+m.face*20<q.x+q.w&&q.y>=m.y-2)||m.on&&m.wall&&m.vx!==undefined&&Math.abs(d)>near||m.on&&p.y<m.y-46&&Math.abs(p.x-m.x)<70&&tick%40===0)m.vy=-7.9;
  phys(m,p.y>m.y+20);if(m.y>H+20||Math.abs(m.x-p.x)>440){m.x=clamp(p.x-p.face*24,cam+14,cam+W-14);m.y=p.y-2;m.vy=0;m.inv=60;burst(m.x,m.y-20,8,['#fff','#c9d4e2'],2)}
  // what hurts
  if(L.town||clearT)return;
  for(const b of bad)if(!b.dead&&!b.wait&&b.kind!=='spike'&&Math.abs(b.x-m.x)<11+b.r&&b.y>m.y-38&&b.y<m.y+2){
    if(m.k==='shield'&&!UNBLOCKABLE.has(b.kind)){b.dead=1;sfx.clang();burst(b.x,b.y,5,['#fff','#ffd36b']);continue}
    if(m.inv<=0){if(!UNBLOCKABLE.has(b.kind))b.dead=1;hurtMate(m)}}
  if(m.inv<=0&&ens.some(e=>!e.gone&&!e.hidden&&!e.wait&&!e.calm&&!(e.stun>0)&&!(e.boss&&bossIntro>0)&&Math.abs(e.y-m.y)<Math.max(34,e.h)&&(Math.abs(e.x-m.x)<e.w+4||e.at>0&&e.at<=12&&(m.x-e.x)*e.face>-6&&(m.x-e.x)*e.face<38)))hurtMate(m);
}
function hurtMate(m){
  m.hp--;m.inv=m.k==='shield'?110:85;m.vy=-2.4;sfx.hit();bleed(m.x,m.y-20,-m.face,8);if(m.hp===1)text(m.x,m.y-52,m.n+' is badly hurt!','#ff9a8a');if(m.hp>0)return;
  if(ME.mate&&ME.mate.back){m.dead=70;burst(m.x,m.y-20,26,['#bfe6ff','#fff'],4);sfx.bell();text(m.x,m.y-54,m.n+' needs a rest, and will be back in the next level.','#bfe6ff');return}
  m.dead=70;bleed(m.x,m.y-16,0,26);sfx.hurt();sfx.bell();text(m.x,m.y-54,m.n+' has fallen.','#ff8a8a');ME.wall.push({n:m.n,k:m.k,l:L.name});if(ME.wall.length>60)ME.wall.shift();ME.mate=null;
}
// ── Pictures
const WOMEN=new Set(['Bess','Edith','Hilda','Lena','Nell','Petra','Sable','Tilda','Vera','Yana','Dara']);
const mateLook=(k,n)=>{let h=0;for(const c of n||'')h=h*31+c.charCodeAt(0)&1023;return{skin:LOOK.skin.c[h%5],hair:LOOK.hc.c[(h>>2)%6],coat:{sword:'#5f6b7c',bow:'#4a6a3a',shield:'#3f567a',heal:'#e0dccf'}[k],trim:{sword:'#9c2330',bow:'#c9a86a',shield:'#d6ad4a',heal:'#5fae6a'}[k],hat:{sword:'helm',bow:'hood',shield:'helm',heal:'hood'}[k],hatc:{bow:'#38522c',heal:'#cfd8c4'}[k],beard:h%3===0&&k!=='heal'&&!WOMEN.has(n)?LOOK.hc.c[(h>>2)%6]:0}};
function drawMate(m){
  if(m.inv>0&&!m.dead&&(tick>>2)%2&&m.hp<m.max)return;
  g.save();g.translate(m.x,m.y);if(m.dead){g.globalAlpha=Math.min(1,m.dead/30);g.rotate(-m.face*1.5)}g.scale(m.face,1);if(m.on&&m.vx)g.rotate(Math.sin(m.ph)*.06);
  drawPerson(mateLook(m.k,m.n),0);const q=m.at/14;
  if(m.k==='sword'){g.translate(9,-17);g.rotate(m.at>0?-1.9+(1-q)*2.7:-1.1);drawSword(2)}
  else if(m.k==='bow'){g.translate(5,-21);drawBow('bow')}
  else if(m.k==='shield'){if(m.at>0)g.translate(5,0);poly('#3f567a',7,-30,17,-29,17,-15,12,-7,7,-13);line('#d6ad4a',1.5,7,-30,17,-29,17,-15,12,-7,7,-13,7,-30);circ(12,-20,2.6,'#d6ad4a')}
  else{line('#8a6a3a',2,11,0,11,-38);circ(11,-41,4,'#9dff8a');circ(11,-41,m.at>0?14:7,'rgba(157,255,138,.25)')}
  g.restore();
}
function drawMates(){
  if(L.room)return;
  if(captive){const c=captive;if(!c.on){rect(c.x-2,c.y-50,4,50,'#4a3020');rect(c.x-9,c.y-47,18,3.4,'#5c3c26')}
    g.save();g.translate(c.x+(c.on?0:3),c.y);if(c.on&&c.t>50)g.scale(-1,1);drawPerson(mateLook(c.k,c.n),c.x);g.restore();
    if(!c.on){for(let i=0;i<3;i++)line('#d8c79a',1.8,c.x-6,c.y-12-i*5,c.x+10,c.y-13-i*5);if(tick%150<60&&onScreen(c))txt('Help!',c.x+4,c.y-56,10.5,'#ffe9a8');if(state==='play'&&nearCaptive()&&!guarded())txt('Enter: set free',c.x,c.y-68,11,'#ffe9a8')}}
  if(mate){drawMate(mate);if(!mate.dead&&!L.town)for(let i=0;i<mate.max;i++)rect(mate.x-mate.max*2+i*4,mate.y-49,3,2.4,i<mate.hp?MATES[mate.k].c:'rgba(0,0,0,.5)')}
}
// ── The captain who knows everybody who wants to fight. She stands at the end of every town
NPCS.mira={name:'Captain Mira',look:{skin:'#dca578',coat:'#6a2f3a',trim:'#d6ad4a',hair:'#3a241a',hat:'helm'},service:'hire',
  talk:['Alone? Nobody should walk that road alone. I know a few people who still have a reason to fight.','Bring them back. I write every name down, you know. Every single one.']};
for(const c of['main','prince','black','rebel'])for(const s of CAMPS[c])if(s.town){s.npcs.push(['mira',s.len+10]);s.len+=170;const q=s.ground[s.ground.length-1];q[1]=Math.max(q[1],s.len+100)}
const matePrice=k=>Math.round(MATES[k].price*(1+.06*(ME.lv-1))*(perk(G.ps[0],'gold')?.8:1));
const hireList=()=>[...ME.free.map((f,i)=>({k:f.k,n:f.n,free:1,i})),...Object.keys(MATES).map(k=>({k,n:'',lock:MATES[k].need&&!ME.kinds[k]}))];
SERVICES.hire=()=>{needHero();ui.hire={i:0,msg:''};setState('hire')};
SCREENS.hire={
  step(){
    tick++;const u=ui.hire,l=hireList(),n=l.length+1;if(ESC()){sfx.menu();setState('play');return}
    if(UP()){u.i=(u.i+n-1)%n;u.msg='';sfx.menu()}if(DOWN()){u.i=(u.i+1)%n;u.msg='';sfx.menu()}
    if(OK()&&stateT>5){const q=l[u.i],p=G.ps[0];if(!q){sfx.menu();setState('play');return}
      if(q.lock){u.msg='Nobody like that here. Free one from captivity first.';sfx.clang();return}if(ME.mate){u.msg=ME.mate.n+' is already with you. One is enough.';sfx.clang();return}
      const c=q.free?0:matePrice(q.k);if(p.gold<c){u.msg='You need '+(c-p.gold)+' more gold.';sfx.clang();return}
      p.gold-=c;if(c)addStat('spent',c);if(q.free)ME.free.splice(q.i,1);const used=new Set(ME.wall.map(w=>w.n)),names=MATE_NAMES.filter(n=>!used.has(n));
      ME.mate={k:q.k,n:q.n||pickOf(Math.random,names.length?names:MATE_NAMES)};placeMates(p);u.msg=ME.mate.n+' goes with you.';u.i=hireList().length;sfx.coin();sfx.pick()}
  },
  draw(){
    const u=ui.hire,l=hireList(),p=G.ps[0],gap=l.length>6?22:27;drawPlay(true);overlay(.5);panel(36,34,W-72,292);txt('Captain Mira',54,68,18,'#f0d48a','left');goldLine();
    l.forEach((q,i)=>{const y=98+i*gap,on=u.i===i,c=q.free?0:matePrice(q.k),M=MATES[q.k];if(on)rect(48,y-16,W-96,gap-3,'rgba(230,193,90,.16)');
      txt(q.free?q.n+', '+M.n.toLowerCase():M.n,60,y,14,q.lock?'#6d6872':on?'#ffd96b':'#f3eee2','left');txt(q.lock?'free one first':q.free?'owes you a life':c+' gold',W-60,y,13,q.lock?'#6d6872':q.free?'#9dff8a':p.gold>=c?'#ffd24a':'#c46a5a','right')});
    const y=98+l.length*gap,on=u.i===l.length,q=l[u.i];if(on)rect(48,y-16,W-96,gap-3,'rgba(230,193,90,.16)');txt('Leave',60,y,14,on?'#ffd96b':'#bdb6a8','left');
    txt(u.msg||(q?MATES[q.k].d+'  '+mateHp(q.k)+' hearts.':''),W/2,296,12.5,u.msg?'#9dff8a':'#d9cfae','center',false);txt('Up / Down: choose     Enter: hire     Esc: leave',W/2,316,10,'#bdb6a8')
  }
};
