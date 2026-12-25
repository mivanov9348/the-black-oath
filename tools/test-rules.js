// Checks saving, shops, games of chance, potions, retries and that every letter can be reached
muted=true;window.requestAnimationFrame=()=>0;
const out=[],ok=(c,m)=>out.push((c?'ok    ':'FAIL  ')+m),run=(n,k={})=>{for(let i=0;i<n;i++){for(const q in K)K[q]=0;Object.assign(K,k);step()}},tap=k=>{hit[k]=1;run(1,{[k]:1})};
const at=(id,seen=true)=>{if(seen)for(const t in TALK)G.seen[t]=1;loadStage(STAGES.findIndex(s=>s.id===id));setState('play')};
newGame();let p=G.ps[0];
// letters
for(const s of STAGES)for(const [k,x,y,id] of s.items||[])if(k==='letter'){
  at(s.id);const t=L.plats.find(q=>x>=q[0]&&x<=q[0]+q[2]&&q[1]>y&&q[1]-y<45),low=L.plats.filter(q=>q[0]+q[2]<=t[0]&&q[1]>t[1]).sort((a,b)=>b[0]-a[0])[0];let got=false;
  for(let tries=0;tries<12&&!got;tries++){queue=[];ens=[];bad=[];spawnT=1e9;p.dead=0;p.hearts=5;p.x=low[0]+20;p.atk=null;p.y=low[1];p.vx=p.vy=0;cam=Math.max(0,p.x-250);
    for(let i=0;i<140&&state==='play';i++){const edge=low[0]+low[2]-14+tries;if(p.on&&p.x>edge&&p.x<low[0]+low[2]+6)hit.ArrowUp=1;if(!p.on&&p.vy>-1&&p.dj)hit.ArrowUp=1;run(1,{ArrowRight:p.x<x-3?1:0,ArrowUp:p.vy<0?1:0})}got=state==='letter'}
  ok(got&&G.letters.includes(id),'letter '+id+' in '+s.id+' can be reached');
}
// save, continue, retry
at('camp');p.gold=321;p.maxH=7;p.mel=3;loadStage(G.lv);const before=JSON.stringify([L.id,gearOf(p),G.letters]);
G={lv:0,ps:[mkPlayer()],letters:[],flags:{},seen:{},stats:newStats()};continueGame();p=G.ps[0];ok(JSON.stringify([L.id,gearOf(p),G.letters])===before,'continue restores the stage, gear and letters');
at('pass');p.gold=0;p.bow='tri';p.ar=3;retry();ok(p.gold===321&&p.ar===0&&L.id==='pass','retry restores the gear from the start of the stage');
// shop
at('market');p.gold=100;SERVICES.shop({id:'marta',d:NPCS.marta});run(10);const h=p.maxH;tap('ArrowDown');tap('ArrowDown');const price=priceOf(WARES.heart,p);tap('Enter');ok(price>100?p.maxH===h&&p.gold===100:p.maxH===h+1,'cannot buy without enough gold (price '+price+')');
p.gold=500;tap('Enter');ok(p.maxH===h+1&&p.gold===500-price,'buying takes the exact price');
// potion
at('forest');p.potions=1;p.hearts=1;run(5);tap('KeyU');ok(p.potions===0&&p.hearts===4,'potion restores 3 hearts');
// towns are safe and have an exit
at('market');run(30);tap('KeyQ');ok(!p.atk,'no fighting in town');cam=L.len-W;p.x=L.len-60;run(40,{ArrowRight:1});ok(L.id==='village','the right edge of town leads to the next chapter');
// dice: simulate a sensible player
let bal=0,wins=0,N=60000;for(let i=0;i<N;i++){const a=handOf(foeRolls()[1]).v,b=handOf(foeRolls()[1]).v;if(a>b){bal++;wins++}else if(a<b)bal--}ok(Math.abs(bal/N)<.02,'dice are fair: a sensible player wins '+(100*wins/N).toFixed(1)+'%, balance '+(100*bal/N).toFixed(2)+'% of the bet');
p.gold=100;SERVICES.dice({id:'finn',d:NPCS.finn});run(10);let good=true;for(let i=0;i<40;i++){p.gold=100;const b=BETS[ui.dice.bet];while(ui.dice.phase!=='bet'||i>=0&&ui.dice.spin)run(1);tap('Enter');run(45);tap('Enter');run(140);if(![100-b,100,100+b].includes(p.gold)||ui.dice.phase!=='bet')good=false}ok(good,'dice always pay out exactly the bet');
p.gold=0;tap('Enter');ok(p.gold===0&&ui.dice.phase==='bet','no betting without gold');
p.gold=100;SERVICES.cups({id:'silvia',d:NPCS.silvia});good=true;run(10);for(let i=0;i<12;i++){p.gold=100;tap('Enter');for(let q=0;q<900&&ui.cups.phase!=='pick';q++)run(1);while(ui.cups.sel!==ui.cups.pos[ui.cups.pea])tap(ui.cups.sel<ui.cups.pos[ui.cups.pea]?'ArrowRight':'ArrowLeft');tap('Enter');if(p.gold!==110)good=false;run(90)}ok(good,'following the pea always wins');
// menus
const type=t=>{typed=t;run(1)},menuAt=t=>mainMenu().findIndex(q=>q[0].startsWith(t));
setState('menu');ui.main={};run(2);ok(mainMenu()[0][0]==='Continue: Rowan','main menu offers Continue with the name');
ui.main.i=menuAt('New Game');tap('Enter');run(3);ok(state==='newgame','New Game opens the choice of lives');tap('Enter');ok(state==='newgame'&&ui.pick.sure,'it asks before replacing the save');tap('Enter');ok(state==='name','then it asks for a name');
run(10);type('mmaks-Ивo!? 123456');ok(ui.name.v==='mmaks-Ивo123','letters, digits and hyphens, 12 at most: '+ui.name.v);tap('Backspace');run(3);tap('Enter');ok(G.name==='Mmaks-Ивo12'&&L.id==='home'&&!muted===false,'the story starts with that name');
p=G.ps[0];ok(p.mel===0&&!p.head&&!p.body&&!p.hands&&!p.feet,'a boy with a dagger and no armour');
run(20);tap('Enter');ok(state==='talk'&&!ui.talk.lines.some(q=>/Rowan/.test(q[1])),'dialogues use the chosen name');
setState('menu');ui.main={i:menuAt('Controls')};tap('Enter');ok(state==='controls','Controls open from the menu');run(3);tap('Escape');ok(state==='menu','and close again');
at('forest');run(5);tap('KeyP');run(2);ok(state==='pause','P pauses');tap('KeyP');ok(state==='play','P resumes');
// turn and strike
const arena=()=>{at('forest');p=G.ps[0];queue=[];ens=[];bad=[];spawnT=1e9;p.x=200;p.y=GY;run(3);p.inv=1e9;p.face=1;return spawn('ogre',165,GY)};
let e=arena();e.hp=1e6;run(1,{ArrowLeft:1,KeyQ:1});p.face=1;p.atk=null;p.vx=0;hit.KeyQ=1;let h0=e.hp;for(let i=0;i<12;i++)run(1,{ArrowLeft:1});ok(e.hp<h0&&p.face===-1,'arrow back + strike hits the enemy behind');
e=arena();e.hp=1e6;h0=e.hp;tap('KeyW');run(8);ok(p.face===1&&p.atk.k==='w','a heavy strike to the right is on its way');hit.KeyQ=1;run(1,{ArrowLeft:1});ok(p.face===-1&&p.atk.k==='q','a strike in the other direction replaces it at once');run(10,{ArrowLeft:1});ok(e.hp<h0,'and it hits');
// blood
opts.blood=true;e=arena();stains=[];parts=[];p.face=-1;tap('KeyQ');for(let i=0;i<70;i++)run(1);ok(stains.length>0,'blood leaves stains: '+stains.length);
opts.blood=false;e=arena();stains=[];parts=[];p.face=-1;tap('KeyQ');let red=0;for(let i=0;i<70;i++){run(1);red+=parts.filter(q=>q.b).length}ok(!stains.length&&!red,'no blood when it is switched off');opts.blood=true;
// armour
at('forest');p.body=0;giveArmor(p,'body',2);ok(p.body===2&&p.arm===2,'chain mail gives two grey hearts');const hh=p.hearts;p.inv=0;hurtPlayer(p);p.inv=0;hurtPlayer(p);ok(p.hearts===hh&&p.arm===0,'they take the first two hits');p.inv=0;hurtPlayer(p);ok(p.hearts===hh-1,'the third one hurts');
const g0=p.gold;giveArmor(p,'body',1);ok(p.body===2&&p.gold===g0+15,'worse armour turns into gold');const d0=bladeDmg(p);giveArmor(p,'hands',3);ok(bladeDmg(p)>d0,'gauntlets add damage');
// secret rooms
at('forest');queue=[];ens=[];spawnT=1e9;let d=doors[0];p=G.ps[0];p.x=d.x-10;p.y=d.y;cam=p.x-200;run(3);ok(!nearDoor(),'a secret door is closed at first');p.face=1;tap('KeyW');run(30);ok(d.open,'a strike opens it');run(10);tap('Enter');ok(L.room==='loot','Enter leads inside');const cam0=stash.cam;for(let i=0;i<320&&L.room;i++)run(1,{ArrowRight:1});ok(L.id==='forest'&&!L.room&&Math.abs(cam-cam0)<5&&doors[0].used&&G.stats.total.doors===1,'and back to the same place');
// relics and trials
for(const k in UNLOCKS)meta.un[k]=1;newTrial('boy');p=G.ps[0];ok(p.lives===1&&p.maxH===5&&stagesOf().length===8,'a trial has one life, six floors and two markets');let every=true;for(const k in RELICS){try{addRelic(p,k)}catch(q){every=false}}setState('play');run(200,{ArrowRight:1});ok(every&&p.relics.length===Object.keys(RELICS).length,'all relics work together');
newTrial('boy');p=G.ps[0];p.gold=77;addRelic(p,'whet');loadStage(1);const r0=JSON.stringify([L,gearOf(p)]);G={ps:[mkPlayer()],stats:newStats()};continueGame('run');p=G.ps[0];ok(JSON.stringify([L,gearOf(p)])===r0,'a saved trial continues with the same floor, relics and gold');
p.relics=['phoenix'];p.lives=1;p.hearts=1;p.arm=0;p.inv=0;setState('play');hurtPlayer(p);ok(p.hearts===3&&!p.dead&&!p.relics.length,'the Phoenix Feather saves once');p.hearts=1;p.inv=0;p.arm=0;hurtPlayer(p);run(120);ok(state==='trialend'&&!store.get('run'),'death ends the trial and removes its save');
// old saves
store.set('save',{v:1,id:'pass',score:5,kills:1,gear:{mel:3,bow:null,ar:0,rage:0,gold:9,potions:1,maxH:7,sharp:1,lives:5},letters:['l1'],flags:{},seen:{}});continueGame();p=G.ps[0];ok(L.id==='pass'&&SW[p.mel].n==='Cedric’s Sword'&&p.body===2&&G.name==='Rowan','a save from version 2 still works');
// secret scene
G.letters=Object.keys(LETTERS);G.camp='main';loadStage(STAGES.length-1);G.letters=Object.keys(LETTERS);openChoice();run(40);tap('Enter');run(20);hit.Escape=1;run(1);ok(ui.talk.src===TALK.secret,'all letters unlock the extra scene');run(20);hit.Escape=1;run(1);ok(state==='win'&&store.get('save').camp==='prince','after the ending the save waits at the next life');ok(meta.endings.break&&meta.chron.length>0,'the chronicle has a new page');
run(60);tap('Enter');ok(G.camp==='prince'&&L.id==='p_road'&&G.ps[0].cls==='prince','the life goes on as the Prince');loadStage(PRINCE.length-1);openChoice();run(40);tap('Enter');run(20);hit.Escape=1;run(1);ok(state==='win'&&!store.get('save'),'the second ending finishes the story');
meta.endings={};meta.king=null;newLife('black','Boris');loadStage(BLACK.length-1);G.ps[0].maxH=9;G.ps[0].sharp=4;finishStory('eternal');ok(store.get('save').camp==='rebel'&&store.get('save').gear.mel===1&&store.get('save').gear.maxH===5&&store.get('save').name==='Robin','the Rebel is somebody else and starts with a rusty sword');ok(EN.you.name==='KING BORIS'&&EN.you.hp===400&&named('{king} and Rowan').startsWith('Boris'),'the Rebel fights the king from the life before');continueGame();ok(L.id==='r_home'&&G.ps[0].cls==='rebel','continue as the Rebel');
// a save from the middle of the story, made before new levels were added
store.set('save',{v:3,camp:'black',name:'Old',id:'b_road',score:5,kills:3,gear:{...gearOf(mkPlayer()),cls:'black',mel:8,maxH:8,gold:77},letters:[],flags:{},seen:{}});continueGame();ok(L.id==='b_road'&&G.ps[0].gold===77&&G.ps[0].maxH===8&&stagesOf()[G.lv+1].id==='b_river','an old save goes on in the same level and meets the new one next');
store.set('save',{v:3,camp:'black',name:'Old',id:'b_throne',score:5,kills:3,gear:gearOf(mkPlayer()),letters:[],flags:{},seen:{}});continueGame();ok(L.id==='b_throne','an old save after the new level stays where it was');
G.name='Wwwwwwwwwwww';meta.king={n:'Wwwwwwwwwwww'};// the widest name
// the dream of the feast: Cedric's gear during it, the hero's own gear after it
G.name='Rowan';newGame('Rowan');p=G.ps[0];p.gold=55;p.mel=6;p.maxH=8;at('feast');p=G.ps[0];ok(p.cls==='cedric'&&p.mel===4&&store.get('save').gear.mel===6&&store.get('save').gear.gold===55,'in the dream the hero is Cedric, the save keeps the hero');retry();ok(G.ps[0].cls==='cedric'&&G.start.gear.mel===6,'a retry stays in the dream');continueGame();ok(L.id==='feast'&&G.ps[0].cls==='cedric','continue inside the dream');
p=G.ps[0];for(const t in TALK)G.seen[t]=1;setState('play');G.bi=1;queue=[];ens=[];cam=L.len-W;p.x=cam+150;p.y=GY;run(200);ok(boss&&boss.t==='oath','the oath comes');for(let i=0;i<900;i++){run(1);p=G.ps[0]}ok(!p.dead&&!p.out&&state==='play','the oath cannot kill Cedric: '+p.hearts);damage(boss,1e6,'fire',1,0);ok(boss&&!clearT,'and it cannot be beaten');
for(let i=0;i<700&&state==='play';i++)run(1,{ArrowDown:1});ok(state==='clear','kneeling ends it: '+state);run(30);tap('Enter');ok(L.id==='throne'&&G.ps[0].cls==='boy'&&G.ps[0].mel===6&&G.ps[0].gold===55&&G.ps[0].maxH===8,'and the hero wakes up with everything');
// parry
const duelAt=(parry,wait)=>{newLife('prince','Rowan');p=G.ps[0];p.parry=parry;for(const t in TALK)G.seen[t]=1;loadStage(0);setState('play');queue=[];ens=[];spawnT=1e9;p.x=200;p.y=GY;run(40);p.inv=0;p.arm=0;p.hearts=5;const k=spawn('knight',300,GY);hit.KeyQ=1;run(wait);hurtPlayer(p,false,k);return k};
let k0=duelAt(1,4);ok(p.hearts===5&&p.inv===34&&k0.stun>0,'a quick strike in time parries: '+p.hearts);k0=duelAt(0,4);ok(p.hearts===5,'without the lesson too');k0=duelAt(0,8);ok(p.hearts===4,'but only in the first moment');k0=duelAt(1,8);ok(p.hearts===5,'the lesson gives more time');k0=duelAt(1,14);ok(p.hearts===4,'too early does not help');
p.inv=0;p.atk={k:'q',f:3,ok:true};bad=[];ok(!parried(p,{kind:'shock'})&&parried(p,{kind:'arrow',x:0,y:0,vx:-3}),'arrows can be parried, waves in the ground cannot');
// keep or let go, and the third ending
const beat=(id,n)=>{newLife('black','Rowan');for(const t in TALK)G.seen[t]=1;loadStage(BLACK.findIndex(s=>s.id===id));setState('play');finishBoss();ok(state==='decide',id+' asks for a decision');run(30);if(n)tap('ArrowRight');const h=G.ps[0].maxH;tap('Enter');return h};
let mh=beat('b_march',0);ok(G.flags.fate_tomas_b==='keep'&&G.ps[0].maxH===mh+1&&state==='talk','keeping him gives a heart');beat('b_march',1);ok(G.flags.fate_tomas_b==='free','or he goes free');
const ends=f=>{G.flags=f;loadStage(BLACK.length-1);return endingsNow().length+' '+L.ally().length};ok(ends({fate_tomas_b:'free',fate_dqkon:'free',fate_botev:'free'})==='3 0'&&ends({fate_tomas_b:'free',fate_dqkon:'free',fate_botev:'keep'})==='2 1','the door opens only for a king who let all three go');
// the Count's offer comes back after a retry
newLife('prince','Rowan');for(const t in TALK)G.seen[t]=1;loadStage(PRINCE.length-1);setState('play');queue=[];ens=[];cam=L.len-W;p=G.ps[0];p.x=cam+150;p.y=GY;run(120);ok(state==='decide','the Count makes his offer');run(30);tap('ArrowRight');tap('Enter');ok(state==='talk'&&G.flags.count==='no','refusing');run(20);hit.Escape=1;run(40);ok(state==='play'&&allies.map(a=>a.t).join()==='joan,musashi','Joan and Musashi come to help');retry();setState('play');ok(!G.flags.count,'after a retry he asks again');
// a boss that vanishes while the hero lies dead must come back to a real place
{let lost='';for(const [t,st,tm] of[['dqkon','fade',40],['dracula','fade',40],['mordren','vanish',40],['suit','spikes',70],['kuker','bells',60]]){newLife('prince','Rowan');for(const q in TALK)G.seen[q]=1;loadStage(0);setState('play');queue=[];ens=[];spawnT=1e9;p=G.ps[0];cam=L.len-W;p.x=cam+200;p.y=GY;boss=spawn(t,cam+400,GY);boss.boss=true;bossIntro=0;boss.st=st;boss.tm=tm;p.inv=0;p.arm=0;p.hearts=1;hurtPlayer(p);for(let i=0;i<70;i++)run(1);if(ens.some(q=>!Number.isFinite(q.x+q.y))||bad.some(b=>!Number.isFinite(b.x)))lost+=t+' '}ok(!lost,'bosses do not get lost while the hero is down '+lost)}
// missions
{store.set('save',{v:3,camp:'prince',name:'Old',id:'p_town',gear:gearOf(mkPlayer()),letters:[],flags:{},seen:{}});const s0=JSON.stringify(store.get('save'));meta.endings={};meta.missions={};ok(!lastOpen()&&!boardOpen(),'the last story and the board are locked at first');meta.endings={king:1,mercy:1,open:1};ok(lastOpen()&&['prince','black','rebel'].every(heroOpen),'and open later');
let good=true;for(const m of MISSIONS){startMission(m);for(const t in TALK)G.seen[t]=1;setState('play');G.ps[0].inv=1e9;if(m.stage.find){const x0=items.filter(i=>i.k==='thing').map(i=>i.x);queue=[];spawnT=1e9;for(let i=0;i<900;i++)run(1,{ArrowRight:1});}nextStage();if(state!=='talk')good=m.stage.id;hit.Escape=1;run(12);hit.Escape=1;run(1);if(state!=='clear')good=m.stage.id+' '+state;run(30);tap('Enter');if(state==='talk'){run(12);hit.Escape=1;run(1)}if(state!=='board'||!missionDone(m.stage.id))good=m.stage.id+' '+state}
ok(good===true,'every mission can be finished '+good);ok(['prince','black','rebel'].every(h=>meta.missions['end_'+h])&&JSON.stringify(store.get('save'))===s0&&!store.get('mission'),'five missions end with a scene, and the story save is untouched')}
{const m=MISSIONS.find(q=>q.stage.id==='m_children');startMission(m);for(const t in TALK)G.seen[t]=1;setState('play');queue=[];spawnT=1e9;const x=Math.min(...items.filter(i=>i.k==='thing').map(i=>i.x));p=G.ps[0];for(let i=0;i<1500;i++){queue=[];ens=[];p.inv=9;const a=items.find(i=>i.k==='thing');if(a&&Math.abs(a.x-p.x)<24){p.x=a.x+30}run(1,{ArrowRight:1});if(p.y>GY)p.y=100}ok(cam<=x,'the camera waits for whoever is left behind')}
G.name='Wwwwwwwwwwww';meta.king={n:'Wwwwwwwwwwww'};
// text must fit its box
const long=[];for(const t in TALK)for(const [w,s] of TALK[t])if(wrap(named(s),w==='narrator'?578:510,14).length>(w==='narrator'?4:3))long.push(t);for(const q in NPCS)for(const s of NPCS[q].talk)if(wrap(s,510,14).length>3)long.push(q);for(const q in LETTERS)if(wrap(named(LETTERS[q].x),320,14.5).length>5)long.push(q);ok(!long.length,'all texts fit '+long);
return out.join('\n');
