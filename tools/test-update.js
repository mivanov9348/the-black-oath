// The question about a new version, with a pretend GitHub on this computer:  electron tools/test-update.js
const http=require('http'),fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto'),{app}=require('electron');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'blackoath-update-')),exe=path.join(dir,'My Game.exe'),good=fs.readFileSync(path.join(process.env.WINDIR,'System32','whoami.exe'));
fs.writeFileSync(exe,'old');let fails=0,mode='bad',quits=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok ':'FAIL ')+m)},wait=ms=>new Promise(r=>setTimeout(r,ms));
const sha=crypto.createHash('sha256').update(good).digest('hex');
const srv=http.createServer((q,s)=>{const u='http://127.0.0.1:'+srv.address().port;
  if(q.url==='/latest')return s.end(JSON.stringify({tag_name:'v99.0.0',assets:[{name:'TheBlackOath.exe',size:good.length,digest:'sha256:'+sha,browser_download_url:u+'/f.exe'}]}));
  if(mode==='bad')return s.end(Buffer.alloc(good.length,7));if(mode==='slow'){s.write(good.subarray(0,20000));return}
  let i=0;const t=setInterval(()=>{s.write(good.subarray(i,i+=8000));if(i>=good.length){clearInterval(t);s.end()}},15)});
srv.listen(0,'127.0.0.1',()=>{
  Object.assign(process.env,{BLACKOATH_DATA:path.join(dir,'data'),BLACKOATH_WINDOWED:'1',BLACKOATH_EXE:exe,BLACKOATH_UPDATE_TEST:'http://127.0.0.1:'+srv.address().port});
  const {offer,newer}=require('../game/update.js'),U='http://127.0.0.1:'+srv.address().port+'/x',A=o=>({tag_name:'v3.5.0',assets:[{name:'TheBlackOath.exe',size:9,digest:'sha256:'+sha,browser_download_url:U,...o}]});
  ok(newer('v3.10.0','3.9.9')&&!newer('3.4.0','3.4.0')&&!newer('v3.0.0','3.4.0')&&!newer('nonsense','3.4.0'),'versions are compared by number');
  ok(offer(A(),'3.4.0')&&!offer(A(),'3.5.0')&&!offer(A({digest:null}),'3.4.0')&&!offer(A({browser_download_url:'https://example.com/a.exe'}),'3.4.0')&&!offer({...A(),draft:true},'3.4.0'),'only a newer file from our own Releases with a checksum');
  app.on('browser-window-created',(e,w)=>{w.show=()=>{};w.webContents.once('did-finish-load',()=>run(w).catch(e=>ok(false,e.stack)).finally(()=>{srv.closeAllConnections();srv.close();console.log(fails?fails+' FAIL':'update ok');app.exit(0)}))});
  app.quit=()=>{quits++};require('../game/main.js');
});
async function run(w){
  const js=s=>w.webContents.executeJavaScript(s),until=async(s,ms=8000)=>{for(const t=Date.now();Date.now()-t<ms;await wait(40))if(await js(s))return true;return false},key=async k=>{await js(`hit['${k}']=1;0`);await wait(250)};
  const shot=async n=>{if(process.env.SHOTS)fs.writeFileSync(path.join(process.env.SHOTS,n+'.png'),Buffer.from((await js(`draw();cv.toDataURL('image/png')`)).split(',')[1],'base64'))};
  await js('window.requestAnimationFrame=()=>0;setInterval(()=>frame(performance.now()),16);muted=true;0');
  ok(await js('gameVersion')===require('../game/package.json').version,'the menu knows the version');
  ok(await js('NEWS[0].v')===require('../game/package.json').version,'this version has its news');
  ok(await until(`state==='update'`),'the player is asked');ok(await js('store.get("version")===gameVersion&&!ui.news'),'a new player sees no news');await wait(500);await shot('u-ask');
  await key('ArrowDown');await key('Enter');ok(await js('state')==='menu'&&fs.readFileSync(exe,'utf8')==='old','Later: nothing changes');await wait(300);ok(await js('state')==='menu','asked only once');
  await js('askUpdate();0');await wait(500);await key('Enter');ok(await until('UPD.note'),'a wrong file is refused: '+await js('UPD.note'));ok(fs.readFileSync(exe,'utf8')==='old'&&!fs.existsSync(exe+'.new')&&!quits,'the old game stays');await shot('u-fail');
  mode='slow';await key('Enter');ok(await until('UPD.part>0'),'progress');await key('Escape');ok(await until('UPD.part<0'),'the download can be stopped');await wait(200);ok(fs.readFileSync(exe,'utf8')==='old'&&!fs.existsSync(exe+'.new'),'nothing is left behind');
  mode='good';await key('Enter');await until('UPD.part>20');await shot('u-part');ok(await until('UPD.done'),'downloaded');await wait(600);ok(fs.readFileSync(exe).equals(good),'the new file has the place and the name of the old one');ok(quits===1,'the old game closes');
  // the same player starts the game after an update
  const again=async()=>{await Promise.all([new Promise(r=>w.webContents.once('did-finish-load',r)),w.webContents.reload()]);await js('window.requestAnimationFrame=()=>0;setInterval(()=>frame(performance.now()),16);muted=true;UPD.asked=true;0');await wait(700)};
  await js('store.del("version");0');await again();ok(await js("state==='news'&&ui.news.n===unread(gameVersion,null,true).length"),'after an update from an older version the news are shown');await shot('u-news');
  while(await js('ui.news.p<ui.news.n-1')){await key('Enter')}await shot('u-news2');await key('Enter');ok(await js("state==='menu'"),'and closed with Enter');
  await again();ok(await js("state==='menu'"),'only once');
  await js('store.set("version","4.2.0");0');await again();ok(await js("state==='news'&&ui.news.n>2"),'news of every skipped version');await key('Escape');ok(await js("state==='menu'&&store.get('version')===gameVersion"),'Esc closes them');
}
