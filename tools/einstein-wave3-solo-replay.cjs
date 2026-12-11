'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:58419/',fixed=process.argv.includes('--accepted-audio');assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\/$/);
(async()=>{
 const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.5;});
 await p.goto(url+'?interactiveLobby=0',{waitUntil:'domcontentloaded'});
 const rows=[];
 for(const pvp of [false,true])for(const kind of ['self-replay','no-hit','outside-at-opening-later-capture',...(pvp?['protected-at-expiry']:[])]){
  await p.evaluate(({pvp,kind})=>{
   toTitle();startTraining('einstein',pvp);Object.assign(G.training,{level:1,collapsed:true,noCooldown:false,freeEnergy:false,invincible:false,sparring:false});
   const a=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
   DEV.solo.pressed={};DEV.solo.held={};
   Object.assign(a,{x:350,y,z:0,face:1,state:'idle',vx:0,vy:0,vz:0,inv:0,meter:160});
   Object.assign(e,{x:kind==='outside-at-opening-later-capture'?665:510,y,z:0,face:-1,state:pvp?'idle':'move',hp:900,maxHp:900,inv:0,trainingDummy:true,vx:0,vy:0,vz:0,barrier:0,guard:0,stun:0,hardStun:0});
   window.audit={pvp,kind,a,e,hold:new Set(),sounds:[],marks:{},cinematic:null};
   const f=sfx;window.lastFTraceFn=f;sfx=function(id,...args){audit.sounds.push([G.frame,id]);return f(id,...args);};
  },{pvp,kind});
  await p.keyboard.press('f');
  await p.evaluate(()=>{
   const {a,e,pvp,kind}=audit;let tape;
   for(let t=0;t<140;t++){
    step();const cine=pvpCinematicView();
    if(cine)audit.cinematic??=cine.slot;
    if(pvpFStopHas(e,livePvpFStops()))audit.hold.add(G.frame);
    if(a.cast==='esrewind'&&a.state==='cast')audit.marks.cast??=G.frame;
    tape=G.hk.find(o=>o.kind==='rewind');if(tape)audit.marks.spawn??=G.frame;
    if(tape&&a.state==='idle'){audit.marks.bodyEnd=G.frame;break;}
   }
   audit.tape=tape;audit.paid=160-a.meter;audit.capturedAtOpen=tape?.hp0?.has(e)||false;
   if(kind==='no-hit')e.y+=82;
   if(kind==='outside-at-opening-later-capture'){e.x=510;step();audit.capturedAfterMove=tape?.hp0?.has(e)||false;}
  });
  await p.keyboard.press('e');
  const out=await p.evaluate(()=>{
    let first,tapeOut,contactFrame,opticFx=false;
    const {a,e,tape,kind,hold,cinematic,paid,sounds,marks,capturedAtOpen,capturedAfterMove,pvp}=audit;
    for(let t=0;t<300;t++){
      if(kind==='protected-at-expiry'&&first&&tape.t>=173)e.inv=100;
      const old=e.hp;step();
      if(e.hp<old&&first===undefined){first=G.frame;contactFrame={old,new:e.hp};if(kind==='self-replay'||kind==='protected-at-expiry')e.x=700;}
      opticFx||=G.hk.some(o=>o.kind==='es-optic-hit');
      if(!G.hk.includes(tape)){tapeOut=G.frame;break;}
    }
    sfx=lastFTraceFn;
    return {pvp,kind,paid,cinematic,marks,first,hold:[...hold],captureCount:tape.hp0?.size??0,capturedAtOpen,capturedAfterMove,tapeOut,opticFx,contactFrame,finalHP:e.hp,replay:(contactFrame?.new??900)-e.hp,sounds};
  });
  rows.push(out);
 }
 console.log(JSON.stringify(rows,null,1));assert.deepEqual(errors,[]);
 for(const r of rows){
  assert.equal(r.paid,50);assert.equal(r.cinematic,r.pvp?'beam':null);
  if(r.pvp){assert.ok(r.hold.length>0);assert.equal(r.hold.at(-1),r.marks.bodyEnd-1);}else assert.deepEqual(r.hold,[]);
  assert.equal(r.tapeOut-r.marks.spawn,179);
  if(r.kind==='no-hit'){assert.equal(r.finalHP,900);assert.equal(r.first,undefined);assert.ok(!r.sounds.some(s=>s[1]==='es-replay'||s[1]==='es-optic-contact'));}
  else{assert.ok(r.first&&r.opticFx);if(fixed)assert.ok(r.sounds.some(s=>s[0]===r.first&&s[1]==='es-optic-contact'));}
  if(r.kind==='protected-at-expiry'){
   assert.equal(r.replay,0);assert.equal(r.sounds.some(s=>s[1]==='es-replay'),!fixed);
  }else if(r.kind!=='no-hit'){
   assert.ok(r.replay>0);assert.ok(r.sounds.some(s=>s[1]==='es-replay'&&s[0]===r.tapeOut));
  }
  if(r.kind==='outside-at-opening-later-capture'){assert.equal(r.capturedAtOpen,false);assert.equal(r.capturedAfterMove,true);}
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
