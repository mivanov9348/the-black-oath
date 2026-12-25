// Two windows of the game play with each other through real sockets on this computer:  electron tools/test-lan.js
// Only 127.0.0.1 is used, so Windows does not ask about the firewall. SHOTS=folder saves pictures.
process.env.BLACKOATH_LAN_BIND='127.0.0.1';process.env.BLACKOATH_LAN_PORT='47911';
const {app,BrowserWindow,ipcMain}=require('electron'),path=require('path'),fs=require('fs'),os=require('os'),net=require('net'),lan=require('../game/lan.js');
app.setPath('userData',fs.mkdtempSync(path.join(os.tmpdir(),'blackoath-lan-')));app.disableHardwareAcceleration();
let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok ':'FAIL ')+m)},wait=ms=>new Promise(r=>setTimeout(r,ms));
app.on('window-all-closed',()=>{});
app.whenReady().then(async()=>{
  const errors=[];lan.listen(ipcMain);
  const open=async(n,v='9.9.9')=>{const w=new BrowserWindow({show:false,width:1280,height:720,webPreferences:{partition:n,contextIsolation:true,sandbox:true,backgroundThrottling:false,preload:path.join(__dirname,'..','game','preload.js')}});
    w.webContents.on('console-message',e=>{if(e.level==='error'||e.level==='warning')errors.push(n+': '+e.message+' @'+e.lineNumber)});lan.attach(w.webContents,v);await w.loadFile(path.join(__dirname,'..','game','index.html'));
    const js=s=>w.webContents.executeJavaScript(s);await js(`window.requestAnimationFrame=()=>0;setInterval(()=>frame(performance.now()),16);muted=true;store.set('name','${n}');makeHero(0,'${n}',{hair:${n.length},hc:2});ME.lv=${n.length*2};ME.st.str=${n.length};ME.blades=['${n==='Ivan'?'storm':'frost'}'];ME.blade=ME.blades[0];ME.oath='${n==='Ivan'?'names':'light'}';ME.wall=[{n:'Tom',k:'sword',l:'x'}];ME.rares=Object.keys(RARES);ME.wear=${n==='Ivan'?"['owl','ravens']":"['bells','ember']"};ME.gear={...gearOf(mkPlayer()),mel:${n==='Ivan'?4:2},body:${n==='Ivan'?1:3}};saveHero();0`);
    return{w,js,key:async(k,t=70)=>{await js(`hit['${k}']=1;0`);await wait(t)},hold:(k,on)=>js(`K['${k}']=${on?1:0};0`),state:()=>js('state'),
      until:async(s,ms=6000)=>{const t=Date.now();while(Date.now()-t<ms){if(await js(s))return true;await wait(40)}return false},
      shot:async f=>{if(process.env.SHOTS)fs.writeFileSync(path.join(process.env.SHOTS,f+'.png'),Buffer.from((await js(`draw();cv.toDataURL('image/png')`)).split(',')[1],'base64'))}}};
  try{
    ok(lan.local('192.168.1.7')&&lan.local('10.0.0.2')&&!lan.local('8.8.8.8')&&!lan.local('172.40.1.1')&&!lan.local('192.168.1.7.evil'),'only addresses of a home network');
    ok(lan.broadcast({address:'192.168.1.7',netmask:'255.255.255.0'})==='192.168.1.255'&&lan.broadcast({address:'10.1.2.3',netmask:'255.255.252.0'})==='10.1.3.255','the search asks the whole network');
    const [a,b,old]=await Promise.all([open('Martin'),open('Ivan'),open('Old','1.0.0')]);
    await a.js('openArenaMode();0');await a.shot('l-mode');await a.key('ArrowDown');await a.key('Enter');ok(await a.until('NET.open'),'the host waits');await a.shot('l-host');
    // a stranger and an old version are turned away, the host keeps waiting
    await new Promise(r=>{const s=net.connect(47911,'127.0.0.1',()=>s.write('GET / HTTP/1.1\r\n\r\n'));s.on('data',()=>{});s.on('close',r);s.on('error',r)});ok(await a.state()==='lanhost','a stranger is turned away');
    await old.js(`MODES()[2][1]();ui.join.v='127.0.0.1';0`);await old.until('NET.found.length');await old.key('Enter');ok(await old.until(`/version/.test(NET.note)`),'another version is explained: '+await old.js('NET.note'));ok(await a.state()==='lanhost','the host still waits');await old.js('lanLeave();0');
    await b.js(`MODES()[2][1]();0`);ok(await b.until('NET.found.length===1'),'the friend finds the game by itself');await b.shot('l-join');await b.key('Enter');
    ok(await b.until(`state==='lansetup'`)&&await a.until(`state==='lansetup'`),'both are in the same room');ok(await a.js('NET.name')==='Ivan'&&await b.js('NET.name')==='Martin','names');
    const c=await open('Third');await c.js(`MODES()[2][1]();ui.join.v='127.0.0.1';0`);await wait(1300);ok(await c.js('NET.found.length')===0,'a full game is not in the list');await c.key('Enter',900);ok(await c.state()==='lanjoin'&&await a.state()==='lansetup','no third player: '+await c.js('NET.note'));c.w.destroy();
    await a.key('ArrowRight');ok(await b.until(`NET.set.mode==='duel'`),'the friend sees the choice');await b.shot('l-setup');await a.key('ArrowLeft');await a.key('Enter');ok(await b.until(`state==='lanplace'`),'places');await a.js('NET.set.p=0;0');await a.key('ArrowRight',250);ok(await b.js('NET.set.p')===1,'the friend sees the place');await b.shot('l-place');await a.key('ArrowLeft',250);await a.key('Enter');ok(await b.until(`state==='lanpick'`),'fighters');
    await wait(300);    await a.js('NET.pick[0].i=6;0');await a.key('Enter');await b.js('NET.pick[1].i=8;0');await b.key('ArrowLeft');await b.key('ArrowRight');await wait(80);await b.shot('l-pick');await b.key('Enter');
    ok(await a.until(`state==='play'`)&&await b.until(`state==='play'`),'the fight starts for both');ok(await b.js(`G.ps[0].id+G.ps[1].id+me().id`)==='dqkonmartamarta','the right fighters');
    // keys of the guest
    const x0=await a.js('G.ps[1].x');await b.hold('ArrowLeft',1);await wait(600);await b.hold('ArrowLeft',0);await wait(150);const x1=await a.js('G.ps[1].x');ok(x1<x0-40,'the friend walks on the computer of the host');ok(Math.abs(await b.js('G.ps[1].x')-x1)<3,'both see the same place');
    await b.key('Digit4',120);ok(await a.js('G.ps[1].mel')===3&&await a.js('G.ps[0].mel')===7,'the friend changes only the own weapon');
    await a.until('G.ps[1].on&&!G.ps[1].atk&&G.ps[1].inv<=45');await b.key('KeyH',150);ok(await a.js('G.ps[1].taunt>0||G.ps[1].tcd>0')&&!await a.js('G.ps[0].taunt'),'the friend can mock');
    // roll and dive of the guest
    await a.until('G.ps[1].on&&!G.ps[1].taunt&&!G.ps[1].stun&&!G.ps[1].atk');await b.js(`window.R_=0;window.D_=0;{const o=showPicture;showPicture=s=>{const r=o(s);if(G.ps[1].roll>0)R_=1;if(G.ps[1].atk&&G.ps[1].atk.down||G.ps[1].stuck>0)D_=1;return r}}0`);
    await b.key('Space',100);ok(await b.until('R_===1'),'the friend can roll, and sees it');await a.until('G.ps[1].on&&!G.ps[1].roll');
    await b.hold('ArrowUp',1);await b.key('ArrowUp',260);await b.hold('ArrowUp',0);await b.hold('ArrowDown',1);await b.key('KeyQ',200);ok(await b.until('D_===1'),'the friend can dive, and sees it');await b.hold('ArrowDown',0);await b.hold('ArrowDown',0);
    // hidden bots press keys on both sides
    const bot=(i,duel)=>`clearInterval(window.B_);window.B_=setInterval(()=>{if(state!=='play')return;for(const k of['ArrowLeft','ArrowRight'])K[k]=0;const p=G.ps[${i}],l=${duel}?[G.ps[${1-i}]]:ens.filter(e=>!e.pl&&!e.hidden&&e.y>p.y-75),e=l.sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];if(!e||p.dead)return;const d=e.x-p.x;if(Math.abs(d)>30||Math.sign(d)!==p.face)K[d>0?'ArrowRight':'ArrowLeft']=1;if(Math.abs(d)<50)hit[p.rage>=100?'KeyY':'KeyQ']=1;else if(Math.random()<.03)hit.KeyT=1},60);0`;
    await a.js('A.t=60*120;G.ps.forEach(p=>p.lives=5);0');await a.js(bot(0,false));await b.js(bot(1,false));const f0=await b.js('window.N_=0;const o_=showPicture;showPicture=s=>{N_++;return o_(s)};0'),t0=Date.now();await wait(6000);
    const n=await b.js('N_')/((Date.now()-t0)/1000);ok(n>10,'pictures per second: '+n.toFixed(0));for(let i=0;i<68&&!await a.js('G.ps[0].kills>0&&G.ps[1].kills>0');i++)await wait(500); // a slow computer needs more time
    ok(await a.js('G.ps[0].kills>0&&G.ps[1].kills>0'),'both defeat enemies '+await a.js('G.ps.map(p=>p.kills)'));ok(await b.js('parts.length+stains.length')>0,'blood and sparks are seen by the friend');
    ok(Math.abs(await a.js('G.score')-await b.js('G.score'))<4000&&await b.js('G.score')>0,'shared points');await a.shot('l-coop-host');await b.shot('l-coop-guest');console.log('size of a picture: '+await a.js('JSON.stringify(picture()).length'));
    // pause from both sides
    await b.key('Escape');ok(await a.until(`state==='pause'`)&&await b.state()==='pause','the friend can pause');const t1=await a.js('A.t');await wait(300);ok(await a.js('A.t')===t1,'time stands still');await b.shot('l-pause');await a.key('Escape');ok(await b.until(`state==='play'`)&&await a.state()==='play','the host goes on');await a.key('Escape');ok(await b.until(`state==='pause'`),'the host can pause');await b.key('Escape');ok(await a.until(`state==='play'`)&&await b.until(`state==='play'`),'the friend goes on');
    // a boss, then one falls out and the other fights on
    await a.js('A.next=1;0');ok(await b.until('!!boss'),'the boss comes for both: '+await b.js('boss&&EN[boss.t].name'));await wait(2500);await b.shot('l-boss-guest');
    await a.js('G.ps[1].lives=1;G.ps[1].hearts=1;G.ps[1].arm=0;G.ps[1].inv=0;hurtPlayer(G.ps[1]);0');ok(await b.until('G.ps[1].out'),'the friend is out');await wait(300);ok(await a.state()==='play','the other fights on');await b.shot('l-out');
    await a.js('G.ps[0].lives=1;G.ps[0].hearts=1;G.ps[0].arm=0;G.ps[0].inv=0;hurtPlayer(G.ps[0]);0');ok(await b.until(`state==='lanend'`,9000)&&await a.state()==='lanend','the end for both');await b.shot('l-end-coop');
    // a duel
    await wait(700);await a.key('ArrowDown');await a.key('Enter');ok(await b.until(`state==='lansetup'`),'choose again');await a.key('ArrowRight');await a.key('ArrowDown');await a.key('ArrowLeft');await wait(200);ok(await b.js(`NET.set.mode+NET.set.l`)==='duel0','duel, one life');await a.key('Enter',300);await a.js('NET.set.p=1;0');await a.key('ArrowDown',200);ok(await b.js('NET.set.p')===4,'another place');await a.js('NET.set.p=0;0');await a.key('ArrowRight',250);await a.key('Enter',450);
    // both bring their own heroes
    for(const [w,i] of[[a,0],[b,1]]){await w.js(`NET.pick[${i}].i=HERO_AT-1;0`);await w.key('ArrowRight',200)}ok(await b.until('NET.pick[0].i===HERO_AT&&NET.pick[0].h')&&await a.until('NET.pick[1].i===HERO_AT&&NET.pick[1].h'),'both chose their own hero');
    await a.key('KeyR',200);ok(await b.until('NET.pick[0].w')&&!await b.js('NET.pick[1].w'),'the host wants no rules');await b.shot('l-own');await b.key('KeyR',200);ok(await a.until('NET.pick.every(q=>q.w)'),'the friend agrees');await b.key('KeyR',200);ok(await a.until('!NET.pick[1].w'),'and changes his mind');
    await a.key('Enter');await b.key('Enter');ok(await b.until(`state==='play'&&A.duel`),'the duel starts');
    for(const w of[a,b])ok(await w.js('G.ps.map(p=>FIGHTERS[p.id].n+p.look.hair+p.blade+p.str+p.maxH).join()')==='Martin6frost06,Ivan4storm06','own faces and blades, equal strength: '+await w.js('G.ps.map(p=>FIGHTERS[p.id].n+p.look.hair+p.blade+p.str+p.maxH).join()'));ok(await b.js('A.place')==='bridge'&&await a.js('A.place')==='bridge','both are on the bridge');for(const w of[a,b])ok(await w.js(`G.ps.map(p=>p.power+p.fallen.map(q=>q.n)).join()`)==='o_lightTom,o_namesTom','own oaths: '+await w.js(`G.ps.map(p=>p.power+p.fallen.map(q=>q.n)).join()`));ok(await b.js('A.intro>0&&JSON.stringify(introLines(G.ps.map(p=>p.id),A.n))')===await a.js('JSON.stringify(introLines(G.ps.map(p=>p.id),A.n))'),'both hear the same words');await wait(500);await b.shot('l-words');await b.key('Enter',250);await b.key('Enter',250);ok(await a.until('A.intro===0',1500)&&await b.until('A.intro===0',1500),'the friend skips the words');await a.js('A.t=700;0');ok(await b.until('planksGone(A.t)&&!plats.some(p=>p.plank)',4000),'the friend sees the planks fall');await a.js('A.t=1015;0');await wait(300);ok(await b.js('plats.filter(p=>p.plank).length')===2,'and come back');ok(await a.js('ens.every(e=>e.pl)'),'no monsters in a duel');await a.js('store.set("x",1);0');await a.js(bot(0,true));await b.js(bot(1,true));await wait(2500);await a.js('G.ps.forEach(p=>p.inv=0);0');await wait(40);await a.shot('l-duel-host');await b.shot('l-duel-guest');
    for(const w of[a,b])ok(await w.js('G.ps.map(p=>[p.mel,p.dress.body,p.body,...p.wear]).join()')==='2,3,2,bells,ember,4,1,2,owl,ravens','both see the same gear: '+await w.js('G.ps.map(p=>[p.mel,p.dress.body,p.body,...p.wear]).join()'));
    ok(await a.until(`state==='lanend'`,60000)&&await b.until(`state==='lanend'`),'somebody wins: '+await a.js('JSON.stringify(ui.lanEnd)'));await b.shot('l-end-duel');ok(await a.js('ui.lanEnd.win')===await b.js('ui.lanEnd.win')&&await a.js('ui.lanEnd.win')>=0,'both see the same winner');
    ok(await a.js('rival("Ivan").w+rival("Ivan").l')===1&&await a.js('rival("Ivan").w')===await b.js('rival("Martin").l')&&await a.js('rival("Ivan").vs[0].slice(0,2).join()')===await b.js('rival("Martin").vs[0].slice(0,2).reverse().join()'),'both remember the duel');
    ok(await a.js(`JSON.stringify(arenaStore().top)`)==='{}','LAN games do not enter the ten best');
    // every fighter in a duel against every strike, on the host only
    await a.js('clearInterval(B_);0');await b.js('clearInterval(B_);0');await a.until('stateT>45');await a.key('Enter',200);ok(await b.until(`state==='play'`),'fight again');
    const bad=await a.js(`(()=>{const out=[];const role=NET.role;NET.role=null;for(const x in FIGHTERS)for(const y in FIGHTERS){startFight([x,y],3,'duel');G.ps[1].rc={K:{},hit:{}};const[p,q]=G.ps;p.x=280;q.x=310;p.inv=q.inv=0;p.rage=100;for(const k in hit)delete hit[k];hit.KeyY=1;const h=q.hearts+q.arm,own0=p.hearts+p.arm;for(let i=0;i<170;i++){frozen=false;updPlay();if(!frozen)delete hit.KeyY;p.inv=q.inv>0?0:p.inv}
      if(q.hearts+q.arm>=h&&!q.dead)out.push(x+' Y does nothing to '+y);if(h-(q.hearts+q.arm)>7)out.push(x+' Y is too strong: '+(h-q.hearts-q.arm)+' to '+y);if(y!=='marta'&&y!=='prince'&&own0-0>p.hearts+p.arm)out.push(x+' is hurt by '+y)}
      startFight(['marta','marta'],3,'duel');G.ps[1].rc={K:{},hit:{}};for(let i=0;i<40;i++){G.ps[0].inv=G.ps[1].inv=0;actor=G.ps[0];hurtPlayer(G.ps[1])}NET.role=role;return out})()`);ok(!bad.length,'the powers work in a duel '+bad.join('; '));
    // the friend disappears
    b.w.destroy();ok(await a.until(`state==='lanlost'`),'the host is told: '+await a.js('NET.note'));await a.shot('l-lost');await wait(400);await a.key('Enter',400);ok(await a.state()==='arenamode','back to the Arena');
    await a.js('startArena("boy",1);0');await wait(500);ok(await a.state()==='play'&&await a.js('G.ps.length')===1,'playing alone still works');
  }catch(e){ok(false,e.stack)}
  if(errors.length)ok(false,'console: '+errors.slice(0,5).join(' | '));
  console.log(fails?fails+' FAIL':'lan ok');app.exit(0);
});
