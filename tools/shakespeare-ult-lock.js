
'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53111/';
const names=process.argv.find(arg=>arg.startsWith('--heroes='))?.slice(9).split(',')||['shakespeare'];
(async()=>{
 const browser=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,
 args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
 const p=await browser.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(url);
 const results=await p.evaluate(names=>{
   return names.map(id=>{
    const tests=[];
    for(const [pv,label,d,inv] of [[true,'near',120,0],[true,'max',640,0],[true,'out',641,0],[true,'inv',120,35],[false,'pve',120,0],[true,'depth-edge',0,0],[true,'depth-out',0,0],[true,'late-entry',641,0]]){
     toTitle();startTraining(id,pv);
     const [a]=G.players,e=G.training.target,y=label.startsWith('depth')?GT:((GT+GB)/2);
     Object.assign(G.training,{invincible:false,freeEnergy:false,noCooldown:false,collapsed:true});
     Object.assign(a,{x:120,y,z:0,face:1,inv:0,hp:650,maxHp:650,meter:ultCost(1,a),vx:0,vy:0,vz:0,state:'idle'});
     Object.assign(e,{x:120+d,y:y+(label==='depth-edge'?80:label==='depth-out'?81:0),z:0,face:-1,inv,hp:650,maxHp:650,vx:0,vy:0,vz:0,state:pv?'dash':'move',t:2,dashDir:1,dashY:0});
     let cue=false,held=0,lastHeld=null,first=null,last=null,hits=0,castFrame=null,recovery=null,paid=null,stageCap=null,controlAt=null;
     a.buf.ult=5;
     for(let i=0;i<230;i++){
      if(label==='late-entry'&&G.ultStage)e.x=730; if(label==='depth-edge'||label==='depth-out'){e.x=120+(label==='depth-edge'?627:628);e.y=y+80;} const hp=e.hp,old=a.meter,frame=G.frame;step();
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
 },names);
 for(const {id,tests:[n,m,o,i,pve,edge,out,late]} of results){
  for(const r of [n,m,edge]){assert.ok(r.cue&&r.held>0,id+' target not pinned');assert.equal(r.hits,1,id+' each staged opponent must be hit exactly once');
   assert.ok(r.loss>0&&r.loss<=r.stageCap+.02);assert.ok(r.first-r.castFrame===15&&r.recovery-r.first<=18,id+' duplicated startup/recovery');
   assert.equal(r.lastHeld+1,r.first,id+' lock must end on impact');}
  for(const r of [o,out,late]){assert.equal(r.held,0,id+' captured outside');assert.equal(r.loss,0,id+' outside lost HP');assert.equal(r.controlAt,null,id+' outside was controlled');}
  assert.equal(i.loss,0,id+' existing non-dodge protect bypassed');assert.equal(i.controlAt,null,'protected target was controlled');
  assert.equal(pve.cue,false);assert.equal(pve.held,0);assert.ok(pve.loss>0&&pve.first-pve.castFrame===48,id+' PvE strike timing changed');
  console.log('PASS native '+id,JSON.stringify({inside:n.loss,edge:m.loss,outside:o.loss,inv:i.loss,impact:n.first-n.castFrame,recovery:n.recovery-n.first,pveControl:pve.controlAt-pve.castFrame,pveHit:pve.first-pve.castFrame,depthEdge:edge.loss,depthOutside:out.loss,lateEntry:late.loss, invControl:i.controlAt}));
 }
 const groups=await p.evaluate(()=>{
   return [false,true].map(tie=>{
     toTitle();startTraining('shakespeare',true);G.pvp.teams=false;
     Object.assign(G.training,{invincible:false,freeEnergy:false,noCooldown:false,collapsed:true});
     const a=G.players[0],one=G.training.target,two=mkPlayer(2,[],'solo',null,'odin'),out=mkPlayer(3,[],'solo',null,'odin');
     placeTrainingFighter(two);placeTrainingFighter(out);
     const y=(GT+GB)/2;
     const fixtures=[[a,120,0],[one,tie?420:445,0],[two,420,0],[out,761,0]];
     for(const [q,x] of fixtures)Object.assign(q,{x,y,z:0,inv:0,face:1,hp:650,maxHp:650,vx:0,vy:0,vz:0,state:'idle',trainingDummy:q!==a});
     a.meter=ultCost(1,a);a.buf.ult=5;
     const events=[],pos=[];let cast=null;
     for(let tick=0;tick<180;tick++){
       const xs=fixtures.map(([q])=>q.x),hps=fixtures.map(([q])=>q.hp);
       step();if(pvpCinematicView())continue;
       if(a.state==='ult')cast??=G.frame;
       for(let i=1;i<4;i++){const [q,x]=fixtures[i];if(q.hp<hps[i]){
         events.push({actor:q.idx,frame:G.frame-cast,prior:xs[i],after:q.x,want:(x+W*.5)/2,
           released:!G.ultStage?.anchors.has(q.uid),otherLocked: G.ultStage?.anchors.has(fixtures[i===1?2:1][0].uid)===true});
       }}
       if(events.length>0&&G.frame===cast+16)pos.push(fixtures[events[0].actor][0].x);
     }
     return {tie,events,firstNext:pos[0],outsideHp:out.hp};
   });
 });
 for(const {tie,events:[a,b,...rest],firstNext,outsideHp} of groups){
   assert.ok(a&&b&&!rest.length,'expect one pulse per original eligible target');
   assert.deepEqual([a.actor,b.actor],tie?[1,2]:[2,1],'nearest then slot order');
   assert.deepEqual([a.frame,b.frame],[15,21]);assert.equal(outsideHp,650);
   for(const q of [a,b]){assert.ok(q.released);assert.ok(Math.abs(q.after-q.want)<10,'authored pull overwritten');}
   assert.ok(a.otherLocked&&!b.otherLocked,'staged release timing');
   assert.ok(Math.abs(firstNext-a.want)<16,'authored pull reverted after strike');
 }
 console.log('PASS multi-target native '+JSON.stringify(groups));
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
 for(const x of [260,760,765]){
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
   if(x<=760){
    await both(x=>!pvpCinematicView()&&G.players[1].state==='ult'&&G.players[0].hp===650&&G.players[0].x===x&&G.players[0].z===0,x);
    await both(()=>G.players[0].hp<650); const health=await Promise.all([h,g].map(p=>p.evaluate(()=>G.players[0].hp)));assert.equal(Number(health[0].toFixed(1)),health[1]); console.log('dual hp '+x+' '+health.join('/'));
   }else{
    await h.waitForFunction(()=>!G.ultStage&&!pvpCinematicView()&&G.players[1].state!=='ult',{timeout:9000});
    await both(x=>G.players[0].hp===650&&G.players[0].x>x+8,x);
   }
   await both(()=>!pvpCinematicView()&&G.players[1].state!=='ult');
   assert.equal(await h.evaluate(()=>Boolean(G.ultStage)),false);
   await h.evaluate(()=>{for(const k of ['right','jump','dash'])devRelease(DEV.solo,k);});
 }
 assert.deepEqual(err,[]);
 console.log('PASS real two-browser '+id+' pinned in-range input through assigned spotlight, release, and originally outside unharmed');
 }finally{await h.browserContext().close();await g.browserContext().close();}
}
