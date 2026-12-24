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
  lancer:{hp:8,w:11,h:38,s:350,gold:10,cols:['#8fb4cc','#3a5a78']},

  troll:{hp:75,w:34,h:92,s:5000,gold:60,name:'GRUM, THE FOREST TROLL'},
  witch:{hp:100,w:15,h:52,s:6000,gold:70,fly:true,name:'THE BELL WITCH'},
  black:{hp:125,w:17,h:58,s:8000,gold:80,name:'THE BLACK KNIGHT'},
  wyvern:{hp:190,w:50,h:52,s:10000,gold:90,fly:true,name:'SKADRA, THE FROST WYVERN'},
  dragon:{hp:260,w:50,h:52,s:15000,gold:120,fly:true,name:'AZHDRAK, THE FIRE DRAGON'},
  mordren:{hp:230,w:17,h:60,s:15000,gold:0,name:'KING MORDREN'},
  shade:{hp:330,w:36,h:96,s:25000,gold:0,fly:true,name:'THE BLACK OATH'}
};
