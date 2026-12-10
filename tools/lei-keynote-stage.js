
'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53111/';
const names=process.argv.find(arg=>arg.startsWith('--heroes='))?.slice(9).split(',')||['leijun'];
(async()=>{
 const browser=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,
 args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
 const p=await browser.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(url);
 const results=await p.evaluate(names=>{
   return names.map(id=>{
    const tests=[];
    for(const [pv,label,d,inv] of [[true,'near',120,0],[true,'max',640,0],[true,'out',641,0],[true,'inv',120,35],[false,'pve',120,0]]){
     toTitle();startTraining(id,pv);
     const [a]=G.players,e=G.training.target,y=(GT+GB)/2;
     Object.assign(G.training,{invincible:false,freeEnergy:false,noCooldown:false,collapsed:true});
     Object.assign(a,{x:120,y,z:0,face:1,inv:0,hp:650,maxHp:650,meter:ultCost(1,a),vx:0,vy:0,vz:0,state:'idle'});
     Object.assign(e,{x:120+d,y,z:0,face:-1,inv,hp:650,maxHp:650,vx:0,vy:0,vz:0,state:pv?'dash':'move',t:2,dashDir:1,dashY:0});
     let cue=false,held=0,lastHeld=null,first=null,last=null,hits=0,castFrame=null,recovery=null,paid=null,stageCap=null,controlAt=null;
     a.buf.ult=5;
     for(let i=0;i<230;i++){
      const hp=e.hp,old=a.meter,frame=G.frame;step();
      if(pvpCinematicView()){cue=true;continue;}
      if(G.ultStage?.anchors.has(e.uid)){held++;lastHeld=G.frame;stageCap=a.ultTok.cap;}
      if(e.rooted>0)controlAt??=G.frame;
      if(e.hp<hp){hits++;first??=G.frame;last=G.frame;}
      if(castFrame===null&&a.state==='ult'){castFrame=G.frame;paid=old-a.meter;}
      if(castFrame!==null&&a.state!=='ult')recovery??=G.frame;
     }
     tests.push({label,cue,held,lastHeld,castFrame,recovery,first,last,hits,loss:650-e.hp,stageCap,paid,controlAt});
    }
    return {id,tests};
   });
 },names);
 for(const {id,tests:[n,m,o,i,pve]} of results){ console.log(JSON.stringify([n,m,o,i,pve]));
  for(const r of [n,m]){assert.ok(r.cue&&r.held>0,id+' target not pinned');assert.equal(r.hits,1,id+' pulse must hit exactly once');
   assert.ok(r.loss>0&&r.loss<=r.stageCap+.02);assert.ok(r.first-r.castFrame===27&&r.recovery-r.first<=18,id+' duplicated startup/recovery');
   assert.equal(r.controlAt-r.castFrame,9,id+' keynote control not on authored beat');
   assert.equal(r.lastHeld+1,r.first,id+' lock must end on impact');}
  assert.equal(o.held,0,id+' captured out of range');assert.equal(o.loss,0,id+' outside lost HP');
  assert.equal(i.loss,0,id+' existing non-dodge protect bypassed');
  assert.equal(pve.cue,false);assert.equal(pve.held,0);assert.ok(pve.loss>0&&pve.first-pve.castFrame===74,id+' PvE delayed cadence changed');
  console.log('PASS native '+id,JSON.stringify({inside:n.loss,edge:m.loss,outside:o.loss,inv:i.loss,impact:n.first-n.castFrame,recovery:n.recovery-n.first,pveImpact:pve.first-pve.castFrame}));
 }
 if(process.argv.includes('--online'))for(const id of names)await online(browser,id);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function online(browser,id){
 const h=await(await browser.createBrowserContext()).newPage(),g=await(await browser.createBrowserContext()).newPage(),err=[];
 try{
 for(const p of [h,g]){p.on('pageerror',e=>err.push(e.message));await p.goto(url);await p.keyboard.press('Enter');}
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
 await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:17000});
 await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(id=>{MYLINE=[id];sendLine();},id);
 await new Promise(r=>setTimeout(r,760));await h.evaluate(()=>startRoom());
 const both=(fn,...args)=>Promise.all([h,g].map(p=>p.waitForFunction(fn,{timeout:12000},...args)));
 await both(id=>G.pvp?.st==='fight'&&G.players[1]?.cls===id,id);
 for(const x of [260,765]){
   await h.waitForFunction(()=>!G.ultStage&&!G.cine&&G.frame>=(G.cineNext||0),{timeout:10500});
   await h.evaluate(x=>{
     const [e,a]=G.players,y=(GT+GB)/2;
     for(const k of ['right','jump','dash'])devRelease(DEV.solo,k);
     Object.assign(e,{x,y,z:0,vx:0,vy:0,vz:0,face:-1,state:'idle',hp:650,maxHp:650,guard:0,inv:0,stun:0,hardStun:0,brk:false,cbD:0,juggle:0,barrier:0,rooted:0,pinUntil:0});
     Object.assign(a,{x:120,y,z:0,vx:0,vy:0,vz:0,face:1,state:'idle',hp:650,maxHp:650,inv:0,ultCool:0,meter:ultCost(1,a)});
   },x);
   await g.evaluate(()=>{devRelease(DEV.solo,'ult');devPress(DEV.solo,'ult');});
   const ids=await both(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
   assert.equal(await ids[0].jsonValue(),await ids[1].jsonValue());
   await h.evaluate(()=>{devPress(DEV.solo,'right');devPress(DEV.solo,'jump');devPress(DEV.solo,'dash');});
   if(x<300){
    await both(x=>!pvpCinematicView()&&G.players[1].state==='ult'&&G.players[0].hp===650&&G.players[0].x===x&&G.players[0].z===0,x);
    await both(()=>G.players[0].hp<650);
   }else{
    await h.waitForFunction(()=>!G.ultStage&&!pvpCinematicView()&&G.players[1].state!=='ult',{timeout:9000});
    await both(x=>G.players[0].hp===650&&G.players[0].x>x+8,x);
   }
   await h.waitForFunction(()=>!G.ultStage&&G.players[1].state!=='ult',{timeout:8000});
   await h.evaluate(()=>{for(const k of ['right','jump','dash'])devRelease(DEV.solo,k);});
 }
 assert.deepEqual(err,[]);
 console.log('PASS real two-browser '+id+' pinned in-range input through keynote and finale, release, and originally outside unharmed');
 }finally{await h.browserContext().close();await g.browserContext().close();}
}
