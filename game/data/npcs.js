'use strict';
// ───────── People you can talk to ─────────
// look: skin, coat, trim, hair, hat ('hood','cap','straw','helm',none), beard, small, stall (colour of a market stall)
// talk: one text per visit, the last one repeats
// service: 'shop' (needs wares), 'dice', 'cups', 'letters'
// gift: given once, e.g. {potions:1, gold:20}
const MARTA={skin:'#e8b98f',coat:'#8a3f5c',trim:'#e6c15a',hair:'#5b3420',hat:'cap',stall:'#b8434a'};
const WREN={skin:'#d9a47c',coat:'#6b4a2e',trim:'#c9a86a',hair:'#3a241a',stall:'#7a5a34'};
const NPCS={
  edda:{name:'Grandmother Edda',look:{skin:'#e6bd98',coat:'#5a5470',trim:'#cfc4a8',hair:'#ddd',hat:'hood',hatc:'#7a6a8a'},gift:{potions:1},
    talk:['Going out in that shirt? Listen, child. Q for a quick strike, Up to jump, and press U to drink this when it hurts.','If something is behind you, press the arrow and strike. You turn and hit at once. Your brother taught me that.']},
  wren:{name:'Wren the Armourer',look:WREN,service:'shop',wares:['head1','hands1','body2','feet1','head2','hands2'],
    talk:['You came through that forest in a shirt? I admire you, and I am a little worried about you.','Head, chest, hands and feet. Dress them all, and you will look like a knight.']},
  wren2:{name:'Wren the Armourer',look:WREN,service:'shop',wares:['head2','body2','hands2','feet2','body3','head3'],
    talk:['Better already! That dent there, was it the Black Knight? I am sorry. I heard.','Iron keeps you alive. Steel keeps you handsome.']},
  wren3:{name:'Wren the Armourer',look:WREN,service:'shop',wares:['head3','body3','hands3','feet3'],
    talk:['My best work. I made it for the king’s guard, before they stopped needing armour.','Go on. Come back with scratches on it.']},
  pip:{name:'Pip',look:{skin:'#f0c8a0',coat:'#5a7d3a',trim:'#d9c48a',hair:'#c9762e',small:true},
    talk:['Are you a real knight? Knights with shields only fear a heavy strike. That is W! I saw it from up a tree.','If a dragon ever roars at you, duck. Ctrl. My grandma ducked and she is ninety.','And jump twice if you want to reach high places. People hide letters up there!'],gift:{gold:15}},
  marta:{name:'Marta the Merchant',look:MARTA,service:'shop',wares:['arrows','potion','heart','tri','life'],
    talk:['Swords are free on the battlefield, dear. Everything else is sold here.','Back again? Good. Living customers are my favourite kind.']},
  marta2:{name:'Marta the Merchant',look:MARTA,service:'shop',wares:['arrows','potion','heart','tri','fbow','life'],
    talk:['I go where the coins go, and the coins go where you go. Fire Bows today!','Buy something warm. The pass eats people.']},
  marta3:{name:'Marta the Merchant',look:MARTA,service:'shop',wares:['arrows','potion','heart','fbow','life'],
    talk:['Last shop before the end of the world. Prices stay the same. I am not a monster.','Win tomorrow, dear. You are half of my income.']},
  hob:{name:'Hob the Smith',look:{skin:'#c98d62',coat:'#5b4636',trim:'#2f2620',hair:'#999',beard:'#aaa',stall:'#4a5560'},service:'shop',wares:['sharpen','iron','axe'],
    talk:['That is a sword? I have eaten soup with sharper things. Give it here.','Bring gold and I will bring sparks.']},
  brenna:{name:'Brenna the Smith',look:{skin:'#d9a27a',coat:'#7a4a2a',trim:'#e07a3a',hair:'#8a2f1c',stall:'#4a5560'},service:'shop',wares:['sharpen','axe','frost'],
    talk:['Hob is my father. He taught me everything, except how to be cheap.','That is Cedric’s blade, is it not? He was always polite to the smiths.']},
  agnes:{name:'Sister Agnes',look:{skin:'#eac3a0',coat:'#e8e4da',trim:'#6a87a8',hat:'hood',hatc:'#e8e4da'},gift:{potions:1},
    talk:['The village down the road has gone under water. Take this potion, and press U when it hurts.','I pray for the knights every evening. Even for the ones who are trying to eat us.']},
  finn:{name:'Finn One-Eye',look:{skin:'#d8a078',coat:'#3f3a5c',trim:'#a8792c',hair:'#222',hat:'cap',hatc:'#2a2638',eyepatch:true,stall:'#5c4a7a'},service:'dice',
    talk:['Bones, friend? Three dice, one second chance. I only cheat at cards.','Ah, my favourite knight. Sit down, sit down.']},
  silvia:{name:'Silvia the Fox',look:{skin:'#e6b48c',coat:'#b5562a',trim:'#f0d9a0',hair:'#d2691e',stall:'#c9762e'},service:'cups',
    talk:['One pea, three cups, two honest hands. Follow the pea and double your coins.','Quick eyes last time. My hands will be quicker now.']},
  aldous:{name:'Aldous the Chronicler',look:{skin:'#e2bd98',coat:'#2f4858',trim:'#c9c2a8',hair:'#ddd',beard:'#eee'},service:'letters',
    talk:['I collect the last words of the kingdom. For every letter you find, I pay in gold.','Letters are always in high places. Nobody writes the truth on the ground.']},
  tomas:{name:'Tomas the Deserter',look:{skin:'#d5a57e',coat:'#66707f',trim:'#4b5361',hair:'#4a3626',hat:'helm'},gift:{lives:1},
    talk:['I was at the feast too. I hid under a table when they knelt. Take this candle. You deserve it more than I do.','Up in the pass there are riders without horses. They charge in a straight line. Jump over them.']},
  pip_roof:{name:'Pip',look:{skin:'#f0c8a0',coat:'#5a7d3a',trim:'#d9c48a',hair:'#c9762e',small:true},gift:{potions:1,gold:10},
    talk:['I followed you! And then the water came. I found this, you take it. I am fine up here. Very fine.','Go on! I am guarding the roof.']},
  hermit:{name:'The Hermit',look:{skin:'#c9a484',coat:'#4d3b30',trim:'#6b5648',hair:'#bbb',beard:'#ccc',hat:'hood',hatc:'#4d3b30'},gift:{potions:2},
    talk:['Eleven years I have lived under this dragon. It snores. When it is tired it must land. That is when you strike.','You are standing in my kitchen.']},
  ysolde:{name:'Ysolde the Nurse',look:{skin:'#e0b592',coat:'#6a4a6e',trim:'#d9c9e0',hair:'#ddd',hat:'hood',hatc:'#54405a'},gift:{gold:40},
    talk:['I rocked Elena in her cradle. If you see her, tell her that the windows are open. She will understand.','He was a good father once. That is the awful part of it.']},
  pip_end:{name:'Pip',look:{skin:'#f0c8a0',coat:'#5a7d3a',trim:'#d9c48a',hair:'#c9762e',small:true},
    talk:['When I grow up I want to be late to things, just like you.','Go get him!']}
};
