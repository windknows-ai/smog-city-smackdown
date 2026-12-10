'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const pp=require('puppeteer-core');
const candidate=path.resolve(process.cwd()), baseline=path.resolve(process.argv[2]||'../smog-hq-production');
const types={'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.css':'text/css'};
const server=http.createServer((req,res)=>{
 const p=new URL(req.url,'http://local').pathname, root=p.startsWith('/baseline/')?baseline:candidate;
 const file=path.resolve(root,'.'+p.replace(/^\/(baseline|candidate)\//,'/'));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
 res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
 const maps=[];
 for(const route of ['baseline','candidate']){
 const page=await browser.newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message));
 await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0});
 await page.goto('http://127.0.0.1:'+server.address().port+'/'+route+'/index.html?interactiveLobby=0',{waitUntil:'domcontentloaded'});
 const result=await page.evaluate(()=>{
 const priorHit=hkHit, priorFx=hkFx, priorRandom=Math.random;
 let rows=[],hitLog,fxLog,start,actor;
 hkHit=function(p,e,a,d){if(p===actor)hitLog.push([G.frame-start,a.dmg,a.el??null]);return priorHit(p,e,a,d)};
 hkFx=function(o){if(o.by===actor)fxLog.push([G.frame-start, o.kind, o.life??0]);return priorFx(o)};
 const cases=CLASS_ORDER.flatMap(id=>[[id,true,1],...[1,2,3].map(l=>[id,false,l])]);
 try{
 for(const [id,mode,lv] of cases){
  let seed=314159; Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  toTitle();startTraining(id,mode);
  Object.assign(G.training,{invincible:false,unlimitedEnergy:false,noCooldown:false,sparring:false,level:lv});
  const a=G.players[0], b=G.players[1]||G.training.target,y=(GT+GB)/2;
  Object.assign(a,{x:355,y,z:0,face:1,meter:240,state:'idle',inv:0,vx:0,vy:0,cds:{gale:0,root:0,vac:0,beam:0}});
  Object.assign(b,{x:450,y,z:0,inv:0,hp:10000,maxHp:10000});
  const initialHp=b.hp;
  for(const k of ['beam','ult','gale','root','vac','jump','right','heavy'])devRelease(DEV.solo,k);
  actor=a;start=G.frame;fxLog=[];hitLog=[];
  devPress(DEV.solo,'beam');step();devRelease(DEV.solo,'beam');
  const cue=pvpCinematicView();
  const skill=CLASSES[id].sk[3][0];
  let entered=null, left=null, meter=null,cd=null;
  for(let n=0;n<650;n++){
   if(entered===null&&a.state==='cast'&&a.cast===skill){
     entered=G.frame;meter=a.meter;cd=a.cds.beam;
   } else if(entered!==null&&left===null&&a.state!=='cast'){
     left=G.frame-entered;
   }
   step();
   if(G.frame-start>=205)break;
  }
  rows.push({id,mode,lv,skill,fire:HK[skill].at,entered:entered-start,left,meter,cd,cue:cue?.duration??0,hp:initialHp-b.hp,hitLog,fxLog:id==='guanyu'?fxLog.filter(event=>event[1]!=='gy-moon'):fxLog});
 }
 const jobsFn=HK.jbcut.fn, special={jobs:{},musk:{}};
 const press=k=>{devRelease(DEV.solo,k);devPress(DEV.solo,k);step();devRelease(DEV.solo,k);};
 function setup(id,dx){
   toTitle();startTraining(id,true);Object.assign(G.training,{invincible:false,unlimitedEnergy:false,noCooldown:false,sparring:false});
   const a=G.players[0],b=G.training.target,y=(GT+GB)/2;
   Object.assign(a,{x:355,y,z:0,face:1,meter:240,state:'idle',inv:0,vx:0,vy:0,cds:{gale:0,root:0,vac:0,beam:0}});
   Object.assign(b,{x:355+dx,y,z:0,hp:10000,maxHp:10000,inv:0});
   return [a,b];
 }
 function until(test){for(let i=0;i<350;i++){if(test())return;step();}throw Error('special deadline');}
 for(const [k,dx,roll] of [['proc',95,0],['one',95,.9],['whiff',600,.9],['lateEntry',600,0]]){
   const [a,b]=setup('jobs',dx); const H=HK.jbcut, after=SIG.jobs.afterCast, calls=[];
   H.fn=(p,l,repeated)=>{calls.push([G.frame-a.castF,!!repeated]);return hit(p,l,repeated);};
   function hit(p,l,repeated){return origFn(p,l,repeated);}
   const origFn=jobsFn;
   SIG.jobs.afterCast=(p,id)=>{const rng=Math.random;Math.random=()=>roll;try{return after(p,id)}finally{Math.random=rng;}};
   const hp=b.hp;try{press('beam');until(()=>a.state==='cast'&&a.cast==='jbcut');if(k==='lateEntry'){until(()=>G.frame-a.castF>=20);b.x=450;}until(()=>a.state!=='cast');special.jobs[k]={end:G.frame-a.castF,calls,damage:hp-b.hp};}finally{H.fn=origFn;SIG.jobs.afterCast=after;}
 }
 for(const k of ['beam','vac']){
  const [a]=setup('musk',450);press(k);until(()=>a.state==='cast');until(()=>a.state!=='cast');
  press(k);until(()=>a.state==='cast'&&a.cast==='recall');const frame=G.frame;until(()=>a.state!=='cast');special.musk[k]=G.frame-frame;
 }
 { const [a]=setup('tesla',450);press('beam');until(()=>a.state==='cast'&&a.cast==='tpray');
   until(()=>G.frame-a.castF>=35);const x=a.x;
   devPress(DEV.solo,'right');try{until(()=>G.frame-a.castF>=40);special.teslaMovement=a.x-x;}finally{devRelease(DEV.solo,'right');}
 }
 return {rows,special,newCode:typeof fRecoveryEnd==='function'};
 }finally{actor=null;Math.random=priorRandom;hkHit=priorHit;hkFx=priorFx;}
 });
 assert.deepEqual(errs,[]);maps.push(result);await page.close();
 }
 const [a,b]=maps;
 assert.equal(a.newCode,false);assert.equal(b.newCode,true);assert.equal(a.rows.length,204);
 const changed=[],zeros=[],deferred=[],differences=[],measurements=[];
 for(let i=0;i<a.rows.length;i++){
 const {left:before,...orig}=a.rows[i],{left:after,...next}=b.rows[i];
 const {id,lv,skill,mode}=orig;const label=id+':'+(mode?'PvP':'PvE')+':'+lv;
 assert.ok(before>0&&after>0,label+' must actually start and exit');
 try{assert.deepEqual(next,orig);}catch(_){differences.push({label,before:orig,after:next});}
 const active= ({
 blfury: (4+lv)*Math.floor(50/(4+lv)), edproto:6+(2*(lv-1)+5)*3, ccblood:40,
 cntax:18,debutGojoPurple:31,debutOdinSpear:24,mbappFinish:22,dvvitruv:lv>=3?39:29,btline:before,msdribble:before,jbcut:before,
 })[skill]??orig.fire;
 if(active!==undefined){
   const tail=Math.max(0,before-active);
   assert.equal(after,before-tail+Math.floor(tail/4),label+' derived from the last active beat');
 }
 measurements.push({id,mode,lv,before,after,lastActive:Math.min(active,before),tailBefore:Math.max(0,before-active),tailAfter:Math.max(0,after-active)});
 if(skill==='jbcut')deferred.push(label);
 else if(before===after)zeros.push(label);
 else changed.push([label,before,after]);
 }
 assert.deepEqual(differences,[],JSON.stringify(differences));
 assert.deepEqual(a.special.jobs,b.special.jobs);
 assert.deepEqual(b.special.jobs.proc.calls,[[12,false],[28,true]]);
 assert.deepEqual(b.special.jobs.one.calls,[[12,false]]);
 assert.equal(b.special.jobs.whiff.damage,0);
 assert.deepEqual(b.special.jobs.lateEntry.calls,[[12,false],[28,true]]);assert.ok(b.special.jobs.lateEntry.damage>0 && b.special.jobs.lateEntry.end===28);
 assert.equal(a.special.musk.beam,10);assert.equal(b.special.musk.beam,2);
 assert.equal(b.special.musk.vac,a.special.musk.vac);
 assert.equal(a.special.teslaMovement,0);assert.ok(b.special.teslaMovement>0,'move input works during the eliminated tail');
 if(process.env.F_RECOVERY_JSON)fs.writeFileSync(process.env.F_RECOVERY_JSON,JSON.stringify(measurements,null,2));
 console.log(JSON.stringify({special:b.special}));
 console.log(JSON.stringify({total:a.rows.length,shortened:changed.length,alreadyNoTail:zeros,deferredActiveTail:deferred,sample:changed.filter(x=>/tesla|brucelee|mbappe|edison|churchill|davinci/.test(x[0]))},null,2));
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
