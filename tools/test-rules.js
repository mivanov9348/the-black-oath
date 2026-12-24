// Checks saving, shops, games of chance, potions, retries and that every letter can be reached
muted=true;window.requestAnimationFrame=()=>0;
const out=[],ok=(c,m)=>out.push((c?'ok    ':'FAIL  ')+m),run=(n,k={})=>{for(let i=0;i<n;i++){for(const q in K)K[q]=0;Object.assign(K,k);step()}},tap=k=>{hit[k]=1;run(1,{[k]:1})};
const at=(id,seen=true)=>{if(seen)for(const t in TALK)G.seen[t]=1;loadStage(STAGES.findIndex(s=>s.id===id));setState('play')};
newGame();let p=G.ps[0];
// letters
for(const s of STAGES)for(const [k,x,y,id] of s.items||[])if(k==='letter'){
  at(s.id);const t=L.plats.find(q=>x>=q[0]&&x<=q[0]+q[2]&&q[1]>y&&q[1]-y<45),low=L.plats.filter(q=>q[0]+q[2]<=t[0]&&q[1]>t[1]).sort((a,b)=>b[0]-a[0])[0];let got=false;
  for(let tries=0;tries<12&&!got;tries++){queue=[];ens=[];bad=[];spawnT=1e9;p.dead=0;p.hearts=5;p.x=low[0]+20;p.y=low[1];p.vx=p.vy=0;cam=Math.max(0,p.x-250);
    for(let i=0;i<140&&state==='play';i++){const edge=low[0]+low[2]-14+tries;if(p.on&&p.x>edge&&p.x<low[0]+low[2]+6)hit.ArrowUp=1;if(!p.on&&p.vy>-1&&p.dj)hit.ArrowUp=1;run(1,{ArrowRight:p.x<x-3?1:0,ArrowUp:p.vy<0?1:0})}got=state==='letter'}
  ok(got&&G.letters.includes(id),'letter '+id+' in '+s.id+' can be reached');
}
// save, continue, retry
at('camp');p.gold=321;p.maxH=7;p.mel=3;loadStage(G.lv);const before=JSON.stringify([L.id,gearOf(p),G.letters]);
G={lv:0,ps:[mkPlayer()],letters:[],flags:{},seen:{}};continueGame();p=G.ps[0];ok(JSON.stringify([L.id,gearOf(p),G.letters])===before,'continue restores the stage, gear and letters');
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
setState('menu');ui.main={};run(2);const n=mainMenu().length;ok(n===5&&mainMenu()[0][0]==='Continue','main menu offers Continue');tap('ArrowDown');tap('Enter');ok(state==='menu'&&ui.sure,'New Game asks before erasing the save');tap('ArrowDown');ok(!ui.sure,'moving away cancels it');tap('Enter');ok(state==='controls','Controls open from the menu');run(3);tap('Escape');ok(state==='menu','and close again');
at('forest');run(5);tap('KeyP');run(2);ok(state==='pause','P pauses');tap('KeyP');ok(state==='play','P resumes');
// secret scene
G.letters=Object.keys(LETTERS);openChoice();run(40);tap('Enter');run(20);hit.Escape=1;run(1);ok(ui.talk.lines===TALK.secret,'all letters unlock the extra scene');run(20);hit.Escape=1;run(1);ok(state==='win'&&!store.get('save'),'the ending clears the save');
// text must fit its box
const long=[];for(const t in TALK)for(const [w,s] of TALK[t])if(wrap(s,w==='narrator'?578:510,14).length>(w==='narrator'?4:3))long.push(t);for(const q in NPCS)for(const s of NPCS[q].talk)if(wrap(s,510,14).length>3)long.push(q);for(const q in LETTERS)if(wrap(LETTERS[q].x,320,14.5).length>5)long.push(q);ok(!long.length,'all texts fit '+long);
return out.join('\n');
