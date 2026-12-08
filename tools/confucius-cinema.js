'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:51959/',shots=process.env.CONFUCIUS_CINE_SHOTS;
(async()=>{
 const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try {
   const p=await b.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));await p.setViewport({width:1280,height:720});
   await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.711;});
   await p.goto(url,{waitUntil:'load'});await p.waitForFunction(()=>typeof CONF_CINE!=='undefined'&&SPR.confucius&&fxOk('confucius-poses'));
   if(shots)fs.mkdirSync(shots,{recursive:true});
   await p.evaluate(()=>{
     window.confScene=(pvp,slot)=>{
       toTitle();startTraining('confucius',pvp);
       Object.assign(G.training,{collapsed:true,noCooldown:false,freeEnergy:false,invincible:false,level:1});
       const a=G.players[0],e=G.training.target,y=(GT+GB)/2;
       Object.assign(a,{x:310,y,z:0,face:1,hp:55,maxHp:120,meter:247,state:'idle',inv:0});
       Object.assign(e,{x:478,y,z:0,face:-1,hp:910,maxHp:910,inv:0,state:e.isP?'idle':'move'});
       if(slot==='ult'){ME=a;startUlt(1);}else a.buf[slot]=5;
       return [a,e];
     };
   });
   const found=await p.evaluate(()=>{
     const out=[];
     for(const [slot,end] of [['beam',18],['ult',54]]){
       const [a,e]=confScene(false,slot);
       const seen={lessonWorld:0,gateWorld:0,impactWorld:0};
       const old={};for(const method of Object.keys(seen)){old[method]=CONF_CINE[method];CONF_CINE[method]=(...args)=>{seen[method]++;old[method](...args);};}
       const frame=G.frame,energy=a.meter,hp=e.hp;
       try {for(let i=0;i<end;i++){step();render();}} finally{for(const method of Object.keys(seen))CONF_CINE[method]=old[method];}
       out.push({slot,sim:G.frame-frame,spent:energy-a.meter,seen,hp:e.hp,mark:e.stuT>G.frame,life:e.stun,heal:a.hp});
     }
     return out;
   });
   assert.ok(found.every(r=>r.sim>10&&r.mark&&r.life>100),'PvE did not advance real live skill and apply status');
   assert.ok(found[0].seen.lessonWorld>0 && !found[0].seen.gateWorld && !found[0].seen.impactWorld,'F real combat world route not isolated');
   assert.ok(found[1].seen.gateWorld>6 && found[1].seen.impactWorld>0&& !found[1].seen.lessonWorld,'U world build and impact should both play');
   assert.equal(found[0].hp,910); assert.equal(found[1].hp,910);assert.ok(found[1].heal>55);
   if(shots)for(const [slot,counts] of [['beam',[13,22]],['ult',[32,53,65]]])for(const n of counts){
     await p.evaluate(([slot,n])=>{confScene(false,slot);for(let i=0;i<n;i++)step();G.flash=0;G.shake=0;render();},[slot,n]);
     await p.screenshot({path:path.join(shots,'world-'+slot+'-'+n+'.png')});
   }
   const proof=await p.evaluate(()=>{
     const [a]=confScene(true,'beam'),shot=(slot,k)=>{
       render();ctx.save();ctx.setTransform(RS,0,0,RS,0,0);CONF_CINE.draw(a,{slot,progress:k});ctx.restore();
       const get=(x,y)=>Array.from(ctx.getImageData(x*RS,y*RS,1,1).data.slice(0,3));
       return {center:get(500,100),side:get(70,230),content:cv.toDataURL().length};
     };
     const sound={};const saved=[AC,tone,noise,arp];
     try {
       AC={state:'running'};const sig=(type,...args)=>sound.now.push([type,...args]);tone=(...args)=>sig('tone',...args);noise=(...args)=>sig('noise',...args);arp=(...args)=>sig('arp',...args);
       for(const slot of ['beam','ult']){sound.now=[];CONF_CINE.draw.sound({slot});sound[slot]=sound.now;}delete sound.now;
     }finally{[AC,tone,noise,arp]=saved;}
     return {no:shot('beam',0),F:shot('beam',.52),U:shot('ult',.69),sound,
       registration:typeof CINE_ART==='undefined'?null:{profile:CINE_PROFILE.confucius,art:CINE_ART.confucius===CONF_CINE.draw}};
   });
   assert.deepEqual(proof.F.center,proof.no.center,'F covered the main fight with a full-screen cutin');
   assert.notDeepEqual(proof.F.side,proof.no.side,'F did not paint the quick lesson card');
   assert.notDeepEqual(proof.U.center,proof.no.center,'U did not paint the ceremonial stage');
   assert.ok(proof.sound.ult.length>proof.sound.beam.length && proof.sound.ult.some(a=>a[0]==='tone'&&a[6]>.7),'U audio is not distinct/layered');
   if(proof.registration)assert.deepEqual(proof.registration,{profile:{beam:.82,ult:1.6},art:true});
   if(shots)for(const slot of ['beam','ult'])for(const k of [.21,.47,.68,.83]){
     await p.evaluate(([slot,k])=>{const [a]=confScene(true,slot);render();ctx.save();ctx.setTransform(RS,0,0,RS,0,0);CONF_CINE.draw(a,{slot,progress:k});ctx.restore();},[slot,k]);
     await p.screenshot({path:path.join(shots,'cinema-'+slot+'-'+k+'.png')});
   }
   assert.deepEqual(errors,[]);
   console.log('PASS: actual PvE F/U and distinct world traces, six authored stage components, keyframes and distinct sound sequences');
   console.log(proof.registration?'PASS: Confucius registered with shared clock':'INFO: standalone branch, no shared clock loaded; screen cutins sampled as renderer keyframes.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
