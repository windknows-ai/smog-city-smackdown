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
 await page.goto(base+'?newKits='+(process.env.NW_TEST_KIT||'ironman'));
 const set=(x,y=420,z=0,hp=400)=>page.evaluate(({x,y,z,hp})=>{
  const q=G.training.target;Object.assign(q,{x,y,z,hp,maxHp:hp,vx:0,vy:0,vz:0,inv:0,state:G.pvp?'idle':'move',brk:false,dead:false,ko:false,remove:false,cd:999,pinUntil:0,stun:0});
 },{x,y,z,hp});
 const init=async(pvp)=>{await page.evaluate(pvp=>{startTraining('ironman',pvp);const p=G.players[0];Object.assign(p,{x:300,y:420,meter:199});p.inp.held={};},pvp);await set(364);};
 const ticks=n=>page.evaluate(n=>{for(let i=0;i<n;i++)step();},n);
 async function tap(key,n){await page.keyboard.down(key);await ticks(1);await page.keyboard.up(key);await ticks(n);}
 const read=()=>page.evaluate(()=>{const p=G.players[0],e=G.training.target;return {hp:e.hp,x:e.x,y:e.y,pX:p.x,pY:p.y,frame:G.frame,cd:p.cds.beam,m:p.meter,bar:p.barrier||0,
  pin:e.pinUntil||0,stop:G.tstop||0,cine:G.cine?.slot??null,fx:G.hk.filter(o=>o.kind.startsWith('iron')).map(o=>[o.kind,o.x,o.y,o.r,o.life])};});
 await init(false);
 await tap('f',25);assert.equal((await read()).m,199);assert.equal((await read()).cd,0);
 await set(365);await tap('q',24);assert.ok((await read()).hp<400);
 await set(370);await tap('f',74);let sample=await read();assert.ok(sample.hp<400&&sample.cd>0);assert.equal(sample.stop,0);assert.equal(sample.cine,null);
 const f=sample.hp;
 await set(487);await tap('e',26);assert.ok((await read()).hp<400);
 await set(358);await tap('r',26);assert.equal((await read()).bar,9);
 await page.evaluate(()=>{const p=G.players[0];p.meter=100;p.ultCool=0;G.tstop=0;G.proj.push({owner:'enemy',x:700,y:480,z:10,vx:0,vy:0,vz:0,life:200,kind:'ball',dmg:0});});
 await set(389);await tap('i',115);sample=await read();assert.ok(sample.hp<400);assert.equal(sample.stop,0);assert.equal(sample.cine,null);assert.ok(sample.fx.some(x=>x[0]==='iron-line'&&x[4]===127));
 const pve={f,i:sample.hp,shield:sample.bar,stop:sample.stop};
 await init(true);
 await tap('q',25);await set(490);await tap('e',29);await set(387);await tap('r',28);
 const p0=await read();assert.equal(p0.fx.find(o=>o[0]==='iron-device')[1],255);
 // Opening outsider walks into the later swept corridor; unchanged HP.
 await set(394,482);await page.evaluate(()=>{const p=G.players[0];p.meter=220;p.ultCool=0;});
 await tap('i',112);await set(390,420);await ticks(58);sample=await read();assert.equal(sample.hp,400);assert.ok(sample.fx.some(x=>x[0]==='iron-line'&&x[3]===488));
 await page.keyboard.down('ArrowUp');await ticks(12);await page.keyboard.up('ArrowUp');await ticks(5);
 sample=await read();assert.ok(sample.pY<420);assert.ok(sample.fx.some(x=>x[0]==='iron-line'&&x[3]===488&&x[2]<420));assert.equal(sample.hp,400);
 // Same horizontal F line, tested on each side of the drawn floor-band edge.
 const crossfireBounds=[];
 for(const dy of [17,19]){
  await init(true);await set(680);await tap('q',25);await tap('e',29);
  await set(454,420+dy);await tap('f',65);
  const {hp}=await read();crossfireBounds.push({depth:dy,hp});
  assert.ok(dy===17?hp<400:hp===400,'F horizontal depth '+dy+' gave '+hp);
 }
 // Verify expired devices cannot authorize a spender, and a training restart clears live devices.
 const lifecycle=[];
 for(const slot of ['q','e']){
  await init(false);await set(680);await tap(slot,26);
  assert.ok((await read()).fx.some(o=>o[0]==='iron-device'),'relay not placed');
  await ticks(560);
  assert.ok(!(await read()).fx.some(o=>o[0]==='iron-device'),'expired relay still visible');
  const before=await read();
  await tap('f',35);await tap('i',105);
  const after=await read();
  assert.deepEqual([after.m,after.cd,after.hp,after.cine],[before.m,0,400,null],slot+' expired relay enabled F or I');
  assert.deepEqual(after.fx,[]);
  lifecycle.push({slot,expiredSpendersBlocked:true,meter:after.m});
 }
 await init(false);await set(680);await tap('q',26);
 assert.ok((await read()).fx.some(o=>o[0]==='iron-device'));
 await init(false);await set(680);await tap('i',105);
 assert.equal((await read()).m,199,'new session inherited relay');
 assert.deepEqual((await read()).fx,[]);
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({PvE:pve,crossfireBounds,lifecycle,restartClearedRelay:true,PvP:{outsider:sample.hp,liveEndpoint:sample.pY,anchor:488},mode:'deterministic Chrome native keyboard + runtime'}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
