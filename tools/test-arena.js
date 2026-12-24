// Argument: 'checks' (powers, weapons, bosses, menus), or fighters for the bot such as 'boy,pip'. Without it: everything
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
for(const id of bots){
  startArena(id,lives);let f=0,most=0,yy=0,seen=new Set();const t0=performance.now();
  try{while(state==='play'&&f<60*60*12&&performance.now()-t0<7000){clear();bot(f);const p=G.ps[0],wasY=p.atk&&p.atk.k==='y';step();f++;most=Math.max(most,ens.length);if(boss)seen.add(boss.t);
    if(!wasY&&p.atk&&p.atk.k==='y')yy++;
    if([p.x,p.y,p.hearts,G.score].some(v=>!Number.isFinite(v))||p.x<-5||p.x>W+5||shots.length>200){ok(false,id+' bad state '+[p.x,p.y,p.hearts,G.score,shots.length]);break}
    if(ens.some(e=>!Number.isFinite(e.x+e.y+e.hp))){ok(false,id+' bad enemy');break}
    if(f%97===0)draw();
  }}catch(err){ok(false,id+' '+err.stack.split('\n').slice(0,3).join(' | '))}
  out.push(`${id}: ${fmtTime(A.t)}, score ${G.score}, kills ${G.kills}, streak ${G.ps[0].bestChain}, x${G.ps[0].topMult}, Y ${yy}, bosses beaten ${A.bosses}, met ${[...seen]}, most ${most}, state ${state}`);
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
toMenu();for(let i=0;i<20;i++){clear();step()}shot('menu');const at=mainMenu().findIndex(q=>q[0]==='The Arena');ok(at>0,'menu entry');newGame('Tester');newTrial('boy');toMenu();ui.main={i:3};shot('menu9');for(const [k,v] of old_)v==null?store.del(k):store.set(k,v);career=JSON.parse(c0);meta=JSON.parse(m0);openControls('menu');shot('controls');
openArena();for(let i=0;i<10;i++){clear();step()}ui.arena.i=0;tap('ArrowRight');ok(ui.arena.i===1,'right');tap('ArrowDown');ok(ui.arena.i===1+COLS,'down');shot('choose');tap('ArrowUp');ok(ui.arena.i===1,'up');ui.arena.i=COLS-1;tap('ArrowDown');ok(ui.arena.i===nFighters()-1,'down in the last column '+ui.arena.i);ui.arena.i=9;tap('Enter');ok(ui.arena.step===1,'lives');ui.arena.i=9;shot('lives');tap('Escape');ok(ui.arena.step===0&&state==='arena','back');tap('Enter');ui.arena.l=0;tap('Enter');ok(state==='play'&&G.ps[0].lives===1&&G.ps[0].tool==='hammer','the fight starts '+state+' '+G.ps[0].lives);
tap('Escape');ok(state==='pause','pause');draw();shot('pause');
// a look at the middle of a fight, with a boss
startArena('dqkon',3);A.t=60*150;A.next=1;p=G.ps[0];for(let i=0;i<420;i++){clear();bot(i);p.inv=2;step()}p.inv=0;draw();shot('fight');
startArena('marta',5);A.t=60*70;p=G.ps[0];for(let i=0;i<700;i++){clear();bot(i);p.inv=2;step()}p.inv=0;draw();shot('fight2');
}
toMenu();ok(JSON.stringify([store.get('save'),store.get('run'),store.get('stats'),store.get('meta'),store.get('best')])===before,'the story, the trials and the statistics stay as they were');
out.push(fails?fails+' FAIL':'arena ok');return out.join('\n');
