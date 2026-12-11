'use strict';
const assert=require('node:assert/strict'),pw=require('puppeteer-core');
const u=process.argv[2]||'http://127.0.0.1:53966/';assert.equal(new URL(u).hostname,'127.0.0.1');
(async()=>{const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});try{
 const [h,g]=await Promise.all([b.createBrowserContext().then(c=>c.newPage()),b.createBrowserContext().then(c=>c.newPage())]),err=[],results=[];
 const both=async(fn,...a)=>Promise.all([h,g].map(p=>p.waitForFunction(fn,{timeout:14000},...a)));
 for(const p of [h,g]){
  p.on('pageerror',e=>err.push(e.message));await p.setRequestInterception(true);
  p.on('request',r=>r.url().startsWith('http://127.0.0.1:')||r.url().startsWith('data:')?r.continue():r.abort());
  await p.goto(u,{waitUntil:'load'});await p.keyboard.press('Enter');
 }
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:12000});
 await g.evaluate(c=>netJoin(c),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>!!NET.hostPeer,{timeout:15000});
 await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});await g.evaluate(()=>{MYLINE=['hawking'];sendLine();});
 await new Promise(r=>setTimeout(r,820));await h.evaluate(()=>startRoom());
 await both(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='hawking');
 await h.evaluate(()=>{
  const real=updatePlayerBody;window.rootTrace=[];
  updatePlayerBody=p=>{
   if(p.idx!==0)return real(p);
   const x=p.x,move=p.inp.held.right,active=p.pinUntil>G.frame;
   const res=real(p);
   if(p.pinUntil>0)rootTrace.push({f:G.frame,left:p.pinUntil-G.frame,pre:x,post:p.x,move:!!move,active,state:p.state});
   return res;
  };
 });
 for(const key of ['KeyQ','KeyF']){
  await h.evaluate(()=>{
   const y=(GT+GB)/2;G.hitstop=0;G.slow=0;G.proj=[];G.hk=[];G.pvp.chaos=false;G.truck=null;G.truckT=99999;rootTrace.length=0;
   for(const [j,p] of G.players.entries())Object.assign(p,{x:j?375:505,y,z:0,face:j?1:-1,vx:0,vy:0,vz:0,hp:650,maxHp:650,meter:100,inv:0,guard:0,pinUntil:0,rooted:0,t:0,state:'idle'});
   G.players[1].cds.gale=G.players[1].cds.beam=0;
  });
  await both(()=>G.players[0].x===505&&G.players[1].state==='idle');
  await g.keyboard.press(key);
  await h.waitForFunction(()=>G.players[0].pinUntil>G.frame,{timeout:12000});
  await g.waitForFunction(()=>G.hk.some(o=>o.kind==='new-well'&&o.z===HAW_ART.mode.bind&&o.tg===G.players[0]),{timeout:9000});
  await h.keyboard.down('ArrowRight');
  try{await h.waitForFunction(()=>rootTrace.some(r=>r.left<0&&r.move&&r.post>r.pre+.05),{timeout:11000});}
  finally{await h.keyboard.up('ArrowRight');}
  const calc=await h.evaluate(()=>{const p=G.players[0],locked=rootTrace.filter(r=>r.active&&r.move&&['idle','walk'].includes(r.state)),release=rootTrace.find(r=>r.left<=0&&r.move&&r.post>r.pre+.05);return {left:Math.max(...rootTrace.map(r=>r.left)),blocked:locked.length,motion:locked.reduce((v,r)=>Math.max(v,Math.abs(r.post-r.pre)),0),release,owner:G.players[1].cls,target:p.cls};});
  results.push([key,calc]);console.log(key,JSON.stringify(calc));assert.ok(calc.left>=89&&calc.blocked>40);assert.ok(calc.motion<.02);assert.ok(calc.release.left<=0);
 }
 assert.deepEqual(err,[]);console.log(JSON.stringify(results));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
