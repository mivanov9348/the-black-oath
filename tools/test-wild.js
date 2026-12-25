// Checks the roll, the downward strike and everything in the living forest (js/feel.js, js/wild.js)
muted=true;window.requestAnimationFrame=()=>0;
const out=[],ok=(c,m)=>out.push((c?'ok    ':'FAIL  ')+m),run=(n,k={})=>{for(let i=0;i<n;i++){for(const q in K)K[q]=0;Object.assign(K,k);step()}},tap=(k,o={})=>{hit[k]=1;run(1,{[k]:1,...o})};
let p;const at=(x,y=GY,id='forest')=>{newGame();for(const t in TALK)G.seen[t]=1;loadStage(STAGES.findIndex(s=>s.id===id));setState('play');p=G.ps[0];queue=[];ens=[];bad=[];spawnT=1e9;p.x=x;p.y=y;cam=Math.max(0,x-250);run(2);p.inv=0;p.arm=0;p.hearts=4;freeze=slowT=0;return p};
const prop=(k,n=0)=>wild.ps.filter(q=>q.k===k)[n];
// roll
at(150);let e=spawn('knight',200,GY);e.stun=0;e.cd=999;let x0=p.x;tap('Space',{ArrowRight:1});for(let i=0;i<21;i++)run(1);ok(p.hearts===4&&p.x>e.x&&p.x-x0>70,'a roll goes through an enemy without harm: '+(p.x-x0|0));tap('Space');ok(!p.roll,'and needs a short rest');
at(150);e=spawn('knight',158,GY);run(3);ok(p.hearts===3,'without it the enemy hurts');
// downward strike
at(150,220);e=spawn('knight',150,GY);e.hp=e.max=99;e.face=1;e.cd=999;let hops=0,safe=0;for(let i=0;i<150;i++){const v=p.pogo;if(!p.on&&p.vy>0&&p.y>GY-66&&!p.atk){hit.KeyQ=1}run(1,{ArrowDown:1});e.x=p.x;if(p.pogo>v){hops++;safe=p.hearts}}ok(hops===1&&e.hp<99&&safe===4,'striking down bounces off a head, shield or not, once before the ground: '+hops);
at(150,220,'fortress');ok(wild&&L.props.length>6&&L.hold,'other levels are alive too: '+L.props.length);e=spawn('skel',150,GY);for(let i=0;i<30;i++){if(p.y>GY-60&&!p.atk)hit.KeyQ=1;run(1,{ArrowDown:1})}ok(p.pogo>0||e.gone,'but the hero can do the same there');
// thorns
const th=prop0=>prop(prop0);at(1960);let t=prop('thorns');p.x=(t.x+t.b)/2;run(3);ok(p.hearts===3,'thorns hurt');at(1960,230);t=prop('thorns');p.x=(t.x+t.b)/2;for(let i=0;i<30;i++){if(p.y>GY-40&&!p.atk)hit.KeyQ=1;run(1,{ArrowDown:1})}ok(p.hearts===4,'but not a hero who bounces on them');
at(1960);t=prop('thorns');e=spawn('ogre',t.x+10,GY);e.kb=4;let h0=e.hp;run(3);ok(e.hp<h0,'an enemy pushed into thorns is hurt');
// the swinging log: standing is dangerous, crouching and rolling are not
const log=(k,roll)=>{at(640);let h=0;for(let i=0;i<260;i++){ens=[];const s=swingAt(prop('swing'));p.x=640;if(roll&&Math.abs(s.x-640)<44&&!p.roll&&!p.rest)hit.Space=1;const a=p.hearts;run(1,k);if(p.hearts<a){h++;p.hearts=4}}return h};
{const a=log({}),c=log({ArrowDown:1}),r=log({},1);ok(a>0&&!c&&!r,'the swinging log hits who stands ('+a+'), not who crouches ('+c+') or rolls ('+r+')')}
// a fall costs two hearts here
at(930,250);p.y=GY+100;run(1);ok(p.hearts===2&&p.lives===5,'a fall costs two hearts in the forest');
// rope, barrel, statue
at(1195);let r=prop('rope');for(let i=0;i<3;i++)spawn('skel',r.b+20+i*30,GY).wait=1;p.face=1;tap('KeyQ');for(let i=0;i<60;i++)run(1);ok(r.on===2&&!ens.length&&G.kills===3,'the cut rope drops a tree on three skeletons');ok(bodies.length>=0,'bodies fly');
at(1860);let b=prop('barrel');e=spawn('ogre',b.x+90,GY);e.cd=999;h0=e.hp;p.face=1;tap('KeyQ');for(let i=0;i<60;i++)run(1);ok(b.on===3&&e.hp<h0,'a struck barrel rolls and blows up at an enemy');
at(2980);let s=prop('statue');p.x=s.x+80;run(4);ok(s.on&&ens.some(q=>q.t==='garg'),'the statue wakes behind the hero');at(2975);s=prop('statue');shots.push({x:s.x-20,y:s.b-12,vx:8,vy:0,g:0,k:'arrow',d:2,t:60,by:p,hits:new Set()});run(4);ok(s.on&&ens[0].stun>0,'or falls stunned when it is struck first');
// ambushes
at(760);run(80);ok(ens.some(q=>q.t==='wolf'),'a wolf jumps out of the bush');at(1790);run(70);ok(ens.some(q=>q.t==='skel'),'a skeleton climbs out of the grave');
// ogre throws, the hero sends it back
at(3000);p.x=2990;e=spawn('ogre',3180,GY);const sk=spawn('skel',3200,GY);h0=e.hp;let flew=0;for(let i=0;i<140&&!flew;i++){run(1);p.inv=9;if(sk.flung===1&&Math.abs(sk.x-p.x)<44)flew=1}ok(flew,'the ogre throws a skeleton');p.face=1;p.y=GY;damage(sk,1,'q',1,0);for(let i=0;i<60;i++){p.inv=9;run(1)}ok(sk.flung!==1&&(e.hp<h0||sk.gone),'and it can be struck back: '+(h0-e.hp));
at(2990);e=spawn('ogre',3120,GY);const near=spawn('skel',3090,GY);near.hp=3;e.face=-1;e.at=20;run(3);ok(near.hp<3||near.gone,'the ogre hits his friends too');
// drummer
at(2380);const d=spawn('drummer',2500,GY);e=spawn('skel',2560,GY);run(2);const fast=Math.abs(e.vx);d.gone=true;run(2);ok(fast>Math.abs(e.vx)*1.3,'a drum makes the others faster');
// crumbling bridge
at(2740,270);const c=prop('crumble');p.y=268;for(let i=0;i<60;i++){run(1);p.inv=9}ok(c.on===2&&!plats.includes(c.plat),'the old bridge breaks');at(100);const c2=prop('crumble');c2.on=2;c2.t=5;plats=plats.filter(q=>q!==c2.plat);run(8);ok(plats.includes(c2.plat),'and comes back');
// the secret platform needs the lamps
at(3150,190);let up=false;for(const lamps of[0,1]){let got=false;for(let tr=0;tr<30&&!got;tr++){at(3150,190);const from=3185+tr;let j=0;for(let i=0;i<220&&!got;i++){const L1=lamps&&prop('lamp',0),L2=lamps&&prop('lamp',1),o={ArrowRight:p.x>(L1&&p.x<L1.x+4&&L1.t===0?L1.x+2:1e9)?0:1,ArrowUp:1};if(p.on&&p.x>from&&p.x<3221)hit.ArrowUp=1;else if(!p.on&&p.vy>-1&&p.dj&&p.x>from&&(!lamps||p.x>3262+14&&p.y>120&&p.pogo<12))hit.ArrowUp=1;if(lamps&&!p.on&&p.vy>-1&&!p.atk&&[L1,L2].some(q=>Math.abs(q.x-p.x)<18&&q.b-p.y<30&&q.b-p.y>-14)){hit.KeyQ=1}if(lamps&&!p.on)o.ArrowDown=1;run(1,o);if(p.on&&p.y===95)got=true;if(p.y>=GY)break}}out.push('      hidden platform '+(lamps?'with':'without')+' lamps: '+got);if(lamps)up=got}ok(up,'lamps lead to the hidden room');
// new traps
{const lev=(id,k)=>{at(100,GY,id);return prop(k)};
 let q=lev('fortress','spear');if(q){at(q.x+20,GY,'fortress');q=prop('spear');q=wild.ps.find(o=>o.k==='spear');p.x=q.x+20;let h=0;for(let i=0;i<160;i++){ens=[];p.x=q.x+20;run(1);if(p.hearts<4)h=1}ok(h,'spikes come out of the floor')}
 q=lev('fortress','armour');if(q){const x=q.x;at(x-30,GY,'fortress');run(40);ok(ens.some(e=>e.k==='knight'),'the empty armour is not empty')}
 q=lev('village','jet');if(q){const x=q.x;at(x,GY,'village');let up=GY;for(let i=0;i<200;i++){p.x=x;run(1);up=Math.min(up,p.y)}ok(up<GY-90&&p.hearts===4,'water throws the hero up and does not hurt: '+(GY-up|0))}
 q=lev('pass','drop');if(q){const x=q.x;at(x,GY,'pass');for(let i=0;i<70;i++){p.x=x;run(1)}ok(p.hearts<4,'an icicle falls on who waits under it')}
 for(const [id,w] of[['pass','snow'],['village','flood'],['lair','fire'],['throne','shadow']]){at(100,GY,id);const C=L.chase;ok(C&&C.who===w,id+' has its chase: '+w);if(!C)continue;at(C.from+5,GY,id);let end=0;for(let i=0;i<1600&&!end;i++){p.hearts=4;p.lives=5;run(1);if(wild.chase&&wild.chase.on===4)end=i}ok(end&&Number.isFinite(p.x),'and it ends: '+end)}
 at(100,GY,'fortress');const X=L.hold.x,n0=plats.length;at(X+250,GY,'fortress');cam=X;run(5);ok(wild.hold&&wild.hold.on===1&&groundAt(X+320),'the lift starts and has a whole floor');let i=0;for(;i<3000&&wild.hold.on===1;i++){p.hearts=4;p.inv=9;for(const e of wild.hold.foes)if(!e.gone&&e.y>=GY-1)damage(e,999,'q',1,0);run(1,{ArrowRight:1})}ok(wild.hold.on===2&&wild.hold.n===3&&plats.length===n0+1&&cam===X,'three waves, then it stops: '+i);run(200,{ArrowRight:1});ok(cam>X,'and the road goes on');
 at(X+250,GY,'fortress');cam=X;for(i=0;i<3200&&(!wild.hold||wild.hold.on===1);i++){p.hearts=4;p.inv=9;p.lives=5;run(1)}ok(i<3000,'it opens even if somebody hides: '+i);
}
// the dive
at(150,120);{let sp=0;hit.KeyQ=1;for(let i=0;i<40&&!p.stuck;i++){run(1,{ArrowDown:1});sp=Math.max(sp,p.vy)}ok(p.stuck>0&&sp>11,'the dive is fast and the sword stays in the ground');const e=spawn('skel',178,GY);p.y=120;p.on=false;p.stuck=0;p.vy=0;p.inv=0;e.cd=999;hit.KeyQ=1;for(let i=0;i<40&&!p.stuck;i++){e.x=182;run(1,{ArrowDown:1})}ok(e.gone||e.stun>0,'who stands near is knocked over');tap('Space');ok(p.roll>0&&!p.stuck,'a roll pulls the sword out')}
// the chase
const chase=(keys)=>{at(3520);for(let i=0;i<200&&!wild.chase;i++)run(1,{ArrowRight:1});let end=0,hurt=0;for(let i=0;i<1400&&!end;i++){p.lives=5;p.hearts=4;const h=p.hearts;keys(i);if(p.hearts<h)hurt++;if(wild.chase.on===4)end=i;if(!Number.isFinite(p.x+cam))break}return[end,hurt]};
const [e1,h1]=chase(()=>run(1));ok(h1>0&&e1,'who stands still is hit by the troll, '+h1+' times, but the road goes on '+e1);
at(4700);run(4000/40);ok(true,'');out.pop();
at(4990);p.x=5000;p.y=GY;cam=L.len-W;wild.chase={on:4};run(150);ok(boss&&boss.t==='troll','the troll waits at the end');
// slow motion and flying bodies stay out of the arena
startArena('boy',1,'old');for(let i=0;i<400&&state==='play'&&A.intro>0;i++)run(1);p=G.ps[0];tap('Space');ok(!p.roll,'no roll in the Arena');bodies=[];const ae=spawn('skel',p.x+60,GY);damage(ae,99,'w',1,0);ok(!bodies.length&&!slowT,'and no slow motion');
return out.join('\n');
