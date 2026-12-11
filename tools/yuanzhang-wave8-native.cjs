'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),P=require('puppeteer-core');
(async()=>{const b=await P.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);
 await p.goto(process.argv[2]||'http://127.0.0.1:53928/');
 await p.waitForFunction(()=>ZHU_ART.ready()&&ZHU_ART.warmBasics()&&SPRK.yuanzhang[2]?.naturalWidth&&SPR.yuanzhang?.naturalWidth,{polling:40,timeout:12000});
 await p.evaluate(()=>{
    const dc=CanvasRenderingContext2D.prototype.drawImage, baseSound=sfx;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
    const name=im?.src?.split('/').at(-1)?.split('?')[0];
    const q=G.players[0];if(q&&window.qaWatch&&window.qaWatch.f===G.frame&&name){
      if(name==='zy-acts.webp')qaWatch.acts.add(args[0]/args[2]);else if(name.startsWith('zy-'))qaWatch.props.add(name);
      else if(name.startsWith('yuanzhang'))qaWatch.body.add(name);
    }return dc.call(this,im,...args);
 };
 sfx=(id,...args)=>{if(window.qaWatch&&id.startsWith('zy-'))qaWatch.sounds.add(id);return baseSound(id,...args);};
 window.seed=(pvp,dx,dy=0,z=0,guard=0,inv=0,x=300,boss=false)=>{
     toTitle();Math.random=()=>.99;let e;
     if(pvp){startTraining('yuanzhang',true);Object.assign(G.training,{invincible:false,noCooldown:false,collapsed:true,level:1});e=G.training.target;}
     else{SEL.i=CLASS_ORDER.indexOf('yuanzhang');startSolo();RUN.ult=true;Object.assign(RUN.sk,{gale:1,root:1,vac:1,beam:1});e=spawn(boss?'golem':'gob',true);e.trainingDummy=true;}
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
     }return {q:[q.x,q.y,q.state,q.meter,q.hp,q.barrier||0,q.barrierT||0],e:[e.x,e.y,e.hp,e.state],trace:trace.slice(),effects:G.hk?.map(o=>[o.kind,o.t,o.life]),frame:G.frame,projectileCount:gears.size,cds:{...q.cds,ult:q.ultCool},visual:Object.fromEntries(Object.entries(qaWatch).filter(([k])=>k!=="f").map(([k,z])=>[k,[...z]]))};};
 });
 const out={};const press=(key,n,hold=false)=>p.keyboard.press(key).then(()=>p.evaluate((n,h)=>run(n,h),n,hold));
 const seed=(...args)=>p.evaluate((...args)=>seed(...args),...args);
 for(const pvp of [false,true]){
   const mode=pvp?'pvp':'solo';out[mode]={};
   for(const [key,n,dx] of [['q',110,160],['e',77,260],['r',28,300],['f',255,110],['i',470,115]]){
      assert.deepEqual(await seed(pvp,dx),[pvp,!pvp,'yuanzhang']);
      const v=out[mode][key]=await press(key,n);
      if(key==='q')assert.ok(v.visual.props.includes('zy-flare.webp'),JSON.stringify(v.visual));
      if(key==='e')assert.ok(v.q[4]>120);
      else if(key==='r')assert.equal(v.q[5],pvp?7:11);
      else assert.ok(v.trace.some(t=>t.loss>0),JSON.stringify({mode,key,v}));
      assert.ok(v.visual.acts.length>=2&&v.visual.props.length&&v.visual.sounds.length,JSON.stringify({mode,key,visual:v.visual}));
      assert.ok(!v.trace.some(t=>t.hard>0||t.pin>0),JSON.stringify({mode,key,v}));
      if(key==='i')assert.ok(v.q[4]>120&&v.trace.filter(t=>t.loss>0).length>=2);
   }
   for(const [l,initial,shouldBeLong] of [['equal-long',pvp?7:11,true],['stronger',pvp?8:12,true],['equal-short',pvp?7:11,false]]){
     await seed(pvp,300);
     await p.evaluate((n,long)=>{const q=G.players[0];q.barrier=n;q.barrierT=long?400:25;},initial,shouldBeLong);
     const v=await press('r',18);
     assert.equal(v.q[5],initial);assert.equal(v.q[6]>300,shouldBeLong,JSON.stringify({mode,l,v}));
     if(!shouldBeLong)assert.ok(v.q[6]>100);
     (out[mode].protectExisting||=[]).push({label:l,hp:v.q[5],time:v.q[6]});
   }
 }
 for(const pvp of [false,true]){
   const k=pvp?'pvp':'solo',o=out[k];
   await seed(pvp,34);
   const pend=()=>p.evaluate(()=>{const q=G.players[0];for(let i=0;i<60&&!(q.state==='atk'&&q.t>=Math.max(3,q.atk.a1-2));i++)run(1);return q.atk?.id;});
   await press('j',1);assert.equal(await pend(),'L1');
   await press('j',3);assert.equal(await pend(),'L2');
   const v=await press('j',63);assert.deepEqual(v.trace.filter(t=>t.loss>0).map(t=>t.atk),['L1','L2','L3'],JSON.stringify(v));
   assert.ok(['yuanzhang-jab.webp','yuanzhang-sweep.webp','yuanzhang_h.webp'].every(s=>v.visual.body.includes(s)));
   assert.equal(v.projectileCount,0);o.combo=v;
   await seed(pvp,33);const h=await press('k',53);assert.ok(h.trace.some(t=>t.atk==='H'&&t.loss>0)&&h.visual.body.includes('yuanzhang-heavy.webp'));o.heavy=h;
   await seed(pvp,33);await p.keyboard.down('k');await p.evaluate(()=>run(30));await p.keyboard.up('k');const hc=await p.evaluate(()=>run(56));assert.ok(hc.trace.some(t=>t.atk==='HC'&&t.loss>0)&&hc.visual.body.includes('yuanzhang-heavy.webp'));o.charged=hc;
   await seed(pvp,34);
   const gains=[];
   for(let n=0;n<4;n++){
     await p.evaluate(()=>{
       const q=G.players[0],e=qaE;Object.assign(q,{x:300,y:420,z:0,vx:0,vy:0,face:1,inv:0,meter:0,state:'idle'});
       Object.assign(e,{x:334,y:420,z:0,vx:0,vy:0,vz:0,state:G.pvp?'idle':'move',inv:0,guard:0});
     });
     const hit=await press('j',36);
     assert.ok(hit.trace.some(t=>t.loss>0&&t.atk==='L1'));
     gains.push(await p.evaluate(()=>[G.players[0].sigK,G.players[0].meter,[...qaWatch.sounds].includes('zy-tally')]));
   }
   assert.deepEqual(gains.map(v=>v[0]),[1,2,3,4]);
   assert.ok(gains[0][1]===gains[1][1]&&gains[1][1]===gains[2][1]&&gains[3][1]>gains[2][1]&&gains[3][2],JSON.stringify({k,gains}));
   o.passive=gains;
   const geometry=[];
   for(const [key,dx,dy,t,ok] of [['q',160,42,85,true],['q',160,43,85,false],['f',103,58,245,true],['f',103,59,245,false],['i',70,76,450,true],['i',70,77,450,false]]){
       await seed(pvp,dx,dy);
       const v=await press(key,t),loss=800-v.e[2];
       assert.equal(loss>0,ok,JSON.stringify({key,dy,pvp,v}));
       geometry.push([key,dy,loss]);
   }
   o.geometry=geometry;
 }
 await seed(true,300);
 await p.evaluate(()=>{
   G.pvp.teams=true;const q=G.players[0];
   const a=mkPlayer(2,[],'solo',null,'odin');
   Object.assign(a,{x:q.x+53,y:q.y,hp:100,maxHp:160,barrier:7,barrierT:402});
   G.players.push(a);window.ally=a;
 });
 await press('e',47);
 const heal=await p.evaluate(()=>[G.players[0].hp,ally.hp]);assert.ok(heal[0]>120&&heal[1]>100);
 await press('r',30);
 const ward=await p.evaluate(()=>[G.players[0].barrier,ally.barrier,ally.barrierT]);assert.deepEqual(ward.slice(0,2),[7,7]);assert.ok(ward[2]>300);
 out.ally={heal,ward};
 await seed(true,115);
 await press('i',1);
 const first=await p.evaluate(()=>{
    const q=G.players[0],e=qaE;let anchored=false,prior=false,first=null;
    for(let i=0;i<330;i++){
      const stage=q.ultTok?.stage||G.ultStage;
      prior=!!stage?.anchors?.has(e.uid);anchored||=prior;
      const hp=e.hp;run(1);
      if(e.hp<hp){first={frame:G.frame,hp:e.hp,prior,heldAfter:!!G.ultStage?.anchors?.has(e.uid),anchored};break;}
    }
    return first;
 });
 assert.ok(first?.anchored&&first.prior&&!first.heldAfter,JSON.stringify(first));
 const evaded=await p.evaluate(()=>{qaE.y=508;qaE.x=930;return run(285);});
 assert.equal(evaded.e[2],first.hp);out.opening={first,remainingHp:evaded.e[2]};
 assert.deepEqual(errors,[]);console.log(JSON.stringify(out,null,2));if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(out,null,2));
 }finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
