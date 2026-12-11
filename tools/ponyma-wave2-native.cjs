'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),P=require('puppeteer-core');
(async()=>{const b=await P.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);
 await p.goto(process.argv[2]||'http://127.0.0.1:53317/');
 await p.waitForFunction(()=>PONY_NET.ready()&&SPR.ponyma?.naturalWidth,{polling:40,timeout:12000});
 await p.evaluate(()=>{
    const dc=CanvasRenderingContext2D.prototype.drawImage, baseSound=sfx;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
    const name=im?.src?.split('/').at(-1)?.split('?')[0];
    const q=G.players[0];if(q&&window.qaWatch&&window.qaWatch.f===G.frame&&name){
      if(name==='pony-acts.webp')qaWatch.acts.add(args[0]/args[2]);
      else if(name==='pony-props.webp')qaWatch.props.add(args[0]/args[2]);
      else if(name.startsWith('ponyma'))qaWatch.body.add(name);
    }return dc.call(this,im,...args);
 };
 sfx=(id,...args)=>{if(window.qaWatch&&id.startsWith('pm-'))qaWatch.sounds.add(id);return baseSound(id,...args);};
 window.seed=(pvp,dx,dy=0,z=0,guard=0,inv=0)=>{
     toTitle();let e;
     if(pvp){startTraining('ponyma',true);Object.assign(G.training,{invincible:false,noCooldown:false,collapsed:true,level:1});e=G.training.target;}
     else{SEL.i=CLASS_ORDER.indexOf('ponyma');startSolo();RUN.ult=true;Object.assign(RUN.sk,{gale:1,root:1,vac:1,beam:1});e=spawn('gob',true);e.trainingDummy=true;}
     const q=G.players[0],x=200,y=(GT+GB)/2-(dy>=89?20:0);
     Object.assign(q,{x,y,z:0,face:1,hp:120,maxHp:160,meter:ultCost(1,q),vx:0,vy:0,state:'idle',inv:0});
     Object.assign(e,{x:x+dx,y:y+dy,z,face:-1,hp:800,maxHp:800,inv,vx:0,vy:0,vz:0,guard,brk:false});
     G.truck=null;G.wipe=0;if(!pvp){G.enemies=[e];G.spawns=[];}window.qaE=e;window.trace=[];window.qaWatch={f:-1,acts:new Set(),props:new Set(),body:new Set(),sounds:new Set()};window.targetA=z;
     return [!!G.pvp,!!G.run,q.cls];
   };
   window.run=(n,holdZ=false)=>{const q=G.players[0],e=qaE;
     for(let f=0;f<n;f++){
       if(holdZ){e.z=targetA;e.vz=0;}
       const x=e.x,y=e.y,h=e.hp,old=q.state,root=e.pinUntil,hard=e.pvpSkillStunUntil,fr=G.frame;step(); if(G.frame!==qaWatch.f){qaWatch.f=G.frame;render();}
       if(e.hp<h||old!==q.state||root!==e.pinUntil||hard!==e.pvpSkillStunUntil)
         trace.push({frame:G.frame,old,state:q.state,cast:q.cast,atk:q.atk?.id,loss:h-e.hp,pin:(e.pinUntil||0)-G.frame,hard:(e.pvpSkillStunUntil||0)-G.frame,root:e.rooted,hurt:e.state,x:e.x,y:e.y});
     }return {q:[q.x,q.y,q.state,q.meter],e:[e.x,e.y,e.hp,e.state],trace:trace.slice(),effects:G.hk?.map(o=>[o.kind,o.t,o.life]),frame:G.frame,visual:Object.fromEntries(Object.entries(qaWatch).filter(([k])=>k!=="f").map(([k,z])=>[k,[...z]]))};};
 });
 const out={};const press=(key,n,hold=false)=>p.keyboard.press(key).then(()=>p.evaluate((n,h)=>run(n,h),n,hold));
 const seed=(pvp,dx,dy,z,guard,inv)=>p.evaluate((...args)=>seed(...args),pvp,dx,dy,z,guard,inv);
 for(const pvp of [false,true]){
   const key=pvp?'pvp':'solo',s=out[key]={};
   assert.deepEqual(await seed(pvp,100),[pvp,!pvp,'ponyma']);
   const set=await press('q',22);assert.ok(set.effects.some(o=>o[0]==='callpt'),JSON.stringify(set));
   await p.evaluate(()=>G.players[0].x+=140);const recall=await press('q',25);assert.equal(recall.q[0],200);
   assert.deepEqual(recall.visual.acts,[0,1]);assert.deepEqual(recall.visual.sounds,['pm-dial','pm-connected']);s.q={set,recall};s.e={};s.r={};s.f={};s.i={};
   for(const [slot,btn,n,dx] of [['e','e',85,130],['r','r',93,93],['f','f',170,120],['i','i',360,120]]){
     await seed(pvp,dx);s[slot].inside=await press(btn,n);
     assert.ok(s[slot].inside.visual.acts.length===2&&s[slot].inside.visual.props.length&&s[slot].inside.visual.sounds.length>=2,JSON.stringify([slot,s[slot].inside.visual]));assert.ok(s[slot].inside.trace.some(x=>x.loss>0),JSON.stringify([key,slot,s[slot].inside]));
     await seed(pvp,slot==='r'?160:680);s[slot].outside=await press(btn,n);
     assert.equal(s[slot].outside.e[2],800,JSON.stringify([key,slot,s[slot].outside]));
   }
   assert.ok(s.f.inside.trace.some(x=>x.pin===(pvp?90:36)),JSON.stringify(s.f.inside));
   if(pvp)assert.ok(s.i.inside.trace.some(x=>x.hard===90),JSON.stringify(s.i.inside));
 }
 await seed(true,120,0,64);out.fAir=await press('f',130,true);
 assert.ok(!out.fAir.trace.some(x=>x.pin>0),JSON.stringify(out.fAir));
  for(const pvp of [false,true])for(const [label,dx,dy,z] of [['inside-x',129,0,0],['edge-x',130,0,0],['inside-y',90,89,0],['edge-y',90,90,0],['air',90,0,64]]){
   await seed(pvp,dx,dy,z);const a=await press('r',65,z>0);const loss=800-a.e[2];
   if(label.startsWith('edge'))assert.equal(loss,0,JSON.stringify([pvp,label,a]));else if(label.startsWith('inside'))assert.ok(loss>0,JSON.stringify([pvp,label,a]));
   (out.wallBoundaries||=[]).push([pvp,label,loss,a.trace.filter(x=>x.loss)]);
 }
 await seed(true,93);const a=await press('r',12);
 assert.ok(a.trace.some(x=>x.loss>0));
 const walkIn=()=>p.evaluate(()=>{qaE.x=293;qaE.vx=0;return run(1);});
 const tooSoon=await walkIn();assert.equal(tooSoon.e[2],a.e[2]);
 await p.evaluate(()=>run(21));const again=await walkIn();assert.ok(again.e[2]<a.e[2]);
 out.wallReentry={a,tooSoon,again};
 await seed(true,120,0,0,240);out.fGuard=await press('f',150);
 assert.ok(out.fGuard.trace.some(x=>x.loss>0)&&!out.fGuard.trace.some(x=>x.pin>0),JSON.stringify(out.fGuard));
 await seed(true,120);await press('i',25);
 const armed=await p.evaluate(()=>{for(let i=0;i<450&&!(qaE.pvpSkillStunUntil>G.frame);i++)run(1);return qaE.pvpSkillStunUntil-G.frame;});
 assert.equal(armed,90);
 await p.evaluate(()=>{G.players[0].x=qaE.x-30;run(20);});
 const before=await p.evaluate(()=>qaE.hp);
 const jab=await press('j',12);assert.ok(jab.e[2]<before&&jab.e[3]==='hurt');
 const timing=await p.evaluate(()=>{
   const e=qaE,until=e.pvpSkillStunUntil;
   const early=run(until-G.frame-1),next=run(1);
   return [early.e[3],next.e[3],early.frame,next.frame];
 });
 assert.deepEqual(timing.slice(0,2),['hurt','idle']);out.iSustain={armed,jab,timing};
 assert.deepEqual(errors,[]);console.log(JSON.stringify(out,null,2));if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(out,null,2));
 }finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});







