'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const pages=[],errors=[],url=process.argv[2]||'http://127.0.0.1:53175/';
  for(let i=0;i<4;i++){
   const p=await(await b.createBrowserContext()).newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url);pages.push(p);
  }
  const [host,...guests]=pages;
  const wait=(p,fn,...args)=>p.waitForFunction(fn,{timeout:18000,polling:50},...args);
  const all=(fn,...args)=>Promise.all(pages.map(p=>wait(p,fn,...args)));
  await host.evaluate(()=>netHost());await wait(host,()=>NET.room&&NET.code);
  const code=await host.evaluate(()=>NET.code);
  const lines=[['yuan','ranger','qin'],['odin','wukong','turing'],['gates','einstein','curie'],['tesla','darwin','mbappe']];
  for(let i=0;i<guests.length;i++){
   const p=guests[i];await p.evaluate(c=>netJoin(c),code);await wait(p,()=>NET.hostPeer);
   await p.evaluate(l=>{MYLINE=l;sendLine();},lines[i+1]);await wait(host,n=>G.players.length===n,i+2);
  }
  await host.evaluate(l=>{Object.assign(RULES,{mode:2,fmt:1,time:180,haz:0,can:0,dmg:100,hp:100,en:0});MYLINE=l;sendLine();syncPVP();},lines[0]);
  await wait(host,l=>G.players.every((p,i)=>!i||p.pkRaw?.join()===l[i].join()),lines);await host.evaluate(()=>startRoom());
  await all(()=>G.pvp?.st==='fight'&&G.pvp.teams&&G.players.length===4);
  await host.evaluate(()=>{
   G.pvp.chaos=false;G.truck=null;G.hk=[];
   G.players.forEach((q,i)=>Object.assign(q,{x:[120,280,120,800][i],y:416,z:0,vx:0,vy:0,inv:0,state:'idle',barrier:0,face:1,
    hp:i===2?600:800,maxHp:800,meter:ultCost(1,q),ultCool:0}));
   const invoke=step,a=G.players[0];let cast=null;window.yuanTeam={opening:null,release:null,prior:null,writes:[],heals:[],field:null,castsAt:null,outsiderAtLast:null};
   step=function(...args){
    const hp=G.players.map(p=>p.hp),out=invoke.apply(this,args);
    if(cast===null&&a.state==='ult')cast=G.frame;if(cast===null)return out;
    const at=G.frame-cast,f=G.hk.find(o=>o.kind==='fields'&&o.by===a),s=G.yuanPoseFields?.find(s=>s.caster===a);
    if(!yuanTeam.opening&&s)yuanTeam.opening=G.players.filter(q=>s.anchors.has(q.uid)).map(q=>q.idx);
    const e=G.players[1];
    if(s?.anchors.has(e.uid))yuanTeam.prior=[at,e.x,e.y,e.z];
    else if(yuanTeam.prior&&!yuanTeam.release)yuanTeam.release=[at,e.x,e.y,e.z];
    for(const i of [1,3])if(G.players[i].hp<hp[i])yuanTeam.writes.push([at,i,G.players[i].hp]);
    if(f&&f.t%30===0&&G.players[2].hp>hp[2])yuanTeam.heals.push([at,+(G.players[2].hp-hp[2]).toFixed(6)]);
    if(f&&!yuanTeam.field)yuanTeam.field=[at,f.x,f.y,f.b,a.x];
    if(at===79&&!yuanTeam.castsAt)yuanTeam.castsAt=[a.state,a.x];
    if(at===171&&yuanTeam.outsiderAtLast===null)yuanTeam.outsiderAtLast=G.players[3].x;
    return out;
   };
  });
  await all(()=>G.players[0].x===120&&G.players[1].x===280&&G.players[3].x===800);
  await host.evaluate(()=>devPress(DEV.solo,'ult'));
  const cues=await all(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
  assert.equal(new Set(await Promise.all(cues.map(c=>c.jsonValue()))).size,1);
  await all(()=>!pvpCinematicView()&&G.players[0].state==='ult');
  await pages[2].evaluate(()=>devPress(DEV.solo,'gale'));
  await all(()=>G.players[0].x===450&&G.hk.some(o=>o.kind==='window'&&o.by?.idx===2&&o.b===2));
  await Promise.all([0,1,3].map(i=>pages[i].evaluate(i=>{
   devPress(DEV.solo,i===3?'left':'right');if(i===1){devPress(DEV.solo,'jump');devPress(DEV.solo,'dash');}
  },i)));
  await all(()=>G.hk.some(o=>o.kind==='fields'&&o.by?.idx===0&&o.x===120&&o.y===416));
  await wait(host,()=>yuanTeam.outsiderAtLast!==null&&yuanTeam.heals.length>=5);
  const ev=await host.evaluate(()=>({trace:yuanTeam,enemyHP:[G.players[1].hp,G.players[3].hp],allyHP:G.players[2].hp,casts:pst(G.players[0]).casts[4]}));
  assert.deepEqual(ev.trace.opening,[1]);assert.deepEqual(ev.trace.field,[42,120,416,1,450]);
  assert.deepEqual(ev.trace.release,[123,280,416,0]);assert.deepEqual(ev.trace.prior,[122,280,416,0]);
  assert.equal(ev.trace.castsAt[0],'walk');assert.ok(ev.trace.castsAt[1]>450);
  assert.deepEqual(ev.trace.writes.map(r=>r.slice(0,2)),[[123,1]]);
  assert.deepEqual(ev.trace.heals.slice(0,5).map(([at])=>at),[71,101,131,161,191]);
  assert.ok(ev.enemyHP[0]<800);assert.equal(ev.enemyHP[1],800);assert.ok(ev.trace.outsiderAtLast<760);assert.equal(ev.casts,1);
  await all(hp=>Math.abs(G.players[1].hp-hp[0])<=.11&&G.players[3].hp===hp[1],ev.enemyHP);
  await all(()=>G.players[1].x>285);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify(ev));
  console.log('PASS real late allied portal moves Yuan, not committed field; one original eligible victim, no recapture, untouched healing cadence');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
