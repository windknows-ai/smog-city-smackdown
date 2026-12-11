'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const urls=process.argv.slice(2);assert.equal(urls.length,2);for(const u of urls)assert.match(u,/^http:\/\/127\.0\.0\.1:\d+\/$/);
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
 const runs=[];
 for(const url of urls){
 const p=await(await b.createBrowserContext()).newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.5;});
 await p.goto(url+'?interactiveLobby=0',{waitUntil:'domcontentloaded'});
 const rows=await p.evaluate(()=>{
  const records=[];
  for(const cls of ['tesla','einstein','ronaldo','musk'])for(const pvp of [false,true])for(const attack of (cls==='tesla'?['L4','H','HC']:['L4']))for(const variant of (pvp?['clean','block','shield','dodge','reflected','late','miss']:['clean','shield','reflected','late','miss'])){
   toTitle();startTraining(cls,pvp);Object.assign(G.training,{collapsed:true,level:1,noCooldown:false,unlimitedEnergy:false,invincible:false,sparring:false});
   const a=G.players[0],e=G.training.target,y=(GT+GB)/2;
   Object.assign(a,{x:249,y,z:0,vz:0,vx:0,vy:0,face:1,inv:0,state:'idle'});
   Object.assign(e,{x:variant==='late'?430:variant==='reflected'?360:cls==='musk'?315:349,y:variant==='miss'?y-85:y,z:0,vx:0,vy:0,vz:0,face:-1,inv:variant==='dodge'?190:0,state:pvp?'idle':'move',hp:900,maxHp:900,barrier:variant==='shield'&&pvp?100:0,shield:variant==='shield'&&!pvp?100:0});
   ME=a;DEV.solo.pressed={};DEV.solo.held={};
   startAtk(attack);
   let shotObj=null,confirm=null,firstDamage=null,done=null,switched=false,frames=[],firing=null;
   for(let t=0;t<130;t++){
    if(variant==='block'&&pvp){e.guard=100;e.face=-1;}
    if(variant==='late'&&shotObj&&!switched){startAtk('L1');switched=true;}
    if(variant==='reflected'&&shotObj){shotObj.reflected=true;}
    const before=e.hp,st=a.state;step();
    const shot=G.proj.find(x=>x.kind==='shot'&&x.sub===({tesla:'volt',einstein:'atom',ronaldo:'ball',musk:'rocket'}[cls]));
    if(shot){shotObj??=shot;firing??=G.frame;}
    if(e.hp<before)firstDamage??=G.frame;
    if(a.hitConfirm)confirm??=G.frame;
    if(st==='atk'&&a.state!=='atk')done??=[G.frame,a.state,a.t];
    if((variant==='reflected'||variant==='late')&&shotObj&&!switched)frames.push(G.frame);
   }
   records.push({cls,pvp,attack,variant,damage:900-e.hp,firing,firstDamage,confirm,done,shield:e.barrier||e.shield||0});
  }
  return records;
 });
 assert.deepEqual(errors,[]);
 runs.push(rows);await p.browserContext().close();
 }
 const [before,after]=runs;
 if(process.env.TESLA_VOLT_AUDIT_JSON)require('node:fs').writeFileSync(process.env.TESLA_VOLT_AUDIT_JSON,JSON.stringify({before,after},null,1));
 for(let i=0;i<before.length;i++){
  const a=before[i],b=after[i];assert.equal(a.damage,b.damage,JSON.stringify({a,b}));assert.equal(a.firing,b.firing);assert.equal(a.firstDamage,b.firstDamage);
  if(b.variant==='clean'){assert.ok(b.damage>0);assert.equal(b.confirm,b.firstDamage);if(b.pvp){assert.equal(a.done?.[1],b.cls==='tesla'?'land':'idle');assert.equal(b.done?.[1],'idle');}}

  else {assert.equal(b.confirm,null,JSON.stringify(b));assert.deepEqual(a.done,b.done,JSON.stringify({a,b}));}
 }
 console.log(JSON.stringify({n:after.length,before,after},null,1));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
