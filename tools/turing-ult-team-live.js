'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const pages=[],errors=[],url=process.argv[2]||'http://127.0.0.1:53173/';
  for(let i=0;i<4;i++){
   const p=await(await b.createBrowserContext()).newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url);pages.push(p);
  }
  const [host,...guests]=pages;
  const wait=(p,fn,...args)=>p.waitForFunction(fn,{timeout:18000,polling:50},...args);
  const all=(fn,...args)=>Promise.all(pages.map(p=>wait(p,fn,...args)));
  await host.evaluate(()=>netHost());await wait(host,()=>NET.room&&NET.code);
  const code=await host.evaluate(()=>NET.code);
  const lines=[['turing','ranger','qin'],['odin','wukong','turing'],['turing','einstein','curie'],['tesla','darwin','mbappe']];
  for(let i=0;i<guests.length;i++){
   const p=guests[i];await p.evaluate(c=>netJoin(c),code);await wait(p,()=>NET.hostPeer);
   await p.evaluate(l=>{MYLINE=l;sendLine();},lines[i+1]);await wait(host,n=>G.players.length===n,i+2);
  }
  await host.evaluate(l=>{Object.assign(RULES,{mode:2,fmt:1,time:180,haz:0,can:0,dmg:100,hp:100,en:0});MYLINE=l;sendLine();syncPVP();},lines[0]);
  await wait(host,l=>G.players.every((p,i)=>!i||p.pkRaw?.join()===l[i].join()),lines);await host.evaluate(()=>startRoom());
  await all(()=>G.pvp?.st==='fight'&&G.pvp.teams&&G.players.length===4);
  await host.evaluate(()=>{
   G.pvp.chaos=false;G.truck=null;G.hk=[];
   G.players.forEach((q,i)=>Object.assign(q,{x:[320,30,620,930][i],y:401,z:0,vx:0,vy:0,inv:0,state:'idle',barrier:0,face:1,hp:800,maxHp:800,meter:ultCost(1,q),ultCool:0}));
   const invoke=step,starts=new Map();window.turingTeam={owners:[],feeds:[],drops:[],damage:[],starts:{}};
   const have=new Set(),past=new Set();
   step=function(...args){
    const hp=G.players.map(p=>p.hp);const out=invoke.apply(this,args);
    for(const p of [G.players[0],G.players[2]])if(p.state==='ult'&&!starts.has(p.idx)){
     starts.set(p.idx,G.frame);turingTeam.starts[p.idx]=G.frame;
    }
    const stages=G.turingPoseTapes||[];
    for(const s of stages){
     const who=s.caster.idx;
     if(!have.has(who)){
      have.add(who);
      turingTeam.owners.push([who,...G.players.filter(q=>s.anchors.has(q.uid)).map(q=>q.idx)]);
     }
     for(const q of [G.players[1],G.players[3]]){
      const id=who*10+q.idx;
      if(!s.anchors.has(q.uid)&&!past.has(id)){past.add(id);turingTeam.drops.push([who,q.idx,G.frame-starts.get(who)]);}
     }
    }
    for(const o of G.hk)if(o.kind==='tape'&&!turingTeam.feeds.some(p=>p[0]===o.by.idx))turingTeam.feeds.push([o.by.idx,G.frame-starts.get(o.by.idx),o.b]);
    for(const i of [1,3])if(G.players[i].hp<hp[i])turingTeam.damage.push([G.frame,i,+(hp[i]-G.players[i].hp).toFixed(5)]);
    return out;
   };
  });
  await all(()=>G.players[1].x===30&&G.players[3].x===930);
  await host.evaluate(()=>devPress(DEV.solo,'ult'));
  const cues=await all(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
  assert.equal(new Set(await Promise.all(cues.map(c=>c.jsonValue()))).size,1);
  await all(()=>!pvpCinematicView()&&G.players[0].state==='ult');
  await pages[2].evaluate(()=>devPress(DEV.solo,'ult'));
  await wait(host,()=>G.players[2].state==='ult');
  await pages[2].evaluate(()=>devPress(DEV.solo,'down'));
  await Promise.all([1,3].map(i=>pages[i].evaluate(i=>{
   devPress(DEV.solo,i===1?'right':'left');devPress(DEV.solo,'jump');devPress(DEV.solo,'dash');
  },i)));
  await wait(host,()=>turingTeam.feeds.length===2&&!G.turingPoseTapes?.length);
  const ev=await host.evaluate(()=>({trace:turingTeam,hp:G.players.map(q=>q.hp),casts:[pst(G.players[0]).casts[4],pst(G.players[2]).casts[4]]}));
  assert.deepEqual(ev.trace.owners,[[0,1,3],[2,1,3]]);
  assert.deepEqual(ev.trace.feeds,[[0,42,1],[2,42,-1]]);
  for(const [who,i] of [[0,1],[2,3]])assert.ok(ev.trace.drops.some(([j,k,t])=>j===who&&k===i&&t===61),'early-column release missing');
  assert.equal(ev.hp[0],800);assert.equal(ev.hp[2],800);
  assert.equal(ev.hp[1],800);assert.ok(ev.hp[3]<800);assert.deepEqual(ev.casts,[1,1]);
  await all(hp=>G.players.every((q,i)=>Math.abs(q.hp-hp[i])<=.11),ev.hp);
  await all(()=>G.players[1].x>33&&G.players[3].x<927);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify(ev));
  console.log('PASS actual four clients, two independent tapes, shared eligible opponents only, direction chosen after opening and resumed controls');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
