'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
const browser=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const p=await browser.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
 await p.goto(process.argv[2]||'http://127.0.0.1:53171/');
 const rows=await p.evaluate(()=>{
 const rows=[];
 for(const [label,pvp,x,tx,dy,late,inv] of [['near',true,120,250,0,0,0],['far-front',true,120,880,0,0,0],['rear-outside',true,800,150,0,0,0],['rear-edge',true,800,190,0,0,0],['rear-just-out',true,800,189,0,0,0],['rear-entry',true,800,150,0,330,0],['native-protection',true,120,250,0,0,350],['PvE',false,120,650,0,0,0],['expiring-protection',true,320,460,0,0,101],['far-protection-expiry',true,320,620,0,0,101]]){
  toTitle();startTraining('ronaldo',pvp);
  const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
  G.truck=null;G.wipe=0;
  Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
  Object.assign(p,{x,y,z:0,face:1,inv:0,state:'idle',hp:650,maxHp:650,meter:ultCost(1,p),ultCool:0});
  Object.assign(e,{x:tx,y:y+dy,z:0,face:-1,inv,state:pvp?'idle':'move',hp:650,maxHp:650,rooted:0,pinUntil:0});
  p.buf.ult=5;let cast=null,cue=false,recovery=null,held=0;
  const releases=new Map(),hits=[];let lastHeld=null,settled=null;
  for(let f=0;f<290;f++){
   Object.assign(e,{x:late&&cast!==null&&G.frame-cast>=55?late:tx,y:y+dy,vx:0,vy:0,vz:0});
   const hp=e.hp;step();cue||=!!pvpCinematicView();
   const anchored=!!(G.ultStage?.anchors.has(e.uid)||G.ronaldoUltTails?.some(s=>s.anchors.has(e.uid)));if(anchored)held++;
   if(cast===null&&p.state==='ult')cast=G.frame;
   if(cast===null)continue;
   const at=G.frame-cast;
   if(anchored)lastHeld=at;if(lastHeld!==null&&!anchored&&settled===null)settled=at;
   if(recovery===null&&p.state!=='ult')recovery=at;
   for(const o of G.hk)if(o.by===p&&o.kind==='kball'&&o.r>0&&!releases.has(o.r))releases.set(o.r,at);
   if(e.hp<hp)hits.push([at,Number((hp-e.hp).toFixed(5))]);
  }
  rows.push({label,cue,held,recovery,releases:[...releases],hits,lastHeld,settled,loss:650-e.hp});
 }
 return rows;
 });
 for(const r of rows)console.log(JSON.stringify(r));
 const r=Object.fromEntries(rows.map(r=>[r.label,r]));
 assert.ok(r.near.cue&&r.near.releases.length===6&&r.near.loss>0);
 assert.deepEqual(r.near.releases.map(([,f])=>f),[42,49,56,63,70,77]);
 assert.equal(r['rear-outside'].loss,0);
 assert.equal(r['rear-entry'].loss,0);assert.equal(r['rear-edge'].settled,116);assert.equal(r['far-front'].settled,122);
 assert.equal(r['expiring-protection'].settled,124);assert.equal(r['far-protection-expiry'].settled,121);assert.ok(r['expiring-protection'].loss>0&&r['far-protection-expiry'].loss>0);
 assert.equal(r['native-protection'].loss,0);
 assert.ok(!r.PvE.cue&&r.PvE.loss>0);
 if(process.argv.includes('--online'))await online(browser,process.argv[2]||'http://127.0.0.1:53171/');
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function online(b,url){
 const h=await(await b.createBrowserContext()).newPage(),g=await(await b.createBrowserContext()).newPage(),err=[];
 for(const p of [h,g]){p.on('pageerror',e=>err.push(e.message));await p.goto(url);await p.keyboard.press('Enter');}
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
 await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:17000});
 await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(()=>{MYLINE=['ronaldo'];sendLine();});
 await new Promise(r=>setTimeout(r,760));await h.evaluate(()=>startRoom());
 const both=(fn,...args)=>Promise.all([h,g].map(p=>p.waitForFunction(fn,{timeout:14000},...args)));
 await both(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='ronaldo');
 for(const [label,x,move] of [['inside-moves-out',200,'left'],['edge',190,null],['outside',189,null],['late-entry',150,'right'],['rear-caster-turn',110,null],['mirror-caster-turn',850,null],['front-committed-turn',880,null],['expiry-case',460,null]]){
  await h.waitForFunction(()=>!G.ultStage&&!G.cine&&G.frame>=(G.cineNext||0),{timeout:10500});
  await h.evaluate((x,label)=>{
   const [e,p]=G.players,y=(GT+GB)/2;
   G.hk=[];
   for(const k of ['right','left'])devRelease(DEV.solo,k);
   Object.assign(e,{x,y,z:0,vx:0,vy:0,vz:0,face:1,state:'idle',hp:650,maxHp:650,guard:0,inv:label==='expiry-case'?101:0,stun:0,hardStun:0,brk:false,cbD:0,juggle:0,barrier:0,rooted:0,pinUntil:0});
   const px=label==='rear-caster-turn'?760:label==='mirror-caster-turn'?200:label==='front-committed-turn'?120:label==='expiry-case'?320:800;
   Object.assign(p,{x:px,y,z:0,vx:0,vy:0,vz:0,face:label==='mirror-caster-turn'?-1:1,state:'idle',hp:650,maxHp:650,inv:0,ultCool:0,meter:ultCost(1,p)});
  },x,label);
  await g.evaluate(()=>{devRelease(DEV.solo,'ult');devPress(DEV.solo,'ult');});
  const ids=await both(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
  assert.equal(await ids[0].jsonValue(),await ids[1].jsonValue());
  await both(()=>!pvpCinematicView()&&G.players[1].state==='ult');
  if(label==='inside-moves-out'){
   await h.evaluate(()=>{devPress(DEV.solo,'jump');devPress(DEV.solo,'dash');});
  }
  if(label==='late-entry')await both(()=>G.players[1].state==='ult'&&G.players[1].t>=52);
  if(move)await h.evaluate(move=>devPress(DEV.solo,move),move);
  if(move==='right')await h.waitForFunction(()=>G.players[0].x>235,{timeout:6500}).then(()=>h.evaluate(()=>devRelease(DEV.solo,'right')));
  if(label==='inside-moves-out')await both(x=>G.players[1].t>=70&&G.players[0].x===x&&G.players[0].z===0,x);
  if(label.includes('turn')){
   await both(()=>G.players[1].state!=='ult');
   await g.evaluate(label=>devPress(DEV.solo,label==='mirror-caster-turn'?'right':'left'),label);
   const dir=label==='mirror-caster-turn'?1:-1;await both(dir=>G.players[1].face===dir,dir);
  }
  await both(()=>G.players[1].state!=='ult');
  await h.waitForFunction(()=>!G.hk.some(o=>o.by?.cls==='ronaldo'&&o.kind==='kball'&&o.r>0),{timeout:9500});
  await new Promise(r=>setTimeout(r,350));
  const actual=await Promise.all([h,g].map(p=>p.evaluate(()=>({hp:G.players[0].hp,x:G.players[0].x}))));
  console.log('two-peer',label,JSON.stringify({cue:await ids[0].jsonValue(),actual}));
  assert.equal(Number(actual[0].hp.toFixed(1)),actual[1].hp);
  assert.equal(actual[1].hp<650,['edge','inside-moves-out','front-committed-turn','expiry-case'].includes(label));
  if(label==='inside-moves-out')assert.ok(actual[0].x<190);
  await h.evaluate(()=>{for(const k of ['right','left','jump','dash'])devRelease(DEV.solo,k);});
  await g.evaluate(()=>{for(const k of ['right','left'])devRelease(DEV.solo,k);});
 }
 assert.deepEqual(err,[]);
}
