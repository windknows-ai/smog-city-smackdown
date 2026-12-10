'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53173/';
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
 const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(url);
 const result=await p.evaluate(()=>{
  const rows=[];
  for(const [label,x,inv,pve,act] of [['near',30,0],['mid',480,0],['far',930,0],['return-only',35,100],['last-valid-return',35,140],
     ['after-return',35,141],['independent-protection',480,250],['late-target-disconnect',35,0,false,'target'],
     ['source-stunned-after-fire',35,100,false,'hurt'],['source-drop-after-fire',35,100,false,'drop'],['round-reset-after-fire',35,100,false,'reset'],
     ['PvE',480,0,true]]){
   toTitle();startTraining('biden',!pve);G.truck=null;G.wipe=0;
   const a=ME=G.players[0],e=G.training.target,y=401;
   Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
   Object.assign(a,{x:240,y,z:0,face:1,state:'idle',hp:650,maxHp:650,meter:ultCost(1,a),ultCool:0,inv:0});
   Object.assign(e,{x,y,z:0,face:-1,state:pve?'move':'idle',hp:650,maxHp:650,inv,rooted:0,pinUntil:0,barrier:0});
   a.buf.ult=5;let cast=null,rec=null,cue=false,done=false,prior=null,release=null,by=null,window=null;const damage=[],contacts={};
   for(let f=0;f<410;f++){
    if(!done&&cast!==null&&G.frame-cast===44&&act){
     done=true;
     if(act==='target')e.netGone=true;
     if(act==='hurt'){a.state='hurt';a.t=0;a.stun=40;}
     if(act==='drop')a.netGone=true;
     if(act==='reset')G.pvp.round++;
    }
    Object.assign(e,{x,y,vx:0,vy:0});const hp=e.hp;step();
    cue||=!!pvpCinematicView();
    if(cast===null&&a.state==='ult')cast=G.frame;
    if(cast===null)continue;
    const at=G.frame-cast;
    if(rec===null&&a.state!=='ult')rec=at;
    const stage=G.bidenPoseRails?.find(s=>s.caster===a);
    if(stage?.anchors.has(e.uid)){prior=at;if(window===null&&stage.lastRail)window=stage.lastRail.get(e.uid)+41;}
    else if(prior!==null&&release===null){release=at;by=a.ultTok.used.get(e)||0;}
    const train=G.hk.find(o=>o.kind==='hsr'&&o.by===a);
    if(train?.hit?.has(e))contacts[train.a]??=at;
    if(hp>e.hp)damage.push([at,+(hp-e.hp).toFixed(5)]);
    if(at>=160)break;
   }
   rows.push({label,rec,window,prior,release,by,damage,contacts,cue,hp:e.hp});
  }return rows;
 });
 result.forEach(x=>console.log(JSON.stringify(x)));
 const r=Object.fromEntries(result.map(x=>[x.label,x]));
 for(const k of ['near','mid','far'])assert.equal(r[k].rec,78);
 assert.deepEqual(r.near.damage,[[49,24.5]]);assert.equal(r.near.release,49);assert.equal(r.near.by,24.5);
 assert.deepEqual(r['return-only'].damage,[[132,24.5]]);assert.equal(r['return-only'].release,132);
 assert.deepEqual(r['last-valid-return'].damage,[[139,24.5]]);assert.equal(r['last-valid-return'].release,139);
 assert.equal(r['after-return'].hp,650);assert.equal(r['after-return'].release,139);
 assert.equal(r['independent-protection'].hp,650);assert.equal(r['independent-protection'].release,124);
 for(const k of ['source-stunned-after-fire','source-drop-after-fire'])assert.deepEqual(r[k].damage,[[132,24.5]],k);
 for(const k of ['late-target-disconnect','round-reset-after-fire'])assert.equal(r[k].hp,650,k);
 assert.equal(r.PvE.cue,false);assert.equal(r.PvE.damage.length,2);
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
 await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(()=>{MYLINE=['biden'];sendLine();});
 await new Promise(r=>setTimeout(r,760));await h.evaluate(()=>startRoom());
 await both(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='biden');
 for(const [label,x,inv] of [['near',30,0],['mid',480,0],['far',930,0],['protected-return-only',35,100],['never-vulnerable',35,220],['last-return-edge',35,140]]){
  await h.waitForFunction(()=>!G.cine&&!G.bidenPoseRails?.length&&G.frame>=(G.cineNext||0),{timeout:13000});
  await h.evaluate(({x,inv})=>{
   const [e,a]=G.players,y=401;G.hk=[];G.truck=null;
   for(const k of ['left','right','jump','dash'])devRelease(DEV.solo,k);
   Object.assign(e,{x,y,z:0,vx:0,vy:0,vz:0,face:-1,state:'idle',hp:650,maxHp:650,guard:0,inv,stun:0,hardStun:0,brk:false,cbD:0,juggle:0,barrier:0,rooted:0,pinUntil:0});
   Object.assign(a,{x:320,y,z:0,vx:0,vy:0,vz:0,face:1,state:'idle',hp:650,maxHp:650,inv:0,ultCool:0,meter:ultCost(1,a)});
   const select=pvpCinematicStart;
   pvpCinematicStart=function(){
    const started=select();
    if(started&&G.cine?.uid===a.uid&&G.cine.slot==='ult'){e.inv=inv;pvpCinematicStart=select;}
    return started;
   };
   const step0=step;let cast=null;const log=window.bdProbe={damage:[],wanted:[x,y,0],recovery:null,release:null,prior:null,last:null,after:null,budget:null,train:null};
   step=function(...args){
    const hp=e.hp,result=step0.apply(this,args);
    if(cast===null&&a.state==='ult')cast=G.frame;
    if(cast===null)return result;
    const at=G.frame-cast,stage=G.bidenPoseRails?.find(s=>s.caster===a),rail=G.hk.find(o=>o.by===a&&o.kind==='hsr');
    if(stage?.anchors.has(e.uid)){log.prior=[at,e.x,e.y,e.z];if(stage.lastRail)log.last=stage.lastRail.get(e.uid)+41;}
    else if(log.prior&&log.release===null){log.release=at;log.after=[e.x,e.y,e.z];log.budget=a.ultTok.used.get(e)||0;}
    if(log.recovery===null&&a.state!=='ult')log.recovery=at;
    if(hp>e.hp)log.damage.push([at,e.hp,rail?.a]);
    if(rail)log.train=[at,rail.a];
    return result;
   };
  },{x,inv});
  await g.evaluate(()=>{devRelease(DEV.solo,'ult');devPress(DEV.solo,'ult');});
  const ids=await both(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
  assert.equal(await ids[0].jsonValue(),await ids[1].jsonValue());
  await both(()=>!pvpCinematicView()&&G.players[1].state==='ult');
  await h.evaluate(x=>{devPress(DEV.solo,x>500?'left':'right');devPress(DEV.solo,'jump');devPress(DEV.solo,'dash');},x);
  await h.waitForFunction(()=>bdProbe.release!==null&&bdProbe.recovery!==null&&bdProbe.train?.[0]>=140,{timeout:14000});
  const data=await h.evaluate(()=>bdProbe);
  assert.equal(data.recovery,78,label);
  assert.deepEqual(data.prior,[data.release-1,...data.wanted],label);assert.deepEqual(data.after,data.wanted,label);
  assert.ok(data.release<=data.last,label);
  assert.equal(data.train[1],-1,label);
  if(label==='never-vulnerable'){assert.equal(data.damage.length,0);assert.equal(data.release,139);}
  else assert.ok(data.damage.length>0,label);
  if(label.includes('return')&&!label.includes('never'))assert.ok(data.damage.every(([t,,dir])=>t>=103&&dir===-1),label);
  if(label==='last-return-edge')assert.equal(data.damage[0][0],139);
  if(data.release<data.last)assert.equal(data.budget,24.5,label);
  const hp=await h.evaluate(()=>G.players[0].hp);
  await both(hp=>Math.abs(G.players[0].hp-hp)<=.11,hp);
  await both(x=>Math.abs(G.players[0].x-x)>2,x);
  console.log('linked',JSON.stringify({label,cue:await ids[0].jsonValue(),hp,data}));
 }
 assert.deepEqual(err,[]);
}
