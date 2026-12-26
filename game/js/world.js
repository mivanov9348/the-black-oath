// ───────────────────────── Effects ─────────────────────────
function burst(x,y,n,cols,sp=3,gr=.12){for(let i=0;i<n;i++){const a=rnd(0,TAU),s=rnd(.4,sp);parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-1,g:gr,t:rnd(14,34),m:34,r:rnd(1,3),c:cols[Math.random()*cols.length|0]})}}
function text(x,y,s,c='#ffe9a8'){texts.push({x,y,s,c,t:60})}

// Blood flies away from the strike and leaves stains. Skeletons lose splinters instead.
function bleed(x,y,dir,n,c='#b0101c'){
  if(!opts.blood){burst(x,y,Math.min(8,n/2|0),c==='bone'?['#e6dec4','#a89d7c']:['#d8d2c4','#8a8590'],2.2);return}
  const bone=c==='bone';
  for(let i=0;i<n;i++){const s=rnd(.5,2+n*.07);parts.push({x:x+rnd(-4,4),y:y+rnd(-6,6),vx:(dir||rnd(-1,1))*s+rnd(-.7,.7),vy:rnd(-3.4,.6),g:.17,t:70,m:26,r:bone?rnd(1,2):rnd(.9,2.6),c:bone?(i%2?'#e6dec4':'#a89d7c'):c,b:bone?0:1})}
}
function stain(x,y,r,c){stains.push({x,y,w:r*rnd(1.4,2.8),c});if(stains.length>260)stains.shift()}

// ───────────────────────── Physics ─────────────────────────
function phys(e,through){
  if(L.terrain&&!L.room){physTerrain(e,through);return}
  const oy=e.y;e.vy=Math.min(e.vy+GRAV,e.atk&&e.atk.down?14:9);e.x+=e.vx;e.y+=e.vy;e.on=false;e.plat=null;
  if(e.vy>=0)for(const p of e.boss&&L.planks?plats.concat({x:-120,y:GY,w:W+240,gr:true}):plats){ // a boss does not fall through a broken bridge
    if(through&&!p.gr)continue;
    if(e.x>p.x-4&&e.x<p.x+p.w+4&&oy<=p.y+.01&&e.y>=p.y){e.y=p.y;e.vy=0;e.on=true;e.plat=p;break}
  }
}
const groundAt=(x)=>plats.some(p=>p.gr&&x>p.x&&x<p.x+p.w);
function safeX(){if(L.terrain&&!L.room)return safeTerrain();for(let x=cam+110;x<cam+W-60;x+=10)if(groundAt(x-18)&&groundAt(x+18)&&!dangerAt(x)&&!(L.props&&(thornsAt(x)||wild.chase&&!groundAt(x+120))))return x;return cam+120}

