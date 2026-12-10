'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(process.argv[2]||'http://127.0.0.1:53345/');
 const rows=await p.evaluate(()=>{
 const rows=[];
 for(const [label,pvp,dx,dy,late,inv] of [['inside-first',true,149.9,0,null,0],['first-edge',true,150,0,null,0],['outside-first-inside-second',true,150.1,0,null,0],
  ['second-edge',true,181,0,null,0],['outside-second-inside-third',true,181.1,0,null,0],['exact-third',true,212,0,null,0],['outside-third',true,212.1,0,null,0],
  ['depth-inside',true,0,60,null,0],['depth-outside',true,0,60,null,0],['third-band-enters-during-first',true,200,0,110,0],['third-band-enters-second',true,200,0,110,0],['outside-union-enters-third',true,224,0,200,0],['first-band-leaves',true,80,0,250,0],['protected',true,20,0,null,300],['pve',false,0,0,null,0]]){
  toTitle();startTraining('altman',pvp);
  const p=ME=G.players[0],e=G.training.target,y=GT+30,cx=340;
  G.truck=null;G.wipe=0;
  Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
  Object.assign(p,{x:cx-110,y,z:0,face:1,inv:0,state:'idle',hp:650,maxHp:650,meter:ultCost(1,p),ultCool:0});
  Object.assign(e,{x:cx+dx,y:y+dy,z:0,face:-1,inv,state:pvp?'idle':'move',hp:650,maxHp:650,rooted:0,pinUntil:0,barrier:0});
  const add=dx>=196?fw(e)*.4:0; const offset=label.startsWith('depth')?(196+fw(e)*.4)*Math.sqrt(1-(dy/(196*.54))**2)+(label==='depth-inside'?-.1:.1):dx;
  p.buf.ult=5;let cast=null,cue=false,recovery=null,held=0,hold=null,release=null;let geom=null;const hits=[];
  for(let f=0;f<410;f++){
   const shifted=late!==null&&cast!==null&&G.frame-cast>=(label==='third-band-enters-during-first'?50:95);
   Object.assign(e,{x:cx+(shifted?late:offset),y:y+dy,vx:0,vy:0,vz:0});
   const hp=e.hp,barrier=e.barrier;
   step();cue||=!!pvpCinematicView();

   if(cast===null&&p.state==='ult')cast=G.frame;
   if(cast===null)continue;
   const at=G.frame-cast;
   const stage=G.altmanPosePulses?.find(s=>s.caster===p);if(stage?.anchors.has(e.uid)){held++;hold=at;}else if(hold!==null&&release===null)release=at;
   if(recovery===null&&p.state!=='ult')recovery=at;
   if(!geom){const q=G.hk.find(o=>o.by===p&&o.kind==='new-grid'&&o.a===43);if(q)geom=[q.x,q.y,q.r,GT,GB,e.x,e.y,fw(e)];} if(e.hp<hp||e.barrier<barrier)hits.push([at,Number((hp-e.hp).toFixed(5))]);
  }
  rows.push({label,cue,held,hold,release,recovery,geom,hits,loss:650-e.hp});
 }return rows;
 });
 for(const r of rows)console.log(JSON.stringify(r));
 const r=Object.fromEntries(rows.map(r=>[r.label,r]));
 assert.deepEqual([r['inside-first'].hold,r['inside-first'].release,r['inside-first'].recovery],[71,72,78]);
 assert.equal(r['inside-first'].hits[0][0],72);assert.equal(r['first-edge'].release,72);
 assert.equal(r['outside-first-inside-second'].release,null);
 assert.equal(r['outside-second-inside-third'].release,null);
 assert.equal(r['protected'].hits.length,0);assert.equal(r['protected'].release,72);
 assert.deepEqual(r['first-band-leaves'].hits.map(v=>v[0]),[72]);
 assert.equal(r.pve.cue,false);assert.deepEqual(r.pve.hits.map(v=>v[0]),[72,131,190]);assert.ok(Math.abs(r.pve.loss-81.1434)<1e-4);
 assert.equal(r['outside-first-inside-second'].hits[0][0],131);
 assert.equal(r['second-edge'].hits[0][0],131);
 assert.equal(r['outside-second-inside-third'].hits[0][0],190);
 assert.equal(r['depth-inside'].hits[0][0],190);assert.equal(r['depth-outside'].hits.length,0);
 assert.equal(r['third-band-enters-during-first'].hits[0][0],131);
 assert.equal(r['exact-third'].hits[0][0],190);assert.equal(r['outside-third'].hits.length,0);
 assert.equal(r['third-band-enters-second'].hits[0][0],131);
 assert.equal(r['outside-union-enters-third'].hits.length,0);
 if(process.argv.includes('--online'))await online(b,process.argv[2]||'http://127.0.0.1:53345/');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});


async function online(b,url){
 const peers=await Promise.all([0,1].map(async()=>await(await b.createBrowserContext()).newPage()));
 const [host,guest]=peers,errors=[];
 const wait=(p,f,...args)=>p.waitForFunction(f,{timeout:16500,polling:'raf'},...args);
 const both=(f,...args)=>Promise.all(peers.map(p=>wait(p,f,...args)));
 for(const p of peers){
  p.on('pageerror',e=>errors.push(e.message));await p.goto(url);await p.keyboard.press('Enter');
  await p.evaluate(()=>{
   window.altRings=[];const original=vfxRangeOval;
   vfxRangeOval=function(x,y,rx,ry,c,a){
    if(['#9de1c7','#98bccf','#f5dfa7'].includes(c)&&[150,181,212].includes(rx)&&!window.altRings.some(r=>r[2]===rx))window.altRings.push([x,y,rx,ry,c]);
    return original.apply(this,arguments);
   };
  });
 }
 await host.evaluate(()=>netHost());await wait(host,()=>NET.room&&NET.code);
 await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));await wait(guest,()=>NET.hostPeer);
 await host.evaluate(()=>{MYLINE=['altman'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await guest.evaluate(()=>{MYLINE=['altman'];sendLine();});await new Promise(r=>setTimeout(r,760));await host.evaluate(()=>startRoom());
 await both(()=>G.pvp?.st==='fight'&&G.players.every(q=>q.cls==='altman'));
 for(const [label,i,x] of [['host-exits-first',1,420],['guest-exits-first',0,420],['third-band-walks-in',1,540],['opening-outsider',0,564],['exact-third-edge',1,552]]){
  const atk=peers[i],def=peers[1-i],leave=label.includes('exits'),enter=label.includes('in')&&!leave||label.includes('outsider');
  await wait(host,()=>!G.cine&&!G.altmanPosePulses?.length&&G.frame>=(G.cineNext||0));
  await Promise.all(peers.map(p=>p.evaluate(()=>{for(const k of ['ult','right','left','up','down','dash'])devRelease(DEV.solo,k);})));
  await new Promise(r=>setTimeout(r,320));
  await host.evaluate(({i,x})=>{
   const p=G.players[i],e=G.players[1-i],y=401,old=step;let start=null;const seen=new Set();
   G.hk=[];G.truck=null;G.pvp.chaos=false;
   for(const [q,xx] of [[p,230],[e,x]]){
    Object.assign(q,{x:xx,y,z:0,vx:0,vy:0,vz:0,face:1,state:'idle',hp:650,maxHp:650,guard:0,inv:0,stun:0,hardStun:0,brk:false,cbD:0,juggle:0,barrier:0,rooted:0,pinUntil:0,recT:0,ultCool:0,meter:ultCost(1,q),running:false,runPend:0,runHold:0});q.inp.held={};
   }
   const log=window.altProbe={time:null,last:null,release:null,recovery:null,writes:[],rings:[],positions:{}};
   step=function(...args){
    const before=e.hp,ret=old.apply(this,args);
    if(start===null&&p.state==='ult')start=G.frame;if(start===null)return ret;
    const t=G.frame-start;log.time=t;
    const st=G.altmanPosePulses?.find(s=>s.caster===p);
    if(st?.anchors.has(e.uid))log.last=[t,e.x,e.y,e.z];
    else if(log.last&&log.release===null)log.release=t;
    if(p.state!=='ult'&&log.recovery===null)log.recovery=t;
    if(e.hp<before)log.writes.push([t,e.hp]);
    for(const f of G.hk)if(f.by===p&&f.kind==='new-grid'&&f.a>=41&&f.a<=43&&!seen.has(f)){
     seen.add(f);log.rings.push([t,f.x,f.y,f.r,f.b]);
    }
    if([72,131,190].includes(t))log.positions[t]=[e.x,e.y,e.state];
    return ret;
   };
  },{i,x});
  await both((i,x)=>Math.abs(G.players[i].x-230)<.55&&Math.abs(G.players[1-i].x-x)<.55,i,x);
  await Promise.all(peers.map(p=>p.evaluate(()=>window.altRings=[])));
  await atk.evaluate(()=>devPress(DEV.solo,'ult'));
  const cues=await both(i=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().player===i&&pvpCinematicView().id,i);
  assert.equal(await cues[0].jsonValue(),await cues[1].jsonValue());
  await both(()=>!pvpCinematicView());
  if(leave){
   await def.evaluate(()=>devPress(DEV.solo,'right'));
   await wait(host,()=>altProbe.time>=45);
   await def.evaluate(()=>devRelease(DEV.solo,'right'));
   await wait(host,()=>altProbe.time>=81);
   await wait(def,()=>altRings.some(r=>r[2]===181));
   await def.evaluate(()=>{devPress(DEV.solo,'right');devPress(DEV.solo,'dash');});
  }else if(enter){
   await def.evaluate(()=>devPress(DEV.solo,'left'));
   await wait(host,i=>G.players[1-i].x<448,i);
   await def.evaluate(()=>devRelease(DEV.solo,'left'));
  }
  await wait(host,()=>altProbe.time>=193);
  const log=await host.evaluate(()=>altProbe),rings=await Promise.all(peers.map(p=>p.evaluate(()=>window.altRings)));
  console.log('linked',JSON.stringify({label,log,rings}));
  assert.equal(log.recovery,78);
  assert.deepEqual(log.rings,[[42,340,401,134,31],[42,340,401,165,90],[42,340,401,196,149]]);
  for(const a of rings){
   assert.deepEqual(a.map(r=>r[2]).sort((a,b)=>a-b),[150,181,212]);
   assert.ok(a.every(r=>r[0]===340&&r[1]===401&&Math.abs(r[3]-(r[2]-16)*.54)<.01));
  }
  const times=log.writes.map(q=>q[0]);
  if(leave){assert.deepEqual(log.last,[71,x,401,0]);assert.equal(log.release,72);assert.deepEqual(times,[72]);assert.ok(log.positions[131][0]>521&&log.positions[190][0]>552);}
  else{
   assert.equal(log.release,null);
   if(label.includes('walks-in')){assert.ok(log.positions[72][0]<490);assert.equal(times[0],131);}
   else if(label.includes('outsider')){assert.deepEqual(times,[]);assert.ok(log.positions[190][0]<490);}
   else assert.deepEqual(times,[190]);
  }
  const hp=await host.evaluate(i=>G.players[1-i].hp,i);
  await both((i,hp)=>Math.abs(G.players[1-i].hp-hp)<=.11,i,hp);
 }
 assert.deepEqual(errors,[]);
}
