'use strict';
const assert=require('node:assert/strict'),pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..');
const mime={'.js':'application/javascript','.html':'text/html','.webp':'image/webp'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),f=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));
 if(!f.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 fs.readFile(f,(err,data)=>{if(err)res.writeHead(404).end();else res.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'}).end(data);});});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try {
 const page=await b.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
 await page.goto(base+'?newKits='+(process.env.NW_TEST_KIT||'dumbledore'));
 const set=(x,y=420,z=0,hp=400)=>page.evaluate(({x,y,z,hp})=>{
  const q=G.training.target;Object.assign(q,{x,y,z,hp,maxHp:hp,vx:0,vy:0,vz:0,inv:0,state:G.pvp?'idle':'move',brk:false,dead:false,ko:false,remove:false,cd:999,pinUntil:0,stun:0});
 },{x,y,z,hp});

 const init=async(pvp)=>{await page.evaluate(pvp=>{startTraining('dumbledore',pvp);const p=G.players[0];Object.assign(p,{x:300,y:420,hp:p.maxHp-40,meter:198});p.inp.held={};},pvp);await set(350);};
 const ticks=n=>page.evaluate(n=>{for(let i=0;i<n;i++)step();},n);
 async function tap(key,n){await page.keyboard.down(key);await ticks(1);await page.keyboard.up(key);await ticks(n);}
 const read=()=>page.evaluate(()=>{const p=G.players[0],e=G.training.target;return {hp:e.hp,self:p.hp,x:p.x,m:p.meter,b:p.barrier||0,frame:G.frame,stop:G.tstop||0,hitstop:G.hitstop||0,cine:G.cine?.slot??null,
  fx:G.hk.filter(o=>o.kind==='dd-phoenix').map(o=>[o.px,o.x,o.r,o.t]),proj:G.proj.some(o=>o.owner==='enemy')};});
 await init(false);
 // Real inputs with no hearth must not spend energy or play F presentation.
 for(const slot of ['r','f']){
  const initial=await read();
  await tap(slot,30);
  const denied=await read();
  assert.equal(denied.m,initial.m,slot+' charged without a hearth');
  assert.equal(denied.hp,initial.hp,slot+' damaged without a hearth');
  assert.equal(denied.x,initial.x,slot+' moved without a hearth');
  assert.equal(denied.cine,null);
  assert.deepEqual(denied.fx,[]);
 }
 await tap('e',27);
 assert.ok((await read()).fx.some(row=>row[0]===1));
 await ticks(805);
 assert.ok(!(await read()).fx.some(row=>row[0]===1),'expired hearth still visible');
 await set(350);
 const afterExpiry=await read();
 await tap('f',30);
 const expiredDenied=await read();
 assert.equal(expiredDenied.m,afterExpiry.m,'expired hearth charged F');
 assert.equal(expiredDenied.hp,afterExpiry.hp,'expired hearth admitted F');
 assert.deepEqual(expiredDenied.fx,[]);
 await init(false);
 assert.deepEqual((await read()).fx,[],'training reset retained prior state');
 const start=await read();await tap('q',27);const q=await read();assert.ok(q.hp<400&&q.self>start.self);
 await set(414);await tap('e',27);const e=await read();assert.ok(e.hp<400&&e.fx.some(row=>row[0]===1));
 await set(322);await tap('r',25);const r=await read();assert.ok(r.hp<400&&r.x===412&&r.b===8);
 const kd=await page.evaluate(()=>NW_DUMBLE.defense(G.players[0],100));assert.equal(kd,75);
 await page.evaluate(()=>G.players[0].x=300);await set(374);
 const gas=await page.evaluate(()=>{const p=G.players[0];pushMol('co2',p.x+122,p.y-p.z-22);const m=G.mols.at(-1);Object.assign(m,{vx:0,vy:0,rot:0});return m.id;});
 await tap('f',46);const f=await read();assert.ok(f.hp<400&&f.cine===null);
 assert.ok(await page.evaluate(id=>!G.mols.some(m=>m.id===id),gas));
 await page.evaluate(()=>{const p=G.players[0];Object.assign(p,{x:300,meter:140,ultCool:0,barrier:0,barrierT:0});G.proj.push({owner:'enemy',x:680,y:480,z:40,vx:-.25,life:190,kind:'smog',dmg:0});});
 await set(560);await tap('i',45);const i=await read();
 assert.equal(i.hp,400);assert.equal(i.cine,null);assert.equal(i.hitstop,0);assert.equal(i.stop,0);assert.ok(i.proj);
 assert.ok(i.fx.some(row=>row[0]===4&&row[1]===398&&row[2]===154));
 await ticks(40);await page.evaluate(()=>{const p=G.players[0];p.x=343;p.barrier=0;p.barrierT=0;});const hp0=(await read()).self;
 await tap('l',9);const end=await read();assert.equal(end.x,154);assert.equal(end.b,10);assert.ok(end.self>hp0);
 // PvP training: strike in range during an ordinary dash, then leave the actual flight line.
 for(const dodge of [true,false]){
  await init(true);await set(420);await tap('e',27);await set(353);
  await tap('f',14);
  await page.evaluate(dodge=>{
   let o;for(let i=0;i<90&&!(o=G.hk.find(a=>a.kind==='dd-phoenix'&&a.px===3));i++)step();
   if(!o)throw Error('missing flyby');
   while(o.t<10)step();
   Object.assign(G.training.target,{state:dodge?'dash':'idle',t:0,inv:0,x:330,y:dodge?420:482,vx:0,vy:0,dashDir:-1,dashY:0});
  },dodge);
  await ticks(13);const caseResult=await read();assert.equal(caseResult.hp<400,dodge,JSON.stringify(caseResult));
 }
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({Q:q.hp,E:e.hp,R:r.hp,F:f.hp,departureReduction:kd,heal:end.self-hp0,exit:end.x,shield:end.b,smog:true,noTimeStop:i.stop,priorProjectile:i.proj,FdashAndRange:true,missingHearthRejected:true,expiredHearthRejected:true,trainingResetClean:true}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
