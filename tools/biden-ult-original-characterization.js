'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53171/';
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(url);
 const rows=await p.evaluate(()=>{
 const rows=[];
 for(const [label,pvp,x,lane,inv,hp] of [['left',true,35,-1,0,650],['mid',true,480,0,0,650],['right',true,925,1,0,650],['protection',true,480,0,350,650],['pve',false,480,0,0,650]]){
  toTitle();startTraining('biden',pvp);
  const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2,ey=lane===-1?GT+10:lane===1?GB:y;
  Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
  Object.assign(p,{x:240,y,z:0,face:1,inv:0,state:'idle',hp:650,maxHp:650,meter:ultCost(1,p),ultCool:0});
  Object.assign(e,{x,y:ey,z:0,face:-1,inv,state:pvp?'idle':'move',hp,maxHp:hp,rooted:0,pinUntil:0,barrier:0});
  G.truck=null;G.wipe=0;p.buf.ult=5;
  let cast=null,cue=false,recovery=null,held=0;const hits=[],passes={};
  for(let f=0;f<370;f++){
   Object.assign(e,{x,y:ey,vx:0,vy:0});const old=e.hp;
   step();cue||=!!pvpCinematicView();
   if(G.ultStage?.anchors.has(e.uid))held++;
   if(cast===null&&p.state==='ult')cast=G.frame;
   if(cast===null)continue;
   const t=G.frame-cast;
   if(recovery===null&&p.state!=='ult')recovery=t;
   const train=G.hk.find(o=>o.by===p&&o.kind==='hsr');
   if(train?.hit?.has(e))passes[train.a]??=t;
   if(e.hp<old)hits.push([t,Number((old-e.hp).toFixed(5))]);
  }
  rows.push({label,cue,held,recovery,passes,hits,loss:hp-e.hp});
 }return rows;
 });
 for(const r of rows)console.log(JSON.stringify(r));
 const r=Object.fromEntries(rows.map(r=>[r.label,r]));
 for(const name of ['left','mid','right']){assert.ok(r[name].cue&&r[name].loss>0);assert.equal(r[name].held,0);}
 assert.equal(r.protection.loss,0);
 assert.ok(!r.pve.cue&&r.pve.loss>0);
 if(process.argv.includes('--online'))await online(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function online(b){
 const h=await(await b.createBrowserContext()).newPage(),g=await(await b.createBrowserContext()).newPage(),err=[];
 for(const p of [h,g]){p.on('pageerror',e=>err.push(e.message));await p.goto(url);await p.keyboard.press('Enter');}
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
 await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:17000});
 await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(()=>{MYLINE=['biden'];sendLine();});
 await new Promise(r=>setTimeout(r,760));await h.evaluate(()=>startRoom());
 const both=(fn,...args)=>Promise.all([h,g].map(p=>p.waitForFunction(fn,{timeout:14000},...args)));
 await both(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='biden');
 for(const [label,x,y,speed] of [['inside-moves',730,0,'left'],['left-edge',35,-1,null],['right-edge',925,1,null]]){
  await h.waitForFunction(()=>!G.cine&&G.frame>=(G.cineNext||0),{timeout:10500});
  await h.evaluate((x,lane)=>{
   const [e,p]=G.players,y=(GT+GB)/2;
   devRelease(DEV.solo,'left');
   Object.assign(e,{x,y:lane===-1?GT+10:lane===1?GB:y,z:0,vx:0,vy:0,vz:0,face:-1,state:'idle',hp:650,maxHp:650,guard:0,inv:0,stun:0,hardStun:0,brk:false,cbD:0,juggle:0,barrier:0,rooted:0,pinUntil:0});
   Object.assign(p,{x:260,y,z:0,vx:0,vy:0,vz:0,face:1,state:'idle',hp:650,maxHp:650,inv:0,ultCool:0,meter:ultCost(1,p)});
  },x,y);
  await g.evaluate(()=>{devRelease(DEV.solo,'ult');devPress(DEV.solo,'ult');});
  const ids=await both(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
  assert.equal(await ids[0].jsonValue(),await ids[1].jsonValue());
  await both(()=>!pvpCinematicView()&&G.players[1].state==='ult');
  if(speed){
   await h.evaluate(speed=>devPress(DEV.solo,speed),speed);
   await both(x=>G.players[0].x<x-30&&G.players[0].hp===650,x);
   await h.evaluate(speed=>devRelease(DEV.solo,speed),speed);
  }
  await both(()=>G.hk.some(o=>o.kind==='hsr'&&o.by?.cls==='biden'&&o.a<0));
  await both(()=>!G.hk.some(o=>o.kind==='hsr'&&o.by?.cls==='biden'));
  const hp=await Promise.all([h,g].map(p=>p.evaluate(()=>G.players[0].hp)));
  assert.equal(Number(hp[0].toFixed(1)),hp[1]);assert.ok(hp[1]<650);
  console.log('two-peer',label,JSON.stringify({cue:await ids[0].jsonValue(),hp}));
 }
 assert.deepEqual(err,[]);
}
