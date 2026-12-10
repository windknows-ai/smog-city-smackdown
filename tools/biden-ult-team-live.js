'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const pages=[],errors=[],url=process.argv[2]||'http://127.0.0.1:53174/';
  for(let i=0;i<4;i++){
   const p=await(await b.createBrowserContext()).newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url);pages.push(p);
  }
  const [host,...guests]=pages;
  const wait=(p,fn,...args)=>p.waitForFunction(fn,{timeout:18000,polling:50},...args);
  const all=(fn,...args)=>Promise.all(pages.map(p=>wait(p,fn,...args)));
  await host.evaluate(()=>netHost());await wait(host,()=>NET.room&&NET.code);
  const code=await host.evaluate(()=>NET.code);
  const lines=[['biden','ranger','qin'],['ronaldo','wukong','turing'],['greta','einstein','curie'],['tesla','darwin','mbappe']];
  for(let i=0;i<guests.length;i++){
   const p=guests[i];await p.evaluate(c=>netJoin(c),code);await wait(p,()=>NET.hostPeer);
   await p.evaluate(l=>{MYLINE=l;sendLine();},lines[i+1]);await wait(host,n=>G.players.length===n,i+2);
  }
  await host.evaluate(l=>{Object.assign(RULES,{mode:2,fmt:1,time:180,haz:0,can:0,dmg:100,hp:100,en:0});MYLINE=l;sendLine();syncPVP();},lines[0]);
  await wait(host,l=>G.players.every((p,i)=>!i||p.pkRaw?.join()===l[i].join()),lines);await host.evaluate(()=>startRoom());
  await all(()=>G.pvp?.st==='fight'&&G.pvp.teams&&G.players.length===4);
  await host.evaluate(()=>{
   G.pvp.chaos=false;G.truck=null;G.hk=[];
   G.players.forEach((q,i)=>Object.assign(q,{x:[320,35,600,930][i],y:401,z:0,vx:0,vy:0,inv:i===3?100:0,state:'idle',barrier:0,face:1,hp:800,maxHp:800,meter:ultCost(1,q),ultCool:0}));
   const select=pvpCinematicStart;
   pvpCinematicStart=function(){const started=select();if(started&&G.cine?.slot==='ult'){G.players[3].inv=100;pvpCinematicStart=select;}return started;};
   const invoke=step,a=G.players[0];let cast=null;window.bidenTeam={opening:null,release:{},writes:[],pivots:{},train:null};
   step=function(...args){
    const hp=G.players.map(p=>p.hp),out=invoke.apply(this,args);
    if(cast===null&&a.state==='ult')cast=G.frame;
    if(cast===null)return out;
    const at=G.frame-cast,rail=G.hk.find(o=>o.kind==='hsr'&&o.by===a),s=G.bidenPoseRails?.find(o=>o.caster===a);
    if(!bidenTeam.opening&&s)bidenTeam.opening=G.players.filter(q=>s.anchors.has(q.uid)).map(q=>q.idx);
    for(const i of [1,3]){
     const q=G.players[i];
     if(s?.anchors.has(q.uid))bidenTeam.pivots[i]=[at,q.x,q.y,q.z];
     else if(bidenTeam.pivots[i]&&!bidenTeam.release[i])bidenTeam.release[i]=[at,q.x,q.y,q.z,a.ultTok.used.get(q)||0];
     if(q.hp<hp[i])bidenTeam.writes.push([at,i,rail?.a,q.hp]);
    }
    if(rail)bidenTeam.train=[at,rail.a];
    return out;
   };
  });
  await all(()=>G.players[1].x===35&&G.players[3].x===930);
  await host.evaluate(()=>devPress(DEV.solo,'ult'));
  const cues=await all(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
  assert.equal(new Set(await Promise.all(cues.map(c=>c.jsonValue()))).size,1);
  await all(()=>!pvpCinematicView()&&G.players[0].state==='ult');
  await Promise.all([1,2,3].map(i=>pages[i].evaluate(i=>{
   devPress(DEV.solo,i===3?'left':'right');if(i!==2){devPress(DEV.solo,'jump');devPress(DEV.solo,'dash');}
  },i)));
  await wait(host,()=>bidenTeam.release[1]&&bidenTeam.release[3]&&bidenTeam.train?.[0]>=140);
  const ev=await host.evaluate(()=>({trace:bidenTeam,hp:G.players.map(q=>q.hp),allyX:G.players[2].x,casts:pst(G.players[0]).casts[4]}));
  assert.deepEqual(ev.trace.opening,[1,3]);
  assert.deepEqual(ev.trace.release[1].slice(0,4),[49,35,401,0]);
  assert.equal(ev.trace.release[1][4],24.5);
  assert.ok(ev.trace.release[3][0]>=103&&ev.trace.release[3][0]<=109);
  assert.ok(ev.trace.writes.some(r=>r[1]===3)&&ev.trace.writes.filter(r=>r[1]===3).every(r=>r[2]===-1));
  assert.equal(ev.hp[0],800);assert.equal(ev.hp[2],800);assert.ok(ev.allyX>625);assert.equal(ev.casts,1);
  await all(hp=>G.players.every((q,i)=>Math.abs(q.hp-hp[i])<=.11),ev.hp);
  await all(()=>G.players[1].x>38&&G.players[3].x<927);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify(ev));
  console.log('PASS four real clients: ally excluded and moves, cap ends one hold early, independent protection allows only the real return hit for the other, and inputs recover');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
