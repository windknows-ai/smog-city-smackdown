'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
const root=path.resolve(__dirname,'..'),mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.json':'application/json'};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://127.0.0.1'),file=path.resolve(root,'.'+decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname));
 if(!file.startsWith(root+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',resolve).on('error',reject));
 const base='http://127.0.0.1:'+server.address().port,b=await pp.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))errors.push(r.status()+' '+r.url());});
  await p.setViewport({width:1260,height:760});
  await p.goto(base+'/?soloDungeon=1&soloDungeonPurification=1&seed=2');
  await p.click('[data-dungeon-hero=wukong]:enabled');
  await p.waitForFunction(()=>Object.keys(MSPR).length===16,{timeout:10000});
  const labels=await p.evaluate(()=>{
   const c=document.createElement('canvas');c.width=960;c.height=540;const cx=c.getContext('2d'),real=cx.fillText;
   let out=[];cx.fillText=function(text,...a){if(a[0]===938&&a[1]===147)out.push(text);return real.call(this,text,...a);};
   const F=DungeonBiomeFloor,run=F.makeRun(2,[['C1-T01'],['C2-T01'],['C3-T01']]);
   const capture=(map,old)=>{
    out=[];DungeonScene.hud(cx,{map,floor:old,rooms:Object.fromEntries(map.rooms.map(r=>[r.id,{visited:r.id==='start'}]))},{},G.players[0]);return out[0];
   };
   return [capture(DungeonMap.make(2),3),capture(F.make(run,1,5),1),capture(F.make(run,2,3),8),capture(F.make(run,3,5),15)];
  });
  assert.deepEqual(labels,['地下净化站 · 1-3','地下净化站 · 1-5','生化实验室 · 2-3','核污染核心 · 3-5']);
  // monster art is lazy (first read starts the load), so touch every entry, then wait for decode
  await p.evaluate(()=>{for(const id of Object.keys(MSPR))void MSPR[id];});
  await p.waitForFunction(()=>Object.keys(MSPR).every(id=>MSPR[id]),{timeout:20000});
  const assets=await p.evaluate(()=>Object.fromEntries(Object.entries(MSPR).map(([id,image])=>[id,[image?.naturalWidth,image?.naturalHeight]])));
  assert.equal(Object.keys(assets).length,16);
  for(const asset of ['baron','golem','shaman','blob','bot','drone','tanker','stack','jelly'])assert.ok(assets[asset]?.every(n=>n>0),asset);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({labels,decoded:Object.keys(assets).sort(),errors}));
  if(process.argv.includes('--boss-compat')){
   // Fixture: the native room solver is real; Baron is inserted only to exercise his stock moves.
   await p.goto(base+'/?soloDungeon=1&soloDungeonPurification=1&soloDungeonPurificationBoss=1&seed=2');
   await p.click('[data-dungeon-hero=wukong]:enabled');
   await p.evaluate(()=>{const x=2335,y=2190,q=G.players[0];Object.assign(q,{x,y,z:0});DungeonWorld.bound(q,[x,y]);});
   await p.waitForFunction(()=>DungeonWorld.snapshot().fighting==='boss',{timeout:10000});
   const result=await p.evaluate(()=>{
    DungeonWorld.scope();
    const F=DungeonBiomeFloor,run=F.makeRun(2,[['C1-T01'],['C2-T01'],['C3-T01']]);
    const room=F.make(run,1,5,{composition:{fight:3,elite:1,shop:1,chest:1}}).rooms.find(r=>r.id==='boss');
    const inside=v=>v.x>=room.x&&v.x<=room.x+room.w&&v.y>=room.y&&v.y<=room.y+room.h;
    const boss=spawn('baron'),player=G.players[0];boss.x=room.x+room.w/2;boss.y=room.y+room.h/2;
    const oldRng=Math.random;try{
     Math.random=()=>.015;G.bhz=[];
     BOSSDEF.baron.move(boss,player,'acid');
     const acid={total:G.bhz.length,inRoom:G.bhz.filter(inside).length};
     BOSSDEF.baron.move(boss,player,'guards');
     const adds=G.enemies.filter(v=>v!==boss&&v.type==='brute'&&v.isAdd);
     const requested=adds.map(v=>[v.x,v.y]);
     for(const v of adds)DungeonWorld.enemyBound(v,[v.x,v.y],true);
     const placed=adds.map(v=>[v.x,v.y,v._dungeonRoom]);
     return {acid,requested,placed,allAddsOnFloor:adds.every(v=>inside(v)&&v._dungeonRoom==='boss')};
    }finally{Math.random=oldRng;DungeonWorld.unscope();}
   });
   assert.equal(result.acid.total,8);
   assert.equal(result.acid.inRoom,1,'expected stock world-spread acid plus one player-target drop');
   assert.equal(result.placed.length,2);assert.ok(result.allAddsOnFloor);
   console.log(JSON.stringify({baronStockRoomCompatibility:result}));
   const quake=await p.evaluate(()=>{
    DungeonWorld.scope();try{
     const q=G.players[0],boss=spawn('golem');Object.assign(boss,{x:2500,y:2190,move:'quake',enraged:true});G.boss=boss;
     return ['idle','dash'].map(state=>{
      Object.assign(q,{x:2595,y:2190,z:0,vx:0,vy:0,vz:0,inv:0,hp:q.maxHp,guard:0,barrier:0,t:4,state});
      G.hitstop=0;G.slow=0;G.bhz=[];bossMove(boss,q);
      const before=q.hp;
      for(let k=0;k<12;k++)updateHazards();
      return {state,damage:before-q.hp,touched:G.bhz[0].hits.has(q),rings:G.bhz.length};
     });
    }finally{DungeonWorld.unscope();}
   });
   assert.equal(quake[0].rings,2);assert.ok(quake[0].touched&&quake[0].damage>0);
   assert.ok(quake[1].touched&&quake[1].damage===0,'dash should avoid native quake without jump');
   console.log(JSON.stringify({golemFirstRingDashFixture:quake}));
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
