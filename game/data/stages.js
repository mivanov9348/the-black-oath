'use strict';
// ───────── The campaign, in order ─────────
// Levels:  ground [from,to], plats [x,y,width], en [type,x,y?], items [kind,x,y,id?], npcs [id,x,y?], talks [x,dialogue]
//          bosses: fought one after another; before / after: dialogue ids, give: item handed over at the end
//          pace: speed of enemies (1 = full speed), bpace: speed of the boss, roam: enemies that keep coming
// Towns:   town:true, npcs only. The stage ends at the right edge.
// Themes:  forest, castle, cave, village, ice, throne, town (see TH in js/drawworld.js)
const STAGES=[
 {id:'home',label:'PROLOGUE',birds:[640,1090,1700],
  props:[['sign',330,'SPACE|Roll. While you roll, nothing can touch you.'],['rope',720,800,930],['barrel',1110],['bush',1345,'thief'],['sign',1640,'IN THE AIR: DOWN + Q|Drive the sword down.'],['barrel',1880]],
  name:'Ashford, Your Village',theme:'home',len:2500,pace:.36,bpace:.5,bow:'bow',roam:['rat'],start:'home_start',
  talks:[[1080,'home_mid']],bosses:[{t:'rook',before:'rook_before',after:'rook_after',give:'m1'}],
  ground:[[0,1000],[1050,1560],[1615,2600]],
  plats:[[420,245,110],[560,190,110],[980,240,90],[1200,245,120],[1370,190,120],[1550,240,85],[2050,240,95],[2230,190,95]],
  en:[['rat',480],['rat',650],['rat',800],['thief',900,300,'wait'],['rat',835,300,'wait'],['rat',870,300,'wait'],['rat',1150],['thief',1280],['rat',1340],['thief',1430],['rat',1500],['rat',1700],['thief',1760],['wolf',1830]],
  items:[['purse',475,220],['feet1',615,165],['heart',1255,220],['body1',1425,165],['potion',1592,215]],
  npcs:[['edda',190]]},

 // A living level: props, birds and chase are explained at the top of js/wild.js
 {id:'forest',label:'CHAPTER I',name:'The Cursed Forest',theme:'forest',len:5700,pace:.5,bpace:.72,bow:'bow',start:'forest_start',
  bosses:[{t:'troll',before:'grum_before',after:'grum_after'}],
  ground:[[0,900],[965,1700],[1768,2300],[2368,2720],[2845,3420],[3490,3980],[4060,4480],[4560,5800]],
  plats:[[300,245,110],[470,190,120],[765,245,90],[1080,245,120],[1690,235,90],[1900,245,110],[2060,190,140],[2250,130,80],[2440,245,120],[2930,245,110],[3090,190,130],[3390,95,110],[5180,235,90],[5440,235,90]],
  props:[
   ['sign',210,'SPACE|Roll. While you roll, nothing can touch you.'],['swing',640,215],['bush',830],
   ['sign',1010,'CUT THE ROPE|Some of the trees are on your side.'],['rope',1220,1330,1470],['fire',1400],
   ['sign',1590,'Q, JUST IN TIME|Stand calm and send the arrow back.'],['grave',1830],['barrel',1880],['thorns',2010,2060],
   ['grave',2420],['bush',2520],['swing',2662,215],['crumble',2712,270,142],
   ['sign',2890,'IN THE AIR: DOWN + Q|Bounce off heads, lamps and thorns.'],['statue',3010,245],['lamp',3262,165],['lamp',3330,140],['barrel',3190],
   ['tree',3620],['thorns',3800,3840],['crumble',3972,272,96],['tree',4120],['thorns',4300,4335],['tree',4660],['thorns',4850,4885]],
  birds:[420,1130,1950,2590,3330,3560,4250,4760],chase:{from:3540,to:4900},
  en:[['skel',430],['skel',560],['archer',530,190],['skel',860],
   ['archer',1130,245],['skel',1365,300,'wait'],['skel',1400,300,'wait'],['skel',1440,300,'wait'],['skel',1455,300,'wait'],
   ['archer',1735,235],['skel',1930],['knight',1970,300,'wait'],['archer',2110,300,'wait'],['drummer',2170],['archer',2130,190],['garg',2080,80],['wolf',2250],
   ['archer',2500,245],['knight',2600],['skel',3060,300,'wait'],['skel',3085,300,'wait'],['ogre',3120,300,'wait'],['skel',3140,300,'wait'],['garg',3300,70],
   ['skel',3900],['skel',4130],['wolf',4330],['skel',4600],['skel',4800]],
  items:[['bow',530,165],['heart',1135,220],['purse',1400,275],['bow',2130,165],['letter',2290,105,'l1'],['m2',2500,220],['head1',2985,220],['heart',3155,165],['bow',3400,275],['heart',3750,275]],
  doors:[[3445,95,'loot',['hands1','heart','purse']]]},

 {id:'market',label:'A SAFE PLACE',name:'Crossroads Market',theme:'town',town:true,len:1680,start:'market_start',ground:[[0,1800]],plats:[],
  npcs:[['pip',210],['marta',400],['hob',600],['agnes',800],['finn',990],['aldous',1200],['wren',1400]]},

 {id:'village',label:'CHAPTER II',name:'The Drowned Village',theme:'village',len:4300,pace:.6,bpace:.8,bow:'bow',roam:['drowned','skel'],start:'village_start',
  talks:[[1900,'village_mid']],bosses:[{t:'witch',before:'witch_before',after:'witch_after'}],
  ground:[[0,560],[630,1000],[1075,1500],[1575,2150],[2220,2620],[2695,3150],[3220,4400]],
  plats:[[260,245,110],[430,190,110],[555,235,85],[760,245,110],[930,190,120],[1000,240,80],[1200,245,120],[1370,190,120],[1500,240,80],[1720,245,110],[1880,190,130],[2140,240,85],[2330,245,110],[2490,190,120],[2620,240,80],[2660,130,80],[2850,245,120],[3010,190,120],[3145,240,80],[3380,245,120],[3560,190,100],[3780,235,95],[4060,235,95]],
  en:[['drowned',400],['drowned',520],['archer',480,190],['drowned',800],['garg',900,80],['archer',985,190],['drowned',1180],['knight',1300],['drowned',1420],['wizard',1450,220],['drowned',1700],['archer',1940,190],['drowned',1960],['garg',2050,80],['knight',2080],['drowned',2380],['wizard',2550,220],['drowned',2560],['ogre',2900],['archer',3060,190],['garg',3100,70],['drowned',3300],['knight',3420],['drowned',3520]],
  items:[['purse',480,165],['heart',985,165],['tri',1430,165],['heart',1940,165],['m3',2380,220],['letter',2700,105,'l2'],['bow',3060,165],['heart',3435,220],['feet2',2900,220]],
  doors:[[3610,190,'loot',['potion','purse','fbow']]],
  npcs:[['pip_roof',1760,245]]},

 {id:'fortress',label:'CHAPTER III',name:'The Fortress of the Dead',theme:'castle',len:4400,pace:.68,bpace:.86,bow:'tri',start:'fortress_start',
  talks:[[2080,'fortress_mid']],bosses:[{t:'black',before:'black_before',after:'black_after',give:'m4'}],
  ground:[[0,700],[768,1250],[1318,1900],[1970,2500],[2570,3000],[3070,3500],[3565,4500]],
  plats:[[220,245,100],[380,190,110],[560,245,90],[690,190,90],[860,245,120],[1030,190,130],[1240,235,90],[1420,245,110],[1580,190,120],[1740,135,110],[1890,235,90],[2080,245,120],[2260,190,130],[2490,235,90],[2660,245,110],[2820,190,120],[2960,130,80],[2990,235,90],[3150,245,120],[3320,190,110],[3490,235,90],[3860,235,100],[4170,235,100]],
  en:[['knight',430],['archer',430,190],['skel',600],['archer',735,190],['garg',800,80],['knight',930],['wizard',1100,210],['skel',1180],['archer',1285,235],['knight',1450],['wolf',1550],['archer',1640,190],['wizard',1800,190],['garg',1850,80],['ogre',2130],['archer',2320,190],['knight',2400],['garg',2450,70],['archer',2535,235],['wizard',2700,210],['knight',2780],['wolf',2920],['archer',3035,235],['knight',3200],['garg',3250,80],['ogre',3350],['archer',3370,190],['wizard',3620,200],['knight',3700]],
  items:[['tri',435,165],['heart',1095,165],['purse',1475,220],['bow',1795,110],['heart',2325,165],['tri',2880,165],['letter',3000,105,'l3'],['heart',3210,220],['head2',1645,165]],
  doors:[[3910,235,'loot',['hands2','heart','potion']]]},

 {id:'camp',label:'A SAFE PLACE',name:'The Refugee Camp',theme:'town',town:true,len:1780,start:'camp_start',ground:[[0,1900]],plats:[],
  npcs:[['tomas',220],['marta2',420],['brenna',620],['silvia',830],['finn',1040],['aldous',1260],['wren2',1470]]},

 {id:'pass',label:'CHAPTER IV',name:'The Frozen Pass',theme:'ice',ice:true,len:4400,pace:.78,bpace:.9,bow:'tri',roam:['wolf','wolf','skel'],start:'pass_start',
  talks:[[2150,'pass_mid']],bosses:[{t:'wyvern',before:'wyvern_before',after:'wyvern_after'}],
  ground:[[0,650],[720,1150],[1220,1750],[1820,2350],[2420,2850],[2920,3400],[3470,4500]],
  plats:[[240,245,110],[410,190,110],[640,240,90],[850,245,110],[1010,190,120],[1145,240,85],[1350,245,120],[1530,190,120],[1745,240,85],[1960,245,120],[2130,190,120],[2345,240,85],[2540,245,110],[2700,190,120],[2850,240,80],[3030,245,120],[3200,190,120],[3370,130,80],[3400,240,80],[3620,245,100],[3860,235,95],[4000,180,95],[4170,235,95]],
  en:[['wolf',420],['wolf',500],['archer',465,190],['lancer',800],['garg',900,80],['archer',1070,190],['wolf',1100],['lancer',1400],['wizard',1500,210],['archer',1590,190],['wolf',1650],['ogre',2000],['garg',2100,80],['archer',2190,190],['lancer',2280],['wolf',2500],['wolf',2560],['knight',2700],['archer',2760,190],['wizard',2800,200],['lancer',3050],['garg',3150,70],['ogre',3260],['archer',3260,190],['wolf',3550],['lancer',3650]],
  items:[['purse',465,165],['heart',1070,165],['bow',1590,165],['m5',2010,220],['heart',2190,165],['tri',2760,165],['heart',3260,165],['letter',3410,105,'l4'],['fbow',3670,220],['purse',2590,220]],
  doors:[[4048,180,'loot',['potion','potion','purse','heart']]]},

 {id:'lair',label:'CHAPTER V',name:'The Dragon’s Lair',theme:'cave',len:4600,pace:.86,bpace:1,bow:'fbow',roam:['skel','wolf','drowned'],start:'lair_start',
  bosses:[{t:'dragon',before:'dragon_before',after:'dragon_after'}],
  ground:[[0,600],[668,1050],[1120,1500],[1570,2000],[2070,2350],[2420,2900],[2970,3300],[3370,3750],[3820,4700]],
  plats:[[200,245,100],[360,190,110],[590,235,90],[780,245,110],[930,190,120],[1040,235,90],[1220,245,110],[1360,190,110],[1490,235,90],[1680,245,120],[1840,190,130],[1990,235,90],[2150,190,120],[2310,130,80],[2340,235,90],[2520,245,120],[2690,190,130],[2890,235,90],[3060,245,110],[3200,190,110],[3290,235,90],[3480,245,120],[3620,190,110],[3740,235,90],[4000,240,95],[4170,185,95],[4400,240,95]],
  en:[['wolf',430],['archer',415,190],['garg',560,80],['ogre',820],['archer',990,190],['wizard',1000,200],['garg',1150,70],['lancer',1300],['archer',1415,190],['wolf',1450],['wizard',1650,210],['knight',1750],['ogre',1900],['garg',1950,80],['archer',2210,190],['knight',2280],['garg',2350,70],['garg',2420,110],['wizard',2600,210],['ogre',2700],['archer',2755,190],['wolf',2850],['lancer',3080],['archer',3255,190],['wizard',3260,200],['garg',3330,70],['ogre',3500],['knight',3650],['archer',3675,190],['wizard',3800,200]],
  items:[['fbow',415,165],['heart',990,165],['m6',1415,165],['purse',1740,220],['heart',2210,165],['letter',2350,105,'l5'],['tri',2755,165],['heart',3255,165],['fbow',3675,165],['heart',4218,160],['feet3',3115,220]],
  doors:[[4048,240,'loot',['life','potion','purse']]],
  npcs:[['hermit',2560,245]]},

 {id:'hearth',label:'A SAFE PLACE',name:'The Last Hearth',theme:'town',town:true,len:1920,start:'hearth_start',ground:[[0,2100]],plats:[],
  npcs:[['ysolde',220],['marta3',430],['brenna',630],['silvia',840],['finn',1050],['aldous',1250],['pip_end',1420],['wren3',1610]]},

 {id:'throne',label:'CHAPTER VI',name:'The Throne of Ash',theme:'throne',len:3400,pace:.95,bpace:1,bow:'fbow',roam:['skel','drowned'],start:'throne_start',ending:['break','crown'],
  bosses:[{t:'mordren',before:'mordren_before',after:'mordren_after'},{t:'shade',after:'shade_after'}],
  ground:[[0,800],[870,1500],[1575,2150],[2225,3500]],
  plats:[[260,245,110],[430,190,120],[790,240,90],[1000,245,120],[1170,190,120],[1330,130,80],[1490,240,95],[1700,245,120],[1870,190,130],[2140,240,95],[2360,245,120],[2530,190,110],[2850,240,95],[3010,185,95],[3180,240,95]],
  en:[['knight',420],['archer',490,190],['lancer',600],['wizard',740,200],['ogre',960],['archer',1230,190],['knight',1250],['garg',1300,70],['lancer',1420],['wizard',1650,200],['drowned',1720],['ogre',1850],['archer',1930,190],['knight',2050],['garg',2200,70],['lancer',2400],['wizard',2500,200],['archer',2580,190]],
  items:[['heart',490,165],['fbow',1230,165],['letter',1370,105,'l6'],['heart',1760,220],['tri',1930,165],['potion',2420,220],['heart',2580,165]]}
];
