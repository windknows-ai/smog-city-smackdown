'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53344/';
(async()=>{
const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const p=await b.newPage();
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(url);
 const rows=await p.evaluate(()=>{
 const rows=[];
 for(const [label,pvp,x,change,inv,moveCaster] of [['inside',true,350,0,0],['edge',true,760,0,0],['outside',true,761,0,0],['late-entry',true,761,500,0],['late-exit',true,350,761,0],['caster-relocates-toward-outside',true,840,0,0,440],['protection',true,350,0,350],['pve',false,350,0,0]]){
  toTitle();startTraining('carney',pvp);
  const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
  G.truck=null;G.wipe=0;
  Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
  Object.assign(p,{x:120,y,z:0,face:1,inv:0,state:'idle',hp:650,maxHp:650,meter:ultCost(1,p),ultCool:0});
  Object.assign(e,{x,y,z:0,face:-1,inv,state:pvp?'idle':'move',hp:650,maxHp:650,rooted:0,pinUntil:0,recT:0});
  p.buf.ult=5;
  let cast=null,cue=false,mark=null,root=0,recovery=null,boom=null,hit=null,held=0,lastHeld=null,warning=[],rootBeg=null,rootEnd=null,cdDrop=null,pendingAt=null,boomX=null;
  const hits=[];
  for(let f=0;f<460;f++){
   const t=cast===null?0:G.frame-cast;
   Object.assign(e,{x:change&&t>90?change:x,y,vx:0,vy:0});
   const hp=e.hp,oldCd=p.cds.beam;
   if(moveCaster&&t>90)Object.assign(p,{x:moveCaster,y,vx:0,vy:0});
   step();
   cue||=!!pvpCinematicView();

   if(cast===null&&p.state==='ult'){cast=G.frame;p.cds.beam=490;}
   if(cast===null)continue;
   const at=G.frame-cast;
   if(G.ultStage?.anchors.has(e.uid)){held++;lastHeld=at;}
   const w=G.hk.find(o=>o.by===p&&o.kind==="carbon"&&o.r===-25);if(w&&[77,124,194].includes(at))warning.push([at,p.x,p.y]);
   if(recovery===null&&p.state!=='ult')recovery=at;
   if(e.recT>G.frame)mark??=at;
   if(e.rooted>0||e.pinUntil>G.frame){root++;rootBeg??=at;rootEnd=at;}
   if(boom===null&&G.hk.some(o=>o.by===p&&o.r===-24)){boom=at;boomX=p.x;}
   if(oldCd>1&&p.cds.beam===0)cdDrop??=at;
   if(G.hk.some(o=>o.by===p&&o.kind==='none'&&o.life===120))pendingAt??=at;
   if(e.hp<hp){hit??=at;hits.push(hp-e.hp);}
  }
  rows.push({label,cue,mark,root,recovery,boom,hit,hits,held,lastHeld,warning,cd:p.cds.beam,rootBeg,rootEnd,cdDrop,pendingAt,boomX});
 }
 return rows;
 });
 for(const r of rows)console.log(JSON.stringify(r));
 const r=Object.fromEntries(rows.map(r=>[r.label,r]));
 assert.deepEqual([r.inside.lastHeld,r.inside.mark,r.inside.rootEnd,r.inside.recovery],[41,42,65,78]);
 assert.deepEqual(r['caster-relocates-toward-outside'].warning.map(a=>a[1]),[120,440,440]);
 assert.equal(r.pve.warning.length,0);
 assert.ok(r.inside.cue&&r.inside.mark!==null&&r.inside.hit-r.inside.recovery>100);
 assert.ok(r.edge.hits.length===1);
 assert.equal(r.outside.hits.length,0);
 assert.equal(r['late-entry'].mark,null);
 assert.equal(r['late-entry'].hits.length,0);
 assert.ok(r['late-exit'].mark!==null&&r['late-exit'].hits.length===0);
 assert.equal(r.protection.hits.length,0);
 assert.ok(!r.pve.cue&&r.pve.hits.length===1);
 assert.ok(rows.every(q=>q.cdDrop===195&&q.boom===195));assert.equal(r['caster-relocates-toward-outside'].mark,null);assert.equal(r['caster-relocates-toward-outside'].hits.length,0);
 if(process.argv.includes('--online'))await linked(b,url);
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});


async function linked(b,url){
 const peers=await Promise.all([0,1].map(async()=>await(await b.createBrowserContext()).newPage()));
 const [host,guest]=peers,errors=[];
 const wait=(p,f,...args)=>p.waitForFunction(f,{timeout:16000,polling:'raf'},...args);
 const both=(f,...args)=>Promise.all(peers.map(p=>wait(p,f,...args)));
 for(const p of peers){
  p.on('pageerror',e=>errors.push(e.message));await p.goto(url);await p.keyboard.press('Enter');
  await p.evaluate(()=>{
   window.cnRings=[];window.cnPaint=[];
   const draw=vfxRangeOval,carbon=HKD.carbon.draw;
   vfxRangeOval=function(x,y,rx,ry,c,a){
    if(c==='#8fdfae')window.cnRings.push([x,y,rx,ry,G.hk.some(o=>o.kind==='carbon'&&o.r===-25&&o.by?.x===x&&o.by?.y===y)]);
    return draw.apply(this,arguments);
   };
   HKD.carbon.draw=function(o){
    if(o.r===-24&&!window.cnPaint.some(r=>r[0]===o.x&&r[1]===o.y&&r[2]===o.by?.idx))window.cnPaint.push([o.x,o.y,o.by?.idx]);
    return carbon.apply(this,arguments);
   };
  });
 }
 await host.evaluate(()=>netHost());await wait(host,()=>NET.room&&NET.code);
 await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));await wait(guest,()=>NET.hostPeer);
 await host.evaluate(()=>{MYLINE=['carney'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await guest.evaluate(()=>{MYLINE=['carney'];sendLine();});await new Promise(r=>setTimeout(r,760));await host.evaluate(()=>startRoom());
 await both(()=>G.pvp?.st==='fight'&&G.players.every(q=>q.cls==='carney'));
 for(const [label,i,x] of [['host-walks-out',1,540],['guest-walks-out',0,540],['moving-caster-hits-opening-edge',1,740],['entrant-excluded-with-reset',0,842]]){
  const atk=peers[i],def=peers[1-i],walk=label.includes('walks'),entrant=label.includes('entrant');
  await wait(host,()=>!G.cine&&!G.ultStage&&G.frame>=(G.cineNext||0));
  await Promise.all(peers.map(p=>p.evaluate(()=>{window.cnRings=[];window.cnPaint=[];for(const k of ['ult','right','left','up','down','dash'])devRelease(DEV.solo,k);})));
  await new Promise(r=>setTimeout(r,250));
  await host.evaluate(({i,x})=>{
   const p=G.players[i],e=G.players[1-i],y=401,old=step;let start=null;const seen=new Set();
   G.hk=[];G.truck=null;G.pvp.chaos=false;
   for(const [q,xx] of [[p,100],[e,x]]){
    Object.assign(q,{x:xx,y,z:0,vx:0,vy:0,vz:0,face:1,state:'idle',hp:650,maxHp:650,guard:0,inv:0,stun:0,hardStun:0,brk:false,cbD:0,juggle:0,barrier:0,rooted:0,pinUntil:0,recT:0,ultCool:0,meter:ultCost(1,q),running:false,runPend:0,runHold:0});q.inp.held={};
   }
   const log=window.cnBoomProbe={time:null,last:null,mark:null,pinEnd:null,recovery:null,writes:[],site:null,range:null,reset:null};
   step=function(...args){
    const hp=e.hp,cd=p.cds.beam,ret=old.apply(this,args);
    if(start===null&&p.state==='ult'){start=G.frame;p.cds.beam=490;}
    if(start===null)return ret;
    const t=G.frame-start;log.time=t;
    if(G.ultStage?.caster===p&&G.ultStage.anchors.has(e.uid))log.last=[t,e.x,e.y];
    if(e.recT>G.frame&&log.mark===null)log.mark=t;
    if(e.rooted>0||e.pinUntil>G.frame)log.pinEnd=t;
    if(p.state!=='ult'&&log.recovery===null)log.recovery=t;
    if(e.hp<hp)log.writes.push([t,e.hp]);
    if(cd>1&&p.cds.beam===0&&log.reset===null)log.reset=t;
    const o=G.hk.find(o=>o.by===p&&o.kind==='carbon'&&o.r===-24);
    if(o&&!seen.has(o)){seen.add(o);log.site=[t,o.x,o.y,p.x,p.y];log.range=Math.hypot(e.x-p.x,1.6*(e.y-p.y));}
    return ret;
   };
  },{i,x});
  await both((i,x)=>Math.abs(G.players[i].x-100)<.55&&Math.abs(G.players[1-i].x-x)<.55,i,x);
  await atk.evaluate(()=>devPress(DEV.solo,'ult'));
  const cues=await both(i=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().player===i&&pvpCinematicView().id,i);
  assert.equal(await cues[0].jsonValue(),await cues[1].jsonValue());
  await both(()=>!pvpCinematicView());
  if(walk){
   await def.evaluate(()=>devPress(DEV.solo,'right'));
   await wait(host,()=>cnBoomProbe.time>=28);
   await def.evaluate(()=>devRelease(DEV.solo,'right'));
  }
  await wait(host,()=>cnBoomProbe.time>=80);
  await wait(def,()=>window.cnRings.some(r=>r[2]===640&&r[3]===400));
  if(walk)await def.evaluate(()=>{devPress(DEV.solo,'right');devPress(DEV.solo,'dash');});
  if(entrant)await def.evaluate(()=>devPress(DEV.solo,'left'));
  await atk.evaluate(()=>devPress(DEV.solo,'right'));
  await wait(host,t=>cnBoomProbe.time>=t,walk?111:158);
  await atk.evaluate(()=>devRelease(DEV.solo,'right'));
  if(entrant)await def.evaluate(()=>devRelease(DEV.solo,'left'));
  await wait(host,()=>cnBoomProbe.time>=199);
  const r=await host.evaluate(()=>cnBoomProbe);
  await both((i,x,y)=>window.cnPaint.some(q=>q[2]===i&&Math.abs(q[0]-x)<.51&&Math.abs(q[1]-y)<.51),i,r.site[1],r.site[2]);
  const paint=await Promise.all(peers.map(p=>p.evaluate((i,x,y)=>({rig:window.cnRings.map(q=>q.slice()),paint:window.cnPaint.find(q=>q[2]===i&&Math.abs(q[0]-x)<.51&&Math.abs(q[1]-y)<.51)}),i,r.site[1],r.site[2])));
  console.log('linked',JSON.stringify({label,r,peers:paint.map(q=>[q.rig[0],q.rig.at(-1),q.paint])}));
  assert.equal(r.recovery,78);assert.equal(r.reset,195);assert.equal(r.site[0],195);assert.ok(r.site[1]>135);
  assert.deepEqual(r.site.slice(1,3),r.site.slice(3));
  for(let j=0;j<paint.length;j++){
   const q=paint[j];assert.ok(q.rig.length>8&&new Set(q.rig.map(a=>a[0])).size>3&&q.rig.every(a=>a[2]===640&&a[3]===400&&a[4]));
   assert.ok(Math.abs(q.rig.at(-1)[0]-r.site[1])<8);
   assert.ok(Math.abs(q.paint[0]-(j?Math.round(r.site[1]):r.site[1]))<.01);
  }
  if(entrant){assert.equal(r.last,null);assert.equal(r.mark,null);assert.ok(r.range<640&&r.writes.length===0);}
  else{
   assert.deepEqual(r.last,[41,x,401]);assert.equal(r.mark,42);assert.equal(r.pinEnd,65);
   if(walk)assert.ok(r.range>640&&r.writes.length===0);
   else assert.deepEqual(r.writes.map(q=>q[0]),[195]);
  }
  const hp=await host.evaluate(i=>G.players[1-i].hp,i);
  await both((i,hp)=>Math.abs(G.players[1-i].hp-hp)<=.11,i,hp);
 }
 assert.deepEqual(errors,[]);
}
