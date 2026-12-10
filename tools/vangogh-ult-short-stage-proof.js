'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(process.argv[2]||'http://127.0.0.1:53171/');
 const results=await p.evaluate(()=>{
 const out=[];
 for(const [label,dy,lateDown,recovery] of [['neutral-opening-aim',60,false,null],['down-after-cue',60,true,null],['natural-full-ribbon',0,false,null],['correct-defender-fixed-78',0,false,78],['correct-defender-fixed-79',0,false,79]]){
  toTitle();startTraining('vangogh',true);G.truck=null;G.wipe=0;
  Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
  const p=ME=G.players[0],e=G.players[1],x0=333,y0=401;
  Object.assign(p,{x:x0,y:y0,z:0,face:1,hp:650,maxHp:650,meter:ultCost(1,p),inv:0,t:0,state:'idle',ultCool:0,vx:0,vy:0,vz:0});
  Object.assign(e,{x:x0+240,y:y0+dy,z:0,face:-1,hp:650,maxHp:650,barrier:0,inv:0,t:0,state:'idle'});
  devRelease(DEV.solo,'down');
  if(recovery)HULT.vangogh.pvpStage={fireAt:42,recoveryAt:recovery,lockFrames:82,contains:(_o,q)=>q===e};
  else delete HULT.vangogh.pvpStage;
  p.buf.ult=5;
  let cue=null,cast=null,recover=null,firstAim=null,lastLock=null,cancel=null;const hits=[];
  for(let i=0;i<280;i++){
   Object.assign(e,{x:x0+240,y:y0+dy,vx:0,vy:0});
   const before=e.hp,active=pvpCinematicView();
   step();
   if(cue===null&&pvpCinematicView()){
    cue={frame:G.frame,down:!!p.inp?.held?.down};
    if(lateDown)devPress(DEV.solo,'down');
   }
   if(cast===null&&p.state==='ult')cast=G.frame;
   if(cast===null)continue;
   const g=G.frame-cast;
   if(p.vgRibbon)firstAim??=p.vgRibbon.z;
   if(p.state!=='ult')recover??=g;
   if(G.ultStage?.anchors.has(e.uid))lastLock=g;
   if(p.ultTok?.cancelledStage)cancel??=g;
   if(e.hp<before)hits.push([g,Number((before-e.hp).toFixed(6))]);
  }
  out.push({label,cue,recover,firstAim,lastLock,cancel,hits,loss:650-e.hp});
 }
 delete HULT.vangogh.pvpStage;devRelease(DEV.solo,'down');
 return out;
 });
 for(const v of results)console.log(JSON.stringify(v));
 const [neutral,late,base,locked,extended]=results;
 assert.equal(neutral.cue.down,false);assert.equal(late.cue.down,false);
 assert.equal(neutral.firstAim,0);assert.equal(late.firstAim,111);
 assert.equal(neutral.loss,0);assert.ok(late.loss>0);
 assert.equal(base.recover,78);assert.equal(base.hits.at(-1)[0],78);
 assert.deepEqual(locked.hits,base.hits);
 assert.equal(locked.lastLock,77);assert.equal(extended.recover,79);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
