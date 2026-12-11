'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53175/';
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
 const page=await b.newPage();await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await page.goto(url);
 const rows=await page.evaluate(()=>{
  const out=[];
  const specs=[['first',100],['second',280],['third',700],['first-mirrored',100,-1],['third-mirrored',700,-1],
   ['low-on-seam',253.3],['high-on-seam',254],['exact-range',760],['actual-outside',800],['outside-crosses',800,1,0,'enter'],
   ['portal-keeps-lane',280,1,0,'portal'],['portal-cannot-capture',800,1,0,'portal'],
   ['protected',700,1,220],['protection-expires',700,1,100],['end-before-emission',700,1,0,'interrupt'],
   ['round-reset',700,1,0,'reset'],['target-gone',700,1,0,'target'],['pve',280,1,0,null,true]];
  for(const [name,x,facing,inv,act,pve] of specs){
   toTitle();startTraining('yuan',!pve);G.truck=null;G.wipe=0;if(!pve)G.pvp.teams=true;
   const a=ME=G.players[0],e=G.training.target,y=416;
   Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
   Object.assign(a,{x:120,y,z:0,face:facing||1,inv:0,state:'idle',hp:650,maxHp:650,meter:ultCost(1,a),ultCool:0});
   Object.assign(e,{x,y,z:0,face:-1,inv:inv||0,state:pve?'move':'idle',hp:650,maxHp:650,rooted:0,pinUntil:0,barrier:0});
   const ally=Object.assign(mkPlayer(2,[],'solo',null,'gates'),{uid:999,x:120,y,z:0,face:1,inv:0,state:'idle',hp:350,maxHp:650});
   G.players.push(ally);a.buf.ult=5;
   let cast=null,action=false,cue=false,recover=null,field=null,prior=null,release=null;
   const hp=[],heals=[];
   for(let f=0;f<450;f++){
    if(!action&&cast!==null&&G.frame-cast===(act==='portal'?10:act==='interrupt'?35:85)){
     action=true;
     if(act==='portal')HK.gtwindow.fn(ally,1);
     if(act==='interrupt'){a.state='hurt';a.t=0;a.stun=40;}
     if(act==='reset')G.pvp.round++;
     if(act==='target')e.netGone=true;
    }
    Object.assign(e,{x:action&&act==='enter'?730:x,y,z:0,vx:0,vy:0,vz:0});const old=[e.hp,ally.hp];step();
    cue||=!!pvpCinematicView();
    if(cast===null&&a.state==='ult')cast=G.frame;
    if(cast===null)continue;
    const at=G.frame-cast;if(recover===null&&a.state!=='ult')recover=at;
    const o=G.hk.find(o=>o.kind==='fields'&&o.by===a);
    if(o&&!field)field=[at,o.x,o.y,o.b,a.x];
    const s=G.yuanPoseFields?.find(s=>s.caster===a);
    if(s?.anchors.has(e.uid))prior=at;
    else if(prior!==null&&release===null)release=at;
    if(e.hp<old[0])hp.push([at,+(old[0]-e.hp).toFixed(5)]);
    if(o&&o.t%30===0&&ally.hp>old[1])heals.push([at,+(ally.hp-old[1]).toFixed(5)]);
    if(at>=201)break;
   }
   out.push({name,recover,field,prior,release,hp,heals,cue});
  }return out;
 });
 rows.forEach(r=>console.log(JSON.stringify(r)));
 const r=Object.fromEntries(rows.map(r=>[r.name,r]));
 for(const [name,at] of [['first',75],['second',123],['third',171],['first-mirrored',171],['third-mirrored',75],
  ['low-on-seam',75],['high-on-seam',123],['exact-range',171],['portal-keeps-lane',123],['protected',171],['protection-expires',171]]){
  assert.equal(r[name].release,at,name);assert.equal(r[name].recover,78,name);
  if(name!=='protected')assert.equal(r[name].hp[0][0],at,name);
 }
 for(const name of ['actual-outside','outside-crosses','portal-cannot-capture','protected','target-gone','round-reset','end-before-emission'])assert.deepEqual(r[name].hp,[],name);
 assert.deepEqual(r['portal-keeps-lane'].field,[42,120,416,1,450]);
 assert.deepEqual(r['portal-cannot-capture'].field,[42,120,416,1,450]);
 assert.deepEqual(r.first.heals.map(([at])=>at).slice(0,5),[71,101,131,161,191]);
 assert.deepEqual(r['portal-keeps-lane'].heals,r.first.heals);
 assert.equal(r['target-gone'].release,86);assert.equal(r['round-reset'].release,86);assert.equal(r['end-before-emission'].release,36);
 assert.equal(r.pve.cue,false);assert.ok(r.pve.hp.length>0);assert.equal(r.pve.release,null);
 if(process.argv.includes('--online'))await linked(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function linked(b){
 const pages=await Promise.all([0,1].map(async()=>await(await b.createBrowserContext()).newPage()));
 const [h,g]=pages,err=[];
 for(const p of pages){p.on('pageerror',e=>err.push(e.message));await onlyLocal(p);await p.goto(url);await p.keyboard.press('Enter');}
 const both=(fn,...args)=>Promise.all(pages.map(p=>p.waitForFunction(fn,{timeout:16500},...args)));
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:17000});
 await g.evaluate(c=>netJoin(c),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:17000});
 await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(()=>{MYLINE=['yuan'];sendLine();});await new Promise(r=>setTimeout(r,760));await h.evaluate(()=>startRoom());
 await both(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='yuan');
 for(const [name,x,dir,inv,final] of [['first',100,1,0,75],['second',280,1,0,123],['true-range-edge',760,1,0,171],
  ['opening-outside-moves-in',800,1,0,null],['mirror-first',700,-1,0,75],['protected-last',700,1,220,171]]){
  await h.waitForFunction(()=>!G.cine&&!G.yuanPoseFields?.length&&G.frame>=(G.cineNext||0),{timeout:14000});
  await h.evaluate(({x,dir,inv})=>{
   const [e,a]=G.players,y=416;G.hk=[];G.truck=null;
   for(const k of ['left','right','jump','dash'])devRelease(DEV.solo,k);
   Object.assign(e,{x,y,z:0,vx:0,vy:0,vz:0,face:-1,state:'idle',hp:650,maxHp:650,guard:0,inv,stun:0,hardStun:0,brk:false,cbD:0,juggle:0,barrier:0,rooted:0,pinUntil:0});
   Object.assign(a,{x:120,y,z:0,vx:0,vy:0,vz:0,face:dir,state:'idle',hp:650,maxHp:650,inv:0,ultCool:0,meter:ultCost(1,a)});
   const step0=step;let cast=null;const log=window.yuanProbe={damage:[],xyz:[x,y,0],recovery:null,release:null,prior:null,after:null,field:null,time:null,lastX:null};
   step=function(...args){
    const hp=e.hp,result=step0.apply(this,args);
    if(cast===null&&a.state==='ult')cast=G.frame;if(cast===null)return result;
    const at=G.frame-cast,s=G.yuanPoseFields?.find(o=>o.caster===a),f=G.hk.find(o=>o.by===a&&o.kind==='fields');
    if(s?.anchors.has(e.uid))log.prior=[at,e.x,e.y,e.z];
    else if(log.prior&&log.release===null){log.release=at;log.after=[e.x,e.y,e.z];}
    if(f&&!log.field)log.field=[at,f.x,f.y,f.b];if(f)log.time=at;
    if(log.recovery===null&&a.state!=='ult')log.recovery=at;
    if(hp>e.hp)log.damage.push([at,e.hp,e.pinUntil-G.frame]);
    if(at===171&&!log.lastX)log.lastX=e.x;
    return result;
   };
  },{x,dir,inv});
  await g.bringToFront();await g.keyboard.press('KeyI',{delay:85});
  const ids=await both(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
  assert.equal(await ids[0].jsonValue(),await ids[1].jsonValue());
  await both(()=>!pvpCinematicView()&&G.players[1].state==='ult');
  await h.evaluate(x=>{devPress(DEV.solo,x>=700?'left':'right');devPress(DEV.solo,'jump');devPress(DEV.solo,'dash');},x);
  await both(dir=>G.hk.some(o=>o.by?.cls==='yuan'&&o.kind==='fields'&&o.x===120&&o.y===416&&o.b===dir),dir);
  await h.waitForFunction(()=>yuanProbe.time>=175,{timeout:14000});
  const v=await h.evaluate(()=>yuanProbe);
  assert.equal(v.recovery,78,name);assert.equal(v.release,final,name);assert.deepEqual(v.field,[42,120,416,dir],name);
  if(final!==null){assert.deepEqual(v.prior,[final-1,...v.xyz]);assert.deepEqual(v.after,v.xyz);}
  if(name.includes('outside')){assert.ok(v.lastX<760);assert.deepEqual(v.damage,[]);}
  else if(inv)assert.deepEqual(v.damage,[]);
  else {assert.equal(v.damage[0][0],final);assert.equal(v.damage[0][2],90,name+' independent post-row root');}
  const hp=await h.evaluate(()=>G.players[0].hp);
  await both(hp=>Math.abs(G.players[0].hp-hp)<=.11,hp);
  await both(x=>Math.abs(G.players[0].x-x)>3,x);
  console.log('linked',JSON.stringify({name,v,hp,cue:await ids[0].jsonValue()}));
 }
 assert.deepEqual(err,[]);
}

async function onlyLocal(page){
 if(!process.env.YUAN_RELAY)return;
 await page.evaluateOnNewDocument(local=>{
  const WS=WebSocket,F=fetch,RTC=RTCPeerConnection;
  window.WebSocket=class extends WS{constructor(input,...args){const u=new URL(input);if(u.hostname==='smog-city-relay.smogcity.workers.dev')input=local.replace(/^http/,'ws')+u.pathname.slice(1)+u.search;else if(u.hostname!=='127.0.0.1')throw Error('non-local socket blocked');super(input,...args);}};
  window.fetch=(input,...args)=>{const u=new URL(typeof input==='string'?input:input.url,location.href);if(u.hostname==='smog-city-relay.smogcity.workers.dev'&&u.pathname==='/turn')return F(local+'turn',...args);if(u.hostname!=='127.0.0.1')return Promise.reject(Error('non-local fetch blocked'));return F(input,...args);};
  window.RTCPeerConnection=class extends RTC{constructor(q){super({...q,iceServers:[]});}};
 },process.env.YUAN_RELAY);
}
