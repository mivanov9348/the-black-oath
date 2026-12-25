'use strict';
// ───────── Weapons, bows, attacks and shop wares ─────────
const HP=4, MAX_HEARTS=9;

// Swords in order of strength. The index is the weapon level: item 'm3' = SW[3].
// d: damage, r: reach, c: colour. axe / flame / chill switch on special looks and effects.
const SW=[
  {n:'Old Dagger',d:.75,r:17,c:'#b9b2a6',old:true},
  {n:'Rusty Sword',d:1,r:22,c:'#b08a68',old:true},
  {n:'Iron Sword',d:1.5,r:27,c:'#c3ccd6'},
  {n:'Battle Axe',d:2.1,r:28,c:'#9fb4c8',axe:true},
  {n:'Cedric’s Sword',d:2.8,r:33,c:'#eaf4ff'},
  {n:'Frost Blade',d:3.3,r:34,c:'#8fdcff',chill:true},
  {n:'Flame Sword',d:3.9,r:36,c:'#ff9a3d',flame:true},
  {n:'Sword of Dawn',d:4.4,r:37,c:'#ffe9a0'},
  {n:'Oathblade',d:4.4,r:37,c:'#ff5a6a',dark:true}
];
const BOWS={
  bow:{n:'Bow',ar:12,c:'#d9c48a'},
  tri:{n:'Triple Bow',ar:8,c:'#7fd069'},
  fbow:{n:'Fire Bow',ar:8,c:'#ff8b3d'}
};
// t: length, a..b: active frames, d: damage multiplier, x: extra reach, ry: height
const ATK={
  q:{n:'Quick',t:17,a:4,b:9,d:1,x:0,ry:22},
  w:{n:'Heavy',t:36,a:15,b:22,d:2.6,x:3,ry:30},
  e:{n:'Thrust',t:26,a:5,b:13,d:1.5,x:9,ry:14},
  r:{n:'Whirlwind',t:30,a:4,b:24,d:1.5,x:0,ry:26},
  t:{n:'Bow'},
  y:{n:'Rage',t:40,a:16,b:24,d:5,x:14,ry:44}
};

// Armour: four slots, three qualities each (0 = nothing). Item 'body2' = slot body, quality 2.
const SLOTS=['head','body','hands','feet'];
const ARMOR={
  head:{n:['','Leather Cap','Iron Helmet','Knight’s Helm'],desc:'You stay safe longer after a hit.',price:[0,30,80,160]},
  body:{n:['','Leather Vest','Chain Mail','Knight’s Plate'],desc:'Each level is one grey heart. They come back in every stage.',price:[0,45,110,220]},
  hands:{n:['','Leather Gloves','Iron Gauntlets','Knight’s Gauntlets'],desc:'Every level adds 7% damage to your strikes.',price:[0,30,80,160]},
  feet:{n:['','Leather Boots','Iron Boots','Knight’s Boots'],desc:'Every level makes you run faster.',price:[0,30,80,160]}
};
const isArmor=k=>/^(head|body|hands|feet)[1-3]$/.test(k);

function giveBow(p,k,n){p.ar=(p.bow===k?p.ar:0)+n;p.bow=k}
// Shop wares. price: number or function(p). no(p): reason why it cannot be bought, or ''. buy(p): effect.
const WARES={
  arrows:{n:'Quiver of 12 arrows',desc:'Fits the bow you carry. A plain bow is included if you have none.',price:25,no:()=>'',buy(p){giveBow(p,p.bow||'bow',12)}},
  tri:{n:'Triple Bow',desc:'Three arrows with every shot. 8 shots.',price:55,no:()=>'',buy(p){giveBow(p,'tri',8)}},
  fbow:{n:'Fire Bow',desc:'Burning arrows that pierce enemies and shields. 8 shots.',price:80,no:()=>'',buy(p){giveBow(p,'fbow',8)}},
  potion:{n:'Healing potion',desc:'Press U to drink it and restore 3 hearts.',price:30,no:p=>p.potions>=5?'You can carry 5 at most':'',buy(p){p.potions++}},
  heart:{n:'Heart charm',desc:'One more heart, forever.',price:p=>Math.max(60,60+(p.maxH-(p.vit||0)-HP)*35),no:p=>p.maxH>=MAX_HEARTS+(p.vit||0)?'You have the maximum':'',buy(p){p.maxH++;p.hearts=p.maxH}},
  life:{n:'Candle of return',desc:'One extra life.',price:90,no:p=>p.lives>=9?'You can carry 9 at most':'',buy(p){p.lives++}},
  sharpen:{n:'Sharpen your blade',desc:'All sword strikes deal 15% more damage, forever.',price:p=>50+p.sharp*50,no:p=>p.sharp>=4?'It cannot get any sharper':'',buy(p){p.sharp++}},
  iron:{n:'Iron Sword',desc:'Better than rust.',price:60,no:p=>p.mel>=2?'You have something better':'',buy(p){p.mel=2}},
  axe:{n:'Battle Axe',desc:'Heavy, wide and loud.',price:120,no:p=>p.mel>=3?'You have something better':'',buy(p){p.mel=3}},
  frost:{n:'Frost Blade',desc:'Chills enemies, so they stay stunned longer.',price:200,no:p=>p.mel>=5?'You have something better':'',buy(p){p.mel=5}}
};
for(const s of SLOTS)for(const t of[1,2,3])WARES[s+t]={n:ARMOR[s].n[t],desc:ARMOR[s].desc,price:ARMOR[s].price[t],no:p=>p[s]>=t?(p[s]===t?'You are wearing it':'You have something better'):'',buy(p){p[s]=t;if(s==='body')p.arm=t}};
