'use strict';

// Timing is opt-in per authored hero (seconds). A mixed-version network room
// keeps the original timing until all playing clients support the cue protocol.
const CINE_PROFILE = Object.create(null);
const CINE_ART = Object.create(null);
const CINE_F_LOCAL = Object.create(null);
const CINE_GAP = 120; // Two seconds of actual battle frames between cut-ins.
const CINE_VERSION = 1;
const CINE_MAX = {beam:72, ult:150};
const CINE_F_EXTRA = 24; // 0.4 s at 60 ticks per second.
const CINE_SOUNDED = new WeakMap();
const CINE_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)');
let CINE_SEQ = 0;

function pvpCinematicView(){
  if(G.state!=='play'||G.pvp?.st!=='fight') return null;
  const c = NET.role==='guest' ? NET.cineView : G.cine;
  if(!c) return null;
  const progress = NET.role==='guest'
    ? Math.max(c.progress, Math.max(0, (performance.now()-c.started)*60/1000)/c.duration) : c.elapsed/c.duration;
  return {...c, progress:Math.min(1, progress), reducedMotion:CINE_MOTION.matches,
    shake:SET.shake&&!CINE_MOTION.matches};
}

function cineDuration(p, slot, extendF=true){
  const seconds = CINE_PROFILE[p.cls]?.[slot];
  if(!Number.isFinite(seconds)||seconds<=0) return 0;
  const base = Math.min(CINE_MAX[slot], Math.max(12, Math.round(seconds*60)));
  return slot==='beam'&&extendF ? base+CINE_F_EXTRA : base;
}

// Check against the input buffer, cast state, and cooldown as they will stand
// after the frame starts. The existing cast code still *applies* the action;
// this check never writes skill state, cooldowns, hp, stats, or energy.
function cineIntent(p){
  if(p.hp<=0||p.elim||p.out||p.netGone) return null;
  if(!NEW18_IDS.has(p.cls)&&!NW_RACING.own(p)&&!NW_FOOTBALL.own(p)&&!NW_HOMELANDER.own(p)&&(!NW_SAITAMA.own(p)||AUTHORS_COMBAT.canIntro(p))&&CANDIDATE_RALLY.canCue(p)&&NW_LUFFY.canCue(p)&&NW_KOBE.canCue(p)&&p.buf.ult>1&&ultCmdState(p)&&p.meter>=NW_LUFFY.price(p,ultCost(1,p))) return 'ult';
  if(p.buf.beam<=1||!canCast(p, p.t+1)||!NW_GIL.canF(p)) return null;
  const nextFrame=G.frame+1, noCooldown=G.training?.noCooldown;
  const C=classOf(p), S=sigOf(p);
  for(const [i,k] of SLOTS.entries()){
    if(p.buf[k]<=1||(NW_FOOTBALL.own(p)&&!AUTHORS_COMBAT.canSkill(p,k))) continue;
    const s=C.sk[i], id=s[0], h=HK[id];
    if(p.pinUntil>nextFrame&&(h?.move||SKTYPE[id]==='MOVE')) continue;
    if(GROUND_ONLY.has(id)&&p.z>0) continue;
    // A recast/recall is a continuation of an existing action, not a new cinematic.
    if(cineRecalls(p,k,h,nextFrame)) return null;
    const cap=S.chg?.[k]||0, cd=Math.max(0,(p.cds[k]||0)-1);
    const charge=(p.chg?.[k]??cap)+(cd<=0?1:0);
    if(!noCooldown&&(cap ? charge<=0 : cd-(p.awT>0?1:0)>0)) continue;
    if((s[3]||0)>p.meter) continue;
    return k==='beam' ? k : null;
  }
  return null;
}
function cineRecalls(p,k,h,frame){
  return CANDIDATE_RALLY.recallAllowed(p,k)&&NW_LUFFY.recall(p,k)&&NW_THOR.validRecall(p,k)&&!!(p.recall?.k===k && frame-p.recall.t<180 && h?.recall);
}

function pvpCinematicStart(){
  if(G.state!=='play'||G.pvp?.st!=='fight'||G.pvp.wait||G.ultStage||G.hitstop>0||G.frame<(G.cineNext||0)) return false;
  const guests = NET.role==='host' ? G.players.filter(p=>p.peer&&!p.elim&&!p.netGone) : [];
  if(guests.some(p=>NET.inSeq[p.peer]?.cv!==CINE_VERSION)) return false;
  // Older guests reject F cues longer than the original protocol limit.
  const extendF = guests.every(p=>NET.inSeq[p.peer]?.longF);
  let choice=null;
  for(const p of G.players){
    const slot=cineIntent(p);
    const duration=slot&&cineDuration(p,slot,extendF);
    if(!duration) continue;
    const rank=(slot==='ult'?0:MAXP)+p.idx;
    if(!choice||rank<choice.rank) choice={rank, duration, slot, player:p.idx, uid:p.uid, skill:slot==='ult'?'ult':classOf(p).sk[3][0]};
  }
  if(!choice) return false;
  if(choice.slot==='ult'){
    const caster=G.players.find(p=>p.uid===choice.uid);
    G.ultStageCue=caster&&!NEW18_IDS.has(caster.cls)?captureUltStage(caster):null;
  }
  G.cine={...choice, id:++CINE_SEQ, elapsed:0};
  if(choice.slot==='ult'){
    const p=G.players.find(p=>p.uid===choice.uid);
    NW_LUFFY.lock(p); NW_GIL.lock(p); NW_KOBE.lock(p); CANDIDATE_RALLY.lock(p,G.cine);
  }
  return true;
}

// Only explicitly authored attack stages may pin a target. The shot's true
// damage routines still apply their usual per-segment geometry and defenses.
function captureUltStage(p){
  let profile=p&&HULT[p.cls]?.pvpStage;
  if(profile&&['rock','arnold'].includes(p.cls)&&NEW18_IDS.has(p.cls))profile={...profile,firstAttackTail:true,new18Opening:true};
  if(!G.pvp||!profile)return null;
  const pose={x:p.x,y:p.y,z:p.z,face:p.face};
  const origin=profile.openingOrigin?.(p,pose)??pose;
  const anchors=new Map();
  for(const q of G.players)if(q.uid!==p.uid&&!sameSide(p,q)&&live(q)&&!q.netGone&&profile.contains(origin,q)){
    anchors.set(q.uid,{x:q.x,y:q.y,z:q.z});
  }
  return {caster:p,uid:p.uid,round:G.pvp.round,origin,anchors,profile,frame:G.frame,until:G.frame+profile.lockFrames};
}
function pvpPulseStage(fireAt,recoveryAt){
  return {fireAt,recoveryAt,lockFrames:fireAt+2,onePulse:true,contains:(origin,q)=>inAutoRange(q,origin.x,origin.y)};
}
// Picasso and Pony Ma reserve targets until their existing frame-42 acquisition.
// Their resulting canvas/read effects own the target list, not a lingering pose lock.
function pvpAcquireOpening(recoveryAt){
  return {fireAt:42,recoveryAt,lockFrames:44,paintReadOpening:true,contains:(origin,q)=>pvpHittable(q,true)&&inAutoRange(q,origin.x,origin.y)};
}
function finishPaintReadOpening(p){
  const stage=p.ultTok?.stage;
  if(!stage?.profile.paintReadOpening)return;
  for(const q of G.players)if(stage.anchors.has(q.uid))lockUltStagePose(q);
  stage.finished=true;
}
function beginUltStage(p){
  if(!G.pvp)return;
  const saved=G.ultStageCue;G.ultStageCue=null;
  const stage=saved?.caster===p&&saved.uid===p.uid&&saved.round===G.pvp.round&&G.frame<=saved.frame+1?saved:captureUltStage(p);
  if(!stage)return;
  // Settle a committed cast on the first resumed simulation tick, without a new pose hold.
  if(stage.profile.commitOnly){
    p.ultTok.opening=stage;
    if(stage.profile.settle)srcRun(p.ultTok,()=>stage.profile.settle(p,stage));
    return;
  }
  stage.until=G.frame+stage.profile.lockFrames;
  stage.source=p.ultTok;stage.source.anchors=stage.anchors;stage.source.stage=stage;
  if(stage.profile.paintReadOpening){
    (G.paintReadPoseStages??=[]).push(stage);
    return;
  }
  if(stage.profile.firstAttackTail){
    // Keep per-cast eligibility separate from the shorter positional hold.
    stage.source.anchors=new Map(stage.anchors);
    (G.firstAttackPoseTails??=[]).push(stage);
    return;
  }
  if(stage.profile.ronaldoUltTail||stage.profile.turingTape||stage.profile.bidenRail||stage.profile.yuanField||stage.profile.davinciOpening||stage.profile.mendeleevOpening||stage.profile.altmanOpening){
    stage.started=G.frame;
    if(stage.profile.ronaldoUltTail)(G.ronaldoUltTails??=[]).push(stage);
    else if(stage.profile.turingTape)(G.turingPoseTapes??=[]).push(stage);
    else if(stage.profile.bidenRail)(G.bidenPoseRails??=[]).push(stage);
    else if(stage.profile.yuanField)(G.yuanPoseFields??=[]).push(stage);
    else if(stage.profile.davinciOpening)(G.davinciPoseSeats??=[]).push(stage);
    else if(stage.profile.mendeleevOpening)(G.mendeleevPoseCells??=[]).push(stage);
    else (G.altmanPosePulses??=[]).push(stage);
    return;
  }
  G.ultStage=stage;
}
function activeUltStage(){
  const s=G.ultStage;
  if(s&&(!G.pvp||G.pvp.st!=='fight'||s.round!==G.pvp.round||!live(s.caster)||s.caster.netGone||
    s.caster.uid!==s.uid||s.caster.state!=='ult'||s.caster.ultTok!==s.source||!G.players.includes(s.caster)||G.frame>s.until)){
    s.source.cancelledStage=true;
    G.ultStage=null;return null;
  }
  return s||null;
}
// These separately approved pose tails do not hold the global cast gate.
function detachUltPoseTail(p){
  const s=G.ultStage;
  const key=p.cls==='trump'?'trumpUltTail':p.cls==='gates'?'gatesUltTail':null;
  if(!key||s?.caster!==p||s.source!==p.ultTok||!s.profile[key])return;
  G[key]=s;
  G.ultStage=null;
}
function ultPoseTail(key){
  const s=G[key];
  if(s&&(!G.pvp||G.pvp.st!=='fight'||s.round!==G.pvp.round||!live(s.caster)||
    s.caster.netGone||s.caster.uid!==s.uid||!G.players.includes(s.caster)||G.frame>s.until)){
    s.source.cancelledStage=true;
    G[key]=null;
    return null;
  }
  return s||null;
}
// Ronaldo never globally blocked other fighters' casts outside his footprint.
function ronaldoPoseTails(){return runningPoseTails(G.ronaldoUltTails);}
function bidenPoseRails(){
  const stages=runningPoseTails(G.bidenPoseRails);
  for(const s of stages){
    for(const uid of s.anchors.keys()){
      const q=G.players.find(q=>q.uid===uid);
      if(!q||q.hp<=0||q.ko||q.netGone)s.anchors.delete(uid);
    }
    if(!s.anchors.size)s.finished=true;
  }
  return stages;
}
function yuanPoseFields(){return pruneDepartedPoseAnchors(runningPoseTails(G.yuanPoseFields));}
function davinciPoseSeats(){return pruneDepartedPoseAnchors(runningPoseTails(G.davinciPoseSeats));}
function mendeleevPoseCells(){return pruneDepartedPoseAnchors(runningPoseTails(G.mendeleevPoseCells));}
function paintReadPoseOpenings(){return pruneDepartedPoseAnchors(runningPoseTails(G.paintReadPoseStages));}
function altmanPosePulses(){return pruneDepartedPoseAnchors(runningPoseTails(G.altmanPosePulses));}
function turingPoseTapes(){return pruneDepartedPoseAnchors(runningPoseTails(G.turingPoseTapes));}
function firstAttackPoseTails(){return pruneDepartedPoseAnchors(runningPoseTails(G.firstAttackPoseTails));}
function pruneDepartedPoseAnchors(stages){
  for(const s of stages){
    for(const uid of s.anchors.keys()){
      const q=G.players.find(q=>q.uid===uid);
      if(!q||q.hp<=0||q.ko||q.netGone)s.anchors.delete(uid);
    }
    if(!s.anchors.size)s.finished=true;
  }
  return stages;
}
function runningPoseTails(stages){
  if(!stages)return [];
  for(let i=stages.length-1;i>=0;i--){
    const s=stages[i],p=s.caster;
    if(s.finished)stages.splice(i,1);
    else if(!G.pvp||G.pvp.st!=='fight'||s.round!==G.pvp.round||(!s.emittedTape&&!s.emittedRail&&!s.emittedFields&&!s.emittedSupper&&!s.emittedCells&&(!live(p)||p.netGone))||
      p.uid!==s.uid||!G.players.includes(p)||G.frame>s.until||
      (!s.recovered&&!s.emittedFirstAttack&&!s.emittedTape&&!s.emittedRail&&!s.emittedFields&&!s.emittedSupper&&!s.emittedCells&&!s.emittedAltman&&(p.state!=='ult'||p.ultTok!==s.source))){
      s.source.cancelledStage=true;
      stages.splice(i,1);
    }
  }
  return stages;
}
function lockUltStagePose(p,clearInput=false){
  const pending=G.ultStageCue;
  // The defender can be iterated before the caster on the resume tick.
  // Honor that one tick's reservation without accepting any new target.
  const reserve=pending&&G.pvp?.st==='fight'&&pending.round===G.pvp.round&&G.frame===pending.frame+1;
  const stage=activeUltStage()||(reserve?pending:null);
  const trump=ultPoseTail('trumpUltTail'),gates=ultPoseTail('gatesUltTail'),ronaldo=ronaldoPoseTails().find(s=>s.anchors.has(p.uid));
  const older=trump?.anchors.has(p.uid)?trump:null;
  const gate=gates?.anchors.has(p.uid)&&(!older||gates.frame<older.frame)?gates:older;
  const other=ronaldo?.anchors.has(p.uid)&&(!gate||ronaldo.frame<gate.frame)?ronaldo:gate;
  const tape=turingPoseTapes().find(s=>s.anchors.has(p.uid));
  const next=tape&&(!other||tape.frame<other.frame)?tape:other;
  const rail=bidenPoseRails().find(s=>s.anchors.has(p.uid));
  const earlier=rail&&(!next||rail.frame<next.frame)?rail:next;
  const field=yuanPoseFields().find(s=>s.anchors.has(p.uid));
  const liveField=field&&(!earlier||field.frame<earlier.frame)?field:earlier;
  const seat=davinciPoseSeats().find(s=>s.anchors.has(p.uid));
  const liveSeat=seat&&(!liveField||seat.frame<liveField.frame)?seat:liveField;
  const cell=mendeleevPoseCells().find(s=>s.anchors.has(p.uid));
  const liveCell=cell&&(!liveSeat||cell.frame<liveSeat.frame)?cell:liveSeat;
  const pulse=altmanPosePulses().find(s=>s.anchors.has(p.uid));
  const livePulse=pulse&&(!liveCell||pulse.frame<liveCell.frame)?pulse:liveCell;
  const first=firstAttackPoseTails().find(s=>s.anchors.has(p.uid));
  const established=first&&(!livePulse||first.frame<livePulse.frame)?first:livePulse;
  const opening=paintReadPoseOpenings().find(s=>s.anchors.has(p.uid));
  const chosen=(opening&&(!established||opening.frame<established.frame)?opening:established)||stage;
  const a=chosen?.anchors.get(p.uid);
  if(!a||!live(p)||p.netGone)return false;
  Object.assign(p,a);
  if(clearInput){
    p.inp.held={};p.inp.runHold=0;p.runPend=0;
    for(const k in p.buf)p.buf[k]=0;
  }
  return chosen.profile.ronaldoUltTail||chosen.profile.turingTape||chosen.profile.bidenRail||chosen.profile.yuanField||chosen.profile.davinciOpening||chosen.profile.mendeleevOpening||chosen.profile.altmanOpening||chosen.profile.paintReadOpening||chosen.profile.firstAttackTail?chosen:true;
}
function closeUltStage(p){
  const scoped=p.ultTok?.stage;
  if(scoped?.profile.new18Opening&&scoped.source===SRC){scoped.finished=true;return;}
  if(G.ultStage?.source===SRC&&G.ultStage.caster===p){
    for(const q of G.players)lockUltStagePose(q);
    G.ultStage=null;
  }
}

// -1: still frozen; 1: resume the same simulation frame; 0: no hold.
// Release retains all pre-cut-in inputs. New combat edges accumulated during
// the hold are dropped, while held directions are sampled on the resume tick.
function pvpCinematicAdvance(){
  if(!G.cine) return 0;
  if(++G.cine.elapsed < G.cine.duration) return -1;
  G.cine=null;
  G.cineNext=G.frame+CINE_GAP;
  if(NET.role==='host'&&NET.room&&G.cinePeers){
    const peers=NET.room.peers(), active=new Set(peers.map(p=>p.peer));
    hostPeers(peers, [...G.cinePeers.values()].filter(p=>!active.has(p.peer)));
    G.cinePeers=null;
  }
  return 1;
}

function pvpLocalBeamActor(p,cue){
  if(cue?.slot!=='beam'||p.idx!==cue.player||p.uid!==cue.uid)return p;
  const cast=cue.skill, wind=Math.max(1,HK[cast]?.at||8);
  const actor={...p,state:'cast',cast,t:Math.max(1,Math.floor(cue.progress*wind)), vx:0,vy:0,lean:0,spinA:0,inv:0};
  // Mbappe's authored pose uses the cue timeline. A battle-tick crossfade
  // would stay frozen behind it and draw a second, unrelated body.
  if(p.cls==='mbappe'){actor.kfKey=undefined;actor.kfFrom=undefined;}
  return actor;
}

function drawPvpCinematic(localPass=false, cue=pvpCinematicView()){
  if(!cue || localPass!==(cue.slot==='beam')) return;
  const p=G.players.find(p=>p.idx===cue.player&&p.uid===cue.uid);
  const art=p&&CINE_ART[p.cls];
  if(!art) return;
  ctx.save();
  try {
    if(CINE_SOUNDED.get(G)!==cue.id){
      CINE_SOUNDED.set(G,cue.id);
      art.sound?.(cue,p);
    }
    if(cue.slot==='beam'){
      // Native world camera. A physical canvas clip protects the arena even if
      // a future callback accidentally paints a backdrop or applies a transform.
      const draw=CINE_F_LOCAL[p.cls];
      if(!draw)return;
      const y=p.y-(p.z||0);
      ctx.beginPath();ctx.rect(p.x-208,y-184,416,290);ctx.clip();
      draw(p,cue,ctx);
    }else art(p,cue,ctx);
  } catch(err) { console.warn('Cinematic artwork skipped:',err); }
  finally { ctx.restore(); }
}

function drawPvpSkillName(cue){
  if(G.state!=='play'||G.pvp?.st!=='fight'||!cue)return;
  const p=G.players.find(a=>a.idx===cue.player&&a.uid===cue.uid);
  if(!p)return;
  const hero=classOf(p), ult=cue.slot==='ult', title=L(ult?hero.ult:hero.sk[3]?.[1]);
  if(!title)return;
  if((p.cls==='rock'&&ROCK?.plaque(ctx,title,cue))||(p.cls==='arnold'&&ARNOLD?.plaque(ctx,title,cue)))return;
  if((NW_RACING.own(p)||NW_FOOTBALL.own(p)||NW_HOMELANDER.own(p)||NW_ZHUGE.own(p))&&CINE_PROFILE[p.cls]?.paintTitle?.(p,title,cue))return;
  MOVE_TITLE_ART.paint(ctx,p.cls,title,cue,{training:!!G.training,players:G.players.length,zh:LANG==='zh'});
}

function cinePack(){
  const c=G.cine;
  return c ? [c.id,c.player,c.uid,c.slot==='ult'?1:0,c.elapsed,c.duration,c.skill] : 0;
}

function cineReceive(cf, epoch){
  const ce=Math.max(0,num(epoch)|0), before=NET.cineEpoch||0;
  if(ce>before){
    // Counts are meaningful only within one announced cue epoch. This avoids
    // replaying presses from before a late cue packet arrived at the guest.
    NET.cineEpoch=ce; NET.myCounts={}; NET.rr=[0,0]; NET.lastIn='';
  }
  if(G.state!=='play'||G.pvp?.st!=='fight'||!Array.isArray(cf)||cf[0]!==ce){
    NET.cineView=null;
    return;
  }
  const [id,player,uid,kind,t,duration,skill]=cf, prev=NET.cineView;
  if(!Number.isInteger(duration)||duration<12||duration>(kind?CINE_MAX.ult:CINE_MAX.beam+CINE_F_EXTRA)||!Number.isInteger(t)||t<0||t>=duration||!G.players.some(p=>p.idx===player&&p.uid===uid)){
    NET.cineView=null;
    return;
  }
  const started=prev?.id===id?prev.started:performance.now()-t*1000/60;
  NET.cineView={id,player,uid,slot:kind?'ult':'beam',skill:str(skill,32),elapsed:t,duration,progress:t/duration,started};
  // Snap to the authoritative stopped pose, not the pre-hold interpolation
  // buffer. Keep network I/O running; don't extrapolate the fight during hold.
  for(const list of [G.players,G.enemies,G.props,G.mols]) for(const p of list){
    if(p.nx===undefined) continue;
    p.x=p.nx;p.y=p.ny;if(p.nz!==undefined)p.z=p.nz;
    if(prev?.id!==id)p.sb=[];
  }
}

/* Private New18 I: report the accepted native move on its own visual channel.
   A cue never writes movement/input state. Native opening captures own holds. */
const NEW18_ULT_CUE_FRAMES=44;
function new18UltCastCounts(){
  if(G.pvp?.st!=='fight'||!DEBUT_ROSTER.length)return null;
  return new Map(G.players.filter(p=>NEW18_IDS.has(p.cls)).map(p=>[p,[G.pvp.stats[p.idx]?.casts[SLOTS.length]||0,p.ultTok]]));
}
function new18UltCueMark(p){
  if(G.pvp?.st==='fight'&&p&&NEW18_IDS.has(p.cls))G.new18UltCue={player:p.idx,uid:p.uid,frame:G.frame};
}
function new18UltObserve(before){
  if(!before)return;
  for(const [p,[casts,token]] of before){
    if((G.pvp.stats[p.idx]?.casts[SLOTS.length]||0)<=casts&&p.ultTok===token)continue;
    new18UltCueMark(p);
  }
}
function new18UltCuePack(){
  const c=G.new18UltCue;
  if(!c||G.pvp?.st!=='fight'||G.frame-c.frame>=NEW18_ULT_CUE_FRAMES)return undefined;
  return [c.player,c.uid,c.frame];
}
function new18UltCueReceive(row,hostFrame){
  G.new18UltCue=null;
  if(!Array.isArray(row)||row.length!==3||G.pvp?.st!=='fight')return;
  const [player,uid,frame]=row;
  if(![player,uid,frame,hostFrame].every(Number.isInteger)||frame>hostFrame||hostFrame-frame>=NEW18_ULT_CUE_FRAMES)return;
  if(G.players.some(p=>p.idx===player&&p.uid===uid&&NEW18_IDS.has(p.cls)))G.new18UltCue={player,uid,frame,hostFrame,received:performance.now()};
}
function new18UltCueView(){
  const c=G.new18UltCue;
  if(!c||G.state!=='play'||G.pvp?.st!=='fight')return null;
  const age=NET.role==='guest' ? c.hostFrame-c.frame+Math.max(0,(performance.now()-c.received)*.06) : G.frame-c.frame;
  if(!Number.isFinite(age)||age<0||age>=NEW18_ULT_CUE_FRAMES)return null;
  if(!G.players.some(p=>p.uid===c.uid&&p.idx===c.player&&live(p)))return null;
  return {...c,slot:'ult',skill:'ult',progress:age/NEW18_ULT_CUE_FRAMES,reducedMotion:CINE_MOTION.matches,scoped:true,shake:false};
}
