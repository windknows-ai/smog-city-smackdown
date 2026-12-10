'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53176/';
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
 const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(url);
 const rows=await p.evaluate(()=>{
  const out=[];
  for(const [label,x,inv,act,pve] of [['ordinary',450,0],['exact-edge',760,0],['late-insider-not-caught',800,0,'enter'],
   ['opening-protection-clock-elapses',450,44],['later-walk',450,0,'walk'],['late-first-protection',450,0,'protect'],
   ['inactive-after-reset',450,0,'reset'],['gone-after-opening',450,0,'gone'],['pve',450,0,null,true]]){
   toTitle();startTraining('davinci',!pve);G.truck=null;G.wipe=0;
   const a=ME=G.players[0],e=G.training.target,y=401;
   Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
   Object.assign(a,{x:120,y,z:0,face:1,state:'idle',hp:650,maxHp:650,meter:ultCost(1,a),ultCool:0,inv:0});
   Object.assign(e,{x,y,z:0,face:-1,state:pve?'move':'idle',hp:650,maxHp:650,inv,rooted:0,pinUntil:0,barrier:0});
   devRelease(DEV.solo,'down');a.buf.ult=5;
   let cast=null,recovery=null,hold=null,release=null,cue=false,actuated=false,phase=null;
   const warnings=[],damage=[],seen=new Set(),whiff=[];
   for(let i=0;i<480;i++){
    if(!actuated&&cast!==null&&G.frame-cast===(act==='enter'?50:act==='walk'?78:55)){
     actuated=true;
     if(act==='protect')e.inv=12;
     if(act==='reset')G.pvp.round++;
     if(act==='gone')e.netGone=true;
    }
    Object.assign(e,{x:actuated&&act==='enter'?520:x,y:actuated&&act==='walk'?465:y,z:0,vx:0,vy:0,vz:0});
    const hp=e.hp;step();cue||=!!pvpCinematicView();
    if(cast===null&&a.state==='ult')cast=G.frame;if(cast===null)continue;
    const at=G.frame-cast;
    if(recovery===null&&a.state!=='ult')recovery=at;
    const s=G.davinciPoseSeats?.find(s=>s.caster===a);
    if(s?.anchors.has(e.uid))hold=at;else if(hold!==null&&release===null)release=at;
    const supper=G.hk.find(o=>o.by===a&&o.kind==='supper'&&o.plans);
    if(supper&&!phase)phase=at;
    for(const o of G.hk)if(o.by===a&&o.kind==='supper'&&!seen.has(o)){
     seen.add(o);if(o.b===2)warnings.push([at,o.r,o.x,o.y,e.state,e.isP,e.stun]);if(o.b===3)whiff.push([at,o.r]);
    }
    if(e.hp<hp)damage.push([at,+(hp-e.hp).toFixed(5),e.state,e.isP,e.stun,supper?.nextWarn]);
    if(at>=210)break;
   }
   out.push({label,phase,recovery,hold,release,cue,warnings,damage,whiff,hp:e.hp});
  }
  devRelease(DEV.solo,'down');return out;
 });
 for(const row of rows)console.log(JSON.stringify(row));
 const r=Object.fromEntries(rows.map(x=>[x.label,x]));
 assert.deepEqual([r.ordinary.recovery,r.ordinary.release,r.ordinary.phase],[78,61,42]);
 assert.equal(r.ordinary.damage[0][0],61);assert.deepEqual(r.ordinary.warnings.slice(0,2).map(v=>v[0]),[43,62]);
 assert.equal(r.ordinary.damage[1][0],80);
 assert.deepEqual(r.ordinary.warnings.slice(1,5).map(v=>v[0]),[62,70,78,86]);
 assert.ok(Math.abs(r.ordinary.hp-(650-24.5))<.0001);
 assert.equal(r['exact-edge'].damage[0][0],61);assert.equal(r['opening-protection-clock-elapses'].damage[0][0],61);
 assert.equal(r['late-insider-not-caught'].hp,650);assert.deepEqual(r['late-insider-not-caught'].warnings,[]);
 assert.equal(r['later-walk'].damage[0][0],61);assert.ok(r['later-walk'].whiff.some(([t,seat])=>t===80&&seat===1));
 assert.ok(!r['later-walk'].damage.some(([t])=>t===80));
 assert.equal(r['late-first-protection'].release,61);assert.ok(r['late-first-protection'].whiff.some(([t,seat])=>t===61&&seat===0));
 assert.equal(r['inactive-after-reset'].release,56);assert.equal(r['inactive-after-reset'].hp,650);
 assert.equal(r['gone-after-opening'].release,56);assert.equal(r['gone-after-opening'].hp,650);
 assert.equal(r.pve.cue,false);assert.equal(r.pve.release,null);assert.deepEqual(r.pve.damage.map(r=>r[0]),Array.from({length:15},(_,i)=>61+i*8));
 if(process.argv.includes('--online'))await linked(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function linked(b){
 const pages=await Promise.all([0,1].map(async()=>await(await b.createBrowserContext()).newPage()));
 const [h,g]=pages,err=[];
 for(const p of pages){p.on('pageerror',e=>err.push(e.message));await p.goto(url);await p.keyboard.press('Enter');}
 const both=(fn,...args)=>Promise.all(pages.map(p=>p.waitForFunction(fn,{timeout:16000},...args)));
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:17000});
 await g.evaluate(c=>netJoin(c),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:17000});
 await h.evaluate(()=>{MYLINE=['davinci'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(()=>{MYLINE=['davinci'];sendLine();});await new Promise(r=>setTimeout(r,760));await h.evaluate(()=>startRoom());
 await both(()=>G.pvp?.st==='fight'&&G.players.every(q=>q.cls==='davinci'));
 for(const [label,idx,x] of [['host-dodges-remote-mark',1,430],['guest-dodges-host-mark',0,430],
     ['opening-edge-confirmed',1,760],['opening-outsider-never-acquired',1,800]]){
  const atk=pages[idx],def=pages[1-idx];
  await h.waitForFunction(()=>!G.cine&&!G.davinciPoseSeats?.length&&G.frame>=(G.cineNext||0),{timeout:14500});
  await Promise.all(pages.map(p=>p.evaluate(()=>{for(const k of ['ult','left','right','up','down','jump','dash'])devRelease(DEV.solo,k);})));
  await h.evaluate(({idx,x})=>{
   const a=G.players[idx],e=G.players[1-idx],y=401;G.hk=[];G.truck=null;G.pvp.chaos=false;
   for(const [q,qx] of [[a,120],[e,x]])Object.assign(q,{x:qx,y,z:0,vx:0,vy:0,vz:0,face:1,state:'idle',hp:650,maxHp:650,guard:0,inv:0,stun:0,hardStun:0,brk:false,cbD:0,juggle:0,barrier:0,rooted:0,pinUntil:0,ultCool:0,meter:ultCost(1,q)});
   const original=step;let cast=null;
   const log=window.dvProbe={warnings:[],damage:[],whiff:[],recovery:null,release:null,prior:null,after:null,time:null,firstMoved:null,xyz:[x,y,0]};
   const seen=new Set();
   step=function(...args){
    const hp=e.hp,out=original.apply(this,args);
    if(cast===null&&a.state==='ult')cast=G.frame;if(cast===null)return out;
    const at=G.frame-cast;log.time=at;
    const s=G.davinciPoseSeats?.find(s=>s.caster===a);
    if(s?.anchors.has(e.uid))log.prior=[at,e.x,e.y,e.z];
    else if(log.prior&&log.release===null){log.release=at;log.after=[e.x,e.y,e.z];}
    if(!log.recovery&&a.state!=='ult')log.recovery=at;
    if(log.release!==null&&at>log.release&&log.firstMoved===null&&["walk","dash","run"].includes(e.state)&&Math.hypot(e.x-x,e.y-y)>.5)log.firstMoved=[at,e.x,e.y,e.state];
    if(e.hp<hp)log.damage.push([at,e.hp]);
    for(const o of G.hk)if(o.by===a&&o.kind==='supper'&&!seen.has(o)){
     seen.add(o);if(o.b===2)log.warnings.push([at,o.r,o.x,o.y,e.state,e.x,e.y]);
     if(o.b===3)log.whiff.push([at,o.r]);
    }
    return out;
   };
  },{idx,x});
  await atk.evaluate(()=>devPress(DEV.solo,'ult'));
  const ids=await both(idx=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().player===idx&&pvpCinematicView().id,idx);
  assert.equal(await ids[0].jsonValue(),await ids[1].jsonValue());
  await both(()=>!pvpCinematicView());
  if(label.includes('dodges')){
   await def.waitForFunction(idx=>G.hk.some(o=>o.kind==='supper'&&o.by?.idx===idx&&o.b===2&&o.r===0),{timeout:12000},idx);
   await def.evaluate(()=>{devPress(DEV.solo,'up');devPress(DEV.solo,'left');});
   await h.waitForFunction(()=>dvProbe.time>=54,{timeout:4000});
   await def.evaluate(()=>{devRelease(DEV.solo,'up');devRelease(DEV.solo,'left');});
   await def.waitForFunction(idx=>G.hk.some(o=>o.kind==='supper'&&o.by?.idx===idx&&o.b===2&&o.r===1),
    {timeout:12500,polling:'raf'},idx);
   await def.evaluate(()=>{devPress(DEV.solo,'down');devPress(DEV.solo,'right');devPress(DEV.solo,'dash');});
  }
  if(label.includes('outsider'))await def.evaluate(()=>devPress(DEV.solo,'left'));
  await h.waitForFunction(()=>dvProbe.time>=104,{timeout:15000});
  const log=await h.evaluate(()=>dvProbe);
  assert.equal(log.recovery,78,label);
  if(label.includes('outsider')){
   assert.equal(log.release,null);assert.deepEqual(log.warnings,[]);assert.deepEqual(log.damage,[]);
   await both(idx=>G.players[1-idx].x<760,idx);
  }else{
   assert.equal(log.release,61,label);assert.equal(log.damage[0][0],61);
   assert.deepEqual(log.prior,[60,...log.xyz]);assert.deepEqual(log.after,log.xyz);
  }
  if(label.includes('dodges')){
   const warn=log.warnings.find(r=>r[1]===1),miss=log.whiff.find(r=>r[1]===1);
   assert.ok(warn&&miss,label+' missing later mark/actual avoided strike '+JSON.stringify(log));
   assert.equal(miss[0]-warn[0],18,label);
   assert.equal(warn[4],'idle',label);
   assert.ok(log.firstMoved&&log.firstMoved[0]<=miss[0],label+JSON.stringify(log));
   assert.ok(!log.damage.some(([t])=>t===miss[0]),label);
  }
  const hp=await h.evaluate(i=>G.players[1-i].hp,idx);
  await both((i,hp)=>Math.abs(G.players[1-i].hp-hp)<=.11,idx,hp);
  console.log('linked',JSON.stringify({label,cue:await ids[0].jsonValue(),hp,log}));
 }
 assert.deepEqual(err,[]);
}
