'use strict';
// ───────────────────────── Statistics, chronicle and unlocks ─────────────────────────
// Kept apart from the saved game, so they survive new games.
const blank=()=>({t:0,kills:0,deaths:0,taken:0,dealt:0,swings:0,landed:0,arrows:0,ahits:0,jumps:0,potions:0,gold:0,spent:0,won:0,lost:0,bosses:0,doors:0,relics:0});
const newStats=()=>({total:blank(),levels:{},foes:{}});
let career=Object.assign({...newStats(),games:0,trials:0,trialWins:0},store.get('stats'));career.total=Object.assign(blank(),career.total);
// endings: seen endings, chron: finished lives, un: unlocked things, floor: best floor in the Trials
let meta=Object.assign({endings:{},chron:[],un:{},floor:0,letters:0},store.get('meta'));
// The Black King of the last finished life, for the Rebel. Lives finished before version 3.6 only left a name in the chronicle
function kingOf(){const c=meta.chron.filter(q=>/still winter there/.test(q.page)).pop();return Object.assign({n:c?c.n:'Rowan',maxH:7,sharp:2,head:3,body:3,hands:3,feet:3,bow:'fbow'},meta.king)}
const levelStat=s=>s.levels[L.id]||(s.levels[L.id]=Object.assign(blank(),{n:L.name,clears:0,best:0,o:Object.keys(s.levels).length}));
// Counts something for this game and for all time, in total and for the current level
function addStat(k,n=1){
  if(!G.stats||!(k in career.total))return;
  for(const s of[G.stats,career]){s.total[k]+=n;levelStat(s)[k]+=n}
}
function addFoe(t){for(const s of G.stats?[G.stats,career]:[])s.foes[t]=(s.foes[t]||0)+1}
function saveStats(){
  store.set('stats',career);store.set('meta',meta);
  const key=slot(),s=store.get(key);if(s&&G.stats){s.stats=G.stats;store.set(key,s)}
}
addEventListener('pagehide',()=>{if(G.stats)saveStats()});
const accuracy=s=>s.swings+s.arrows?Math.min(100,Math.round(100*(s.landed+s.ahits)/(s.swings+s.arrows)))+'%':'-';
function fmtTime(f){const s=Math.floor(f/60),h=s/3600|0,m=(s/60|0)%60,z=v=>String(v).padStart(2,'0');return h?h+':'+z(m)+':'+z(s%60):m+':'+z(s%60)}

// Unlocks. ok: condition, n: what it gives, how: shown while it is locked
const UNLOCKS={
  falcon:{n:'Relic: Falcon Whistle',how:'Break the Black Oath',ok:()=>meta.endings.break},
  leech:{n:'Relic: Vampire Tooth',how:'Take the crown',ok:()=>meta.endings.crown},
  prince:{n:'Trials: start as the Prince',how:'Break the Black Oath',ok:()=>meta.endings.break},
  black:{n:'Trials: start as the Black Knight',how:'Take the crown',ok:()=>meta.endings.crown},
  phoenix:{n:'Relic: Phoenix Feather',how:'Reach floor 3 of the Trials',ok:()=>meta.floor>=3},
  ember:{n:'Relic: Ember Stone',how:'Win the Trials',ok:()=>career.trialWins>0},
  glass:{n:'Relic: Glass Crown',how:'Defeat 300 enemies',ok:()=>career.total.kills>=300},
  storm:{n:'Relic: Storm Bell',how:'Defeat 10 bosses',ok:()=>career.total.bosses>=10},
  coin:{n:'Relic: Golden Tooth',how:'Win 200 gold with dice or cups',ok:()=>career.total.won>=200},
  thorn:{n:'Relic: Coat of Thorns',how:'Fall 10 times',ok:()=>career.total.deaths>=10},
  feather:{n:'Relic: Griffin Feather',how:'Find all six letters in one life',ok:()=>meta.letters>=6}
};
let news=[]; // unlocked since the last summary screen
function checkUnlocks(){for(const k in UNLOCKS)if(!meta.un[k]&&UNLOCKS[k].ok()){meta.un[k]=1;news.push(UNLOCKS[k].n)}}
// Players who finished the story before version 3 keep what they earned
if(!store.get('meta')&&best>=95000)meta.endings={break:1,crown:1};
checkUnlocks();news=[];
