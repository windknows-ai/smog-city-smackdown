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
 await page.goto(base+'?newKits='+(process.env.NW_TEST_KIT||'harrypotter'));
 const set=(x,y=420,z=0,hp=400)=>page.evaluate(({x,y,z,hp})=>{
  const q=G.training.target;Object.assign(q,{x,y,z,hp,maxHp:hp,vx:0,vy:0,vz:0,inv:0,state:G.pvp?'idle':'move',brk:false,dead:false,ko:false,remove:false,cd:999,pinUntil:0,stun:0});
 },{x,y,z,hp});

 const init=async(pvp)=>{await page.evaluate(pvp=>{startTraining('harrypotter',pvp);const p=G.players[0];Object.assign(p,{x:300,y:420,meter:190});p.inp.held={};},pvp);await set(373);};
 const ticks=n=>page.evaluate(n=>{for(let i=0;i<n;i++)step();},n);
 async function tap(key,n){await page.keyboard.down(key);await ticks(1);await page.keyboard.up(key);await ticks(n);}
 const read=()=>page.evaluate(()=>{const p=G.players[0],e=G.training.target;return {hp:e.hp,x:e.x,self:p.hp,m:p.meter,frame:G.frame,pin:e.pinUntil||0,red:e.cd,stop:G.tstop||0,hitstop:G.hitstop||0,cine:G.cine?.slot??null,mols:G.mols.length,
  fx:G.hk.filter(o=>o.kind==='harry-magic').map(o=>[o.px,o.x,o.r]), proj:G.proj.filter(n=>n.owner==='enemy').map(n=>n.x)};});
 async function enemy(x=359,opts={}){await page.evaluate(({x,opts})=>{G.proj.push({owner:'enemy',x,y:420,z:38,vx:-5,vy:0,vz:0,life:160,kind:'smog',dmg:10,...opts});},{x,opts});}
 await init(false);await set(372);await tap('q',31);const q=await read();assert.ok(q.hp<400&&q.red>0);
 await set(380);await tap('e',27);const e=await read();assert.ok(e.hp<400&&e.pin>e.frame);
 await set(380);await tap('r',22);const start=await read();await enemy();await ticks(12);const safe=await read();assert.equal(safe.self,start.self);assert.equal(safe.proj.length,0);
 await tap('r',18);const r=await read();assert.ok(r.hp<400);
 await set(420);await tap('f',26);assert.equal((await read()).hp,400);
 const gas=await page.evaluate(()=>{const p=G.players[0];pushMol('co2',p.x+133,p.y-p.z-20);Object.assign(G.mols.at(-1),{vx:0,vy:0,rot:0});return G.mols.at(-1).id;});
 await tap('f',43);const f=await read(),cleared=await page.evaluate(id=>!G.mols.some(m=>m.id===id),gas);assert.ok(f.hp<400&&f.cine===null&&cleared,JSON.stringify(f));
 await set(407);await page.evaluate(()=>{const p=G.players[0];p.meter=130;p.ultCool=0;});await enemy(695,{vx:-.25,dmg:0});
 await tap('i',50);const i=await read();assert.equal(i.hp,400);assert.equal(i.stop,0);assert.equal(i.cine,null);assert.equal(i.hitstop,0);assert.equal(i.proj.length,1);
 await ticks(33);await enemy();await ticks(10);assert.equal((await read()).proj.length,1);
 await tap('i',25);const end=await read();assert.ok(end.hp<400);
 // Piercing enemy shot passes the ward; the small projectile is what it may absorb.
 await init(false);await tap('r',22);await enemy(361,{pierce:true});await ticks(20);assert.ok((await read()).self<(await page.evaluate(()=>G.players[0].maxHp)));
 await init(true);await set(420);await tap('f',55);
 await tap('f',14);
 await page.evaluate(()=>{const e=G.training.target;Object.assign(e,{state:'dash',t:0,inv:0,x:420,y:420,vx:0,vy:0});});
 await ticks(11);assert.ok((await read()).hp<400,'in-range F ignores dodge frames');
 await init(true);await set(421);await tap('f',55);
 await tap('f',13);await set(420,491);await ticks(20);
 assert.equal((await read()).hp,400,'outside movement evades the actual F lane');
 console.log(JSON.stringify({fpvp:'dash frames and range escape',Q:q.hp,E:e.hp,R:r.hp,F:f.hp,I:end.hp,smogCleared:cleared,worldStop:i.stop,projectilePreserved:i.proj.length===1,heavyBypass:true}));
 assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
