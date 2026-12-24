'use strict';
// ───────── New versions (main process) ─────────
// Asks GitHub once per start whether there is a newer Release. Nothing is downloaded before the player agrees.
// The new file must come from our own Releases and match the SHA-256 that GitHub shows for it. Then it takes the place of the old one.
const {net}=require('electron'),fs=require('fs'),crypto=require('crypto'),{spawn}=require('child_process');
const REPO='mivanov9348/the-black-oath',FILE='TheBlackOath.exe',MAX=400e6;
const test=/^http:\/\/127\.0\.0\.1:\d+$/.test(process.env.BLACKOATH_UPDATE_TEST||'')?process.env.BLACKOATH_UPDATE_TEST:''; // a pretend GitHub on this computer, for tests
const API=test?test+'/latest':'https://api.github.com/repos/'+REPO+'/releases/latest',FROM=test?test+'/':'https://github.com/'+REPO+'/releases/download/';
const parts=v=>/^v?\d+\.\d+\.\d+$/.test(v)?v.replace('v','').split('.').map(Number):null;
function newer(a,b){a=parts(a);b=parts(b);if(!a||!b)return false;for(let i=0;i<3;i++)if(a[i]!==b[i])return a[i]>b[i];return false}
// What the answer of GitHub offers to this version, or null
function offer(r,version){
  if(!r||r.draft||r.prerelease||!newer(String(r.tag_name),version))return null;
  const a=(r.assets||[]).find(a=>a.name===FILE),h=a&&/^sha256:([0-9a-f]{64})$/i.exec(a.digest||'');
  if(!h||!String(a.browser_download_url).startsWith(FROM)||!(a.size>0&&a.size<MAX))return null;
  return{v:r.tag_name.replace('v',''),url:a.browser_download_url,size:a.size,hash:h[1].toLowerCase()};
}
// exe: the file the player has, given by tools/Setup.cs. quit: closes the game after the new one was started
function updater(emit,version,exe,quit){
  let found=null,stop=null;const ready=exe&&fs.existsSync(exe),tmp=exe+'.new',old=exe+'.old';
  if(ready)for(const f of[tmp,old])try{fs.unlinkSync(f)}catch(e){}
  return{
    async check(){
      if(!ready)return;
      try{const r=await net.fetch(API,{headers:{'User-Agent':'TheBlackOath',Accept:'application/vnd.github+json'},signal:AbortSignal.timeout(10000)});if(r.ok)found=offer(await r.json(),version)}catch(e){} // no internet: play on
      if(found)emit('new',{v:found.v,mb:Math.round(found.size/1e6),now:version});
    },
    cancel(){if(stop)stop.abort()},
    async get(){
      if(!found||stop)return;stop=new AbortController();let fd=null;
      try{
        fd=fs.openSync(tmp,'w');const r=await net.fetch(found.url,{headers:{'User-Agent':'TheBlackOath'},signal:stop.signal});if(!r.ok)throw Error('the server answered '+r.status);
        const sum=crypto.createHash('sha256'),rd=r.body.getReader();let n=0,said=-1;
        for(;;){
          const next=rd.read(),late=new Promise((a,b)=>{next.finally(()=>clearTimeout(t)).catch(()=>{});const t=setTimeout(()=>b(Error('the internet is too slow')),30000)}),{done,value}=await Promise.race([next,late]);if(done)break;
          n+=value.length;if(n>found.size)throw Error('the file is not the right one');sum.update(value);fs.writeSync(fd,value);
          const p=Math.floor(n/found.size*100);if(p!==said)emit('part',said=p);
        }
        fs.closeSync(fd);fd=null;if(n!==found.size||sum.digest('hex')!==found.hash)throw Error('the file is not the right one');
        if(stop.signal.aborted)throw Error('stopped');
        fs.renameSync(exe,old);try{fs.renameSync(tmp,exe)}catch(e){fs.renameSync(old,exe);throw e}
        emit('done');const env={...process.env};delete env.BLACKOATH_EXE;
        const c=spawn(exe,[],{detached:true,stdio:'ignore',env});c.once('error',()=>{stop=null;try{fs.unlinkSync(exe)}catch(e){}try{fs.renameSync(old,exe)}catch(e){}emit('fail','The new version could not be started.')});c.once('spawn',()=>{c.unref();quit()});
      }catch(e){
        const quiet=stop.signal.aborted;try{stop.abort()}catch(_){}stop=null;if(fd!==null)try{fs.closeSync(fd)}catch(_){}try{fs.unlinkSync(tmp)}catch(_){}
        emit('fail',quiet?'':/EPERM|EACCES|EROFS|EBUSY/.test(e.code)?'The game may not change its own file. Move it to another folder, for example the Desktop.':e.code==='ENOSPC'?'There is not enough space on the disk.':'The download did not work: '+(/^(the|stopped)/.test(e.message)?e.message:'check the internet')+'.');
      }
    }
  };
}
module.exports={updater,offer,newer};
