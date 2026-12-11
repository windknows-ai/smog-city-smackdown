'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53340/';
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(url);
 const rows=await p.evaluate(()=>{
  const out=[];
  for(const [label,pvp,primary,x,action,inv] of [
   ['stationary',true,null,500,null,0],['splash-edge',true,760,838,null,0],
   ['splash-outer',true,760,838.01,null,0],['splash-absent-solo',true,null,800,null,0],
   ['late-entry',true,700,851,[102,717,401],0],['leave-after-first',true,null,490,[96,490,453],0],
   ['protected',true,null,490,null,400],['protection-during-first',true,null,490,null,0],
   ['round-reset',true,null,490,null,0],['target-gone',true,null,490,null,0],['pvE',false,null,494,null,0]]){
   toTitle();startTraining('mendeleev',pvp);G.truck=null;G.wipe=0;
   if(pvp)G.pvp.teams=true;
   const a=ME=G.players[0],e=G.training.target,y=401;
   Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
   const setup=(x,face)=>({x,y,z:0,face,inv:0,state:pvp?'idle':'move',hp:650,maxHp:650,rooted:0,pinUntil:0,barrier:0});
   Object.assign(a,setup(120,1),{state:"idle",meter:ultCost(1,a),ultCool:0});Object.assign(e,setup(primary??x,-1));
   const t=primary!==null?Object.assign(mkPlayer(3,[],'solo',null,'odin'),setup(x,-1),{uid:999}):e;
   if(t!==e)G.players.push(t);
   t.inv=inv;
   a.buf.ult=5;let cast=null,lastHold=null,release=null,recovery=null,cue=false,didInject=false;const hits=[],warnings=[],seen=new Set();
   for(let i=0;i<455;i++){
    if(cast!==null&&G.frame-cast===79&&!didInject){
     didInject=true;
     if(label==='protection-during-first')t.inv=22;
     if(label==='round-reset')G.pvp.round++;
     if(label==='target-gone')t.netGone=true;
    }
    const acted=action&&cast!==null&&G.frame-cast>=action[0];
    Object.assign(t,{x:acted?action[1]:x,y:acted?action[2]:y,z:0,vx:0,vy:0,vz:0});
    if(t!==e)Object.assign(e,{x:primary,y,z:0,vx:0,vy:0,vz:0});
    const hp=t.hp;step();cue||=!!pvpCinematicView();
    if(cast===null&&a.state==='ult')cast=G.frame;
    if(cast===null)continue;
    const at=G.frame-cast;
    if(recovery===null&&a.state!=='ult')recovery=at;
    const stage=G.mendeleevPoseCells?.find(s=>s.caster===a);
    if(stage?.anchors.has(t.uid))lastHold=at;else if(lastHold!==null&&release===null)release=at;
    for(const o of G.hk)if(o.by===a&&o.kind==='ptable-cell'&&!seen.has(o)){seen.add(o);warnings.push([at,o.a,o.x,o.y]);}
    if(t.hp<hp)hits.push([at,+(hp-t.hp).toFixed(5)]);
    if(at>=210)break;
   }
   out.push({label,recovery,lastHold,release,cue,warnings,hits,hp:t.hp});
  }
  return out;
 });
 for(const v of rows)console.log(JSON.stringify(v));
 const r=Object.fromEntries(rows.map(v=>[v.label,v]));
 const beats=[88,111,134,157,180],marks=[71,94,117,140,163];
 assert.deepEqual([r.stationary.lastHold,r.stationary.release,r.stationary.recovery],[87,88,78],'opening lock/release flags and caster recovery');
 assert.deepEqual(r.stationary.warnings.map(v=>v[0]),marks);
 assert.deepEqual(r.stationary.hits.map(v=>v[0]),beats);
 assert.ok(Math.abs(r.stationary.hp-615)<1e-4);
 assert.equal(r['splash-edge'].warnings[0][2],760);
 assert.equal(r['splash-edge'].release,88);assert.equal(r['splash-edge'].hits[0][0],88);
 for(const k of ['splash-outer','splash-absent-solo','late-entry']){
  assert.equal(r[k].hp,650,k);assert.equal(r[k].release,null,k);
 }
 assert.equal(r['leave-after-first'].hits[0][0],88);
 assert.ok(!r['leave-after-first'].hits.some(([t])=>t===111));
 assert.equal(r.protected.hp,650);
 assert.equal(r['protection-during-first'].release,88);assert.ok(!r['protection-during-first'].hits.some(([t])=>t===88));
 assert.equal(r['protection-during-first'].hits[0][0],134);
 for(const k of ['round-reset','target-gone']){assert.ok(r[k].release<88);assert.equal(r[k].hp,650);}
 assert.equal(r.pvE.cue,false);assert.equal(r.pvE.release,null);assert.deepEqual(r.pvE.hits.map(v=>v[0]),beats);
 if(process.argv.includes('--online'))await linked(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function linked(b){
 const pages=await Promise.all([0,1].map(async()=>await(await b.createBrowserContext()).newPage()));
 const [h,g]=pages,errors=[];
 for(const p of pages){p.on('pageerror',e=>errors.push(e.message));await onlyLocal(p);await p.goto(url);await p.keyboard.press('Enter');}
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:17000});
 await g.evaluate(c=>netJoin(c),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:17000});
 await h.evaluate(()=>{MYLINE=['mendeleev'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(()=>{MYLINE=['mendeleev'];sendLine();});await new Promise(r=>setTimeout(r,760));await h.evaluate(()=>startRoom());
 const both=(fn,...args)=>Promise.all(pages.map(p=>p.waitForFunction(fn,{timeout:18000},...args)));
 await both(()=>G.pvp?.st==='fight'&&G.players.every(q=>q.cls==='mendeleev'));
 const standard=[['host-moves',1,430,1],['guest-moves',0,430,1],['on-edge-stays',1,760],['outside-enters',0,805]];
 const later=[['late-window-3',1,430,2],['late-window-4',0,430,3],['late-window-5',1,430,4]];
 for(const [label,idx,x,window] of process.argv.includes('--only-late')?later:standard){
  const atk=pages[idx],def=pages[1-idx];
  await h.waitForFunction(()=>!G.cine&&!G.mendeleevPoseCells?.length&&G.frame>=(G.cineNext||0),{timeout:14500});
  await Promise.all(pages.map(p=>p.evaluate(()=>{for(const k of ['ult','left','right','up','down','jump','dash'])devRelease(DEV.solo,k);})));
  await h.evaluate(({idx,x})=>{
   const a=G.players[idx],e=G.players[1-idx],y=401;
   G.hk=[];G.truck=null;G.pvp.chaos=false;
   for(const [q,qx] of [[a,120],[e,x]])Object.assign(q,{x:qx,y,z:0,vx:0,vy:0,vz:0,face:1,state:'idle',hp:650,maxHp:650,guard:0,inv:0,stun:0,hardStun:0,brk:false,cbD:0,juggle:0,barrier:0,rooted:0,pinUntil:0,ultCool:0,meter:ultCost(1,q)});
   const original=step;let cast=null;
   const log=window.mdProbe={warnings:[],damage:[],recovery:null,release:null,prior:null,after:null,time:null,firstMoved:null,finalX:null,impactGeometry:[]};
   const seen=new Set();
   step=function(...args){
    const hp=e.hp,out=original.apply(this,args);
    if(cast===null&&a.state==='ult')cast=G.frame;if(cast===null)return out;
    const at=G.frame-cast;log.time=at;log.finalX=e.x;
    const s=G.mendeleevPoseCells?.find(s=>s.caster===a);
    if(s?.anchors.has(e.uid))log.prior=[at,e.x,e.y,e.z];
    else if(log.prior&&log.release===null){log.release=at;log.after=[e.x,e.y,e.z];}
    if(!log.recovery&&a.state!=='ult')log.recovery=at;
    if(log.release!==null&&at>log.release&&log.firstMoved===null&&['walk','dash'].includes(e.state)&&Math.hypot(e.x-x,e.y-y)>.5)
     log.firstMoved=[at,e.x,e.y,e.state];
    if(e.hp<hp)log.damage.push([at,e.hp]);
    const cell=G.hk.find(o=>o.by===a&&o.kind==='ptable-cell'&&o.t===18);
    if(cell)log.impactGeometry.push([at,cell.a,Math.hypot((e.x-cell.x)/78,(e.y-cell.y)/36)]);
    for(const o of G.hk)if(o.by===a&&o.kind==='ptable-cell'&&!seen.has(o)){seen.add(o);log.warnings.push([at,o.a,o.x,o.y]);}
    return out;
   };
  },{idx,x});
  await atk.evaluate(()=>devPress(DEV.solo,'ult'));
  const ids=await both(idx=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().player===idx&&pvpCinematicView().id,idx);
  assert.equal(await ids[0].jsonValue(),await ids[1].jsonValue());
  await both(()=>!pvpCinematicView());
  if(window){
   await def.waitForFunction(idx=>G.hk.some(o=>o.kind==='ptable-cell'&&o.by?.idx===idx&&o.a===0),{timeout:10000},idx);
   await def.evaluate(()=>devPress(DEV.solo,'up'));
   await h.waitForFunction(()=>mdProbe.time>=80,{timeout:7000});
   await def.evaluate(()=>devRelease(DEV.solo,'up'));
   await def.waitForFunction((idx,cell)=>G.hk.some(o=>o.kind==='ptable-cell'&&o.by?.idx===idx&&o.a===cell),{timeout:10000},idx,window);
   await def.evaluate(()=>{devPress(DEV.solo,'right');devPress(DEV.solo,'down');devPress(DEV.solo,'dash');});
  }
  if(label.includes('outside'))await def.evaluate(()=>devPress(DEV.solo,'left'));
  await h.waitForFunction(()=>mdProbe.time>=185,{timeout:17000});
  const log=await h.evaluate(()=>mdProbe);
  console.log('linked',JSON.stringify({label,cue:await ids[0].jsonValue(),log}));
  assert.equal(log.recovery,78,label);
  if(label.includes('outside')){
   assert.equal(log.release,null);assert.deepEqual(log.damage,[]);assert.ok(log.finalX<760);
  }else{
   assert.equal(log.release,88,label);assert.deepEqual(log.prior,[87,x,401,0]);
   assert.deepEqual(log.after,[x,401,0]);assert.equal(log.damage[0][0],88);
   if(window){
    const mark=71+23*window,hit=88+23*window;
    assert.ok(log.firstMoved&&log.firstMoved[0]>mark&&log.firstMoved[0]<hit,JSON.stringify(log));
    assert.ok(log.impactGeometry.some(([t,a,d])=>t===hit&&a===window&&d>1),JSON.stringify(log));
    assert.ok(!log.damage.some(([t])=>t===hit));
   }else{
    assert.deepEqual(log.warnings.map(r=>r[0]),[71,94,117,140,163]);
    assert.ok(log.damage.some(([t])=>t===111));
   }
  }
  const hp=await h.evaluate(i=>G.players[1-i].hp,idx);
  await both((i,hp)=>Math.abs(G.players[1-i].hp-hp)<=.11,idx,hp);
 }
 assert.deepEqual(errors,[]);
}

async function onlyLocal(page){
 if(!process.env.MD_RELAY)return;
 await page.evaluateOnNewDocument(local=>{
  const WS=WebSocket,F=fetch,RTC=RTCPeerConnection;
  window.WebSocket=class extends WS{constructor(input,...args){const u=new URL(input);if(u.hostname==='smog-city-relay.smogcity.workers.dev')input=local.replace(/^http/,'ws')+u.pathname.slice(1)+u.search;else if(u.hostname!=='127.0.0.1')throw Error('non-local socket blocked');super(input,...args);}};
  window.fetch=(input,...args)=>{const u=new URL(typeof input==='string'?input:input.url,location.href);if(u.hostname==='smog-city-relay.smogcity.workers.dev'&&u.pathname==='/turn')return F(local+'turn',...args);if(u.hostname!=='127.0.0.1')return Promise.reject(Error('non-local fetch blocked'));return F(input,...args);};
  window.RTCPeerConnection=class extends RTC{constructor(q){super({...q,iceServers:[]});}};
 },process.env.MD_RELAY);
}