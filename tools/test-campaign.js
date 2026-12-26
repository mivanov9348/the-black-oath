// A bot plays the whole campaign with ordinary key presses, from New Game to the ending.
// Argument: 'break' or 'crown' for the first story, 'king', 'free', 'mercy' or 'eternal' for the second life, 'home', 'rest' or 'hammer' for the Names on the Wall, 'finish', 'bury' or 'shovel' for the Gravedigger, 'open' or 'guard' for the Rebel, 'door' (third ending of the Black King), 'table' (the last feast), a mission such as 'm_goose', 'run' for the Trials
muted=true;window.requestAnimationFrame=()=>0;
const log=[],press=k=>{hit[k]=1;K[k]=1},t0=performance.now();
let f=0,stuck=0,mc=0,st=null,frames=0,deaths=0,retries=0,bossAt=0,shopStep=0,lastState='';
const note=()=>{if(st)log.push(`${st.id}: ${(frames/60)|0}s, boss at ${(bossAt/60)|0}s, deaths ${deaths}, retries ${retries}, gold ${G.ps[0].gold}, sword ${G.ps[0].mel}+${G.ps[0].sharp}, hearts ${G.ps[0].maxH}, letters ${G.letters.length}, armour ${SLOTS.map(s=>G.ps[0][s]).join('')}, rooms ${G.stats.total.doors}, level ${ME.lv}, blades ${ME.blades.length}, freed ${ME.saved}, fallen ${ME.wall.length}, relics ${G.ps[0].relics}`)};
// The levels built by hand: walls, levers, vines, gates, water, things that sink (js/terrain.js, js/hazards.js)
function terrainBot(p,mv,e){
  const c=wild.chase&&wild.chase.on<3,q=k=>wild.ps.filter(o=>o.k===k&&Math.abs((o.X??o.x)-p.x)<260);
  if(p.vine){const t=vineTip(p.vine);if(t.a>.3&&t.x>p.x-1&&Math.cos(tick*.034+p.vine.x)>0||t.a>.55)press('ArrowUp');K.ArrowRight=1;return null}
  // a lever that still has work to do comes before the way ahead
  const l=q('lever').find(o=>!o.on&&o.x>p.x-260&&o.x<p.x+130&&(o.x>cam+8));
  if(l&&!boss&&(!e||Math.abs(e.x-p.x)>60)){const d=l.x-p.x;mv=Math.abs(d)>22?Math.sign(d):0;
    if(p.y>l.b+30){if(Math.abs(d)<150&&p.on&&l.x>p.x){const s=plats.find(o=>!o.gr&&!o.solid&&o.y<p.y-20&&o.y>p.y-80&&Math.abs(o.x+o.w/2-p.x)<120);if(s){const m=s.x+s.w/2-p.x;mv=Math.abs(m)>14?Math.sign(m):0;if(!mv||Math.abs(m)<40)press('ArrowUp')}else press('ArrowUp')}else if(!p.on&&p.vy>-1&&p.dj)press('ArrowUp');if(!p.on)mv=Math.sign(d)}
    else if(Math.abs(d)<30&&f%14===0){if(d&&p.face!==Math.sign(d))mv=Math.sign(d);press('KeyQ')}}
  const w=q('watcher').find(o=>o.on<3&&Math.abs(o.X-p.x)<44&&Math.abs(o.y-p.y)<30);if(w&&!boss){mv=0;if((w.X>p.x)!==(p.face>0))mv=Math.sign(w.X-p.x);if(f%10===0)press('KeyQ')}
  const b=q('biter').find(o=>o.on<3&&o.x>p.x-8&&o.x<p.x+48&&Math.abs(o.y-p.y)<40);if(b&&!c){if(f%8===0)press('KeyQ');if(b.x-p.x<34)mv=b.on===2?-1:0}else if(b&&p.on)press('ArrowUp');
  const k=q('cart').find(o=>o.on===1&&o.v<0&&o.X>p.x-10&&o.X<p.x+58);if(k&&p.on)press('ArrowUp');
  // gates and oil have a rhythm
  if(!boss&&mv>0&&p.on){
    if(q('portc').some(o=>o.x-p.x>8&&o.x-p.x<46&&portT(o)>78&&portT(o)<200))mv=0;
    if(q('oil').some(o=>o.x-p.x>10&&o.x-p.x<48&&(o.p||0)>126&&o.p<207))mv=0;
    if(!c&&q('geyser').some(o=>o.x-p.x>8&&o.x-p.x<60&&geyT(o)>78&&geyT(o)<152)&&!(p.plat&&p.plat.move&&wild.ps.some(s=>s.plat===p.plat&&s.s>50)))mv=0;
    const j=q('gate').find(o=>o.plat&&o.x-p.x>0&&o.x-p.x<30);if(j)mv=0;
  }
  if(p.on&&q('oil').some(o=>Math.abs(o.x-p.x)<15&&o.p>134&&o.p<206))press('Space');
  for(const o of[...q('icicle'),...q('rubble'),...q('beam')])if(o.on===1&&p.on&&Math.abs(o.x-p.x)<(o.k==='beam'?36:16)){press('Space');mv=mv||1}
  if(q('beam').some(o=>o.on===2&&o.t>30&&o.x-p.x>0&&o.x-p.x<44)&&p.on)press('ArrowUp');
  for(const o of q('flyby'))if(o.on===1&&o.t>50&&o.t<215&&p.x>o.x+20&&p.x<o.x+60+o.b){const s=plats.filter(z=>!firm(z)&&!z.move&&z.y<p.y-20&&z.x+z.w>o.x&&z.x<o.x+o.b+60).sort((a,z)=>Math.abs(a.x+a.w/2-p.x)-Math.abs(z.x+z.w/2-p.x))[0];const up=p.on&&p.plat&&!firm(p.plat);if(up)mv=0;else if(s){const m=s.x+s.w/2-p.x;mv=Math.abs(m)>12?Math.sign(m):0;if(p.on&&Math.abs(m)<50)press('ArrowUp');if(!p.on&&p.vy>-1&&p.dj)press('ArrowUp')}}
  // water: be on a roof when it is high
  if(L.tide&&!boss){const y=waterY();if(p.wet>10){if(f%22===0)press('ArrowUp')}
    const roof=plats.filter(o=>o.look==='roof'&&o.x+o.w>p.x-20&&o.x<p.x+150&&o.y<p.y-10).sort((a,o)=>a.x-o.x)[0];if(roof&&p.on&&wild.wt%960>250&&wild.wt%960<800&&roof.x-p.x<26&&roof.x+roof.w>p.x)press('ArrowUp');if(!p.on&&roof&&p.vy>-1.5&&p.dj&&p.y>roof.y)press('ArrowUp')}
  // walls and holes
  if(p.wall&&mv===p.wall&&p.on)press('ArrowUp');if(p.wall&&!p.on&&p.vy>-1.5&&p.dj)press('ArrowUp');
  if(mv){const stands=x=>plats.some(o=>x>o.x&&x<o.x+o.w&&(firm(o)?topAt(o,x)>p.y-60&&topAt(o,x)<p.y+90:o.y>=p.y-3)),nx=p.x+mv*(12+Math.abs(p.vx)*2);
    if(p.on&&!stands(nx)){const v=q('vine').find(o=>o.x>p.x&&o.x-p.x<190);const ch=q('chand').find(o=>o.x>p.x&&o.x-p.x<190);
      if(v){const t=vineTip(v);if(!(t.a<-.34&&!v.rest)){mv=0}else{press('ArrowUp')}}
      else if(ch&&ch.plat.x-p.x>70)mv=0;
      else if(L.wind&&wild.gust<-.2)mv=0;else press('ArrowUp')}
    if(!p.on&&p.vy>1.5&&p.dj&&!plats.some(o=>p.x+mv*22>o.x&&p.x+mv*22<o.x+o.w&&topAt(o,p.x)>=p.y-2))press('ArrowUp')}
  return mv;
}
function play(){
  const p=G.ps[0];if(p.dead===79)deaths++;if(p.dead)return;
  if(boss&&EN[boss.t].endless&&boss.age>240){K.ArrowDown=1;return}
  if(p.hearts<=2&&p.potions)press('KeyU');
  if(L.town){
    if(nearRelic()&&p.maxH>3){press('Enter');return}
    const n=npcs.find(n=>!st.met[n.id]);
    if(n){if(Math.abs(n.x-p.x)<20){st.met[n.id]=1;press('Enter')}else press(n.x>p.x?'ArrowRight':'ArrowLeft')}else press('ArrowRight');return}
  if(nearGuest()){press('Enter');return}if(nearCaptive()&&!guarded()){press('Enter');return}const door=nearDoor();if(door){press('Enter');return}
  const n=nearNpc();if(n&&!st.met[n.id]){st.met[n.id]=1;press('Enter');return}
  const shut=L.props&&wild.hold&&wild.hold.on===1,e=ens.filter(e=>!e.hidden&&!(e.calm&&e.t==='lost')&&(e.boss||e.y<p.y+45)&&e.x>cam&&e.x<cam+W&&Math.abs(e.x-p.x)<(shut?W:170)).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];let mv=1;
  const it=items.find(i=>i.k!=='coin'&&i.x>cam&&Math.abs(i.x-p.x)<14&&i.y<p.y-46);
  if(it&&p.on&&!e)press('ArrowUp');if(it&&!p.on&&p.vy>-1&&p.dj)press('ArrowUp');
  const th=L.find&&!e&&items.find(i=>i.k==='thing'&&i.x<cam+W-30);if(th&&th.x<p.x-10)mv=-1;if(th&&Math.abs(th.x-p.x)<16&&th.y<p.y-46){mv=0;if(p.on)press('ArrowUp');else if(p.vy>-1&&p.dj)press('ArrowUp')}
  if(shut&&!e)mv=p.x<cam+W/2-20?1:p.x>cam+W/2+20?-1:0;
  if(th&&Math.abs(th.x-p.x)<30&&th.y>p.y+20){K.ArrowDown=1;if(p.on)press('ArrowUp');else if(p.vy>0)press('KeyQ')} // it lies under the platform: down through the boards and strike
  if(boss&&!e)mv=Math.abs(boss.x-p.x)>20?Math.sign(boss.x-p.x):0;
  if(e){
    const d=e.x-p.x,ad=Math.abs(d),s=Math.sign(d)||1,reach=SW[p.mel].r+8+e.w*.7,above=e.y-e.h/2<p.y-62;mv=ad>reach?s:0;
    if(e.x<p.x-60&&!boss&&!shut)mv=1;
    if(ad<reach+8&&f%10===0){if(p.face!==s)mv=s;press(p.rage>=100?'KeyY':e.shield?'KeyW':(f%40===0&&p.rcd<=0)?'KeyR':'KeyQ')}
    if(above&&ad<60&&p.on&&f%50===0)press('ArrowUp');if(above&&!p.on&&p.vy>-.5&&p.dj)press('ArrowUp');
    if(ad<150&&ad>60&&p.ar&&f%20===0)press('KeyT');
    if(WINGED.has(e.t)&&(e.st==='warn'||e.st==='swoop')){K.ControlLeft=1;mv=0}
    if(e.at>0&&e.at<=36&&e.t==='lancer'&&ad<90&&p.on)press('ArrowUp');
    if(ad<reach*.55&&e.stun<=0&&!above&&e.st!=='land')mv=-s;
  }
  if(!boss&&!shut&&stuck>150){mv=1;if(stuck>260)stuck=0}
  if(boss&&boss.st==='bats'&&boss.tm<125&&p.on){K.ControlLeft=1;mv=0}
  if(bad.some(b=>(b.kind==='spike'||b.kind==='bell')&&Math.abs(b.x-p.x)<24)){const b=bad.find(b=>(b.kind==='spike'||b.kind==='bell')&&Math.abs(b.x-p.x)<24);mv=p.x>=b.x?1:-1;if(b.kind==='spike'&&b.t<b.on+10&&p.on)press('ArrowUp')}
  if(L.props){ // traps: run from the troll, jump over thorns, roll under logs
    const c=wild.chase;if(c&&c.on<3)mv=1;
    if(p.on&&mv&&wild.ps.some(q=>q.k==='thorns'&&(mv>0?q.x-p.x<26&&q.b>p.x:p.x-q.b<26&&q.x<p.x)))press('ArrowUp');
    if(wild.ps.some(q=>q.k==='thorns'&&p.x>q.x-10&&p.x<q.b+10)&&!p.on&&p.vy>1&&p.dj)press('ArrowUp');
    if(p.on&&wild.ps.some(q=>q.k==='tree'&&q.on===1&&p.x>q.x+10&&p.x<q.x+125||q.k==='swing'&&Math.abs(swingAt(q).x-p.x)<44))press('Space');
  }
  if(L.props&&p.on&&!(wild.chase&&wild.chase.on<3)){ // waits for spikes, steps away from what falls
    if(wild.ps.some(q=>q.k==='spear'&&spearAt(q)&&(mv>0?q.x-p.x<24&&q.b>p.x+4&&p.x<q.x+4:p.x-q.b<24&&q.x<p.x-4&&p.x>q.b-4)))mv=0;
    if(wild.ps.some(q=>q.k==='spear'&&spearAt(q)===1&&p.x>q.x&&p.x<q.b||q.k==='drop'&&q.on===1&&Math.abs(q.x-p.x)<20))press('Space');
  }
  if(L.terrain&&!L.room){mv=terrainBot(p,mv,e);if(mv===null)return}
  if(mv>0)K.ArrowRight=1;if(mv<0)K.ArrowLeft=1;
  const nx=p.x+mv*(L.ice?22:16);
  if(!L.terrain&&p.on&&mv&&!plats.some(q=>nx>q.x&&nx<q.x+q.w&&q.y>=p.y-1))press('ArrowUp');
  if(!p.on&&p.y>GY-8&&p.vy>0&&!groundAt(p.x)&&p.dj)press('ArrowUp');
  if(p.on&&bad.some(b=>(b.kind==='shock'||b.kind==='wave')&&Math.abs(b.x-p.x)<48&&(b.x-p.x)*b.vx<0))press('ArrowUp');
  if(bad.some(b=>Math.abs(b.x-p.x)<40&&Math.abs(b.y-p.y+20)<24)&&!p.atk)press('KeyQ');
  if(!p.on&&p.vy<0)K.ArrowUp=1;
}
meta={endings:{},chron:[],un:{},floor:0,letters:0};
let foeWas=1,worn_=0;const wearNext=()=>{const l=Object.keys(RARES);ME.rares=l;ME.wear=cleanWear([l[worn_%12],l[(worn_+4)%12]]);worn_+=5;log.push('   wears '+ME.wear)};const want=ARG||'break',trial=want.startsWith('run'),quest=want.startsWith('m_');
needHero('Tester');
// replay-main, replay-prince...: a grown hero plays every level of that story again from the camp
const again=want.startsWith('replay')&&want.split('-')[1],todo=again?CAMPS[again].map((q,i)=>i).filter(i=>!CAMPS[again][i].as&&!CAMPS[again][i].town):[];
if(again){ME.lv=22;ME.pts=21;ME.perks=['dive','iron','thirst','rage'];ME.blades=['ember'];ME.blade='ember';ME.gear={...gearOf(mkPlayer()),mel:7,sharp:3,hands:3,body:3,head:3,feet:3,maxH:8,potions:3,gold:300};ME.fin[again]=1;wearNext();replayStage(again,todo.shift())}
else if(trial){for(const k in UNLOCKS)meta.un[k]=1;newTrial(want.split('-')[1]||'boy')}else if(quest)startMission(MISSIONS.find(m=>m.stage.id===want));else if(ENDINGS[want].camp==='main')newGame('Tester');else{if(['names','graves'].includes(ENDINGS[want].camp)){ME.lv=22;ME.pts=21;ME.perks=['dive','iron','thirst','rage'];ME.blades=['ember'];ME.blade='ember';ME.fin.main=1;ME.wall=[{n:'Tom',k:'sword',l:'x'},{n:'Bess',k:'bow',l:'x'},{n:'Hugh',k:'shield',l:'x'}];ME.oath=want==='home'?'names':want==='rest'?'shadow':'earth'}newLife(ENDINGS[want].camp,'Tester')}
while(f<60*60*40&&performance.now()-t0<100000){
  for(const k in K)K[k]=0;
  if(!L.room&&(!st||st.id!==L.id)){note();st={id:L.id,met:{}};frames=deaths=retries=bossAt=stuck=mc=0}
  if(state!==lastState){lastState=state;shopStep=0}
  if(state==='play'){foeWas=foeScale();play();frames++;if(cam>mc){mc=cam;stuck=0}else stuck++;if(boss&&!bossAt)bossAt=frames;if(frames>60*400){log.push('STUCK in '+L.id+' at x '+(G.ps[0].x|0)+' cam '+(cam|0)+' '+ens.map(e=>e.t+'@'+(e.x|0)+','+(e.y|0)));break}}
  else if(state==='shop'){ // buy hearts, sharpening and potions, then leave
    const s=ui.shop,w=s.n.d.wares,p=G.ps[0],want=['sharpen','heart','body3','body2','head2','hands2','potion','arrows'].filter(q=>w.includes(q)&&!WARES[q].no(p)&&p.gold>=priceOf(WARES[q],p)&&!(q==='arrows'&&p.ar>20));
    if(f%8===0){if(!want.length)press('Escape');else if(w[s.i]===want[0])press('Enter');else press('ArrowDown')}}
  else if(state==='dice'){if(f%8===0)press(shopStep<3||ui.dice.phase!=='bet'?'Enter':'Escape');if(f%8===0&&ui.dice.phase==='bet'&&!ui.dice.spin)shopStep++}
  else if(state==='cups'){const s=ui.cups;if(f%8===0){if(s.phase==='bet')press(shopStep++<2?'Enter':'Escape');else if(s.phase==='pick')press(s.sel===s.pos[s.pea]?'Enter':s.sel<s.pos[s.pea]?'ArrowRight':'ArrowLeft')}}
  else if(state==='hire'){if(f%8===0)press(!ME.mate&&(hireList()[0].free||G.ps[0].gold>=matePrice('sword'))?'Enter':'Escape')}
  else if(state==='choice'){if(stateT>40)press(ui.choice.k[ui.choice.i]===want?'Enter':'ArrowRight')}
  else if(state==='decide'){if(stateT>30){const i=want==='door'||want==='free'?1:want==='eternal'||want==='king'||want==='hammer'||want==='finish'?0:want==='bury'?1:ui.decide.pick??=Math.random()*2|0;press(ui.decide.i===i?'Enter':'ArrowRight')}}
  else if(state==='over'){if(stateT>40){retries++;press('Enter')}}
  else if(state==='camp'&&again){log.push('   times stronger '+foeWas.toFixed(1));if(!todo.length)break;wearNext();replayStage(again,todo.shift())}
  else if(state==='clear'&&ui.clear.st&&!ui.clear.told){const s=ui.clear.st;ui.clear.told=1;log.push('   '+L.id+' stars '+pop(s.now)+' (now '+pop(s.bits)+'), enemies '+s.t.done+' of '+s.t.foes+', missing '+(s.miss.join()||'nothing')+', fallen '+s.fell+', gold '+s.gold+', points '+s.score);if(s.t.done>s.t.foes||!Number.isFinite(s.gold+s.score)||G.ps[0].gold<0)log.push('BAD STARS')}
  else if(state==='win'||state==='trialend'||state==='board')break;
  else if(f%8===0)press('Enter');
  if(ME.pts){const k=['str','vit','agi'][ME.lv%3];ME.st[ME.st[k]<MAX_POINT?k:'str']++;ME.pts--}
  step();f++;
  const p=G.ps[0];if([p.x,p.y,p.gold,p.hearts].some(v=>!Number.isFinite(v))){log.push('BAD NUMBER '+JSON.stringify(gearOf(p)));break}
}
note();log.push('END '+state+' ending '+(ui.ending&&ui.ending.title)+', score '+G.score+', '+((f/3600)|0)+' min of play, save left: '+!!store.get(slot())+', next '+(store.get('save')||{}).camp+', '+((performance.now()-t0)/1000|0)+' s');
// the books must balance
const T=G.stats.total,sum=k=>Object.values(G.stats.levels).reduce((a,l)=>a+l[k],0);
for(const k in T)if(Math.abs(T[k]-sum(k))>.01||!Number.isFinite(T[k]))log.push('BAD STATISTICS '+k);
if(T.kills!==Object.values(G.stats.foes).reduce((a,b)=>a+b,0)||T.kills!==G.kills)log.push('BAD KILL COUNT');
log.push('stats '+JSON.stringify(T)+' accuracy '+accuracy(T));
return log.join('\n');
