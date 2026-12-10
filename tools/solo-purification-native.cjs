'use strict';
const assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
const floor=require('../dungeon-world/biome-floor');
const fixture=floor.make(floor.makeRun(2,[['C1-T01'],['C2-T01'],['C3-T01']]),1,1,{composition:{fight:3,elite:1,shop:1,chest:1}});
const arena=id=>fixture.rooms.find(x=>x.id===id);
const ctr=r=>[r.x+r.w/2,r.y+r.h/2];
const root=path.resolve(__dirname,'..');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml'};
async function main(){
 const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://127.0.0.1'),f=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
  if(!f.startsWith(root+path.sep)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile()){res.writeHead(404).end();return;}
  res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);
 });
 await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',resolve).on('error',reject));
 let browser;
 try{
  browser=await pp.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  const base='http://127.0.0.1:'+server.address().port;
  const errors=[],page=await browser.newPage();
  page.on('pageerror',e=>errors.push(e.message));await page.setViewport({width:1280,height:800});
  await page.goto(base+'/?soloDungeon=1&soloDungeonPurification=1&seed=2');
  await page.click('[data-dungeon-hero=wukong]:enabled');
  const st=()=>page.evaluate(()=>DungeonWorld.snapshot());
  const wait=(fn,...arg)=>page.waitForFunction(fn,{timeout:10000},...arg);
  const steer=async (key,fn,...args)=>{await page.keyboard.down(key);try{await wait(fn,...args);}catch(e){console.error("steer",key,args,await st(),errors);throw e;}finally{await page.keyboard.up(key);}};
  const move=async(ax,n)=>{const u=(await st())[ax];if(Math.abs(n-u)<8)return;await steer(ax==='x'?(u<n?'ArrowRight':'ArrowLeft'):(u<n?'ArrowDown':'ArrowUp'),(a,d)=>Math.abs(DungeonWorld.snapshot()[a]-d)<8,ax,n);};
  const start=await st();
  assert.equal(start.biome,'C1-T01','the preview must load the native biome map, not legacy geometry');
  assert.equal(start.plannedBossId,fixture.bossId);assert.equal(start.w,fixture.w);assert.equal(start.h,fixture.h);
  assert.deepEqual([start.x,start.y],ctr(arena('start')));
  assert.deepEqual(start.visited,['start']);assert.equal(start.ult,false);
  const clear=async id=>{
   // Only combat clearance is assisted; player location, entrances, collisions and G input are real.
   for(let i=0;i<16;i++){
    if((await st()).cleared.includes(id))return;
    await page.evaluate(()=>{for(const e of G.enemies.slice())if(!e.dead){kill(e,1,{kb:8,by:G.players[0]});poof(e);}});
    await new Promise(r=>setTimeout(r,290));
   }
   await wait(id=>DungeonWorld.snapshot().cleared.includes(id),id);
  };
  await move('y',ctr(arena('chest'))[1]);
  await steer('ArrowLeft',()=>DungeonWorld.snapshot().fighting==='fight-2');
  await wait(()=>DungeonWorld.snapshot().enemy>0);
  const locked=await st();assert.ok(locked.closed.some(d=>d.room==='fight-2'&&d.side==='east'));
  await page.keyboard.down('ArrowRight');try{await new Promise(r=>setTimeout(r,1750));}finally{await page.keyboard.up('ArrowRight');}
  assert.ok((await st()).x<=arena('fight-2').x+arena('fight-2').w-14,'held movement cannot penetrate sealed door');
  await page.keyboard.press('q');await wait(()=>DungeonWorld.snapshot().cd.gale>0);
  await clear('fight-2');assert.equal((await st()).doors,0);
  await move('x',start.x);assert.equal((await st()).current,'chest');
  await steer('ArrowDown',()=>DungeonWorld.snapshot().fighting==='elite-1');
  await wait(()=>DungeonWorld.snapshot().enemy>0);assert.ok(await page.evaluate(()=>G.enemies.every(e=>e.type&&e.elite&&e._dungeonRoom==='elite-1')));
  await clear('elite-1');
  await move('y',ctr(arena('elite-1'))[1]);
  await steer('ArrowRight',()=>DungeonWorld.snapshot().fighting==='boss');
  await wait(()=>DungeonWorld.snapshot().enemy>0);assert.equal((await st()).ult,true);
  assert.equal((await st()).prompt.includes('传送门'),false);
  await clear('boss');assert.equal((await st()).doors,0);
  const portal=arena('boss').props.find(x=>x.kind==='portal');
  await move('x',portal.x);await move('y',portal.y+25);
  await wait(()=>DungeonWorld.snapshot().popup?.icon==='portal');
  await page.keyboard.press('g');await wait(()=>DungeonWorld.snapshot().done);assert.equal(await page.$('#dngNext'),null);
  const legacy=await browser.newPage();await legacy.goto(base+'/?soloDungeon=1&seed=2');await legacy.click('[data-dungeon-hero=tesla]:enabled');
  assert.deepEqual(await legacy.evaluate(()=>{const s=DungeonWorld.snapshot();return [s.w,s.h,s.biome??null,!!window.DungeonBiomeFloor];}),[3264,2640,null,false]);
  const stock=await browser.newPage();await stock.goto(base+'/?soloDungeonPurification=1&seed=2');
  assert.deepEqual(await stock.evaluate(()=>[!!window.DungeonWorld,!!window.DungeonBiomeFloor]),[false,false]);
  assert.deepEqual(errors,[]);
  console.log('PASS opt-in Purification C1-T01: native layout/player input, encounter spawn, sealed door collision, Q, clear/backtrack, elite, boss, portal G, prior Solo and stock routing. Stock enemies, fixture-assisted KO; no full-chapter, roster, or balance test.');
 }finally{await browser?.close();server.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
