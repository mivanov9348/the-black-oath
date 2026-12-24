// ───────────────────────── Effects ─────────────────────────
function burst(x,y,n,cols,sp=3,gr=.12){for(let i=0;i<n;i++){const a=rnd(0,TAU),s=rnd(.4,sp);parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,g:gr,t:rnd(14,34),m:34,r:rnd(1,3),c:cols[Math.random()*cols.length|0]})}}
function text(x,y,s,c='#ffe9a8'){texts.push({x,y,s,c,t:60})}

// ───────────────────────── Physics ─────────────────────────
function phys(e,through){
  const oy=e.y;e.vy=Math.min(e.vy+GRAV,9);e.x+=e.vx;e.y+=e.vy;e.on=false;e.plat=null;
  if(e.vy>=0)for(const p of plats){
    if(through&&!p.gr)continue;
    if(e.x>p.x-4&&e.x<p.x+p.w+4&&oy<=p.y+.01&&e.y>=p.y){e.y=p.y;e.vy=0;e.on=true;e.plat=p;break}
  }
}
const groundAt=(x)=>plats.some(p=>p.gr&&x>p.x&&x<p.x+p.w);
function safeX(){for(let x=cam+110;x<cam+W-60;x+=10)if(groundAt(x-18)&&groundAt(x+18))return x;return cam+120}

