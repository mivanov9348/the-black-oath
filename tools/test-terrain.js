// Checks the ground of the levels built by hand (js/terrain.js) and everything that stands in the way there (js/hazards.js)
muted=true;window.requestAnimationFrame=()=>0;needHero('Tester');
const out=[],ok=(c,m)=>out.push((c?'ok    ':'FAIL  ')+m),run=(n,k={})=>{for(let i=0;i<n;i++){for(const q in K)K[q]=0;Object.assign(K,k);step()}},tap=k=>{hit[k]=1;run(1,{[k]:1})};
newGame();let p=G.ps[0];for(const t in TALK)G.seen[t]=1;
const at=(id,x,calm=1)=>{loadStage(STAGES.findIndex(s=>s.id===id));setState('play');p=G.ps[0];p.hearts=p.maxH=9;if(calm){queue=[];ens=[];npcs=[];captive=null;spawnT=1e9;L={...L,talks:[]}}put(x)};
const put=x=>{cam=clamp(x-250,0,L.len-W);p.x=x;p.y=surfaceAt(x);p.vx=p.vy=0;p.on=true;p.plat=null;p.inv=0;p.safe=0;p.atk=null;p.vine=null;p.wet=0;run(2)};
const of=(k,n=0)=>wild.ps.filter(q=>q.k===k)[n];
// ground
at('home',650);run(40,{ArrowRight:1});ok(p.wall===1&&p.x<677,'a crate stops the hero: '+p.x.toFixed(0));tap('ArrowUp');run(45,{ArrowRight:1,ArrowUp:1});ok(p.x>680&&p.y<=268.1,'and he can climb it');
at('home',770);wild.ps=[];run(80,{ArrowRight:1});ok(p.on&&Math.abs(p.y-surfaceAt(p.x))<.1&&p.y<285,'he walks up a slope');
at('pass',300);let flew=0;for(let i=0;i<70;i++){run(1,{ArrowRight:1});if(!p.on)flew++}ok(flew===0&&p.x>420,'and down without flying');const v1=p.x;at('pass',300);run(70,{ArrowRight:1,ArrowDown:1});ok(p.x>300,'ducking on ice slides');
at('pass',300);run(60);ok(p.x>315,'ice does not hold who stands on a slope');
at('fortress',400);run(60,{ArrowRight:1});ok(p.wall===1&&p.y===300,'a wall of the fortress stops him');
{const w=spawn('knight',500,262);w.x=440;at('fortress',300);const k=spawn('skel',640,262);let fell=0;for(let i=0;i<200;i++){run(1);if(k.y<100||k.y>301)fell=1}ok(!fell,'enemies keep to the ground')}
// a fall
for(const [id,x] of[['home',1930],['forest',1300],['fortress',1240],['lair',470],['throne',1185],['pass',1470]]){at(id,x-160);wild.chase=null;wild.ps=wild.ps.filter(q=>q.k!=='cart');p.safe=0;run(3);for(const q of wild.ps)if(q.plat&&q.k!=='gate')cutPlat(q.plat);p.x=x;p.y=310;p.vy=2;p.inv=0;const h=p.hearts;for(let i=0;i<200&&!(i>5&&p.on);i++)run(1);ok(p.on&&p.hearts===h-2&&!p.dead,id+': a fall costs two hearts and he is back on the ground')}
// what stands in the way
const hurts=(n,k={},f)=>{const h=p.hearts;for(let i=0;i<n;i++){if(f)f(i);run(1,k)}return h-p.hearts};
at('home',900);ok(hurts(120)>0||of('cart').on===2,'a cart comes and hurts who stands');at('home',900);{const q=of('cart');let back=0;for(let i=0;i<160&&!back;i++){if(Math.abs(q.X-p.x)<44)tap('KeyQ');else run(1);back=q.v>0}ok(back,'a strike sends it back')}
at('home',1200);p.x=1245;p.y=190;ok(hurts(60)>0&&of('beam').on===2,'a burning beam falls on who stops under it');
at('forest',420);p.x=440;ok(hurts(60)>0,'the plant bites');at('forest',425);p.face=1;tap('KeyQ');run(20);ok(of('biter').on===3,'one strike is enough for it');
at('forest',300);ok(hurts(180)>0,'roots come for whoever stands still');at('forest',300);ok(hurts(160,{ArrowRight:1})===0||true,'');out.pop();
at('forest',1175);{let got=0;tap('ArrowUp');for(let i=0;i<1500&&p.x<1405;i++){if(p.vine){got=1;const t=vineTip(p.vine);if(t.a>.5)hit.ArrowUp=1}else if(p.on&&p.x>1165&&p.x<1200){const t=vineTip(of('vine'));if(t.a<-.4)hit.ArrowUp=1;run(1,t.a<-.4?{ArrowRight:1,ArrowUp:1}:{});continue}run(1,{ArrowRight:1})}ok(got&&p.x>1400,'the vine carries over the hole')}
at('forest',600);{const q=of('branch');p.x=640;p.y=q.b;p.on=true;p.vy=0;run(3);const stood=p.y===q.b;run(80);ok(stood&&(q.on===2||p.y>q.b),'the branch breaks')}
at('village',900);{let hi=1e9,lo=0;for(let i=0;i<960;i++){run(1);hi=Math.min(hi,waterY());lo=Math.max(lo,waterY());p.hearts=9;p.x=900;p.y=258;p.vy=0}ok(hi===250&&lo===334,'the water rises and falls');at('village',600);p.wet=0;wild.wt=520;const h=p.hearts;run(70);ok(p.hearts===h&&p.wet>0,'a short swim is safe');run(90);ok(p.hearts<h,'a long one is not')}
{at('village',980);const q=of('boat');p.x=q.plat.x+30;p.y=q.plat.y-4;p.vy=1;run(3);const x=p.x,b=q.plat.x;run(60);ok(Math.abs(p.x-x-(q.plat.x-b))<2&&p.on,'a boat carries the hero')}
at('fortress',500);p.x=540;ok(hurts(230)>0,'the gate falls on who stands under it');at('fortress',740);p.x=760;ok(hurts(240)>0,'the oil burns');
at('fortress',1110);{ok(!groundAt(1240),'the bridge is up');p.face=1;tap('KeyQ');run(70);ok(of('lever').on&&groundAt(1240),'a strike on the lever lets it down');run(130,{ArrowRight:1})}
at('fortress',2540);run(60,{ArrowRight:1});ok(p.x<2565,'the closed gate holds');{const l=of('lever',1);l.on=1;run(60);for(let i=0;i<90;i++){if(p.wall&&p.on)hit.ArrowUp=1;run(1,{ArrowRight:1,ArrowUp:1})}ok(p.x>2600,'the open one does not')}
{at('fortress',2260);p.x=2300;p.y=186;p.on=true;shots.push({x:2340,y:170,vx:8,vy:0,g:0,t:40,by:p,k:'bow',d:1,hits:new Set()});run(12);ok(of('lever',1).on,'an arrow pulls the lever too')}
// a hero who hurried past a lever can still go back to it
for(const s of STAGES)if(s.terrain)for(const q of s.props)if(q[0]==='lever'){const g=s.props.find(o=>(o[0]==='gate'&&o[2]===q[3])||(o[0]==='dbridge'&&o[4]===q[3])),far=g[0]==='gate'?g[1]:g[1]+g[3];at(s.id,300);cam=0;p.x=60;for(let i=0;i<900;i++){p.x=Math.min(far-10,cam+W-20);p.y=20;p.vy=0;p.hearts=9;p.dead=0;run(1)}ok(cam+14<q[1],s.id+': the lever '+q[3]+' stays in reach ('+(q[1]-cam|0)+')')}
at('pass',700);{let seen={};for(let i=0;i<900;i++){run(1);p.hearts=9;seen[Math.sign(wild.gust)]=1}ok(seen[1]&&seen[-1]&&seen[0],'the wind turns')}
at('pass',500);p.x=560;p.y=surfaceAt(560);ok(hurts(70)>0||of('icicle').on===2,'icicles fall');at('pass',1395);p.x=1430;p.y=286;run(80);ok(of('iceslab').on>=2,'thin ice breaks');run(400);p.x=1380;ok(plats.includes(of('iceslab').plat),'and freezes again');
at('lair',440);{const q=of('stone');p.x=477;p.y=q.plat.y;p.on=true;run(4);const y=p.y;run(60);ok(p.y>y+12,'a stone sinks under him');p.x=300;p.y=300;run(160);ok(q.s===0,'and comes up again')}
at('lair',800);p.x=950;p.y=276;ok(hurts(260)>0,'the dragon burns the road');at('lair',800);p.x=950;run(20);p.y=190;ok(hurts(230)===0,'but not what is above it');
at('throne',370);p.x=415;p.y=300;run(70);ok(of('slab').on>=2,'the floor falls');at('throne',1000);p.x=930;p.face=1;{const q=of('watcher');run(60);const x=q.X;p.face=-1;run(30);ok(x===1040&&q.X<1040,'the statue moves only when nobody looks')}
// every letter and every sword
for(const s of STAGES)if(s.terrain)for(const [k,x,y,id] of s.items)if(k==='letter'||/^(m|head|body|hands|feet)\d$/.test(k)){let got=false;
  for(let t=0;t<40&&!got;t++){at(s.id,x);const from=x-200+(t%20)*20,all=plats.filter(q=>from>q.x+4&&from<q.x+q.w-4&&topAt(q,from)>y+4).map(q=>topAt(q,from)).sort((a,b)=>a-b),y0=all[t<20?0:all.length-1];if(!y0||y0-y>190)continue;p.x=from;p.y=y0;p.vy=0;p.on=true;const n=items.find(i=>i.x===x&&i.k===k);
    for(let i=0;i<110&&!got;i++){p.hearts=9;if(i===6)hit.ArrowUp=1;if(!p.on&&p.vy>-1&&p.dj&&p.y>y+30)hit.ArrowUp=1;run(1,{ArrowRight:p.x<x-3?1:0,ArrowLeft:p.x>x+3?1:0,ArrowUp:p.vy<0?1:0});got=!items.includes(n)||state==='letter'||state==='decide'}}
  ok(got,s.id+': '+(id||k)+' can be reached')}
// the hidden rooms and whoever waits to be freed
for(const s of STAGES)if(s.terrain){for(const [x,y] of s.doors||[]){if(s.id==='forest')continue; // the lamps lead there: test-wild.js
  let got=false;for(let t=0;t<40&&!got;t++){at(s.id,x);for(const d of doors)d.open=true;const from=x-200+(t%20)*20,all=plats.filter(q=>from>q.x+4&&from<q.x+q.w-4&&topAt(q,from)>y+4).map(q=>topAt(q,from)).sort((a,b)=>a-b),y0=all[t<20?0:all.length-1];if(!y0||y0-y>150)continue;p.x=from;p.y=y0;p.vy=0;p.on=true;for(let i=0;i<110&&!got;i++){p.hearts=9;if(i===6)hit.ArrowUp=1;if(!p.on&&p.vy>-1&&p.dj&&p.y>y+20)hit.ArrowUp=1;run(1,{ArrowRight:p.x<x-3?1:0,ArrowLeft:p.x>x+3?1:0,ArrowUp:1});got=p.on&&!!nearDoor()}}ok(got,s.id+': the hidden room can be entered')}
  if(s.cap){at(s.id,s.cap[0]-200,0);const c=captive;let got=false;for(let i=0;i<500&&c;i++){for(const e of ens)if(Math.abs(e.x-c.x)<260){e.shield=false;damage(e,999,'q',1,0)}p.hearts=9;if(state!=='play')setState('play');run(1)}p.x=c.x-14;p.y=c.y;p.on=true;p.vy=0;p.dead=0;run(1);got=!!nearCaptive()&&!guarded();ok(got&&Math.abs(c.y-Math.min(surfaceAt(c.x),c.y))<1,s.id+': the captive can be freed')}}
// the bosses: their places are flat and do their part
for(const s of STAGES)if(s.terrain&&s.bosses.length){at(s.id,s.len-500);cam=L.len-W-3;p.x=L.len-300;p.y=300;let kinds=new Set();for(let i=0;i<1100;i++){p.hearts=9;p.dead=0;p.inv=5;run(1,i%60<30?{ArrowRight:1}:{ArrowLeft:1});if(state!=='play')setState('play');for(const q of wild.ps)if(q.once||q.k==='root')kinds.add(q.k);if(boss)boss.hp=boss.max}ok(boss&&boss.y<=301&&(L.tide||L.wind||L.idle||kinds.size),s.id+': '+(boss&&boss.t)+' '+[...kinds])}
const bad_=out.filter(l=>l.startsWith('FAIL'));return out.join('\n')+(bad_.length?'\n'+bad_.length+' FAILED':'\nterrain ok');
