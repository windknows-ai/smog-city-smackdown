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
 for(const pvp of [false,true]){
   const m=pvp?'pvp':'solo',o=out[m]={};
   for(const [key,d,n,art,sound] of [
    ['q',174,110,'pose-run','nar-team-cut'],['e',145,110,'ball','nar-ball-crack'],
    ['r',52,90,'log','nar-log-spring'],['f',170,170,'disc','nar-wind-tear'],
    ['i',208,260,'fox','nar-den-split']]){
    assert.deepEqual(await seed(pvp,d),[pvp,!pvp,'naruto']);const v=o[key]=await press(key,n);
    assert.ok(v.trace.some(t=>t.loss>0),JSON.stringify({m,key,v}));
    assert.ok(v.visual.props.includes('naruto-'+art+'.webp'),JSON.stringify({m,key,v:v.visual}));
    assert.ok(v.visual.sounds.includes(sound),JSON.stringify({m,key,v:v.visual}));
    if(key==='r'||key==='f')assert.equal(v.trace.find(t=>t.pin>0)?.pin,90,JSON.stringify({m,key,v}));
    if(key==='q')assert.ok(v.passive>300&&v.echo);
   }
   await seed(pvp,32);const c=await press('q',36);assert.ok(c.echo&&c.passive>300);
   const basic=await press('j',32);assert.ok(!basic.echo);assert.equal(basic.passive,c.passive);
   assert.ok(basic.visual.sounds.includes('nar-team-echo'));assert.ok(basic.visual.body.includes('naruto-jab.webp'));
   o.echo=[c.passive,basic.passive,basic.trace.filter(x=>x.loss>0),basic.visual];
   await seed(pvp,32);
   const keys=async(k,down,after)=>{await p.keyboard.down(k);await p.evaluate(n=>run(n),down);await p.keyboard.up(k);return p.evaluate(n=>run(n),after);};
   await keys('j',1,9);await keys('j',1,10);const light3=await keys('j',1,34);
   assert.ok(light3.visual.body.includes('naruto-jab.webp')&&light3.visual.body.includes('naruto-sweep.webp')&&light3.visual.body.includes('naruto_w.webp'),JSON.stringify(light3));
   assert.ok(light3.trace.some(t=>t.atk==='L3'&&t.loss>0),JSON.stringify(light3.trace));
   await seed(pvp,38);const tap=await keys('k',1,48);assert.ok(tap.visual.body.includes('naruto-heavy.webp')&&tap.trace.some(t=>t.loss>0));
   await seed(pvp,38);const charged=await keys('k',33,50);assert.ok(charged.visual.body.includes('naruto-heavy.webp')&&charged.trace.some(t=>t.atk==='HC'&&t.loss>0));
   o.basics={light3,tap,charged};
 }
 for(const [key,dx] of [['r',52],['f',170]]){
   await seed(false,dx,0,0,0,0,300,true);const boss=await press(key,key==='r'?50:100);
   assert.equal(boss.trace.find(t=>t.pin>0)?.pin,18,JSON.stringify({key,boss}));
   await seed(true,dx,0,0,0,170);const prot=await press(key,145);assert.ok(!prot.trace.some(t=>t.pin>0||t.loss>0));
   await seed(true,dx);await p.evaluate(()=>qaE.holdGuard=true);const guard=await press(key,145);assert.ok(!guard.trace.some(t=>t.pin>0));
   await seed(true,dx,0,55);const air=await press(key,145,true);assert.ok(!air.trace.some(t=>t.pin>0));
   out[key+'Protection']={boss:boss.trace.find(t=>t.pin>0),immune:prot.trace.filter(t=>t.loss>0),guard:guard.trace.filter(t=>t.loss>0),air:air.trace.filter(t=>t.loss>0)};
 }
 await seed(true,52);await press('r',42);
 const start=await p.evaluate(()=>{const q=G.players[0],e=qaE;q.devs=[];q.keys='p1';e.devs=['p2'];e.keys='p2';return e.pinUntil;});
 await p.keyboard.down('ArrowRight');
 const motion=await p.evaluate(until=>{
   while(G.frame<until-5)run(1);const x=qaE.x;
   while(G.frame<until-1)run(1);const held=qaE.x;
   while(G.frame<until+14)run(1);return {x,held,after:qaE.x,until};
 },start);
 await p.keyboard.up('ArrowRight');assert.equal(motion.x,motion.held);assert.ok(motion.after>motion.held);out.released=motion;
 assert.deepEqual(errors,[]);if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(out,null,2));
 console.log(JSON.stringify({modes:Object.keys(out),motion}));
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
