'use strict';
// ───────────────────────── Main loop ─────────────────────────
function step(){
  stateT++;frozen=false;
  if(hit.KeyM&&state!=='create')toggleSound();
  SCREENS[state].step();
  typed='';
  if(!frozen)for(const k in hit)delete hit[k]; // keep key presses during hit-stop
}
function draw(){g.setTransform(SC,0,0,SC,0,0);SCREENS[state].draw()}
let last=performance.now(),acc=0;
function frame(t){
  acc+=Math.min(100,t-last);last=t;
  while(acc>=1000/60){step();acc-=1000/60}
  draw();requestAnimationFrame(frame);
}
if(!window.TESTING)requestAnimationFrame(frame);
