'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const pages=[],errors=[];
  for(let i=0;i<4;i++){
   const page=await(await b.createBrowserContext()).newPage();page.on('pageerror',e=>errors.push(e.message));pages.push(page);
   await page.goto(process.argv[2]||'http://127.0.0.1:53171/');
  }
  const [host,...guests]=pages;
  const wait=(page,fn,...args)=>page.waitForFunction(fn,{timeout:16000,polling:50},...args);
  const all=(fn,...args)=>Promise.all(pages.map(page=>wait(page,fn,...args)));
  await host.evaluate(()=>netHost());await wait(host,()=>NET.room&&NET.code);
  const code=await host.evaluate(()=>NET.code);
  const lines=[['gates','ranger','qin'],['odin','wukong','turing'],['gates','einstein','curie'],['tesla','darwin','mbappe']];
  for(let i=0;i<guests.length;i++){
   const guest=guests[i],line=lines[i+1];
   await guest.evaluate(c=>netJoin(c),code);await wait(guest,()=>NET.hostPeer);
   await guest.evaluate(line=>{MYLINE=line;sendLine();},line);
   await wait(host,n=>G.players.length===n,i+2);
  }
  await host.evaluate(line=>{
   Object.assign(RULES,{mode:2,fmt:1,time:180,haz:0,can:0,dmg:100,hp:100,en:0});
   MYLINE=line;sendLine();syncPVP();
  },lines[0]);
  await wait(host,line=>G.players.length===4&&G.players.every((p,i)=>i===0||p.pkRaw?.join()===line[i].join()),lines);
  await host.evaluate(()=>startRoom());
  await all(()=>G.pvp?.st==='fight'&&G.pvp.teams&&G.players.length===4);
  const owners=await host.evaluate(()=>G.players.map(p=>[p.idx,p.cls,pside(p)]));
  assert.deepEqual(owners,[[0,'gates',0],[1,'odin',1],[2,'gates',0],[3,'tesla',1]]);
  await host.evaluate(()=>{
   const y=416;G.hk=[];
   G.pvp.chaos=false;G.truck=null;
   G.players.forEach((p,i)=>Object.assign(p,{x:[320,180,320,620][i],y,z:0,vx:0,vy:0,inv:0,state:'idle',barrier:0,face:1,hp:800,maxHp:800}));
   const caster=G.players[0];caster.meter=ultCost(1,caster);caster.ultCool=0;
   const invoke=step;let cast=null;window.gateFrames=[];
   step=function(...args){
    const out=invoke.apply(this,args);
    if(cast===null&&caster.state==='ult')cast=G.frame;
    const at=cast===null?null:G.frame-cast;
    if([78,79,94,95,96].includes(at)&&!gateFrames.some(f=>f.at===at)){
     gateFrames.push({at,tail:!!G.gatesUltTail,s:caster.state,sites:G.hk.filter(o=>o.kind==='reboot'&&o.by===caster).map(o=>o.x),xyhp:G.players.map(q=>[q.x,q.z,q.hp])});
    }
    return out;
   };
  });
  await all(()=>G.players[0].hp===800&&G.players[1].x===180&&G.players[2].x===320&&G.players[3].x===620);
  await host.evaluate(()=>devPress(DEV.solo,'ult'));
  const ids=await all(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
  assert.equal(new Set(await Promise.all(ids.map(r=>r.jsonValue()))).size,1);
  await all(()=>!pvpCinematicView()&&G.players[0].state==='ult');
  await pages[2].evaluate(()=>devPress(DEV.solo,'gale'));
  await all(()=>G.hk.some(o=>o.kind==='window'&&o.by?.idx===2&&o.b===2)&&G.players[0].x>620);
  await Promise.all(pages.map((p,i)=>p.evaluate(i=>{
   if(i!==2)devPress(DEV.solo,i===3?'left':'right');
   if(i===1){devPress(DEV.solo,'jump');devPress(DEV.solo,'dash');}
  },i)));
  await wait(host,()=>gateFrames.length===5);
  const evidence=await host.evaluate(()=>({trace:gateFrames,hp:G.players.map(p=>p.hp),cast:pst(G.players[0]).casts[4]}));
  const [a,d,pre,h,r]=evidence.trace;
  assert.deepEqual([a.at,a.s,a.tail,d.at,d.tail,h.at,h.tail,r.at,r.tail],[78,'idle',true,79,true,95,false,96,false]);
  assert.ok(d.xyhp[0][0]>a.xyhp[0][0],'caster genuinely moves during tail');
  assert.ok(a.xyhp[0][0]>=645&&h.xyhp[0][0]>660,'ally portal moved caster but not committed field');
  assert.deepEqual(h.sites,[320]);assert.ok(pre.xyhp[3][0]<516,'opening outsider really enters old circle');
  assert.deepEqual(a.xyhp[1],[180,0,800]);assert.deepEqual(d.xyhp[1],[180,0,800]);
  assert.deepEqual(h.xyhp[1].slice(0,2),[180,0]);assert.ok(h.xyhp[1][2]<800);
  assert.equal(h.xyhp[3][2],800);assert.equal(h.xyhp[2][2],800);assert.equal(evidence.cast,1);
  await all(hp=>G.players.every((p,i)=>Math.abs(p.hp-hp[i])<=.11),evidence.hp);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify(evidence));console.log('PASS four real clients: late allied Gates Q physically teleports caster, committed reset stays put, opening loser hit, late entrant and ally unharmed.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
