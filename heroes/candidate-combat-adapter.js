/* Opt-in mechanics for candidates only. No permit without the specific source,
 * role, declared cast, and private proof copied onto that individual strike. */
const AUTHORS_COMBAT=(()=>{
 const profiles=new Map(),allowed=new WeakMap(),stages=new WeakMap(),downs=new WeakMap();
 function register(id, options){if(profiles.has(id))throw new Error('Duplicate authored policy '+id);profiles.set(id,Object.freeze(options));}
 function canSkill(p,k){return profiles.get(p.cls)?.canSkill?.(p,k)!==false;}
 function canIntro(p){return profiles.get(p.cls)?.canIntro?.(p)!==false;}
 function issue(p, source, slot, cast, targets=null){
   const info=profiles.get(p.cls);
   if(G.pvp?.st!=='fight'||!info||!source||source.p!==p||source.slot!==slot||info[slot]!==cast)return null;
   if(slot==='beam'&&source.cast!==cast)return null;
   if(slot==='ult'&&(!(targets instanceof Map)||source!==p.ultTok))return null;
   if(allowed.has(source))return null;
   const proof=Object.freeze({});
   allowed.set(source,{proof,p,targets,room:G,round:G.pvp.round});
   return proof;
 }
 function sourceAllows(source, attacker, target, strike){
   if(!source||!strike?.authoredContact||strike.reflected||strike.sig)return false;
   const a=allowed.get(source);
   return !!(a?.p===attacker&&a.proof===strike.authoredContact&&a.room===G&&G.pvp?.round===a.round&&
      (source.slot==='beam'||(source.slot==='ult'&&a.targets.has(target)&&G.frame<=a.expiry)));
 }
 function capture(p,source,contains,limit){
   if(!G.pvp)return null;
   if(stages.has(G))return null;
   const targets=new Map();
   for(const q of G.players)if(q!==p&&!sameSide(p,q)&&!q.netGone&&pvpHittable(q,true)&&contains(q))
     targets.set(q,{x:q.x,y:q.y,z:q.z});
   const proof=issue(p,source,'ult',profiles.get(p.cls)?.ult,targets);
   if(!proof)return null;
   const a=allowed.get(source);a.expiry=G.frame+limit;a.source=source;a.reactions=new Map();a.actorFree=!!profiles.get(p.cls)?.actorFree;
   stages.set(G,a);
   new18UltCueMark(p);
   if(!a.actorFree)clearInput(p);
   for(const q of targets.keys())freeze(q);
   return {proof,targets};
 }
 function current(){
   const s=stages.get(G);
   if(!s)return null;
   if(!G.pvp||G.pvp.st!=='fight'||G.pvp.round!==s.round||G.frame>s.expiry||
      !live(s.p)||s.p.netGone||s.p.ultTok!==s.source||['hurt','down','held'].includes(s.p.state)){
     finish(s);return null;
   }
   return s;
 }
 function clearInput(p){
   p.inp.held={};p.inp.runHold=0;p.runPend=0;
   for(const k in p.buf)p.buf[k]=0;
 }
 function freeze(p){
   const s=current(),point=s?.targets.get(p);
   if(s?.p===p){if(s.actorFree)return false;clearInput(p);return true;}
   if(!point||p.netGone||!live(p))return false;
   Object.assign(p,point,{vx:0,vy:0,vz:0});
   clearInput(p);
   return true;
 }
 function markDown(p,source,target){
   const defs=profiles.get(p.cls)?.downs;
   const frames=defs?.[source?.cast];
   if(G.pvp&&source?.p===p&&Number.isInteger(frames)&&frames>0&&target.state==='down'&&!target.brk&&target.hurtF===G.frame)
     downs.set(target,{frames,frame:target.hurtF,room:G});
 }
 function downFrames(p){
   const d=downs.get(p);
   return G.pvp&&!p.brk&&d?.room===G&&d.frame===p.hurtF?d.frames:48;
 }
 function finish(s){
   s.expiry=-1;stages.delete(G);
   for(const [q,v] of s.reactions)if(live(q)&&!q.netGone)Object.assign(q,v);
 }
 function remember(p,q,proof){
   const s=current();
   if(s?.p===p&&s.proof===proof&&s.targets.has(q))
     s.reactions.set(q,{vx:q.vx,vy:q.vy,vz:q.vz});
 }
 function close(p){
   const s=stages.get(G);
   if(s?.p===p)finish(s);
 }
 return {register,canSkill,canIntro,fixedUlt:p=>profiles.get(p.cls)?.fixedUlt===true,accountBarrier:(p,amount)=>{if(amount>0)profiles.get(p.cls)?.barrierSpent?.(p,amount);},needsPveSource:p=>profiles.get(p.cls)?.pveSource===true,issue,sourceAllows,capture,freeze,remember,markDown,downFrames,close,active:(p,proof)=>{const s=current();return !!(s?.p===p&&s.proof===proof);}};
})();
