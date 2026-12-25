'use strict';
// ───────── Enemy and boss stats ─────────
// hp, w: half width, h: height, s: score, gold: coins dropped, cols: burst colours
// fly: hovers instead of standing, name: shown on the boss bar
// Behaviour lives in js/enemies.js, js/foes.js and js/bosses.js under the same id.
const EN={
  skel:{hp:2,w:9,h:34,s:100,gold:3,cols:['#e8e0c8','#b8ae90']},
  knight:{hp:6,w:11,h:38,s:300,gold:8,cols:['#8792a3','#5b2530']},
  archer:{hp:2,w:9,h:34,s:150,gold:5,cols:['#5a7a3a','#e8e0c8']},
  wolf:{hp:2,w:15,h:20,s:120,gold:3,cols:['#555','#833']},
  garg:{hp:2,w:13,h:22,s:150,gold:5,cols:['#7a6a92','#4a3c5e']},
  wizard:{hp:5,w:10,h:38,s:350,gold:10,cols:['#a55cff','#502080']},
  ogre:{hp:18,w:20,h:56,s:600,gold:20,cols:['#7b8f4a','#4e5c2c']},
  drowned:{hp:5,w:10,h:35,s:200,gold:5,cols:['#5f9a8c','#2f5a55']},
  drummer:{hp:3,w:10,h:34,s:260,gold:9,cols:['#e8e0c8','#8a2a34']}, // lives in js/wild.js
  drumman:{hp:6,w:10,h:34,s:280,gold:9,like:'drummer',cols:['#8a5a2a','#a33']},
  lancer:{hp:8,w:11,h:38,s:350,gold:10,cols:['#8fb4cc','#3a5a78']},

  // like: uses the behaviour of another enemy
  rat:{hp:.7,w:10,h:12,s:40,gold:2,like:'skel',cols:['#6d5a4a','#a33']},
  thief:{hp:1.4,w:9,h:34,s:80,gold:5,like:'skel',cols:['#5a4a3a','#a33']},
  rebel:{hp:6,w:9,h:34,s:220,gold:6,like:'skel',cols:['#8a5a2a','#a33']},
  xbow:{hp:5,w:9,h:34,s:240,gold:7,like:'archer',cols:['#8a5a2a','#a33']},
  sworn:{hp:11,w:11,h:38,s:420,gold:11,like:'knight',pal:['#a8874a','#6e5426','#7a2430'],cols:['#a8874a','#7a2430']},
  militia:{hp:6,w:9,h:34,s:220,gold:6,like:'skel',cols:['#4a6a8a','#a33']},
  hunter:{hp:5,w:9,h:34,s:240,gold:7,like:'archer',cols:['#4a6a8a','#a33']},
  guard:{hp:11,w:11,h:38,s:420,gold:11,like:'knight',pal:['#dfe6ee','#93a2b5','#2f5fa8'],cols:['#dfe6ee','#2f5fa8']},
  priest:{hp:9,w:10,h:38,s:420,gold:12,like:'wizard',cols:['#fff3c4','#e6c15a']},

  // duel: moves of a boss that fights on foot, see BOSS_AI.duel. adds: helpers it calls. fig: drawn like the hero with this gear
  rook:{hp:17,w:11,h:40,s:1500,gold:30,name:'ROOK, THE THIEF KING',duel:['dash','knives','leap'],fig:{mel:1,head:1,body:1,feet:1,cls:'thief'}},
  harrow:{hp:300,w:17,h:58,s:9000,gold:90,name:'LORD HARROW',duel:['dash','call','leap','wave'],adds:['rebel'],pal:['#a8874a','#6e5426','#7a2430'],plume:'#e0394a'},
  vane:{hp:340,w:14,h:50,s:10000,gold:100,name:'CAPTAIN VANE',duel:['dash','knives','volley','leap'],adds:['rebel'],fig:{mel:5,head:2,body:2,feet:2,hands:2,cls:'thief'}},
  duke:{hp:460,w:17,h:58,s:16000,gold:0,name:'DUKE VARRIC',duel:['dash','wave','spikes','call','orbs'],adds:['sworn','xbow'],pal:['#4a3a5c','#2a2038','#c89a3c'],crown:true},
  tomas_b:{hp:300,w:16,h:56,s:9000,gold:90,name:'TOMAS, WHO STOOD UP',duel:['dash','leap','call','volley'],adds:['militia'],pal:['#7f8b9b','#4b5361','#2f5fa8'],plume:'#8fb4e8'},
  aurelia:{hp:350,w:16,h:56,s:11000,gold:100,name:'AURELIA, THE WHITE SHIELD',duel:['dash','orbs','spikes','wave'],adds:['guard'],pal:['#f3f6fa','#aebccb','#e6c15a'],plume:'#ffe9a0'},
  kuker:{hp:150,w:16,h:62,s:9000,gold:60,name:'THE KUKER, WHO SCARES THE WINTER',duel:['dance','leap','dance','bells','dash'],roar:'HOP! HOP! HOP!'},
  pip_k:{hp:260,w:14,h:52,s:14000,gold:90,name:'THE SMALLEST KNIGHT',duel:['dash','leap','knives','wave','call'],adds:['skel','knight'],fig:{mel:1,head:0,body:3,feet:3,hands:3,cls:'pipdark'}},
  // the last enemy of the Rebel is the king the player used to be: name, hearts, sharpness and bow come from that life (kingOf in meta.js)
  you:{w:14,h:54,s:26000,gold:0,crown:true,adds:['knight','skel'],get hp(){const k=kingOf();return 250+k.maxH*10+k.sharp*15},get name(){return 'KING '+kingOf().n.toUpperCase()},
    get duel(){return['dash','wave','leap','spikes','fade','call',...(kingOf().bow?['volley']:[])]},get fig(){const k=kingOf();return{cls:'black',mel:8,head:k.head,body:k.body,hands:k.hands,feet:k.feet,look:k.look}}},
  botev:{hp:430,w:14,h:56,s:15000,gold:120,name:'BOTEV, THE POET VOIVODE',duel:['ship','dash','wave','volley','leap','call'],adds:['militia','hunter'],roar:'FREEDOM OR DEATH!'},
  dqkon:{hp:400,w:14,h:54,s:14000,gold:110,name:'BLUE EYES WHITE DQKON',duel:['leap','fade','volley','knives','dash','call'],adds:['militia','hunter'],roar:'LION’S LEAP!'},
  pip_b:{hp:470,w:14,h:52,s:20000,gold:0,name:'PIP, LATE TO THE FEAST',duel:['dash','leap','knives','volley','wave'],adds:['militia','guard'],fig:{mel:1,head:0,body:2,feet:2,hands:1,cls:'pip'}},

  // endless: cannot be beaten, only kneeled to. rise: gets up once more after the first fall
  aldric:{hp:190,w:16,h:56,s:6000,gold:0,name:'SIR ALDRIC, YOUR OLDEST FRIEND',duel:['dash','leap','wave'],pal:['#9fb0c4','#5e6d80','#3f7a5a'],plume:'#8fd0a8'},
  oath:{hp:9999,w:17,h:60,s:0,gold:0,endless:true,crown:true,name:'THE BLACK OATH',duel:['wave','dash','orbs','wave'],pal:['#3a3440','#1d1924','#5a1030']},
  musashi:{hp:330,w:13,h:50,s:9500,gold:80,name:'MUSASHI, THE MAN WITH TWO SWORDS',duel:['cut','guard','leap','cut','dash']},
  gorr:{hp:380,w:17,h:58,s:11000,gold:100,name:'GORR, THE DUKE’S HOUND',duel:['dash','call','leap','volley','wave'],adds:['rebel','sworn'],pal:['#8a4a34','#58291c','#2e2a30'],plume:'#e6c15a'},
  joan:{hp:300,w:13,h:52,s:15000,gold:0,name:'JOAN, THE MAID',rise:.55,duel:['dash','banner','orbs','wave','leap'],roar:'STAND WITH ME!',blood:'#ffe9a0'},
  dracula:{hp:440,w:13,h:54,s:16000,gold:0,name:'THE COUNT WHO STAYED',duel:['bats','fade','orbs','bats','spikes','dash']},
  steward:{hp:380,w:15,h:56,s:14000,gold:0,name:'THE STEWARD, WHO COUNTS THE GUESTS',duel:['bells','orbs','fade','call','spikes'],adds:['skel','knight'],pal:['#d8d0b8','#8f8872','#2e2a34'],plume:'#ffffff'},
  v_king:{hp:190,w:14,h:52,s:9000,gold:0,crown:true,name:'THE KING YOU WERE',duel:['wave','leap','orbs','dash'],fig:{mel:7,head:0,body:3,feet:2,hands:2,cls:'prince'}},
  v_free:{hp:190,w:14,h:52,s:9000,gold:0,name:'THE WANDERER YOU WERE',duel:['knives','volley','dash','leap'],fig:{mel:5,head:1,body:1,feet:3,hands:1,cls:'thief2'}},
  v_black:{hp:230,w:14,h:54,s:12000,gold:0,crown:true,name:'THE TYRANT YOU WERE',duel:['dash','wave','spikes','fade','leap'],fig:{mel:8,head:2,body:3,feet:3,hands:3,cls:'black'}},
  suit:{hp:480,w:17,h:58,s:30000,gold:0,name:'THE SUIT THAT WAITED',duel:['dash','wave','guard','spikes','fade','leap','orbs']},
  miller:{hp:260,w:17,h:58,s:9000,gold:0,name:'THE MILLER WHO LOCKED HIMSELF IN',duel:['dash','leap','call','volley'],adds:['rat'],pal:['#e8e0d0','#b5ab98','#8a5f38']},
  mother:{hp:300,w:14,h:52,s:12000,gold:0,name:'THE MOTHER OF THE BRIDE',duel:['leap','knives','dash','volley','wave'],roar:'NOT IN MY FAMILY!',fig:{skin:'marta',tool:'pan',mel:3}},

  troll:{hp:75,w:34,h:92,s:5000,gold:60,name:'GRUM, THE FOREST TROLL'},
  witch:{hp:100,w:15,h:52,s:6000,gold:70,fly:true,name:'THE BELL WITCH'},
  black:{hp:125,w:17,h:58,s:8000,gold:80,name:'THE BLACK KNIGHT'},
  wyvern:{hp:190,w:50,h:52,s:10000,gold:90,fly:true,name:'SKADRA, THE FROST WYVERN'},
  dragon:{hp:290,w:50,h:52,s:15000,gold:120,fly:true,name:'AZHDRAK, THE FIRE DRAGON'},
  mordren:{hp:280,w:17,h:60,s:15000,gold:0,name:'KING MORDREN'},
  shade:{hp:420,w:36,h:96,s:25000,gold:0,fly:true,name:'THE BLACK OATH'}
};
// What comes out when they are hit. Everything else bleeds red. 'bone' are splinters.
for(const [t,c] of Object.entries({skel:'bone',drummer:'bone',archer:'bone',garg:'#5a3f7a',wizard:'#7a3cc0',drowned:'#2f6a58',troll:'#7a2418',ogre:'#7a2418',wyvern:'#2f6f9f',shade:'#3a0a20'}))EN[t].blood=c;
const ENEMY_NAMES={drummer:'Bone drummers',drumman:'Drummers',rat:'Rats',thief:'Thieves',skel:'Skeletons',knight:'Cursed knights',archer:'Bone archers',wolf:'Wolves',garg:'Gargoyles',wizard:'Wizards',ogre:'Ogres',drowned:'The drowned',lancer:'Lancers',rebel:'Rebels',xbow:'Crossbowmen',sworn:'Sworn swords',militia:'Militia',hunter:'Hunters',guard:'White guards',priest:'Priests'};
