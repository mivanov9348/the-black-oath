'use strict';
// ───────── The second life: what happens after the crown is broken, or worn ─────────
// makeStage (js/gen.js) builds each level from hand-made pieces. Change the seed to get another layout.
// hpx: health of enemies compared with the first story
const SWORN={g:['rebel','rebel','wolf','sworn'],a:['xbow'],f:['garg'],h:['ogre','sworn'],m:['xbow']};
const PRINCE=[
 makeStage({seed:11,n:7,den:.9,roster:SWORN,talks:[[.45,'p_road_mid']],loot:['heart','purse','heart','potion'],best:['tri','feet3'],door:['loot',['heart','purse','potion']],
  base:{id:'p_road',label:'THE PRINCE, PART I',name:'The King’s Road',theme:'dawn',pace:.92,bpace:1,hpx:1.35,bow:'tri',roam:['rebel','wolf'],start:'p_road_start',bosses:[{t:'harrow',before:'harrow_before',after:'harrow_after'}]}}),
 {id:'p_town',label:'A SAFE PLACE',name:'Crossroads, One Year Later',theme:'town',town:true,len:1750,start:'p_town_start',ground:[[0,1900]],plats:[],
  npcs:[['pip_p',210],['marta_p',420],['brenna_p',640],['agnes_p',850],['finn_p',1060],['wren_p',1280],['aldous_p',1480]]},
 makeStage({seed:27,n:8,den:.95,roster:{g:['rebel','thief','rebel','sworn'],a:['xbow'],f:['garg'],h:['ogre','sworn'],m:['wizard']},talks:[[.5,'p_harbour_mid']],loot:['heart','heart','purse','potion'],best:['fbow','hands3'],door:['dice'],
  base:{id:'p_harbour',label:'THE PRINCE, PART II',name:'The Village Above Water',theme:'village',pace:1,bpace:1.06,hpx:1.7,bow:'fbow',roam:['rebel','thief'],start:'p_harbour_start',bosses:[{t:'vane',before:'vane_before',after:'vane_after'}]}}),
 makeStage({seed:42,n:8,den:1,roster:{g:['sworn','rebel','lancer'],a:['xbow'],f:['garg'],h:['ogre','sworn'],m:['wizard']},talks:[[.5,'p_keep_mid']],loot:['heart','heart','potion','potion'],best:['tri','head3','fbow'],door:['loot',['life','heart','potion']],
  base:{id:'p_keep',label:'THE PRINCE, PART III',name:'The Duke’s Keep',theme:'castle',pace:1.08,bpace:1.14,hpx:2,bow:'fbow',roam:['rebel','sworn'],start:'p_keep_start',ending:['king','free'],bosses:[{t:'duke',before:'duke_before',after:'duke_after'}]}})
];
const BLACK=[
 makeStage({seed:58,n:7,den:.9,roster:{g:['militia','militia','wolf','guard'],a:['hunter'],f:['garg'],h:['guard'],m:['hunter']},talks:[[.45,'b_march_mid']],loot:['heart','purse','heart','potion'],best:['tri','feet3'],door:['curse'],
  base:{id:'b_march',label:'THE BLACK KING, PART I',name:'The Village That Would Not Kneel',theme:'village',pace:.92,bpace:1,hpx:1.35,bow:'tri',roam:['militia','wolf'],start:'b_march_start',bosses:[{t:'tomas_b',before:'tomas_before',after:'tomas_after'}]}}),
 {id:'b_town',label:'NOBODY FEELS SAFE',name:'Crossroads, With Shutters Closed',theme:'town',town:true,len:1500,start:'b_town_start',ground:[[0,1700]],plats:[],
  npcs:[['pip_b0',210],['marta_b',440],['hob_b',690],['silvia_b',930],['aldous_b',1180]]},
 makeStage({seed:73,n:8,den:.95,roster:{g:['guard','militia','lancer'],a:['hunter'],f:['garg'],h:['guard'],m:['priest']},talks:[[.5,'b_abbey_mid']],loot:['heart','heart','purse','potion'],best:['fbow','hands3'],door:['loot',['charm','potion']],
  base:{id:'b_abbey',label:'THE BLACK KING, PART II',name:'The White Abbey',theme:'ice',ice:true,pace:1,bpace:1.06,hpx:1.7,bow:'fbow',roam:['militia','wolf'],start:'b_abbey_start',bosses:[{t:'aurelia',before:'aurelia_before',after:'aurelia_after'}]}}),
 makeStage({seed:84,n:7,den:.95,roster:{g:['militia','militia','guard'],a:['hunter'],f:['garg'],h:['guard'],m:['hunter']},talks:[[.5,'b_road_mid']],loot:['heart','heart','potion','purse'],best:['tri','head3'],door:['loot',['heart','potion']],
  base:{id:'b_road',label:'THE BLACK KING, PART III',name:'A Candle in Every Window',theme:'home',pace:1.04,bpace:1.08,hpx:1.85,bow:'fbow',roam:['militia','wolf'],start:'b_road_start',bosses:[{t:'dqkon',before:'dqkon_before',after:'dqkon_after'}]}}),
 makeStage({seed:90,n:7,den:1,roster:{g:['militia','guard','militia'],a:['hunter'],f:['garg'],h:['guard'],m:['hunter']},talks:[[.5,'b_river_mid']],loot:['heart','heart','potion','purse'],best:['fbow','body3'],door:['loot',['heart','potion']],
  base:{id:'b_river',label:'THE BLACK KING, PART IV',name:'The Ship on the River',theme:'dawn',pace:1.06,bpace:1.1,hpx:1.92,bow:'fbow',roam:['militia','wolf'],start:'b_river_start',bosses:[{t:'botev',before:'botev_before',after:'botev_after'}]}}),
 makeStage({seed:96,n:8,den:1,roster:{g:['militia','guard','lancer'],a:['hunter'],f:['garg'],h:['guard'],m:['priest']},talks:[[.5,'b_throne_mid']],loot:['heart','heart','potion','potion'],best:['tri','head3','fbow'],door:['curse'],
  base:{id:'b_throne',label:'THE BLACK KING, PART V',name:'Ten Winters Later',theme:'throne',pace:1.08,bpace:1.14,hpx:2,bow:'fbow',roam:['militia','guard'],start:'b_throne_start',ending:['mercy','eternal'],bosses:[{t:'pip_b',before:'pip_before',after:'pip_after'}]}})
];
// The third life: a child against the king that the player used to be
const REBEL=[
 makeStage({seed:131,n:7,den:.85,roster:{g:['skel','wolf','skel','rat'],a:['archer'],f:['garg'],h:['knight'],m:['archer']},talks:[[.45,'r_home_mid']],loot:['heart','purse','heart','potion'],best:['m2','body2'],door:['loot',['heart','purse','potion']],
  base:{id:'r_home',label:'THE REBEL, PART I',name:'Eleven Houses in the Snow',theme:'ice',pace:.8,bpace:.9,hpx:.8,bow:'bow',roam:['skel','wolf'],start:'r_home_start',bosses:[{t:'kuker',before:'kuker_before',after:'kuker_after',give:'m3'}]}}),
 {id:'r_town',label:'UNDER THE FLOOR',name:'The Market That Does Not Exist',theme:'town',town:true,len:1600,start:'r_town_start',ground:[[0,1800]],plats:[],
  npcs:[['kuker_r',210],['marta_r',440],['brenna_r',670],['wren_r',900],['finn_r',1120],['aldous_r',1330]]},
 makeStage({seed:147,n:8,den:.95,roster:{g:['skel','drowned','knight','wolf'],a:['archer'],f:['garg'],h:['knight','ogre'],m:['wizard']},talks:[[.5,'r_road_mid']],loot:['heart','heart','purse','potion'],best:['m5','head2','tri'],door:['loot',['charm','potion']],
  base:{id:'r_road',label:'THE REBEL, PART II',name:'The Road Without Birds',theme:'village',pace:.95,bpace:1,hpx:1.2,bow:'tri',roam:['skel','drowned'],start:'r_road_start',bosses:[{t:'pip_k',before:'pip_k_before',after:'pip_k_after',give:'m7'}]}}),
 makeStage({seed:163,n:8,den:1,roster:{g:['knight','lancer','skel'],a:['archer'],f:['garg'],h:['ogre','knight'],m:['wizard']},talks:[[.5,'r_throne_mid']],loot:['heart','heart','potion','potion'],best:['fbow','head3','body3'],door:['loot',['life','heart','potion']],
  base:{id:'r_throne',label:'THE REBEL, PART III',name:'The Longest Winter',theme:'throne',pace:1.05,bpace:1.08,hpx:1.75,bow:'fbow',roam:['skel','knight'],start:'r_throne_start',ending:['open','guard'],bosses:[{t:'you',before:'you_before',after:'you_after'}]}})
];
Object.assign(TALK,{
 // ── The Rebel. {king} is the name of the Black King from the life before
 r_home_start:[
  ['narrator','A village of eleven houses. It has been winter here for longer than you have been alive. There is a rusty sword on the wall. Nobody is allowed to touch it.'],
  ['rowan','Grandmother, what is the green in this picture?'],
  ['narrator','She looks at it for a long time. “That is grass,” she says. “We used to have it. Before King {king}.”'],
  ['narrator','That night you take the sword down from the wall.']],
 r_home_mid:[
  ['rowan','Bells. Somebody is ringing bells in the forest, and it is not a church.'],
  ['narrator','On every tree hangs a strip of red cloth. The wolves walk around them.']],
 kuker_before:[
  ['kuker','HOP! Go home, little ghost! I scare away the winter! Ten years I dance, and it is still here!'],
  ['rowan','I am not a ghost. I am going to the castle.'],
  ['kuker','Everybody who goes to the castle comes back as a ghost! So first I scare YOU. If you are still standing after that, we will talk!']],
 kuker_after:[
  ['kuker','Ha! Ha ha! Still standing! The winter should be afraid of you, not of me!'],
  ['rowan','Then come with me.'],
  ['kuker','These bells are heavy and my knees are old. But take the axe. And listen: you cannot hit a winter. You have to find who is holding on to it.']],
 r_town_start:[
  ['narrator','Under the crossroads there is a cellar, and under the cellar there is a market. Here people speak softly and laugh even more softly.'],
  ['kuker','Psst! Little ghost! Buy boots! Winter bites the feet first!']],
 r_road_start:[
  ['narrator','The road to the castle. There are footprints in the snow, all of them going one way.'],
  ['rowan','No birds. I always thought birds were something from fairy tales.']],
 r_road_mid:[
  ['narrator','Somebody has scratched words into a milestone: “Feet apart. Look at the shoulder, not at the blade.” Under it is a small drawing of a tree.'],
  ['rowan','Whoever wrote this was teaching somebody.']],
 pip_k_before:[
  ['pip_k','Halt. None shall... oh. That is my sword. I left that sword in a village once.'],
  ['rowan','Who are you?'],
  ['pip_k','I came to stop him. I was late. Now I stand by the door. Please, do not be nice to me. Hit me properly.']],
 pip_k_after:[
  ['pip_k','That was properly. Thank you. I can feel my hands again.'],
  ['pip_k','He was my hero, you know. He taught me to fight. He is not evil. He is only somebody who could not say goodbye.'],
  ['rowan','What should I do?'],
  ['pip_k','What I did not manage. Take the Sword of Dawn. It is lighter than it looks.']],
 r_throne_start:[
  ['narrator','The castle. All the clocks have stopped, and all the windows are closed with boards.'],
  ['elena','A child. A living child. Oh, please walk softly. He counts everyone who comes in.']],
 r_throne_mid:[
  ['elena','I counted the winters for him, as I promised. I stopped when I ran out of numbers.'],
  ['rowan','Why do you stay with him?'],
  ['elena','I do not stay. I am kept.']],
 you_before:[
  ['you','A rusty sword. A village of eleven houses. I know this story. It used to be mine.'],
  ['rowan','You are King {king}. You are the reason why I have never seen grass.'],
  ['you','I kept everyone I love. Every single one. Do you know what that costs?'],
  ['rowan','Yes. We are the ones who pay for it.']],
 you_after:[
  ['you','You fight as I did. Before all this. I had forgotten how it feels to be afraid of losing.'],
  ['narrator','The crown rolls across the floor and stops at your feet. It whispers. It knows your grandmother’s name.'],
  ['elena','{king}. Look at me. It is time.']],
 end_open:[
  ['narrator','You step over the crown. You go to the window and pull the boards off, one after another. It takes until morning.'],
  ['you','Do not. If the sun comes in, they will all go.'],
  ['rowan','I know. I will sit here with you while they do.'],
  ['elena','It was a long feast, {king}. Come, dance the last one with me.'],
  ['narrator','In the morning two suits of armour stand empty by the door, one of them small. The snow drips from the roof. Outside there is something green.'],
  ['rowan','Grass. She was right. It really is that colour.']],
 end_guard:[
  ['rowan','Somebody has to keep it safe. I will wear it only until spring. Then everyone can go.'],
  ['narrator','The crown fits. Crowns always fit.'],
  ['elena','That is what he said, too.'],
  ['narrator','In a village of eleven houses a grandmother sets two plates on the table. In the evening somebody knocks. It is you, in black armour. You have come to take her where nobody ever leaves.']],
 // ── The Prince
 p_road_start:[
  ['narrator','One spring later. The castle stands empty, and the people asked the boy with the rusty sword to look after it. They call him Prince Rowan.'],
  ['pip_p','Prince! Prince! Lord Harrow is marching on the crossroads! He says a throne without a king is a door without a lock!'],
  ['rowan','I never asked for the door, Pip.'],
  ['narrator','Pip whistles. A falcon lands on your shoulder. From now on it hunts beside you.']],
 p_road_mid:[
  ['rowan','These are living men. No curse, no dragon. They simply want what is not theirs.'],
  ['rowan','I think I liked the skeletons better.']],
 harrow_before:[
  ['harrow','So this is the famous prince. I expected somebody taller.'],
  ['rowan','Go home, Harrow. People have only just started to sleep at night.'],
  ['harrow','And who gave you the right to command me? A dead girl and a broken hat?']],
 harrow_after:[
  ['harrow','Enough! I yield. I was paid, boy. We were all paid.'],
  ['rowan','By whom?'],
  ['harrow','Duke Varric. He does not want the castle. He wants what is lying under it. Pieces of iron.'],
  ['rowan','The crown.']],
 p_town_start:[
  ['narrator','The market has a roof now, and a school, and a statue of you that looks more like a goose.'],
  ['narrator','People wave. Merchants take a quarter off the price for their prince.']],
 p_harbour_start:[
  ['narrator','The water has gone back to the sea. The village dries its walls in the sun, and strangers dig in its cellars.'],
  ['rowan','Captain Vane and his crows. They dig wherever the old king ever set foot.']],
 p_harbour_mid:[
  ['rowan','The bell is still here. Somebody has planted flowers inside it.'],
  ['narrator','For a moment the air smells of honey cakes.']],
 vane_before:[
  ['vane','Careful with that sword, Your Highness. I fight for money, so I have practised a lot more than you.'],
  ['rowan','What has the duke promised you?'],
  ['vane','A piece of the crown for every captain. He says it lets you keep the people you love.']],
 vane_after:[
  ['vane','My little boy died of the fever. Same winter as the princess. You would have done it too.'],
  ['rowan','I nearly did. I stood there with it in my hands.'],
  ['vane','Then hurry. Varric already has five pieces out of six.']],
 p_keep_start:[
  ['rowan','The fortress again. Same yard, same walls. Cedric always let me win the last round here.'],
  ['narrator','Far above, a hammer strikes iron. Somebody is putting a crown back together.']],
 p_keep_mid:[
  ['narrator','In the snow of the yard there are two pairs of old footprints, one large and one small. They have never melted.'],
  ['rowan','Feet apart. Do not chase the chicken. I remember.']],
 duke_before:[
  ['duke','Look at it, my prince. Five pieces, and it already whispers. It says it knows you.'],
  ['rowan','It says that to everyone.'],
  ['duke','An army that never dies. A kingdom that never mourns. And you BROKE it, for a goodbye!']],
 duke_after:[
  ['duke','It is... so quiet without it. How do you stand it?'],
  ['rowan','You get used to it. Then one day you hear birds.'],
  ['narrator','The pieces go into the smith’s fire, all six of them. By evening there is only a small, ordinary lump of iron.'],
  ['narrator','The people have gathered in the yard. They have made a new crown out of brass and wheat. They look at you.']],
 end_king:[
  ['rowan','All right. But the doors stay open, and nobody kneels.'],
  ['narrator','King Rowan rules for forty-one years. He is late to nearly every meeting.'],
  ['narrator','On his desk lies a small lump of iron, to keep the letters from blowing away. The windows are always open, and there is music.']],
 end_free:[
  ['rowan','You do not need a prince. You needed one bad year to end, and it has.'],
  ['narrator','The brass crown becomes a very good soup ladle. The village elders take turns to rule and to complain.'],
  ['narrator','A man with a falcon walks the roads. When something howls in the woods, he usually comes. A little late, but he comes.']],

 // ── The Black King
 b_march_start:[
  ['narrator','The first winter of the Black King. The dead do not argue, do not eat, and never leave.'],
  ['cedric_b','Brother. One village refuses to kneel. Somebody there has been handing out swords.'],
  ['rowan','Then we will ask them again. Politely.'],
  ['elena','You used to say please, Rowan. I miss that.'],
  ['narrator','The crown lends you its strength. When your rage is not full, Y takes a heart instead. The fallen give their hearts back.']],
 b_march_mid:[
  ['elena','They are bakers and fishermen. You told me that once, do you remember?'],
  ['rowan','I remember everything. The crown does not let me forget.']],
 tomas_before:[
  ['tomas_b','I hid under a table when Mordren made them kneel. I have been ashamed of that table ever since.'],
  ['rowan','You gave me a candle once, Tomas. Step aside.'],
  ['tomas_b','I gave it to a boy who was going to save his brother. Have you seen him?']],
 tomas_after:[
  ['tomas_b','Ha. This time... I stood up.'],
  ['narrator','You wait for him to rise again and join the others. He does not. He never swore anything.'],
  ['cedric_b','He smiled, brother. Why do ours never smile?']],
 b_town_start:[
  ['narrator','The lanterns go out one by one as you come closer. Somewhere a child is told to be very quiet.'],
  ['narrator','They will sell to you. They are too afraid not to. But fear has its price.']],
 b_abbey_start:[
  ['narrator','The White Abbey rings its bells for the living, every morning, so that the king can hear them.'],
  ['elena','Sister Agnes is in there. She prays for you every evening. Still.'],
  ['rowan','Then she should have picked a different king to anger.']],
 b_abbey_mid:[
  ['rowan','I am cold, Elena. I have a cloak and a fire in every hall, and I am cold.'],
  ['elena','I know. That is how it starts.']],
 aurelia_before:[
  ['aurelia','No further, Black King. Behind this door are forty orphans and one very stubborn nun.'],
  ['rowan','I do not want the children. I want the bells to stop.'],
  ['aurelia','They stop when you do.']],
 aurelia_after:[
  ['aurelia','Go in, then. Look at them. Tell them why.'],
  ['narrator','You open the door. Forty children look at you. The smallest one holds out a piece of bread.'],
  ['narrator','You close the door again, very gently. The bells keep ringing. You never come back.']],
 b_road_start:[
  ['narrator','The third winter. Somebody walks from village to village at night, and behind him every window keeps a candle burning.'],
  ['cedric_b','They call him the Dqkon. He knocks, he talks, he leaves. In the morning nobody is afraid any more.'],
  ['rowan','One man?'],
  ['cedric_b','One man, brother. And a hundred doors that swear they never saw him.']],
 b_road_mid:[
  ['elena','He was a monk once. He cut off his long hair and left, so that other people could be free.'],
  ['rowan','They have a king. What more do they want?'],
  ['elena','Not to have one.']],
 dqkon_before:[
  ['dqkon','You have been looking for me a long time, Your Majesty. You rode past me twice. I was selling onions.'],
  ['rowan','What do they pay you for this?'],
  ['dqkon','Nothing. If I win, everyone wins. If I lose, I lose only myself.'],
  ['rowan','Kneel, and you will live forever.'],
  ['dqkon','Keep your forever. Time is in us, and we are in time.']],
 dqkon_after:[
  ['narrator','He falls. Your knights lift the white cloak out of the grass. There is nobody under it.'],
  ['cedric_b','Only a small notebook, brother. Bread, candles, boots. Every coin is written down.'],
  ['rowan','And the names? Who helped him?'],
  ['cedric_b','There is one name on every page. “The people.”'],
  ['narrator','That night you count the lights in the valley. There are more of them than yesterday.']],
 b_river_start:[
  ['narrator','A steamship comes down the great river. Two hundred gardeners are on board, with rakes and seed boxes. In the seed boxes there are rifles.'],
  ['cedric_b','They took the ship without spilling a drop, brother. Then they kissed the ground and walked into the mountains. They were singing.'],
  ['rowan','Who leads them?'],
  ['cedric_b','A poet.']],
 b_river_mid:[
  ['elena','He has a wife and a little daughter. He wrote to them from the ship. He asked them to forgive him.'],
  ['rowan','He could have stayed at home.'],
  ['elena','He read about the candles in the windows. After that he could not.']],
 botev_before:[
  ['botev','So this is the king who keeps his dead. I bury mine, and then I sing about them.'],
  ['rowan','Your songs will die with you, poet.'],
  ['botev','Whoever falls in the fight for freedom does not die. The earth weeps for him, and the sky, and the wild beasts.'],
  ['rowan','I can really do that. Nobody I keep ever dies.'],
  ['botev','Nobody you keep ever lives. Brothers! Down from the mountain!']],
 botev_after:[
  ['narrator','One shot from the rocks, and the mountain is quiet. You wait for him to get up again. You reach out your hand, as you always do.'],
  ['rowan','Rise. I said, rise!'],
  ['elena','He will not come, Rowan. He does not belong to you.'],
  ['narrator','Every summer after that, on the second day of June, the whole valley stops and stands still for a minute. Nobody ordered it.']],
 b_throne_start:[
  ['narrator','Ten winters later. You have not left the throne room for a long time.'],
  ['cedric_b','There are living soldiers at the gate, brother. A young knight leads them. They say he overslept, and came anyway.'],
  ['elena','Late to the feast. Oh, Rowan. You know how this story goes.']],
 b_throne_mid:[
  ['elena','I learned to dance here. Do you know that nobody has danced since?'],
  ['rowan','I kept everyone. I kept every single one of you.'],
  ['elena','Yes. You kept us.']],
 pip_before:[
  ['pip_b','You gave me the idea, you know. Knights with shields only fear a heavy strike. I saw it from up a tree.'],
  ['rowan','Pip? You were so small.'],
  ['pip_b','You were my hero. So I am going to do for you what you did for the others. Feet apart, Rowan.']],
 pip_after:[
  ['pip_b','I cannot... beat you. But I will get up again. I will always get up again.'],
  ['narrator','The crown whispers that he would make a fine knight. That he would never have to leave.'],
  ['cedric_b','Little brother. Let him win the last round.'],
  ['narrator','You take off the crown. It has never been so heavy.']],
 end_mercy:[
  ['rowan','Here. You came all this way. Do not wear it, Pip. Break it.'],
  ['narrator','It takes him three tries, with a rusty sword.'],
  ['cedric_b','There you are. I can see you properly now.'],
  ['elena','Thank you for coming late, rather than never.'],
  ['narrator','They walk out into the snow together, two brothers and a girl who hums. Pip leaves the windows open.']],
 end_eternal:[
  ['rowan','No. Nobody leaves.'],
  ['narrator','The crown goes back on. A new suit of armour takes its place by the door. It is a little smaller than the others.'],
  ['elena','I will count the years for you, Rowan. Somebody should.'],
  ['narrator','Far away, in a village of eleven houses, a child takes a rusty sword down from the wall.']],
 // ── When a new story begins after a finished one
 next_life:[['narrator','Years pass, and people tell stories by the fire. The last one was about a hero who {page}. This is another one.']]
});
const L_=k=>NPCS[k].look;
Object.assign(NPCS,{
  kuker_r:{name:'The Kuker',look:{skin:'#c98d62',coat:'#6b5a48',trim:'#b3202c',hair:'#4a3a2c',beard:'#6a5a4a',hat:'hood',hatc:'#8a7a62'},gift:{potions:1},talk:['The mask is drying by the fire. Without it I am only Stoyan. Do not tell anyone.','The dead knights hide behind shields. Scare the shield away with a heavy strike!']},
  marta_r:{name:'Young Marta',look:{...MARTA,hair:'#8a5a34'},service:'shop',wares:['arrows','potion','heart','tri','life'],talk:['Grandmother Marta sold things to that king. I sell things against him. The prices are the same.','She left me one rule: never lend money to a man with an eyepatch.']},
  brenna_r:{name:'Old Brenna',look:{...L_('brenna'),hair:'#c9c9c9'},service:'shop',wares:['sharpen','fbow'],talk:['I sharpened his sword when he was a boy. I have been sorry about it ever since. Give me yours.','Quietly, with the hammer. They listen at night.']},
  wren_r:{name:'Wren the Armourer',look:WREN,service:'shop',wares:['head2','body2','hands2','feet2','body3'],talk:['Children’s sizes. I never wanted to make children’s sizes.','Stand still. The last one who stood here was also in a hurry.']},
  finn_r:{name:'Finn Two-Patches',look:L_('finn'),service:'dice',talk:['I cannot see the dice any more. I ask the other player, and I trust them. Bones?','My grandfather had one patch. We are getting better.']},
  aldous_r:{name:'Aldous the Chronicler',look:L_('aldous'),talk:['I am very old, and I have only one page left. Please make it a good one.','I wrote down how he became king. He cried. Nobody ever asks me about that part.']},
  pip_p:{name:'Pip',look:L_('pip'),gift:{potions:1},talk:['I am your royal advisor now. Advice number one: the falcon likes sausages.','Rebels on foot run straight at you. Let them come, then strike!']},
  marta_p:{name:'Marta the Merchant',look:MARTA,service:'shop',wares:['arrows','potion','heart','fbow','life'],talk:['A quarter off for the prince. Do not tell the prince that I raised the prices first.','Living customers! Hundreds of them! I could cry.']},
  brenna_p:{name:'Brenna the Smith',look:L_('brenna'),service:'shop',wares:['sharpen','tri'],talk:['When you find those crown pieces, bring them to my fire. I have waited a year to hit that thing.','The Sword of Dawn holds its edge well. Let me make it hold better.']},
  agnes_p:{name:'Sister Agnes',look:L_('agnes'),gift:{potions:1,gold:30},talk:['I still pray every evening. Now it is mostly thank you.','Forty orphans live in the abbey now. They all want falcons. This is your fault.']},
  finn_p:{name:'Finn One-Eye',look:L_('finn'),service:'dice',talk:['Your Highness! Bones? I promise to lose politely.','The statue does look like a goose, I am sorry.']},
  wren_p:{name:'Wren the Armourer',look:WREN,service:'shop',wares:['head3','body3','hands3','feet3'],talk:['From a shirt to this. I tell everyone I dressed the prince.','Any scratches? Good. That means it works.']},
  aldous_p:{name:'Aldous the Chronicler',look:L_('aldous'),service:'letters',talk:['I am writing your chronicle. How do you spell “heroically late”?','History is only gossip with better paper.']},
  pip_b0:{name:'Pip',look:L_('pip'),talk:['You said you were going to bring him home. Is this home?','I am not afraid of you. My knees are, but I am not.']},
  marta_b:{name:'Marta the Merchant',look:MARTA,service:'shop',wares:['arrows','potion','heart','fbow','life'],talk:['Coins are coins, Your Majesty. Please do not touch the children.','I had more customers when they were breathing.']},
  hob_b:{name:'Hob the Smith',look:L_('hob'),service:'shop',wares:['sharpen','head3','body3','hands3','feet3'],talk:['Brenna has gone to the abbey. I stayed. I am too old to run. Give it here.','Black iron. It drinks the light, that blade.']},
  silvia_b:{name:'Silvia the Fox',look:L_('silvia'),service:'cups',talk:['A king who plays with cups. Fine. My hands are shaking, so it may even be fair.','You could simply take my gold. Why do you play? Oh. You are lonely.']},
  aldous_b:{name:'Aldous the Chronicler',look:L_('aldous'),service:'letters',talk:['I write everything down. Even this. Especially this.','Every black king began with somebody he loved. I have a shelf full of them.']},
  finn_cellar:{name:'Finn One-Eye',look:{...L_('finn'),stall:undefined},service:'dice',talk:['Shh. I owe money to somebody upstairs. Bones?','Still here? The house never closes.']},
  marta_t:{name:'Marta the Merchant',look:MARTA,service:'shop',wares:['arrows','potion','heart','tri','fbow'],talk:['Even in a dream somebody has to run the shop, dear.']},
  brenna_t:{name:'Brenna the Smith',look:L_('brenna'),service:'shop',wares:['sharpen','iron','axe','frost'],talk:['Every time you come here you carry something else. I like that.']},
  wren_t:{name:'Wren the Armourer',look:WREN,service:'shop',wares:['head2','body2','hands2','feet2','body3'],talk:['Trousers and courage. We can do better than that.']},
  silvia_t:{name:'Silvia the Fox',look:L_('silvia'),service:'cups',talk:['Follow the pea. It is the only honest thing in this place.']},
  finn_t:{name:'Finn One-Eye',look:L_('finn'),service:'dice',talk:['If this is your nightmare, why am I in it? Bones?']}
});
