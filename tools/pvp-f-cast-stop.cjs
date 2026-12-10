'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs/promises'), path=require('node:path'),pp=require('puppeteer-core');
const root=process.cwd(),base=path.resolve('../smog-f-resume-control-base');
const origin='http://127.0.0.1:45194';
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
   const errors=[];
   async function pageFor(dir){
     const page=await(await b.createBrowserContext()).newPage();
     page.on('pageerror',e=>errors.push(e.message));
     await page.setRequestInterception(true);
     page.on('request',async req=>{
       const u=new URL(req.url());
       if(u.origin!==origin||['image','font','media'].includes(req.resourceType()))return req.abort();
       const file=path.resolve(dir,'.'+u.pathname);
       if(!file.startsWith(dir+path.sep))return req.abort();
       try{await req.respond({status:200,contentType:({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json'})[path.extname(file)]||'application/octet-stream',body:await fs.readFile(file)});}
       catch(e){if(!req.isInterceptResolutionHandled())await req.respond({status:404,body:''});}
     });
     await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;let seed=183;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;});
     await page.goto(origin+'/index.html?interactiveLobby=0',{waitUntil:'domcontentloaded'});
     return page;
   }

   async function run(page,hero,{move=false,cut=null,disconnect=false,versus=true,key='4',swap=false,carney=false}={}){
     await page.evaluate(({hero,versus,key,swap,carney})=>{
       let rng=183;Math.random=()=>((rng=Math.imul(1664525,rng)+1013904223|0)>>>0)/4294967296;
       localStorage.clear();toTitle();startTraining(hero,versus);
       Object.assign(G.training,{collapsed:true,level:1,noCooldown:false,invincible:false,unlimitedEnergy:false});
       G.truck=null;G.pickups=[];G.energy=[];
       const p=G.players[0],q=G.training.target,y=420;
       Object.assign(p,{devs:['p1'],x:410,y,face:1,hp:650,maxHp:650,meter:key==='5'?ultCost(1,p):245,inv:0,state:'idle',vx:0,vy:0,z:0,vz:0});
       Object.assign(q,{devs:['p2'],x:492,y:y-19,face:-1,hp:650,maxHp:650,inv:0,state:q.isP?'idle':'move',vx:0,vy:0,z:0,vz:0});
       if(swap)G.players.reverse();
       let c=null;
       if(carney){
         G.pvp.teams=false; G.pvp.chaos=false;
         c=mkPlayer(2,[],'solo',null,'carney');
         Object.assign(p,{x:491.99,y:y+10.4});
         Object.assign(q,{x:492,y:y-11});
         Object.assign(c,{x:400,y,face:1,state:'cast',cast:'cnflight',t:3,inv:0,vx:0,vy:0,z:0,vz:0,hp:650,maxHp:650});
         G.players=[q,c,p];
       }
       window.fxFixture={p,q,c};
     },{hero,versus,key,swap,carney});
     await page.keyboard.press(key);
     await page.evaluate(()=>{delete DEV.menu.pressed.pick4;delete DEV.menu.pressed.pick5;step();});
     if(move||carney)await page.keyboard.down(carney?'ArrowDown':'ArrowUp');
     const out=await page.evaluate(({cut,carney,disconnect})=>{
       const {p,q,c}=fxFixture,reads=[],trace=[],u=updatePlayer;
       updatePlayer=function(a){if(c&&a===c)reads.push([q.y,hkNear(c,c.x,c.y,400)===p?'Tesla':'defender']);return u(a);};
       const origin=G.frame;
       try{for(let n=0;n<350&&G.frame<origin+132;n++){
         if(cut!==null&&p.cast&&G.frame-p.castF===cut-1&&p.state==='cast'){if(disconnect)p.netGone=true;else{releaseCast(p);p.state='hurt';p.t=1;p.stun=30;}}
         const f=G.frame;
         step();
         if(G.frame===f)continue;
         trace.push({f:G.frame-origin,x:q.x,y:q.y,hp:q.hp,pHP:p.hp,st:p.state,cast:p.cast,age:p.t,qst:q.state,tick:q.t,inv:q.inv,meter:p.meter,beamCD:p.cds.beam,objects:G.hk?.filter(o=>o.by===p).length||0,guard:!!G.pvpFStops?.length});
       }}finally{updatePlayer=u;}
       return {reads,trace};
     },{cut,carney,disconnect});
     if(move||carney)await page.keyboard.up(carney?'ArrowDown':'ArrowUp');
     return out;
   }
   const old=await pageFor(base),now=await pageFor(root);
   const cases=[];
   for(const hero of ['tesla','ranger','leijun']){
     const still=await run(now,hero),before=await run(old,hero),moving=await run(now,hero,{move:true});
     const a=still.trace.find(x=>x.hp<650),b=before.trace.find(x=>x.hp<650);
     assert.ok(a&&b,hero+' first native hit');
     assert.equal(a.f,b.f,hero);assert.equal(a.hp,b.hp,hero);
     const end=moving.trace.find(x=>x.f>1&&x.st!=='cast');
     const first=moving.trace[1],rel=moving.trace.find(x=>x.f===end.f+1);
     assert.equal(moving.trace[0].st,'cast',hero);
     for(const x of moving.trace.slice(1,end.f))assert.equal(x.y,moving.trace[0].y,hero+' held '+x.f);
     assert.ok(rel.y<moving.trace[0].y||rel.y!==moving.trace[0].y,hero+' release action');
     if(hero==='leijun')assert.ok(end.objects>0&&rel.objects>0,'summons do not extend freeze');
     cases.push({hero,firstHit:a.f-1,damage:650-a.hp,end:end.f-1,released:rel.f-1,casterObjectsAtRelease:rel.objects});
   }
   const swapped=await run(now,'tesla',{move:true,swap:true});
   const normal=await run(now,'tesla',{move:true});
   assert.equal(swapped.trace.find(x=>x.f>1&&x.st!=='cast').f,normal.trace.find(x=>x.f>1&&x.st!=='cast').f);
   const cut=await run(now,'tesla',{move:true,cut:5});
   assert.ok(cut.trace.find(x=>x.f===6).y<cut.trace[0].y,'interruption released on next frame');
   const drop=await run(now,'tesla',{move:true,cut:5,disconnect:true});
   assert.ok(drop.trace.find(x=>x.f===6).y<drop.trace[0].y,'owner disconnection drops hold on next frame');
   const trade=await run(now,'tesla',{carney:true}), tradeBase=await run(old,'tesla',{carney:true});
   const shape=a=>a.trace.slice(0,1).map(({guard,...x})=>x);
   assert.deepEqual(trade.reads[0],tradeBase.reads[0]);assert.equal(trade.reads[0][1],'defender');
   assert.deepEqual(shape(trade),shape(tradeBase),'same-tick committed Q re-evaluates no actor positions');
   for(const args of [{versus:false},{key:'5'}])assert.deepEqual(await run(now,'tesla',args),await run(old,'tesla',args));
   await now.evaluate(()=>{
     toTitle();startTraining('tesla',true);
     Object.assign(G.training,{collapsed:true,level:1,invincible:false,noCooldown:false,unlimitedEnergy:false});
     const [p,q]=G.players;
     for(const [i,a] of [p,q].entries())Object.assign(a,{devs:[i?'p2':'p1'],x:410+i*180,y:420+60*i,face:i?-1:1,meter:245,inv:0,state:'idle',vx:0,vy:0,z:0,vz:0});
   });
   await now.keyboard.press('4');await now.keyboard.press('0');
   const overlap=await now.evaluate(()=>{
     delete DEV.menu.pressed.pick4;
     const rows=[];
     for(let n=0;n<200&&rows.length<40;n++){const old=G.frame;step();if(G.frame>old)rows.push({st:G.players.map(p=>p.state),cast:G.players.map(p=>p.cast),age:G.players.map(p=>p.t),costs:G.players.map(p=>p.meter),stages:G.pvpFStops?.length??0});}
     return rows;
   });
   assert.deepEqual(overlap[0].cast,['tpray','crbicycle']);
   assert.deepEqual(overlap[0].costs,[195,195]);
   assert.equal(overlap[0].stages,2);
   assert.ok(overlap[8].age.every(t=>t>=7),'both already-paid F bodies progress, no mutual lock');
   const reset=await now.evaluate(()=>{
     const before=G.pvpFStops?.length||0;
     pvpRound();
     return {before,after:G.pvpFStops?.length||0,held:!!G.pvpFStopFrame,phase:G.pvp.st};
   });
   assert.ok(reset.before>0);assert.deepEqual({...reset,before:1},{before:1,after:0,held:false,phase:'intro'});
   assert.deepEqual(errors,[]);
   console.log(JSON.stringify({cases,simultaneous:{accepted:overlap[0],progress:overlap[8]},roundReset:reset,carney:{reads:trade.reads[0],cast:trade.trace[0].cast,hp:trade.trace[0].hp,energy:trade.trace[0].meter},interruptionFrame:5,ownerGoneReleaseFrame:5,unchanged:['PvE F','PvP I']},null,2));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
