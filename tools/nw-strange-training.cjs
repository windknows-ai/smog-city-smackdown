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
 await page.goto(base+'?newKits='+(process.env.NW_TEST_KIT||'doctorstrange'));
 const set=(x,y=420,z=0,hp=400)=>page.evaluate(({x,y,z,hp})=>{
  const q=G.training.target;Object.assign(q,{x,y,z,hp,maxHp:hp,vx:0,vy:0,vz:0,inv:0,state:G.pvp?'idle':'move',brk:false,dead:false,ko:false,remove:false,cd:999,pinUntil:0,stun:0});
 },{x,y,z,hp});

 const init=async(pvp)=>{await page.evaluate(pvp=>{startTraining('doctorstrange',pvp);const p=G.players[0];Object.assign(p,{x:300,y:420,meter:220});p.inp.held={};},pvp);await set(350);};
 const ticks=n=>page.evaluate(n=>{for(let i=0;i<n;i++)step();},n);
 async function tap(key,n){await page.keyboard.down(key);await ticks(1);await page.keyboard.up(key);await ticks(n);}
 const read=()=>page.evaluate(()=>{const p=G.players[0],e=G.training.target;return {hp:e.hp,x:e.x,y:e.y,pX:p.x,pY:p.y,frame:G.frame,cd:p.cds.beam,m:p.meter,bar:p.barrier||0,
  pin:e.pinUntil||0,stop:G.tstop||0,hitstop:G.hitstop||0,cine:G.cine?.slot??null, projectile:G.proj.some(v=>v.owner==='enemy'),fx:G.hk.filter(o=>o.kind.startsWith('strange')).map(o=>[o.kind,o.x,o.y,o.r,o.life])};});
 await init(false);
 await tap('f',25);assert.equal((await read()).m,220);assert.equal((await read()).cd,0);
 await tap('q',25);assert.ok((await read()).hp<400);const q=await read();
 await set(365);await tap('e',25);assert.ok((await read()).hp<400);const e=await read();assert.ok(e.pin>e.frame);
 await set(322);await tap('r',25);assert.equal((await read()).bar,7);const r=await read();assert.equal(r.pX,407);
 await set(350);await tap('f',38);const f=await read();assert.ok(f.hp<400);assert.equal(f.cine,null);assert.equal(f.stop,0);
 await page.evaluate(()=>{const p=G.players[0];p.x=300;p.meter=140;p.ultCool=0;G.tstop=0;G.proj.push({owner:'enemy',x:650,y:470,z:15,vx:0,vy:0,vz:0,life:200,kind:'ball',dmg:0});});
 await set(460);await tap('i',50);const open=await read();assert.equal(open.hp,400);
 assert.equal(open.stop,0);assert.equal(open.hitstop,0);assert.equal(open.cine,null);assert.ok(open.projectile);
 await ticks(38);await tap('i',5);const close=await read();assert.ok(close.hp<400);assert.equal(close.hitstop,0);assert.equal(close.cine,null);
 const pve={Q:q.hp,E:e.hp,R:r.hp,F:f.hp,I:close.hp,worldStop:close.stop,projectileSurvives:open.projectile};
 await init(true);
 await tap('q',25);await set(319);await tap('r',25);
 // Set an in-range ordinary dash exactly at impact without allowing input to move him out.
 await set(350);await tap('f',11);

 await page.evaluate(()=>{let o;for(let i=0;i<80&&!(o=G.hk.find(a=>a.kind==='strange-lane'));i++)step();if(!o)throw Error('missing F lane');while(o.t<13)step();const q=G.training.target;Object.assign(q,{state:'dash',t:4,vx:0,vy:0,x:350,y:420});});
 await ticks(1);assert.ok((await read()).hp<400,'F ignores only dash i-frames');
 await init(true);
 await tap('q',25);await set(319);await tap('r',25);await set(350);await tap('f',11);
 await page.evaluate(()=>{let o;for(let i=0;i<80&&!(o=G.hk.find(a=>a.kind==='strange-lane'));i++)step();if(!o)throw Error('missing F lane');while(o.t<13)step();Object.assign(G.training.target,{x:355,y:490});});
 await ticks(1);assert.equal((await read()).hp,400,'F misses after walk out of true range');
 const center=()=>page.evaluate(()=>G.hk.find(o=>o.kind==='strange-gate'&&o.r===3)?.x??null);
 const expiryCases=[];
 for(const {pvp,openingInside} of [{pvp:false,openingInside:true},{pvp:true,openingInside:true},{pvp:true,openingInside:false}]){
  await init(pvp);
  await set(openingInside?450:665);
  await tap('i',105);
  const cx=await center();assert.ok(cx!==null,'field did not open');
  await set(cx);
  await ticks(100);assert.equal((await read()).hp,400,'no hit before automatic close');
  const before=(await read()).m;
  await ticks(235);
  const after=await read();
  assert.equal(after.hp<400,openingInside,'automatic close eligibility');
  assert.equal(await center(),null,'field cleaned up');
  assert.ok(!after.fx.some(row=>row[0]==='strange-gate'),'portal exits and close flash cleaned up');
  assert.ok(after.m>=before,'expiry did not spend energy again');
  await ticks(45);assert.equal((await read()).hp,after.hp,'automatic close damaged twice');
  expiryCases.push({pvp,openingInside,hp:after.hp,meter:after.m});
 }
 await init(false);await set(450);
 await tap('i',105);assert.ok((await center())!==null);
 await init(false);assert.equal(await center(),null,'training restart retained mirror field');
 await tap('f',20);assert.equal((await read()).m,220,'training restart retained anchor pair');
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({PvE:pve,expiryCases,trainingResetClean:true,PvP:'F dash frame versus outside-range paths',mode:'deterministic Chrome native keyboard and runtime'}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
