
'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53111/';
const names=process.argv.find(arg=>arg.startsWith('--heroes='))?.slice(9).split(',')||['mbappe'];
(async()=>{
 const browser=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,
 args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
 const p=await browser.newPage();
 const baseline=process.argv.includes('--baseline');
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(url);
 const results=await p.evaluate(({names,baseline})=>{
   if(baseline)delete HULT.mbappe.pvpStage;
   return names.map(id=>{
    const tests=[];
    for(const [pv,label,d,inv] of [[true,'near',153,0],[true,'max',324,0],[true,'out',325,0],[true,'inv',153,185],[false,'pve',153,0],[true,'depth-edge',205,0],[true,'depth-out',205,0],[true,'late-entry',325,0],[true,'high',153,0],[true,'landing',153,0],[true,'just-low',153,0],[true,'pass-only',30,0]]){
     toTitle();startTraining(id,pv);
     const [a]=G.players,e=G.training.target,y=label.startsWith('depth')?GT:((GT+GB)/2),ax=120;
     Object.assign(G.training,{invincible:false,freeEnergy:false,noCooldown:false,collapsed:true});
     Object.assign(a,{x:ax,y,z:0,face:1,inv:0,hp:650,maxHp:650,meter:ultCost(1,a),vx:0,vy:0,vz:0,state:'idle'});
     Object.assign(e,{x:ax+d,y:y+(label==='depth-edge'?66:label==='depth-out'?67:0),z:0,face:-1,inv,hp:650,maxHp:650,vx:0,vy:0,vz:0,state:pv?'dash':'move',t:2,dashDir:1,dashY:0});
     let cue=false,held=0,lastHeld=null,first=null,last=null,hits=0,castFrame=null,recovery=null,paid=null,stageCap=null,controlAt=null;
     a.buf.ult=5;
     for(let i=0;i<325;i++){
      if(label==='high'||label==='landing'||label==='just-low'){e.z=label==='just-low'?51:(label==='landing'&&castFrame!==null&&G.frame-castFrame>=20?0:52);e.vz=0;} if(label==='late-entry'&&castFrame!==null&&G.frame-castFrame>=20){e.x=273;e.vx=e.vy=0;} const hp=e.hp,old=a.meter,frame=G.frame;step();
      if(pvpCinematicView()){cue=true;continue;}
      if(G.ultStage?.anchors.has(e.uid)){held++;lastHeld=G.frame;stageCap=a.ultTok.cap;}
      if(e.stun>0)controlAt??=G.frame; if(e.hp<hp){hits++;first??=G.frame;last=G.frame;}
      if(castFrame===null&&a.state==='ult'){castFrame=G.frame;paid=old-a.meter;}
      if(castFrame!==null&&a.state!=='ult')recovery??=G.frame;
     }
     tests.push({label,cue,held,lastHeld,castFrame,recovery,first,last,hits,loss:650-e.hp,stageCap,paid,controlAt});
    }
    return {id,tests};
   });
 },{names,baseline});
 for(const {id,tests:[n,m,o,i,pve,edge,out,late,high,landing,low,pass]} of results){
  console.log(JSON.stringify([n,m,o,i,pve,edge,out,late,high,landing,low,pass]));
  assert.equal(pve.hits,2);assert.ok(Math.abs(pve.loss-42.4788)<.0001);assert.equal(pve.first-pve.castFrame,63);assert.equal(pve.last-pve.castFrame,94);
  if(baseline){assert.equal(n.held,0);assert.ok(late.loss>0);console.log('Old runtime has no start lock and recaptures outsiders');continue;}
  for(const r of [n,m,edge]){
    assert.ok(r.cue&&r.held>0,id+' target not pinned');
    assert.ok(r.loss>0&&r.loss<=r.stageCap+.02,id+' cap');
  }
  for(const r of [o,out,late,high,landing]){assert.equal(r.held,0,id+' captured outside');assert.equal(r.loss,0);assert.equal(r.controlAt,null);}
  assert.equal(i.loss,0);assert.equal(i.controlAt,null);assert.equal(pve.cue,false);assert.equal(pve.held,0);assert.ok(pve.loss>0);
  assert.equal(n.hits,2);assert.equal(n.loss,n.stageCap);assert.equal(n.first-n.castFrame,30);assert.equal(n.last-n.castFrame,61);assert.equal(n.recovery-n.last,18);
  assert.equal(pass.hits,1);assert.equal(pass.last-pass.castFrame,30);assert.equal(pass.lastHeld+1,pass.last);assert.equal(low.hits,2);assert.equal(low.lastHeld+1,low.last);
  console.log('PASS native '+id);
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
 await h.evaluate(()=>{MYLINE=['shakespeare'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(id=>{MYLINE=[id];sendLine();},id);
 await new Promise(r=>setTimeout(r,760));await h.evaluate(()=>startRoom());
 const both=(fn,...args)=>Promise.all([h,g].map(p=>p.waitForFunction(fn,{timeout:12000},...args)));
 await both(id=>G.pvp?.st==='fight'&&G.players[1]?.cls===id,id);
 for(const x of [273,444,449]){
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
   if(x<=444){
    await both(x=>!pvpCinematicView()&&G.players[1].state==='ult'&&G.players[0].hp===650&&G.players[0].x===x&&G.players[0].z===0,x);
    await both(()=>G.players[0].hp<650&&!pvpCinematicView()&&G.players[1].state!=='ult'); const health=await Promise.all([h,g].map(p=>p.evaluate(()=>G.players[0].hp)));assert.equal(Number(health[0].toFixed(1)),health[1]); console.log('dual hp '+x+' '+health.join('/'));
   }else{
    await h.waitForFunction(()=>!G.ultStage&&!pvpCinematicView()&&G.players[1].state!=='ult',{timeout:9000});
    await both(x=>G.players[0].hp===650&&G.players[0].x>x+8,x);
   }
   await both(()=>!pvpCinematicView()&&G.players[1].state!=='ult');
   assert.equal(await h.evaluate(()=>Boolean(G.ultStage)),false);
   await h.evaluate(()=>{for(const k of ['right','jump','dash'])devRelease(DEV.solo,k);});
 }
 assert.deepEqual(err,[]);
 console.log('PASS real two-browser '+id+' pinned in-range input through the captured pass and strike, release, and originally outside unharmed');
 }finally{await h.browserContext().close();await g.browserContext().close();}
}
