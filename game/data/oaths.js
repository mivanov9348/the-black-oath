'use strict';
// ───────── Your oath: what the own hero does with a full bar of rage (Y) ─────────
// The player chooses one of them when he makes the hero, and changes it in the camp whenever he likes.
// start: every hero has it. Otherwise ok(): when it is learned, how: shown until then. d: what it does, y: the short text in the Arena
// boss: the move of the reflection in the House of Mirrors, who fights with the oath of the hero. What they do is in js/oaths.js
const OATHS={
  fires:{n:'Two Fires',c:'#ffb04a',start:1,d:'Two waves of fire run through everybody, one to each side.',y:'Two waves of fire',boss:'wave',story:'The first thing Cedric ever taught you. Badly.'},
  breath:{n:'Second Breath',c:'#9dff8a',start:1,d:'Two hearts come back, and everybody near is thrown away from you.',y:'Two hearts back, and everybody near flies away',boss:'breath',story:'Stand up. Once more. You are good at this.'},
  arrows:{n:'Arrow Storm',c:'#d9c48a',start:1,d:'It rains burning arrows on the whole field.',y:'It rains arrows',boss:'rain',story:'Pip says it was his idea.'},
  earth:{n:'Earthbreaker',c:'#c98a4a',d:'The ground shakes. Everybody who stands on it is stunned.',y:'The ground shakes, everyone is stunned',boss:'spikes',how:'Reach level 5',ok:()=>ME.lv>=5,story:'The mountain moved a little. It apologised.'},
  light:{n:'Holy Light',c:'#ffe9a0',d:'For a few seconds nothing can hurt you, and light flies out of you.',y:'Holy light, nothing can hurt you for a while',boss:'guard',how:'Reach level 10',ok:()=>ME.lv>=10,story:'Aurelia prayed for years. You just asked nicely.'},
  shadow:{n:'Shadow Step',c:'#b8a8ff',d:'You vanish and strike up to five enemies from behind.',y:'Vanishes and strikes from behind',boss:'fade',how:'Reach level 15',ok:()=>ME.lv>=15,story:'Nobody saw it. That is the point.'},
  harvest:{n:'The Harvest',c:'#ff5a6a',d:'A blow on everybody at once. Without rage you can pay for it with a heart.',y:'The harvest. It can be paid with a heart',boss:'orbs',how:'Finish the story of the Black King',ok:()=>!!ME.fin.black,story:'He never asked what it costs. You do.'},
  hands:{n:'Grave Hands',c:'#a8c08a',d:'Hands come out of the ground and hold everybody who stands on it.',y:'Hands out of the ground hold the enemy',boss:'dig',get how(){return'Win '+HANDS_AT+' stars. You have '+starSum()},ok:()=>starSum()>=HANDS_AT,story:'They do not want to hurt anybody. They only want company.'},
  names:{n:'The Names',c:'#bfe6ff',d:'Up to three of the fallen from your wall come out and fight beside you.',y:'The fallen come back and fight beside you',boss:'call',how:'Finish “The Names on the Wall”',ok:()=>!!ME.fin.names,story:'You read the names. This time they answer.'}
};
