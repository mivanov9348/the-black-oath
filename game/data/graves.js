'use strict';
// ───────── The Gravedigger: what happened after a thousand years of nobody dying ─────────
// Open after the first finished story. What is special in these levels (graves that open, stones with names, new moves) is in js/graves.js
Object.assign(EN,{
  unburied:{hp:4,w:9,h:34,s:140,gold:5,like:'skel',blood:'bone',cols:['#d8ccb0','#8a7a5a','#5a4a34']},
  horseman:{hp:340,w:14,h:58,s:15000,gold:60,name:'THE HEADLESS HORSEMAN',duel:['dash','head','cut','leap','dash','head'],roar:'WHERE IS IT?',blood:'#3a2030'},
  spartacus:{hp:370,w:14,h:56,s:16000,gold:60,name:'SPARTACUS',duel:['cut','net','guard','leap','dash','net'],roar:'STAND UP!'},
  // he never hurries
  digger:{hp:440,w:15,h:66,s:28000,gold:0,slow:1.2,name:'THE GRAVEDIGGER',duel:['dig','clods','cut','call','dig','cut'],adds:['unburied'],blood:'#4a3826'}
});
Object.assign(ENEMY_NAMES,{unburied:'Unburied'});
const HEAD={flag:'head',title:'A HEAD IN A SACK',a:['Give it back','You get nothing for it. He will remember.','free','head_free'],b:['Keep it','One more heart. It goes on whispering.','keep','head_keep',p=>{p.maxH=Math.min(MAX_HEARTS+(p.vit||0),p.maxH+1);p.hearts=p.maxH}]};
const GRAVES=[
  makeStage({seed:607,n:7,den:.98,roster:{g:['unburied','unburied','skel'],a:['archer'],f:['garg'],h:['knight'],m:['wizard']},talks:[[.16,'g_graves'],[.55,'g_field_mid']],loot:['heart','heart','potion','purse'],best:['tri'],door:['loot',['charm','potion']],
    base:{id:'g_field',label:'THE GRAVEDIGGER, PART I',name:'A Thousand Small Hills',theme:'graves',graves:true,pace:1,bpace:1.04,hpx:1.7,bow:'fbow',roam:['unburied','skel'],start:'g_field_start',bosses:[{t:'horseman',before:'horseman_before',after:'horseman_after',choice:HEAD}]}}),
  makeStage({seed:613,n:7,den:1,roster:{g:['guard','unburied','guard'],a:['archer','hunter'],f:['garg'],h:['guard'],m:['hunter']},talks:[[.12,'g_doors'],[.5,'g_town_mid']],loot:['heart','heart','potion','potion'],best:['tri'],door:['loot',['heart','purse']],
    base:{id:'g_town',label:'THE GRAVEDIGGER, PART II',name:'The Town That Was Measured',theme:'measured',graves:true,pace:1.03,bpace:1.05,hpx:1.8,bow:'fbow',roam:['unburied','guard'],start:'g_town_start',bosses:[{t:'spartacus',before:'spartacus_before',after:'spartacus_after'}]}}),
  makeStage({seed:631,n:7,den:1,roster:{g:['unburied','knight','drowned'],a:['archer','hunter'],f:['garg'],h:['knight'],m:['priest']},talks:[[.14,'g_stones'],[.6,'g_row_mid']],loot:['heart','heart','potion','potion'],best:['tri','fbow'],door:['loot',['life','potion']],
    base:{id:'g_row',label:'THE GRAVEDIGGER, PART III',name:'The Last Row',theme:'lastrow',graves:true,stones:true,pace:1.06,bpace:1.04,hpx:1.9,bow:'fbow',roam:['unburied','skel'],start:'g_row_start',ending:['finish','bury','shovel'],
      bosses:[{t:'digger',before:'digger_before',after:'digger_after',help:()=>G.flags.head==='free'?['horseman']:['spartacus']}]}})
];
Object.assign(TALK,{
 g_field_start:[
  ['narrator','For a very long time nobody in this kingdom died. Then the oath broke, and they all did, in one single night.'],
  ['narrator','Somebody had to bury them. He started that same night, and he has not stopped since.'],
  ['rowan','So many hills. I thought that this was a field.'],
  ['narrator','Somewhere in front of you a shovel goes into the ground. Slowly. It never misses a beat.']],
 g_graves:[
  ['narrator','The ground under your boots has been dug many times. When it cracks, somebody has just opened it from below.'],
  ['rowan','Then I will not stand in one place.']],
 g_field_mid:[
  ['narrator','Some of the hills are very fresh, and there is nobody in them. On the first stone stands the name of a baker. You had breakfast at his place yesterday.'],
  ['rowan','He digs ahead.']],
 horseman_before:[
  ['horseman','Stand still. Let me feel your face.'],
  ['rowan','It is mine.'],
  ['horseman','They all say that. He buried me in two places. He said that it was an accident. Three hundred nights I have been looking for the other place.']],
 horseman_after:[
  ['narrator','He sits down on a stone. Beside it lies an old sack, tied with a good knot. Something in it is humming.'],
  ['rowan','I think that this is for you.']],
 head_free:[
  ['horseman','Oh. There I am. I look terrible.'],
  ['rowan','A little earth behind the ears.'],
  ['horseman','You could have asked for something. I will not forget it. Now that I have something to remember with.']],
 head_keep:[
  ['narrator','You put the sack over your shoulder. It is warm, and it whispers useful things to you.'],
  ['horseman','Did you see anything?'],
  ['rowan','No. Nothing.'],
  ['narrator','He gets up and goes on searching, in the wrong direction.']],
 g_town_start:[
  ['narrator','Beside every house in this town there is an open grave. They are very neat. Every one has exactly the right length.'],
  ['narrator','People step around them on the way to the market. One of them hangs his washing over his.'],
  ['rowan','He was here with a measuring tape, and nobody asked him why.']],
 g_doors:[
  ['narrator','On a door hangs a piece of paper: “Tuesday. Please be punctual.”'],
  ['rowan','And the guards make sure that they are.']],
 g_town_mid:[
  ['narrator','A small girl sits on the edge of a very small grave. She has planted onions in it.'],
  ['rowan','That is the best idea I have seen today.']],
 spartacus_before:[
  ['spartacus','Another one with a sword who wants me to lie down.'],
  ['rowan','I do not want anybody to lie down.'],
  ['spartacus','Six thousand of my people stood along one road, and nobody buried a single one. Now a man with a shovel comes and says: your turn. No. We are standing.'],
  ['spartacus','Show me on which side you stand!']],
 spartacus_after:[
  ['spartacus','You fall down like the others. But you get up faster.'],
  ['rowan','I have had practice.'],
  ['spartacus','He never asked them for their names, you know. He only asked how tall they were. Go and tell him one name. Any name. See what he does.']],
 g_row_start:[
  ['narrator','The last row. Here the hills are so close to each other that you walk on somebody all the time.'],
  ['rowan','Sorry. Excuse me. Sorry.'],
  ['narrator','The shovel is very near now. It has not become faster because of you.']],
 g_stones:[
  ['narrator','You know the names on these stones. He writes them down before you do.'],
  ['rowan','He has made every single one himself. Look how straight they are.']],
 g_row_mid:[
  ['narrator','One grave is open. A lantern stands beside it. On the stone is your name, and behind it a date. The date is today.'],
  ['rowan','He has even left me some room for my boots.']],
 digger_before:[
  ['digger','I have already dug yours.'],
  ['rowan','I have seen it. It is very well made.'],
  ['digger','One night, ten thousand. I was alone. I was too slow, and they lay in the rain. That will not happen to me again. Now I dig first.'],
  ['rowan','They are still alive!'],
  ['digger','Yes. It is always so close. Stand straight, please. I have to measure.']],
 digger_after:[
  ['digger','That was... my back. A moment.'],
  ['rowan','What was the name of the first one whom you buried?'],
  ['narrator','He leans on the shovel for a long time.'],
  ['digger','Anna. She was my wife. I had to hurry. I did not say anything. There were so many others waiting.']],
 end_finish:[
  ['rowan','How many are still lying outside?'],
  ['digger','Forty-one.'],
  ['narrator','You take the second shovel. You ask for every name, and you say it aloud. It takes until Thursday.'],
  ['narrator','At the last one it is Anna’s turn once more. This time he does say something. You go for a walk, because it is none of your business.'],
  ['digger','The empty ones... what do I do with them?'],
  ['rowan','I know a girl who plants onions.']],
 end_bury:[
  ['narrator','You help him to the open grave. It has your name on it, and it is a little too short for him.'],
  ['digger','It is well made.'],
  ['rowan','Yes. You said it yourself.'],
  ['narrator','You fill it up. You work quickly, because it is getting dark. You do not say anything.'],
  ['narrator','People thank you and give you gold. For years they walk past a stone with your name, and nobody can explain who lies there.']],
 end_shovel:[
  ['rowan','You are tired. Give it to me. Only until everybody lies where he should.'],
  ['digger','It is heavier than it looks.'],
  ['rowan','No. It is not.'],
  ['narrator','You are good at it. You are quicker than he was, and you never forget anybody. In the spring you buy yourself a measuring tape.'],
  ['narrator','You only want to be prepared.']]
});
