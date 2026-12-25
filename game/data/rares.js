'use strict';
// ───────── Rare gear: helmets, armour, gloves and boots ─────────
// Not stronger than the usual armour, but each piece changes how the hero fights. It is worn over the usual piece, which keeps its quality.
// slot: head, body, hands or feet. n, c / c2 (colours), d: what it does, how: where it comes from, ok(): when the hero gets it, story: one line
// keep: it is not put on by itself when it is found. The effects are in js/rares.js
const MAX_WEAR=2; // so many at the same time
const RARES={
  thorns:{slot:'head',n:'Crown of Thorns',c:'#a8764a',c2:'#c0303a',d:'Whoever hits you with his own hands is hurt too.',how:'Lord Harrow drops it',ok:()=>beat('harrow'),story:'He wore it to look like a king. It only made him angry.'},
  owl:{slot:'head',n:'Owl Hood',c:'#8a7252',c2:'#ffd24a',d:'You see hidden rooms and everything that lies in wait.',how:'The hidden room of the Cursed Forest',ok:()=>!!ME.rooms.forest,story:'It blinks when you do not look.'},
  last:{slot:'head',n:'The Last Helmet',c:'#9aa4b0',c2:'#e6c15a',d:'Once in every level it stops the blow that would end you.',how:'King Mordren drops it',ok:()=>beat('mordren'),story:'There were a hundred. This one came back.'},
  bells:{slot:'body',n:'Kuker’s Bells',c:'#7a5a3a',c2:'#e6c15a',d:'Rolling rings the bells. Everybody near is stunned.',how:'The Kuker leaves them after his dance',ok:()=>beat('kuker'),story:'Winter hates this sound.'},
  ravens:{slot:'body',n:'Coat of Ravens',c:'#2a2838',c2:'#6a78b0',d:'Every fourth hit sends out two ravens.',how:'Defeat Rook, the Thief King, a second time',ok:()=>beat('rook')>1,story:'He said he had stolen it. The ravens say he had not.'},
  glass:{slot:'body',keep:1,n:'Glass Mail',c:'#bfe6ff',c2:'#ffffff',d:'You strike twice as hard. So does everybody who hits you.',how:'Finish a level with a boss without being hit',ok:()=>ME.clean>0,story:'Made for somebody who never makes mistakes.'},
  thief:{slot:'hands',n:'Thief’s Fingers',c:'#4a3a5c',c2:'#ffd24a',d:'Your strikes shake gold out of living enemies.',how:'Captain Vane drops them',ok:()=>beat('vane'),story:'They are never quite where you left them.'},
  giant:{slot:'hands',n:'Giant’s Grip',c:'#8d8a94',c2:'#c98a4a',d:'A heavy strike (W) splits the ground in front of you.',how:'Defeat Grum, the Forest Troll, a second time',ok:()=>beat('troll')>1,story:'One glove. The other was too heavy to carry home.'},
  archer:{slot:'hands',n:'Archer’s Glove',c:'#4f8a4a',c2:'#d9c48a',d:'Every second arrow that hits comes back to you.',how:'The hidden room of the Frozen Pass',ok:()=>!!ME.rooms.pass,story:'He had one arrow left. He had it for eleven years.'},
  cloud:{slot:'feet',n:'Cloud Boots',c:'#dfeaf6',c2:'#8fb4e8',d:'You can jump once more in the air.',how:'The hidden room of the Dragon’s Lair',ok:()=>!!ME.rooms.lair,story:'The dragon could not catch whoever wore them.'},
  ember:{slot:'feet',n:'Ember Boots',c:'#5a2a20',c2:'#ff8a2a',d:'Rolling leaves fire behind you.',how:'Joan leaves them by the fire that would not burn',ok:()=>beat('joan'),story:'She did not need them any more.'},
  wolf:{slot:'feet',n:'Wolf Boots',c:'#8d8d95',c2:'#d8d2c4',d:'After every kill you run much faster for a while.',how:'Gorr, the Duke’s Hound, drops them',ok:()=>beat('gorr'),story:'They still pull a little towards the forest.'}
};
const SLOT_NAMES={head:'Helmets',body:'Armour',hands:'Gloves',feet:'Boots'};
