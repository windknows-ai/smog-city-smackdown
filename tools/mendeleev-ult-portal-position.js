'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const pages=[],errors=[],url=process.argv[2]||'http://127.0.0.1:53343/';
  for(let i=0;i<4;i++){
   const p=await(await b.createBrowserContext()).newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url);pages.push(p);
  }
  const [host,...guests]=pages;
  const wait=(p,fn,...args)=>p.waitForFunction(fn,{timeout:18000,polling:'raf'},...args);
  const all=(fn,...args)=>Promise.all(pages.map(p=>wait(p,fn,...args)));
  await host.evaluate(()=>netHost());await wait(host,()=>NET.room&&NET.code);
  const code=await host.evaluate(()=>NET.code);
  const lines=[['mendeleev','ranger','qin'],['odin','wukong','turing'],['greta','einstein','curie'],['gates','darwin','mbappe']];
  for(let i=0;i<guests.length;i++){
   const p=guests[i];await p.evaluate(c=>netJoin(c),code);await wait(p,()=>NET.hostPeer);
   await p.evaluate(l=>{MYLINE=l;sendLine();},lines[i+1]);await wait(host,n=>G.players.length===n,i+2);
  }
  await host.evaluate(l=>{Object.assign(RULES,{mode:2,fmt:1,time:180,haz:0,can:0,dmg:100,hp:100,en:0});MYLINE=l;sendLine();syncPVP();},lines[0]);
  await wait(host,l=>G.players.every((p,i)=>!i||p.pkRaw?.join()===l[i].join()),lines);await host.evaluate(()=>startRoom());
  await all(()=>G.pvp?.st==='fight'&&G.pvp.teams&&G.players.length===4);
  await host.evaluate(()=>{
   G.pvp.chaos=false;G.truck=null;G.hk=[];
   G.players.forEach((q,i)=>Object.assign(q,{x:[120,430,290,730][i],y:401,z:0,vx:0,vy:0,vz:0,inv:0,state:'idle',barrier:0,face:i===3?-1:1,
    hp:800,maxHp:800,meter:ultCost(1,q),ultCool:0}));
   const [a,e,ally,gates]=G.players,old=step;let start=null;const seen=new Set();
   const log=window.portalDisplacement={at:null,held:[],unlocked:null,transits:[],hit:null,after:null};
   step=function(...args){
    const before=e.hp,ret=old.apply(this,args);
    if(start===null&&a.state==='ult')start=G.frame;if(start===null)return ret;
    const at=log.at=G.frame-start,s=G.mendeleevPoseCells?.find(s=>s.caster===a);
    const port=G.hk.find(o=>o.by===gates&&o.kind==='window'&&o.b===3&&o.tg===e);
    if(port&&!seen.has(port)){seen.add(port);log.transits.push([at,port.x,port.px,e.x,e.y,e.inv,e.barrier]);}
    if(s?.anchors.has(e.uid)&&at>=55)log.held.push([at,e.x,e.y]);
    if(log.held.length&&log.unlocked===null&&!s?.anchors.has(e.uid))log.unlocked=at;
    if(e.hp<before&&!log.hit)log.hit=[at,before-e.hp];
    if(at>=110)log.after=[at,e.x,e.y,e.hp];
    return ret;
   };
  });
  await all(()=>G.players[0].x===120&&G.players[1].x===430&&G.players[3].x===730);
  await host.evaluate(()=>devPress(DEV.solo,'ult'));
  const cues=await all(()=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().id);
  assert.equal(new Set(await Promise.all(cues.map(c=>c.jsonValue()))).size,1);
  await wait(host,()=>portalDisplacement.at>=61);
  await pages[3].evaluate(()=>devPress(DEV.solo,'gale'));
  await all(()=>G.hk.some(o=>o.by?.idx===3&&o.kind==='window'&&o.b===2&&o.x===430));
  await wait(host,()=>portalDisplacement.at>=112&&portalDisplacement.transits.length>=2);
  const evidence=await host.evaluate(()=>portalDisplacement);
  console.log(JSON.stringify(evidence));
  const [first,second]=evidence.transits;
  assert.ok(first[0]<88&&first[1]===430&&first[2]===760);
  assert.deepEqual(first.slice(3),[430,401,10,6],'lock should restore only XYZ, not native shield or invulnerability');
  assert.ok(second[0]>88&&second[1]===430&&second[2]===760&&second[3]===760);
  assert.ok(evidence.after[1]===760);
  await all(()=>Math.abs(G.players[1].x-760)<.55);
  assert.equal(evidence.unlocked,88);
  assert.ok(evidence.hit&&evidence.hit[0]===88);
  assert.ok(evidence.held.every(([,x,y])=>x===430&&y===401),'a real Gates replay moved a player before first-cell resolution');
  assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
