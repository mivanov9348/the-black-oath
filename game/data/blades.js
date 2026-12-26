'use strict';
// ───────── Rare and legendary blades ─────────
// The steel of the hero (SW in data/items.js) decides how hard he hits. A blade decides what happens when he hits.
// n: name, c / c2: colours, shape: see drawBlade, leg: legendary, d: what it does, how: where it comes from, ok(): when the hero gets it, story: one line
// The effects are in js/blades.js
const BLADES={
  bell:{n:'Tollkeeper',c:'#e6c15a',c2:'#8a6a2a',shape:'broad',d:'A parry rings. Everybody near is stunned.',how:'The Bell Witch drops it',ok:()=>beat('witch'),story:'It counts the hours nobody wants to know.'},
  frost:{n:'Winterbite',c:'#8fdcff',c2:'#3a8ac0',shape:'crystal',d:'The third hit freezes. The next one shatters the ice.',how:'The wyvern of the Frozen Pass drops it',ok:()=>beat('wyvern'),story:'It was never forged. It was found.'},
  ember:{n:'Emberheart',c:'#ff9a3d',c2:'#c03a1a',shape:'wave',d:'Enemies burn, and the fire jumps to others.',how:'The dragon drops it',ok:()=>beat('dragon'),story:'Still warm. Always warm.'},
  gold:{n:'The Beggar King',c:'#ffe08a',c2:'#b8862a',shape:'curve',d:'The fallen drop twice as much gold.',how:'The hidden room of the Drowned Village',ok:()=>!!ME.rooms.village,story:'He had one coin and spent it on this.'},
  moon:{n:'Moonsliver',c:'#dfe8ff',c2:'#6a78b0',shape:'curve',d:'Every fifth hit sends out a blade of light.',how:'The hidden room of the Fortress of the Dead',ok:()=>!!ME.rooms.fortress,story:'Sharp on the nights when the sky is dark.'},
  storm:{n:'Stormcaller',c:'#b8a8ff',c2:'#5a48c0',shape:'saw',d:'Every third hit throws lightning at two more enemies.',how:'Free five captives',ok:()=>ME.saved>=5,story:'A gift from five people who were not forgotten.'},
  wind:{n:'Galewing',c:'#bff0d8',c2:'#4a9a80',shape:'thin',d:'A dive (Down + Q in the air) lifts everybody around you.',how:'Musashi leaves it on the bridge',ok:()=>beat('musashi'),story:'He said it was too loud for him.'},
  blood:{n:'The Red Guest',c:'#e2485a',c2:'#7a1424',shape:'thin',d:'Every eighth kill gives a heart back. You have one heart less.',how:'The Count drops it',ok:()=>beat('dracula'),story:'It is polite. It asks before it drinks.'},
  venom:{n:'Adder',c:'#9fe06a',c2:'#4a7a2a',shape:'wave',d:'Poison: enemies slow down and lose strength.',how:'Reach floor 3 of the Trials',ok:()=>meta.floor>=3,story:'Two small marks near the hilt. Do not touch them.'},
  dawn:{n:'Oath of Dawn',leg:1,c:'#fff0b0',c2:'#e6a83a',shape:'broad',d:'With two hearts or less you strike 60% harder.',how:'Find all six letters and finish the first story',ok:()=>meta.letters>=6&&(meta.endings.break||meta.endings.crown),story:'For whoever is late, but comes.'},
  echo:{n:'Cedric’s Echo',leg:1,c:'#cfe4f4',c2:'#6a87a8',shape:'broad',d:'After every heavy strike your brother strikes too.',how:'Finish two different stories',ok:()=>Object.keys(ME.fin).length>=2,story:'You are never alone in a fight. You never were.'},
  star:{n:'Fallen Star',leg:1,c:'#ffd0f0',c2:'#b04a9a',shape:'crystal',d:'A dive calls a star down from the sky.',how:'Finish all five missions of one hero on the Notice Board',ok:()=>['prince','black','rebel'].some(h=>meta.missions&&meta.missions['end_'+h]),story:'Somebody wished for a hero. This came down.'},
  hunger:{n:'The Thousandth Night',leg:1,c:'#8a7aa8',c2:'#2a2038',shape:'saw',d:'Every kill makes you 3% stronger, up to 60%. One hit ends it.',how:'Win the Trials of the Oath',ok:()=>career.trialWins>0,story:'It has seen every dream of the king.'},
  nobody:{n:'Nobody’s Name',leg:1,c:'#eef4ff',c2:'#8a9ac0',shape:'thin',d:'While nobody walks beside you, you strike 45% harder.',how:'Let them all rest at the end of “The Names on the Wall”',ok:()=>!!ME.tree,story:'There is room for a name on it. Leave it empty.'},
  flail:{n:'The Late Guest',c:'#b8bcc8',c2:'#6a5a4a',shape:'flail',d:'Shields do not help against it. It goes around them.',how:'Win 50 stars',ok:()=>starSum()>=50,story:'It always arrives a moment after the hand.'},
  spade:{n:'The Last Shovel',leg:1,c:'#a8aeb8',c2:'#8a6a40',shape:'spade',d:'Whoever falls leaves a small grave, and it bursts.',how:'Take the shovel at the end of “The Gravedigger”, or beat him twice',ok:()=>!!ME.dug.shovel||beat('digger')>1,story:'The handle is worn where his hand was. Yours fits.'},
  tooth:{n:'Azhdrak’s Tooth',leg:1,c:'#ffb45a',c2:'#6a2a1a',shape:'fang',d:'A thrust (E) breathes fire.',how:'Defeat the dragon a second time',ok:()=>beat('dragon')>1,story:'He has more. He was almost proud of you.'}
};
// What the hero can become. A point for every level, a skill at level 5, 10, 15, 20, 25 and 30
const GROWTH={
  str:{n:'Strength',d:'Every point: 3% more damage',c:'#e2785a'},
  vit:{n:'Vitality',d:'Every third point: one more heart',c:'#e8374a'},
  agi:{n:'Agility',d:'Every point: faster feet, and you can roll again sooner',c:'#7fd069'}
};
const PERKS={
  roll2:{n:'Twice Around',d:'You can roll two times in a row.'},
  dive:{n:'Falling Star',d:'A dive hits 40% harder and shakes more ground.'},
  calm:{n:'Calm Hand',d:'Much more time for a parry.'},
  quiver:{n:'Full Quiver',d:'Your arrows grow back.'},
  thirst:{n:'Red Harvest',d:'Every twelfth kill gives a heart back.'},
  rage:{n:'Hot Blood',d:'Rage fills 50% faster.'},
  iron:{n:'Iron Skin',d:'One more grey heart in every level.'},
  last:{n:'One More Breath',d:'Once in every level you survive the last blow.'},
  gold:{n:'Good Manners',d:'Everything costs 20% less.'},
  leader:{n:'Leader',d:'Your companion lasts longer and hits harder.'}
};
// Companions for hire. hp: hearts, price: gold, need: must be freed from captivity first
const MATES={
  sword:{n:'Swordsman',d:'Fights beside you.',hp:6,price:60,c:'#cdd6e0'},
  bow:{n:'Bowman',d:'Shoots from behind you. Fragile.',hp:4,price:70,c:'#d9c48a'},
  shield:{n:'Shieldbearer',d:'Stops arrows and draws the enemies away from you.',hp:10,price:90,c:'#8fb4e8',need:1},
  heal:{n:'Healer',d:'Does not fight. Gives you a heart now and then.',hp:4,price:110,c:'#9dff8a',need:1}
};
const MATE_NAMES=['Tom','Alric','Bess','Corin','Dunstan','Edith','Fenn','Gregor','Hilda','Ivo','Joss','Kester','Lena','Milo','Nell','Osric','Petra','Quill','Rolf','Sable','Tilda','Ulf','Vera','Walt','Yana','Zeno','Bram','Clem','Dara','Emeric'];
