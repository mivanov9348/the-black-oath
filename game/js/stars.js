'use strict';
// ───────── Stars: five for every level with a boss, shown only when it is over ─────────
// 1 finished, 2 and 4 (bits) enough enemies, 8 everything hidden, 16 without falling once. They are won one by one and stay: ME.stars[level id] = bits
// Only enemies who belong to the level count, not those who keep coming. A new level needs nothing: everything is counted by itself
const STAR_PAY=[0,-.2,0,.15,.3,.6],STAR_FOES=[.6,.9],GOLD_STAR='#ffd24a';
const pop=b=>{let n=0;for(;b;b>>=1)n+=b&1;return n};
const starry=s=>!!(s&&s.bosses&&s.bosses.length)&&!s.town&&!s.as;
const starLevels=()=>Object.keys(CAMPS).filter(c=>c!=='arena').flatMap(c=>CAMPS[c].filter(starry));
const starBits=id=>ME?ME.stars[id]||(ME.cleared[id]?1:0):0; // whoever finished a level before there were stars has the first one
const starSum=()=>ME?starLevels().reduce((n,s)=>n+pop(starBits(s.id)),0):0,starMax=()=>starLevels().length*5;
const allStars=()=>!!ME&&starSum()>=starMax();
const starsHere=()=>!!ME&&isMeOrOther()&&!['run','mission','arena'].includes(G.camp)&&starry(L);
const isMeOrOther=()=>G.camp!=='rebel'||!!ME; // the Rebel is somebody else, but the stars belong to the player's hero
// Called at the start of every level, when everybody is in his place
function starCount(){
  for(const q of queue)q.star=1;
  G.tally={foes:queue.length,done:0,cap:captive?1:0,capOn:0,doors:doors.length,doorsOn:0,letters:items.filter(i=>i.k==='letter').map(i=>i.id),guests:guests.length};
}
const starFoe=(e,n=1)=>{if(e.star&&G.tally&&!L.arena){G.tally.done+=n;if(n>0)e.star=0}};
function starGoals(){
  const t=G.tally,left=Math.max(0,t.foes-t.done),k=t.foes?t.done/t.foes:1,miss=[];
  if(t.cap&&!t.capOn)miss.push('the captive');if(t.doorsOn<t.doors)miss.push(t.doors-t.doorsOn>1?t.doors-t.doorsOn+' doors':'the hidden room');
  if(t.letters.some(q=>!G.letters.includes(q)))miss.push('a letter');const g_=guests.filter(q=>!q.on).length;if(g_)miss.push(g_>1?g_+' guests':'a guest');
  const none=!t.cap&&!t.doors&&!t.letters.length&&!t.guests,fell=(levelStat(G.stats).deaths||0)-(G.at.deaths||0);
  return{bits:1|(k>=STAR_FOES[0]?2:0)|(k>=STAR_FOES[1]?4:0)|((none?k>=STAR_FOES[1]:!miss.length)?8:0)|(fell?0:16),left,miss,none,fell,t};
}
// Counts the stars of a finished level and pays for them. Returns what the screen has to show
function giveStars(){
  if(!starsHere()||!G.tally)return null;
  const q=starGoals(),id=L.id,old=starBits(id),now=old|q.bits,a=pop(old),b=pop(now),p=G.ps[0],sum=starSum(),earned=Math.max(0,(levelStat(G.stats).gold||0)-(G.at.gold||0));
  let pay=a?Math.max(0,STAR_PAY[b]-Math.max(0,STAR_PAY[a])):STAR_PAY[b];if(id==='home')pay=Math.max(0,pay); // nobody loses anything in the first level
  let gold=Math.round(Math.max(pay>0?60:0,earned)*pay);const score=Math.round(Math.max(0,G.score-G.start.score)*pay);
  if(gold<0)gold=-Math.min(p.gold,-gold);if(gold>0)gain(p,gold);else p.gold+=gold;G.score+=score;ME.stars[id]=now;
  if(now===31&&old!==31&&Math.random()<.15){const l=Object.keys(RARES).filter(k=>!ME.rares.includes(k));if(l.length){const k=pickOf(Math.random,l);ME.rares.push(k);news.push('Rare gear: '+RARES[k].n)}}
  const s=starSum();if(sum<HANDS_AT&&s>=HANDS_AT)news.push('An oath: '+OATHS.hands.n+' (Y)');if(sum<starMax()&&s>=starMax())news.push('Every star there is! Your hero shines in the Arena');
  return{...q,old,now,gold,score};
}
function drawStar(x,y,r,on,c=GOLD_STAR){
  const l=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,k=i%2?r*.44:r;l.push(x+Math.cos(a)*k,y+Math.sin(a)*k)}
  if(on){poly(c,...l);if(r>8)poly('rgba(255,255,255,.35)',x,y-r,x+r*.26,y-r*.36,x,y,x-r*.26,y-r*.36)}else poly('rgba(255,255,255,.13)',...l);
}
const starRow=(x,y,bits,r=4.4,gap=11)=>{const n=pop(bits);for(let i=0;i<5;i++)drawStar(x+i*gap,y,r,i<n)};
const STAR_T=k=>24+k*15; // when the star number k lights up
function starSound(){const s=ui.clear.st;if(!s)return;for(let k=0;k<pop(s.now);k++)if(stateT===STAR_T(k))tone(523+k*88,.28,'triangle',.16,523+k*132)}
function drawClearStars(s,x){
  const n=pop(s.now),t=s.t;for(let k=0;k<5;k++){const on=k<n&&stateT>=STAR_T(k),z=on?1+Math.max(0,1-(stateT-STAR_T(k))/12)*.8:1;drawStar(x-72+k*36,131,15*z,on)}
  const row=(i,bit,a,b)=>{const y=168+i*19,here=s.bits&bit,had=s.old&bit;txt(here||had?'✔':'·',x-104,y,12,here?'#9dff8a':had?'#7f9f7a':'#8d8790','left');txt(a,x-88,y,12,here?'#f3eee2':'#a8a294','left',false);if(b)txt(b,x+104,y,10.5,here?'#9dff8a':'#ffb0a0','right',false)};
  row(0,1,'Finished','');row(1,2,'6 of 10 enemies',Math.min(t.done,t.foes)+' of '+t.foes);row(2,4,'9 of 10 enemies',s.left?'missing: '+s.left:'all of them');
  const m=s.miss.join(', ');row(3,8,s.none?'Nothing hidden here':'All secrets',s.none||!m?'':m.length>24?s.miss.length+' missing':m);row(4,16,'Never fallen',s.fell?s.fell+(s.fell>1?' times':' time'):'');
  const v=q=>(q>0?'+':'')+q;txt(s.gold||s.score?v(s.gold)+' gold     '+v(s.score)+' points':'No reward this time',x,272,13,s.gold<0||s.score<0?'#ff8a7a':s.gold||s.score?GOLD_STAR:'#a8a294');
}
