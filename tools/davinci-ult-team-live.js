'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const pages=[],errors=[],url=process.argv[2]||'http://127.0.0.1:53176/';
  for(let i=0;i<4;i++){
   const p=await(await b.createBrowserContext()).newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url);pages.push(p);
  }
  const [host,...guests]=pages;
  const wait=(p,fn,...args)=>p.waitForFunction(fn,{timeout:18000,polling:'raf'},...args);
  const all=(fn,...args)=>Promise.all(pages.map(p=>wait(p,fn,...args)));
  await host.evaluate(()=>netHost());await wait(host,()=>NET.room&&NET.code);
  const code=await host.evaluate(()=>NET.code);
  const lines=[['davinci','ranger','qin'],['odin','wukong','turing'],['greta','einstein','curie'],['tesla','darwin','mbappe']];
  for(let i=0;i<guests.length;i++){
   const p=guests[i];await p.evaluate(c=>netJoin(c),code);await wait(p,()=>NET.hostPeer);
   await p.evaluate(l=>{MYLINE=l;sendLine();},lines[i+1]);await wait(host,n=>G.players.length===n,i+2);
  }
  await host.evaluate(l=>{Object.assign(RULES,{mode:2,fmt:1,time:180,haz:0,can:0,dmg:100,hp:100,en:0});MYLINE=l;sendLine();syncPVP();},lines[0]);
  await wait(host,l=>G.players.every((p,i)=>!i||p.pkRaw?.join()===l[i].join()),lines);await host.evaluate(()=>startRoom());
  await all(()=>G.pvp?.st==='fight'&&G.pvp.teams&&G.players.length===4);
  await host.evaluate(()=>{
   G.pvp.chaos=false;G.truck=null;G.hk=[];
   G.players.forEach((q,i)=>Object.assign(q,{x:[120,430,340,550][i],y:401,z:0,vx:0,vy:0,inv:0,state:'idle',barrier:0,face:1,
    hp:i===1?1:800,maxHp:800,meter:ultCost(1,q),ultCool:0}));
   const invoke=step,[a,primary,ally,backup]=G.players;let cast=null;const seen=new Set();
   window.dvTeam={opening:null,warnings:[],whiffs:[],writes:[],at:null,eligibleAfterFirst:null,moved:null};
   step=function(...args){

    const hp=G.players.map(q=>q.hp),out=invoke.apply(this,args);
    if(cast===null&&a.state==='ult')cast=G.frame;if(cast===null)return out;
    const at=G.frame-cast,s=G.davinciPoseSeats?.find(q=>q.caster===a);
    dvTeam.at=at;
    if(!dvTeam.opening&&s)dvTeam.opening=G.players.filter(q=>s.anchors.has(q.uid)).map(q=>q.idx);
    if(at===60)dvTeam.eligibleAfterFirst=G.players.filter(q=>s?.anchors.has(q.uid)).map(q=>q.idx);
    if(backup.x>553&&dvTeam.moved===null)dvTeam.moved=[at,backup.x,backup.y,backup.state];
    for(const o of G.hk)if(o.kind==='supper'&&o.by===a&&!seen.has(o)){
     seen.add(o);if(o.b===2)dvTeam.warnings.push([at,o.r,o.x,o.y]);if(o.b===3)dvTeam.whiffs.push([at,o.r]);
    }
    G.players.forEach((q,i)=>{if(q.hp<hp[i])dvTeam.writes.push([at,i,q.hp]);});
    return out;
   };
  });
  await all(()=>G.players[0].x===120&&G.players[3].x===550);
  await host.evaluate(()=>devPress(DEV.solo,'ult'));
  const cues=await all(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
  assert.equal(new Set(await Promise.all(cues.map(c=>c.jsonValue()))).size,1);
  await wait(pages[3],()=>G.hk.some(o=>o.kind==='supper'&&o.by?.idx===0&&o.b===2&&o.r===1&&o.x===550));
  await pages[3].evaluate(()=>{devPress(DEV.solo,'right');devPress(DEV.solo,'down');devPress(DEV.solo,'dash');});
  await wait(host,()=>dvTeam.at>=83);
  const ev=await host.evaluate(()=>({trace:dvTeam,hp:G.players.map(q=>q.hp),casterCooldown:G.players[0].ultCool}));
  console.log(JSON.stringify(ev));
  assert.deepEqual(ev.trace.opening,[1,3]);assert.deepEqual(ev.trace.eligibleAfterFirst,[1]);
  assert.deepEqual(ev.trace.warnings.slice(0,2),[[43,0,430,401],[62,1,550,401]]);
  assert.ok(ev.trace.whiffs.some(r=>r[0]===80&&r[1]===1));
  assert.ok(ev.trace.moved&&ev.trace.moved[0]>62&&ev.trace.moved[0]<80);
  assert.deepEqual(ev.trace.writes.map(r=>r.slice(0,2)),[[61,1]]);assert.ok(ev.casterCooldown>0);
  await all(()=>G.players[2].hp===800&&G.players[3].hp===800);
  assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
