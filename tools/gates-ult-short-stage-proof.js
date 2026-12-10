'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(process.argv[2]||'http://127.0.0.1:53171/');
 const result=await p.evaluate(()=>{
  const tests=[];
  for(const rec of [null,78,95,96]){
   toTitle();startTraining('gates',true);
   const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
   Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
   Object.assign(p,{x:120,y,z:0,face:1,inv:0,state:'idle',hp:650,maxHp:650,meter:ultCost(1,p),ultCool:0});
   Object.assign(e,{x:230,y,z:0,face:-1,inv:0,state:'idle',hp:650,maxHp:650,rooted:0,pinUntil:0,barrier:0});
   G.truck=null;G.wipe=0;
   // Test-only registration of the correct, pre-known defender for this fixed
   // fixture. The real production profile still has no way to obtain this set.
   if(rec)HULT.gates.pvpStage={fireAt:42,recoveryAt:rec,lockFrames:98,contains:(_origin,q)=>q===e};
   else delete HULT.gates.pvpStage;
   p.buf.ult=5;
   let cast=null,recovery=null,impact=null,cancelled=null,lastLocked=null,tower=null;
   for(let f=0;f<220;f++){
    Object.assign(e,{x:230,y,z:0,vx:0,vy:0,vz:0});
    const hp=e.hp;
    step();
    if(cast===null&&p.state==='ult')cast=G.frame;
    if(cast===null)continue;
    const at=G.frame-cast;
    if(recovery===null&&p.state!=='ult')recovery=at;
    if(G.ultStage?.anchors.has(e.uid))lastLocked=at;
    if(p.ultTok?.cancelledStage)cancelled??=at;
    if(e.hp<hp)impact??=at;
    const fx=G.hk.find(o=>o.by===p&&o.kind==='reboot');if(fx)tower??=fx.x;
   }
   tests.push({rec,recovery,impact,cancelled,lastLocked,tower,damage:650-e.hp});
  }
  delete HULT.gates.pvpStage;
  return tests;
 });
 for(const row of result)console.log(JSON.stringify(row));
 const [base,normal,same,extended]=result;
 assert.equal(base.recovery,78);assert.equal(base.impact,95);assert.ok(base.damage>0);
 assert.equal(normal.recovery,78);assert.equal(normal.damage,0);assert.equal(normal.cancelled,78);
 assert.equal(same.recovery,95);assert.equal(same.damage,0);assert.equal(same.cancelled,95);
 assert.equal(extended.recovery,96);assert.equal(extended.impact,95);assert.equal(extended.damage,base.damage);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});