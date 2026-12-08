'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:51959/',shots=process.env.CONFUCIUS_CINE_SHOTS;
(async()=>{
 const b=await pw.launch({headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding'],executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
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
   if(proof.registration){
     const actual=await p.evaluate(()=>{
       const results=[];
       for(const slot of ['beam','ult']){
         const [a,e]=confScene(true,'beam');
         if(slot==='ult'){a.buf.beam=0;a.meter=ultCost(1,a);a.buf.ult=5;}
         const initial=[G.frame,G.pvp.time,a.state,a.meter,e.hp,a.cds.beam,pst(a).casts[slot==='beam'?3:4]];
         step();
         const first=pvpCinematicView(), seen=[];
         const draw=CINE_ART.confucius, hooked=(p,c,g)=>{seen.push(c.progress);draw(p,c,g);};hooked.sound=draw.sound;CINE_ART.confucius=hooked;
         const frameDuring=[G.frame,G.pvp.time,a.state,a.meter,e.hp,a.cds.beam,pst(a).casts[slot==='beam'?3:4]];
         try{for(let i=0;i<12;i++){step();render();}}finally{CINE_ART.confucius=draw;}
         const still=[G.frame,G.pvp.time,a.state,a.meter,e.hp,a.cds.beam,pst(a).casts[slot==='beam'?3:4]];
         let n=0;while(G.cine&&n++<155)step();
         const after=[G.frame,a.state,a.meter,pst(a).casts[slot==='beam'?3:4]];
         for(let i=0;i<(slot==='beam'?13:53);i++)step();
         results.push({slot,first:first&&[first.slot,first.duration],freeze:[initial,frameDuring,still],
           increasing:seen.length>2&&seen.at(-1)>seen[0],after,mark:e.stuT>G.frame,hit:e.hp<initial[4]});
       }
       return results;
     });
     for(const o of actual){
       assert.deepEqual(o.first,[o.slot,o.slot==='beam'?49:96],'actual eligible cast did not enter profile');
       assert.deepEqual(o.freeze[0],o.freeze[1]);assert.deepEqual(o.freeze[0],o.freeze[2]);assert.ok(o.increasing);
       assert.deepEqual(o.after,[o.freeze[0][0]+1,o.slot==='beam'?'cast':'ult',o.slot==='beam'?197:0,1]);
       assert.equal(o.mark,true);assert.equal(o.hit,o.slot==='ult');
     }
     console.log('PASS: real PvP input triggers Confucius 49/96-tick scenes, unchanged frozen combat, one original release and real effects');
   }
   assert.deepEqual(errors,[]);
   console.log('PASS: actual PvE F/U and distinct world traces, six authored stage components, keyframes and distinct sound sequences');
   console.log(proof.registration?'PASS: Confucius registered with shared clock':'INFO: standalone branch, no shared clock loaded; screen cutins sampled as renderer keyframes.');
   if(process.argv.includes('--online')){assert.ok(proof.registration,'online mode requires the shared clock');await online(b);}
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

async function online(b){
 const host=await(await b.createBrowserContext()).newPage(),guest=await(await b.createBrowserContext()).newPage(),errs=[];
 for(const page of [host,guest]){
   page.on('pageerror',e=>errs.push(e.message));await page.setViewport({width:1280,height:720});await page.goto(url);
   await page.evaluate(()=>{
     window.cfCineSeen={};const old=CINE_ART.confucius;
     const fn=(p,cue,ctx)=>{
       const state=window.cfCineSeen[cue.id]||={slot:cue.slot,progress:0,renders:0,sound:0};state.progress=cue.progress;state.renders++;
       old(p,cue,ctx);
     };
     fn.sound=(cue,p)=>{const state=window.cfCineSeen[cue.id]||={slot:cue.slot,progress:0,renders:0,sound:0};state.sound++;old.sound(cue,p);};
     CINE_ART.confucius=fn;
   });
 }
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:15000});
 await guest.evaluate(()=>{MYLINE=['confucius'];sendLine();});
 await host.evaluate(()=>{MYLINE=['ronaldo'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.time=180;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,700));await host.evaluate(()=>startRoom());
 for(const q of [host,guest])await q.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='confucius',{timeout:16000});
 await host.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:5000});
 for(const slot of ['beam','ult']){
   await host.waitForFunction(()=>G.frame >= (G.cineNext||0),{timeout:10500});
   await host.evaluate(slot=>{
     const [e,a]=G.players,y=(GT+GB)/2;
     Object.assign(e,{x:390,y,z:0,vx:0,vy:0,vz:0,face:1,inv:0,state:'idle',hp:650,maxHp:650,hardStun:0,stuT:0});
     Object.assign(a,{x:500,y,z:0,vx:0,vy:0,vz:0,face:-1,inv:0,meter:slot==='beam'?150:ultCost(1,a),state:'idle'});
   },slot);
   await guest.evaluate(slot=>{devRelease(DEV.solo,slot);devPress(DEV.solo,slot);},slot);
   for(const q of [host,guest])await q.waitForFunction(s=>pvpCinematicView()?.slot===s&&pvpCinematicView()?.player===1,{timeout:7500},slot);
   const h1=await host.evaluate(()=>[pvpCinematicView().id,G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter]);
   const g1=await guest.evaluate(()=>[pvpCinematicView().id,G.frame,G.players[0].hp]);
   await new Promise(r=>setTimeout(r,132));
   const h2=await host.evaluate(()=>[pvpCinematicView().id,G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter]);
   const g2=await guest.evaluate(()=>[pvpCinematicView().id,G.frame,G.players[0].hp]);
   assert.deepEqual(h2,h1);assert.deepEqual(g2,g1);assert.equal(g1[0],h1[0]);
   if(shots)await guest.screenshot({path:path.join(shots,'online-'+slot+'.png')});
   await guest.waitForFunction(s=>!pvpCinematicView()&&G.hk.some(o=>o.kind==='student'&&o.a===(s==='beam'?1:2)&&o.tg===G.players[0]),{timeout:10000},slot);
   for(const q of [host,guest]){
     const proof=await q.evaluate(id=>window.cfCineSeen[id],h1[0]);
     assert.ok(proof?.renders>7&&proof.sound===1&&proof.progress>.69,'actual distinct cinematic drawing or once-per-cue audio missed');
   }
   const applied=await host.evaluate(slot=>[pst(G.players[1]).casts[slot==='beam'?3:4],G.players[0].hp],slot);
   assert.equal(applied[0],1);assert.ok(slot==='beam'?applied[1]===650:applied[1]<650);
   console.log('PASS relay '+slot+': guest-triggered hold, both movies and one sound cue, frozen clocks, and exact real synchronized release');
 }
 assert.deepEqual(errs,[]);
}
