'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const pages=[],errors=[],url=process.argv[2]||'http://127.0.0.1:53341/';
  for(let i=0;i<4;i++){
   const p=await(await b.createBrowserContext()).newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url);pages.push(p);
   await p.evaluate(()=>{
    window.jobsLiveRing=[];const original=vfxRangeOval;
    vfxRangeOval=function(x,y,rx,ry,c,a){
     if(c==='#a9d7e6')window.jobsLiveRing.push([x,y,rx,ry]);
     return original.apply(this,arguments);
    };
   });
  }
  const [host,...guests]=pages;
  const wait=(p,fn,...args)=>p.waitForFunction(fn,{timeout:18000,polling:'raf'},...args);
  const all=(fn,...args)=>Promise.all(pages.map(p=>wait(p,fn,...args)));
  await host.evaluate(()=>netHost());await wait(host,()=>NET.room&&NET.code);
  const code=await host.evaluate(()=>NET.code);
  const lines=[['jobs','ranger','qin'],['odin','wukong','turing'],['gates','einstein','curie'],['tesla','darwin','mbappe']];
  for(let i=0;i<guests.length;i++){
   const p=guests[i];await p.evaluate(c=>netJoin(c),code);await wait(p,()=>NET.hostPeer);
   await p.evaluate(l=>{MYLINE=l;sendLine();},lines[i+1]);await wait(host,n=>G.players.length===n,i+2);
  }
  await host.evaluate(l=>{Object.assign(RULES,{mode:2,fmt:1,time:180,haz:0,can:0,dmg:100,hp:100,en:0});MYLINE=l;sendLine();syncPVP();},lines[0]);
  await wait(host,l=>G.players.every((p,i)=>!i||p.pkRaw?.join()===l[i].join()),lines);await host.evaluate(()=>startRoom());
  await all(()=>G.pvp?.st==='fight'&&G.pvp.teams&&G.players.length===4);
  await host.evaluate(()=>{
   G.pvp.chaos=false;G.truck=null;G.hk=[];
   G.players.forEach((q,i)=>Object.assign(q,{x:[120,700,120,850][i],y:416,z:0,vx:0,vy:0,inv:0,state:'idle',barrier:0,face:1,
    hp:800,maxHp:800,meter:ultCost(1,q),ultCool:0}));
   const original=step,[a,e,ally,away]=G.players;let cast=null;
   const log=window.jobsTeam={opening:null,writes:[],reveals:[],t:null,recovery:null,prior:null,outsideAtSecond:null};
   const seen=new Set();
   step=function(...args){
    const hp=G.players.map(q=>q.hp),ret=original.apply(this,args);
    if(cast===null&&a.state==='ult')cast=G.frame;if(cast===null)return ret;
    const at=G.frame-cast,s=G.ultStage;
    log.t=at;
    if(!log.opening&&s?.caster===a)log.opening=G.players.filter(q=>s.anchors.has(q.uid)).map(q=>q.idx);
    if(s?.caster===a&&s.anchors.has(e.uid))log.prior=[at,e.x,e.y,e.z];
    if(log.recovery===null&&a.state!=='ult')log.recovery=at;
    G.players.forEach((q,i)=>{if(q.hp<hp[i])log.writes.push([at,i,q.hp]);});
    for(const o of G.hk)if(o.by===a&&o.kind==='jb-product'&&!seen.has(o)){seen.add(o);log.reveals.push([at,o.a,o.x,o.y,a.x,a.y]);}
    if(at===183)log.outsideAtSecond=Math.hypot(away.x-a.x,1.6*(away.y-a.y));
    return ret;
   };
  });
  await all(()=>G.players[0].x===120&&G.players[1].x===700&&G.players[3].x===850);
  await host.evaluate(()=>devPress(DEV.solo,'ult'));
  const cues=await all(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
  assert.equal(new Set(await Promise.all(cues.map(c=>c.jsonValue()))).size,1);
  await wait(host,()=>jobsTeam.t>=80);
  await all(()=>window.jobsLiveRing.some(r=>r[0]===120&&r[1]===416));
  await pages[2].evaluate(()=>devPress(DEV.solo,'gale'));
  await all(()=>G.players[0].x===450&&G.hk.some(o=>o.kind==='window'&&o.by?.idx===2&&o.b===2));
  await all(()=>window.jobsLiveRing.some(r=>r[0]===450&&r[2]===640&&r[3]===400));
  await wait(host,()=>jobsTeam.t>=185);
  const result=await host.evaluate(()=>({log:jobsTeam,hp:G.players.map(q=>q.hp)}));
  console.log(JSON.stringify(result));
  assert.deepEqual(result.log.opening,[1]);assert.deepEqual(result.log.prior,[41,700,416,0]);
  assert.equal(result.log.recovery,78);
  assert.deepEqual(result.log.reveals,[[42,1,120,416,120,416],[183,2,450,416,450,416]]);
  assert.deepEqual(result.log.writes.map(x=>x.slice(0,2)),[[42,1],[183,1]]);
  assert.ok(result.log.outsideAtSecond<640);
  assert.equal(result.hp[2],800);assert.equal(result.hp[3],800);
  await all(hp=>hp.every((v,i)=>Math.abs(G.players[i].hp-v)<=.11),result.hp);
  assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
