'use strict';
// ───────── Every level is alive: puts traps, ambushes and one big moment into levels that have no props of their own ─────────
// The same level always gets the same things. A stage can choose for itself: props:[...] by hand (js/wild.js),
// moment:'herd', 'flood', 'snow', 'fire', 'shadow' (they chase the hero), 'lift', 'gate' or 'none'. Towns, short levels and levels without fighting stay quiet.
// Style of a level: what the traps look like and which ones it uses
const styleOf=th=>({forest:'wood',dawn:'wood',home:'farm',town:'farm',bridge:'farm',castle:'castle',throne:'castle',cave:'cave',village:'water',fire:'fire',ice:'ice',under:'cave',graves:'farm',measured:'farm',lastrow:'wood',mirror:'castle',hall:'castle'})[th]||'wood';
const KIT={
  wood:['rope','swing','barrel','thorns','bush','rope','thorns','bush'],
  farm:['rope','barrel','bush','thorns','barrel','swing','bush'],
  castle:['rope','spear','armour','swing','statue','barrel','spear','armour','rope'],
  cave:['drop','spear','statue','barrel','drop','swing','spear','rope'],
  water:['jet','grave','barrel','swing','rope','jet','thorns','grave'],
  fire:['spear','barrel','rope','barrel','spear','bush','thorns'],
  ice:['drop','bush','thorns','swing','drop','statue','barrel','rope']
};
const MOMENTS={wood:['gate','herd'],farm:['gate','flood'],castle:['lift','gate','shadow'],cave:['fire'],water:['flood','gate'],fire:['fire'],ice:['snow','gate']};
// The levels of the stories have their own. When there is no room for a chase, it becomes a gate
const MOMENT={village:'flood',pass:'snow',lair:'fire',fortress:'lift',throne:'shadow',p_road:'herd',p_bridge:'flood',p_harbour:'gate',p_voices:'gate',p_keep:'lift',p_count:'shadow',b_march:'flood',b_abbey:'snow',b_guest:'gate',b_road:'gate',b_river:'herd',b_fire:'fire',b_throne:'lift',r_home:'snow',r_road:'gate',r_throne:'shadow',l_chair:'lift',l_hall:'gate',l_suit:'shadow',n_road:'shadow',n_mirror:'lift',n_table:'gate',g_field:'gate',g_town:'herd',g_row:'shadow'};
const DARK=new Set(['lair','p_count','b_guest','r_throne','m_bats','n_road','g_field']),CHASES=new Set(['herd','flood','snow','fire','shadow']);
const kindOf=t=>EN[t].like||t;
function enliven(s){
  if(s.props||s.town||s.arena||s.calm||s.len<2400||!s.ground)return;
  let seed=7;for(const c of s.id)seed=seed*31+c.charCodeAt(0)|0;
  const r=rngOf(seed+(s.floor||0)*97+(s.len|0)),style=styleOf(s.theme),props=[],extra=[],birds=[],end=s.len-W-240,types=(s.en||[]).map(e=>e[0]);
  const foot=types.filter(t=>['skel','drowned','wolf'].includes(kindOf(t))),dead=types.filter(t=>t==='skel'||t==='drowned'),steel=types.filter(t=>kindOf(t)==='knight'),bows=types.filter(t=>kindOf(t)==='archer');
  const hide=foot.filter(t=>t!=='skel'&&t!=='drowned'),any=foot.length?foot:types.length?types:['skel'];
  const flat=(a,b)=>s.ground.some(q=>a>=q[0]+14&&b<=q[1]-14),clear=(a,b,y=0)=>!(s.plats||[]).some(q=>q[1]>y&&q[0]<b&&q[0]+q[2]>a);
  const taken=[],free=(a,b)=>!taken.some(q=>a<q[1]&&b>q[0]),keep=(a,b)=>taken.push([a,b]);
  for(const n of s.npcs||[])keep(n[1]-70,n[1]+70);for(const d of s.doors||[])if(d[1]===GROUND)keep(d[0]-45,d[0]+45);
  for(const i of s.items||[])if(i[0]==='thing'&&i[2]>200)keep(i[1]-45,i[1]+45);
  // The big moment comes first, the rest makes room for it
  const M=MOMENTS[style],doors=(s.doors||[]).map(d=>d[0]),len=s.len-W;let m=s.moment||(s.find||s.as?'none':MOMENT[s.id]||pickOf(r,M));
  if(CHASES.has(m)){const must=doors.concat((s.items||[]).filter(i=>i[0]==='letter').map(i=>i[1])); // nobody should have to choose between a letter and his life
    const near=must.filter(x=>x>len-900&&x<len-160),to=Math.min(len-260,...near.map(x=>x-110)),from=Math.max(to-Math.min(1250,s.len*.27),...(s.npcs||[]).map(n=>n[1]+120),...(s.talks||[]).map(t=>t[0]+80),...must.filter(x=>x<to-600).map(x=>x+110));if(to-from<550||must.some(x=>x>from-60&&x<to+100))m='gate';
    else{s.chase={from,to,who:m};
      s.en=s.en.filter((e,i)=>e[1]<from-40||e[1]>to||i%3===0&&!['ogre','knight','lancer','wizard'].includes(kindOf(e[0])));}}
  if(m==='gate'||m==='lift'){let x=len*.6|0;for(let k=0;k<12&&doors.concat((s.talks||[]).map(t=>t[0])).some(d=>d>x-40&&d<x+W+40);k++)x+=k%2?-70*(k+1):70*(k+1);
    x=clamp(x,500,len-420);const w=()=>pickOf(r,any),b=()=>bows.length?pickOf(r,bows):w(),k=()=>steel.length?pickOf(r,steel):w();
    s.hold={x,lift:m==='lift',waves:[[w(),w()],[w(),b(),w()],[k(),w(),b()]]};s.en=s.en.filter(e=>e[1]<x+60||e[1]>x+W);}
  if(style==='cave'||DARK.has(s.id))s.dark=[len*.3|0,len*.3+900|0];
  const C=s.chase,h=s.hold,inC=x=>C&&x>C.from-160&&x<C.to+60;if(h)keep(h.x-30,h.x+W+30);
  // Traps, one after another
  const bag=()=>shuffled(r,KIT[style]);let list=bag(),x=0;
  const make={
    rope(x){const a=x+70,b=a+120;if(!flat(x-20,b+10)||!clear(a-8,b+8)||!free(x-20,b))return 0;props.push(['rope',x,a,b]);if(any.length)for(const q of[26,60,94])extra.push([pickOf(r,any),a+q,GROUND,'wait']);keep(x-20,b);return b-x+110},
    swing(x){if(!flat(x-30,x+30)||!clear(x-140,x+140,150)||!free(x-60,x+60))return 0;props.push(['swing',x,215]);keep(x-60,x+60);return 190},
    barrel(x){if(!flat(x-10,x+90)||!free(x-10,x+40))return 0;props.push(['barrel',x]);keep(x-10,x+40);return 150},
    thorns(x){if(!flat(x-50,x+90)||!free(x-20,x+60))return 0;props.push(['thorns',x,x+40]);keep(x-20,x+60);return 150},
    spear(x){if(!flat(x-40,x+90)||!free(x-20,x+70))return 0;props.push(['spear',x,x+46]);keep(x-20,x+70);return 160},
    jet(x){if(!flat(x-20,x+20)||!free(x-20,x+20))return 0;props.push(['jet',x]);keep(x-20,x+20);return 170},
    drop(x){if(!flat(x-20,x+60)||!clear(x-14,x+54)||!free(x-14,x+54))return 0;props.push(['drop',x],['drop',x+40]);keep(x-14,x+54);return 150},
    bush(x){if(!hide.length||!flat(x-24,x+24)||!free(x-24,x+24))return 0;props.push(['bush',x,pickOf(r,hide)]);keep(x-24,x+24);return 190},
    grave(x){if(!dead.length||!flat(x-24,x+30)||!free(x-24,x+30))return 0;props.push(['grave',x,pickOf(r,dead)]);keep(x-24,x+30);return 190},
    armour(x){if(!steel.length||!flat(x-20,x+20)||!free(x-20,x+20))return 0;props.push(['armour',x,pickOf(r,steel)]);keep(x-20,x+20);return 230},
    statue(x){const q=(s.plats||[]).find(q=>Math.abs(q[0]+q[2]/2-x)<130&&q[1]>180&&!(q[0]>end)&&!props.some(o=>o[0]==='statue'&&Math.abs(o[1]-q[0])<200)&&!(s.doors||[]).some(d=>d[0]>q[0]-20&&d[0]<q[0]+q[2]+20));if(!q)return 0;props.push(['statue',q[0]+q[2]-22,q[1]]);return 190}
  };
  for(let pass=0;pass<2;pass++){ // the second time fills the places that stayed empty
    x=430+r()*60;while(x<end){
      if(inC(x)||pass&&!free(x-80,x+110)){x+=20;continue}
      if(!list.length)list=bag();let step=0;for(let i=0;i<list.length&&!step;i++){step=make[list[i]](x|0);if(step)list.splice(i,1)}
      x+=step?step+r()*70:16;
    }
  }
  // The chase: something to jump over, something that falls
  if(C){let k=0;for(let x=C.from+190;x<C.to-120;x+=20)if(flat(x-70,x+100)&&free(x-20,x+60)){
      if(C.who==='herd'&&k%2===0&&flat(x-20,x+130)){props.push(['tree',x]);keep(x-20,x+140);x+=300}
      else if(k%2&&C.who!=='herd'&&clear(x-14,x+54)){props.push(['drop',x+20]);x+=170}
      else{props.push(['thorns',x,x+34]);x+=230}k++}}
  // Old boards over some of the pits
  for(let i=1;i<s.ground.length;i++){const a=s.ground[i-1][1],b=s.ground[i][0];if(a<end&&clear(a-10,b+10,215)&&r()<.75)props.push(['crumble',a-8,270,b-a+16])}
  // Lamps that lead to something hidden above
  for(let x=600+r()*500|0;x<end-300;x+=40)if(clear(x-20,x+290)&&!inC(x)&&!(h&&x>h.x-300&&x<h.x+W)&&flat(x-10,x+20)&&!props.some(q=>q[0]==='rope'&&q[1]<x+260&&q[3]>x-20||q[0]==='swing'&&Math.abs(q[1]-x-60)<200)){props.push(['lamp',x,205],['lamp',x+62,165],['lamp',x+124,130]);s.high=[[x+165,95,84]];s.finds=[[r()<.5?'potion':'heart',x+190,70],['purse',x+222,70]];break}
  // A drummer behind the others
  const at=(s.en||[]).filter(e=>e[1]>len*.35&&e[1]<len*.75&&!e[2]&&!inC(e[1]))[0];if(at&&flat(at[1]+30,at[1]+90))extra.push([types.some(t=>['rebel','militia','xbow','hunter','guard','thief','sworn'].includes(t))?'drumman':'drummer',at[1]+60,GROUND]);
  if(['wood','farm','water','ice'].includes(style))for(let x=380+r()*300;x<end;x+=480+r()*500)if(flat(x-10,x+60))birds.push(x|0);
  s.props=props;s.extra=extra;s.birds=birds;
}
