'use strict';
// ───────── Version 4: the Feast, new levels of the Prince and the Black King, the shared finale and the missions ─────────
// The new levels are put between the old ones here, so the layout of the old levels stays the same.
// New fields of a stage: as: gear of somebody else (a dream), ally: who fights beside the hero (ids from DRAW),
// find: things to collect, the camera waits for them, bosses:[] means a walk to the end of the road.
// New fields of a boss: name, hp, offer: a choice before the fight, choice: a choice after it, more(): one more dialogue, help(): who comes to help
const putAfter=(list,id,s)=>list.splice(list.findIndex(q=>q.id===id)+1,0,s);
const renumber=(list,name)=>{let n=0;for(const s of list)if(!s.town)s.label=name+', PART '+['I','II','III','IV','V','VI','VII','VIII'][n++]};
const fate=(who,title)=>({flag:'fate_'+who,title,
  a:['Keep '+(who==='botev'?'the poet':'him'),'One more heart. He will stand beside you.','keep',who+'_keep',p=>{p.maxH=Math.min(MAX_HEARTS+(p.vit||0),p.maxH+1);p.hearts=p.maxH}],
  b:['Let him go','You get nothing for it.','free',who+'_free']});
const LET_GO=['tomas_b','dqkon','botev'];

// ── The first story: a dream of the feast. The hero is Cedric
STAGES.splice(STAGES.findIndex(s=>s.id==='throne'),0,makeStage({seed:211,n:5,den:.9,roster:{g:['guard','guard','knight'],a:['hunter'],f:[],h:['guard'],m:['hunter']},talks:[[.3,'feast_mid']],loot:['heart','heart','potion'],best:['tri'],
  base:{id:'feast',label:'A DREAM BY THE LAST FIRE',name:'The Feast',theme:'castle',pace:.8,bpace:.9,hpx:.55,bow:'bow',roam:['guard','knight'],start:'feast_start',
    as:{cls:'cedric',mel:4,sharp:1,head:0,body:3,hands:2,feet:2,maxH:7,bow:'bow',ar:10,rage:0,potions:2,gold:0,relics:[]},
    bosses:[{t:'aldric',before:'aldric_before',after:'aldric_after'},{t:'oath',before:'oath_before',after:'oath_after'}]}}));

// ── The Prince
putAfter(PRINCE,'p_town',makeStage({seed:223,n:6,den:.85,roster:{g:['rebel','wolf','thief'],a:['xbow'],f:['garg'],h:['sworn'],m:['xbow']},talks:[[.5,'p_bridge_mid']],loot:['heart','heart','purse'],best:['tri'],door:['loot',['heart','potion']],
  base:{id:'p_bridge',name:'The Man with Two Swords',theme:'bridge',pace:.96,bpace:1.02,hpx:1.45,bow:'tri',roam:['wolf','rebel'],start:'p_bridge_start',bosses:[{t:'musashi',before:'musashi_before',after:'musashi_after',learn:'parry'}]}}));
putAfter(PRINCE,'p_harbour',makeStage({seed:239,n:7,den:1,roster:{g:['sworn','rebel','rebel'],a:['xbow'],f:['garg'],h:['ogre'],m:['xbow']},talks:[[.45,'p_voices_mid']],loot:['heart','heart','purse','potion'],best:['fbow'],door:['loot',['charm','potion']],
  base:{id:'p_voices',name:'The Girl Who Hears Voices',theme:'forest',pace:1.04,bpace:1.1,hpx:1.85,bow:'fbow',roam:['rebel','sworn'],start:'p_voices_start',ally:()=>['joan'],bosses:[{t:'gorr',before:'gorr_before',after:'gorr_after'}]}}));
{const k=PRINCE.find(s=>s.id==='p_keep');delete k.ending}
PRINCE.push(makeStage({seed:251,n:8,den:1,roster:{g:['skel','wolf','sworn','skel'],a:['archer'],f:['garg','garg'],h:['knight'],m:['wizard']},talks:[[.45,'p_count_mid']],loot:['heart','heart','potion','potion'],best:['tri','fbow'],door:['loot',['life','heart','potion']],
  base:{id:'p_count',name:'The Count Who Stayed',theme:'castle',pace:1.1,bpace:1.14,hpx:2.05,bow:'fbow',roam:['skel','wolf'],start:'p_count_start',ending:['king','free'],
    bosses:[{t:'dracula',before:'count_before',after:'count_after',help:()=>G.flags.count==='no'?['joan','musashi']:[],more:()=>G.flags.count==='no'?'count_friends':'count_alone',
      offer:{flag:'count',title:'ONE MINUTE WITH CEDRIC',a:['Take the minute','He will grow stronger from it.','yes','count_yes',()=>{boss.hp=boss.max=boss.max*1.3}],b:['Refuse','You have already said goodbye.','no','count_no']}}]}}));
renumber(PRINCE,'THE PRINCE');

// ── The Black King
for(const [id,t,title] of[['b_march','tomas_b','TOMAS, WHO STOOD UP'],['b_road','dqkon','THE MAN IN THE WHITE CLOAK'],['b_river','botev','THE POET']])BLACK.find(s=>s.id===id).bosses[0].choice=fate(t,title);
putAfter(BLACK,'b_abbey',makeStage({seed:263,n:7,den:.95,roster:{g:['militia','guard','wolf'],a:['hunter'],f:['garg'],h:['guard'],m:['priest']},talks:[[.4,'b_guest_mid'],[.7,'b_guest_mid2']],loot:['heart','heart','potion','purse'],best:['tri'],door:['loot',['charm','potion']],
  base:{id:'b_guest',name:'The Guest',theme:'castle',pace:1.02,bpace:1.07,hpx:1.75,bow:'fbow',roam:['militia','wolf'],start:'b_guest_start',ally:()=>['dracula'],bosses:[{t:'dracula',before:'guest_before',after:'guest_after'}]}}));
putAfter(BLACK,'b_river',makeStage({seed:277,n:7,den:1,roster:{g:['militia','guard','militia'],a:['hunter'],f:['garg'],h:['guard'],m:['priest']},talks:[[.5,'b_fire_mid']],loot:['heart','heart','potion','potion'],best:['fbow'],door:['loot',['heart','potion']],
  base:{id:'b_fire',name:'The Fire That Would Not Burn',theme:'fire',pace:1.06,bpace:1.12,hpx:1.95,bow:'fbow',roam:['militia','guard'],start:'b_fire_start',bosses:[{t:'joan',before:'joan_before',after:'joan_after'}]}}));
renumber(BLACK,'THE BLACK KING');
{const t=BLACK.find(s=>s.id==='b_throne');t.ending=['mercy','eternal','door'];t.ally=()=>LET_GO.filter(k=>G.flags['fate_'+k]==='keep')}

// ── The Rebel finds what the others have left behind
for(const [id,k,t] of[['r_home',.7,'r_banner'],['r_road',.78,'r_swords']]){const s=REBEL.find(q=>q.id===id);s.talks.push([s.len*k|0,t])}

// ── The shared finale. Open after one ending of the Prince and one of the Black King
const LAST=[
 makeStage({seed:283,n:6,den:.9,roster:{g:['knight','skel','sworn'],a:['archer'],f:['garg'],h:['knight'],m:['wizard']},gates:[['life_prince',.25],['life_black',.5],['life_rebel',.75]],loot:['heart','heart','potion'],best:['tri'],
  base:{id:'l_chair',label:'THE THOUSAND AND FIRST, PART I',name:'The Empty Chair',theme:'throne',pace:1.02,bpace:1.08,hpx:1.8,bow:'fbow',roam:['skel','knight'],start:'l_chair_start',bosses:[{t:'steward',before:'steward_before',after:'steward_after'}]}}),
 makeStage({seed:293,n:6,den:1,roster:{g:['guard','sworn','lancer'],a:['hunter','archer'],f:['garg'],h:['ogre','knight'],m:['priest']},talks:[[.45,'l_hall_mid']],loot:['heart','heart','potion','potion'],best:['fbow'],door:['loot',['life','heart','potion']],
  base:{id:'l_hall',label:'THE THOUSAND AND FIRST, PART II',name:'The Hall of Every Ending',theme:'castle',pace:1.06,bpace:1.1,hpx:1.9,bow:'fbow',roam:['guard','skel'],start:'l_hall_start',
    bosses:[{t:'v_king',before:'v_king_before',after:'v_king_after'},{t:'v_free',before:'v_free_before',after:'v_free_after'},{t:'v_black',before:'v_black_before',after:'v_black_after'}]}}),
 makeStage({seed:307,n:5,den:1,roster:{g:['knight','skel','drowned'],a:['archer'],f:['garg'],h:['knight'],m:['wizard']},talks:[[.5,'l_suit_mid']],loot:['heart','heart','potion','potion'],best:['tri','fbow'],
  base:{id:'l_suit',label:'THE THOUSAND AND FIRST, PART III',name:'The Suit That Waited',theme:'throne',pace:1.08,bpace:1.12,hpx:2,bow:'fbow',roam:['knight','skel'],start:'l_suit_start',ending:['table'],bosses:[{t:'suit',before:'suit_before',after:'suit_after'}]}})
];

// ── The notice board: five short missions for every hero
const MISSION_GEAR={
  prince:{cls:'prince',mel:7,head:3,body:3,hands:3,feet:2,maxH:7,sharp:2,potions:2,parry:1,bow:'tri',ar:8},
  black:{cls:'black',mel:8,head:3,body:3,hands:3,feet:2,maxH:7,sharp:2,potions:2,bow:'tri',ar:8},
  rebel:{cls:'rebel',mel:7,head:2,body:2,hands:2,feet:2,maxH:7,sharp:2,potions:2,bow:'tri',ar:8}
};
const quest=(id,name,theme,o,base)=>makeStage({den:.85,loot:['heart','heart','potion'],best:['tri'],...o,base:{id,name,label:'FROM THE NOTICE BOARD',theme,pace:.98,bpace:1.02,hpx:1.4,bow:'tri',roam:['wolf'],start:id+'_start',done:id+'_done',bosses:[],...base}});
const WILD={g:['wolf','thief','rebel'],a:['xbow'],f:['garg'],h:['ogre'],m:['xbow']},DEAD={g:['skel','drowned','wolf'],a:['archer'],f:['garg'],h:['knight'],m:['wizard']};
const MISSIONS=[
 {hero:'prince',d:'Five children went to look for the falcon. None of them came back for dinner.',stage:quest('m_children','The Missing Children','forest',{seed:401,n:8,roster:WILD,finds:5},{find:{n:'Children',pic:'child'},bosses:[{t:'troll',name:'GRUNA, WHO COUNTS THEM TWICE',hp:170,before:'gruna_before'}]})},
 {hero:'prince',d:'The count is gone, but nobody has told his bats.',stage:quest('m_bats','The Last Bats','cave',{seed:409,n:8,roster:{g:['skel','rat'],a:['archer'],f:['garg','garg'],h:['garg','skel'],m:['garg']}},{roam:['rat','skel'],bosses:[{t:'dracula',name:'A CLOAK FULL OF BATS',hp:330,before:'cloak_before'}]})},
 {hero:'prince',d:'Four fights, one bridge. The prize is a bowl of rice.',stage:{id:'m_tournament',name:'Musashi’s Tournament',label:'FROM THE NOTICE BOARD',theme:'bridge',len:980,ground:[[0,1100]],plats:[[460,240,95],[620,185,95],[780,240,95]],items:[['potion',667,160],['heart',300,280]],pace:1,bpace:1.05,hpx:1,bow:'tri',start:'m_tournament_start',done:'m_tournament_done',
   bosses:[{t:'rook',name:'ROOK, IN CLEAN CLOTHES',hp:120,before:'tour_rook'},{t:'vane',name:'CAPTAIN VANE, UNPAID',hp:190,before:'tour_vane'},{t:'harrow',name:'LORD HARROW, SLIGHTLY DRUNK',hp:210,before:'tour_harrow'},{t:'musashi',hp:300,before:'tour_musashi'}]}},
 {hero:'prince',d:'Somebody has stolen the statue that looks like a goose. The people want it back.',stage:quest('m_goose','The Theft of the Goose','dawn',{seed:419,n:8,roster:{g:['thief','thief','wolf'],a:['xbow'],f:['garg'],h:['rebel'],m:['xbow']},finds:5},{roam:['thief'],find:{n:'Feathers',pic:'feather'},bosses:[{t:'rook',name:'ROOK, GOOSE THIEF',hp:230,before:'goose_before'}]})},
 {hero:'prince',d:'Nobody wants to carry a letter through Gorr’s forest. You do not mind.',stage:quest('m_letter','A Letter to Joan','ice',{seed:421,n:8,roster:{g:['sworn','rebel','wolf'],a:['xbow'],f:['garg'],h:['sworn'],m:['xbow']}},{ice:true,roam:['rebel','wolf'],bosses:[{t:'gorr',name:'GORR, WHO CAME BACK',hp:380,before:'gorr2_before',help:()=>['joan']}]})},

 {hero:'black',d:'They wore your armour for years. Under it they still have names.',stage:quest('m_names','The Names of the Fallen','throne',{seed:431,n:9,roster:DEAD,finds:6},{roam:['skel'],find:{n:'Names',pic:'name'},bosses:[{t:'black',name:'THE ONE WHO FORGOT HIS NAME',hp:300,before:'names_before'}]})},
 {hero:'black',d:'Tomas is moving house. He is taking the table with him.',stage:quest('m_table','Tomas and His Table','forest',{seed:433,n:8,roster:WILD},{ally:()=>['tomas_b'],roam:['wolf','thief'],bosses:[{t:'troll',name:'A TROLL WHO NEEDS A TABLE',hp:260,before:'table_before'}]})},
 {hero:'black',d:'No fighting. Only a road, and people who remember you.',stage:{id:'m_forgive',name:'The Village That Does Not Forgive',label:'FROM THE NOTICE BOARD',theme:'village',town:true,len:1500,start:'m_forgive_start',done:'m_forgive_done',ground:[[0,1700]],plats:[],npcs:[['f_widow',240],['f_baker',480],['f_boy',720],['f_old',960],['f_girl',1210]]}},
 {hero:'black',d:'Five red flowers for the mountain. The wolves do not know about it.',stage:quest('m_grave','The Grave on the Mountain','dawn',{seed:443,n:9,roster:{g:['wolf','wolf','thief'],a:['xbow'],f:['garg'],h:['ogre'],m:['xbow']},finds:5},{find:{n:'Flowers',pic:'poppy'},talks:[]})},
 {hero:'black',d:'Six dark windows, six candles, and something that likes the dark.',stage:quest('m_candle','One More Candle','home',{seed:449,n:9,roster:DEAD,finds:6},{roam:['skel','wolf'],find:{n:'Candles',pic:'candle'},bosses:[{t:'witch',name:'WHAT LIVES IN THE DARK',hp:240,before:'dark_before'}]})},

 {hero:'rebel',d:'Two hundred gardeners once brought seeds in boxes. Some of them still lie in the snow.',stage:quest('m_seed','The First Seed','ice',{seed:457,n:8,roster:DEAD,finds:5},{find:{n:'Seeds',pic:'seed'},roam:['wolf','skel'],bosses:[{t:'wyvern',name:'THE LAST FROST',hp:250,before:'frost_before'}]})},
 {hero:'rebel',d:'The mill has been locked for ten winters. Somebody inside is still grinding.',stage:quest('m_mill','The Locked Mill','village',{seed:461,n:8,roster:{g:['rat','rat','drowned'],a:['archer'],f:['garg'],h:['skel'],m:['archer']}},{roam:['rat'],bosses:[{t:'miller',before:'miller_before'}]})},
 {hero:'rebel',d:'Six birds came back and found only cages. Open them.',stage:quest('m_birds','The Birds Return','forest',{seed:463,n:9,roster:WILD,finds:6},{find:{n:'Birds',pic:'bird'},bosses:[{t:'witch',name:'THE COLLECTOR OF SONGS',hp:260,before:'songs_before'}]})},
 {hero:'rebel',d:'He has danced for forty years. Now somebody has said yes.',stage:quest('m_wedding','The Kuker Gets Married','dawn',{seed:467,n:8,roster:{g:['wolf','thief','wolf'],a:['xbow'],f:['garg'],h:['ogre'],m:['xbow']}},{ally:()=>['kuker'],bosses:[{t:'mother',before:'mother_before'}]})},
 {hero:'rebel',d:'No fighting. Grandmother has a picture, and a colour is missing.',stage:quest('m_picture','Grandmother’s Picture','dawn',{seed:479,n:6,den:0,roster:{},loot:[],best:[],finds:5},{roam:[],calm:true,find:{n:'Colours',pic:'colour'}})}
];

Object.assign(TALK,{
 // ── The Feast
 feast_start:[
  ['narrator','You fall asleep by the last fire. You dream of a hall full of candles, and in the dream you are taller, and you are on time.'],
  ['cedric','A thousand knights, one table, and my little brother is late. Of course he is.'],
  ['narrator','King Mordren stands up and raises a black crown. The first knight kneels. Then the second. They do not get up again as themselves.']],
 feast_mid:[
  ['narrator','They kneel one by one, all along the hall. Those who have knelt turn around and look at you.'],
  ['cedric','Bertram. Hugo. Little Osric, who is afraid of geese. Please do not make me do this.']],
 aldric_before:[
  ['aldric','Kneel, Cedric. It does not hurt. Nothing hurts any more.'],
  ['cedric','You taught me to swim, Aldric. You pulled me out twice.'],
  ['aldric','Then let me pull you out once more.']],
 aldric_after:[
  ['narrator','Through the window you see the road. Somebody small is running along it, with one boot on.'],
  ['cedric','No. No, no. Go home. Oversleep. Break a leg.'],
  ['narrator','He will be at the gate in a hundred steps. You run faster than you have ever run. You close the gate yourself, and you throw the key into the well.'],
  ['cedric','Be late, little brother. Just this once, be late.']],
 oath_before:[
  ['mordren','You locked my door, Sir Cedric. It does not matter. Everyone I need is already inside.'],
  ['cedric','Nine hundred and ninety-nine. I counted, too.'],
  ['mordren','Then you know whose turn it is. This cannot be beaten. You may take as long as you like.']],
 oath_after:[
  ['narrator','You kneel. The cold comes up from the floor like water.'],
  ['narrator','The last thing you hear is a small fist on a big gate, and a voice: “I am here! I am sorry! I overslept!”'],
  ['cedric','Good. Good boy.'],
  ['narrator','You wake up by the last fire. All these years you believed that the gate was shut because you came late.']],

 // ── The Prince
 p_bridge_start:[
  ['narrator','The only way to the coast leads over the old bridge. The merchants say a man has been standing on it for nine days.'],
  ['rowan','Does he want money?'],
  ['pip_p','He wants somebody to hit him. Nobody has managed.']],
 p_bridge_mid:[
  ['narrator','Swords lie beside the road, forty of them, cleaned and put in a neat row. All of their owners walked home.']],
 musashi_before:[
  ['musashi','Sixty-one fights. I have not lost one. It is becoming very lonely.'],
  ['rowan','I only want to cross the bridge.'],
  ['musashi','I know. I only want to meet somebody on it.'],
  ['narrator','When he stands still with both swords crossed, do not strike. He is waiting for exactly that.']],
 musashi_after:[
  ['musashi','You fight like someone who is still saying goodbye.'],
  ['rowan','I said goodbye a year ago.'],
  ['musashi','With your mouth. The sword is slower. Come, I will show you one thing. Do nothing, for as long as you can. Then one short cut.'],
  ['narrator','You have mastered the PARRY. Stand calm for a moment, then use the quick strike (Q) just as a blow or an arrow reaches you. From now on you have half as much time again to do it.']],
 p_voices_start:[
  ['narrator','A village in the woods. On the only wall stands a girl with a white banner, and under the wall stand three hundred of Varric’s men.'],
  ['joan','You are late.'],
  ['rowan','I get that a lot. Did somebody tell you I was coming?'],
  ['joan','Yes. But I am not going to tell you who, because then you make the face that everybody makes.'],
  ['narrator','Joan fights beside you. From time to time her banner gives you back a heart.']],
 p_voices_mid:[
  ['rowan','I knew somebody who listened to a voice. It cost him a thousand knights.'],
  ['joan','And how do you know which voice is good?'],
  ['rowan','I was going to ask you that.'],
  ['joan','The good one never promises me anything.']],
 gorr_before:[
  ['gorr','A girl, a flag and a goose prince. The duke pays me by the head, so stand closer together.'],
  ['joan','You still have time to go home. I would like you to go home.'],
  ['gorr','She is praying for me! Did you hear? She is praying for ME!']],
 gorr_after:[
  ['gorr','She... she caught me when I fell. Why did she catch me?'],
  ['joan','You were falling.'],
  ['rowan','Come with us to the keep, Joan. Varric will have more of them.'],
  ['joan','I have a wall here. But if you ever stand in the dark and somebody offers you exactly what you want, think of me. Then I will come.']],
 duke_after:[
  ['duke','It is... so quiet without it. How do you stand it?'],
  ['rowan','You get used to it. Then one day you hear birds. Where is the sixth piece?'],
  ['duke','I sold it to a count in the mountains. He paid with a golden plate. He said he had kept the other one, for his wife.'],
  ['narrator','Five pieces go into the smith’s fire. By evening there is only a small, ordinary lump of iron. The sixth one whispers from the north.']],
 p_count_start:[
  ['narrator','A castle above the clouds. There is music behind every window. The same waltz has been playing for four hundred years.'],
  ['rowan','He holds a ball, and all the dancers are bats.']],
 p_count_mid:[
  ['narrator','A long table with two plates. One of them has been used. The other one is washed every evening and put back.'],
  ['rowan','I know this table. I nearly sat down at it myself.']],
 count_before:[
  ['dracula','Good evening, my prince. Forgive the dust. My wife is late.'],
  ['rowan','How late?'],
  ['dracula','Four hundred years. I still set a plate for her. One must not give up too early.'],
  ['dracula','I have a single piece of your crown. It is enough for one minute with one person. I have never used it. I am afraid of what she would say. But you... would you like to see your brother?']],
 count_yes:[
  ['narrator','The candles go out. Somebody stands in the doorway with straw in his hair.'],
  ['cedric','You are doing it again.'],
  ['rowan','I only wanted one minute.'],
  ['cedric','I know. I would give you a thousand. That is how it begins. Let me go, little brother.'],
  ['narrator','The minute is over. The count has been drinking from it the whole time. His cheeks are red.']],
 count_no:[
  ['rowan','No. He would tell me off. And he would be right.'],
  ['dracula','You refuse? Nobody has ever refused.'],
  ['narrator','Behind you a door opens. A white banner. Two swords.'],
  ['joan','You were standing in the dark, and somebody offered you what you want.'],
  ['musashi','I was in the neighbourhood.']],
 count_after:[
  ['dracula','Tell me one thing. When you let him go, did it stop hurting?'],
  ['rowan','No. But it began to be about him, and not about me.'],
  ['narrator','The count goes to the table. He turns her plate upside down, very gently. Then he walks to the window.'],
  ['dracula','She loved the mornings. In four hundred years I have never told anyone that.'],
  ['narrator','He opens the curtains himself.']],
 count_friends:[
  ['narrator','The last piece melts in the smith’s fire. The people have gathered in the yard with a new crown of brass and wheat. Joan and Musashi stand at your sides.'],
  ['musashi','You do not fight like someone who is saying goodbye any more.'],
  ['joan','And no voice told you what to do. I can see it. You look terrified.']],
 count_alone:[
  ['narrator','The last piece melts in the smith’s fire. You listen, but it does not say anything in his voice again.'],
  ['narrator','The people have gathered in the yard. They have made a new crown out of brass and wheat. They look at you.']],

 // ── The Black King. After the fight he may keep them or let them go
 tomas_after:[
  ['tomas_b','Ha. This time... I stood up.'],
  ['narrator','The crown is cold on your head. It says his name. One word from you, and he will rise again and never leave.']],
 tomas_b_keep:[
  ['rowan','Rise.'],
  ['narrator','He rises. He takes his place in the row, straight as a candle.'],
  ['cedric_b','He was smiling, brother. Now he is not. Why do ours never smile?']],
 tomas_b_free:[
  ['rowan','He never swore anything. Leave him.'],
  ['narrator','An hour later, when you are far away, somebody pulls him out of the snow. He will limp for the rest of his life. It will be a long one.'],
  ['cedric_b','He smiled, brother. Why do ours never smile?']],
 dqkon_after:[
  ['narrator','He falls. The white cloak lies in the grass and moves a little in the wind.'],
  ['narrator','The crown knows him. It knows every road he has walked. One word, and he will walk for you.']],
 dqkon_keep:[
  ['rowan','Rise.'],
  ['narrator','He rises. He does not knock on doors any more. He stands in front of them.'],
  ['narrator','That night the candles in the valley go out, one after another. By morning you have stopped counting.']],
 dqkon_free:[
  ['rowan','Lift the cloak.'],
  ['narrator','Your knights lift it. There is nobody under it.'],
  ['cedric_b','Only a small notebook, brother. Bread, candles, boots. Every coin is written down. And one name on every page: “The people.”'],
  ['narrator','That night you count the lights in the valley. There are more of them than yesterday.']],
 botev_after:[
  ['narrator','One shot from the rocks, and the mountain is quiet. You reach out your hand, as you always do.'],
  ['elena','Rowan. Look at him first. Then decide.']],
 botev_keep:[
  ['rowan','Rise. I said, rise!'],
  ['narrator','He rises. He opens his mouth to sing, and only wind comes out.'],
  ['narrator','But every summer, on the second day of June, the whole valley stops and stands still for a minute. That is something you could not keep.']],
 botev_free:[
  ['narrator','You lower your hand. It is the first time.'],
  ['elena','He would not have come, Rowan. He does not belong to you.'],
  ['narrator','Every summer after that, on the second day of June, the whole valley stops and stands still for a minute. Nobody ordered it.']],
 b_guest_start:[
  ['narrator','A guest arrives at midnight. The guards forget to stop him. He is the only one in the kingdom who is not afraid of you.'],
  ['dracula','A king who does not let his dead go! I had to see this. I thought I was the only one.'],
  ['rowan','What do you want?'],
  ['dracula','Company. Come, there are rebels in your lower halls. Let us walk and talk, as old men do.']],
 b_guest_mid:[
  ['rowan','You wear no coat. Are you never cold?'],
  ['dracula','You feel the cold because you still expect it to be warm. Stop expecting. There. Better?'],
  ['elena','Rowan, do not learn this.']],
 b_guest_mid2:[
  ['dracula','I had a wife. She laughed at my moustache.'],
  ['rowan','What was her voice like?'],
  ['dracula','In a hundred years you will not remember hers either. It is a relief.']],
 guest_before:[
  ['dracula','And this small light that follows you everywhere. It is warm. I have not held anything warm for so long.'],
  ['elena','Rowan?'],
  ['dracula','Only for a moment. You have so many others.'],
  ['rowan','Take your hand away from her.']],
 guest_after:[
  ['dracula','There it is. You were cold for a year, and now you are burning. Good. Keep that. I could not.'],
  ['narrator','He bows to Elena, and there is only a cloud of bats, and then there is not even that.'],
  ['elena','You were afraid for me.'],
  ['rowan','Yes.'],
  ['elena','I had missed that.']],
 b_fire_start:[
  ['narrator','The ninth winter. One village has closed its gate, and a girl with a white banner stands on the wall. You have told your knights to burn it.'],
  ['cedric_b','We have lit it four times, brother. It goes out.'],
  ['rowan','Then I will go myself.']],
 b_fire_mid:[
  ['narrator','Everything around the village is on fire. Behind the wall people are singing, a little out of tune.'],
  ['elena','She is nineteen.']],
 joan_before:[
  ['joan','Good evening, Rowan. I was told that you would come. I was told that once you were kind.'],
  ['rowan','Who told you that? Your voices?'],
  ['joan','A man called Tomas, and an old nun. The voices only said that I should stand here.'],
  ['rowan','You cannot win. You know that.'],
  ['joan','I am not afraid. I am only sorry for you.']],
 joan_after:[
  ['narrator','She does not fall like the others. There is a light, and then there is only a banner in the snow. The crown says nothing. It does not know her name.'],
  ['narrator','A young man with red hair comes out of the gate. He looks at you, picks up the banner and folds it, the way you fold something you will need again.'],
  ['elena','That was Pip. He has grown so tall.'],
  ['rowan','I know who it was.']],
 end_door:[
  ['narrator','Before you can answer, the big doors open. It is not an army. They have left their weapons outside.'],
  ['narrator','A man with a limp, who once hid under a table. A man who sells onions. A girl with a book of poems, and she has her father’s eyes.'],
  ['tomas_b','You let us go. So we thought that somebody should come and do the same for you.'],
  ['pip_b','Nobody is going to take it from you, Rowan. We will just sit here until you are ready.'],
  ['narrator','It takes until morning. Then you put the crown on the floor, and you break it yourself.'],
  ['cedric_b','Feet apart. Look at that. You did not even chase the chicken.'],
  ['narrator','They go out into the light, Cedric first, and Elena is the last one. She is dancing. You stay on the steps, among the living, and somebody gives you bread.']],

 // ── The Rebel
 r_banner:[
  ['narrator','A torn white banner hangs on a wall that is black from fire. The stones behind it are clean.'],
  ['rowan','Grandmother said that a girl once stood here. She never told me how it ended.']],
 r_swords:[
  ['narrator','An old bridge. Two swords stand in the planks, one long and one short. Somebody keeps the rust off them.'],
  ['narrator','On the railing it says: “I am still waiting for a good morning.”']],

 // ── The Thousand and First
 l_chair_start:[
  ['narrator','You have lived this story more than once. Tonight you dream of the feast again, and this time the gate is open.'],
  ['elena','You are here. Which one are you? You have been so many.'],
  ['elena','My father owed the oath a thousand souls. Cedric was number one thousand. But one place more was laid, for the one who was late. It has been waiting for you in every life.'],
  ['narrator','The open doors in this hall lead to the lives you have lived. You may look inside.']],
 steward_before:[
  ['steward','Name? Ah. It does not matter. There is only one name left on the list.'],
  ['rowan','I did not come to stay.'],
  ['steward','Every guest says that at the door.']],
 steward_after:[
  ['steward','I have served this table since the first evening. Nobody ever asked me whether I wanted to sit down.'],
  ['rowan','Do you want to sit down?'],
  ['narrator','He puts down his list. He sits. After a while there is only a coat on a chair.']],
 l_hall_start:[
  ['narrator','A long hall with paintings. In every one of them is your face, and every one of them ended differently.'],
  ['rowan','They are breathing.']],
 l_hall_mid:[
  ['narrator','In one painting you are a boy, asleep, with one boot on. It is the only one in which you are smiling.']],
 v_king_before:[
  ['v_king','Forty-one years I ruled. I opened every window. Do you know how much work that is? Sit down in my place, just for a day.'],
  ['rowan','You are doing it well.'],
  ['v_king','I am doing it alone.']],
 v_king_after:[
  ['v_king','They loved me, you know. I was so busy being useful that I nearly did not notice.']],
 v_free_before:[
  ['v_free','I gave the crown away and walked. A little late, but I always came. Nobody ever came with me.'],
  ['rowan','You could have asked.'],
  ['v_free','So could you.']],
 v_free_after:[
  ['v_free','All right. At the next village I will stay for soup.']],
 v_black_before:[
  ['v_black','And I kept them. All of them. You are all disgusted with me, and every one of you has thought about it.'],
  ['rowan','Yes. Every night.'],
  ['v_black','Then come and be honest with me.']],
 v_black_after:[
  ['v_black','What did you do with all that love, when there was nobody to give it to?'],
  ['rowan','I got up late, and I went to help somebody.'],
  ['narrator','The paintings are quiet. At the end of the hall there is one empty frame.']],
 l_suit_start:[
  ['narrator','Behind the hall there is a small room, and in it stands a suit of armour. It was forged for you, for the evening of the feast. The boots are your size from back then.'],
  ['elena','It has grown with you. It was so sure that you would come.']],
 l_suit_mid:[
  ['elena','I do not think it is evil. It is only a place that nobody has taken.'],
  ['rowan','I have been fighting it my whole life. In every one of them.']],
 suit_before:[
  ['suit','You are late.'],
  ['rowan','Yes.'],
  ['suit','I kept your place.'],
  ['rowan','I know. I came to tell you that you can stop.']],
 suit_after:[
  ['narrator','It falls to pieces, and there is nothing inside. There never was. Only a small card with your name, written by hand.'],
  ['narrator','Behind it is the hall. The candles are burning. A thousand people are eating and laughing, and at the end of the table there is one empty chair.']],
 end_table:[
  ['cedric','There you are. You have flour on your face. Sit, before Osric eats your bread.'],
  ['narrator','You sit down. Cedric pours you something warm. Elena is humming. For a while nobody says anything important, and it is the best evening of your life.'],
  ['rowan','Can I stay? Only a little longer.'],
  ['cedric','No. But you came.'],
  ['narrator','You finish your cup. Then you get up, you walk along the whole table, and you open the windows, one after another, until it is morning.']],

 // ── The missions of the Prince
 m_children_start:[['pip_p','They wanted to find a falcon of their own. I may have told them where falcons live. I may have been wrong.'],['narrator','Find all five children. They are hiding where they think that nobody can see them.']],
 gruna_before:[['narrator','A troll with an apron. She is holding a very small shoe, and she is crying.'],['rowan','She was looking after them. She thinks I am taking them away.']],
 m_children_done:[['narrator','She stops when the smallest child takes her finger. It turns out that wolves had been following the children for two days, and that somebody had been following the wolves.'],['narrator','Since then there is a troll at the school every Thursday. Nobody is late on Thursdays.']],
 m_bats_start:[['narrator','The castle above the clouds is empty, but in the caves below something still dances the waltz.'],['rowan','Somebody should tell them that the ball is over.']],
 cloak_before:[['narrator','A black cloak hangs in the air. Nobody is wearing it. It bows.']],
 m_bats_done:[['narrator','The cloak falls, and out of it fly ordinary bats, a little embarrassed.'],['narrator','You take the cloak to the castle and lay it over the back of a chair, next to a plate that somebody turned upside down.']],
 m_tournament_start:[['musashi','I have invited everyone who ever lost to you. They were pleased. I did not expect that.'],['rowan','And who do you fight?'],['musashi','Whoever is still standing. I hope that it is you. I have bought rice.']],
 tour_rook:[['rook','I have an honest job now. Do not tell anyone. Also, I am still going to kick you.']],
 tour_vane:[['vane','No pay today, Your Highness. Strange feeling. I think I like it.']],
 tour_harrow:[['harrow','To the first round! Or the second. Which one of you is the prince?']],
 tour_musashi:[['musashi','Sixty-two fights. I lost one of them. It was the best morning I have had. Again, please.']],
 m_tournament_done:[['musashi','Two. I have now lost two.'],['narrator','You eat rice on the bridge, all five of you, with your legs over the water. Nobody says anything about goodbye.']],
 m_goose_start:[['finn_p','Your Highness, a tragedy. They have taken the statue. The bird. The prince. The, ah, work of art.'],['rowan','Maybe we could just leave it.'],['finn_p','The people love it. They rub its beak for luck.'],['narrator','Follow the stone feathers.']],
 goose_before:[['rook','You cannot have it back! My daughter loves it! She thinks it is a duck!']],
 m_goose_done:[['rowan','You have a daughter?'],['rook','She is four. She throws a dagger better than I do.'],['narrator','The statue comes home in a cart, with a small girl sitting on its back. The next day there is a second statue. It looks even less like you.']],
 m_letter_start:[['narrator','It is a short letter. You wrote it eleven times. You do not want to give it to anybody else.'],['rowan','Gorr has gone back to his forest. Perhaps he will let me through. Perhaps I am a duck.']],
 gorr2_before:[['gorr','She caught me when I fell, and I have not slept since! I want my old self back!'],['joan','Hello, Gorr. Hello, late one. Shall we?']],
 m_letter_done:[['narrator','Joan reads the letter twice. It says: “How did you know that it was the good voice?”'],['joan','You wrote it down. You walked three days with it. You already know.'],['narrator','Gorr carries water for the village now. He says that it is only until spring.']],
 end_prince_m:[['narrator','In the evening you sit on the castle steps. There is a troll in the school, a goose in the square, and rice on the table.'],['pip_p','Prince? Are you sad?'],['rowan','No. I was just thinking that he would have liked this.'],['pip_p','Who?'],['rowan','Sit down. It is a long story, and I come late in it.']],

 // ── The missions of the Black King
 m_names_start:[['narrator','The crown is broken, but your knights still walk the halls. They do not know where to go. Nobody ever told them who they are.'],['rowan','I knew all of their names once. I will find them again.']],
 names_before:[['narrator','The last one does not have a plate on his armour. He scratched it off himself. He looks at you, and he raises his sword, because it is all that he remembers.']],
 m_names_done:[['rowan','Bertram. Hugo. Osric, who is afraid of geese. Aldric, who taught my brother to swim.'],['narrator','You read until your voice is gone. With every name one suit of armour becomes only a suit of armour.']],
 m_table_start:[['tomas_b','It is a good table. I spent the worst hour of my life under it. I want to eat soup on it now.'],['rowan','I can carry the other end.'],['tomas_b','I know what you can carry. Just walk in front.']],
 table_before:[['tomas_b','He is not evil. He has nothing to put his soup on. But it is MY table.']],
 m_table_done:[['narrator','In the evening Tomas puts three plates on the table. One for himself, one for you, and one for a very large guest, who sits outside and reaches in through the window.'],['tomas_b','I have not forgiven you. Eat.']],
 m_forgive_start:[['narrator','This is the village that would not kneel. You come without a sword. Nobody has asked you to come.'],['narrator','Talk to them, if you like. Listen, if you can. The road out is on the right.']],
 m_forgive_done:[['narrator','Nobody has forgiven you. You did not really expect it.'],['narrator','But when you leave, somebody has put your boots by the fire, so that they are dry.']],
 m_grave_start:[['narrator','There is no grave on the mountain. Nobody knows the place, and that is why the whole mountain is one.'],['rowan','I know the place. I was there.'],['narrator','Pick five red flowers on the way.']],
 m_grave_done:[['narrator','You put the flowers down between two rocks. You wait. You have waited here once before, for something else.'],['rowan','You were right, poet. The ones who fell are the ones they sing about.'],['narrator','From the valley comes a song. You know all the words. You stand still until it is over.']],
 m_candle_start:[['narrator','There used to be a candle in every window here. Then you came, and people learned to sit in the dark.'],['rowan','I know which windows. I counted them every night.']],
 dark_before:[['narrator','Something large sits at the end of the street. It moved in when the lights went out. It thinks that you are its friend.']],
 m_candle_done:[['narrator','Six windows, six small lights. You are about to leave when a door opens a little.'],['narrator','A man who smells of onions gives you one more candle. “For the road,” he says. “Nobody walks alone in this valley.”']],
 end_black_m:[['narrator','You live in a small house at the edge of the valley. People say good morning. Some of them say it to you.'],['narrator','Every evening you put a candle in the window. Then you read the names, all of them, aloud. It takes until midnight.'],['pip_b','I overslept. Is there still soup?'],['rowan','There is always soup, Pip. Sit down.']],

 // ── The missions of the Rebel
 m_seed_start:[['narrator','It is the first spring in ten years, and nobody has any seeds. Grandmother remembers a ship.'],['rowan','Two hundred gardeners. They must have brought something to plant.']],
 frost_before:[['narrator','The snow in front of you opens its eyes. The winter does not want to leave its last field.']],
 m_seed_done:[['narrator','You plant them in one row behind eleven houses. Nothing happens. You sit beside them for four days.'],['narrator','On the fifth day the kuker cries so loudly that all the birds fly up. There is something green, and it is as big as a fingernail.']],
 m_mill_start:[['narrator','Every night the wheel turns. Every morning there is flour in front of the door, and nobody has ever seen the miller.'],['rowan','I like whoever it is. But somebody should tell him that it is over.']],
 miller_before:[['miller','Go away! It is winter! It is still winter, and people must eat! I will not open before spring!'],['rowan','It is spring.'],['miller','That is what a wolf would say!']],
 m_mill_done:[['narrator','You carry him to the window, and you open it. He looks at the river for a very long time.'],['miller','Ten years of flour. Who ate it?'],['rowan','I did. All of us did. We never knew whom to thank.']],
 m_birds_start:[['narrator','The birds have come back, and somebody is catching them. The forest was quiet for ten years. It will not be quiet again.']],
 songs_before:[['witch','They sing so beautifully when they cannot leave. Do you not think so, child?'],['rowan','I have heard that before. It was a king who said it.']],
 m_birds_done:[['narrator','Six cages, six open doors. Five birds are gone at once. The sixth one sits down on your head and stays until dinner.'],['rowan','So they are real. And they are so LOUD.']],
 m_wedding_start:[['kuker','Little ghost! She said YES! I asked her every spring! And there was no spring for ten years, so I had to wait!'],['rowan','And why do you need me and an axe?'],['kuker','Because between here and the church there are wolves. And her mother.']],
 mother_before:[['mother','Forty years he jumps around in a fur coat! And now he wants to jump into MY family!'],['kuker','Be careful, little ghost. This one the winter was afraid of.']],
 m_wedding_done:[['mother','He did not run away. Not from me, and not from the pan. Fine. He may come in. The bells stay outside.'],['narrator','They dance until morning. The bells do not stay outside.']],
 m_picture_start:[['edda_r','That picture on the wall, child. I painted it from memory. There are five colours missing. My eyes are too old to look for them.'],['rowan','I will bring them to you.'],['narrator','There is nobody to fight today. Take your time.']],
 m_picture_done:[['edda_r','Red from the poppies. Yellow from a stone. Blue, where did you find blue? And that is the green. Yes. That is it exactly.'],['narrator','She paints all evening. In the picture there is now a small figure in the grass, with a sword that it does not need.']],
 end_rebel_m:[['narrator','There are twelve houses in the village now. The kuker has built one, and it is crooked, and it is full of bells.'],['edda_r','Hang the sword back on the wall, child.'],['rowan','Is nobody allowed to touch it?'],['edda_r','Everybody is allowed. I just hope that nobody will need to.']]
});
Object.assign(NPCS,{
  edda_r:{name:'Grandmother',look:{skin:'#e6bd98',coat:'#6a5a70',trim:'#cfc4a8',hair:'#eee',hat:'hood',hatc:'#8a7a9a'},talk:['Take your time, child.']},
  f_widow:{name:'A widow',look:{skin:'#e6b48c',coat:'#2e2a34',trim:'#5a5460',hair:'#555',hat:'hood',hatc:'#2e2a34'},talk:['My husband stood at the gate that day. I do not want your sorry. I want you to know that he was called Petar.','Petar. Say it. Good. Now go on.']},
  f_baker:{name:'The baker',look:{skin:'#d9a27a',coat:'#c9b48a',trim:'#fff',hair:'#6a4a2a',beard:'#7a5a3a',hat:'cap',hatc:'#fff'},talk:['I sell bread to everyone. That is not forgiveness. That is a bakery.','Two coins. No, keep them. No. Two coins.']},
  f_boy:{name:'A boy with a stone',look:{skin:'#f0c8a0',coat:'#4a6a8a',trim:'#d9c48a',hair:'#8a5a34',small:true},talk:['I have been saving this stone for you since I was five.','I thought you would be bigger. I do not want to throw it any more. That makes me angry, too.']},
  f_old:{name:'An old man',look:{skin:'#e2bd98',coat:'#5a4a3a',trim:'#8a7a5a',hair:'#ddd',beard:'#eee'},talk:['You came without a sword. That took more courage than coming with one. It is still not enough.','The well has been broken since that winter. You could look at the well.']},
  f_girl:{name:'A girl with a cat',look:{skin:'#f0c8a0',coat:'#b5562a',trim:'#f0d9a0',hair:'#3a241a',small:true},gift:{potions:1},talk:['The cat likes you. Do not get any ideas. She likes everybody.','Will you come again tomorrow? The well is still broken.']},
  gate_prince:{name:'Pip, your advisor',look:NPCS.pip.look,gift:{potions:1},talk:['You left a warm place here, Prince. The falcon still sits on your chair. Go on, we will keep the soup warm.']},
  gate_black:{name:'Tomas',look:{...NPCS.tomas.look},gift:{potions:1},talk:['This is the life in which you frightened everybody. I hid under a table, and then I stood up. You can do that, too.']},
  gate_rebel:{name:'Grandmother',look:{skin:'#e6bd98',coat:'#6a5a70',trim:'#cfc4a8',hair:'#eee',hat:'hood',hatc:'#8a7a9a'},gift:{potions:1},talk:['Child or king, you are all too thin. Drink this. And when you have finished in there, open a window. It is stuffy.']}
});
