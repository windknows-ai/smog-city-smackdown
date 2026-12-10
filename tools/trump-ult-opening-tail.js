'use strict';
const url=process.argv[2]||'http://127.0.0.1:53171/';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(process.argv[2]||'http://127.0.0.1:53171/');
 const rows=await p.evaluate(()=>{
 const rows=[];
 for(const [label,pvp,x,lateP,lateE,inv] of [['inside',true,450,null,null,0],['edge-in',true,760,null,null,0],['edge-out',true,761,null,null,0],['moves-leaving-acquisition',true,750,null,800,0],['moves-into-acquisition',true,850,null,670,0],['forward-fallback',true,830,null,null,0],['independent-protection',true,450,null,null,400],['pve',false,450,null,null,0]]){
  toTitle();startTraining('trump',pvp);
  const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
  G.truck=null;G.wipe=0;
  Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
  Object.assign(p,{x:120,y,z:0,face:label==='forward-fallback'?1:-1,inv:0,state:'idle',hp:650,maxHp:650,meter:ultCost(1,p),ultCool:0});
  Object.assign(e,{x,y,z:0,face:-1,inv,state:pvp?'idle':'move',hp:650,maxHp:650,rooted:0,pinUntil:0,barrier:0});
  p.buf.ult=5;let cast=null,cue=false,recovery=null,held=0;const hits=[],reveals=new Map(),late=[];
  for(let f=0;f<400;f++){
   if(lateP!==null&&cast!==null&&G.frame-cast>=30)Object.assign(p,{x:lateP,y,vx:0,vy:0});
   Object.assign(e,{x:lateE!==null&&cast!==null&&G.frame-cast>=30?lateE:x,y,vx:0,vy:0,vz:0});
   const hp=e.hp;
   step();cue||=!!pvpCinematicView();
   if(G.ultStage?.anchors.has(e.uid)||G.trumpUltTail?.anchors.has(e.uid))held++;
   if(cast===null&&p.state==='ult')cast=G.frame;
   if(cast===null)continue;
   const at=G.frame-cast;
   if(recovery===null&&p.state!=='ult')recovery=at;
   for(const fx of G.hk)if(fx.by===p&&fx.kind==='ttower'&&!reveals.has(fx.a))reveals.set(fx.a,[at,fx.x]);
   if([78,79,80,81,82].includes(at)&&!late.some(r=>r[0]===at))late.push([at,p.state,e.x,!!G.ultStage,!!G.trumpUltTail]);
   if(e.hp<hp)hits.push([at,Number((hp-e.hp).toFixed(5))]);
  }
  rows.push({label,cue,held,recovery,reveals:[...reveals],hits,late,loss:650-e.hp});
 }return rows;
 });
 for(const r of rows)console.log(JSON.stringify(r));
 const r=Object.fromEntries(rows.map(r=>[r.label,r]));
 assert.ok(r.inside.cue&&r.inside.hits.length===1&&r.inside.hits.at(-1)[0]>r.inside.recovery);
 assert.ok(r['edge-in'].loss>0);assert.equal(r['edge-out'].loss,0);
 assert.ok(r['moves-leaving-acquisition'].loss>0);assert.equal(r['moves-into-acquisition'].loss,0);assert.ok(r['forward-fallback'].loss>0);
 assert.equal(r['independent-protection'].loss,0);
 assert.equal(r.inside.recovery,78); assert.equal(r.inside.hits[0][0],81);
 assert.deepEqual(r.inside.late.map(([t,pstate,x,active,tail])=>[t,active,tail]),[[78,false,true],[79,false,true],[80,false,true],[81,false,false],[82,false,false]]);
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
 await g.evaluate(()=>{MYLINE=['trump'];sendLine();});
 await new Promise(r=>setTimeout(r,760));await h.evaluate(()=>startRoom());
 const both=(fn,...args)=>Promise.all([h,g].map(p=>p.waitForFunction(fn,{timeout:15000},...args)));
 await both(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='trump');
 for(const [label,x,move] of [['inside-escapes-before-selection',745,'right',true],['outside-enters-before-selection',770,'left',true],['edge',760,null,false],['outside',761,null,false],['fallback-front',830,null,false],['fallback-mirrored',130,null,false],['tower-ellipse-exact',30,null,false],['tower-ellipse-outside-by-depth',30,null,false]]){
  await h.waitForFunction(()=>!G.cine&&G.frame>=(G.cineNext||0),{timeout:10500});
  await h.evaluate((x,label)=>{
   const [e,p]=G.players,y=(GT+GB)/2,ellipse=label.startsWith('tower-ellipse');G.hk=G.hk.filter(o=>o.by!==p||o.kind!=='ttower');
   devRelease(DEV.solo,'right');devRelease(DEV.solo,'left');
   Object.assign(e,{x,y:y+(ellipse?(label.endsWith('exact')?20:21):0),z:0,vx:0,vy:0,vz:0,face:-1,state:'idle',hp:650,maxHp:650,guard:0,inv:0,stun:0,hardStun:0,brk:false,cbD:0,juggle:0,barrier:0,rooted:0,pinUntil:0});
   Object.assign(p,{x:ellipse?930:label==='fallback-mirrored'?840:120,y,z:0,vx:0,vy:0,vz:0,face:label==='fallback-front'?1:-1,state:'idle',hp:650,maxHp:650,inv:0,ultCool:0,meter:ultCost(1,p),dealt:0,dealt0:0});
  },x,label);
  await g.evaluate(()=>{devRelease(DEV.solo,'ult');devPress(DEV.solo,'ult');});
  const ids=await both(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
  assert.equal(await ids[0].jsonValue(),await ids[1].jsonValue());
  await both(()=>!pvpCinematicView()&&G.players[1].state==='ult');

  if(move)await h.evaluate(move=>devPress(DEV.solo,move),move);
  await both(()=>G.hk.some(o=>o.by?.cls==='trump'&&o.kind==='ttower'));
  if(label==='inside-escapes-before-selection'){
    await h.evaluate(()=>{devPress(DEV.solo,'jump');devPress(DEV.solo,'dash');});
    await both(x=>G.players[1].state!=='ult'&&G.players[0].x===x&&G.players[0].z===0&&G.players[0].hp===650,x);
  }

  await both(()=>G.hk.some(o=>o.by?.cls==='trump'&&o.kind==='ttower'&&o.t>=45));
  const result=await Promise.all([h,g].map(p=>p.evaluate(()=>({hp:G.players[0].hp,x:G.players[0].x}))));
  console.log('two-peer',label,JSON.stringify({cue:await ids[0].jsonValue(),result}));
  assert.equal(Number(result[0].hp.toFixed(1)),result[1].hp);
  assert.equal(result[1].hp<650,label==='edge'||label==='inside-escapes-before-selection'||label.startsWith('fallback')||label==='tower-ellipse-exact');
  await h.evaluate(()=>{devRelease(DEV.solo,'right');devRelease(DEV.solo,'left');devRelease(DEV.solo,'jump');devRelease(DEV.solo,'dash');});
 }
 assert.deepEqual(err,[]);
}