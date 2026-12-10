'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53171/';
(async()=>{
const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const p=await b.newPage();
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(url);
 const rows=await p.evaluate(()=>{
 const rows=[];
 for(const [label,pvp,x,change,inv] of [['inside',true,350,0,0],['edge',true,760,0,0],['outside',true,761,0,0],['late-entry',true,761,500,0],['late-exit',true,350,761,0],['protection',true,350,0,350],['pve',false,350,0,0]]){
  toTitle();startTraining('carney',pvp);
  const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
  G.truck=null;G.wipe=0;
  Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
  Object.assign(p,{x:120,y,z:0,face:1,inv:0,state:'idle',hp:650,maxHp:650,meter:ultCost(1,p),ultCool:0});
  Object.assign(e,{x,y,z:0,face:-1,inv,state:pvp?'idle':'move',hp:650,maxHp:650,rooted:0,pinUntil:0,recT:0});
  p.buf.ult=5;
  let cast=null,cue=false,mark=null,root=0,recovery=null,boom=null,hit=null,held=0;
  const hits=[];
  for(let f=0;f<460;f++){
   const t=cast===null?0:G.frame-cast;
   Object.assign(e,{x:change&&t>90?change:x,y,vx:0,vy:0});
   const hp=e.hp;
   step();
   cue||=!!pvpCinematicView();
   if(G.ultStage?.anchors.has(e.uid))held++;
   if(cast===null&&p.state==='ult'){cast=G.frame;p.cds.beam=490;}
   if(cast===null)continue;
   const at=G.frame-cast;
   if(recovery===null&&p.state!=='ult')recovery=at;
   if(e.recT>G.frame)mark??=at;
   if(e.rooted>0||e.pinUntil>G.frame)root++;
   if(G.hk.some(o=>o.by===p&&o.r===-24))boom??=at;
   if(e.hp<hp){hit??=at;hits.push(hp-e.hp);}
  }
  rows.push({label,cue,mark,root,recovery,boom,hit,hits,held,cd:p.cds.beam});
 }
 return rows;
 });
 for(const r of rows)console.log(JSON.stringify(r));
 const r=Object.fromEntries(rows.map(r=>[r.label,r]));
 assert.ok(r.inside.cue&&r.inside.mark!==null&&r.inside.hit-r.inside.recovery>100);
 assert.ok(r.edge.hits.length===1);
 assert.equal(r.outside.hits.length,0);
 assert.equal(r['late-entry'].mark,null);
 assert.ok(r['late-entry'].hits.length===1);
 assert.ok(r['late-exit'].mark!==null&&r['late-exit'].hits.length===0);
 assert.equal(r.protection.hits.length,0);
 assert.ok(!r.pve.cue&&r.pve.hits.length===1);
 if(process.argv.includes('--online'))await online(b);
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function online(b){
 const h=await(await b.createBrowserContext()).newPage(),g=await(await b.createBrowserContext()).newPage(),err=[];
 for(const p of [h,g]){p.on('pageerror',e=>err.push(e.message));await p.goto(url);await p.keyboard.press('Enter');}
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
 await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:17000});
 await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(()=>{MYLINE=['carney'];sendLine();});
 await new Promise(r=>setTimeout(r,760));await h.evaluate(()=>startRoom());
 const both=(fn,...args)=>Promise.all([h,g].map(p=>p.waitForFunction(fn,{timeout:14000},...args)));
 await both(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='carney');
 for(const [label,x,move] of [['inside',500,'right'],['edge',760,null],['outside',761,null],['entrant',761,'left']]){
  await h.waitForFunction(()=>!G.ultStage&&!G.cine&&G.frame>=(G.cineNext||0),{timeout:10500});
  await h.evaluate(x=>{
   const [e,p]=G.players,y=(GT+GB)/2;
   for(const k of ['right','left'])devRelease(DEV.solo,k);
   Object.assign(e,{x,y,z:0,vx:0,vy:0,vz:0,face:-1,state:'idle',hp:650,maxHp:650,guard:0,inv:0,stun:0,hardStun:0,brk:false,cbD:0,juggle:0,barrier:0,rooted:0,pinUntil:0,recT:0});
   Object.assign(p,{x:120,y,z:0,vx:0,vy:0,vz:0,face:1,state:'idle',hp:650,maxHp:650,inv:0,ultCool:0,meter:ultCost(1,p)});
  },x);
  await g.evaluate(()=>{devRelease(DEV.solo,'ult');devPress(DEV.solo,'ult');});
  const ids=await both(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
  assert.equal(await ids[0].jsonValue(),await ids[1].jsonValue());
  await both(()=>!pvpCinematicView()&&G.players[1].state==='ult');
  if(label==='entrant')await both(()=>G.players[1].state==='ult'&&G.players[1].t>=55);
  if(move)await h.evaluate(move=>devPress(DEV.solo,move),move);
  await both(()=>G.players[1].state!=='ult'&&G.players[0].hp===650);
  const early=await h.evaluate(()=>({x:G.players[0].x,mark:G.players[0].recT>G.frame}));
  if(move==='left')await h.waitForFunction(()=>G.players[0].x<=620,{timeout:4500}).then(()=>h.evaluate(()=>devRelease(DEV.solo,'left')));
  await both(()=>G.hk.some(o=>o.by?.cls==='carney'&&o.r===-24));
  const actual=await Promise.all([h,g].map(p=>p.evaluate(()=>({hp:G.players[0].hp,x:G.players[0].x}))));
  console.log('two-peer',label,JSON.stringify({cue:await ids[0].jsonValue(),early,actual}));
  assert.equal(Number(actual[0].hp.toFixed(1)),actual[1].hp);
  assert.equal(actual[1].hp<650,label==='edge'||label==='entrant');
  if(label==='inside')assert.ok(actual[0].x>760);
  if(label==='entrant')assert.equal(early.mark,false);
  await h.evaluate(()=>{for(const k of ['right','left'])devRelease(DEV.solo,k);});
 }
 assert.deepEqual(err,[]);
}
