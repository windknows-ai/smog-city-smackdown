'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(process.argv[2]||'http://127.0.0.1:53171/');
 const rows=await p.evaluate(()=>{
 const rows=[];
 for(const [label,pvp,dx,dy,late,inv] of [['center',true,0,0,null,0],['edge',true,196,0,null,0],['outside',true,196.1,0,null,0],['depth-inside',true,0,60,null,0],['depth-outside',true,0,60,null,0],['late-entry',true,210,0,0,0],['late-exit',true,0,0,250,0],['independent-protection',true,0,0,null,390],['pve',false,0,0,null,0]]){
  toTitle();startTraining('altman',pvp);
  const p=ME=G.players[0],e=G.training.target,y=GT+30,cx=340;
  G.truck=null;G.wipe=0;
  Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
  Object.assign(p,{x:cx-110,y,z:0,face:1,inv:0,state:'idle',hp:650,maxHp:650,meter:ultCost(1,p),ultCool:0});
  Object.assign(e,{x:cx+dx,y:y+dy,z:0,face:-1,inv,state:pvp?'idle':'move',hp:650,maxHp:650,rooted:0,pinUntil:0,barrier:0});
  const add=dx>=196?fw(e)*.4:0; const offset=label.startsWith('depth')?(196+fw(e)*.4)*Math.sqrt(1-(dy/(196*.54))**2)+(label==='depth-inside'?-.1:.1):dx+add;
  p.buf.ult=5;let cast=null,cue=false,recovery=null,held=0;let geom=null;const hits=[];
  for(let f=0;f<410;f++){
   const shifted=late!==null&&cast!==null&&G.frame-cast>=95;
   Object.assign(e,{x:cx+(shifted?late:offset),y:y+dy,vx:0,vy:0,vz:0});
   const hp=e.hp,barrier=e.barrier;
   step();cue||=!!pvpCinematicView();
   if(G.ultStage?.anchors.has(e.uid))held++;
   if(cast===null&&p.state==='ult')cast=G.frame;
   if(cast===null)continue;
   const at=G.frame-cast;
   if(recovery===null&&p.state!=='ult')recovery=at;
   if(!geom){const q=G.hk.find(o=>o.by===p&&o.kind==='new-grid'&&o.a===43);if(q)geom=[q.x,q.y,q.r,GT,GB,e.x,e.y,fw(e)];} if(e.hp<hp||e.barrier<barrier)hits.push([at,Number((hp-e.hp).toFixed(5))]);
  }
  rows.push({label,cue,held,recovery,geom,hits,loss:650-e.hp});
 }return rows;
 });
 for(const r of rows)console.log(JSON.stringify(r));
 const r=Object.fromEntries(rows.map(r=>[r.label,r]));
 assert.ok(r.center.cue&&r.center.hits.length>=2&&r.center.hits.at(-1)[0]>r.center.recovery);
 assert.ok(r.edge.loss>0&&r['depth-inside'].loss>0);
 assert.equal(r.outside.loss,0);assert.equal(r['depth-outside'].loss,0);
 assert.ok(r['late-entry'].loss>0&&r['late-exit'].loss<r.center.loss);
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
 await g.evaluate(()=>{MYLINE=['altman'];sendLine();});
 await new Promise(r=>setTimeout(r,760));await h.evaluate(()=>startRoom());
 const both=(fn,...args)=>Promise.all([h,g].map(p=>p.waitForFunction(fn,{timeout:14000},...args)));
 await both(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='altman');
 for(const [label,x,move] of [['inside',500,'right'],['edge',552,null],['outside',553,null],['entrant',566,'left']]){
  await h.waitForFunction(()=>!G.ultStage&&!G.cine&&G.frame>=(G.cineNext||0),{timeout:10500});
  await h.evaluate(x=>{
   const [e,p]=G.players,y=(GT+GB)/2;
   for(const k of ['right','left'])devRelease(DEV.solo,k);
   Object.assign(e,{x,y,z:0,vx:0,vy:0,vz:0,face:-1,state:'idle',hp:650,maxHp:650,guard:0,inv:0,stun:0,hardStun:0,brk:false,cbD:0,juggle:0,barrier:0,rooted:0,pinUntil:0,recT:0});
   Object.assign(p,{x:230,y,z:0,vx:0,vy:0,vz:0,face:1,state:'idle',hp:650,maxHp:650,inv:0,ultCool:0,meter:ultCost(1,p)});
  },x);
  await g.evaluate(()=>{devRelease(DEV.solo,'ult');devPress(DEV.solo,'ult');});
  const ids=await both(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
  assert.equal(await ids[0].jsonValue(),await ids[1].jsonValue());
  await both(()=>!pvpCinematicView()&&G.players[1].state==='ult');
  if(label==='entrant')await both(()=>G.players[1].state!=='ult');
  if(move)await h.evaluate(move=>devPress(DEV.solo,move),move);
  await both(()=>G.players[1].state!=='ult'&&G.players[0].hp===650);
  const early=await h.evaluate(()=>({x:G.players[0].x,mark:G.players[0].recT>G.frame}));
  if(move==='left')await h.waitForFunction(()=>G.players[0].x<=450,{timeout:4500}).then(()=>h.evaluate(()=>devRelease(DEV.solo,'left')));
  await h.waitForFunction(()=>!G.hk.some(o=>o.by?.cls==='altman'&&o.kind==='new-grid'&&o.a>=41&&o.a<=43),{timeout:10000});
  await new Promise(r=>setTimeout(r,300));
  const actual=await Promise.all([h,g].map(p=>p.evaluate(()=>({hp:G.players[0].hp,x:G.players[0].x}))));
  console.log('two-peer',label,JSON.stringify({cue:await ids[0].jsonValue(),early,actual}));
  assert.equal(Number(actual[0].hp.toFixed(1)),actual[1].hp);
  assert.equal(actual[1].hp<650,label==='edge'||label==='entrant');
  if(label==='inside')assert.ok(actual[0].x>552);

  await h.evaluate(()=>{for(const k of ['right','left'])devRelease(DEV.solo,k);});
 }
 assert.deepEqual(err,[]);
}
