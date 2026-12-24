'use strict';
// ───────────────────────── Core ─────────────────────────
const W=640,H=360,GY=300,GRAV=.36;
const cv=document.getElementById('c'),g=cv.getContext('2d');
let SC=1;
function resize(){
  const s=Math.min(innerWidth/W,innerHeight/H),d=window.devicePixelRatio||1;
  cv.style.width=W*s+'px';cv.style.height=H*s+'px';
  cv.width=Math.max(1,Math.round(W*s*d));cv.height=Math.max(1,Math.round(H*s*d));SC=cv.width/W;
}
addEventListener('resize',resize);resize();
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)};
const TAU=Math.PI*2;

// ───────────────────────── Keyboard ─────────────────────────
const K={},hit={};
let typed=''; // letters typed since the last step, for the name screen
const KEYS={l:['ArrowLeft','KeyA'],r:['ArrowRight','KeyD'],d:['ControlLeft','ControlRight','ArrowDown'],jump:['ArrowUp']};
const ATTACKS='qwerty';
addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||/^F\d+$/.test(e.code))return;
  e.preventDefault(); // also stops Ctrl+W, Ctrl+R and Ctrl+T while crouching
  if(!e.repeat){hit[e.code]=1;K[e.code]=1;if(e.key&&e.key.length===1)typed+=e.key;initAudio()}
});
addEventListener('keyup',e=>{K[e.code]=0});
addEventListener('blur',()=>{for(const k in K)K[k]=0;if(state==='play')pauseGame()});
const any=(o,a)=>a.some(c=>o[c]);
// p.rc: keys of a friend who plays over the network
const keysOf=p=>p&&p.rc||{K,hit};
function input(p){
  const {K,hit}=keysOf(p),o={l:any(K,KEYS.l),r:any(K,KEYS.r),d:any(K,KEYS.d)||any(hit,KEYS.d),jump:any(hit,KEYS.jump),hold:any(K,KEYS.jump)};
  o.atk={};for(const c of ATTACKS)o.atk[c]=!!hit['Key'+c.toUpperCase()];
  return o;
}

// ───────────────────────── Sound ─────────────────────────
let ac=null,master=null,noiseBuf=null,muted=false;
function initAudio(){
  if(ac){if(ac.state==='suspended')ac.resume();return}
  try{
    ac=new (window.AudioContext||window.webkitAudioContext)();
    master=ac.createGain();master.gain.value=muted?0:.35;master.connect(ac.destination);
    noiseBuf=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate);
    const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  }catch(e){ac=null}
}
function tone(f,t,type='square',v=.2,f2=0){
  if(!ac||muted)return;
  const o=ac.createOscillator(),a=ac.createGain(),n=ac.currentTime;
  o.type=type;o.frequency.setValueAtTime(f,n);if(f2)o.frequency.exponentialRampToValueAtTime(f2,n+t);
  a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.001,n+t);
  o.connect(a);a.connect(master);o.start(n);o.stop(n+t);
}
function noise(t,v=.3,freq=1200){
  if(!ac||muted)return;
  const s=ac.createBufferSource(),a=ac.createGain(),f=ac.createBiquadFilter(),n=ac.currentTime;
  s.buffer=noiseBuf;f.type='lowpass';f.frequency.value=freq;
  a.gain.setValueAtTime(v,n);a.gain.exponentialRampToValueAtTime(.001,n+t);
  s.connect(f);f.connect(a);a.connect(master);s.start(n);s.stop(n+t);
}
const sfx={
  shoot(){tone(520,.07,'triangle',.18,180);noise(.04,.08,3000)},
  axe(){noise(.12,.15,900);tone(220,.12,'triangle',.15,110)},
  fire(){noise(.22,.22,700);tone(160,.2,'sawtooth',.08,60)},
  sword(){noise(.1,.2,6000);tone(900,.08,'sawtooth',.05,1500)},
  clang(){tone(1400,.12,'square',.07,1100);tone(2100,.1,'triangle',.08)},
  hit(){noise(.06,.2,1800)},
  die(){noise(.22,.3,1000);tone(200,.2,'square',.1,50)},
  hurt(){tone(300,.25,'sawtooth',.18,80)},
  jump(){tone(220,.12,'square',.07,420)},
  coin(){tone(980,.05,'square',.07);tone(1470,.09,'square',.06)},
  dice(){noise(.05,.2,3500);tone(rnd(300,500),.04,'square',.06)},
  blip(){tone(620,.02,'square',.025)},
  menu(){tone(400,.06,'square',.08)},
  bell(){tone(330,1.1,'sine',.35);tone(498,.8,'sine',.18);tone(830,.5,'triangle',.08)},
  pick(){tone(523,.09,'square',.12);setTimeout(()=>tone(784,.14,'square',.12),80)},
  boom(){noise(.5,.5,400);tone(90,.4,'sine',.4,30)},
  roar(){tone(110,.7,'sawtooth',.25,45);noise(.6,.25,500)}
};
const BASS=[110,110,165,110,98,98,147,98,87.3,87.3,131,87.3,82.4,82.4,123.5,103.8];
const MEL=[440,0,523,494,440,0,392,0,349,392,440,0,415,0,494,0,659,0,587,523,494,0,392,0,440,349,523,0,494,415,440,0];
const TOWN_MEL=[523,0,659,587,523,0,440,0,494,523,587,0,392,0,0,0,440,0,523,494,440,0,392,0,349,0,440,392,523,0,0,0];
let mt=0;
function music(boss){
  const town=L.town,sp=town?13:boss?7:10;
  if(mt%sp===0){
    const s=mt/sp|0,k=town?1:[1,.944,.891,1.06,.841,.794][(G.lv||0)%6];
    if(s%2===0)tone((town?[131,165,196,165,110,131,165,131][(s>>1)%8]:BASS[(s>>1)%16]*k),.22,'triangle',town?.14:.22);
    const m=(town?TOWN_MEL:MEL)[s%32];if(m&&(s>>5)%4!==3)tone(m*k*(boss?1.5:1),town?.26:.18,town?'triangle':'square',town?.09:.035);
    if(!town){if(s%4===0)noise(.05,.12,250);if(s%4===2)noise(.03,.05,5000)}
  }
  mt++;
}
