'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:58519/',final=process.argv.includes('--final');assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\/$/);
(async()=>{
 const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.5;});
 await p.goto(url+'?interactiveLobby=0',{waitUntil:'domcontentloaded'});
 const rows=[];
 for(const pvp of [false,true])for(const slot of ['root','vac'])for(const variant of (pvp?['clean','guard','shield','invulnerable','depth-out',...(final?['mover']:[])]:['clean','boss','depth-out',...(final?['mover']:[])])){
  await p.evaluate(({pvp,slot,variant})=>{
   toTitle();startTraining('tesla',pvp);Object.assign(G.training,{level:1,collapsed:true,freeEnergy:false,noCooldown:false,invincible:false,sparring:false});
   const a=ME=G.players[0],dummy=G.training.target,y=(GT+GB)/2;
   DEV.solo.pressed={};DEV.solo.held={};
   Object.assign(a,{x:280,y,z:0,face:1,state:'idle',vx:0,vy:0,vz:0,inv:0,meter:150});
   const e=variant==='boss'?spawn('golem',true):dummy;
   if(e!==dummy){dummy.remove=true;dummy.dead=true;G.training.target=e;G.training.lastHp=900;}
   Object.assign(e,{x:310,y:y+(variant==='depth-out'?74:0),z:0,state:pvp?'idle':'move',t:1,inv:0,guard:0,face:-1,
    vx:0,vy:0,vz:0,hp:900,maxHp:900,cd:250,stun:0,hardStun:0,pinUntil:0,rooted:0,barrier:variant==='shield'?500:0,trainingDummy:true});
   window.tsControl={a,e,y,slot,variant,pvp};
  },{pvp,slot,variant});
  await p.keyboard.press(slot==='root'?'e':'r');
  const o=await p.evaluate(()=>{
   const {a,e,slot,variant,pvp,y}=tsControl,windows=[],damages=[],phases=[];let last=false,recovery=null,motionOrigin=null,maxLockedMotion=0,motionOnUnlock=null,motionAfter=0;
   for(let i=0;i<200;i++){
    // Stationary ground witness; the role's native effects and statuses execute.
    if(variant!=='mover'||!windows.length){e.x=310;e.y=y+(variant==='depth-out'?74:0);e.vx=0;e.vy=0;e.vz=0;}
    if(variant==='guard'){e.guard=100;e.face=-1;}
    if(variant==='invulnerable')e.inv=10;
    const hp=e.hp;step();
    if(e.hp<hp)damages.push([G.frame,hp-e.hp]);
    const pin=e.pinUntil>G.frame;
    if(pin&&!last){windows.push({at:G.frame,until:e.pinUntil,amount:e.pinUntil-G.frame});if(variant==='mover'){e.trainingDummy=false;if(e.isP)G.training.sparring=true;a.x=900;a.y=y+70;}}
    if(variant==='mover'&&pin&&G.frame-windows[0].at>25){motionOrigin??=e.x;maxLockedMotion=Math.max(maxLockedMotion,Math.abs(e.x-motionOrigin));}
    if(!pin&&last){windows.at(-1).out=G.frame;motionOnUnlock=e.x;}
    if(motionOnUnlock!==null)motionAfter=Math.max(motionAfter,Math.abs(e.x-motionOnUnlock));
    last=pin;
    if(a.cast=== (slot==='root'?'tpcoil':'tpcage')&&a.state==='cast')phases.push(G.frame);
    if(phases.length&&a.state==='idle')recovery??=G.frame;
   }
   return {slot,pvp,variant,windows,damages,recovery,status:e.pinUntil,maxLockedMotion,motionAfter,shield:e.barrier,boss:!!e.T?.boss};
  });
  rows.push(o);
 }
 console.log(JSON.stringify(rows,null,1));assert.deepEqual(errors,[]);
 for(const r of rows){
  const eligible=['clean','boss','mover'].includes(r.variant),expected=r.boss?18:final?90:r.pvp?20:36;
  assert.ok(r.recovery!==null,JSON.stringify(r));
  if(eligible){
   assert.equal(r.windows.length,1,JSON.stringify(r));assert.equal(r.windows[0].amount,expected,JSON.stringify(r));assert.equal(r.windows[0].out-r.windows[0].at,expected,JSON.stringify(r));
  }else assert.deepEqual(r.windows,[],JSON.stringify(r));
  if(r.variant==='mover'){assert.ok(r.maxLockedMotion<.01,JSON.stringify(r));assert.ok(r.motionAfter>3,JSON.stringify(r));}
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
