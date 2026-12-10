'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(process.argv[2]||'http://127.0.0.1:53171/');
 const rows=await p.evaluate(()=>{
 const rows=[];
 for(const [label,pvp,x,lateP,lateE,inv] of [['inside',true,450,null,null,0],['edge',true,760,null,null,0],['outside',true,761,null,null,0],['caster-moves-in',true,840,440,null,0],['target-enters',true,840,null,640,0],['target-leaves',true,450,null,840,0],['independent-protection',true,450,null,null,400],['pve',false,450,null,null,0]]){
  toTitle();startTraining('jobs',pvp);
  const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
  G.truck=null;G.wipe=0;
  Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
  Object.assign(p,{x:120,y,z:0,face:1,inv:0,state:'idle',hp:650,maxHp:650,meter:ultCost(1,p),ultCool:0});
  Object.assign(e,{x,y,z:0,face:-1,inv,state:pvp?'idle':'move',hp:650,maxHp:650,rooted:0,pinUntil:0,barrier:0});
  p.buf.ult=5;let cast=null,cue=false,recovery=null,held=0;const hits=[],reveals=new Map();
  for(let f=0;f<400;f++){
   if(lateP!==null&&cast!==null&&G.frame-cast>=95)Object.assign(p,{x:lateP,y,vx:0,vy:0});
   Object.assign(e,{x:lateE!==null&&cast!==null&&G.frame-cast>=95?lateE:x,y,vx:0,vy:0,vz:0});
   const hp=e.hp;
   step();cue||=!!pvpCinematicView();
   if(G.ultStage?.anchors.has(e.uid))held++;
   if(cast===null&&p.state==='ult')cast=G.frame;
   if(cast===null)continue;
   const at=G.frame-cast;
   if(recovery===null&&p.state!=='ult')recovery=at;
   for(const fx of G.hk)if(fx.by===p&&fx.kind==='jb-product'&&!reveals.has(fx.a))reveals.set(fx.a,[at,fx.x]);
   if(e.hp<hp)hits.push([at,Number((hp-e.hp).toFixed(5))]);
  }
  rows.push({label,cue,held,recovery,reveals:[...reveals],hits,loss:650-e.hp});
 }return rows;
 });
 for(const r of rows)console.log(JSON.stringify(r));
 const r=Object.fromEntries(rows.map(r=>[r.label,r]));
 assert.ok(r.inside.cue&&r.inside.hits.length===2&&r.inside.hits.at(-1)[0]>r.inside.recovery);
 assert.ok(r.edge.loss>0);assert.equal(r.outside.loss,0);
 assert.ok(r['caster-moves-in'].loss>0&&r['target-enters'].loss>0&&r['target-leaves'].loss<r.inside.loss);
 assert.equal(r['independent-protection'].loss,0);
 assert.ok(!r.pve.cue&&r.pve.loss>0);
 if(process.argv.includes('--online'))await online(b,process.argv[2]||'http://127.0.0.1:53171/');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function online(b,url){
 const h=await(await b.createBrowserContext()).newPage(),g=await(await b.createBrowserContext()).newPage(),err=[];
 for(const p of [h,g]){p.on('pageerror',e=>err.push(e.message));await p.goto(url);await p.keyboard.press('Enter');}
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
 await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:17000});
 await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(()=>{MYLINE=['jobs'];sendLine();});
 await new Promise(r=>setTimeout(r,760));await h.evaluate(()=>startRoom());
 const both=(fn,...args)=>Promise.all([h,g].map(p=>p.waitForFunction(fn,{timeout:14000},...args)));
 await both(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='jobs');
 for(const [label,x] of [['target-leaves',650],['edge',760],['outside',761],['caster-moves-in',840]]){
  await h.waitForFunction(()=>!G.cine&&G.frame>=(G.cineNext||0),{timeout:10500});
  await h.evaluate(x=>{
   const [e,p]=G.players,y=(GT+GB)/2;
   devRelease(DEV.solo,'right');
   Object.assign(e,{x,y,z:0,vx:0,vy:0,vz:0,face:-1,state:'idle',hp:650,maxHp:650,guard:0,inv:0,stun:0,hardStun:0,brk:false,cbD:0,juggle:0,barrier:0,rooted:0,pinUntil:0});
   Object.assign(p,{x:120,y,z:0,vx:0,vy:0,vz:0,face:1,state:'idle',hp:650,maxHp:650,inv:0,ultCool:0,meter:ultCost(1,p)});
  },x);
  await g.evaluate(()=>{devRelease(DEV.solo,'ult');devRelease(DEV.solo,'right');devPress(DEV.solo,'ult');});
  const ids=await both(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
  assert.equal(await ids[0].jsonValue(),await ids[1].jsonValue());
  await both(()=>!pvpCinematicView()&&G.players[1].state==='ult');
  await both(()=>G.players[1].state!=='ult');
  const before=await Promise.all([h,g].map(p=>p.evaluate(()=>G.players[0].hp)));
  if(label==='target-leaves')await h.evaluate(()=>devPress(DEV.solo,'right'));
  if(label==='caster-moves-in')await g.evaluate(()=>devPress(DEV.solo,'right'));
  await both(()=>G.hk.some(o=>o.by?.cls==='jobs'&&o.kind==='jb-product'&&o.a===2));
  const actual=await Promise.all([h,g].map(p=>p.evaluate(()=>({hp:G.players[0].hp,x:G.players[0].x,site:G.hk.find(o=>o.by?.cls==='jobs'&&o.kind==='jb-product'&&o.a===2)?.x}))));
  console.log('two-peer',label,JSON.stringify({cue:await ids[0].jsonValue(),before,actual}));
  assert.equal(Number(actual[0].hp.toFixed(1)),actual[1].hp);
  assert.equal(actual[1].hp<before[1],label==='caster-moves-in');
  if(label==='target-leaves'||label==='edge')assert.ok(actual[0].x>760&&before[0]<650);
  if(label==='caster-moves-in')assert.ok(actual[0].site>200);
  for(const p of [h,g])await p.evaluate(()=>devRelease(DEV.solo,'right'));
 }
 assert.deepEqual(err,[]);
}
