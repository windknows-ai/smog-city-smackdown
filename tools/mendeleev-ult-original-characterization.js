'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53171/';
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(url);
 const rows=await p.evaluate(()=>{
 const rows=[];
 for(const [label,pvp,offset,late,z,inv] of [['inside',true,100,null,0,0],['edge',true,640,null,0,0],['outside',true,641,null,0,0],['late-entry',true,690,100,0,0],['late-exit',true,100,690,0,0],['protected',true,100,null,0,400],['pve',false,100,null,0,0]]){
  toTitle();startTraining('mendeleev',pvp);
  const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2,x=120;
  Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
  Object.assign(p,{x,y,z:0,face:1,inv:0,state:'idle',hp:650,maxHp:650,meter:ultCost(1,p),ultCool:0});
  Object.assign(e,{x:x+offset,y,z,face:-1,inv,state:pvp?'idle':'move',hp:650,maxHp:650,rooted:0,pinUntil:0,barrier:0});
  const d=offset;
  G.truck=null;G.wipe=0;p.buf.ult=5;
  let cast=null,cue=false,recovery=null,held=0,down=0;let lastTable=null,lastCell=null;const hits=[],trace=[];
  const orig=hitPvP;hitPvP=function(q,a,d){const before=q.hp,src=SRC,o=TICKOBJ;const out=orig(q,a,d);if(q===e&&q.hp<before)trace.push([G.frame-cast,a.id,a.by?.cls,Boolean(a.ult),src?.slot,src?.cap,src?.used.get(q),o?.kind]);return out;};
  for(let f=0;f<495;f++){
   Object.assign(e,{x:x+(late!==null&&cast!==null&&G.frame-cast>=102?late:d),y,z,vx:0,vy:0,vz:0});const old=e.hp;
   step();cue||=!!pvpCinematicView();
   if(G.ultStage?.anchors.has(e.uid))held++;
   if(cast===null&&p.state==='ult')cast=G.frame;
   if(cast===null)continue;
   const t=G.frame-cast;
   if(recovery===null&&p.state!=='ult')recovery=t;
   if(e.state==='down')down++;
   if(G.hk.some(o=>o.by===p&&o.kind==='ptable'))lastTable=t;
   if(G.hk.some(o=>o.by===p&&o.kind==='ptable-cell'))lastCell=t;
   if(e.hp<old)hits.push([t,Number((old-e.hp).toFixed(5))]);
  }
  hitPvP=orig;rows.push({label,cue,held,recovery,down,lastTable,lastCell,hits,trace,loss:650-e.hp});
 }return rows;
 });
 for(const r of rows)console.log(JSON.stringify(r));
 const r=Object.fromEntries(rows.map(r=>[r.label,r]));
 assert.ok(r.inside.cue&&r.inside.hits.length>=2&&r.inside.hits[0][0]>r.inside.recovery);
 assert.ok(r.edge.loss>0);assert.equal(r.outside.loss,0);
 assert.ok(r['late-entry'].loss>0&&r['late-entry'].hits[0][0]>102);assert.ok(r['late-exit'].loss<r.inside.loss);

 assert.equal(r.protected.loss,0);assert.ok(!r.pve.cue&&r.pve.hits.length>=5);
 if(process.argv.includes('--online'))await online(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function online(b){
 const h=await(await b.createBrowserContext()).newPage(),g=await(await b.createBrowserContext()).newPage(),err=[];
 for(const p of [h,g]){p.on('pageerror',e=>err.push(e.message));await p.goto(url);await p.keyboard.press('Enter');}
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
 await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:17000});
 await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(()=>{MYLINE=['mendeleev'];sendLine();});
 await new Promise(r=>setTimeout(r,760));await h.evaluate(()=>startRoom());
 const both=(fn,...args)=>Promise.all([h,g].map(p=>p.waitForFunction(fn,{timeout:15000},...args)));
 await both(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='mendeleev');
 for(const [label,x,move] of [['inside-stays',680,null],['inside-leaves',755,'right'],['outside-stays',815,null],['outside-enters',815,'left']]){
  await h.waitForFunction(()=>!G.cine&&G.frame>=(G.cineNext||0),{timeout:10500});
  await h.evaluate(x=>{
   const [e,p]=G.players,y=(GT+GB)/2;
   for(const k of ['left','right'])devRelease(DEV.solo,k);
   Object.assign(e,{x,y,z:0,vx:0,vy:0,vz:0,face:-1,state:'idle',hp:650,maxHp:650,guard:0,inv:0,stun:0,hardStun:0,brk:false,cbD:0,juggle:0,barrier:0,rooted:0,pinUntil:0});
   Object.assign(p,{x:120,y,z:0,vx:0,vy:0,vz:0,face:1,state:'idle',hp:650,maxHp:650,inv:0,ultCool:0,meter:ultCost(1,p)});
  },x);
  await g.evaluate(()=>{devRelease(DEV.solo,'ult');devPress(DEV.solo,'ult');});
  const ids=await both(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
  assert.equal(await ids[0].jsonValue(),await ids[1].jsonValue());
  await both(()=>!pvpCinematicView()&&G.players[1].state==='ult');
  await both(()=>G.players[1].state!=='ult');
  const before=await h.evaluate(()=>G.players[0].hp);
  if(move)await h.evaluate(move=>devPress(DEV.solo,move),move);
  if(move==='left')await h.waitForFunction(()=>G.players[0].x<650,{timeout:6500}).then(()=>h.evaluate(()=>devRelease(DEV.solo,'left')));
  await both(()=>!G.hk.some(o=>o.by?.cls==='mendeleev'&&o.kind==='ptable'||o.by?.cls==='mendeleev'&&o.kind==='ptable-cell'));
  const hp=await Promise.all([h,g].map(p=>p.evaluate(()=>G.players[0].hp)));
  console.log('two-peer',label,JSON.stringify({cue:await ids[0].jsonValue(),before,hp}));
  assert.equal(Number(hp[0].toFixed(1)),hp[1]);
  if(label==='outside-enters')assert.ok(before===650&&hp[1]<650);
  if(label==='outside-stays')assert.equal(hp[1],650);
  if(label==='inside-stays')assert.ok(before===650&&hp[0]<650);
  if(label==='inside-leaves')assert.ok(hp[0]>628);
  for(const k of ['left','right'])await h.evaluate(k=>devRelease(DEV.solo,k),k);
 }
 assert.deepEqual(err,[]);
}
