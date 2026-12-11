'use strict';
const assert=require('node:assert/strict'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53871/';assert.equal(new URL(url).hostname,'127.0.0.1');
(async()=>{const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});try{
 const h=await (await b.createBrowserContext()).newPage(),g=await (await b.createBrowserContext()).newPage(),err=[];
 const both=async(fn,...args)=>Promise.all([h,g].map(p=>p.waitForFunction(fn,{timeout:12000},...args)));
 for(const p of [h,g]){
  p.on('pageerror',e=>err.push(e.message));await p.setRequestInterception(true);
  p.on('request',r=>r.url().startsWith('http://127.0.0.1:')||r.url().startsWith('data:')?r.continue():r.abort());
  await p.goto(url,{waitUntil:'load'});await p.keyboard.press('Enter');
 }
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.code&&NET.room,{timeout:12000});
 await g.evaluate(c=>netJoin(c),await h.evaluate(()=>NET.code));
 await g.waitForFunction(()=>!!NET.hostPeer,{timeout:15000});
 await h.evaluate(()=>{MYLINE=['jobs'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(()=>{MYLINE=['ranger'];sendLine();});
 await new Promise(r=>setTimeout(r,850));await h.evaluate(()=>startRoom());
 await both(()=>G.pvp?.st==='fight'&&G.players[0]?.cls==='jobs'&&G.players[1]?.cls==='ranger');
 await h.evaluate(()=>{
  const real=hitPvP;window.jbTest=[];
  hitPvP=function(q,a,dir){
   const before=q.hp,ward=G.hk.some(o=>o.kind==='rdf'&&o.by===q&&o.r===1&&o.b===1);
   const owner=a.by===undefined?ME:a.by;
   const result=real(q,a,dir);
   if(q.cls==='jobs'&&owner===G.players[1]&&q.hp<before)jbTest.push({id:a.id||owner.atk?.id,owner:owner.cls,raw:a.dmg,hp:q.hp,loss:before-q.hp,ward,frame:G.frame});
   return result;
  };
 });
 const align=async()=>h.evaluate(()=>{const y=(GT+GB)/2;G.hitstop=0;G.slow=0;G.proj=[];G.truck=null;G.pvp.chaos=false;
   for(const [j,p] of G.players.entries())Object.assign(p,{x:j?476:432,y,z:0,face:j?-1:1,vx:0,vy:0,vz:0,hp:650,maxHp:650,meter:0,inv:0,guard:0,hardStun:0,t:0,state:'idle',atk:null,chain:0,stun:0,buf:{},hitMap:new Map(),running:false,barrier:0,comboDmg:0,rooted:0});
 });
 const settle=async()=>{await new Promise(r=>setTimeout(r,420));};
 await align();await settle();
 const attack=async()=>{
  const cut=await h.evaluate(()=>jbTest.length);
  await g.keyboard.press('KeyJ');
  await h.waitForFunction(i=>jbTest.length>i,{timeout:9000},cut);
  const event=await h.evaluate(i=>jbTest[i],cut);
  await g.waitForFunction(hp=>G.players[0].hp===displayHp(hp),{timeout:9000},event.hp);
  return event;
 };
 const normal=await attack();
 await align();await settle();
 await h.keyboard.press('KeyR');
 await both(()=>G.hk.some(o=>o.kind==='rdf'&&o.by?.cls==='jobs'&&o.r===1&&o.b===1));
 const reduced=await attack();await both(()=>G.hk.some(o=>o.kind==='jb-refraction'&&o.by?.cls==='jobs')&&!G.hk.some(o=>o.kind==='rdf'&&o.b===1));
 await align();await settle();
 const next=await attack();const host=await h.evaluate(()=>displayHp(G.players[0].hp)),guest=await g.evaluate(()=>G.players[0].hp);
 console.log(JSON.stringify({normal,reduced,next,host,guest}));
 assert.deepEqual([normal.owner,reduced.owner,next.owner],['ranger','ranger','ranger']);
 assert.equal(normal.raw,reduced.raw);assert.equal(normal.raw,next.raw);
 assert.deepEqual([normal.ward,reduced.ward,next.ward],[false,true,false]);
 assert.ok(Math.abs(reduced.loss/normal.loss-.7)<.001);assert.equal(normal.loss,next.loss);
 assert.equal(host,guest);assert.deepEqual(err,[]);
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
