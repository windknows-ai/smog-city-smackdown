'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),P=require('puppeteer-core');
(async()=>{const b=await P.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);
 await p.goto(process.argv[2]||'http://127.0.0.1:53347/');
 await p.waitForFunction(()=>CURIE_ART.ready()&&CURIE_ART.warmBasics()&&SPRK.curie[2]?.naturalWidth&&SPR.curie?.naturalWidth,{polling:40,timeout:12000});
 await p.evaluate(()=>{
    const dc=CanvasRenderingContext2D.prototype.drawImage, baseSound=sfx;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
    const name=im?.src?.split('/').at(-1)?.split('?')[0];
    const q=G.players[0];if(q&&window.qaWatch&&window.qaWatch.f===G.frame&&name){
      if(name==='curie-acts.webp')qaWatch.acts.add(args[0]/args[2]);else if(name==='curie-props.webp')qaWatch.props.add(args[0]/args[2]);
      else if(name.startsWith('curie'))qaWatch.body.add(name);
    }return dc.call(this,im,...args);
 };
 sfx=(id,...args)=>{if(window.qaWatch&&id.startsWith('cr-'))qaWatch.sounds.add(id);return baseSound(id,...args);};
 window.seed=(pvp,dx,dy=0,z=0,guard=0,inv=0,x=300,boss=false)=>{
     toTitle();Math.random=()=>.99;let e;
     if(pvp){startTraining('curie',true);Object.assign(G.training,{invincible:false,noCooldown:false,collapsed:true,level:1});e=G.training.target;}
     else{SEL.i=CLASS_ORDER.indexOf('curie');startSolo();RUN.ult=true;Object.assign(RUN.sk,{gale:1,root:1,vac:1,beam:1});e=spawn(boss?'golem':'gob',true);e.trainingDummy=true;}
     const q=G.players[0],y=(GT+GB)/2;
     Object.assign(q,{x,y,z:0,face:1,hp:120,maxHp:160,meter:ultCost(1,q),vx:0,vy:0,state:'idle',inv:0});
     Object.assign(e,{x:x+dx,y:y+dy,z,face:-1,hp:800,maxHp:800,inv,vx:0,vy:0,vz:0,guard,brk:false});
     G.truck=null;G.wipe=0;if(!pvp){G.enemies=[e];G.spawns=[];}window.qaE=e;window.trace=[];window.gears=new Set();window.qaWatch={f:-1,acts:new Set(),props:new Set(),body:new Set(),sounds:new Set()};window.targetA=z;
     return [!!G.pvp,!!G.run,q.cls];
   };
   window.run=(n,holdZ=false)=>{const q=G.players[0],e=qaE;
     for(let f=0;f<n;f++){
       if(holdZ){e.z=targetA;e.vz=0;}
       for(const pr of G.proj)if(pr.by===q)gears.add(pr);const rad=e.rad||0,x=e.x,y=e.y,h=e.hp,old=q.state,root=e.pinUntil,hard=e.pvpSkillStunUntil,fr=G.frame;step(); if(G.frame!==qaWatch.f){qaWatch.f=G.frame;render();}
       if(e.hp<h||rad!==(e.rad||0)||old!==q.state||root!==e.pinUntil||hard!==e.pvpSkillStunUntil)
         trace.push({frame:G.frame,old,state:q.state,cast:q.cast,atk:q.atk?.id,loss:h-e.hp,pin:(e.pinUntil||0)-G.frame,hard:(e.pvpSkillStunUntil||0)-G.frame,root:e.rooted,rad:e.rad||0,stun:e.stun,hurt:e.state,x:e.x,y:e.y});
     }return {q:[q.x,q.y,q.state,q.meter],e:[e.x,e.y,e.hp,e.state,e.rad||0,e.radT||0],trace:trace.slice(),effects:G.hk?.map(o=>[o.kind,o.t,o.life]),frame:G.frame,projectileCount:gears.size,cds:{...q.cds,ult:q.ultCool},visual:Object.fromEntries(Object.entries(qaWatch).filter(([k])=>k!=="f").map(([k,z])=>[k,[...z]]))};};
 });
 const out={};const press=(key,n,hold=false)=>p.keyboard.press(key).then(()=>p.evaluate((n,h)=>run(n,h),n,hold));
 const seed=(...args)=>p.evaluate((...args)=>seed(...args),...args);
 for(const pvp of [false,true]){
   const mode=pvp?'pvp':'solo';out[mode]={};
   for(const [key,n,dx] of [['q',140,50],['e',140,220],['r',120,60],['f',210,100],['i',360,122]]){
      assert.deepEqual(await seed(pvp,dx,0,0,0,0,300),[pvp,!pvp,'curie']);
      if(key==='r')await p.evaluate(()=>{const q=G.players[0];Object.assign(q,{wet:100,burn:100,pinUntil:100});});
      if(key==='f')await p.evaluate(()=>radAdd(G.players[0],qaE,4));
      const v=out[mode][key]=await press(key,n);
      assert.ok(v.trace.some(x=>x.loss>0),JSON.stringify({mode,key,v}));
      assert.ok(v.visual.acts.length>=2&&v.visual.props.length&&v.visual.sounds.length,JSON.stringify({mode,key,visual:v.visual}));
      assert.ok(!v.trace.some(t=>t.hard>0||t.pin>0),JSON.stringify({mode,key,v}));
      if(key==='q')assert.equal(v.q[0],450);
      if(key==='r')assert.ok(await p.evaluate(()=>{const q=G.players[0];return q.apronT>0&&q.wet===0&&q.burn===0&&q.pinUntil===0;}));
      if(key==='f')assert.equal(v.e[4],0);
   }
 }
 await seed(true,40);
 const j=await press('j',14);
 assert.ok(j.e[4]>0,JSON.stringify(j));
 const immune=await p.evaluate(()=>{qaE.inv=450;const prev=qaE.hp;const r=run(320);return {hp:r.e[2],before:prev,rad:r.e[4],timer:r.e[5]};});
 assert.deepEqual(immune,{hp:immune.before,before:immune.before,rad:0,timer:0});
 out.passiveProtectedExpiry=immune;
 for(const pvp of [false,true]){
   const key=pvp?'pvp':'solo';const m=out[key];
   await seed(pvp,32);
   const pending=()=>p.evaluate(()=>{const q=G.players[0];for(let i=0;i<48&&!(q.state==='atk'&&q.t>=Math.max(3,q.atk.a1-2));i++)run(1);return q.atk?.id;});
   await press('j',1);assert.equal(await pending(),'L1');
   await press('j',3);assert.equal(await pending(),'L2');
   await press('j',3);assert.equal(await pending(),'L3');
   await p.evaluate(()=>{qaE.x=G.players[0].x+100;qaE.z=0;qaE.state=G.pvp?'idle':'move';});
   const v=await press('j',55);
   assert.ok(v.trace.filter(x=>x.loss>0).map(x=>x.atk).includes('L4'),JSON.stringify(v));
   assert.equal(v.projectileCount,1,JSON.stringify(v));
   assert.ok(['curie-jab.webp','curie-sweep.webp','curie_h.webp'].every(k=>v.visual.body.includes(k)),JSON.stringify(v.visual));m.combo=v;
   await seed(pvp,32);const h=await press('k',50);assert.ok(h.trace.some(t=>t.atk==='H'&&t.loss>0)&&h.projectileCount===0&&h.visual.body.includes('curie-heavy.webp'));m.heavy=h;
   await seed(pvp,100);await p.keyboard.down('k');await p.evaluate(()=>run(30));await p.keyboard.up('k');const c=await p.evaluate(()=>run(70));assert.equal(c.projectileCount,1);m.charged=c;
   const armor=[];
   for(const enabled of [false,true]){
     await seed(pvp,33);if(enabled)await press('r',18);
     armor.push(await p.evaluate(()=>{
       const q=G.players[0],e=qaE,h=q.hp;
       if(G.pvp)hitPvP(q,{by:e,dmg:10,id:'L1',el:'steel'},1);else hurtPlayer(q,10,1,false,'steel',e);
       return {loss:h-q.hp,sounds:[...qaWatch.sounds]};
     }));
   }
   assert.ok(armor[1].loss>0&&Math.abs(armor[1].loss/armor[0].loss-.5)<.00001&&armor[1].sounds.includes('cr-deflect'),JSON.stringify(armor));
   m.armor=armor;
   await seed(pvp,220,55); const ed=await press('e',125);assert.equal(ed.e[2],800);m.eDepthOut=ed;
   await seed(pvp,220,0,65); const ez=await press('e',125,true);assert.equal(ez.e[2],800);m.eAirOut=ez;
 }
 await seed(true,50);await press('q',150);
 const capped=await p.evaluate(()=>{const e=qaE,q=G.players[0];return {dmg:800-e.hp,r:e.rad,sourceUsed:e.radSrc?.used?.get(e),cap:e.radSrc?.cap,mode:!!G.pvp};});
 assert.ok(capped.dmg>0&&capped.dmg<=capped.cap+.01&&capped.sourceUsed<=capped.cap+.01,JSON.stringify(capped));
 out.skillCap=capped;
 await seed(true,32);await press('j',14);
 const nonlethal=await p.evaluate(()=>{qaE.hp=1.1;return run(300).e;});
 assert.equal(nonlethal[2],1);assert.equal(nonlethal[4],0);out.nonlethal=nonlethal;
 for(const pvp of [false,true]){
   await seed(pvp,220);const unmarked=await press('f',150);
   await seed(pvp,220);await press('e',120);
   const stacks=await p.evaluate(()=>qaE.rad);
   assert.ok(stacks>=2);
   const combo=await press('f',150);
   const burst=combo.trace.find(t=>t.cast==='crburst'&&t.loss>0&&t.rad===0);
   const reference=unmarked.trace.find(t=>t.cast==='crburst'&&t.loss>0);
   assert.ok(burst&&reference&&burst.loss>reference.loss,JSON.stringify({pvp,stacks,burst,reference}));
   out[pvp?'pvp':'solo'].poolBurst={stacks,detonation:burst,unmarked:reference};
 }
 assert.deepEqual(errors,[]);console.log(JSON.stringify(out,null,2));if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(out,null,2));
 }finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
