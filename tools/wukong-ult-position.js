
'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53111/';
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 try{
  const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(url);
  const rows=await p.evaluate(()=>{
   const outcome=[];
   for(const w of [{mode:1,offset:100,dy:0},{mode:1,offset:360,dy:0},{mode:1,offset:359,dy:0},{mode:1,offset:160,dy:80},{mode:0,offset:100,dy:0}]){
    toTitle();startTraining('wukong',!!w.mode);
    const [a,v]=G.players,e=w.mode?v:G.training.target,y=(GT+GB)/2;
    Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
    Object.assign(a,{x:400,y,z:0,face:1,hp:650,maxHp:650,meter:ultCost(1,a),inv:0,state:'idle'});
    Object.assign(e,{x:400+w.offset,y:y+w.dy,z:0,hp:650,maxHp:650,inv:0,vz:0,vx:0,vy:0,state:'idle'});
    if(w.mode){e.state='dash';e.t=1;e.dashDir=1;e.dashY=0;}
    a.buf.ult=5;
    const trace=[],losses=[];let cueSeen=false,releaseFrame=null,firstLockedFrame=null,lastLockFrame=null;
    for(let i=0;i<320;i++){
     const hp=e.hp;step();
     const cue=pvpCinematicView(),lock=G.ultStage?.anchors?.has(e.uid);
     if(lock){firstLockedFrame??=G.frame;lastLockFrame=G.frame;}
     if(cue)cueSeen=true;else if(cueSeen&&releaseFrame===null)releaseFrame=G.frame;
     if(hp>e.hp)losses.push({frame:G.frame,damage:hp-e.hp,x:e.x,y:e.y,z:e.z});
     if(w.mode&&cueSeen&&releaseFrame!==null&&G.frame<=releaseFrame+65)trace.push([G.frame,e.x,e.y,e.z,e.state]);
    }
    outcome.push({...w,cueSeen,releaseFrame,firstLockedFrame,lastLockFrame,trace,losses});
   }
   return outcome;
  });
  assert.equal(rows[0].cueSeen,true);
  assert.ok(rows[0].firstLockedFrame!==null,'Wukong must capture a live in-range fighter at the cue');
  assert(rows[0].losses.length>=2,'in-range sweep and crater must both damage even on a dash');
  assert(rows[0].losses.every(v=>v.x===500&&v.z===0),'hit geometry drifted during the lock');
  assert(rows[0].losses[0].frame-rows[0].releaseFrame<=25,'replayed the old long windup after the cue');
  assert(rows[0].lastLockFrame>=rows[0].losses.at(-1).frame-1&&rows[0].lastLockFrame<=rows[0].losses.at(-1).frame,'released before or after the authored final contact');
  assert.equal(rows[1].firstLockedFrame,null);assert.equal(rows[1].losses.length,0,'strict sweep boundary must not hit');
  assert.equal(rows[2].losses.length,1,'just inside sweep boundary must take exactly one hit');
  assert.equal(rows[3].firstLockedFrame,null,'should not freeze an opponent outside both attack footprints');
  assert.equal(rows[3].losses.length,0);
  assert.equal(rows[4].firstLockedFrame,null);assert.equal(rows[4].cueSeen,false);
  console.log('PASS Wukong actual cast snapshots, both stages through dash, timings, strict boundary and no PvE lock',JSON.stringify(rows.map(({trace,...r})=>r)));
  if(process.argv.includes('--online'))await online(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

async function online(browser){
 const host=await(await browser.createBrowserContext()).newPage(),guest=await(await browser.createBrowserContext()).newPage();
 const errors=[];
 for(const p of [host,guest]){p.on('pageerror',e=>errors.push(e.message));await p.goto(url);await p.keyboard.press('Enter');}
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>NET.hostPeer,{timeout:16000});
 await host.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await guest.evaluate(()=>{MYLINE=['wukong'];sendLine();});
 await new Promise(r=>setTimeout(r,700));await host.evaluate(()=>startRoom());
 const both=(fn,...args)=>Promise.all([host,guest].map(p=>p.waitForFunction(fn,{timeout:12000},...args)));
 await both(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='wukong');
 const lanes=[{x:450,dy:0,locked:true},{x:762,dy:0,locked:false}];
 for(const {x,dy,locked} of lanes){
   await host.waitForFunction(()=>!G.cine&&!G.ultStage&&G.frame>=(G.cineNext||0),{timeout:12000});
   await host.evaluate(({x,dy})=>{
     const [e,a]=G.players,y=(GT+GB)/2;
     for(const k of ['right','left','up','down','jump','dash'])devRelease(DEV.solo,k);
     Object.assign(e,{x,y:y+dy,z:0,vx:0,vy:0,vz:0,face:-1,state:'idle',hp:650,maxHp:650,inv:0,stun:0,hardStun:0,brk:false,cbD:0,juggle:0,barrier:0});
     Object.assign(a,{x:390,y,z:0,vx:0,vy:0,vz:0,face:1,state:'idle',hp:650,maxHp:650,inv:0,ultCool:0,meter:ultCost(1,a)});
   },{x,dy});
   await guest.evaluate(()=>{devRelease(DEV.solo,'ult');devPress(DEV.solo,'ult');});
   const ids=await both(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
   assert.equal(await ids[0].jsonValue(),await ids[1].jsonValue());
   await host.evaluate(()=>{devPress(DEV.solo,'right');devPress(DEV.solo,'jump');devPress(DEV.solo,'dash');});
   if(locked){
     await host.waitForFunction(()=>G.ultStage?.anchors.has(G.players[0].uid)&&G.players[0].hp<650,{timeout:10000});
     await both(x=>Math.abs(G.players[0].x-x)<.51&&G.players[0].z===0,x);
     assert.deepEqual(await host.evaluate(()=>[G.players[0].x,G.players[0].z]),[x,0]);
     await both(()=>G.players[0].hp===615);
     await host.waitForFunction(()=>!G.ultStage,{timeout:8000});
     await both(x=>G.players[0].x>x+8,x);
   }else{
     await host.waitForFunction(()=>!G.cine&&!G.ultStage&&G.players[1].state!=='ult',{timeout:10000});
     await both(x=>G.players[0].x>x+8&&G.players[0].hp===650,x);
   }
   await host.evaluate(()=>{for(const k of ['right','jump','dash'])devRelease(DEV.solo,k);});
 }
 assert.deepEqual(errors,[]);
 console.log('PASS actual Wukong host/guest: held movement/dash/jump cannot escape the captured stages; movement resumes; outside remains at full HP');
}
