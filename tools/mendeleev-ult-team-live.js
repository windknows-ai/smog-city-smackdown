'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const pages=[],errors=[],url=process.argv[2]||'http://127.0.0.1:53340/';
  for(let i=0;i<4;i++){
   const p=await(await b.createBrowserContext()).newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url);pages.push(p);
  }
  const [host,...guests]=pages;
  const wait=(p,fn,...args)=>p.waitForFunction(fn,{timeout:18000,polling:'raf'},...args);
  const all=(fn,...args)=>Promise.all(pages.map(p=>wait(p,fn,...args)));
  await host.evaluate(()=>netHost());await wait(host,()=>NET.room&&NET.code);
  const code=await host.evaluate(()=>NET.code);
  const lines=[['mendeleev','ranger','qin'],['odin','wukong','turing'],['greta','einstein','curie'],['tesla','darwin','mbappe']];
  for(let i=0;i<guests.length;i++){
   const p=guests[i];await p.evaluate(c=>netJoin(c),code);await wait(p,()=>NET.hostPeer);
   await p.evaluate(l=>{MYLINE=l;sendLine();},lines[i+1]);await wait(host,n=>G.players.length===n,i+2);
  }
  await host.evaluate(l=>{Object.assign(RULES,{mode:2,fmt:1,time:180,haz:0,can:0,dmg:100,hp:100,en:0});MYLINE=l;sendLine();syncPVP();},lines[0]);
  await wait(host,l=>G.players.every((p,i)=>!i||p.pkRaw?.join()===l[i].join()),lines);await host.evaluate(()=>startRoom());
  await all(()=>G.pvp?.st==='fight'&&G.pvp.teams&&G.players.length===4);
  for(const [label,x] of [['exact-splash-edge',838],['outside-then-enters',870]]){
   await wait(host,()=>!G.cine&&!G.mendeleevPoseCells?.length&&G.frame>=(G.cineNext||0));
   await Promise.all([0,3].map(i=>pages[i].evaluate(()=>{for(const k of ['ult','left','right'])devRelease(DEV.solo,k);})));
   await new Promise(r=>setTimeout(r,300));
   await host.evaluate(x=>{
    G.pvp.chaos=false;G.truck=null;G.hk=[];
    G.players.forEach((q,i)=>Object.assign(q,{x:[120,760,777,x][i],y:401,z:0,vx:0,vy:0,vz:0,runHold:0,runPend:0,inv:0,state:'idle',barrier:0,face:1,
     hp:800,maxHp:800,meter:ultCost(1,q),ultCool:0}));
    for(const q of G.players){q.inp.held={};q.running=false;}
    const invoke=step,[a,primary,ally,splash]=G.players;let cast=null;const seen=new Set();
    const log=window.mdTeam={opening:null,warnings:[],writes:[],at:null,prior:null,release:null,splashAtFirst:null,lastX:null,recovery:null};
    step=function(...args){
     const hp=G.players.map(q=>q.hp),out=invoke.apply(this,args);
     if(cast===null&&a.state==='ult')cast=G.frame;if(cast===null)return out;
     const at=G.frame-cast,st=G.mendeleevPoseCells?.find(q=>q.caster===a);
     log.at=at;log.lastX=splash.x;
     if(!log.opening&&st)log.opening=G.players.filter(q=>st.anchors.has(q.uid)).map(q=>q.idx);
     if(st?.anchors.has(splash.uid))log.prior=[at,splash.x,splash.y,splash.z];
     else if(log.prior&&!log.release)log.release=[at,splash.x,splash.y,splash.z];
     if(at===88)log.splashAtFirst=[splash.x,splash.y,splash.z];
     if(log.recovery===null&&a.state!=='ult')log.recovery=at;
     for(const o of G.hk)if(o.kind==='ptable-cell'&&o.by===a&&!seen.has(o)){seen.add(o);log.warnings.push([at,o.a,o.x,o.y]);}
     G.players.forEach((q,i)=>{if(q.hp<hp[i])log.writes.push([at,i,q.hp]);});
     return out;
    };
   },x);
   await all(x=>Math.abs(G.players[0].x-120)<.55&&Math.abs(G.players[3].x-x)<.55,x);
   await host.evaluate(()=>devPress(DEV.solo,'ult'));
   const cues=await all(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
   assert.equal(new Set(await Promise.all(cues.map(c=>c.jsonValue()))).size,1);
   await wait(pages[3],()=>G.hk.some(o=>o.kind==='ptable-cell'&&o.by?.idx===0&&o.a===0&&o.x===760));
   await pages[3].evaluate(k=>devPress(DEV.solo,k),x===838?'right':'left');
   await wait(host,()=>mdTeam.at>=185);
   const ev=await host.evaluate(()=>({trace:mdTeam,hp:G.players.map(q=>q.hp),casterCooldown:G.players[0].ultCool}));
   console.log(label,JSON.stringify(ev));
   assert.equal(ev.trace.recovery,78);assert.equal(ev.trace.warnings[0][2],760);assert.ok(ev.casterCooldown>0);
   assert.ok(ev.trace.writes.some(r=>r[0]===88&&r[1]===1));assert.equal(ev.hp[2],800);
   if(x===838){
    assert.deepEqual(ev.trace.opening,[1,3]);assert.deepEqual(ev.trace.prior,[87,838,401,0]);assert.deepEqual(ev.trace.release,[88,838,401,0]);
    assert.ok(ev.trace.writes.some(r=>r[0]===88&&r[1]===3));
    assert.ok(!ev.trace.writes.some(r=>r[0]===111&&r[1]===3));
   }else{
    assert.deepEqual(ev.trace.opening,[1]);assert.equal(ev.trace.release,null);
    assert.ok(ev.trace.lastX<800);assert.equal(ev.hp[3],800);
   }
   await all(hp=>hp.every((v,i)=>Math.abs(G.players[i].hp-v)<=.11),ev.hp);
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
