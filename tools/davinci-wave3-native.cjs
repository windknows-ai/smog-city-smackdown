'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),P=require('puppeteer-core');
(async()=>{const b=await P.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);
 await p.goto(process.argv[2]||'http://127.0.0.1:53337/');
 await p.waitForFunction(()=>DV_BATTLE.ready()&&DV_BATTLE.warmBasics()&&SPRK.davinci[2]?.naturalWidth&&SPR.davinci?.naturalWidth,{polling:40,timeout:12000});
 await p.evaluate(()=>{
    const dc=CanvasRenderingContext2D.prototype.drawImage, baseSound=sfx;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
    const name=im?.src?.split('/').at(-1)?.split('?')[0];
    const q=G.players[0];if(q&&window.qaWatch&&window.qaWatch.f===G.frame&&name){
      if(im.src.includes('/fx/davinci-'))qaWatch.props.add(name);
      else if(name.startsWith('davinci'))qaWatch.body.add(name);
    }return dc.call(this,im,...args);
 };
 sfx=(id,...args)=>{if(window.qaWatch&&id.startsWith('dv-'))qaWatch.sounds.add(id);return baseSound(id,...args);};
 window.seed=(pvp,dx,dy=0,z=0,guard=0,inv=0,x=300,boss=false)=>{
     toTitle();Math.random=()=>.99;let e;
     if(pvp){startTraining('davinci',true);Object.assign(G.training,{invincible:false,noCooldown:false,collapsed:true,level:1});e=G.training.target;}
     else{SEL.i=CLASS_ORDER.indexOf('davinci');startSolo();RUN.ult=true;Object.assign(RUN.sk,{gale:1,root:1,vac:1,beam:1});e=spawn(boss?'golem':'gob',true);e.trainingDummy=true;}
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
     }return {q:[q.x,q.y,q.state,q.meter],e:[e.x,e.y,e.hp,e.state],trace:trace.slice(),effects:G.hk?.map(o=>[o.kind,o.t,o.life]),frame:G.frame,projectileCount:gears.size,cds:{...q.cds,ult:q.ultCool},visual:Object.fromEntries(Object.entries(qaWatch).filter(([k])=>k!=="f").map(([k,z])=>[k,[...z]]))};};
 });
 const out={};const press=(key,n,hold=false)=>p.keyboard.press(key).then(()=>p.evaluate((n,h)=>run(n,h),n,hold));
 const seed=(...args)=>p.evaluate((...args)=>seed(...args),...args);
 for(const pvp of [false,true]){
   const mode=pvp?'pvp':'solo';out[mode]={};
   for(const [key,n,dx,x] of [['q',116,130,300],['e',78,238,670],['r',115,65,300],['f',210,100,300],['i',400,132,300]]){
      assert.deepEqual(await seed(pvp,dx,0,0,0,0,x),[pvp,!pvp,'davinci']);
      const v=out[mode][key]=await press(key,n);
      assert.ok(v.trace.some(x=>x.loss>0),JSON.stringify({mode,key,v}));
      assert.ok(v.visual.props.length&&v.visual.sounds.length,JSON.stringify({mode,key,visual:v.visual}));
   }
   const e=out[mode].e.trace.find(x=>x.loss>0);
   assert.equal(pvp?e.hard:e.stun,90);
   await seed(pvp,235,0,0,0,0,670);await press('e',48);
   const ready=await p.evaluate(()=>{qaWatch.props.clear();return G.players[0].state;});
   assert.equal(ready,'idle');const basic=await press('j',12);
   assert.ok(basic.trace.some(t=>t.atk==='L1'&&t.state==='atk')&&!basic.visual.props.includes('davinci-bow.webp'),JSON.stringify(basic));out[mode].afterE=basic;
 }
 for(const [label,dx,dy,z,guard,inv,x,boss] of [['guard',238,0,0,300,0,670],['air',238,0,55,0,0,670],['invulnerable',238,0,0,0,300,670],['middle',170,0,0,0,0,300],['depth-out',170,36,0,0,0,300],['boss',238,0,0,0,0,670,true]]){
   await seed(!boss,dx,dy,z,guard,inv,x,boss);
   const v=out[label]=await press('e',95,z>0);
   assert.ok(!v.trace.some(t=>t.hard>0),JSON.stringify({label,v}));
   if(label==='invulnerable'||label==='depth-out')assert.ok(!v.trace.some(t=>t.loss>0),JSON.stringify({label,v}));
   if(boss){assert.ok(v.trace.some(t=>t.loss>0&&t.stun<90),JSON.stringify(v));}
 }
 for(const pvp of [false,true])for(const [label,dir] of [['front',-1],['rear',1]]){
     await seed(pvp,65);await press('r',18);
     const v=await p.evaluate(d=>{
       const q=G.players[0],e=qaE,h=q.hp;
       if(!pvpHittable(q)&&G.pvp)throw Error('unexpected target protection');
       if(G.pvp)hitPvP(q,{by:e,dmg:10,id:'J',el:'steel'},d);
       else hurtPlayer(q,10,d,false,'steel',e);
       return {loss:h-q.hp,valid:q.tankT>G.frame,sounds:[...qaWatch.sounds]};
     },dir);
     assert.ok(v.valid);(out.tankDefense||=[]).push({pvp,label,...v});
     assert.equal(v.loss===0,label==='front',JSON.stringify({pvp,label,v}));assert.equal(v.sounds.includes('dv-rivet'),label==='front');
 }
 await seed(false,52,0,0,0,0,856);const first=await press('e',24);
 const lock=first.trace.find(x=>x.stun===90);
 assert.ok(lock,JSON.stringify(first));await p.evaluate(()=>{const q=G.players[0];q.x=qaE.x-30;q.face=1;});const jab=await press('k',34);
 assert.ok(jab.trace.some(x=>x.atk==='H'&&x.loss>0),JSON.stringify(jab));
 out.solo.wallIntoHeavy={lock,hit:jab.trace.find(x=>x.atk==='H'&&x.loss>0)}; await seed(false,52,0,0,0,0,856);const ordinary=await press('e',24); const landed=ordinary.trace.find(x=>x.stun===90); await p.evaluate(()=>hitEnemy(qaE,{by:G.players[0],dmg:2,kb:0,stun:15,el:'steel'},1)); const before=await p.evaluate(f=>{while(G.frame<f+89)run(1);return run(0);},landed.frame);
 const after=await p.evaluate(()=>run(1));
 assert.equal(before.e[3],'hurt',JSON.stringify({first,jab,before,after}));
 assert.notEqual(after.e[3],'hurt');
 out.solo.wallIntoJ={lock,before:before.e[3],after:after.e[3]};
 for(const pvp of [false,true]){
   const key=pvp?'pvp':'solo';
   await seed(pvp,32);
   const pending=()=>p.evaluate(()=>{const q=G.players[0];for(let i=0;i<48&&!(q.state==='atk'&&q.t>=Math.max(3,q.atk.a1-2));i++)run(1);return q.atk?.id;});
   await press('j',1);assert.equal(await pending(),'L1');
   await press('j',3);assert.equal(await pending(),'L2');
   await press('j',3);assert.equal(await pending(),'L3');
   await p.evaluate(()=>{qaE.x=G.players[0].x+100;qaE.z=0;qaE.state=G.pvp?'idle':'move';});
   const v=await press('j',55);
   assert.deepEqual(v.trace.filter(x=>x.loss>0).slice(0,3).map(x=>x.atk),['L1','L2','L3'],JSON.stringify(v));
   assert.ok(v.trace.some(t=>t.atk==='L4')&&v.projectileCount===1,JSON.stringify(v));
   assert.ok(['davinci-jab.webp','davinci-sweep.webp','davinci_h.webp'].every(k=>v.visual.body.includes(k)),JSON.stringify(v.visual));
   out[key].combo=v;
   await seed(pvp,96);const h=await press('k',50);assert.equal(h.projectileCount,1);assert.ok(h.visual.body.includes('davinci-heavy.webp'));out[key].heavy=h;
   await seed(pvp,32,pvp?0:45,0,200);const g=await press('j',25);
   const loss=g.trace.find(t=>t.loss>0)?.loss||0;assert.ok(pvp?loss>0&&loss<v.trace.find(t=>t.loss>0).loss:loss===0,JSON.stringify(g));out[key].guard=g;
 }
 for(const pvp of [false,true]){
   const key=pvp?'pvp':'solo';
   const dmg=[];
   for(const f0 of [80,680,1280]){
     await seed(pvp,32);await p.evaluate(f=>{G.frame=f;},f0);
     const hit=await press('j',23);dmg.push(hit.trace.find(t=>t.loss>0).loss);
   }
   assert.ok(Math.abs(dmg[1]/dmg[0]-1.25)<.00005&&Math.abs(dmg[2]-dmg[0])<.00005,JSON.stringify(dmg));
   for(const start of [80,680,1280]){
     await seed(pvp,300);
     const v=await p.evaluate(f=>{
       const q=G.players[0];G.frame=f;Object.assign(q,{hp:60,maxHp:160,anim:0});q.cds.gale=180;
       while(G.frame<f+60)run(1);
       return {frame:G.frame,hp:q.hp,cd:q.cds.gale,mode:sigOf(q).mode(q)};
     },start);
     (out[key].notebooks||=[]).push(v);
   }
   const [eng,ana,art]=out[key].notebooks;
   assert.equal(eng.cd,90);assert.equal(ana.cd,120);assert.equal(art.cd,120);
   assert.equal(eng.hp,60);assert.equal(ana.hp,60);assert.ok(art.hp>60);
   out[key].notebookDamage=dmg;
 }
 assert.deepEqual(errors,[]);console.log(JSON.stringify(out,null,2));if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(out,null,2));
 }finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
