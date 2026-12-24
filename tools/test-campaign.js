// A bot plays the whole campaign with ordinary key presses, from New Game to the ending.
// Argument: 'break' or 'crown' for the ending
muted=true;window.requestAnimationFrame=()=>0;
const log=[],press=k=>{hit[k]=1;K[k]=1},t0=performance.now();
let f=0,stuck=0,mc=0,st=null,frames=0,deaths=0,retries=0,bossAt=0,shopStep=0,lastState='';
const note=()=>{if(st)log.push(`${st.id}: ${(frames/60)|0}s, boss at ${(bossAt/60)|0}s, deaths ${deaths}, retries ${retries}, gold ${G.ps[0].gold}, sword ${G.ps[0].mel}+${G.ps[0].sharp}, hearts ${G.ps[0].maxH}, letters ${G.letters.length}`)};
function play(){
  const p=G.ps[0];if(p.dead===79)deaths++;if(p.dead)return;
  if(p.hearts<=2&&p.potions)press('KeyU');
  if(L.town){
    const n=npcs.find(n=>!st.met[n.id]);
    if(n){if(Math.abs(n.x-p.x)<20){st.met[n.id]=1;press('Enter')}else press(n.x>p.x?'ArrowRight':'ArrowLeft')}else press('ArrowRight');return}
  const n=nearNpc();if(n&&!st.met[n.id]){st.met[n.id]=1;press('Enter');return}
  const e=ens.filter(e=>!e.hidden&&(e.boss||e.y<p.y+45)&&e.x>cam&&e.x<cam+W&&Math.abs(e.x-p.x)<170).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];let mv=1;
  const it=items.find(i=>i.k!=='coin'&&i.x>cam&&Math.abs(i.x-p.x)<14&&i.y<p.y-46);
  if(it&&p.on&&!e)press('ArrowUp');if(it&&!p.on&&p.vy>-1&&p.dj)press('ArrowUp');
  if(boss&&!e)mv=Math.abs(boss.x-p.x)>20?Math.sign(boss.x-p.x):0;
  if(e){
    const d=e.x-p.x,ad=Math.abs(d),s=Math.sign(d)||1,reach=SW[p.mel].r+8+e.w*.7,above=e.y-e.h/2<p.y-62;mv=ad>reach?s:0;
    if(e.x<p.x-60&&!boss)mv=1;
    if(ad<reach+8&&f%10===0){if(p.face!==s)mv=s;press(p.rage>=100?'KeyY':e.shield?'KeyW':(f%40===0&&p.rcd<=0)?'KeyR':'KeyQ')}
    if(above&&ad<60&&p.on&&f%50===0)press('ArrowUp');if(above&&!p.on&&p.vy>-.5&&p.dj)press('ArrowUp');
    if(ad<150&&ad>60&&p.ar&&f%20===0)press('KeyT');
    if(WINGED.has(e.t)&&(e.st==='warn'||e.st==='swoop')){K.ControlLeft=1;mv=0}
    if(e.at>0&&e.at<=36&&e.t==='lancer'&&ad<90&&p.on)press('ArrowUp');
    if(ad<reach*.55&&e.stun<=0&&!above&&e.st!=='land')mv=-s;
  }
  if(!boss&&stuck>150){mv=1;if(stuck>260)stuck=0}
  if(bad.some(b=>(b.kind==='spike'||b.kind==='bell')&&Math.abs(b.x-p.x)<24)){const b=bad.find(b=>(b.kind==='spike'||b.kind==='bell')&&Math.abs(b.x-p.x)<24);mv=p.x>=b.x?1:-1;if(b.kind==='spike'&&b.t<b.on+10&&p.on)press('ArrowUp')}
  if(mv>0)K.ArrowRight=1;if(mv<0)K.ArrowLeft=1;
  const nx=p.x+mv*(L.ice?22:16);
  if(p.on&&mv&&!plats.some(q=>nx>q.x&&nx<q.x+q.w&&q.y>=p.y-1))press('ArrowUp');
  if(!p.on&&p.y>GY-8&&p.vy>0&&!groundAt(p.x)&&p.dj)press('ArrowUp');
  if(p.on&&bad.some(b=>(b.kind==='shock'||b.kind==='wave')&&Math.abs(b.x-p.x)<48&&(b.x-p.x)*b.vx<0))press('ArrowUp');
  if(bad.some(b=>Math.abs(b.x-p.x)<40&&Math.abs(b.y-p.y+20)<24)&&!p.atk)press('KeyQ');
  if(!p.on&&p.vy<0)K.ArrowUp=1;
}
newGame();
while(f<60*60*40&&performance.now()-t0<100000){
  for(const k in K)K[k]=0;
  if(!st||st.id!==L.id){note();st={id:L.id,met:{}};frames=deaths=retries=bossAt=stuck=mc=0}
  if(state!==lastState){lastState=state;shopStep=0}
  if(state==='play'){play();frames++;if(cam>mc){mc=cam;stuck=0}else stuck++;if(boss&&!bossAt)bossAt=frames;if(frames>60*400){log.push('STUCK in '+L.id+' at x '+(G.ps[0].x|0)+' cam '+(cam|0)+' '+ens.map(e=>e.t+'@'+(e.x|0)+','+(e.y|0)));break}}
  else if(state==='shop'){ // buy hearts, sharpening and potions, then leave
    const s=ui.shop,w=s.n.d.wares,p=G.ps[0],want=['sharpen','heart','potion','arrows'].filter(q=>w.includes(q)&&!WARES[q].no(p)&&p.gold>=priceOf(WARES[q],p)&&!(q==='arrows'&&p.ar>20));
    if(f%8===0){if(!want.length)press('Escape');else if(w[s.i]===want[0])press('Enter');else press('ArrowDown')}}
  else if(state==='dice'){if(f%8===0)press(shopStep<3||ui.dice.phase!=='bet'?'Enter':'Escape');if(f%8===0&&ui.dice.phase==='bet'&&!ui.dice.spin)shopStep++}
  else if(state==='cups'){const s=ui.cups;if(f%8===0){if(s.phase==='bet')press(shopStep++<2?'Enter':'Escape');else if(s.phase==='pick')press(s.sel===s.pos[s.pea]?'Enter':s.sel<s.pos[s.pea]?'ArrowRight':'ArrowLeft')}}
  else if(state==='choice'){if(stateT>40)press(Object.keys(ENDINGS)[ui.choice.i]===(ARG||'break')?'Enter':'ArrowRight')}
  else if(state==='over'){if(stateT>40){retries++;press('Enter')}}
  else if(state==='win')break;
  else if(f%8===0)press('Enter');
  step();f++;
  const p=G.ps[0];if([p.x,p.y,p.gold,p.hearts].some(v=>!Number.isFinite(v))){log.push('BAD NUMBER '+JSON.stringify(gearOf(p)));break}
}
note();log.push('END '+state+' ending '+(ui.ending&&ui.ending.title)+', score '+G.score+', '+((f/3600)|0)+' min of play, save left: '+!!store.get('save'));
return log.join('\n');
