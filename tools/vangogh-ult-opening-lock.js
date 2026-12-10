'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53171/';
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,
 args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
 const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(url);
 const rows=await p.evaluate(()=>{
 const result=[];
 for(const c of [
  {id:'neutral-stays-miss',dx:240,dy:60},{id:'late-aim-stays-miss',dx:240,dy:60,after:'down'},
  {id:'held-down-right',dx:240,dy:60,hold:'down',after:'up',yes:true},
  {id:'held-down-left',dx:240,dy:60,hold:'down',after:'up',face:-1,yes:true},
  {id:'held-up',dx:240,dy:-95,hold:'up',y:460,yes:true},
  {id:'exact-edge-in',dx:235,edge:-.1,hold:'down',yes:true},{id:'exact-edge-out',dx:235,edge:.1,hold:'down'},
  {id:'weighted-edge-in',x:100,y:440,dx:639,dy:22.2,yes:true},{id:'weighted-edge-out',x:100,y:440,dx:639,dy:22.5},
  {id:'behind',dx:-25,dy:0},{id:'late-position-entry',dx:240,dy:61,enter:true},
  {id:'dash-frames',dx:180,dy:0,dash:true,yes:true},{id:'inv-protected',dx:180,dy:0,inv:500},
  {id:'pve',dx:180,dy:0,pve:true,yes:true}
 ]){
  toTitle();startTraining('vangogh',!c.pve);G.truck=null;G.wipe=0;
  Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
  const a=ME=G.players[0],e=G.training.target,face=c.face||1,ax=c.x??(face===1?333:627),ay=c.y??401;
  const reach=Math.max(1,Math.min(640,face>0?960-ax:ax)),ex=ax+face*c.dx;
  const bend=(c.hold==='down'?111:c.hold==='up'?-111:0),t=Math.min(1,Math.max(0,c.dx/reach)),
   center=Math.max(GT,Math.min(GB,ay+bend*t-Math.sin(Math.PI*t)*23)),y=c.edge===undefined?ay+c.dy:center+48+c.edge;
  Object.assign(a,{x:ax,y:ay,z:0,face,inv:0,state:'idle',hp:650,maxHp:650,meter:ultCost(1,a),ultCool:0});
  Object.assign(e,{x:ex,y,z:0,face:-face,inv:c.inv||0,state:c.dash?'dash':c.pve?'move':'idle',t:c.dash?2:0,hp:650,maxHp:650,barrier:0,stun:0,rooted:0,pinUntil:0});
  for(const k of ['up','down'])devRelease(DEV.solo,k);
  if(c.hold)devPress(DEV.solo,c.hold);
  a.buf.ult=5;
  let cue=null,cast=null,release=null,lastHeld=null,recovery=null,ribbon=null,cancelled=false;
  const hits=[];
  for(let f=0;f<390;f++){
    const at=cast===null?0:G.frame-cast;
    Object.assign(e,{x:ex,y:c.enter&&at>20?ay:y,vx:0,vy:0});
    const old=e.hp;
    step();
    if(cue===null&&pvpCinematicView()){
     cue=G.ultStageCue.origin.ribbon.z;
     if(c.after){if(c.hold)devRelease(DEV.solo,c.hold);devPress(DEV.solo,c.after);}
    }
    if(cast===null&&a.state==='ult')cast=G.frame;
    if(cast===null)continue;
    const now=G.frame-cast;
    if(G.ultStage?.anchors.has(e.uid))lastHeld=now;
    if(now>0&&!G.ultStage&&release===null)release=now;
    if(a.vgRibbon)ribbon??=[a.vgRibbon.x,a.vgRibbon.y,a.vgRibbon.a,a.vgRibbon.r,a.vgRibbon.z];
    if(recovery===null&&a.state!=='ult')recovery=now;
    if(e.hp<old)hits.push([now,Number((old-e.hp).toFixed(6))]);
    cancelled||=!!a.ultTok?.cancelledStage;
  }
  result.push({...c,cue,recovery,lastHeld,release,ribbon,hits,loss:650-e.hp,cancelled});
 }
 return result;
 });
 for(const v of rows)console.log(JSON.stringify(v));
 for(const v of rows){
  assert.equal(v.recovery,78);assert.equal(v.cancelled,false);
  if(v.pve){assert.equal(v.cue,null);assert.equal(v.lastHeld,null);}
  else {assert.equal(v.cue,v.hold==='down'?111:v.hold==='up'?-111:0);assert.equal(v.ribbon[4],v.cue);assert.equal(v.release,78);}
  if(v.yes){assert.deepEqual(v.hits.map(h=>h[0]),[24,30,36,42,48,54,60,66,72,78]);assert.ok(v.loss>0);if(!v.pve)assert.equal(v.lastHeld,77);}
  else {assert.equal(v.loss,0);assert.equal(v.lastHeld,v.inv?77:null);}
 }
 if(process.argv.includes('--online'))await online(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function online(b){
 const h=await(await b.createBrowserContext()).newPage(),g=await(await b.createBrowserContext()).newPage(),err=[];
 for(const p of [h,g]){p.on('pageerror',e=>err.push(e.message));await p.goto(url);await p.keyboard.press('Enter');}
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
 await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:17000});
 await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(()=>{MYLINE=['vangogh'];sendLine();});
 await new Promise(r=>setTimeout(r,760));await h.evaluate(()=>startRoom());
 const both=(fn,...args)=>Promise.all([h,g].map(p=>p.waitForFunction(fn,{timeout:14000},...args)));
 await both(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='vangogh');
 for(const c of [
  {id:'neutral-stays-out',dy:60},{id:'press-down-after-open',dy:60,after:'down'},
  {id:'right-held-at-open',dy:60,hold:'down',after:'up',yes:true},
  {id:'left-held-at-open',dy:60,hold:'down',after:'up',face:-1,yes:true},
  {id:'left-edge-in',edge:-.2,hold:'down',face:-1,yes:true},
  {id:'left-edge-out',edge:.2,hold:'down',face:-1},
  {id:'opening-outsider-moves-in',dy:61,enter:true},
  {id:'independent-protection',dy:0,inv:400,protected:true}
 ]){
  await h.waitForFunction(()=>!G.cine&&!G.ultStage&&G.frame>=(G.cineNext||0)&&G.hitstop===0,{timeout:11000});
  const geom=await h.evaluate(c=>{
   const [e,p]=G.players,face=c.face||1,ax=face===1?333:627,ay=401,dx=240,r=627,z=c.hold==='down'?111:0,ex=ax+face*dx;
   const cy=clamp(ay+z*(dx/r)-Math.sin(Math.PI*dx/r)*23,GT,GB);
   const ey=c.edge===undefined?ay+c.dy:cy+48+c.edge;
   G.hk=G.hk.filter(o=>o.by!==p);G.truck=null;G.hitstop=0;
   for(const k of ['down','up','jump','dash'])devRelease(DEV.solo,k);
   Object.assign(e,{x:ex,y:ey,z:0,vx:0,vy:0,vz:0,face:-face,state:'idle',hp:650,maxHp:650,guard:0,inv:c.inv||0,stun:0,hardStun:0,brk:false,cbD:0,juggle:0,barrier:0,rooted:0,pinUntil:0});
   Object.assign(p,{x:ax,y:ay,z:0,vx:0,vy:0,vz:0,face,state:'idle',hp:650,maxHp:650,inv:0,ultCool:0,meter:ultCost(1,p)});
   window.vgLockRecord={frames:[],end:null};
   if(window.restoreVgTick)window.restoreVgTick();
   const original=HULT.vangogh.tick;
   HULT.vangogh.tick=(actor,tier,fire,volley)=>{
    if(actor===p){window.vgLockRecord.frames.push([actor.t,G.ultStage?.anchors.has(e.uid)||false,e.x,e.y,e.z,e.hp]);}
    const out=original(actor,tier,fire,volley);
    if(actor===p&&actor.t===78)window.vgLockRecord.end=[Boolean(G.ultStage),e.hp];
    return out;
   };
   window.restoreVgTick=()=>{HULT.vangogh.tick=original;};
   return {ax,ay,ex,ey,z,face};
  },c);
  await g.evaluate(c=>{
    for(const k of ['down','up','ult'])devRelease(DEV.solo,k);
    if(c.hold)devPress(DEV.solo,c.hold);devPress(DEV.solo,'ult');
  },c);
  const ids=await both(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
  assert.equal(await ids[0].jsonValue(),await ids[1].jsonValue());
  const opening=await h.evaluate(()=>G.ultStageCue?.origin.ribbon);
  assert.equal(opening.z,geom.z);assert.equal(opening.a,geom.face);
  if(c.after)await g.evaluate(c=>{if(c.hold)devRelease(DEV.solo,c.hold);devPress(DEV.solo,c.after);},c);
  await both((z,face)=>!pvpCinematicView()&&G.hk.some(o=>o.kind==='night'&&o.b===2&&o.z===z&&o.a===face),geom.z,geom.face);
  if(c.yes||c.protected)await h.evaluate(()=>{for(const k of ['down','jump','dash'])devPress(DEV.solo,k);});
  if(c.enter){
   await h.evaluate(()=>devPress(DEV.solo,'up'));
   await both(y=>G.players[0].y<y-50,geom.ey);
   await h.evaluate(()=>devRelease(DEV.solo,'up'));
  }
  await both(()=>G.players[1].state!=='ult');
  const rec=await h.evaluate(()=>window.vgLockRecord);
  const first=rec.frames.find(([t])=>t===24),last=rec.frames.find(([t])=>t===78);
  assert.ok(first&&last);assert.deepEqual(rec.end?.slice(0,1),[false]);
  const set=Boolean(c.yes||c.protected);
  assert.equal(first[1],set);assert.equal(last[1],set);
  if(set)for(const [,locked,x,y,z] of rec.frames){assert.equal(locked,true);assert.equal(x,geom.ex);assert.equal(y,geom.ey);assert.equal(z,0);}
  if(c.enter)assert.ok(last[3]<geom.ey-50);
  const hp=await Promise.all([h,g].map(p=>p.evaluate(()=>G.players[0].hp)));
  assert.equal(Number(hp[0].toFixed(1)),hp[1]);
  if(c.yes){
   assert.ok(hp[0]<650);
   const hitFrames=[];
   for(let i=1;i<rec.frames.length;i++)if(rec.frames[i][5]<rec.frames[i-1][5])hitFrames.push(rec.frames[i-1][0]);
   if(rec.end[1]<last[5])hitFrames.push(78);
   assert.deepEqual(hitFrames,[24,30,36,42,48,54,60,66,72,78]);
   await h.evaluate(()=>{devRelease(DEV.solo,'jump');devRelease(DEV.solo,'dash');});
   await both(y=>G.players[0].y>y+3,geom.ey);
  }else assert.equal(hp[0],650);
  console.log('linked',c.id,JSON.stringify({cue:await ids[0].jsonValue(),geom,first,last,end:rec.end,hp}));
  await h.evaluate(()=>{for(const k of ['up','down','jump','dash'])devRelease(DEV.solo,k);window.restoreVgTick();window.restoreVgTick=null;});
  await g.evaluate(()=>{for(const k of ['up','down','ult'])devRelease(DEV.solo,k);});
 }
 assert.deepEqual(err,[]);
}
