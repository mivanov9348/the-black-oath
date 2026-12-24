'use strict';
// ───────── Two players in one local network (main process) ─────────
// The host listens on TCP and answers searches on UDP, only while the player waits for a friend or plays with one.
// Lines of JSON go over the wire. Only addresses of a home network are accepted, and only one friend at a time.
const net=require('net'),dgram=require('dgram'),os=require('os');
const PORT=+process.env.BLACKOATH_LAN_PORT||47811,BIND=process.env.BLACKOATH_LAN_BIND||'0.0.0.0',GAME='the-black-oath',MAX=2e6;
const plain=ip=>String(ip||'').replace(/^::ffff:/,'');
const local=ip=>net.isIPv4(ip)&&/^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip);
const cards=()=>Object.values(os.networkInterfaces()).flat().filter(a=>a.family==='IPv4'&&!a.internal&&local(a.address));
const broadcast=a=>{const m=a.netmask.split('.');return a.address.split('.').map((v,i)=>(+v|~+m[i]&255)).join('.')};
const cleanName=s=>String(s||'').replace(/[^\p{L}\p{N}'\- ]/gu,'').slice(0,12)||'Friend';

class Lan{
  constructor(emit,version){this.emit=emit;this.v=version;this.id=Math.random().toString(36).slice(2)}
  info(){this.emit('info',{v:this.v,ips:cards().map(a=>a.address)})}
  stop(){
    clearInterval(this.seek);clearInterval(this.beat);clearTimeout(this.wait);
    for(const k of['server','udp','finder'])if(this[k]){try{this[k].close()}catch(e){}this[k]=null}
    for(const s of[this.peer,this.trying])if(s){s.quiet=true;s.end();setTimeout(()=>s.destroy(),300)}
    this.peer=this.trying=null;
  }
  host(name){
    this.stop();this.name=cleanName(name);this.info();
    const srv=this.server=net.createServer(s=>{if(this.peer||!local(plain(s.remoteAddress))){s.destroy();return}this.talk(s,true)});
    srv.maxConnections=4;srv.on('error',e=>{this.stop();this.emit('error',e.code==='EADDRINUSE'?'Another game on this computer is already waiting for a friend.':'The game could not be opened: '+e.code)});
    srv.listen(PORT,BIND,()=>this.emit('hosting'));
    const u=this.udp=dgram.createSocket({type:'udp4',reuseAddr:true});u.on('error',()=>{}); // without it the address can still be typed
    u.on('message',(m,r)=>{if(this.peer||!local(r.address)||m.toString()!==GAME+'?')return;u.send(JSON.stringify({g:GAME,id:this.id,name:this.name,v:this.v}),r.port,r.address,()=>{})});
    u.bind(PORT,BIND);
  }
  search(){
    this.stop();const found=new Map(),u=this.finder=dgram.createSocket('udp4');u.on('error',()=>{});
    u.on('message',(m,r)=>{try{if(m.length>500||!local(r.address))return;const d=JSON.parse(m);if(d.g!==GAME||typeof d.id!=='string')return;
      if(!found.has(d.id)&&found.size>=8)return;found.set(d.id,{ip:(found.get(d.id)||{}).ip||r.address,name:cleanName(d.name),v:String(d.v).slice(0,12),t:Date.now()})}catch(e){}});
    const ask=()=>{if(this.finder!==u)return;for(const ip of new Set(['127.0.0.1',...(BIND==='127.0.0.1'?[]:['255.255.255.255',...cards().map(broadcast)])]))u.send(GAME+'?',PORT,ip,()=>{});
      for(const [k,f] of found)if(Date.now()-f.t>4500)found.delete(k);this.emit('found',[...found.values()].map(({ip,name,v})=>({ip,name,v})))};
    u.bind(0,BIND,()=>{u.setBroadcast(true);ask();this.seek=setInterval(ask,1000)});
  }
  join(ip,name){
    if(!local(ip)){this.emit('error','That is not an address in your own network.');return}
    if(this.trying)return;this.name=cleanName(name);const s=this.trying=net.connect({port:PORT,host:ip});s.ip=ip;
    this.wait=setTimeout(()=>{if(this.trying===s){this.trying=null;s.quiet=true;s.destroy();this.emit('error','No answer from '+ip+'.')}},5000);
    s.once('connect',()=>this.talk(s,false));
    s.on('error',()=>{if(this.trying===s){clearTimeout(this.wait);this.trying=null;s.quiet=true;this.emit('error','Nobody is waiting at '+ip+'.')}});
  }
  // The first line must be a greeting from the same version of the game
  talk(s,server){
    let buf='',met=false;s.setNoDelay(true);s.setEncoding('utf8');s.setTimeout(server?5000:8000);
    const line=o=>s.write(JSON.stringify(o)+'\n'),shut=why=>{if(s.over)return;s.over=true;if(this.peer===s){clearInterval(this.beat);this.peer=null;if(!s.quiet)this.emit('closed',why)}else if(this.trying===s){clearTimeout(this.wait);this.trying=null;if(!s.quiet)this.emit('error',why)}s.destroy()};
    line({a:'hi',g:GAME,v:this.v,name:this.name});
    s.on('data',d=>{
      buf+=d;if(buf.length>(met?MAX:1000))return shut('The connection was lost.');let i;
      while((i=buf.indexOf('\n'))>=0){
        const l=buf.slice(0,i);buf=buf.slice(i+1);if(!l)continue;
        if(met){if(this.peer===s)this.emit('msg',l);continue}
        let h;try{h=JSON.parse(l)}catch(e){return shut('That is not The Black Oath.')}
        if(!h||h.g!==GAME)return shut('That is not The Black Oath.');
        if(h.v!==this.v){const m='You have version '+this.v+', your friend has '+String(h.v).slice(0,12)+'. You need the same one.';if(server){s.end();if(!this.peer)this.emit('note',m)}else shut(m);return}
        if(server&&this.peer)return shut('');
        met=true;clearTimeout(this.wait);clearInterval(this.seek);this.trying=null;this.peer=s;s.setTimeout(8000);this.beat=setInterval(()=>s.write('\n'),1500);this.emit('open',{name:cleanName(h.name)});
      }
    });
    s.on('timeout',()=>shut('The connection was lost.'));s.on('error',()=>shut('The connection was lost.'));s.on('close',()=>shut('Your friend left the game.'));
  }
  // drop: a picture of the fight that may be skipped when the network is slow, because a newer one follows
  send(l,drop){const s=this.peer;if(!s||typeof l!=='string'||l.includes('\n')||l.length>MAX/2)return;if(drop&&s.writableLength>6e4)return;s.write(l+'\n')}
}
// Connects windows with the network. The page can only use the commands below.
const all=new Map();
function attach(wc,version){
  const l=new Lan((t,d)=>{if(!wc.isDestroyed())wc.send('lan',t,d)},version);all.set(wc,l);
  wc.on('destroyed',()=>{l.stop();all.delete(wc)});wc.on('did-start-loading',()=>l.stop());return l;
}
function listen(ipcMain){
  ipcMain.on('lan',(e,c,a,b)=>{const l=all.get(e.sender);if(!l)return;
    if(c==='info')l.info();else if(c==='host')l.host(a);else if(c==='search')l.search();else if(c==='join')l.join(String(a),b);else if(c==='send')l.send(a,b);else if(c==='stop')l.stop();
    if(c==='host'||c==='join')e.sender.setBackgroundThrottling(false);if(c==='stop')e.sender.setBackgroundThrottling(true)});
}
module.exports={attach,listen,local,broadcast};
