// Checks that the data files refer only to things that exist
const bad=[],need=(ok,m)=>{if(!ok)bad.push(m)};
const who=t=>{for(const [w,s] of TALK[t]||[])need(w==='narrator'||CAST[w]||NPCS[w],`dialogue ${t}: unknown speaker ${w}`),need(s,`dialogue ${t}: empty line`)};
const talk=(t,w)=>{if(t)need(TALK[t],`${w}: missing dialogue ${t}`)};
for(const t in TALK)who(t);
const ids=new Set(),letters=[];
for(const s of STAGES){
  need(!ids.has(s.id),'duplicate stage '+s.id);ids.add(s.id);need(TH[s.theme],s.id+': unknown theme');talk(s.start,s.id);
  for(const [,t] of s.talks||[])talk(t,s.id);
  for(const [t,x] of s.en||[])need(EN[t]&&(AI[t]||/^(skel|knight|archer|wolf|garg|wizard|ogre)$/.test(t)),s.id+': unknown enemy '+t),need(x<s.len-W,s.id+': enemy inside the boss arena '+x);
  for(const t of s.roam||[])need(EN[t],s.id+': unknown roam '+t);
  for(const [k,x,y,id] of s.items||[]){need(BOWS[k]||PICTURE[k]||k==='heart'||(/^m\d$/.test(k)&&SW[+k[1]]),s.id+': unknown item '+k);if(k==='letter'){need(LETTERS[id],s.id+': unknown letter '+id);letters.push(id)}
    need((s.plats||[]).some(p=>x>=p[0]&&x<=p[0]+p[2]&&y<p[1]&&p[1]-y<45),`${s.id}: item ${k} at ${x} has no platform under it`)}
  for(const [id,x,y=GY] of s.npcs||[]){const n=NPCS[id];need(n,s.id+': unknown npc '+id);if(!n)continue;need(y===GY||s.plats.some(p=>x>p[0]&&x<p[0]+p[2]&&p[1]===y),s.id+': npc in the air '+id);
    need(!n.service||SERVICES[n.service],id+': unknown service');for(const w of n.wares||[])need(WARES[w],id+': unknown ware '+w)}
  for(const b of s.bosses||[])need(EN[b.t]&&EN[b.t].name,s.id+': unknown boss '+b.t),talk(b.before,s.id),talk(b.after,s.id);
  need(s.town||s.bosses,s.id+': a level needs a boss');
  for(let i=1;i<s.ground.length;i++)need(s.ground[i][0]-s.ground[i-1][1]<=80,s.id+': gap too wide at '+s.ground[i][0]);
}
for(const id in LETTERS)need(letters.filter(q=>q===id).length===1,'letter '+id+' must be placed exactly once');
for(const e in ENDINGS)talk(ENDINGS[e].talk,'ending '+e);
return bad.length?'DATA PROBLEMS\n'+bad.join('\n'):'data ok: '+STAGES.length+' stages, '+Object.keys(NPCS).length+' people, '+Object.keys(TALK).length+' dialogues, '+letters.length+' letters';
