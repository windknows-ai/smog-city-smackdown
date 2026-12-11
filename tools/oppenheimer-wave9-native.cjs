'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),P=require('puppeteer-core');
(async()=>{const b=await P.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);
 await p.goto(process.argv[2]||'http://127.0.0.1:53958/');
 await p.waitForFunction(()=>OP_ART.ready()&&OP_ART.warmBasics()&&SPRK.oppenheimer[2]?.naturalWidth&&SPR.oppenheimer?.naturalWidth,{polling:40,timeout:12000});
 await p.evaluate(()=>{
    const dc=CanvasRenderingContext2D.prototype.drawImage, baseSound=sfx;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
    const name=im?.src?.split('/').at(-1)?.split('?')[0];
    const q=G.players[0];if(q&&window.qaWatch&&window.qaWatch.f===G.frame&&name){
      if(im.src.includes('/fx/oppenheimer-'))qaWatch.props.add(name);
      else if(name.startsWith('oppenheimer'))qaWatch.body.add(name);
    }return dc.call(this,im,...args);
 };
 sfx=(id,...args)=>{if(window.qaWatch&&id.startsWith('op-'))qaWatch.sounds.add(id);return baseSound(id,...args);};
 window.seed=(pvp,dx,dy=0,z=0,guard=0,inv=0,x=300,boss=false)=>{
     toTitle();Math.random=()=>.99;let e;
     if(pvp){startTraining('oppenheimer',true);Object.assign(G.training,{invincible:false,noCooldown:false,collapsed:true,level:1});e=G.training.target;}
     else{SEL.i=CLASS_ORDER.indexOf('oppenheimer');startSolo();RUN.ult=true;Object.assign(RUN.sk,{gale:1,root:1,vac:1,beam:1});e=spawn(boss?'golem':'gob',true);e.trainingDummy=true;}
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
   const k=pvp?'pvp':'solo',o=out[k]={};
   for(const [key,d,n] of [['q',160,115],['e',105,175],['r',68,28],['f',152,220],['i',152,395]]){
      assert.deepEqual(await seed(pvp,d),[pvp,!pvp,'oppenheimer']);
      const v=o[key]=await press(key,n);
      if(key==='r'){
        assert.equal(v.q[5],6);assert.equal(v.q[0],190);
        const pin=v.trace.find(t=>t.pin>0);
        assert.equal(pin?.pin,90,JSON.stringify({k,v}));
      }else assert.ok(v.trace.some(t=>t.loss>0),JSON.stringify({k,key,v}));
      assert.ok(v.visual.props.length&&v.visual.sounds.length,JSON.stringify({k,key,visual:v.visual}));
   }
   await seed(pvp,280);
   await p.evaluate(()=>{const q=G.players[0];q.barrier=31;q.barrierT=300;});
   const v=await press('r',28);assert.equal(v.q[5],31,JSON.stringify({k,v}));assert.equal(v.q[6],272);o.existingShield=v.q;
 }
 await seed(false,68,0,0,0,0,300,true);const armored=await press('r',25);
 assert.ok(armored.trace.some(t=>t.pin===18),JSON.stringify(armored));out.solo.boss=armored.trace.find(t=>t.pin===18);
 await seed(true,68,0,55,0,0);const air=await press('r',105,true);
 assert.ok(!air.trace.some(t=>t.pin>0));out.pvp.air=air.q;
 await seed(true,68,0,0,0,180);const inv=await press('r',110);
 assert.ok(!inv.trace.some(t=>t.pin>0));out.pvp.protected=inv.q;
 await seed(true,68);await press('r',22);
 const start=await p.evaluate(()=>{
    const q=G.players[0],e=qaE;q.devs=[];q.keys='p1';e.devs=['p2'];e.keys='p2';return [e.x,e.pinUntil];
 });
 await p.keyboard.down('ArrowRight');
 const motion=await p.evaluate(until=>{
   while(G.frame<until-1)run(1);const before=qaE.x;
   while(G.frame<until+12)run(1);return [before,qaE.x];
 },start[1]);
 await p.keyboard.up('ArrowRight');
 assert.ok(motion[0]===start[0]&&motion[1]>motion[0]+5,JSON.stringify({start,motion}));
 const reenter=await p.evaluate(()=>{qaE.x=360;return run(9);});
 assert.equal(await p.evaluate(()=>qaE.pinUntil),start[1]);
 out.pvp.rootMobility={start,motion,reenter:reenter.e};
 for(const pvp of [false,true]){
   const k=pvp?'pvp':'solo',o=out[k];
   await seed(pvp,170,55);const flat=await press('q',85);
   await seed(pvp,170,55);await p.keyboard.down('s');const aim=await press('q',28);await p.keyboard.up('s');
   assert.equal(flat.e[2],800);assert.ok(aim.e[2]<800,JSON.stringify({pvp,aim}));
   o.threadAim=[flat.e[2],aim.e[2]];
   for(const [key,dx,d0,d1] of [['e',77,37,39],['f',148,76,78]]){
      const outcomes=[];
      for(const [dy,shouldHit] of [[d0,true],[d1,false]]){
        await seed(pvp,dx,dy);const v=await press(key,210);const dmg=800-v.e[2];
        assert.equal(dmg>0,shouldHit,JSON.stringify({pvp,key,dy,v}));
        outcomes.push([dy,dmg]);
      }
      (o.boundaries||={})[key]=outcomes;
   }
   await seed(pvp,148);const zero=await press('f',160);
   await seed(pvp,143);await press('q',35);const afterQ=await p.evaluate(()=>G.players[0].scienceMotes);
   await press('e',132);const afterE=await p.evaluate(()=>G.players[0].scienceMotes);
   assert.ok(afterQ===1&&afterE===3,JSON.stringify({pvp,afterQ,afterE}));
   await p.evaluate(()=>{qaE.x=448;qaE.y=G.players[0].y;qaE.inv=0;qaE.state=G.pvp?'idle':'move';qaE.z=0;});
   const spent=await press('f',170);
   const newF=spent.trace.filter(t=>t.cast==='opnova'&&t.loss>0).at(-1)?.loss;
   const oldF=zero.trace.find(t=>t.loss>0)?.loss;
   assert.equal(await p.evaluate(()=>G.players[0].scienceMotes),0);
   assert.ok(newF>=oldF,JSON.stringify({pvp,newF,oldF}));
   o.motes={afterQ,afterE,before:oldF,after:newF};
 }
 for(const pvp of [false,true]){
   const k=pvp?'pvp':'solo',o=out[k];
   await seed(pvp,34);
   const pend=()=>p.evaluate(()=>{const q=G.players[0];for(let i=0;i<60&&!(q.state==='atk'&&q.t>=Math.max(3,q.atk.a1-2));i++)run(1);return q.atk?.id;});
   await press('j',1);assert.equal(await pend(),'L1');
   await press('j',3);assert.equal(await pend(),'L2');
   const v=await press('j',65);assert.deepEqual(v.trace.filter(t=>t.loss>0).map(t=>t.atk),['L1','L2','L3']);
   assert.ok(['oppenheimer-jab.webp','oppenheimer-sweep.webp','oppenheimer_h.webp'].every(s=>v.visual.body.includes(s)));
   assert.equal(v.projectileCount,0);o.combo=v;
   await seed(pvp,33);const h=await press('k',53);assert.ok(h.trace.some(t=>t.atk==='H'&&t.loss>0)&&h.visual.body.includes('oppenheimer-heavy.webp'));o.heavy=h;
   await seed(pvp,33);await p.keyboard.down('k');await p.evaluate(()=>run(30));await p.keyboard.up('k');const hc=await p.evaluate(()=>run(56));assert.ok(hc.trace.some(t=>t.atk==='HC'&&t.loss>0)&&hc.visual.body.includes('oppenheimer-heavy.webp'));o.charged=hc;
   await seed(pvp,300);await p.evaluate(()=>{const q=G.players[0];q.barrier=22;q.barrierT=70;});
   const ward=await press('r',27);assert.equal(ward.q[5],25);assert.ok(ward.q[6]>140);o.cappedShield=ward.q;
 }
 assert.deepEqual(errors,[]);console.log(JSON.stringify(out,null,2));if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(out,null,2));
 }finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
