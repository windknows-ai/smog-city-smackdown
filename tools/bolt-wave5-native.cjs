'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),P=require('puppeteer-core');
(async()=>{const b=await P.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);
 await p.goto(process.argv[2]||'http://127.0.0.1:53357/');
 await p.waitForFunction(()=>USAIN_VIS.warmBasics()&&SPRK.bolt[2]?.naturalWidth&&SPR.bolt?.naturalWidth,{polling:40,timeout:12000});
 await p.evaluate(()=>{
    const dc=CanvasRenderingContext2D.prototype.drawImage, baseSound=sfx;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
    const name=im?.src?.split('/').at(-1)?.split('?')[0];
    const q=G.players[0];if(q&&window.qaWatch&&window.qaWatch.f===G.frame&&name){
      if(im.src.includes('/fx/usain-'))qaWatch.props.add(name);
      else if(name.startsWith('bolt'))qaWatch.body.add(name);
    }return dc.call(this,im,...args);
 };
 sfx=(id,...args)=>{if(window.qaWatch&&id.startsWith('bt-'))qaWatch.sounds.add(id);return baseSound(id,...args);};
 window.seed=(pvp,dx,dy=0,z=0,guard=0,inv=0,x=300,boss=false)=>{
     toTitle();Math.random=()=>.99;let e;
     if(pvp){startTraining('bolt',true);Object.assign(G.training,{invincible:false,noCooldown:false,collapsed:true,level:1});e=G.training.target;}
     else{SEL.i=CLASS_ORDER.indexOf('bolt');startSolo();RUN.ult=true;Object.assign(RUN.sk,{gale:1,root:1,vac:1,beam:1});e=spawn(boss?'golem':'gob',true);e.trainingDummy=true;}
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
   for(const [key,n,dx] of [['q',90,55],['e',94,150],['r',125,75],['f',220,108],['i',380,106]]){
      assert.deepEqual(await seed(pvp,dx),[pvp,!pvp,'bolt']);
      let v;
      if(key==='r'){
        await press('r',24);await p.evaluate(()=>{
          const q=G.players[0],e=qaE,h=q.hp;
          if(G.pvp)hitPvP(q,{by:e,dmg:15,id:'L1',el:'steel'},-1);else hurtPlayer(q,15,-1,false,'steel',e);
          if(q.hp!==h||qaE.hp===800)throw Error('R did not dodge and hit attacker');
        });
        v=await p.evaluate(()=>run(50));assert.ok(v.e[2]<800);
      }else{v=await press(key,n);assert.ok(v.trace.some(x=>x.loss>0),JSON.stringify({mode,key,v}));}
      out[mode][key]=v;
      assert.ok(v.visual.props.length&&v.visual.sounds.length,JSON.stringify({mode,key,visual:v.visual}));
      assert.ok(!v.trace.some(t=>t.hard>0||t.pin>0),JSON.stringify({mode,key,v}));
      if(key==='e')assert.ok(v.q[0]>450&&v.q[0]<530);
      if(key==='i'&&pvp)assert.equal(v.trace.filter(t=>t.loss>0).length,2,JSON.stringify(v.trace));
   }
   await seed(pvp,60,42);const missed=await press('e',96);
   assert.equal(missed.e[2],800);assert.ok(Math.abs(missed.q[0]-300)<1);out[mode].eOutside=missed;
 }
 for(const boss of [false,true]){
   await seed(false,145,0,0,0,0,300,boss);
   await p.evaluate(()=>RUN.sk.root=3);
   const v=await press('e',45);
   const hit=v.trace.find(t=>t.loss>0);
   assert.ok(hit,JSON.stringify(v));
   if(boss){assert.ok(hit.stun<90);out.boss=hit;continue;}
   assert.equal(hit.stun,90); const until=await p.evaluate(()=>qaE.btBatonDazeUntil);
   assert.equal(until,hit.frame+90);
   await p.evaluate(()=>hitEnemy(qaE,{by:G.players[0],dmg:2,kb:0,stun:15,el:'steel'},-1));
   const sequence=await p.evaluate(until=>{
      while(G.frame<until-1)run(1);
      const before=qaE.state;while(G.frame<until)run(1);
      return [before,qaE.state,G.frame];
   },until);
   assert.deepEqual(sequence,['hurt','move',until]);out.pveDaze={hit,sequence};
 }
 await seed(false,98);
 await press('r',24);
 const projectileResponse=await p.evaluate(()=>{
   const q=G.players[0],source=qaE,near=spawn('gob',true),hp=q.hp;
   Object.assign(near,{x:q.x+32,y:q.y,hp:650,maxHp:650,trainingDummy:true});
   const pr={owner:'enemy',kind:'smog',x:q.x+19,y:q.y,z:38,vx:-7,life:8,dmg:10,el:'smog',from:source};
   G.proj.push(pr);const a=run(4);
   return [q.hp-hp,800-source.hp,650-near.hp,a.q[0]];
 });
 assert.ok(projectileResponse[0]===0&&projectileResponse[1]>0&&projectileResponse[2]===0,JSON.stringify(projectileResponse));
 out.solo.actualProjectileSource=projectileResponse;
 for(const pvp of [false,true]){
   const k=pvp?'pvp':'solo',o=out[k];
   await seed(pvp,34);
   const pend=()=>p.evaluate(()=>{const q=G.players[0];for(let i=0;i<60&&!(q.state==='atk'&&q.t>=Math.max(3,q.atk.a1-2));i++)run(1);return q.atk?.id;});
   await press('j',1);assert.equal(await pend(),'L1');
   await press('j',3);assert.equal(await pend(),'L2');
   const combo=await press('j',60);assert.deepEqual(combo.trace.filter(t=>t.loss>0).map(t=>t.atk),['L1','L2','L3'],JSON.stringify(combo));
   assert.ok(['bolt-jab.webp','bolt-sweep.webp','bolt_h.webp'].every(x=>combo.visual.body.includes(x)));
   assert.equal(combo.projectileCount,0);o.combo=combo;
   await seed(pvp,33);const h=await press('k',52);assert.ok(h.trace.some(t=>t.atk==='H'&&t.loss>0)&&h.visual.body.includes('bolt-heavy.webp'));o.heavy=h;
   await seed(pvp,33);await p.keyboard.down('k');await p.evaluate(()=>run(30));await p.keyboard.up('k');const hc=await p.evaluate(()=>run(52));
   assert.ok(hc.trace.some(t=>t.atk==='HC'&&t.loss>h.trace.find(t=>t.atk==='H'&&t.loss>0).loss)&&hc.visual.body.includes('bolt-heavy.webp'));o.charged=hc;
   await seed(pvp,850,45,0,0,0,90);
   await press('d',4);await p.keyboard.down('d');await p.evaluate(()=>run(83));
   const max=await p.evaluate(()=>{const q=G.players[0];return [q.spd,q.spdK,q.running,q.x];});
   assert.ok(max[0]===120&&max[1]===1.3&&max[2],JSON.stringify({pvp,max}));
   const before=await p.evaluate(()=>{const q=G.players[0],e=qaE;e.x=q.x+29;e.y=q.y;e.vx=0;return e.hp;});
   const touch=await p.evaluate(()=>run(8));
   assert.equal(touch.e[2]<before,!pvp);
   await p.keyboard.up('d');await p.evaluate(()=>run(20));
   const brake=await p.evaluate(()=>G.players[0].spd);assert.ok(brake<120);
   o.passive={max,brake,loss:before-touch.e[2]};
 }
 for(const [label,kind] of [['midrace-protect','inv'],['midrace-wake','getup']]){
   await seed(true,100);
   await press('i',1);
   const first=await p.evaluate(()=>{
     let v;for(let i=0;i<250;i++){v=run(1);if(G.players[0].u958?.n===1)return v;}
     throw Error('first leg missing');
   });
   assert.equal(first.trace.filter(x=>x.loss>0).length,1);
   await p.evaluate(kind=>{const e=qaE;if(kind==='getup')Object.assign(e,{state:'getup',t:0,z:0,inv:75});else e.inv=75;},kind);
   const done=await p.evaluate(()=>run(185));
   assert.equal(done.trace.filter(t=>t.loss>0).length,1,JSON.stringify(done));
   (out.returnSafety||={})[label]={firstHp:first.e[2],lastHp:done.e[2]};
 }
 for(const pvp of [false,true]){
   await seed(pvp,450,0,0,0,0,90);
   const tap=await press('q',45);
   assert.ok(!(await p.evaluate(()=>G.players[0].running)));
   await seed(pvp,450,0,0,0,0,90);
   await p.keyboard.down('d');await p.keyboard.down('q');await p.evaluate(()=>run(29));await p.keyboard.up('q');
   const long=await p.evaluate(()=>run(25));
   const link=await p.evaluate(()=>[G.players[0].running,G.players[0].btGo,G.players[0].spd]);
   await p.keyboard.up('d');
   assert.ok(link[0]&&link[1]>=24&&link[2]>0&&long.q[0]>tap.q[0],JSON.stringify({tap,long,link}));
   out[pvp?'pvp':'solo'].qSprintLink={tap:tap.q[0],long:long.q[0],link};
 }
 for(const pvp of [false,true]){
   const k=pvp?'pvp':'solo';
   const b=[];
   for(const d of [64,91]){
     await seed(pvp,570);
     await p.evaluate(d=>{const q=G.players[0];q.y=385;qaE.y=q.y+d;},d);
     const v=await press('f',215);
     const hits=v.trace.filter(t=>t.loss>0);
     if(d===64){assert.equal(hits.length,1,JSON.stringify(v));assert.ok(hits[0].frame>20,JSON.stringify(v));}
     else assert.equal(hits.length,0,JSON.stringify(v));
     b.push({d,hits});
   }
   out[k].endpointDepth=b;
   await seed(pvp,-145,0,0,0,0,660);
   await p.evaluate(()=>G.players[0].face=-1);
   const e=await press('e',95);assert.ok(e.trace.some(x=>x.loss>0)&&e.q[0]<515);out[k].leftBaton=e;
 }
 assert.deepEqual(errors,[]);console.log(JSON.stringify(out,null,2));if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(out,null,2));
 }finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
