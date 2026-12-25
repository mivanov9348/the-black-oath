'use strict';
// ───────── The Names on the Wall: the story of those who walked beside the hero and fell ─────────
// Open after the first finished story. What is special in these levels (mirrors, guests at the table, new moves) is in js/names.js
// {fallen} in a dialogue: the companion whom the hero has lost, or Tom, the brother of Captain Mira, when nobody has fallen yet
Object.assign(EN,{
  // calm: does not fight and does not hurt until somebody strikes. fixed: cannot be moved
  lost:{hp:6,w:9,h:34,s:120,gold:4,calm:1,blood:'#6f8fa8',cols:['#b8d0e2','#6f8fa8']},
  glass:{hp:5,w:9,h:34,s:220,gold:6,like:'skel',blood:'#d8ecff',cols:['#e8f6ff','#a8c8e0','#fff']},
  stone:{hp:12,w:13,h:40,s:0,gold:0,calm:1,fixed:1,blood:'bone',cols:['#8d8a94','#5d5962']},
  ferryman:{hp:330,w:14,h:58,s:14000,gold:60,name:'THE FERRYMAN',duel:['tide','cut','wave','leap','cut','dash'],blood:'#2f6a78'},
  // the reflection of the hero: his face, his things and his oath, but fewer hearts and slower hands
  copy:{hp:300,w:12,h:48,s:15000,gold:0,slow:1.45,adds:['skel'],blood:'#d8ecff',get name(){return heroName().toUpperCase()+', ONE SECOND AGO'},
    get duel(){const p=G.ps[0],o=OATHS_BOSS(p);return['dash',o,'leap','cut',o]},
    get fig(){const p=G.ps[0]||{},f={};for(const k of['cls','mel','head','body','hands','feet','look','blade','wear'])if(p[k]!==undefined)f[k]=p[k];return f}},
  cutter:{hp:410,w:17,h:60,s:26000,gold:0,name:'THE STONECUTTER',duel:['carve','cut','spikes','leap','cut','wave','dash'],roar:'HOLD STILL!',blood:'#8d8a94'}
});
Object.assign(ENEMY_NAMES,{lost:'Lost shades',glass:'Reflections',stone:'Gravestones'});
const OATHS_BOSS=p=>{const o=typeof OATHS==='object'&&p&&p.power&&OATHS[p.power.slice(2)];return o?o.boss:'wave'};
const SONG={flag:'song',title:'A SONG FROM THE SIDE OF THE ROAD',a:['Listen','Your feet already know the way.','yes','song_yes'],b:['Walk on','People have warned you about such songs.','no','song_no']};
const FACE={flag:'face',title:'ONE FACE FOR THE CROSSING',a:['Give him Cedric’s face','He asks less of you. He will remember.','yes','face_yes',()=>{boss.hp=boss.max=boss.max*.6}],b:['Refuse','You keep it. You fight for it.','no','face_no']};
const NAMES=[
  makeStage({seed:503,n:7,den:.95,roster:{g:['lost','lost','skel','drowned'],a:['archer'],f:['garg'],h:['knight'],m:['wizard']},talks:[[.14,'n_lost'],[.3,'n_song']],loot:['heart','heart','potion','purse'],best:['tri'],door:['samodiva',[]],
    base:{id:'n_road',label:'THE NAMES ON THE WALL, PART I',name:'The Road Down',theme:'under',pace:1,bpace:1.04,hpx:1.7,bow:'fbow',roam:['skel','drowned'],bosses:[{t:'ferryman',before:'ferryman_before',after:'ferryman_after',offer:FACE}]}}),
  makeStage({seed:509,n:7,den:1,roster:{g:['glass','glass','skel'],a:['archer'],f:['garg'],h:['knight','glass'],m:['wizard']},talks:[[.12,'n_glass'],[.55,'n_mirror_mid']],loot:['heart','heart','potion','potion'],best:['tri'],door:['loot',['charm','potion']],
    base:{id:'n_mirror',label:'THE NAMES ON THE WALL, PART II',name:'The House of Mirrors',theme:'mirror',mirrors:true,pace:1.02,bpace:1,hpx:1.8,bow:'fbow',roam:['glass','skel'],start:'n_mirror_start',bosses:[{t:'copy',before:'copy_before',after:'copy_after'}]}}),
  makeStage({seed:521,n:7,den:1,roster:{g:['knight','drowned','guard'],a:['archer','hunter'],f:['garg'],h:['knight'],m:['priest']},talks:[[.5,'n_table_mid']],loot:['heart','heart','potion','potion'],best:['tri','fbow'],door:['loot',['life','potion']],
    base:{id:'n_table',label:'THE NAMES ON THE WALL, PART III',name:'The Long Table',theme:'hall',guests:true,pace:1.06,bpace:1.08,hpx:1.9,bow:'fbow',roam:['skel','knight'],start:'n_table_start',ending:['home','rest','hammer'],
      bosses:[{t:'cutter',before:'cutter_before',after:'cutter_after',help:()=>G.flags.face==='yes'?['ferryman']:[]}]}})
];
NAMES[0].talks.find(t=>t[1]==='n_song').push(SONG);
Object.defineProperty(NAMES[0],'start',{enumerable:true,get:()=>typeof ME==='object'&&ME&&ME.wall.length?'n_road_start':'n_road_tom'});

Object.assign(TALK,{
 n_road_start:[
  ['narrator','Night in the camp. Captain Mira sits in front of the wall with the names. Somebody is knocking on it. From the inside.'],
  ['mira','You hear it too. Good. I was afraid that it was only me.'],
  ['mira','Three short, one long. That is how {fallen} used to knock.'],
  ['narrator','One stone moves aside. Behind it there are stairs, and they go down.'],
  ['rowan','I will go and see who is there.'],
  ['mira','I wrote down every one of those names. If they want something from us, I want to know what it is. Take a light.']],
 n_road_tom:[
  ['narrator','Night in the camp. The wall is still empty. In front of it sits Captain Mira, and somebody is knocking. From the inside.'],
  ['mira','There is no name on your wall. Keep it like that. But there is one on mine: Tom, my little brother.'],
  ['mira','Three short, one long. That is how he used to knock. It has been eleven years.'],
  ['narrator','One stone moves aside. Behind it there are stairs, and they go down.'],
  ['rowan','I had a brother too. I will go and look for yours.']],
 n_lost:[
  ['narrator','People stand along the road and look at you. They do not move. They do not even blink.'],
  ['rowan','They are not angry. They only forgot where they were going. I can walk past them.'],
  ['narrator','Whoever is struck wakes up, and he wakes the others.']],
 n_song:[
  ['narrator','Somewhere beside the road a woman is singing. It is a song about a meadow in the morning. There is no meadow down here.'],
  ['rowan','Strange. My feet have already turned around.']],
 song_yes:[['narrator','You close your eyes and follow the voice. It smells of wet grass.']],
 song_no:[['narrator','You put your fingers in your ears and sing something stupid about a goose. It helps.']],
 ferryman_before:[
  ['ferryman','Far enough. Here the river begins, and the river is mine.'],
  ['rowan','I have to get across.'],
  ['ferryman','Everybody does. It costs one memory. A small one. A face will do.'],
  ['ferryman','The one who kept a chair for you at the feast. What did he look like?']],
 face_yes:[
  ['rowan','He had brown hair. When he laughed, he always...'],
  ['narrator','You look for the end of the sentence. It is not there any more.'],
  ['ferryman','Thank you. I will keep it dry. And now show me that you can stand in a boat.']],
 face_no:[
  ['rowan','No. Not that one. Not any of them.'],
  ['ferryman','Then you will have to swim. Nobody has ever swum it.'],
  ['rowan','Then I will take the boat.']],
 ferryman_after:[
  ['ferryman','Well. Get in. Sit on the right, the left side leaks.'],
  ['narrator','He rows for a long time. There is no moon down here, but there is one in the water.'],
  ['ferryman','They all sit at one table over there. Nobody has come back with one of them. Nobody has asked, either.']],
 n_mirror_start:[
  ['narrator','On the other bank there is a house, and the house is full of mirrors. Behind every mirror you walk, too.'],
  ['rowan','He is late. When I stop, he takes one more step.']],
 n_glass:[
  ['narrator','Something breathes in front of you. There is nobody there. In the mirror there is.'],
  ['rowan','So I must not look at the room. I must look at the glass.']],
 n_mirror_mid:[
  ['narrator','In one of the mirrors you are not alone. {fallen} walks behind you and carries your bag, as always.'],
  ['narrator','You turn around. In the mirror only you turn around.']],
 copy_before:[
  ['copy','I am you. One second ago.'],
  ['rowan','Then you know what I am going to do.'],
  ['copy','No. I only know what you did. I know it better than you.'],
  ['copy','I would have turned around for them.']],
 copy_after:[
  ['narrator','The last mirror breaks. In every piece there is a face, and for the first time it does what you do.'],
  ['rowan','I would turn around too. That is why I am here.']],
 n_table_start:[
  ['narrator','A hall, and in it one long table. Everybody from the wall sits there. The plates are full, and nobody eats.'],
  ['narrator','A thin thread goes around every wrist and into the wood. It is made of small letters. They are names.'],
  ['rowan','I will not raise a sword against any of you. Give me your hand, and stand up.']],
 n_table_mid:[
  ['guest','You read us aloud every evening. It is kind of you. Nobody ever read anything to me before.'],
  ['guest','But somebody who is called all the time cannot go anywhere.'],
  ['rowan','I only wanted that nobody forgets you.'],
  ['guest','I know. Hold us a little less. That is all.']],
 cutter_before:[
  ['cutter','Do not touch them. The letters are still wet.'],
  ['rowan','You are the one who ties them to the table.'],
  ['cutter','I only write. You read. It is good work that we do, you and I. It will hold for a thousand years.'],
  ['rowan','It was meant to be a thank you.'],
  ['cutter','Thank you, stay. It is the same word, if you strike hard enough.']],
 cutter_after:[
  ['narrator','The hammer falls on the floor. It is much lighter than it looked.'],
  ['narrator','The threads become loose. For the first time in years somebody at the table reaches for the bread.'],
  ['guest','Now we can go. Or stay. Somebody has to say which.']],
 end_home:[
  ['rowan','{fallen}. Get your things. We are going home.'],
  ['guest','And the others?'],
  ['narrator','You look along the table. They nod. One of them is already asleep, with his head on his arms.'],
  ['narrator','Two people come up the stairs. Captain Mira counts them. Then she counts them again.'],
  ['mira','I have never crossed out a name before. I did not even bring anything to do it with.'],
  ['narrator','That night nobody knocks.']],
 end_rest:[
  ['rowan','You can all go. I will not call you any more. I will only think of you.'],
  ['narrator','They get up, one after the other. Some of them put a hand on your shoulder. {fallen} is the last, and leaves the door open.'],
  ['narrator','On the table there is a sword without a name on it. In the morning a small tree stands in the camp, where nobody has planted one.'],
  ['mira','It is so quiet.'],
  ['rowan','Yes.'],
  ['mira','I did not know that it could be a good quiet.']],
 end_hammer:[
  ['narrator','You pick the hammer up only to put it away somewhere. It fits your hand very well.'],
  ['rowan','Somebody has to do it. I would do it better. I would never forget one of them.'],
  ['narrator','You try to think of one face, to begin with. It does not come.'],
  ['narrator','In the morning there is a new name on the wall, in beautiful letters. Captain Mira stands in front of it for a long time.'],
  ['mira','That is mine.']],
 n_face_back:[
  ['narrator','A few days later a small parcel lies on the stairs. It is wet on the left side.'],
  ['narrator','In it is a piece of wood, and somebody has carved a face into it, not very well. He is laughing with his whole head thrown back.'],
  ['rowan','That is him. That is how he always laughed.'],
  ['narrator','On the back it says: “I only borrowed it.”']]
});
Object.assign(NPCS,{
  samodiva:{name:'The Samodiva',look:{fig:'samodiva',skin:'#f6e2d0',coat:'#fff',trim:'#cfe6d8',hair:'#e6c878'},gift:{potions:1},talk:['You listened. Most people run, and then they tell everybody that I am terrible.','Take what lies there. I dance here because nobody down here steps on my feet.']}
});
