'use strict';
// ───────── Two players in the Arena over the local network ─────────
// The whole fight is counted on the computer of the host. The friend (guest) sends keys and receives pictures of the fight.
// The network itself is in game/lan.js. Messages: {a:name,...}, see HOST_GETS and GUEST_GETS.
const NET={role:null,me:0,name:'Friend',v:'',ips:[],found:[],set:{mode:'coop',l:1,p:0},pick:[],wins:[0,0],ev:[],rec:false,depth:0,sent:'',note:''};
const hasLan=()=>!!window.lan;
const net_=(c,a,b)=>{if(hasLan())window.lan.cmd(c,a,b)};
const tell=(o,drop)=>net_('send',JSON.stringify(o),!!drop);
const me=()=>G.ps[NET.role==='guest'?1:0]||G.ps[0];
const lanName=()=>ME?ME.n:store.get('name')||'Player';
const LAN_KEYS=new Set([...Object.values(KEYS).flat(),'Enter','Space',...[...ATTACKS,'u','x','c','h'].map(c=>'Key'+c.toUpperCase()),...[0,1,2,3,4,5,6,7,8,9].flatMap(i=>['Digit'+i,'Numpad'+i])]);
function lanStop(){if(NET.role||['lanjoin','lanhost'].includes(state))net_('stop');NET.role=null;NET.ev=[];NET.rec=false}
function lanLeave(){lanStop();openArenaMode()}

// ── What the host tells: sounds, sparks and words are repeated on the other computer by name
const REPEAT={burst,bleed,text,tone,noise};for(const k in sfx)REPEAT['sfx.'+k]=sfx[k];
const recorded=(n,f)=>(...a)=>{if(NET.rec&&!NET.depth)NET.ev.push([n,...a.map(v=>typeof v==='number'?Math.round(v*100)/100:v)]);NET.depth++;try{f(...a)}finally{NET.depth--}};
burst=recorded('burst',burst);bleed=recorded('bleed',bleed);text=recorded('text',text);tone=recorded('tone',tone);noise=recorded('noise',noise);
for(const k in sfx)sfx[k]=recorded('sfx.'+k,sfx[k]);
// Only plain values of an object, with short numbers
function pack(o){const r={};for(const k in o){const v=o[k];if(typeof v==='number'){if(Number.isFinite(v))r[k]=Math.round(v*100)/100}else if(typeof v==='string'||typeof v==='boolean'||v===null)r[k]=v}return r}
function packHero(p){return{...pack(p),lives:p.lives===Infinity?-1:p.lives,atk:p.atk?{k:p.atk.k,f:p.atk.f,up:p.atk.up,down:p.atk.down}:null,fal:p.fal?{x:Math.round(p.fal.x),y:Math.round(p.fal.y),vx:p.fal.vx>0?1:-1}:null}}
function picture(){
  const E=ens.filter(e=>!e.pl);
  return{a:'s',g:G.score,k:G.kills,A:pack(A),sh:Math.round(shake*10)/10,bi:bossIntro,b:E.indexOf(boss),p:G.ps.map(packHero),e:E.map(pack),s:shots.map(pack),m:bad.map(pack),i:items.map(pack),f:A.fx.map(pack)};
}
function showPicture(s){
  G.score=s.g;G.kills=s.k;const lives=A.lives;Object.assign(A,s.A);A.lives=lives;shake=s.sh;bossIntro=s.bi;
  s.p.forEach((q,i)=>{if(q.lives<0)q.lives=Infinity;if(G.ps[i])Object.assign(G.ps[i],q)});
  ens=s.e.filter(e=>EN[e.t]);for(const e of ens)e.pal=EN[e.t].pal;boss=s.b<0?null:s.e[s.b]||null;
  shots=s.s.filter(q=>!q.pic||PICS[q.pic]);bad=s.m;items=s.i;A.fx=s.f;
}
// ── One frame of play for two
function lanPlay(){
  if(NET.role==='host'){
    NET.rec=true;try{updPlay()}finally{NET.rec=false}
    if(!frozen)for(const p of G.ps)if(p.rc)p.rc.hit={};
    if(NET.ev.length){tell({a:'e',l:NET.ev});NET.ev=[]}
    if(state==='play')tell(picture(),true);
  }else{
    const k=Object.keys(K).filter(c=>K[c]&&LAN_KEYS.has(c)),h=Object.keys(hit).filter(c=>LAN_KEYS.has(c)),q=k.join();
    if(h.length||q!==NET.sent){NET.sent=q;tell({a:'k',k,h})}
    tick++;music(!!boss);placePlats();updParts();
    for(const s of shots)if(s.k==='fire'&&tick%2===0)parts.push({x:s.x,y:s.y,vx:0,vy:-.3,g:0,t:12,m:12,r:3,c:'#ff7a2a'});
  }
}
function pauseGame(){if(NET.role==='guest'){for(const k in K)K[k]=0;NET.sent='';tell({a:'k',k:[],h:[]})}setState('pause');if(NET.role)tell({a:'pause'})}
function resumeGame(){if(NET.role==='guest'){tell({a:'resume'});return}setState('play');if(NET.role)tell({a:'resume'})}
function lanStart(){
  const l=NET.pick.map((q,i)=>fighterId(q.i,!i)),h=NET.pick.map(q=>q.h||null),wild=NET.pick.every(q=>q.w),place=placeOf(NET.set.p),n=Math.random()*1000|0;tell({a:'start',ids:l,mode:NET.set.mode,l:NET.set.l,place,n,h,wild});
  lanFight(l,NET.set,place,n,h,wild);G.ps[1].rc={K:{},hit:{}};
}
// wild: a duel without rules, every hero with the strength of his level. Only when both of them want it
function lanFight(ids,set,place,n,h=[],wild=false){const fair=set.mode==='duel'&&!wild;enlist('h0',h[0],fair);enlist('h1',h[1],fair);startFight(ids,LIVES_CHOICE[set.l],set.mode,place);NET.sent='';NET.ev=[];if(A.duel){A.intro=INTRO;A.n=n;texts=[]}} // first the words, then the swords
function lanEnd(){
  const out=G.ps.map(p=>p.out),win=A.duel&&out[0]!==out[1]?out.indexOf(false):-1;if(win>=0)NET.wins[win]++;
  const r={mode:A.mode,s:G.score,t:A.t,b:A.bosses,win,wins:NET.wins.slice(),p:G.ps.map(p=>({id:p.id,k:p.kills,c:p.bestChain,h:p.landed,l:p.lives===Infinity?-1:p.lives}))};
  tell({a:'end',r});showLanEnd(r);
}
function showLanEnd(r){
  const mine=NET.role==='guest'?1:0;if(r.mode==='duel'&&(r.win===0||r.win===1)&&G.ps.length>1)keepDuel(NET.name,duelId(G.ps[mine].id),duelId(G.ps[1-mine].id),r.win===mine);
  NET.wins=r.wins;ui.lanEnd=r;ui.lend={};boss=null;bossIntro=0;NET.rec=false;setState('lanend')}

// ── Messages
const duelId=id=>FIGHTERS[id].own?'own':id;
const num=(v,a,b)=>clamp(Math.round(+v)||0,a,b),nFighters=()=>N_FIGHTERS;
const pickOfFriend=m=>{const i=num(m.i,0,m.h?HERO_AT:HERO_AT-1);return{i,r:!!m.r,w:!!m.w,h:m.h?cleanCard(m.h):null}};
const HOST_GETS={ // from the guest
  k(m){const rc=G.ps[1]&&G.ps[1].rc;if(!rc||!Array.isArray(m.k)||!Array.isArray(m.h))return;rc.K={};for(const c of m.k)if(LAN_KEYS.has(c))rc.K[c]=1;if(state==='play')for(const c of m.h)if(LAN_KEYS.has(c))rc.hit[c]=1},
  pause(){if(state==='play'){if(G.ps[1].rc)G.ps[1].rc.K={};setState('pause');tell({a:'pause'})}},
  resume(){if(state==='pause')resumeGame()},
  pick(m){if(state==='lanpick')NET.pick[1]=pickOfFriend(m)}
};
const GUEST_GETS={ // from the host
  set(m){NET.set={mode:m.mode==='duel'?'duel':'coop',l:num(m.l,0,LIVES_CHOICE.length-1),p:num(m.p,0,SURPRISE)};const at=m.at==='lanplace'?m.at:'lansetup';if(state!==at)setState(at)},
  choose(){openPick()},
  pick(m){if(NET.pick[0])NET.pick[0]=pickOfFriend(m)},
  start(m){if(m.ids.length===2&&m.ids.every(k=>Object.hasOwn(FIGHTERS,k))&&Object.hasOwn(PLACES,m.place))lanFight(m.ids,{mode:m.mode==='duel'?'duel':'coop',l:num(m.l,0,LIVES_CHOICE.length-1)},m.place,num(m.n,0,1000),Array.isArray(m.h)?m.h:[],!!m.wild)},
  s(m){if(state==='play'||state==='pause')showPicture(m)},
  e(m){if(state==='play')for(const [n,...a] of m.l)if(Object.hasOwn(REPEAT,n))REPEAT[n](...a)},
  pause(){if(state==='play')setState('pause')},
  resume(){if(state==='pause'){for(const k in hit)delete hit[k];NET.sent='';setState('play')}},
  end(m){showLanEnd(m.r)}
};
const LAN_GETS={
  info(d){NET.v=d.v;NET.ips=d.ips},hosting(){NET.open=true},note(d){NET.note=d},
  found(d){NET.found=d;if(ui.join&&ui.join.i>d.length)ui.join.i=d.length},
  error(d){NET.note=d;NET.busy=false;if(state==='lanhost')NET.open=false},
  open(d){NET.role=state==='lanhost'?'host':'guest';NET.name=d.name;NET.busy=false;NET.wins=[0,0];NET.note='';NET.set={mode:'coop',l:1,p:clamp(arenaStore().p,0,SURPRISE)};sfx.pick();openSetup()},
  closed(d){if(!NET.role)return;NET.role=null;NET.rec=false;NET.note=d||'The connection was lost.';setState('lanlost')},
  msg(d){if(!NET.role)return;try{const m=JSON.parse(d),T=NET.role==='host'?HOST_GETS:GUEST_GETS;if(Object.hasOwn(T,m.a))T[m.a](m)}catch(e){console.warn('LAN message: '+e.message);lanStop();NET.note='The connection was broken.';setState('lanlost')}}
};
if(hasLan())window.lan.on((t,d)=>{if(LAN_GETS[t])LAN_GETS[t](d)});

// ── Screens before the fight
function openArenaMode(){NET.note='';ui.amode=ui.amode||{};setState('arenamode')}
const MODES=()=>[['Play alone',openArena,'Endless waves, bosses and your ten best scores.'],
  ['Host a LAN game',()=>{NET.open=false;NET.note='';setState('lanhost');net_('host',lanName())},'You wait here, a friend on the same internet joins you.',!hasLan()],
  ['Join a LAN game',()=>{NET.found=[];NET.note='';NET.busy=false;ui.join={i:0,v:store.get('lanip')||''};typed='';setState('lanjoin');net_('search')},'Your friend is already waiting for you.',!hasLan()],['Duel records',openRivals,'Every duel against every friend, for all time.'],['Back',toMenu,'']];
SCREENS.arenamode={
  step(){tick++;if(ESC()){sfx.menu();toMenu();return}menuStep(ui.amode,MODES().map(q=>[q[0],q[1],q[3]]))},
  draw(){menuBack(.6);txt('THE ARENA',W/2,86,32,'#f0d48a');const l=MODES();menuDraw(ui.amode,l.map(q=>[q[0],0,q[3]]),142,30,19);txt(l[ui.amode.i||0][2],W/2,306,12.5,'#d9cfae','center',false)}
};
SCREENS.lanhost={
  step(){tick++;if(ESC()){sfx.menu();lanLeave()}},
  draw(){
    menuBack(.62);txt('WAITING FOR YOUR FRIEND'+'.'.repeat((tick>>5)%4),W/2,84,24,'#f0d48a');panel(W/2-190,108,380,128);
    txt('Your friend chooses: The Arena, Join a LAN game',W/2,134,12.5,'#f3eee2');txt('If your game is not in the list, they type this address:',W/2,156,12,'#d8d2c4','center',false);
    const l=NET.ips.slice(0,3);if(!l.length)txt('No network. Connect to the same Wi-Fi or router first.',W/2,190,12.5,'#ff9a8a');l.forEach((q,i)=>txt(q,W/2+(i-(l.length-1)/2)*122,192,l.length>2?14:19,'#ffd96b'));
    txt('If Windows asks, allow the game to use the network.',W/2,220,11.5,'#9dff8a');
    if(NET.note)wrap(NET.note,560,12.5).forEach((q,i)=>txt(q,W/2,262+i*17,12.5,'#ff9a8a'));txt('Esc: back',W/2,330,12,'#bdb6a8');
  }
};
SCREENS.lanjoin={
  step(){
    tick++;const u=ui.join,n=NET.found.length+1;if(ESC()){sfx.menu();lanLeave();return}if(NET.busy)return;
    if(UP()){u.i=(u.i+n-1)%n;sfx.menu()}if(DOWN()){u.i=(u.i+1)%n;sfx.menu()}
    if(hit.Backspace){u.i=n-1;u.v=u.v.slice(0,-1);sfx.menu()}
    for(const c of typed)if(/[\d.,]/.test(c)&&u.v.length<15){u.i=n-1;u.v+=c===','?'.':c;sfx.blip()}
    if(OK()&&stateT>5){const ip=u.i<n-1?NET.found[u.i].ip:u.v;if(!ip)return;sfx.pick();NET.note='';if(u.i===n-1)store.set('lanip',u.v);NET.busy=true;net_('join',ip,lanName())}
  },
  draw(){
    const u=ui.join;menuBack(.62);txt('JOIN A LAN GAME',W/2,70,26,'#f0d48a');panel(W/2-190,88,380,170);
    if(!NET.found.length)txt('Looking for games'+'.'.repeat((tick>>5)%4),W/2,130,13,'#bdb6a8');
    NET.found.slice(0,5).forEach((q,i)=>txt((u.i===i?'⚔ ':'')+q.name+' is waiting'+(u.i===i?' ⚔':''),W/2,116+i*22,15,u.i===i?'#ffd96b':'#bdb6a8'));
    const on=u.i===NET.found.length;txt('Or type the address: '+u.v+(on&&(tick>>4)%2?'|':''),W/2,240,14,on?'#ffd96b':'#bdb6a8');
    if(NET.busy)txt('Connecting...',W/2,286,13,'#9dff8a');else if(NET.note)wrap(NET.note,560,12.5).forEach((q,i)=>txt(q,W/2,282+i*17,12.5,'#ff9a8a'));
    txt('Up / Down: choose     Enter: join     Esc: back',W/2,330,12,'#bdb6a8');
  }
};
const tellSet=()=>{if(NET.role==='host')tell({a:'set',...NET.set,at:state})};
function openSetup(){ui.lset={row:0};setState('lansetup');tellSet()}
function openPlace(){setState('lanplace');tellSet()}
const everLine=()=>{const r=rival(NET.name);return'You  '+r.w+' : '+r.l+'  '+NET.name};
SCREENS.lanplace={
  step(){
    tick++;const s=NET.set,o=s.p;if(ESC()){sfx.menu();if(NET.role==='host')openSetup();else lanLeave();return}if(NET.role!=='host')return;
    s.p=placeKeys(s.p);if(o!==s.p)tellSet();if(OK()&&stateT>8){sfx.pick();const q=arenaStore();q.p=s.p;store.set('arena',q);tell({a:'choose'});openPick()}
  },
  draw(){const host=NET.role==='host';menuBack(.66);txt('WHERE?',W/2,40,26,'#f0d48a');placeGrid(NET.set.p);txt(host?'Arrows: choose     Enter: choose fighters     Esc: back':NET.name+' is choosing the place...     Esc: leave',W/2,345,11,'#bdb6a8')}
};
function openPick(){const s=arenaStore();enlistMe();NET.pick=[{i:0,r:false},{i:1,r:false}];const q=NET.pick[NET.role==='guest'?1:0];q.h=myCard();q.i=num(s.h,0,HERO_AT-(ME?0:1));setState('lanpick');tell({a:'pick',...q})}
SCREENS.lansetup={
  step(){
    tick++;if(ESC()){sfx.menu();lanLeave();return}if(NET.role!=='host')return;
    const s=NET.set,u=ui.lset,was=s.mode+s.l;if(UP()||DOWN()){u.row^=1;sfx.menu()}
    const max=s.mode==='duel'?3:4;
    if(LEFT()||RIGHT()){if(u.row)s.l=clamp(s.l+(RIGHT()?1:-1),0,max);else{s.mode=s.mode==='duel'?'coop':'duel';if(s.mode==='duel')s.l=Math.min(s.l,3)}}
    if(was!==s.mode+s.l){sfx.menu();tellSet()}
    if(OK()&&stateT>8){sfx.pick();openPlace()}
  },
  draw(){
    const s=NET.set,host=NET.role==='host',u=ui.lset;menuBack(.62);txt(host?NET.name+' is here!':'You joined '+NET.name+'!',W/2,50,24,'#f0d48a');
    [['coop','Together','Both of you against the monsters'],['duel','Duel','One against the other']].forEach(([k,n,d],i)=>{const x=W/2+(i?142:-142),on=s.mode===k;panel(x-132,76,264,84,on?'#ffd96b':'#4a4452');txt(n,x,114,22,on?'#ffd96b':'#8d8790');txt(d,x,138,11.5,on?'#f3eee2':'#7d7886','center',false)});
    txt('Lives for each',W/2,190,14,'#d9cfae');const c=LIVES_CHOICE.slice(0,s.mode==='duel'?4:5);
    c.forEach((l,i)=>{const x=W/2+(i-(c.length-1)/2)*74,on=s.l===i;panel(x-30,202,60,44,on?'#ffd96b':'#4a4452');txt(livesName(l),x,232,l===Infinity?26:20,on?'#ffd96b':'#8d8790')});
    if(s.mode==='duel'){const r=rival(NET.name);txt(r.w+r.l?'All your duels:  '+everLine():'Your first duel with '+NET.name,W/2,274,14,'#ffd96b')}
    if(host){txt('▸',u.row?W/2-(c.length*37)-14:26,u.row?232:124,20,'#ffd96b');txt('Up / Down: row     Left / Right: change     Enter: next     Esc: leave',W/2,306,11.5,'#bdb6a8')}
    else txt(NET.name+' is choosing the fight...     Esc: leave',W/2,306,12.5,'#bdb6a8');
  }
};
SCREENS.lanpick={
  step(){
    tick++;const mine=NET.role==='guest'?1:0,q=NET.pick[mine],n=nFighters(),was=q.i+' '+q.r+q.w;
    if(ESC()){sfx.menu();if(q.r)q.r=false;else if(mine){lanLeave();return}else{openPlace();return}}
    if(!q.r){if(LEFT())q.i=(q.i+n-1)%n;if(RIGHT())q.i=(q.i+1)%n;if(UP()||DOWN())q.i=rowMove(q.i,n);if(hit.KeyR&&NET.set.mode==='duel')q.w=!q.w;if(OK()&&stateT>8){if(!canPick(q.i)){sfx.clang();return}q.r=true;sfx.pick();const s=arenaStore();s.h=q.i;store.set('arena',s)}}
    if(was!==q.i+' '+q.r+q.w){if(!q.r)sfx.menu();tell({a:'pick',...q})}
    if(!mine&&NET.pick.every(q=>q.r))lanStart();
  },
  draw(){
    const mine=NET.role==='guest'?1:0,q=NET.pick[mine],o=NET.pick[1-mine],F=FIGHTERS[fighterId(q.i)],duel=NET.set.mode==='duel';menuBack(.66);
    txt(duel?'DUEL':'TOGETHER',W/2,40,28,'#f0d48a');txt('Choose your fighter. '+livesName(LIVES_CHOICE[NET.set.l])+(NET.set.l?' lives':' life')+' each',W/2,58,11.5,'#d8d2c4','center',false);
    fighterGrid(i=>i===q.i?'#ffd96b':i===o.i?'#7ab8ff':'');
    [[q,'You','#ffd96b',-1],[o,NET.name,'#7ab8ff',1]].forEach(([a,n,c,s])=>{const [x,y0]=cell(a.i),y=y0+(s<0?13:24);txt((a.r?'✔ ':'')+n,x+s*33,y,9.5,c,s<0?'left':'right')});
    txt(canPick(q.i)?F.n+'. '+F.d:'Your own hero fights here. Make one first: main menu, Play.',W/2,294,12,canPick(q.i)?'#f3eee2':'#9dff8a');
    txt(!duel?'Y: '+F.y+'.':q.w&&o.w?'No rules! Own heroes bring the strength of their levels.':q.w?'You want no rules. '+NET.name+' has not agreed yet.':o.w?NET.name+' wants to fight without rules. R: agree':'A fair duel: own heroes are equally strong. R: fight without rules',W/2,311,11.5,q.w||o.w?'#ff8a5a':'#ffb04a','center',false);
    if(o.i===HERO_AT&&o.h)txt(NET.name+' brings '+o.h.n+', level '+o.h.lv,W/2,326,10.5,FRIEND,'center',false);
    txt(q.r?'Ready! Waiting for '+NET.name+'...     Esc: change':'Arrows: choose     Enter: ready     Esc: back',W/2,344,11,q.r?'#9dff8a':'#bdb6a8');
  }
};
// ── During the fight: names over the heads and the hearts of the friend
const FRIEND='#7ab8ff';
function drawTags(){for(const p of G.ps)if(!p.dead&&!p.out){const m=p===me();txt(m?'YOU':NET.name,p.x,p.y-(p.crouch?36:p.tool||!p.skin?52:58),8.5,m?'#ffd96b':FRIEND)}}
function friendHud(o){
  const y=A.duel?17:92,n=o.maxH,gone=o.dead||o.out;
  if(A.duel){for(let i=0;i<n;i++)heart(W-18-i*16,y,1.15,i<o.hearts&&!gone?'#e8374a':'rgba(0,0,0,.55)');for(let i=0;i<o.body;i++)heart(W-18-(n+i)*16,y,1.15,i<o.arm&&!gone?'#aebccb':'rgba(0,0,0,.45)');txt(NET.name+'  ×'+livesName(o.lives),W-12,39,11,FRIEND,'right')}
  else{txt(NET.name+'  ×'+livesName(o.lives),W-12,y,9.5,o.out?'#8d8790':FRIEND,'right');for(let i=0;i<n+o.body;i++)heart(W-15-i*9,y+9,.65,i<n?(i<o.hearts&&!gone?'#e8374a':'rgba(0,0,0,.55)'):i-n<o.arm&&!gone?'#aebccb':'rgba(0,0,0,.45)')}
}
// ── After the fight
const lanEndMenu=()=>NET.role==='host'?[['Fight again',lanStart],['Choose again',openSetup],['Leave the game',lanLeave]]:[['Leave the game',lanLeave]];
SCREENS.lanend={
  step(){tick++;if(stateT>35){if(ESC()){lanLeave();return}menuStep(ui.lend,lanEndMenu())}},
  draw(){
    const r=ui.lanEnd,mine=NET.role==='guest'?1:0,duel=r.mode==='duel',won=r.win===mine;drawBG('castle',0);drawStands();overlay(.72);
    txt(duel?(r.win<0?'NOBODY WON':won?'YOU WIN!':NET.name.toUpperCase()+' WINS!'):'THE FIGHT IS OVER',W/2,52,32,duel&&won?'#9dff8a':'#ffd96b');
    if(duel)txt('Today  '+r.wins[mine]+' : '+r.wins[1-mine]+'          For all time:  '+everLine(),W/2,78,14,'#f3eee2');else txt(r.s+' points together',W/2,80,20,'#ffd96b');
    txt('Time: '+fmtTime(r.t)+(duel?'':'     Bosses defeated: '+r.b),W/2,98,11.5,'#d8d2c4','center',false);
    [mine,1-mine].forEach((k,i)=>{const p=r.p[k],x=W/2+(i?150:-150),c=i?FRIEND:'#ffd96b';panel(x-138,110,276,132,i?'#4a6a9a':'#ffd96b');drawFighter(p.id,x-84,222,1.9);txt(i?NET.name:'You',x+44,136,15,c);
      (duel?[['Hits landed',p.h],['Best combo',p.c],['Lives left',livesName(p.l<0?Infinity:p.l)]]:[['Enemies',p.k],['Longest streak',p.c]]).forEach((q,j)=>{txt(q[0],x-22,164+j*22,12,'#d9cfae','left',false);txt(q[1]+'',x+122,164+j*22,13,'#fff','right')})});
    menuDraw(ui.lend||{},lanEndMenu(),274,24,16);if(NET.role!=='host')txt(NET.name+' decides what comes next.',W/2,306,12,'#bdb6a8','center',false);
  }
};
SCREENS.lanlost={
  step(){tick++;if(stateT>15&&(OK()||ESC()))openArenaMode()},
  draw(){menuBack(.62);txt('THE GAME IS OVER',W/2,130,28,'#e2485a');wrap(NET.note,560,14).forEach((q,i)=>txt(q,W/2,166+i*20,14,'#f3eee2'));txt('Enter: back to the Arena',W/2,240,13,'#ffd96b')}
};
