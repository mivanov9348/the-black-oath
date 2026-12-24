'use strict';
// ───────── "There is a new version": asked once per start, in the main menu. The work is done in game/update.js ─────────
const UPD={v:'',now:'',mb:0,asked:false,part:-1,note:'',done:false,ui:{}};
const updCmd=c=>{if(window.updater)window.updater.cmd(c)};
function askUpdate(){UPD.asked=true;UPD.ui={};sfx.pick();setState('update')}
const UPD_GETS={
  new(d){Object.assign(UPD,{v:d.v,now:d.now,mb:d.mb})},part(d){UPD.part=d},done(){UPD.done=true},
  fail(d){UPD.part=-1;UPD.done=false;UPD.note=d;UPD.ui={}}
};
if(window.updater){window.updater.on((t,d)=>{if(UPD_GETS[t])UPD_GETS[t](d)});updCmd('check')}
const updMenu=()=>[[UPD.note?'Try again':'Update now',()=>{UPD.note='';UPD.part=0;updCmd('get')}],['Later',toMenu]];
SCREENS.update={
  step(){tick++;if(UPD.done)return;if(UPD.part>=0){if(ESC()){sfx.menu();updCmd('cancel')}return}if(stateT>20){if(ESC()){sfx.menu();toMenu()}else menuStep(UPD.ui,updMenu())}},
  draw(){
    menuBack(.62);txt('A NEW VERSION IS HERE',W/2,92,28,'#f0d48a');txt('Version '+UPD.v+'.  You have '+UPD.now+'.',W/2,124,15,'#f3eee2');
    if(UPD.part>=0){
      txt(UPD.done?'Ready! The game starts again by itself...':'Downloading...  '+UPD.part+'%',W/2,184,15,'#9dff8a');rect(W/2-150,198,300,12,'#000');rect(W/2-148,200,296,8,'#2b2030');rect(W/2-148,200,296*UPD.part/100,8,'#e6c15a');
      if(!UPD.done)txt('Esc: stop',W/2,250,12,'#bdb6a8');
    }else{
      txt('Your saved games and scores stay. The download is '+UPD.mb+' MB.',W/2,148,12.5,'#d9cfae','center',false);menuDraw(UPD.ui,updMenu(),198,32,19);
      if(UPD.note)wrap(UPD.note,560,12.5).forEach((q,i)=>txt(q,W/2,276+i*17,12.5,'#ff9a8a'));
    }
  }
};
