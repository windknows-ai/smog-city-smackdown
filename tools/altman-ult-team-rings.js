'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const pages=[],errors=[],url=process.argv[2]||'http://127.0.0.1:53345/',outer=process.argv.includes('--outer');
  for(let i=0;i<4;i++){
   const p=await(await b.createBrowserContext()).newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url);pages.push(p);
   await p.evaluate(()=>{
    window.testAltRings=[];const draw=vfxRangeOval;
    vfxRangeOval=function(x,y,rx,ry,c,a){
     if(['#9de1c7','#98bccf','#f5dfa7'].includes(c)&&[150,181,212].includes(rx)&&!window.testAltRings.some(q=>q[2]===rx))window.testAltRings.push([x,y,rx,ry]);
     return draw.apply(this,arguments);
    };
   });
  }
  const [host,...guests]=pages;
  const wait=(p,fn,...args)=>p.waitForFunction(fn,{timeout:18000,polling:'raf'},...args);
  const all=(fn,...args)=>Promise.all(pages.map(p=>wait(p,fn,...args)));
  await host.evaluate(()=>netHost());await wait(host,()=>NET.room&&NET.code);
  const code=await host.evaluate(()=>NET.code);
  const lines=[['altman','ranger','qin'],['odin','wukong','turing'],['gates','einstein','curie'],['tesla','darwin','mbappe']];
  for(let i=0;i<guests.length;i++){
   const p=guests[i];await p.evaluate(c=>netJoin(c),code);await wait(p,()=>NET.hostPeer);
   await p.evaluate(l=>{MYLINE=l;sendLine();},lines[i+1]);await wait(host,n=>G.players.length===n,i+2);
  }
  await host.evaluate(l=>{Object.assign(RULES,{mode:2,fmt:1,time:180,haz:0,can:0,dmg:100,hp:100,en:0});MYLINE=l;sendLine();syncPVP();},lines[0]);
  await wait(host,l=>G.players.every((p,i)=>!i||p.pkRaw?.join()===l[i].join()),lines);await host.evaluate(()=>startRoom());
  await all(()=>G.pvp?.st==='fight'&&G.pvp.teams&&G.players.length===4);
  await host.evaluate(x=>{
   G.pvp.chaos=false;G.truck=null;G.hk=[];
   G.players.forEach((q,i)=>Object.assign(q,{x:[230,420,230,x][i],y:401,z:0,vx:0,vy:0,inv:0,state:'idle',barrier:0,face:1,
    hp:800,maxHp:800,meter:ultCost(1,q),ultCool:0}));
   const old=step,[p,inner,gate,wide]=G.players;let start=null;const seen=new Set();
   const log=window.altTeam={time:null,inner:null,union:null,held:null,release:null,recover:null,writes:[],rings:[],positions:{}};
   step=function(...args){
    const hp=G.players.map(q=>q.hp),ret=old.apply(this,args);
    if(start===null&&p.state==='ult')start=G.frame;if(start===null)return ret;
    const t=G.frame-start,s=G.altmanPosePulses?.find(q=>q.caster===p);
    log.time=t;
    if(!log.inner&&s){
     log.inner=G.players.filter(q=>s.anchors.has(q.uid)).map(q=>q.idx);
     log.union=G.players.filter(q=>s.origin.eligible.has(q.uid)).map(q=>q.idx);
    }
    if(s?.anchors.has(inner.uid))log.held=[t,inner.x,inner.y,inner.z];
    else if(log.held&&log.release===null)log.release=t;
    if(log.recover===null&&p.state!=='ult')log.recover=t;
    G.players.forEach((q,i)=>{if(q.hp<hp[i])log.writes.push([t,i,q.hp]);});
    for(const f of G.hk)if(f.by===p&&f.kind==='new-grid'&&f.a>=41&&f.a<=43&&!seen.has(f)){
     seen.add(f);log.rings.push([t,f.x,f.y,f.r,p.x]);
    }
    if([72,131,190].includes(t))log.positions[t]=[inner.x,wide.x];
    return ret;
   };
  },outer?540:564);
  await all(x=>G.players[0].x===230&&G.players[1].x===420&&G.players[3].x===x,outer?540:564);
  await host.evaluate(()=>devPress(DEV.solo,'ult'));
  const cues=await all(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
  assert.equal(new Set(await Promise.all(cues.map(c=>c.jsonValue()))).size,1);
  await all(()=>!pvpCinematicView()&&G.players[0].state==='ult');
  await pages[2].evaluate(()=>devPress(DEV.solo,'gale'));
  await all(()=>G.players[0].x===560&&G.hk.some(o=>o.kind==='window'&&o.by?.idx===2&&o.b===2));
  await pages[3].evaluate(()=>devPress(DEV.solo,'left'));
  await wait(host,()=>G.players[3].x<454);
  await pages[3].evaluate(()=>devRelease(DEV.solo,'left'));
  await wait(host,()=>altTeam.time>=81);
  await pages[1].evaluate(()=>{devPress(DEV.solo,'right');devPress(DEV.solo,'dash');});
  await wait(host,()=>altTeam.time>=195);
  const result=await host.evaluate(()=>({trace:altTeam,hp:G.players.map(q=>q.hp)}));
  await all(()=>[150,181,212].every(r=>window.testAltRings.some(q=>q[0]===340&&q[1]===401&&q[2]===r)));
  console.log(JSON.stringify({outer,result}));
  const t=result.trace;
  assert.deepEqual(t.inner,[1]);assert.deepEqual(t.union,outer?[1,3]:[1]);
  assert.deepEqual(t.held,[71,420,401,0]);assert.equal(t.release,72);assert.equal(t.recover,78);
  assert.deepEqual(t.rings,[[42,340,401,134,560],[42,340,401,165,560],[42,340,401,196,560]]);
  assert.ok(t.positions[72][1]<490&&t.positions[131][0]>521&&t.positions[190][0]>552);
  assert.deepEqual(t.writes.filter(c=>c[1]!==3).map(c=>c.slice(0,2)),[[72,1]]);
  const wide=t.writes.filter(c=>c[1]===3).map(c=>c[0]);
  if(outer)assert.equal(wide[0],131);else assert.deepEqual(wide,[]);
  assert.equal(result.hp[2],800);
  await all(hp=>hp.every((v,i)=>Math.abs(G.players[i].hp-v)<=.11),result.hp);
  assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
