'use strict';
// ───────── Words of the fighters in the Arena ─────────
// a: what a fighter says first, b: what a fighter answers, t: how a fighter mocks (key H). Keep every line under 70 letters.
const SAY={
  boy:{a:'I beat a dragon. You are shorter.',b:'My brother hits harder than you talk.',t:['Is that all?','I learned this from chickens!']},
  prince:{a:'I would rather talk. But you brought a sword.',b:'Then let us be quick. I have a bridge to mend.',t:['After you. Please.','My falcon is bored.']},
  black:{a:'Kneel, or fall. It looks the same from here.',b:'A thousand said that before you.',t:['I have a whole winter.','Next.']},
  pip:{a:'I have one arrow for you. And forty more.',b:'You are standing exactly where I aim.',t:['Missed me!','I can do this with one eye shut!']},
  aurelia:{a:'I will pray for you. Afterwards.',b:'The light forgives. I am still learning.',t:['Not even a scratch.','Stand up straight.']},
  duke:{a:'Do you know what this armour costs?',b:'My lawyers will hear of this.',t:['Bow lower.','I have servants who hit harder.']},
  dqkon:{a:'Blink, and you will miss me.',b:'The lion was asleep. Was.',t:['Too slow!','Catch me on Sunday!']},
  witch:{a:'Do you hear it? It rings for you.',b:'What a pretty bell your head would make.',t:['Ding. Dong.','Hee hee hee!']},
  marta:{a:'Nobody leaves without paying.',b:'I have hit bigger men with smaller pans.',t:['Two for one today!','Your mother owes me for the eggs!']},
  hob:{a:'Bad steel. I can hear it from here.',b:'Hold still. I will fix your posture.',t:['Soup is hotter than you.','Bah.']},
  botev:{a:'Whoever falls for freedom does not die. You might.',b:'I write in the morning. In the evening I fight.',t:['That did not even rhyme!','Louder! The mountain cannot hear you!']},
  kuker:{a:'HOP!',b:'The bells do not like you.',t:['Hop! Hop! Hop!','BOO!']},
  joan:{a:'I was told that you would be here.',b:'I am not afraid. I was born for this.',t:['I have seen worse fires.','Get up. I always do.']},
  musashi:{a:'You have already lost. The rest is only walking.',b:'You talk with your shoulder. I see the strike coming.',t:['Breathe.','I arrived late, and still first.']},
  dracula:{a:'Come in, freely. Leaving is another matter.',b:'How rude. And so close to dinner.',t:['I have been dead longer than this.','Mind the carpet.']}
};
// Words for two who know each other: the first name speaks first
const PAIRS={
  'dracula|marta':['Is that a pan?','Come closer and see.'],
  'marta|hob':['You still owe me for the soup, Hob.','The soup owes me an apology.'],
  'boy|black':['I know that sword. I broke it.','In your story, perhaps.'],
  'prince|black':['You are who I would have been.','And you are who I could have spared.'],
  'boy|prince':['Did I really grow up to be so tidy?','Did I really hold a sword like that?'],
  'pip|black':['Let me win this time, my king.','You always say that. I never listen.'],
  'pip|prince':['I bet two sausages on me.','The falcon has already eaten them.'],
  'pip|marta':['I did not steal the apples!','I had not noticed yet. Now I have.'],
  'aurelia|black':['There is still a man in there.','He is not receiving guests.'],
  'aurelia|joan':['Your voices or mine, sister?','Ask them after the fight.'],
  'aurelia|dracula':['Dawn is coming, Count.','It always is. I bought thick curtains.'],
  'duke|prince':['That crown was measured for my head.','Your head has grown since then.'],
  'duke|botev':['Down on your knees, peasant!','We forgot how to do that, your grace.'],
  'dqkon|botev':['One of us must win for the blue side.','I only see the mountain, brother.'],
  'dqkon|musashi':['You are fast. For an old story.','You are loud. For a short one.'],
  'dqkon|kuker':['Even the stadium is quieter than you.','HOP! HOP! HOP!'],
  'witch|kuker':['Your bells are out of tune.','They are in tune with your fear.'],
  'witch|joan':['They burned my sisters too, girl.','Then why do you stand on that side?'],
  'marta|kuker':['Not in my shop, with those feet!','I dance where evil hides. Move the jars.'],
  'marta|duke':['The rich always ask for a discount.','I ask for the whole shop.'],
  'hob|musashi':['Who forged those two? They sing.','Nobody asks the man. Only the sword.'],
  'hob|black':['I would never have made that blade.','Nobody made it. It waited.'],
  'botev|dracula':['How many did you drink dry, Count?','How many did you lead uphill, poet?'],
  'botev|kuker':['Drive the winter out, old man!','First I will drive you home.'],
  'joan|musashi':['Do you pray before a fight?','I respect the gods. I do not ask them.'],
  'joan|dracula':['You smell of old candles.','And you of smoke, my dear.'],
  'musashi|dracula':['Four hundred years, and no hobby?','I collect guests. You are late.'],
  'musashi|prince':['Again. This time without thinking.','You said that sixty one times.'],
  'dracula|black':['Another lonely man in a large house.','Mine has better windows.'],
  'kuker|dracula':['OUT! OUT! OUT!','It is my castle. And who is your tailor?']
};
const SAME=['You are wearing my face.','It looks better on me.'];
