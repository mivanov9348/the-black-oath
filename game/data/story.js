'use strict';
// ───────── Dialogues, letters and endings ─────────
// A dialogue is a list of [speaker, text]. Speakers and their portraits are in CAST (js/ui.js) or NPCS.
// 'narrator' has no portrait.
const TALK={
 home_start:[
  ['narrator','Ashford. Eleven houses, one well, and a boy who owns a shirt, a pair of trousers and a dagger for cutting cheese.'],
  ['narrator','His brother Cedric is a knight. Tonight all knights are at the castle, for the winter feast of King Mordren.'],
  ['rowan','He promised to send me a proper invitation. I should at least polish father’s sword.'],
  ['narrator','But the wall above the fireplace is empty. Muddy boots have walked out through the back door.']],
 home_mid:[
  ['rowan','Rats and thieves on the same night. The whole valley is running away from something.'],
  ['rowan','That is my father’s scabbard on the road. I am getting closer.']],
 rook_before:[
  ['rook','Look at that. A child with a cheese knife.'],
  ['rowan','That is my father’s sword. Please give it back.'],
  ['rook','He says please! Boy, the castle has gone mad. Tonight everyone takes what they can carry.']],
 rook_after:[
  ['rook','Fine! Take it! It is rusty anyway.'],
  ['rook','You want a real monster? Go to the castle. The knights knelt down, and what stood up again was not them.'],
  ['rowan','Cedric is at the castle.'],
  ['narrator','You received your father’s Rusty Sword.']],

 forest_start:[
  ['narrator','On the night of the winter feast, every knight of the realm knelt before King Mordren and swore the Black Oath.'],
  ['narrator','By dawn, not one of them was human.'],
  ['rowan','I was late. I ran all night with my father’s sword, and the gates were shut when I came.'],
  ['rowan','My brother Cedric was inside that hall.'],
  ['rowan','One rusty sword against a kingdom of monsters. Hold on, brother. I am coming.']],
 grum_before:[
  ['grum','Little... knight. Grum kept this forest. Grum kept it GREEN.'],
  ['rowan','Then let me pass, old guardian. I am not your enemy.'],
  ['grum','Voice in head says crush. Voice never stops. Voice says CRUSH!']],
 grum_after:[
  ['grum','Quiet. It is... quiet now. Thank you, little knight.'],
  ['grum','Voice came from the castle. But under the voice, a girl is crying. Grum heard her.'],
  ['rowan','A girl? In Mordren’s castle?'],
  ['narrator','The old troll closes his eyes, and for the first time in months a bird sings in the forest.']],

 market_start:[
  ['narrator','Beyond the trees, lanterns. People. Someone is frying onions.'],
  ['rowan','A market, here? I should look around while I have coins in my purse.'],
  ['narrator','Walk up to people and press Enter to talk. Leave town on the right.']],

 village_start:[
  ['rowan','The water is up to the rooftops. Did nobody ring the alarm?'],
  ['elena','She rang it. She rang it until they drowned.'],
  ['rowan','Who is there?'],
  ['elena','Someone who is sorry.']],
 village_mid:[
  ['elena','You are kind to the dead. You do not laugh when they fall.'],
  ['rowan','They were bakers and fishermen. Tell me your name, spirit.'],
  ['elena','Elena. Please do not ask me the rest of it yet.']],
 witch_before:[
  ['witch','Ding, dong. Another soul for the king to count.'],
  ['rowan','You were the bell ringer. You were supposed to warn them!'],
  ['witch','I did warn them, boy. I told them all to kneel.']],
 witch_after:[
  ['witch','The bell has stopped. Now I can hear them. All of them. Oh, forgive me...'],
  ['elena','She used to give me honey cakes. It was my father who made her ring.'],
  ['rowan','Your father? Elena, who is your father?'],
  ['elena','Keep walking, Rowan. Please. Your brother is close.']],

 fortress_start:[
  ['rowan','The fortress. This is where they all knelt.'],
  ['elena','The one who holds the gate does not sleep. He walks the walls and says a name, over and over.'],
  ['rowan','What name?'],
  ['elena','Yours.']],
 fortress_mid:[
  ['rowan','Cedric taught me to fight in this yard. He always let me win the last round.'],
  ['elena','Then remember that round, Rowan. You will need it.']],
 black_before:[
  ['black','None shall pass. By oath. By blood. None shall... Rowan?'],
  ['rowan','Cedric! It is me. Take off that helmet and come home!'],
  ['black','I cannot. The oath moves my hand. Do not hold back, little brother. PLEASE.']],
 black_after:[
  ['cedric','There you are. I can see you properly now. You got tall.'],
  ['rowan','I can carry you. There is a healer at the crossroads...'],
  ['cedric','No. Listen. The king did not do this for power. He did it for her. Ask the girl.'],
  ['cedric','Take my sword. That thing of father’s belongs over a fireplace.'],
  ['cedric','This time I did not let you win.'],
  ['narrator','You received Cedric’s Sword.']],

 camp_start:[
  ['narrator','Those who escaped the fortress have put up tents at the foot of the mountains.'],
  ['rowan','He is gone, Elena. And you knew.'],
  ['elena','Yes. Rest here tonight. On the mountain I will tell you everything.']],

 pass_start:[
  ['elena','I promised you the truth. Mordren is my father. Two winters ago I had a fever, and I died.'],
  ['rowan','You are the princess.'],
  ['elena','He climbed this mountain and begged a dragon to bring me back. The price was the soul of every knight he had.'],
  ['rowan','And you?'],
  ['elena','I am what he got for it. Not alive. Not gone. Just here.']],
 pass_mid:[
  ['elena','If the oath breaks, I break with it. You should know that before you go further.'],
  ['rowan','There has to be another way.'],
  ['elena','That is what my father said.']],
 wyvern_before:[
  ['narrator','The wind stops. High above, ice cracks like a breaking bell.'],
  ['elena','Skadra, the dragon’s daughter. She guards the way to him.'],
  ['rowan','Everyone on this mountain is guarding somebody.']],
 wyvern_after:[
  ['rowan','The way down into the mountain is open.'],
  ['elena','It is warm down there. I can almost remember what warm was like.']],

 lair_start:[
  ['azhdrak','I smell iron, and grief. The king smelled just like that.'],
  ['rowan','I have come to end your bargain, dragon!'],
  ['azhdrak','Then come closer, little one. Bargains are ended in person.']],
 dragon_before:[
  ['azhdrak','I took nothing. He offered. Men always offer me other people.'],
  ['rowan','My brother was one of those people.'],
  ['azhdrak','Then he was well spent. Show me what is left of the family.']],
 dragon_after:[
  ['azhdrak','Foolish boy. I only wrote the oath. I do not hold it.'],
  ['rowan','Then who does?'],
  ['azhdrak','The one who cannot let go. Kill me a hundred times, and still... he... holds it.'],
  ['elena','Father. It was always him. Rowan, it has to end in the throne room.']],

 hearth_start:[
  ['narrator','One house still has a fire burning, within sight of the castle. Everyone you met on the road is here.'],
  ['rowan','You should all be running the other way.'],
  ['narrator','Nobody moves. Somebody hands you a bowl of soup.']],

 throne_start:[
  ['rowan','Ash on every wall. This was a feast hall once.'],
  ['elena','I learned to dance here. Go straight ahead. He will be on the throne. He never leaves it.']],
 mordren_before:[
  ['mordren','You are the boy who came late to the feast. I kept a place for you.'],
  ['rowan','She does not want this, Mordren. Have you even asked her?'],
  ['mordren','I am her FATHER. I would burn ten kingdoms to hear her laugh once more.'],
  ['elena','I have not laughed since, father.']],
 mordren_after:[
  ['mordren','No... I will not bury her twice. OATH! Take what is left of me!'],
  ['narrator','The crown cracks. Every shadow in the hall stands up at once.'],
  ['elena','That is not my father any more. That is the oath itself!']],
 shade_after:[
  ['mordren','Elena? I can see you. You look tired, little star.'],
  ['elena','I am tired, father. Let me sleep.'],
  ['narrator','The Black Oath lies on the steps: a cracked iron crown, still whispering.'],
  ['elena','Whoever holds it decides, Rowan. Break it, and we are all free. Wear it, and nobody has to leave. Not me. Not even Cedric.']],

 end_break:[
  ['rowan','He would never forgive me if I kept him here. Goodbye, Cedric.'],
  ['narrator','The crown breaks like thin ice.'],
  ['elena','Oh. There it is. I remember now. Warm.'],
  ['narrator','All over the kingdom, empty armour falls to the ground, and tired men and women walk home as light.'],
  ['narrator','In the morning a young knight hangs a rusty sword over a fireplace. The sun rises. Nobody is late.']],
 end_crown:[
  ['rowan','I came all this way to bring him home. I will not leave without him.'],
  ['elena','Rowan, no. That is what my father said.'],
  ['narrator','The crown is cold for only a moment.'],
  ['narrator','In the yard below, a suit of black armour stands up and says a name.'],
  ['narrator','All hail Rowan, the Black King. Somewhere, a squire arrives late to a feast.']],
 secret:[
  ['narrator','Six letters, read in order, tell one more story. It is twelve years earlier, in a yard full of snow.'],
  ['cedric','Again! Feet apart. You swing like you are chasing a chicken.'],
  ['rowan','You are bigger! It is not fair!'],
  ['cedric','It never will be. So listen. If I ever turn into someone you do not know, you come and get me. Deal?'],
  ['rowan','Deal. And you will let me win the last round?'],
  ['cedric','Every time, little brother.']]
};

// Hidden letters: one in each chapter. Finding all of them unlocks the 'secret' scene after the ending.
const LETTERS={
  l1:{t:'Letter of a forester',x:'The troll carried my lost daughter home last spring. He even picked her flowers. Today he did not know me. If you must fight him, please do it quickly.'},
  l2:{t:'Letter of a baker',x:'The bell has been ringing for three days. The water is on the second step. My wife says we should kneel as we are told. I say bread first, then kneeling.'},
  l3:{t:'Letter of Sir Cedric',x:'Rowan, if you were late again, then for once I thank God for it. Do not come here. I know you will. So keep your feet apart, and do not chase the chicken.'},
  l4:{t:'Letter of the royal physician',x:'The princess died at midnight. The king asked me to say that she was only sleeping. I said it. It is the worst thing I have ever done.'},
  l5:{t:'Letter of King Mordren',x:'The beast asks for a thousand souls. A thousand! I counted my knights twice to be sure. God help me, I was relieved that there were enough.'},
  l6:{t:'Letter of Princess Elena',x:'Father, when I am gone, please open the windows and let the musicians play. I do not want a quiet house. I love you. Do not do anything silly.'}
};
