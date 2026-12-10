'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(process.argv[2]||'http://127.0.0.1:53171/');
 const result=await p.evaluate(()=>{
  const tests=[];
  for(const rec of [null,78,81,82]){
   toTitle();startTraining('trump',true);
   const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
   Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
   Object.assign(p,{x:120,y,z:0,face:1,inv:0,state:'idle',hp:650,maxHp:650,meter:ultCost(1,p),ultCool:0});
   Object.assign(e,{x:460,y,z:0,face:-1,inv:0,state:'idle',hp:650,maxHp:650,rooted:0,pinUntil:0,barrier:0});
   G.truck=null;G.wipe=0;
   // Test-only registration of the correct, pre-known defender for this fixed
   // fixture. The real production profile still has no way to obtain this set.
   if(rec)HULT.trump.pvpStage={fireAt:42,recoveryAt:rec,lockFrames:83,contains:(_origin,q)=>q===e};
   else delete HULT.trump.pvpStage;
   p.buf.ult=5;
   let cast=null,recovery=null,impact=null,cancelled=null,lastLocked=null,tower=null;
   for(let f=0;f<220;f++){
    Object.assign(e,{x:460,y,z:0,vx:0,vy:0,vz:0});
    const hp=e.hp;
    step();
    if(cast===null&&p.state==='ult')cast=G.frame;
    if(cast===null)continue;
    const at=G.frame-cast;
    if(recovery===null&&p.state!=='ult')recovery=at;
    if(G.ultStage?.anchors.has(e.uid))lastLocked=at;
    if(p.ultTok?.cancelledStage)cancelled??=at;
    if(e.hp<hp)impact??=at;
    const fx=G.hk.find(o=>o.by===p&&o.kind==='ttower');if(fx)tower??=fx.x;
   }
   tests.push({rec,recovery,impact,cancelled,lastLocked,tower,damage:650-e.hp});
  }
  delete HULT.trump.pvpStage;
  // Conflicting FFA opening sources have identical XYZ/face but different
  // legitimate tower locations. The non-caster protection layout stays fixed
  // in the same world; merely changing which Trump initiated defines this result.
  toTitle();startTraining('trump',true);G.pvp.teams=false;
  const y=(GT+GB)/2;G.players=['trump','trump','odin','odin'].map((cls,i)=>{
   const q=mkPlayer(i,[],'solo',null,cls);
   return Object.assign(q,{uid:100+i,x:[120,120,750,900][i],y,z:0,face:1,inv:i===0?150:0,
    hp:650,maxHp:650,state:'idle'});
  });
  const target=G.players[3],argumentLists=[],worldBefore=G.players.map(q=>[q.uid,q.x,q.inv]);
  HULT.trump.pvpStage={lockFrames:83,contains:function(origin,q){if(q===target)argumentLists.push([Object.keys(origin).sort(),q.uid,arguments.length]);return false;}};
  const centers=[];
  for(const caster of G.players.slice(0,2)){
   captureUltStage(caster);
   const n=G.hk.length;
   srcRun(mkSrc(caster,'ult'),()=>HULT.trump.tick(caster,1,true));
   const tower=G.hk.slice(n).find(o=>o.by===caster&&o.kind==='ttower');
   centers.push({caster:caster.uid,x:tower.x,targetInFootprint:inAutoRange(target,tower.x,tower.y)});
   G.hk.length=n;
  }
  delete HULT.trump.pvpStage;
  return {tests,argumentLists,worldBefore,centers};
 });
 console.log(JSON.stringify(result,null,2));
 const [base,keep,sameFrame,extended]=result.tests;
 assert.equal(base.recovery,78);assert.equal(base.impact,81);assert.ok(base.damage>0);
 assert.equal(keep.recovery,78);assert.equal(keep.damage,0);assert.ok(keep.cancelled<81);
 assert.equal(sameFrame.recovery,81);assert.equal(sameFrame.damage,0);assert.equal(sameFrame.cancelled,81);
 assert.equal(extended.recovery,82);assert.equal(extended.impact,81);assert.equal(extended.damage,base.damage);
 assert.deepEqual(result.argumentLists[0],result.argumentLists[1]);
 assert.deepEqual(result.centers.map(o=>[o.x,o.targetInFootprint]),[[120,false],[750,true]]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
