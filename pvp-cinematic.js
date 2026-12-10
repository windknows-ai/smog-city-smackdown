'use strict';

// Timing is opt-in per authored hero (seconds). A mixed-version network room
// keeps the original timing until all playing clients support the cue protocol.
const CINE_PROFILE = Object.create(null);
const CINE_ART = Object.create(null);
const CINE_F_LOCAL = Object.create(null);
const CINE_GAP = 120; // Two seconds of actual battle frames between cut-ins.
const CINE_VERSION = 1;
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

function cineDuration(p, slot){
  const seconds = CINE_PROFILE[p.cls]?.[slot];
  if(!Number.isFinite(seconds)||seconds<=0) return 0;
  return Math.min(slot==='ult'?150:72, Math.max(12, Math.round(seconds*60)));
}

// Check against the input buffer, cast state, and cooldown as they will stand
// after the frame starts. The existing cast code still *applies* the action;
// this check never writes skill state, cooldowns, hp, stats, or energy.
function cineIntent(p){
  if(p.hp<=0||p.elim||p.out||p.netGone) return null;
  if(!NW_RACING.own(p)&&!NW_FOOTBALL.own(p)&&!NW_HOMELANDER.own(p)&&(!NW_SAITAMA.own(p)||AUTHORS_COMBAT.canIntro(p))&&CANDIDATE_RALLY.canCue(p)&&NW_LUFFY.canCue(p)&&NW_KOBE.canCue(p)&&p.buf.ult>1&&!(typeof NW_CAP!=='undefined'&&NW_CAP.releasing(p))&&!(typeof NW_IRON!=='undefined'&&NW_IRON.needsDevice(p,'ult'))&&!NW_HARRY.canContinue(p,'ult')&&!NW_STRANGE.recast(p)&&ultCmdState(p)&&p.meter>=NW_LUFFY.price(p,ultCost(1,p))) return 'ult';
  if(p.buf.beam<=1||!canCast(p, p.t+1)||!NW_GIL.canF(p)) return null;
  const nextFrame=G.frame+1, noCooldown=G.training?.noCooldown;
  const C=classOf(p), S=sigOf(p);
  for(const [i,k] of SLOTS.entries()){
    if(p.buf[k]<=1||(NW_FOOTBALL.own(p)&&!AUTHORS_COMBAT.canSkill(p,k))||NW_STRANGE.requiresPair(p,k)||NW_DUMBLE.noPoint(p,k)) continue;
    if(NW_HARRY.canContinue(p,k))return null;
    const s=C.sk[i], id=s[0], h=HK[id];
    if(typeof NW_IRON!=='undefined'&&NW_IRON.needsDevice(p,k))continue;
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
  if(G.state!=='play'||G.pvp?.st!=='fight'||G.pvp.wait||G.hitstop>0||G.frame<(G.cineNext||0)) return false;
  if(NET.role==='host'&&G.players.some(p=>p.peer&&!p.elim&&!p.netGone&&NET.inSeq[p.peer]?.cv!==CINE_VERSION)) return false;
  let choice=null;
  for(const p of G.players){
    const slot=cineIntent(p);
    const duration=slot&&cineDuration(p,slot);
    if(!duration) continue;
    const rank=(slot==='ult'?0:MAXP)+p.idx;
    if(!choice||rank<choice.rank) choice={rank, duration, slot, player:p.idx, uid:p.uid, skill:slot==='ult'?'ult':classOf(p).sk[3][0]};
  }
  if(!choice) return false;
  if(choice.slot==='ult')NW_STRANGE.preCine(G.players.find(p=>p.idx===choice.player&&p.uid===choice.uid));
  if(choice.slot==='ult')NW_HARRY.pre(G.players.find(p=>p.idx===choice.player&&p.uid===choice.uid));
  if(choice.slot==='ult')NW_DUMBLE.pre(G.players.find(p=>p.idx===choice.player&&p.uid===choice.uid));
  G.cine={...choice, id:++CINE_SEQ, elapsed:0};
  if(choice.slot==='ult'){
    const p=G.players.find(p=>p.uid===choice.uid);
    NW_LUFFY.lock(p); NW_GIL.lock(p); NW_KOBE.lock(p); CANDIDATE_RALLY.lock(p,G.cine);
  }
  return true;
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
  if(!Number.isInteger(duration)||duration<12||duration>(kind?150:72)||!Number.isInteger(t)||t<0||t>=duration||!G.players.some(p=>p.idx===player&&p.uid===uid)){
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
