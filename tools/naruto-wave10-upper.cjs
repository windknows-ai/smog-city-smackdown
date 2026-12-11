'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),P=require('puppeteer-core');
(async()=>{const b=await P.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);
 await p.goto(process.argv[2]||'http://127.0.0.1:53974/');
 await p.waitForFunction(()=>window.NAR_ART?.warmBasics()&&FXI['naruto-fox']?.naturalWidth&&SPRK.naruto[2]?.naturalWidth&&SPR.naruto?.naturalWidth,{polling:40,timeout:12000});
 await p.evaluate(()=>{
    const dc=CanvasRenderingContext2D.prototype.drawImage, baseSound=sfx;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
    const name=im?.src?.split('/').at(-1)?.split('?')[0];
    const q=G.players[0];if(q&&window.qaWatch&&window.qaWatch.f===G.frame&&name){
      if(im.src.includes('/fx/naruto-'))qaWatch.props.add(name);
      else if(name.startsWith('naruto'))qaWatch.body.add(name);
    }return dc.call(this,im,...args);
 };
 sfx=(id,...args)=>{if(window.qaWatch&&(id.startsWith('nar-')||id.startsWith('sk_debutNar')))qaWatch.sounds.add(id);return baseSound(id,...args);};
 window.seed=(pvp,dx,dy=0,z=0,guard=0,inv=0,x=300,boss=false)=>{
     toTitle();Math.random=()=>.99;let e;
     if(pvp){startTraining('naruto',true);Object.assign(G.training,{invincible:false,noCooldown:false,collapsed:true,level:1});e=G.training.target;}
     else{SEL.i=CLASS_ORDER.indexOf('naruto');startSolo();RUN.ult=true;Object.assign(RUN.sk,{gale:1,root:1,vac:1,beam:1});e=spawn(boss?'golem':'gob',true);e.trainingDummy=true;}
     const q=G.players[0],y=(GT+GB)/2;
     Object.assign(q,{x,y,z:0,face:1,hp:120,maxHp:160,meter:ultCost(1,q),vx:0,vy:0,state:'idle',inv:0});
     Object.assign(e,{x:x+dx,y:y+dy,z,face:-1,hp:800,maxHp:800,inv,vx:0,vy:0,vz:0,guard,brk:false});
     G.truck=null;G.wipe=0;if(!pvp){G.enemies=[e];G.spawns=[];}window.qaE=e;window.trace=[];window.gears=new Set();window.qaWatch={f:-1,acts:new Set(),props:new Set(),body:new Set(),sounds:new Set()};window.targetA=z;
     return [!!G.pvp,!!G.run,q.cls];
   };
   window.run=(n,holdZ=false)=>{const q=G.players[0],e=qaE;
     for(let f=0;f<n;f++){
       if(holdZ){e.z=targetA;e.vz=0;}
       for(const pr of G.proj)if(pr.by===q)gears.add(pr);if(e.holdGuard)e.guard=2;const x=e.x,y=e.y,h=e.hp,old=q.state,root=e.pinUntil,hard=e.pvpSkillStunUntil,fr=G.frame;step(); if(G.frame!==qaWatch.f){qaWatch.f=G.frame;render();}
       if(e.hp<h||old!==q.state||root!==e.pinUntil||hard!==e.pvpSkillStunUntil)
         trace.push({frame:G.frame,old,state:q.state,cast:q.cast,atk:q.atk?.id,loss:h-e.hp,pin:(e.pinUntil||0)-G.frame,hard:(e.pvpSkillStunUntil||0)-G.frame,root:e.rooted,stun:e.stun,hurt:e.state,x:e.x,y:e.y});
     }return {q:[q.x,q.y,q.state,q.meter,q.hp,q.barrier||0,q.barrierT||0],e:[e.x,e.y,e.hp,e.state],trace:trace.slice(),effects:G.hk?.map(o=>[o.kind,o.t,o.life]),frame:G.frame,passive:q.narEnergyUntil,echo:!!q.narEcho,projectileCount:gears.size,cds:{...q.cds,ult:q.ultCool},visual:Object.fromEntries(Object.entries(qaWatch).filter(([k])=>k!=="f").map(([k,z])=>[k,[...z]]))};};
 });
 const out={};const press=(key,n,hold=false)=>p.keyboard.press(key).then(()=>p.evaluate((n,h)=>run(n,h),n,hold));
 const seed=(...args)=>p.evaluate((...args)=>seed(...args),...args);

 for(const l of [2,3]){
   const o=out[l]={};
   for(const [k,slot,dist] of [['q','gale',174],['e','root',145],['r','vac',52],['f','beam',170]]){
     await seed(false,dist);
     const prior=await p.evaluate(({l,slot})=>{RUN.sk[slot]=l;return G.players[0].meter;},{l,slot});
     const s=await press(k,1),v=await p.evaluate(()=>run(135));
     const h=v.trace.find(t=>t.loss>0);
     assert.ok(s.cds[slot]>0&&h?.loss>0);if(k==='r'||k==='f')assert.equal(h.pin,90);
     o[k]={cd:s.cds[slot],energy:prior-s.q[3],hit:h};
   }
 }
 await seed(true,52,35);
 let start=await p.evaluate(()=>G.players[0].y);
 await p.keyboard.down('s');await p.evaluate(()=>run(20));await p.keyboard.up('s');
 const lane=await p.evaluate(()=>G.players[0].y);assert.ok(lane>start);
 const near=await press('r',100);assert.ok(near.trace.some(t=>t.pin===90));
 await seed(true,52,35);await p.keyboard.down('w');await p.evaluate(()=>run(20));await p.keyboard.up('w');
 const away=await press('r',100);assert.ok(!away.trace.some(t=>t.loss>0));out.actualDepth={start,lane,away:away.q[1]};
 assert.deepEqual(errors,[]);if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(out,null,2));
 console.log(JSON.stringify(out));
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
