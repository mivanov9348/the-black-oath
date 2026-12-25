// Argument: 'checks' (powers, weapons, bosses, menus), or fighters for the bot such as 'boy,pip@bridge'. Without it: everything
muted=true;window.requestAnimationFrame=()=>0;
const out=[],lives=3,bots=ARG==='checks'?[]:ARG?ARG.split(','):Object.keys(FIGHTERS),before=JSON.stringify([store.get('save'),store.get('run'),store.get('stats'),store.get('meta'),store.get('best')]);
const press=k=>{hit[k]=1;K[k]=1};let fails=0;
const ok=(c,m)=>{if(!c){fails++;out.push('FAIL '+m)}};
function bot(f){
  const p=G.ps[0];if(p.dead)return;if(p.hearts<=2&&p.potions)press('KeyU');
  const e=ens.filter(e=>!e.hidden&&!e.gone&&e.y>p.y-75).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];let mv=0;
  if(e){const d=e.x-p.x,ad=Math.abs(d),s=Math.sign(d)||1,r=SW[p.mel].r+8+e.w*.7;mv=ad>r?s:0;if(ad<r+8&&f%10===0){if(p.face!==s)mv=s;press(p.rage>=100?'KeyY':f%40===0?'KeyR':'KeyQ')}if(ad<200&&ad>60&&f%30===0)press('KeyT')}
  if(p.rage>=100&&f%10===0)press('KeyY');
  if(p.on&&bad.some(b=>/shock|wave|spike/.test(b.kind)&&Math.abs(b.x-p.x)<48))press('ArrowUp');
  if(f%900===0)press('Digit'+(1+(f/900|0)%9));if(f%1300===0)press('KeyC');
  if(mv>0)K.ArrowRight=1;if(mv<0)K.ArrowLeft=1;
}
const clear=()=>{for(const k in K)K[k]=0};
for(const who of bots){
  const [id,place]=who.split('@');startArena(id,lives,place);let f=0,most=0,yy=0,seen=new Set();const t0=performance.now();
  try{while(state==='play'&&f<60*60*12&&performance.now()-t0<7000){clear();bot(f);const p=G.ps[0],wasY=p.atk&&p.atk.k==='y';step();f++;most=Math.max(most,ens.length);if(boss)seen.add(boss.t);
    if(!wasY&&p.atk&&p.atk.k==='y')yy++;
    if([p.x,p.y,p.hearts,G.score].some(v=>!Number.isFinite(v))||p.x<-5||p.x>W+5||shots.length>200){ok(false,id+' bad state '+[p.x,p.y,p.hearts,G.score,shots.length]);break}
    if(ens.some(e=>!Number.isFinite(e.x+e.y+e.hp))){ok(false,id+' bad enemy');break}
    if(f%97===0)draw();if(boss&&!EN[boss.t].fly&&boss.y>GY+40){ok(false,who+' the boss fell under the ground '+boss.t);break}
  }}catch(err){ok(false,id+' '+err.stack.split('\n').slice(0,3).join(' | '))}
  out.push(`${who}: ${fmtTime(A.t)}, score ${G.score}, kills ${G.kills}, streak ${G.ps[0].bestChain}, x${G.ps[0].topMult}, Y ${yy}, bosses beaten ${A.bosses}, met ${[...seen]}, most ${most}, state ${state}`);
}
if(!ARG||ARG==='checks'){
// every power on a full arena, and every weapon and bow by its key
for(const id in FIGHTERS){startArena(id,3);['skel','knight','militia','lancer'].forEach((t,k)=>{for(let i=0;i<2;i++)spawn(t,130+(k+i*4)*50,GY)});const p=G.ps[0];p.rage=100;p.maxH=p.hearts=9;A.wait=9999;const hp=ens.reduce((a,e)=>a+e.hp,0);clear();press('KeyY');step();for(let i=0;i<150;i++){clear();p.inv=9;step();if(i===ATK.y.a+12){p.inv=0;draw();shot('y-'+id)}}
  ok(ens.reduce((a,e)=>a+Math.max(0,e.hp),0)<hp*.8,id+': the power on Y does damage')}
startArena('marta',Infinity);let p=G.ps[0];for(let i=0;i<9;i++){clear();press('Digit'+(i+1));step();ok(p.mel===i,'key '+(i+1)+' takes weapon '+i)}
clear();press('KeyC');step();ok(p.bow!=='tri','C changes the bow');p.ar=0;p.maxH=p.hearts=9;for(let i=0;i<60;i++){clear();p.inv=9;step()}ok(p.ar>0,'arrows come back');
// multiplier
p.chain=0;p.mult=1;for(let i=0;i<60;i++){const e=spawn('rat',300,GY);damage(e,99,'slash',1,0)}ok(p.mult===10,'the multiplier stops at ten: '+p.mult);p.inv=0;p.arm=0;p.hearts=9;hurtPlayer(p);ok(p.mult===1&&p.chain===0,'a hit ends the streak');
// all bosses come and can be beaten
for(const t of ARENA_BOSSES){startArena('boy',3);A.next=1;A.wait=9999;const keep=ARENA_BOSSES.splice(0);ARENA_BOSSES.push(t);for(let i=0;i<400;i++){clear();G.ps[0].inv=9;step();if(i%50===0)draw()}ok(boss&&boss.t===t,'boss '+t+' comes');if(boss){boss.hidden=false;boss.st='idle';boss.risen=1;const s0=G.score;damage(boss,1e6,'fire',1,0);ok(!boss&&A.bosses===1&&G.score>s0,'boss '+t+' falls')}for(let i=0;i<200;i++){clear();G.ps[0].inv=9;step()}ok(state==='play'&&A.bosses===1,'the fight goes on after '+t+' '+state);ARENA_BOSSES.splice(0);ARENA_BOSSES.push(...keep)}
// no record with endless lives
const n0=JSON.stringify(store.get('arena'));startArena('hob',Infinity);G.score=99999;arenaEnd();ok(JSON.stringify(store.get('arena'))===n0,'endless lives keep no record');draw();shot('end-endless');
store.del('arena');for(let i=0;i<12;i++){startArena('hob',3);G.score=1000+i;arenaEnd()}ok(store.get('arena').top.hob.length===10&&ui.arenaEnd.place===0,'ten best');draw();shot('end');
// menus with keys
const tap=k=>{for(let i=0;i<8;i++){clear();if(!i)press(k);step()}};
const c0=JSON.stringify(career),m0=JSON.stringify(meta),old_=['save','run','stats','meta','best'].map(k=>[k,store.get(k)]);
toMenu();for(let i=0;i<20;i++){clear();step()}shot('menu');const at=mainMenu().findIndex(q=>q[0]==='The Arena');ok(at>0,'menu entry');ok(!canPick(HERO_AT),'no hero, no champion');newGame('Tester');newTrial('boy');toMenu();ui.main={i:2};shot('menu9');for(const [k,v] of old_)v==null?store.del(k):store.set(k,v);career=JSON.parse(c0);meta=JSON.parse(m0);openControls('menu');shot('controls');
openArena();for(let i=0;i<10;i++){clear();step()}ui.arena.i=0;tap('ArrowRight');ok(ui.arena.i===1,'right');tap('ArrowDown');ok(ui.arena.i===1+COLS,'down');shot('choose');tap('ArrowUp');ok(ui.arena.i===1,'up');ui.arena.i=COLS-1;tap('ArrowDown');ok(ui.arena.i===nFighters()-1,'down in the last column '+ui.arena.i);ui.arena.i=9;tap('Enter');ok(ui.arena.step===1,'lives');ui.arena.i=9;shot('lives');tap('Escape');ok(ui.arena.step===0&&state==='arena','back');tap('Enter');ui.arena.l=0;tap('Enter');ok(ui.arena.step===2,'places');ui.arena.p=0;tap('ArrowLeft');ok(ui.arena.p===SURPRISE,'surprise');shot('places');tap('ArrowRight');tap('ArrowDown');ok(ui.arena.p===3,'down in the places');tap('Escape');ok(ui.arena.step===1,'back to the lives');tap('Enter');tap('Enter');ok(A.place==='hall'&&arenaStore().p===3,'the chosen place is remembered');ok(state==='play'&&G.ps[0].lives===1&&G.ps[0].tool==='hammer','the fight starts '+state+' '+G.ps[0].lives);
tap('Escape');ok(state==='pause','pause');draw();shot('pause');
// ── places
const quiet=(id,place,n=0)=>{startArena(id,3,place);A.wait=1e9;A.next=1e9;const p=G.ps[0];p.inv=0;return p},go_=n=>{for(let i=0;i<n;i++){clear();step()}},at_=t=>{A.t=t;placePlats()};
p=quiet('boy','bridge');at_(500);p.x=200;p.y=GY;go_(20);ok(p.y===GY,'the planks hold: '+p.y);at_(715);const h0=p.hearts;p.x=200;go_(90);ok(p.hearts===h0-2&&p.y<=GY&&groundAt(p.x),'falling into the water costs two hearts and brings the hero back '+[p.hearts,h0,p.x|0,p.y|0]);
at_(735);{const e=spawn('skel',200,GY),k=G.score;go_(60);ok(!ens.includes(e)&&G.score===k,'a monster on the planks falls, for no points')}at_(1015);go_(12);ok(plats.filter(q=>q.plank).length===2,'the planks come back');
p=quiet('boy','burn');p.x=60;p.y=GY;at_(1100);const h1=p.hearts;go_(3);ok(p.hearts===h1-1,'fire hurts');ok(!inFire(safeX())&&groundAt(safeX()),'nobody comes back into the fire');p=quiet('boy','burn');at_(1100);p.x=W/2;const h2=p.hearts;go_(60);ok(p.hearts===h2,'the middle is safe');for(let t=0;t<20000;t+=7)if(!(W-2*fireAt(t)>=200))ok(false,'the fire leaves no room '+t);
p=quiet('boy','lake');p.x=320;p.y=GY;go_(5);p.vx=2.2;go_(10);ok(p.vx>.6,'ice is slippery '+p.vx);p=quiet('boy','old');p.x=320;go_(5);p.vx=2.2;go_(10);ok(p.vx<.2,'the old ground is not');
quiet('boy','hall');at_(1100);ok(darkAt(A.t)===1&&darkAt(100)===0&&darkAt(1400)===0,'the dark comes and goes');
// every boss in every place
for(const pl of PLACE_IDS)for(const t of ARENA_BOSSES){startArena('marta',Infinity,pl);A.wait=1e9;const keep=ARENA_BOSSES.splice(0);ARENA_BOSSES.push(t);A.next=1;at_(650);let low=0;for(let i=0;i<420;i++){clear();G.ps[0].inv=9;step();if(boss&&!EN[t].fly)low=Math.max(low,boss.y)}ARENA_BOSSES.splice(0);ARENA_BOSSES.push(...keep);if(low>GY+12||!boss||!Number.isFinite(boss.x+boss.y))ok(false,t+' in '+pl+' '+low);draw()}
// pictures of the places
for(const [pl,t,x] of[['bridge',690,120],['bridge',760,320],['burn',1300,320],['hall',400,200],['hall',1100,250],['lake',300,320]]){p=quiet('musashi',pl);at_(t);p.x=x;p.y=GY;spawn('knight',x+90,GY);spawn('garg',x+160,190);go_(12);p.inv=0;draw();shot('pl-'+pl+t)}
// ── roll and dive: every fighter, then the rules of a duel
const key_=(...k)=>{clear();for(const c of k){K[c]=1;hit[c]=1}step()},hold_=(n,...k)=>{for(let i=0;i<n;i++){clear();for(const c of k)K[c]=1;step()}};
const dive_=(p,h)=>{Object.assign(p,{y:GY-h,vy:0,on:false,dj:0,atk:null,cd:0,rest:0});hold_(1,'ArrowDown');key_('ArrowDown','KeyQ')};
for(const id in FIGHTERS){p=quiet(id,'old');p.x=300;p.y=GY;go_(4);p.inv=0;const h=p.hearts+p.arm;key_('ArrowRight','Space');ok(p.roll>0,id+' rolls');hurtPlayer(p);ok(p.hearts+p.arm===h,id+' cannot be hit in a roll');hold_(8,'ArrowRight');if(id==='marta'||id==='boy'){draw();shot('roll-'+id)}hold_(30,'ArrowRight');ok(p.x>340&&!p.roll,id+' rolls away '+p.x);
  p.x=300;const e=spawn('skel',300,GY),hp=e.hp;dive_(p,90);ok(p.atk&&p.atk.down,id+' dives');let up=0;for(let i=0;i<40;i++){if(i===9){p.inv=0;draw();shot('dive-'+id)}clear();e.x=300;step();if(p.vy<-4)up=1}ok(e.hp<hp&&up,id+' strikes from above and bounces');
  ens=ens.filter(q=>q!==e);go_(60);p.x=300;dive_(p,120);let st=0;for(let i=0;i<60;i++){clear();step();if(p.stuck>0){if(!st){p.inv=0;step();draw();shot('stuck-'+id)}st=1}}ok(st&&!p.stuck&&p.on,id+' gets the sword out again')}
{const d_=(h,x=230)=>{startFight(['boy','prince'],3,'duel');G.ps[1].rc={K:{},hit:{}};const[a,b]=G.ps;go_(3);Object.assign(a,{x:230,inv:0});Object.assign(b,{x,y:GY,inv:0,arm:0});b.hearts=b.maxH;return[a,b]};
let [a,b]=d_();dive_(a,60);go_(25);ok(b.hearts===b.maxH-1,'a low dive takes one heart: '+b.hearts);[a,b]=d_();dive_(a,190);go_(30);ok(b.hearts===b.maxH-2,'a dive from high takes two: '+b.hearts);ok(a.hearts===a.maxH,'and nobody hurts himself');
[a,b]=d_(0,265);dive_(a,120);let x=0;for(let i=0;i<40;i++){clear();step();if(a.stuck>18)x=1}ok(b.hearts===b.maxH&&b.x>279&&x,'a miss only pushes, and the sword is stuck '+[b.hearts,b.x|0]);
[a,b]=d_();dive_(a,60);b.rc.hit.Space=1;for(let i=0;i<14;i++){clear();step();b.rc.hit={}}ok(b.hearts===b.maxH,'a roll saves from a dive');
[a,b]=d_();let n=0,was=0;for(let i=0;i<240;i++){key_('Space');if(a.roll>was)n++;was=a.roll}ok(n<=4,'nobody can roll all the time: '+n);
ok(packHero({...a,atk:{k:'q',f:3,down:true}}).atk.down===true,'the friend sees the dive')}
// mocking
p=quiet('marta','old');p.x=300;p.y=GY;go_(4);p.rage=0;clear();press('KeyH');step();ok(p.taunt>0,'H mocks');clear();press('ArrowRight');press('KeyQ');step();ok(!p.atk&&Math.abs(p.vx)<.5,'nobody fights while mocking');draw();shot('taunt');go_(70);ok(p.rage===TAUNT_RAGE,'mocking fills the rage '+p.rage);clear();press('KeyH');step();ok(!p.taunt,'not twice in a row');go_(210);p.rage=0;clear();press('KeyH');step();p.inv=0;p.arm=0;hurtPlayer(p);ok(!p.taunt&&p.rage===0,'a hit ends the mocking');go_(100);ok(p.rage===0,'and gives nothing');
// words: every fighter has them, they fit, and pairs work in both orders
g.font='bold 11.5px Georgia';for(const id in FIGHTERS)ok(SAY[id]&&SAY[id].a&&SAY[id].b&&SAY[id].t.length===2,id+' has words');
for(const k in PAIRS){const q=k.split('|');ok(q.length===2&&q.every(i=>FIGHTERS[i])&&!PAIRS[q[1]+'|'+q[0]],'pair '+k)}
for(const s of[...Object.values(SAY).flatMap(q=>[q.a,q.b,...q.t]),...Object.values(PAIRS).flat(),...SAME])ok(s.length<70&&!/[—–]/.test(s)&&wrap(s,190,11.5,true).length<=3,'words fit: '+s);
for(const x in FIGHTERS)for(const y in FIGHTERS){const l=introLines([x,y],3);ok(l.length===2&&l[0][0]!==l[1][0]&&l.every(q=>q[1]),x+' '+y+' words')}ok(introLines(['marta','dracula'],0)[0][0]===1&&introLines(['dracula','marta'],0)[0][0]===0,'the same one always starts');
lanFight(['dracula','marta'],{mode:'duel',l:1},'hall',5);ok(A.intro===INTRO,'words first');const t0_=A.t;go_(60);draw();shot('intro1');ok(A.t===t0_,'time waits for the words');go_(130);draw();shot('intro2');clear();press('Enter');step();go_(2);ok(A.intro===0&&state==='play','Enter skips');
ok(bossLine('dracula',{id:'marta'})==='Is that a pan?'&&bossLine('pip_b',{id:'black'})&&bossLine('rook',{id:'boy'})==='','bosses talk');
// records
{const was=store.get('duels');store.del('duels');keepDuel('Ivan','marta','dqkon',true);keepDuel('Ivan','marta','dqkon',true);keepDuel('Ivan','dqkon','boy',false);keepDuel('constructor','boy','pip',true);const r=rival('Ivan');ok(r.w===2&&r.l===1&&r.vs[0].join()==='marta,dqkon,2,0'&&duels()[0].n==='constructor'&&rival('Nobody').w===0,'records '+JSON.stringify(duels()));
for(const id in FIGHTERS)keepDuel('Wwwwwwwwwwww',id,'black',true);for(let i=0;i<60;i++)keepDuel('P'+i,'boy','boy',i%2===0);ok(duels().length===40,'forty friends');keepDuel('Wwwwwwwwwwww','boy','duke',false);openRivals();step();draw();shot('rivals');tap('ArrowUp');ok(ui.riv.i===39,'the list goes round');draw();tap('Escape');ok(state==='arenamode','back from the records');draw();shot('mode');store.del('duels');openRivals();draw();shot('rivals0');was?store.set('duels',was):store.del('duels')}
// a look at the middle of a fight, with a boss
startArena('dqkon',3);A.t=60*150;A.next=1;p=G.ps[0];for(let i=0;i<420;i++){clear();bot(i);p.inv=2;step()}p.inv=0;draw();shot('fight');
startArena('marta',5);A.t=60*70;p=G.ps[0];for(let i=0;i<700;i++){clear();bot(i);p.inv=2;step()}p.inv=0;draw();shot('fight2');
}
toMenu();ok(JSON.stringify([store.get('save'),store.get('run'),store.get('stats'),store.get('meta'),store.get('best')])===before,'the story, the trials and the statistics stay as they were');
out.push(fails?fails+' FAIL':'arena ok');return out.join('\n');
