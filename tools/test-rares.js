// Rare gear, the dive (once for every enemy) and what the own hero wears. Prints FAIL when something is wrong
window.TESTING=1;muted=true;const out=[];let fails=0;const ok=(c,m)=>{if(!c){fails++;out.push('FAIL '+m)}else out.push('ok '+m)};
const clear=()=>{for(const k in hit)delete hit[k]},run=n=>{for(let i=0;i<n;i++){freeze=0;step()}},tap=k=>{run(9);clear();hit[k]=1;step();clear();run(1)};let p,e,o,h;
const go_=(...w)=>{ME.wear=w;ME.blade='';G=freshGame('main','Martin');Object.assign(G.ps[0],{mel:4,maxH:6});loadStage(1);for(const t in TALK)G.seen[t]=1;setState('play');queue=[];ens=[];bad=[];spawnT=1e9;wild=null;L={...L,props:null,extra:null};p=G.ps[0];p.x=300;p.y=GY;p.inv=0;p.face=1;run(3);p.inv=0;return p};
const foe=(x,t='knight',hp=1e5)=>{const e=spawn(t,x,GY);e.hp=e.max=hp;e.shield=false;e.cd=1e9;return e},land=(e,k='q')=>{strike(p,{k,hits:new Set()},ATK[k]);freeze=0};
makeHero(0,'Martin',null);
// the dive
go_();e=foe(300);p.y=GY-90;p.on=false;p.vy=0;h=e.hp;let dives=0;for(let i=0;i<260;i++){e.x=p.x;p.inv=9;K.ArrowDown=1;if(!p.atk)hit.KeyQ=1;const was=e.hp;freeze=0;step();clear();if(e.hp<was)dives++;if(p.on)break}K.ArrowDown=0;ok(dives===1&&p.on,'one dive for one enemy before the ground: '+dives);
go_();e=foe(300);o=foe(420);const dive=q=>{p.x=q.x;p.y=q.y-q.h-30;p.vy=3;p.on=false;p.atk={k:'q',f:HANG+1,ok:1,down:true,y0:p.y-40,hits:new Set()};const w=q.hp;run(12);return q.hp<w};
ok(dive(e),'the first one');ok(p.pogo>0,'he bounces');ok(dive(o),'another enemy in the same jump');ok(!dive(e),'the first one not again');for(let i=0;i<90&&!p.on;i++)run(1);run(30);ok(p.on&&!p.dived,'he stands');ok(dive(e),'after the ground again');
go_();p.y=GY-60;p.on=false;p.atk={k:'q',f:8,ok:1,down:true,y0:p.y,hits:new Set()};run(30);ok(p.on,'a miss lands');
// wearing
ME.rares=Object.keys(RARES);ME.wear=[];ok(!toggleWear('owl')&&!toggleWear('glass')&&ME.wear.length===2,'two pieces');ok(toggleWear('cloud')&&ME.wear.length===2,'not three');ok(!toggleWear('thorns')&&ME.wear.join()==='glass,thorns','another helmet takes the place of the first');ok(!toggleWear('glass')&&ME.wear.join()==='thorns','off');ok(cleanWear(['owl','thorns','x',5,'glass','cloud']).join()==='owl,glass','a strange list becomes a real one');
// effects
go_('thorns');e=foe(320);hurtPlayer(p,false,e);ok(e.hp<1e5&&p.hearts===5,'thorns');go_('thorns');hurtPlayer(p,false,{kind:'arrow',x:0,y:0,vx:1});ok(p.hearts===5,'not against arrows');
go_('last');p.hearts=1;e=foe(330);hurtPlayer(p,false,e);ok(p.hearts===1&&!p.dead&&e.stun>0,'the helmet holds');p.inv=0;hurtPlayer(p,false,e);ok(p.dead>0,'once');go_('last');hurtPlayer(p,true);ok(p.dead>0||p.hearts<6,'not against a hole');
go_('bells');e=foe(350);hit.Space=1;run(1);clear();ok(e.stun>60,'the bells');run(40);e.stun=0;hit.Space=1;run(1);clear();ok(!e.stun,'they need a rest');
go_('ravens');e=foe(325);for(let i=0;i<3;i++)land(e);ok(!shots.length,'not yet');land(e);ok(shots.filter(s=>s.pic==='raven').length===2,'two ravens');h=e.hp;run(100);draw();ok(e.hp<h,'they strike');go_('ravens');e=foe(325);for(let i=0;i<4;i++)land(e);ens=[];run(170);ok(!shots.length,'and they do not stay for ever');
go_();const d0=bladeDmg(p);go_('glass');ok(Math.abs(bladeDmg(p)-2*d0)<.001,'glass strikes twice as hard');hurtPlayer(p);ok(p.hearts===4,'and breaks');p.inv=0;p.arm=1;hurtPlayer(p);ok(p.arm===0&&p.hearts===3,'armour and heart');
go_('thief');e=foe(325);items=[];for(let i=0;i<60;i++)land(e);ok(items.length>0&&e.robbed===4,'gold, but not without end');
go_('giant');e=foe(410);o=foe(240);hit.KeyW=1;run(1);clear();run(20);ok(e.hp<1e5&&e.stun>0&&o.hp===1e5,'the ground splits in front only');draw();
go_('archer');giveBow(p,'bow',9);for(let i=0;i<4;i++){ens=[];e=foe(380);hit.KeyT=1;run(1);clear();run(30)}ok(p.ar===7,'every second arrow comes back: '+p.ar);go_('archer');giveBow(p,'tri',2);e=foe(380);p.ab=1;hit.KeyT=1;run(1);clear();run(30);ok(p.ar===2,'three arrows are one shot: '+p.ar);p.ab=1;p.ar=1;p.bow='tri';hit.KeyT=1;run(1);clear();run(30);ok(p.ar===1&&p.bow==='tri','the last arrow too');
go_('cloud');ok(p.dj===2,'one more jump');go_('wolf');kill(foe(600));ok(p.wolf>200,'the wolf runs');K.ArrowRight=1;run(30);K.ArrowRight=0;ok(p.vx>2.7,'fast: '+p.vx.toFixed(1));
go_('ember');e=foe(345);hit.Space=1;run(1);clear();run(60);draw();ok(e.hp<1e5,'fire behind him');
go_('owl');wild={ps:[{k:'bush',x:420,on:0},{k:'statue',x:460,b:200,on:0},{k:'crumble',x:480,b:220,c:60,on:0}],birds:[]};doors=[{x:500,y:200,kind:'loot'}];drawOwl(p);doors[0].x=1300;drawOwl(p);ok(true,'the owl sees');
// pictures, all pairs, with every face
for(const a in RARES)for(const b in RARES){const w=cleanWear([a,b]);for(const s of[{},{on:true},{crouch:true,on:true},{atk:{k:'w',f:18}},{roll:9}])drawHero({...mkPlayer(),look:newLook(),wear:w,body:2,inv:0,...s});drawFace(newLook(),100,100,1,{wear:w})}ok(true,'everything can be drawn');
// where it comes from
ME.rares=[];ME.wear=[];ME.beat={};ME.rooms={};ME.clean=0;go_();setState('play');checkBlades();ok(!ME.rares.length,'nothing at the beginning');ME.rooms.forest=1;checkBlades();ok(ME.rares.join()==='owl'&&ME.wear.join()==='owl'&&p.wear.join()==='owl','found, and put on at once');
go_();G.at={...levelStat(G.stats)};const c0=ME.clean;levelDone();ok(ME.clean===c0+1&&ME.rares.includes('glass')&&!ME.wear.includes('glass'),'a level without a hit gives the glass mail, but he does not put it on');go_();hurtPlayer(p);levelDone();ok(ME.clean===c0+1,'with a hit it does not count');
ME.beat={rook:2,troll:2,vane:1,harrow:1,mordren:1,kuker:1,joan:1,gorr:1};ME.rooms={forest:1,pass:1,lair:1};checkBlades();ok(ME.rares.length===12,'all twelve can be found');ok(ME.wear.length===2&&ME.wear.every(k=>ME.rares.includes(k)),'two of them on');
// a hero from an older version
const old=JSON.parse(JSON.stringify(ME));for(const k of['rares','wear','clean'])delete old[k];store.set('hero',old);useHero(0);ok(ME.rares.length===11&&ME.wear.length===2&&ME.clean===0,'an older hero gets what he has earned: '+ME.rares.length);
// the second page
openCamp();run(9);openBlades('camp');tap('ArrowRight');ok(ui.blades.tab===1,'the page of the rare gear');ME.wear=[];draw();tap('Enter');ok(ME.wear.length===1,'on');tap('Enter');ok(!ME.wear.length,'off');for(let i=0;i<12;i++){draw();tap('ArrowDown')}ok(ui.blades.k===0,'around');tap('ArrowLeft');ok(!ui.blades.tab,'back to the blades');tap('Escape');ok(state==='camp','camp');draw();
// Arena and duels with every piece
ME.gear={...gearOf(mkPlayer()),mel:5,body:3,maxH:7};for(const id in RARES){ME.wear=[id];const c=myCard();for(const w of[false,true]){lanFight(['h0','h1'],{mode:'duel',l:1},'old',3,[c,c],w);A.intro=0;setState('play');const[a,b]=G.ps;b.rc={K:{},hit:{}};a.x=300;b.x=325;let low=0;
  for(let i=0;i<200&&state==='play';i++){freeze=0;if(i%34===0)hit[['KeyQ','KeyW','Space','KeyT'][i/34%4|0]]=1;const x=b.hearts+b.arm;step();if(i%20===0)draw();clear();low=Math.max(low,x-b.hearts-b.arm)}
  ok(a.wear.join()===id&&low<=(id==='glass'?4:3)&&[a,b].every(q=>Number.isFinite(q.x+q.y+q.hearts)),id+' in a duel, at most '+low)}
  startArena('h0',3);for(let i=0;i<150;i++){if(i%30===0)hit[['KeyQ','KeyW','Space'][i/30%3|0]]=1;step();clear()}ok(state==='play'||state==='arenaend',id+' in the Arena')}
out.push(fails?fails+' FAIL':'rares ok');return ARG==='all'?out.join('\n'):out.filter(l=>!l.startsWith('ok ')).join('\n');
