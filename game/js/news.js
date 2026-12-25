'use strict';
// ───────── "What is new": shown once in the main menu after an update. The words are in data/news.js ─────────
const verNum=v=>String(v).split('.').reduce((s,q)=>s*1000+(+q||0),0);
const NEW_FROM='5.0.0'; // versions before 5.1.1 did not write down what the player has seen
// The pages the player has not seen yet. seen: the last version he has played, played: has this computer ever run the game
const unread=(now,seen,played)=>played?NEWS.filter(q=>verNum(q.v)>verNum(seen||NEW_FROM)&&verNum(q.v)<=verNum(now)):[];
const NEWS_NOW=window.gameVersion||'',newsLeft={n:0};
{let played=false;try{played=Object.keys(localStorage).some(k=>k.startsWith('blackoath_'))}catch(e){}
  newsLeft.n=NEWS_NOW?unread(NEWS_NOW,store.get('version'),played).length:0;if(NEWS_NOW&&!newsLeft.n)store.set('version',NEWS_NOW)}
function openNews(){ui.news={p:0,n:newsLeft.n};newsLeft.n=0;sfx.pick();setState('news')}
SCREENS.news={
  step(){
    tick++;if(stateT<=20)return;const u=ui.news;
    if(RIGHT()&&u.p<u.n-1){u.p++;sfx.menu()}if(LEFT()&&u.p>0){u.p--;sfx.menu()}
    if(ESC()||OK()){sfx.menu();if(OK()&&u.p<u.n-1)u.p++;else{store.set('version',NEWS_NOW);toMenu()}}
  },
  draw(){
    const u=ui.news,q=NEWS[u.p];menuBack(.62);txt('WHAT IS NEW',W/2,52,28,'#f0d48a');panel(70,68,W-140,230);
    txt(q.t,W/2,98,18,'#ffd96b');txt('Version '+q.v,W/2,116,12,'#bdb6a8','center',false);
    let y=144;for(const s of q.l){txt('⚔',94,y,12,'#e6c15a');wrap(s,430,13.5).forEach(w=>{txt(w,112,y,13.5,'#f3eee2','left',false);y+=18});y+=8}
    if(u.n>1)txt((u.p+1)+' of '+u.n,W/2,287,11.5,'#bdb6a8');
    txt((u.p<u.n-1?'Enter: next':'Enter: play')+(u.n>1?'     Left / Right: pages':'')+'     Esc: close',W/2,326,13,'#d9cfae');
  }
};
