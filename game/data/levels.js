'use strict';
// ───────── The levels of the first story, built by hand. Every one has its own ground and its own idea ─────────
// The names, bosses and people are in data/stages.js, here is where everything stands. The words: js/terrain.js (ground), js/hazards.js (what stands in the way)
// ids stay, so old saves continue. cap:[x] or [x,y]: where the captive waits. The last 640 pixels must be flat at 300
const LAYOUT={
 // The village burns behind you
 home:{len:3000,cap:0,birds:[330,620],chase:{from:1500,to:2190,who:'fire',v:1.08},
  ground:[[0,760],[760,1000,300,268],[1000,1420,268],[1420,1600,268,300],[1600,1900],[1965,3100]],
  blocks:[[424,274,6,'fence'],[566,274,6,'fence'],[676,268,34,'crate'],[710,226,132,'house'],[1136,234,34,'crate'],[1170,190,150,'house'],[1690,272,36,'well'],[2036,264,34,'crate'],[2070,224,128,'house']],
  plats:[[880,212,84],[2640,240,95],[2840,240,95]],
  props:[['sign',235,'UP|Jump. Press Up again in the air to jump twice.'],['sign',500,'SPACE|Roll. While you roll, nothing can touch you.'],
   ['sign',875,'A CART WITHOUT A HORSE|Jump over it. Or strike it, and it rolls back.'],['cart',1110],['beam',1245],['sign',1375,'IN THE AIR: DOWN + Q|Drive the sword down.'],
   ['bush',1470,'thief'],['cart',1880],['beam',1790],['beam',2140],['barrel',2010],['beam',2270]],
  talks:[[1060,'home_mid']],npcs:[['edda',150]],
  en:[['rat',480],['rat',520],['rat',620],['thief',780,226],['rat',940],['rat',980],['thief',1040],['rat',1090],['thief',1290,190],['rat',1390],['rat',1640],['thief',1660],['rat',1850],['wolf',2250]],
  items:[['purse',765,202],['feet1',925,188],['heart',1215,166],['body1',1285,166],['potion',2110,200],['heart',2175,200]]},

 // Whoever stands still belongs to the trees
 forest:{len:5700,idle:1,cap:[1960],birds:[420,1130,1950,3330,3560,4250,4760],
  ground:[[0,520],[520,640,300,266],[640,830,266],[830,930,266,300],[930,1190],[1410,1760],[1760,1880,300,260],[1880,2080,260],[2080,2190,260,300],[2190,2420],[2556,2624,286],[2750,3420],[3490,3980],[4060,4480],[4560,5800]],
  blocks:[[1010,266,56,'log'],[2300,266,60,'log']],
  plats:[[320,240,84],[2240,130,84],[2790,245,90],[2930,245,110],[3090,190,130],[3390,95,110],[5180,235,90],[5440,235,90]],
  props:[['sign',210,'SPACE|Roll. While you roll, nothing can touch you.'],['biter',455],['sign',575,'DO NOT STAND STILL|The trees are listening.'],['branch',600,200,84],['biter',760],['bush',960],
   ['sign',1110,'THE VINE|Jump to catch it. Press Up to let go.'],['vine',1300,40,190],
   ['sign',1440,'CUT THE ROPE|Some of the trees are on your side.'],['rope',1495,1575,1715],['fire',1645],
   ['branch',1900,192,74],['branch',2010,152,70],['branch',2126,130,66],['biter',2050],['biter',2235],['bush',2390],
   ['branch',2446,254,74],['branch',2654,246,74],['biter',2830],
   ['sign',2890,'IN THE AIR: DOWN + Q|Bounce off heads and lamps.'],['statue',3010,245],['lamp',3262,165],['lamp',3330,140],['rope',3150,3205,3300],
   ['tree',3620],['biter',3830],['branch',3984,262,72],['tree',4120],['biter',4330],['branch',4484,262,72],['tree',4660],['biter',4880]],
  chase:{from:3540,to:4900},
  en:[['skel',400],['skel',620],['archer',360,240],['skel',870],['archer',640,190],['skel',1120],
   ['skel',1600,300,'wait'],['skel',1625,300,'wait'],['skel',1665,300,'wait'],['skel',1690,300,'wait'],['archer',1740],
   ['garg',2080,80],['skel',2040],['wolf',2270],['drummer',2360],['archer',2590],['garg',2600,70],['knight',2800],
   ['skel',3060,300,'wait'],['skel',3085,300,'wait'],['ogre',3120,300,'wait'],['skel',3140,300,'wait'],['garg',3300,70],
   ['skel',3900],['skel',4150],['wolf',4330],['skel',4600],['skel',4800]],
  items:[['bow',362,215],['heart',1038,240],['purse',1645,275],['bow',2590,262],['letter',2285,105,'l1'],['m2',2835,220],['head1',2985,220],['heart',3155,165],['bow',3400,275],['heart',3750,275]],
  doors:[[3445,95,'loot',['hands1','heart','purse']]]},

 // Roofs, boats, and the water that comes and goes
 village:{len:4300,tide:{hi:250,lo:334,boss:276},cap:[1180,250],birds:[],
  ground:[[0,330],[330,430,300,326],[430,3480,326],[3480,3620,326,300],[3620,4400]],blocks:[],
  plats:[[470,262,110,'roof'],[640,238,100,'roof'],[800,258,90,'roof'],[1120,250,120,'roof'],[1290,222,110,'roof'],[1470,256,100,'roof'],[1790,246,130,'roof'],[1990,228,110,'roof'],[2170,258,90,'roof'],[2460,250,120,'roof'],[2640,214,100,'roof'],[2690,130,80],[2820,252,110,'roof'],[3120,246,120,'roof'],[3300,222,110,'roof'],[3470,190,100],[3780,235,95],[4060,235,95]],
  props:[['sign',210,'THE BELL|When it rings, the water rises. Be on a roof.'],['sign',390,'THE MUD|Dry now. Something lives in it when it is not.'],
   ['boat',1000,64,64],['boat',1680,64,64],['boat',2350,64,62],['boat',3020,64,58],['grave',560],['grave',1080],['grave',1740],['grave',2290],['grave',2960],['statue',1385,222],['statue',2725,214]],
  talks:[[1840,'village_mid']],npcs:[['pip_roof',1850,246]],
  en:[['drowned',420],['drowned',620],['archer',690,238],['drowned',860],['garg',900,80],['archer',1000,240],['drowned',1250],['archer',1340,222],['wizard',1520,190],['drowned',1560],['archer',1680,240],['drowned',1960],['archer',2045,228],['garg',2100,80],['drowned',2230],['knight',2520,250],['drowned',2420],['wizard',2600,180],['archer',2350,240],['garg',2800,70],['drowned',2860],['archer',3180,246],['drowned',3200],['knight',3355,222],['drowned',3420]],
  items:[['purse',525,236],['heart',690,212],['tri',1345,196],['heart',1520,230],['m3',2045,202],['heart',2520,224],['letter',2730,105,'l2'],['bow',2875,226],['feet2',3180,220],['heart',3355,196]],
  doors:[[3520,190,'loot',['potion','purse','fbow']]]},

 // Up the walls, step by step. Every gate has a lever
 fortress:{len:4400,cap:[2440],birds:[],
  ground:[[0,420],[420,660,262],[660,930,224],[930,1180,186],[1310,1560,186],[1560,1660,186,224],[1660,1990,224],[1990,2090,224,300],[2090,2600],[2600,2860,262],[2860,3150,224],[3280,3480,224],[3480,3600,224,300],[3600,4500]],
  blocks:[[960,166,18,'merlon'],[1330,166,18,'merlon'],[1530,166,18,'merlon'],[1690,204,18,'merlon'],[2880,204,18,'merlon'],[3300,204,18,'merlon']],
  plats:[[240,240,90],[1740,150,90],[2170,240,90],[2290,186,120],[2930,130,80],[3860,235,100],[4170,235,100]],
  props:[['sign',300,'THE GATES|They fall, and they rise again. Wait for it.'],['portc',540],['oil',760],['sign',1030,'THE LEVER|Strike it, or shoot it with an arrow.'],['lever',1130,186,'a'],['dbridge',1180,186,130,'a'],
   ['portc',1440],['oil',1610],['portc',1850],['oil',1940],['lever',2370,186,'b'],['gate',2570,'b'],['oil',2700],['portc',2800],['oil',2985],['lever',3110,224,'c'],['dbridge',3150,224,130,'c'],['portc',3420]],
  talks:[[2130,'fortress_mid']],
  en:[['knight',340],['archer',285,240],['skel',480],['archer',620],['garg',800,80],['knight',850],['wizard',1080,120],['skel',1000],['archer',1380],['knight',1500],['garg',1500,60],['archer',1785,150],['skel',1760],['wizard',1900,150],['ogre',2220],['archer',2215,240],['knight',2520],['garg',2450,70],['archer',2650],['wizard',2780,180],['knight',2840],['skel',2900],['archer',3060],['garg',3250,80],['knight',3330],['skel',3380],['wizard',3560,190],['ogre',3680]],
  items:[['tri',285,215],['heart',890,200],['purse',1070,162],['heart',1480,162],['bow',1785,125],['head2',2330,162],['heart',2205,215],['tri',2740,238],['letter',2970,105,'l3'],['heart',3350,200]],
  doors:[[3910,235,'loot',['hands2','heart','potion']]]},

 // Down the slopes, against the wind
 pass:{len:4400,wind:1,cap:[2575],birds:[],chase:{from:1690,to:2440,who:'snow'},
  ground:[[0,260,214],[260,640,214,300],[640,810],[880,1070,300,230],[1070,1250,230,286],[1250,1400,286],[1535,1690,286,206],[1690,1950,206],[1950,2250,206,300],[2322,2640],[2640,2810,300,228],[2810,3000,228],[3200,3400,228],[3400,3660,228,300],[3660,4500]],blocks:[],
  plats:[[700,240,84],[1310,220,84],[1770,140,90],[2700,150,84],[3330,128,80],[4000,180,95],[3850,235,95],[4170,235,95]],
  props:[['sign',150,'THE SLOPE|Ice does not stop you. Duck, and you slide faster.'],['icicle',560],['sign',690,'THE WIND|It carries you when you jump. Duck to hold on.'],['icicle',760],['bush',1000,'wolf'],['icicle',1120],['icicle',1300],
   ['iceslab',1402,286,64],['iceslab',1468,286,64],['icicle',1600],['icicle',2420],['bush',2560,'wolf'],['icicle',2720],['icicle',2900],
   ['iceslab',3003,228,62],['iceslab',3068,228,62],['iceslab',3133,228,62],['icicle',3300],['icicle',3460],['icicle',3570]],
  talks:[[2370,'pass_mid']],
  en:[['wolf',430],['wolf',600],['archer',740,240],['lancer',780],['garg',900,80],['wolf',1180],['archer',1350,220],['lancer',1370],['wizard',1470,190],['wolf',1600],['garg',1500,80],['ogre',2700],['archer',1815,140],['lancer',1900],['wolf',2540],['archer',2740,150],['knight',2850],['wizard',2960,160],['garg',3080,70],['wolf',3250],['ogre',3360],['wolf',3560],['lancer',3700]],
  items:[['purse',740,215],['heart',1160,225],['bow',1350,195],['m5',1815,115],['heart',2400,275],['tri',2740,125],['heart',2900,202],['letter',3370,103,'l4'],['fbow',3620,262],['purse',1000,226]],
  doors:[[3898,235,'loot',['potion','potion','purse','heart']]]},

 // Stones in the fire
 lair:{len:4600,cap:[2700],birds:[],
  ground:[[0,420],[720,1010,276],[1300,1480,300,250],[1480,1650,250],[1945,2300,288],[2500,2770],[3150,3430,270],[3630,4700]],
  blocks:[[860,248,40,'rock'],[1560,222,44,'rock'],[2230,260,40,'rock']],
  plats:[[330,240,80],[770,205,90],[920,190,84],[1990,220,90],[2140,206,90],[2290,130,80],[2590,240,90],[3180,205,90],[3330,192,84],[4000,240,95],[4170,185,95],[4400,240,95]],
  props:[['sign',250,'THE STONES|They carry you. Not for long.'],['stone',444,298,66],['geyser',527],['stone',545,286,66],['stone',640,294,62],['geyser',1090],['flyby',735,250],
   ['stone',1030,282,62],['stone',1115,292,64],['stone',1208,292,64],['statue',1625,250],['stone',1672,252,64],['geyser',1755],['stone',1772,264,62],['stone',1860,280,64],['flyby',1965,250],
   ['stone',2322,290,66],['geyser',2400],['stone',2412,294,66],['stone',2790,296,62],['geyser',2868],['stone',2882,288,62],['stone',2972,280,62],['geyser',3050],['stone',3064,276,62],['flyby',3165,215],
   ['stone',3450,278,64],['geyser',3530],['stone',3545,290,62],['geyser',3790]],
  npcs:[['hermit',2560]],
  en:[['wolf',300],['archer',370,240],['garg',560,80],['ogre',960],['archer',810,205],['wizard',1000,170],['garg',1150,70],['lancer',1420],['wizard',1590,170],['wolf',1510],['garg',1800,70],['ogre',2090],['archer',2185,206],['knight',2050],['garg',2350,70],['garg',2420,110],['wizard',2640,180],['knight',2740],['garg',2950,80],['archer',3375,192],['lancer',3260],['wizard',3260,150],['garg',3500,70],['ogre',3700],['knight',3840],['wizard',3900,190]],
  items:[['fbow',370,215],['heart',812,180],['m6',962,165],['purse',1440,238],['heart',2030,195],['letter',2330,105,'l5'],['tri',2630,215],['heart',3225,180],['fbow',3375,167],['heart',4218,160],['feet3',1600,205]],
  doors:[[4048,240,'loot',['life','potion','purse']]]},

 // The hall falls down behind you
 throne:{len:3400,cap:[2480],birds:[],
  ground:[[0,380],[900,1080],[1290,1560],[2016,2200,262],[2400,3500]],blocks:[],
  plats:[[260,240,90],[950,210,90],[1320,215,84],[1380,130,80],[2060,170,90],[2850,240,95],[3010,185,95],[3180,240,95]],
  props:[['sign',200,'THE FLOOR|It has been waiting for a thousand years to fall. Do not stop.'],...Array.from({length:8},(_,i)=>['slab',381+i*65,300-(i%3)*8,64]),['rubble',470],['rubble',660],['rubble',800],
   ['watcher',1040],['sign',960,'THE STATUES|Look at them.'],['chand',1185,262,84],['spear',1450,1496],['watcher',1530],
   ...Array.from({length:7},(_,i)=>['slab',1561+i*65,300-i*6,64]),['rubble',1680],['rubble',1860],['watcher',2170],['chand',2300,240,84],['spear',2560,2606],['watcher',2660],['rubble',2430]],
  en:[['knight',330],['archer',305,240],['lancer',560],['wizard',740,190],['ogre',960],['archer',990,210],['garg',1180,70],['lancer',1400],['archer',1360,215],['wizard',1650,190],['skel',1740],['garg',1800,70],['drowned',1880],['knight',2080],['archer',2100,170],['garg',2300,70],['lancer',2460],['wizard',2560,190],['knight',2690]],
  items:[['heart',305,215],['fbow',990,185],['letter',1420,105,'l6'],['heart',1540,276],['tri',2100,145],['potion',2130,238],['heart',2620,276]]}
};
for(const s of STAGES)if(LAYOUT[s.id]){for(const k of['birds','props','talks','chase','hold','doors','npcs'])delete s[k];Object.assign(s,LAYOUT[s.id],{terrain:1});if(!s.cap)delete s.cap;if(!s.chase&&s.bosses)s.moment='none'}
