// Checks that the data files refer only to things that exist
const bad=[],need=(ok,m)=>{if(!ok)bad.push(m)};
const who=t=>{for(const [w,s] of TALK[t]||[])need(w==='narrator'||CAST[w]||NPCS[w],`dialogue ${t}: unknown speaker ${w}`),need(s,`dialogue ${t}: empty line`)};
const talk=(t,w)=>{if(t)need(TALK[t],`${w}: missing dialogue ${t}`)};
for(const t in TALK)who(t);
const ids=new Set(),letters=[];
const ALL=[...STAGES,...PRINCE,...BLACK,...REBEL,...LAST,...NAMES,...GRAVES,...MISSIONS.map(m=>m.stage)];
for(let i=0;i<60;i++)ALL.push(...buildRun().map(s=>({...s,id:s.id+'#'+i}))); // many random trials
const lively={};for(const s of ALL)enliven(s);
// ground of the levels built by hand: slopes, blocks, things that carry (js/terrain.js)
const CARRY={branch:q=>[q[1],q[3]],iceslab:q=>[q[1],q[3]],slab:q=>[q[1],q[3]],stone:q=>[q[1],q[3]],dbridge:q=>[q[1],q[3]],vine:q=>[q[1]-90,180],boat:q=>[q[1]-q[2]/2,q[2]],chand:q=>[q[1]-q[3]/2-70,q[3]+140]},FLOOR=new Set(['sign','biter','bush','grave','fire','cart','beam','portc','oil','gate','lever','icicle','watcher','spear','barrel','rope','tree','flyby']);
const under=(s,x)=>Math.min(...s.ground.map(groundPlat).concat((s.blocks||[]).map(blockPlat)).filter(p=>x>=p.x&&x<=p.x+p.w).map(p=>topAt(p,x)));
const item=k=>k==='thing'||BOWS[k]||PICTURE[k]||k==='heart'||isArmor(k)||(/^m\d$/.test(k)&&SW[+k[1]]);
for(const s of ALL){
  need(!ids.has(s.id),'duplicate stage '+s.id);ids.add(s.id);need(TH[s.theme],s.id+': unknown theme');talk(s.start,s.id);
  for(const [,t] of s.talks||[])talk(t,s.id);
  for(const [t,x] of (s.en||[]).concat(s.extra||[]))need(EN[t]&&(AI[EN[t].like||t]||/^(skel|knight|archer|wolf|garg|wizard|ogre)$/.test(EN[t].like||t)),s.id+': unknown enemy '+t),need(x<s.len-W,s.id+': enemy inside the boss arena '+x);
  for(const t of s.roam||[])need(EN[t],s.id+': unknown roam '+t);
  for(const [k,x,y,id] of (s.items||[]).concat(s.finds||[])){need(item(k),s.id+': unknown item '+k);if(k==='letter'){need(LETTERS[id],s.id+': unknown letter '+id);letters.push(id)}
    need((s.plats||[]).concat(s.high||[]).some(p=>x>=p[0]&&x<=p[0]+p[2]&&y<p[1]&&p[1]-y<45)||s.terrain&&under(s,x)>y&&under(s,x)-y<45||y>GY-45&&s.ground.some(q=>x>q[0]+10&&x<q[1]-10),`${s.id}: item ${k} at ${x} has no platform under it`)}
  for(const [id,x,y=GY] of s.npcs||[]){const n=NPCS[id];need(n,s.id+': unknown npc '+id);if(!n)continue;need(y===GY||s.plats.some(p=>x>p[0]&&x<p[0]+p[2]&&p[1]===y),s.id+': npc in the air '+id);
    need(!n.service||SERVICES[n.service],id+': unknown service');for(const w of n.wares||[])need(WARES[w],id+': unknown ware '+w)}
  for(const b of s.bosses||[])need(EN[b.t]&&EN[b.t].name,s.id+': unknown boss '+b.t),talk(b.before,s.id),talk(b.after,s.id);
  for(const b of s.bosses||[])need(!EN[b.t]||b.t in DRAW||/^(troll|black|dragon)$/.test(b.t),'boss without a picture '+b.t),need(!(EN[b.t]||{}).duel||EN[b.t].duel.every(m=>/^(dash|leap|wave|knives|volley|orbs|spikes|call|fade|ship|dance|bells|cut|guard|banner|bats)$/.test(m)||MOVES[m]&&MOVE_T[m]),'unknown move of '+b.t);
  for(const [x,y,k,l] of s.doors||[]){need(ROOMS[k],s.id+': unknown room '+k);for(const i of l||[])need(item(i),s.id+': unknown item in a room '+i);need(y===GY?s.ground.some(q=>x>q[0]+15&&x<q[1]-15):s.plats.some(p=>x>p[0]&&x<p[0]+p[2]&&p[1]===y),s.id+': door in the air at '+x);need(x<s.len-60,s.id+': door too far')}
  for(const q of s.props||[])if(s.terrain)need(PIC[q[0]]&&PROP[q[0]]||/^(sign|fire)$/.test(q[0]),s.id+': unknown thing '+q[0]),need(!FLOOR.has(q[0])||s.ground.some(a=>q[1]>=a[0]&&q[1]<=a[1]),s.id+': over a pit '+q);else need(PIC[q[0]]&&q.slice(1).every(v=>v!==undefined),s.id+': unknown prop '+q[0]),need(q[0]==='lamp'||q[0]==='crumble'||q[0]==='swing'||q[0]==='statue'&&s.plats.some(a=>q[1]>a[0]&&q[1]<a[0]+a[2]&&q[2]===a[1])||s.ground.some(a=>q[1]>=a[0]&&q[1]<=a[1]),s.id+': prop over a pit '+q);
  if(s.props&&s.id!=='home'){const k=new Set(s.props.map(q=>q[0]));for(const q of k)lively[q]=(lively[q]||0)+1;need(s.props.length>(s.id.includes('#')?3:6)&&k.size>2,s.id+': too quiet, '+s.props.length+' things of '+k.size+' kinds');need(s.chase||s.hold||s.find||s.as||s.moment==='none',s.id+': no big moment');
    if(s.chase)need(s.chase.to<=s.len-W-160&&s.chase.to-s.chase.from>=550&&!(s.items||[]).some(i=>i[0]==='letter'&&i[1]>s.chase.from-60&&i[1]<s.chase.to+60),s.id+': bad chase');if(s.hold)need(s.hold.x+W<s.len-W+240&&s.hold.waves.flat().every(t=>EN[t]),s.id+': bad gate');
    for(const q of s.props)need(q[1]<s.len-W,s.id+': '+q[0]+' in the boss arena')}
  for(const k of(s.ending||[]))need(ENDINGS[k],s.id+': unknown ending '+k);
  need(s.town||s.bosses,s.id+': a level needs a boss');if(s.find)need(THINGS[s.find.pic]&&s.items.some(q=>q[0]==='thing'),s.id+': nothing to find');
  for(const b of s.bosses||[]){for(const c of[b.choice,b.offer])if(c)for(const q of[c.a,c.b])need(TALK[q[3]],s.id+': missing dialogue '+q[3]);if(b.more)for(const v of['yes','no']){G.flags={count:v};need(TALK[b.more()],s.id+': missing dialogue');for(const a of b.help?b.help():[])need(DRAW[a],'ally without a picture '+a)}G.flags={}}
  if(s.done!==undefined)need(TALK[s.done],s.id+': missing dialogue '+s.done);
  if(s.terrain){const l=s.ground.map(a=>[a[0],a[1]-a[0]]).concat(s.props.filter(q=>CARRY[q[0]]).map(q=>CARRY[q[0]](q))).sort((a,b)=>a[0]-b[0]);let end=0;for(const [x,w] of l){need(x-end<=95,s.id+': hole of '+(x-end)+' at '+end);end=Math.max(end,x+w)}
    need(s.ground.some(a=>a[0]<=s.len-W&&a[1]>=s.len+90&&a[2]===undefined),s.id+': the arena is not flat');for(const q of s.props)if(q[0]==='gate')need(s.props.some(o=>o[0]==='lever'&&o[3]===q[2]&&o[1]<q[1]&&q[1]-o[1]<330),s.id+': gate without a lever');if(!/^(home)$/.test(s.id))need(s.cap,s.id+': nobody to free')}
  else for(let i=1;i<s.ground.length;i++)need(s.ground[i][0]-s.ground[i-1][1]<=80||s.ground[i][0]-s.ground[i-1][1]<=135&&s.plats.concat((s.props||[]).filter(q=>q[0]==='crumble').map(q=>q.slice(1))).some(p=>p[0]<s.ground[i][0]&&p[0]+p[2]>s.ground[i-1][1]),s.id+': gap too wide at '+s.ground[i][0]);
}
for(const id in LETTERS)need(letters.filter(q=>q===id).length===1,'letter '+id+' must be placed exactly once');
for(const h of['prince','black','rebel'])need(missionsOf(h).length===5&&TALK['end_'+h+'_m'],'five missions and a scene for '+h);
for(const e in ENDINGS)talk(ENDINGS[e].talk,'ending '+e);
for(const q of QUOTES){const s=typeof q==='string'?q:q[0];need(s.length<46&&wrap(s,176,13.5,true).length<3,'too long for the menu: '+s);if(q[1]&&typeof q!=='string')q[1]()}
need(new Set(QUOTES.map(String)).size===QUOTES.length,'the same quote twice');let was='';for(let i=0;i<300;i++){const s=pickQuote();need(s!==was,'the same quote twice in a row');was=s}
for(const q of NEWS){let y=144;for(const s of q.l)y+=wrap(s,430,13.5).length*18+8;need(q.t&&q.l.length&&y<=286,'the news of '+q.v+' do not fit')}
need(NEWS.every((q,i)=>!i||verNum(NEWS[i-1].v)>verNum(q.v)),'the news must start with the newest version');
{const u=(a,b,c)=>unread(a,b,c).map(q=>q.v).join();need(u('5.1.0','4.2.0',true)==='5.1.0,5.0.0'&&u('5.1.0','5.1.0',true)===''&&u('5.1.0',null,true)==='5.1.0'&&u('5.1.0',null,false)==='','unread news')}
return bad.length?'DATA PROBLEMS\n'+bad.join('\n'):'data ok: '+(ALL.length-60*buildRun().length)+' stages, 60 random trials, '+Object.keys(NPCS).length+' people, '+Object.keys(TALK).length+' dialogues, '+letters.length+' letters, things '+JSON.stringify(lively);
