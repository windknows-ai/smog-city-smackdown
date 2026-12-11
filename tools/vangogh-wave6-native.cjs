'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),P=require('puppeteer-core');
(async()=>{const b=await P.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);
 await p.goto(process.argv[2]||'http://127.0.0.1:53866/');
 await p.waitForFunction(()=>VG_ART.ready()&&VG_ART.warmBasics()&&SPRK.vangogh[2]?.naturalWidth&&SPR.vangogh?.naturalWidth,{polling:40,timeout:12000});
 await p.evaluate(()=>{
    const dc=CanvasRenderingContext2D.prototype.drawImage, baseSound=sfx;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
    const name=im?.src?.split('/').at(-1)?.split('?')[0];
    const q=G.players[0];if(q&&window.qaWatch&&window.qaWatch.f===G.frame&&name){
      if(im.src.includes('/fx/vangogh-'))qaWatch.props.add(name);
      else if(name.startsWith('vangogh'))qaWatch.body.add(name);
    }return dc.call(this,im,...args);
 };
 sfx=(id,...args)=>{if(window.qaWatch&&id.startsWith('vg-'))qaWatch.sounds.add(id);return baseSound(id,...args);};
 window.seed=(pvp,dx,dy=0,z=0,guard=0,inv=0,x=300,boss=false)=>{
     toTitle();Math.random=()=>.99;let e;
     if(pvp){startTraining('vangogh',true);Object.assign(G.training,{invincible:false,noCooldown:false,collapsed:true,level:1});e=G.training.target;}
     else{SEL.i=CLASS_ORDER.indexOf('vangogh');startSolo();RUN.ult=true;Object.assign(RUN.sk,{gale:1,root:1,vac:1,beam:1});e=spawn(boss?'golem':'gob',true);e.trainingDummy=true;}
     const q=G.players[0],y=(GT+GB)/2;
     Object.assign(q,{x,y,z:0,face:1,hp:120,maxHp:160,meter:ultCost(1,q),vx:0,vy:0,state:'idle',inv:0});
     Object.assign(e,{x:x+dx,y:y+dy,z,face:-1,hp:800,maxHp:800,inv,vx:0,vy:0,vz:0,guard,brk:false});
     G.truck=null;G.wipe=0;if(!pvp){G.enemies=[e];G.spawns=[];}window.qaE=e;window.trace=[];window.gears=new Set();window.qaWatch={f:-1,acts:new Set(),props:new Set(),body:new Set(),sounds:new Set()};window.targetA=z;
     return [!!G.pvp,!!G.run,q.cls];
   };
   window.run=(n,holdZ=false)=>{const q=G.players[0],e=qaE;
     for(let f=0;f<n;f++){
       if(holdZ){e.z=targetA;e.vz=0;}
       for(const pr of G.proj)if(pr.by===q)gears.add(pr);const x=e.x,y=e.y,h=e.hp,old=q.state,root=e.pinUntil,hard=e.pvpSkillStunUntil,fr=G.frame;step(); if(G.frame!==qaWatch.f){qaWatch.f=G.frame;render();}
       if(e.hp<h||old!==q.state||root!==e.pinUntil||hard!==e.pvpSkillStunUntil)
         trace.push({frame:G.frame,old,state:q.state,cast:q.cast,atk:q.atk?.id,loss:h-e.hp,pin:(e.pinUntil||0)-G.frame,hard:(e.pvpSkillStunUntil||0)-G.frame,root:e.rooted,stun:e.stun,hurt:e.state,x:e.x,y:e.y});
     }return {q:[q.x,q.y,q.state,q.meter,q.hp],e:[e.x,e.y,e.hp,e.state],trace:trace.slice(),effects:G.hk?.map(o=>[o.kind,o.t,o.life]),frame:G.frame,projectileCount:gears.size,cds:{...q.cds,ult:q.ultCool},visual:Object.fromEntries(Object.entries(qaWatch).filter(([k])=>k!=="f").map(([k,z])=>[k,[...z]]))};};
 });
 const out={};const press=(key,n,hold=false)=>p.keyboard.press(key).then(()=>p.evaluate((n,h)=>run(n,h),n,hold));
 const seed=(...args)=>p.evaluate((...args)=>seed(...args),...args);
 for(const pvp of [false,true]){
   const mode=pvp?'pvp':'solo';out[mode]={};
   for(const [key,n,dx] of [['q',95,120],['e',125,180],['r',145,300],['f',220,182],['i',380,148]]){
      assert.deepEqual(await seed(pvp,dx),[pvp,!pvp,'vangogh']);
      const v=out[mode][key]=await press(key,n);
      if(key==='r')assert.ok(v.q[4]>120,JSON.stringify(v));
      else assert.ok(v.trace.some(t=>t.loss>0),JSON.stringify({mode,key,v}));
      assert.ok(v.visual.props.length&&v.visual.sounds.length,JSON.stringify({mode,key,visual:v.visual}));
      assert.ok(!v.trace.some(t=>t.hard>0||t.pin>0),JSON.stringify({mode,key,v}));
   }
 }
 for(const boss of [false,true]){
   await seed(false,250,0,0,0,0,300,boss);
   await p.evaluate(()=>RUN.sk.vac=3);
   const v=await press('r',15);
   assert.ok(v.effects.some(o=>o[0]==='night'),JSON.stringify(v));
   const entered=await p.evaluate(()=>{const q=G.players[0],e=qaE;e.x=q.x+110;e.y=q.y;return run(3);});
   const hit=entered.trace.find(t=>t.pin>0);
   assert.ok(hit,JSON.stringify({boss,entered}));
   assert.equal(hit.pin,boss?18:90);
   let mobility=null;
   if(!boss){
     mobility=await p.evaluate(until=>{
       const q=G.players[0],e=qaE;e.trainingDummy=false;q.x=180;
       const start=[e.x,e.y];while(G.frame<until-1)run(1);
       const before=[e.x,e.y];while(G.frame<until+12)run(1);
       return [start,before,[e.x,e.y]];
     },hit.frame+90);
     assert.deepEqual(mobility[0],mobility[1],JSON.stringify(mobility));
     assert.ok(Math.hypot(mobility[2][0]-mobility[1][0],mobility[2][1]-mobility[1][1])>0.05,JSON.stringify(mobility));
     await p.evaluate(()=>qaE.trainingDummy=true);
   }
   const leave=await p.evaluate(()=>{const e=qaE,q=G.players[0];e.x=q.x+230;run(105);e.x=q.x+110;return run(8);});
   assert.equal(leave.trace.filter(t=>t.pin===(boss?18:90)).length,1,JSON.stringify(leave));
   (out.solo.rootIII||=[]).push({boss,firstEntry:hit,afterReturn:leave.e,mobility});
 }
 for(const pvp of [false,true]){
   const k=pvp?'pvp':'solo';
   await seed(pvp,32);
   const pend=()=>p.evaluate(()=>{const q=G.players[0];for(let i=0;i<60&&!(q.state==='atk'&&q.t>=Math.max(3,q.atk.a1-2));i++)run(1);return q.atk?.id;});
   await press('j',1);assert.equal(await pend(),'L1');
   await press('j',3);assert.equal(await pend(),'L2');
   const combo=await press('j',58);assert.deepEqual([...new Set(combo.trace.filter(t=>t.loss>0&&t.atk?.startsWith('L')).map(t=>t.atk))],['L1','L2','L3']);
   assert.ok(['vangogh-jab.webp','vangogh-sweep.webp','vangogh_h.webp'].every(k=>combo.visual.body.includes(k)));
   assert.equal(combo.projectileCount,0);out[k].combo=combo;
   await seed(pvp,34);const h=await press('k',54);
   assert.ok(h.trace.some(t=>t.atk==='H'&&t.loss>0)&&h.visual.body.includes('vangogh-heavy.webp'));out[k].heavy=h;
   await seed(pvp,34);await p.keyboard.down('k');await p.evaluate(()=>run(30));await p.keyboard.up('k');
   const hc=await p.evaluate(()=>run(57));assert.ok(hc.trace.some(t=>t.atk==='HC'&&t.loss>0)&&hc.visual.body.includes('vangogh-heavy.webp'));out[k].charge=hc;
   await seed(pvp,34);await press('j',23);
   const ink=await p.evaluate(()=>{
      const q=G.players[0],e=qaE,s=G.hk.find(o=>o.kind==='swirl'&&o.by===q);if(!s)throw Error('no native stroke');
      Object.assign(e,{x:s.x+8,y:s.y+2,vx:0,vy:0,state:G.pvp?'idle':'move',z:0});
      const before=e.hp,x=e.x;run(56);
      return {x:s.x,y:s.y,before,after:e.hp,shift:x-e.x};
   });
   assert.ok(ink.after<ink.before&&ink.shift>0,JSON.stringify(ink));
   await p.keyboard.down('w');await p.evaluate(()=>run(26));await p.keyboard.up('w');
   await p.keyboard.down('s');await press('r',28);await p.keyboard.up('s');
   const anchor=await p.evaluate(()=>{
      const q=G.players[0],s=G.hk.find(o=>o.kind==='night'&&o.by===q);return [s?.x,s?.y,q.y];
   });
   assert.deepEqual(anchor.slice(0,2),[ink.x,ink.y]);assert.ok(Math.abs(anchor[2]-ink.y)>12);
   out[k].passive={ink,anchor};
 }
 for(const pvp of [false,true]){
   const k=pvp?'pvp':'solo';
   await seed(pvp,165,63);
   const flat=await press('q',45);
   await seed(pvp,165,63);
   await p.keyboard.down('s');const bank=await press('q',32);await p.keyboard.up('s');
   assert.ok(bank.q[1]>flat.q[1]+45&&bank.e[2]<800&&flat.e[2]===800,JSON.stringify({k,flat:flat.q,bank:bank.q,trace:bank.trace}));
   out[k].diagonalCrow={flat:[flat.q,flat.e[2]],bank:[bank.q,bank.e[2]]};
   await seed(pvp,-75);const rear=await press('e',115);
   assert.equal(rear.e[2],800);out[k].flowerRear=rear.trace;
   await seed(pvp,180,21);const inside=await press('f',205);
   await seed(pvp,500,0);const outside=await press('f',205);
   assert.ok(inside.trace.some(t=>t.loss>0)&&outside.e[2]===800);
   out[k].fZone={inside:inside.trace.filter(t=>t.loss>0),outside:outside.trace};
 }
 assert.deepEqual(errors,[]);console.log(JSON.stringify(out,null,2));if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(out,null,2));
 }finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
