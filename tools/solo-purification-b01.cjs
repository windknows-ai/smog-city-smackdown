'use strict';
const assert=require('node:assert/strict');
const {create,inside}=require('../dungeon-world/purification-b01');
const r={x:100,y:200,w:800,h:600}, origin={x:500,y:475};
const b=create(r,origin,0);
assert.deepEqual(b.tick(0,1).kind,'intro');
assert.equal(b.tick(60,1).kind,'push');
assert.equal(b.tick(60,1).fire,false);
const w=b.tick(123,1);
assert.equal(w.fire,true);assert.equal(b.tick(124,1).fire,false);
assert.equal(inside(w.area,w.area.x+1,w.area.y+1),true);
assert.equal(inside(w.area,w.area.x-1,w.area.y+1),false);
assert.equal(b.breakValve('left',125),35);
assert.equal(b.breakValve('left',125),0);
assert.equal(b.tick(125,1).kind,'vent');
assert.equal(b.tick(256,1).kind,'vent');
assert.equal(b.tick(257,1).kind,'pull');
assert.equal(b.breakValve('right',258),35);
const fast=b.tick(390,.35);assert.match(fast.kind,/sweep/);
assert.ok(fast.activeAt-fast.start>=57);
assert.equal(b.tick(400,.35).fire,false);
assert.equal(b.tick(fast.activeAt,.35).fire,true);
console.log('PASS B01 valve branch, exact single release, warning minimum, vent, scalable room hit zone.');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
async function native(){
 const pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
 const root=path.resolve(__dirname,'..');
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://127.0.0.1'),f=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
  if(!f.startsWith(root+path.sep)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile()){res.writeHead(404).end();return;}
  const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.webp':'image/webp','.css':'text/css'};
  res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);
 });
 await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',resolve).on('error',reject));
 let browser;
 try{
  browser=await pp.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.setViewport({width:1260,height:760});
  await page.goto('http://127.0.0.1:'+server.address().port+'/?soloDungeon=1&soloDungeonPurification=1&soloDungeonPurificationBoss=1&seed=2');
  await page.waitForSelector('[data-dungeon-hero=wukong]:enabled');await page.click('[data-dungeon-hero=wukong]:enabled');
  const wait=(fn,...args)=>page.waitForFunction(fn,{timeout:10000},...args);
  const at=()=>page.evaluate(()=>DungeonWorld.snapshot());
  assert.equal((await at()).plannedBossId,'C1-T01-B01');
  // Walkthrough/door collisions are covered in solo-purification-native.cjs.
  // This time jump only to the boss approach and once each to the range for hit tests.
  await page.evaluate(()=>{const p=G.players[0],x=2335,y=2190;Object.assign(p,{x,y,z:0});DungeonWorld.bound(p,[x,y]);});
  await wait(()=>G.enemies.filter(e=>e._puriPart&&!e.dead).length===3);
  const fixture=await at();
  assert.equal(fixture.puriBoss.hp,502);
  assert.deepEqual(fixture.puriBoss.valves,{left:28,right:28});
  assert.ok(fixture.closed.length>0);
  // Verify that a ranged geometric miss cannot damage a detached valve, and
  // that keyboard J, not hitEnemy from the harness, breaks a valve.
  const place=side=>page.evaluate(s=>{const p=G.players[0],t=G.enemies.find(e=>e._puriPart===s);
   if(!t)return false;const x=t.x+(s==='left'?-53:53),y=t.y;
   Object.assign(p,{x,y,z:0,state:'idle',t:0,vx:0,vy:0,face:s==='left'?1:-1});DungeonWorld.bound(p,[x,y]);return true;
  },side);
  await page.keyboard.press('j');await new Promise(r=>setTimeout(r,520));
  assert.deepEqual((await at()).puriBoss.valves,{left:28,right:28});
  await place('left');
  await page.keyboard.press('j');
  await wait(()=>DungeonWorld.snapshot().puriBoss.valves.left<28);
  for (let j=0;j<14&&(await at()).puriBoss.valves.left>0;j++){
   await new Promise(r=>setTimeout(r,560)); if(!await place('left'))break;
   await page.keyboard.press('j');
  }
  await wait(()=>DungeonWorld.snapshot().puriBoss.valves.left===0).catch(async e=>{console.error(await at(),errors);throw e;});
  const broken=await at();assert.ok(broken.puriBoss.hp<=467&&broken.puriBoss.hp>0);
  assert.equal(broken.puriBoss.valves.right,28);
  assert.equal(broken.puriBoss.kind,'vent');
  const oldHp=await page.evaluate(()=>{
   const p=G.players[0],x=3000,y=2200;
   Object.assign(p,{x,y,z:0,state:'idle',t:0,vx:0,vy:0});DungeonWorld.bound(p,[x,y]);return p.hp;
  });
  await wait(()=>DungeonWorld.snapshot().puriBoss.kind==='pull');
  assert.equal((await at()).puriBoss.area.x,2706);
  await wait(h=>G.players[0].hp<h,oldHp);
  assert.ok((await at()).x<2990,'settled native pull must move the player toward the body');
  // Terminal cleanup only: fixture KO is not evidence of a full boss fight.
  await page.evaluate(()=>{const p=G.players[0],b=G.boss;kill(b,1,{kb:8,by:p});poof(b);});
  await wait(()=>DungeonWorld.snapshot().cleared.includes('boss'));
  assert.equal((await at()).doors,0);
  assert.equal(await page.evaluate(()=>G.enemies.some(e=>e._puriPart&&!e.dead)),false);
  assert.deepEqual(errors,[]);
  console.log('PASS B01 native Chrome: boss + two separate targets, real keyboard J breaks left valve, right keeps HP, one 35 HP rupture + vent, independent remaining pull warning, native damage and pull movement. Fixture approach/proximity and boss KO cleanup; not whole fight.');
 }finally{await browser?.close();server.close();}
}
if(process.argv.includes('--native'))native().catch(e=>{console.error(e);process.exitCode=1;});
