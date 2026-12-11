'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),P=require('puppeteer-core');
(async()=>{const b=await P.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);
 await p.goto(process.argv[2]||'http://127.0.0.1:53898/');
 await p.waitForFunction(()=>Object.values(GW_ART).every(i=>i.naturalWidth)&&gwWarmBasics()&&SPRK.washington[2]?.naturalWidth&&SPR.washington?.naturalWidth,{polling:40,timeout:12000});
 await p.evaluate(()=>{
    const dc=CanvasRenderingContext2D.prototype.drawImage, baseSound=sfx;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
    const name=im?.src?.split('/').at(-1)?.split('?')[0];
    const q=G.players[0];if(q&&window.qaWatch&&window.qaWatch.f===G.frame&&name){
      if(im.src.includes('/fx/washington-'))qaWatch.props.add(name);
      else if(name.startsWith('washington'))qaWatch.body.add(name);
    }return dc.call(this,im,...args);
 };
 sfx=(id,...args)=>{if(window.qaWatch&&id.startsWith('gw-'))qaWatch.sounds.add(id);return baseSound(id,...args);};
 window.seed=(pvp,dx,dy=0,z=0,guard=0,inv=0,x=300,boss=false)=>{
     toTitle();Math.random=()=>.99;let e;
     if(pvp){startTraining('washington',true);Object.assign(G.training,{invincible:false,noCooldown:false,collapsed:true,level:1});e=G.training.target;}
     else{SEL.i=CLASS_ORDER.indexOf('washington');startSolo();RUN.ult=true;Object.assign(RUN.sk,{gale:1,root:1,vac:1,beam:1});e=spawn(boss?'golem':'gob',true);e.trainingDummy=true;}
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
   for(const [key,n,dx] of [['q',100,120],['e',110,180],['r',420,300],['f',235,194],['i',610,148]]){
      assert.deepEqual(await seed(pvp,dx),[pvp,!pvp,'washington']);
      let v;
      if(key==='r'){
        await press('r',25);
        await p.evaluate(()=>{const q=G.players[0],e=qaE;if(G.pvp)hitPvP(q,{by:e,dmg:20,id:'L1',el:'steel'},-1);else hurtPlayer(q,20,-1,false,'steel',e);q.inv=999;});
        const after=await p.evaluate(()=>run(0)); v=await p.evaluate(()=>run(365));
        assert.ok(after.q[4]<120&&v.q[4]>after.q[4]&&v.q[4]<120,JSON.stringify({after:after.q,v:v.q}));
      }else{
        v=await press(key,n);assert.ok(v.trace.some(t=>t.loss>0),JSON.stringify({mode,key,v}));
      }
      if(key==='f')assert.ok(v.visual.props.includes('washington-shot.webp'),JSON.stringify(v.visual));
      out[mode][key]=v;
      assert.ok(v.visual.props.length&&v.visual.sounds.length,JSON.stringify({mode,key,visual:v.visual}));
      assert.ok(!v.trace.some(t=>t.hard>0||t.pin>0),JSON.stringify({mode,key,v}));
   }
   await seed(pvp,305);await press('r',25);
   const absorption=await p.evaluate(()=>{
    const q=G.players[0],e=qaE;q.barrier=100;q.barrierT=420;
    if(G.pvp)hitPvP(q,{by:e,dmg:20,id:'L1',el:'steel'},-1);else hurtPlayer(q,20,-1,false,'steel',e);
    q.inv=999;const immediate=[q.hp,q.barrier,q.vfTaken];console.log('absorption='+JSON.stringify(immediate));const final=run(365);
    return {immediate,after:final.q[4],sound:final.visual.sounds};
   });
   assert.equal(absorption.immediate[0],120);
   assert.equal(absorption.immediate[2],0,JSON.stringify(absorption));
   assert.equal(absorption.after,120);
   out[mode].forgeAbsorption=absorption;
 }
 for(const pvp of [false,true]){
   const k=pvp?'pvp':'solo';
   await seed(pvp,305);await press('r',25);
   const partial=await p.evaluate(()=>{
     const q=G.players[0],e=qaE;q.barrier=4;q.barrierT=420;
     if(G.pvp)hitPvP(q,{by:e,dmg:20,id:'L1',el:'steel'},-1);else hurtPlayer(q,20,-1,false,'steel',e);
     const before=[q.hp,q.barrier,q.vfTaken];q.inv=999;
     const final=run(365);
     return {before,after:final.q[4],sound:final.visual.sounds};
   });
   assert.ok(partial.before[0]<120&&partial.before[1]===0&&Math.abs(partial.before[2]-(120-partial.before[0]))<.00001);
   assert.ok(Math.abs(partial.after-partial.before[0]-partial.before[2]*(pvp?.078:.195))<.00001,JSON.stringify(partial));
   out[k].forgePartial=partial;
   await seed(pvp,34);
   const pend=()=>p.evaluate(()=>{const q=G.players[0];for(let i=0;i<60&&!(q.state==='atk'&&q.t>=Math.max(3,q.atk.a1-2));i++)run(1);return q.atk?.id;});
   await press('j',1);assert.equal(await pend(),'L1');
   await press('j',3);assert.equal(await pend(),'L2');
   const combo=await press('j',65);
   assert.deepEqual(combo.trace.filter(t=>t.loss>0).map(t=>t.atk),['L1','L2','L3']);
   assert.ok(['washington-jab.webp','washington-sweep.webp','washington_h.webp'].every(x=>combo.visual.body.includes(x)));
   assert.equal(combo.projectileCount,0);out[k].combo=combo;
   assert.equal(await p.evaluate(()=>G.players[0].sigN),3);
   const damage=[];
   for(const n of [0,1,2]){
     await seed(pvp,34);await p.evaluate(n=>G.players[0].sigN=n,n);
     const hit=await press('j',24);damage.push(hit.trace.find(x=>x.loss>0).loss);
   }
   assert.ok(Math.abs(damage[0]-damage[1])<.00001&&Math.abs(damage[2]-2*damage[0])<.00001,JSON.stringify(damage));
   out[k].honestStrike=damage;
   await seed(pvp,33);const h=await press('k',54);assert.ok(h.trace.some(t=>t.atk==='H'&&t.loss>0)&&h.visual.body.includes('washington-heavy.webp'));out[k].heavy=h;
   await seed(pvp,33);await p.keyboard.down('k');await p.evaluate(()=>run(30));await p.keyboard.up('k');
   const hc=await p.evaluate(()=>run(60));assert.ok(hc.trace.some(t=>t.atk==='HC'&&t.loss>0)&&hc.visual.body.includes('washington-heavy.webp'));out[k].charged=hc;
   await seed(pvp,145);await press('i',1);
   const army=await p.evaluate(()=>{
     const q=G.players[0];for(let i=0;i<320;i++){run(1);if(q.state==='idle'&&G.hk.filter(o=>o.kind==='soldier'&&o.by===q).length===6)return G.hk.filter(o=>o.kind==='soldier'&&o.by===q).map(o=>o.b);}
     throw Error('army not in active post-cut-in scene');
   });
   assert.deepEqual(army,[0,1,2,3,4,5]);
   const e=await press('e',92);
   const order=await p.evaluate(()=>{const q=G.players[0];return [q.gwOrder===qaE,q.gwOrderUntil-G.frame,!!G.hk.find(o=>o.kind==='army-order'&&o.tg===qaE)];});
   assert.ok(order[0]&&order[1]>0&&order[2],JSON.stringify({order,e}));
   out[k].armyFocus={army,order,hits:e.trace.filter(t=>t.loss>0)};
 }
 for(const pvp of [false,true]){
   const k=pvp?'pvp':'solo',rows=[];
   for(const [key,dx,dy,t,hit] of [['q',120,49,85,true],['q',120,50,85,false],['e',160,35,125,true],['e',160,36,125,false],['f',200,50,200,true],['f',200,84,200,false],['i',390,0,560,false]]){
     await seed(pvp,dx,dy);
     const v=await press(key,t);
     const loss=800-v.e[2];
     assert.equal(loss>0,hit,JSON.stringify({k,key,dy,loss,trace:v.trace}));
     rows.push([key,dx,dy,loss]);
   }
   out[k].geometry=rows;
 }
 assert.deepEqual(errors,[]);console.log(JSON.stringify(out,null,2));if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(out,null,2));
 }finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
