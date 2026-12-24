'use strict';
// ───────── The glowing words under the title: another one at every start ─────────
// A line is a text, or [text, condition]. Lines whose condition is true now are chosen more often. Keep them under 46 letters.
const QUOTES=[
  'Feet apart. Do not chase the chicken!','Now with 30% more kneeling!','Late is a knightly tradition.','Open the windows!','The goose statue was a mistake.',
  'Plague free since Tuesday!','Buy something warm. The pass eats people.','Bread first, then kneeling.','Eleven houses, one well!','Say please before the swordfight.',
  'You are standing in my kitchen!','No horses were hurt. We had none.','The dragon snores.','Three cups, one pea, two honest hands.','Marta takes gold only!',
  'Contains real rust!','Forged by hand, tested by troll.','Beware of the bell.','A shield fears a heavy strike.','Never trust a whispering hat.',
  'Trousers and courage!','One potion a day keeps the witch away.','Hob has eaten soup with sharper things.','The falcon likes sausages.','Duck! My grandma did.',
  'Crowns always fit. That is the problem.','Soap is a rumour!','Turnips are not a weapon. Yet.','The king is not at home.','Knock before you storm the castle.',
  'Every oath has small print.','The onions were innocent.','He was only selling onions!','Mind the gap. It has spikes.','Hop! Hop! Hop!',
  'Freedom, and a good pair of boots!','Written with a goose feather.','Your sword misses you.','Beware: minstrels!','The moat is closed for cleaning.',
  'Two swords, one bridge.','Some guests never leave.','Parry first, apologise later.','A troll at school. Nobody is late.','Beware of the mother of the bride!',
  ['Be late. Just this once.',()=>meta.endings.break||meta.endings.crown],['No. But you came.',()=>meta.endings.table],['Look at the door, Black King.',()=>meta.endings.mercy&&!meta.endings.door],
  ['Death knows your name by now.',()=>career.total.deaths>=50],['Falling is also a way to travel.',()=>career.total.deaths>=20],['A thousand fell. Who counts them?',()=>career.total.kills>=1000],
  ['Grass! It really is that colour.',()=>meta.endings.open],['Can you hear the birds?',()=>meta.endings.break],['Long live the Black King. Very long.',()=>meta.endings.crown],['It is still winter there.',()=>meta.endings.eternal],
  ['Merry Christmas, brave knight!',()=>new Date().getMonth()===11&&new Date().getDate()>=20],['Happy new year of our lord!',()=>new Date().getMonth()===0&&new Date().getDate()<=7],
  ['Go to bed, young knight.',()=>new Date().getHours()<5],['The whole valley stands still today.',()=>new Date().getMonth()===5&&new Date().getDate()===2]
];
