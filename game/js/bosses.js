'use strict';
// ───────────────────────── Bosses ─────────────────────────
const bpace=()=>L.bpace||1;
function go(e,s,t){e.st=s;e.tm=s==='idle'||s==='wind'||s==='crouch'?t/bpace()|0:t}
function dragonHead(e){const s=e.st==='swoop'?6:0;return{x:e.x+e.face*82,y:e.y-52+s+Math.sin(e.age*.06)*7}}
function updBoss(e,p,dx,ad,dir){
  if(bossIntro>0){e.ph+=.05;if(!EN[e.t].fly)phys(e);return}
  const rage=e.hp<e.max/2,A0=L.len-W+45,A1=L.len-45;e.tm--;
  if(rage&&!e.raged){e.raged=1;text(e.x,e.y-e.h-14,'ENRAGED!','#ff6a4a');sfx.roar();shake=12;
    if(e.t==='black'){spawn('skel',cam+20,GY);spawn('skel',cam+W-20,GY)}}
  if(BOSS_AI[e.t])BOSS_AI[e.t](e,p,dx,ad,dir,rage,A0,A1);
  else if(EN[e.t].duel)BOSS_AI.duel(e,p,dx,ad,dir,rage,A0,A1);
  else if(e.t==='troll'){
    switch(e.st){
      case'idle':e.face=dir;e.vx=ad>40?dir*(rage?1.3:.8):0;e.ph+=.08;
        if(e.tm<=0){const r=Math.random();if(r<.5)go(e,'crouch',28);else go(e,'throw',rage?50:60)}break;
      case'crouch':e.vx=0;if(e.tm<=0){e.vy=-8.6;e.vx=clamp(dx/46,-4,4);e.y-=1;go(e,'air',999);sfx.roar()}break;
      case'air':if(e.on){e.vx=0;shake=14;sfx.boom();burst(e.x,e.y,26,['#987','#654','#cba'],5);
          for(const s of[-1,1])eshot(e.x+s*30,e.y-8,s*3.2,0,'shock',0,9);go(e,'idle',rage?55:90)}break;
      case'throw':e.vx=0;e.face=dir;
        if(e.tm%(rage?12:18)===0&&e.tm>0&&e.tm<50){const T=52;eshot(e.x+e.face*26,e.y-88,(dx+rnd(-45,45)-e.face*26)/T,-3.2,'rock',.14,9);sfx.axe()}
        if(e.tm<=0)go(e,'idle',rage?55:90);break;
    }
    phys(e);
  }else if(e.t==='black'){
    switch(e.st){
      case'idle':e.face=dir;e.vx=ad>70?dir*1.3:0;if(e.vx)e.ph+=.16;
        if(e.tm<=0){const r=Math.random();if(r<.38)go(e,'wind',rage?24:34);else if(r<.75)go(e,'wave',rage?64:50);else{e.vy=-8.5;e.vx=clamp(dx/47,-4.5,4.5);go(e,'air',999)}}break;
      case'wind':e.vx=0;e.face=dir;if(e.tm<=0){go(e,'dash',44);sfx.sword()}break;
      case'dash':e.vx=e.face*6.4;e.ph+=.3;if(e.age%3===0)parts.push({x:e.x,y:e.y-26,vx:0,vy:0,g:0,t:14,m:14,r:9,c:'#6b1b2b'});
        if(e.tm<=0||e.x<=A0||e.x>=A1){e.vx=0;go(e,'idle',rage?34:55)}break;
      case'wave':e.vx=0;e.face=dir;
        if(e.tm===30||(rage&&e.tm===8)){const low=Math.random()<.5;eshot(e.x+e.face*26,low?e.y-10:e.y-32,e.face*4.3,0,'wave',0,9);sfx.sword()}
        if(e.tm<=0)go(e,'idle',rage?34:60);break;
      case'air':if(e.on){e.vx=0;shake=7;sfx.boom();for(const s of[-1,1])eshot(e.x+s*18,e.y-7,s*3.4,0,'shock',0,8);go(e,'idle',50)}break;
    }
    phys(e);
  }else{
    e.ph+=e.st==='swoop'?.32:.16;const frost=e.t==='wyvern',K_=frost?'ice':'fire';
    const side=e.side||1,hx=side>0?A1-45:A0+45,hy=150+Math.sin(e.age*.03)*26,h=dragonHead(e);
    if(e.st==='land'){e.y+=(GY-15-e.y)*.08;e.ph-=.12}else if(e.st!=='swoop'){e.x+=(hx-e.x)*.05;e.y+=(hy-e.y)*.06;e.face=-side}
    switch(e.st){
      case'land':if(e.tm===120){shake=8;sfx.boom();burst(e.x,GY,20,['#987','#654'],4)}if(e.tm<=0)go(e,'idle',50);break;
      case'idle':if(e.tm<=0){const r=Math.random();e.n=(e.n||0)+1;
          if(e.n%3===0){go(e,'land',rage?150:190);text(e.x,e.y-60,'IT IS TIRED! STRIKE!','#9dff8a')}
          else if(r<.36)go(e,frost?'spikes':'fan',frost?95:70);else if(r<.66)go(e,'breath',95);else{go(e,'warn',45);sfx.roar();text(e.x,e.y-70,'DUCK!','#ff6a4a')}}break;
      case'fan':if(e.tm===45||(rage&&e.tm===18)){for(const s of[-.5,-.25,0,.25,.5])aimed(e,h.x,h.y,2.9,K_,s);sfx.fire()}
        if(e.tm<=0)go(e,'idle',rage?40:70);break;
      case'breath':if(e.tm<75&&e.tm%6===0){const a=.95-(75-e.tm)/75*.85;eshot(h.x,h.y,e.face*Math.cos(a)*4.2,Math.sin(a)*4.2,K_);if(e.tm%12===0)sfx.fire()}
        if(e.tm<=0)go(e,'idle',rage?40:70);break;
      case'spikes':if(e.tm%28===10&&e.tm>0){for(const s of rage?[-55,0,55]:[-28,28])spike(clamp(p.x+p.vx*12+s,cam+20,cam+W-20),52)}
        if(e.tm<=0)go(e,'idle',rage?40:70);break;
      case'warn':if(e.tm<=0)go(e,'swoop',140);break;
      case'swoop':{e.x+=e.face*5.2;const f=(e.x-A0)/(A1-A0),low=f>.12&&f<.88;e.y+=((low?268:160)-e.y)*.13;
        if((e.face<0&&e.x<A0+45)||(e.face>0&&e.x>A1-45)){e.side=-side;go(e,'idle',rage?40:65)}}break;
    }
    if(rage&&e.age%75===0)eshot(rnd(cam+30,cam+W-30),-10,0,1.4,K_,.03,6);
  }
  e.x=clamp(e.x,A0,A1);
}

