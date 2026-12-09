
'use strict';
const pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
const {strict:assert}=require('node:assert');
const map=require('../dungeon-world/map');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME_BIN||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const url=process.env.SOLO_MOVEMENT_URL||'http://127.0.0.1:54404/';
  const p=await b.newPage(), errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url+'?soloConnected=1');await p.click('[data-native-hero=tesla]');
  await p.evaluate(()=>{const q=G.players[0];Object.assign(q,{cls:'leijun',face:-1,meter:200});applyClass(q);});
  await p.evaluate(()=>{window.trace=[];const loop=()=>{if(window.trace.length<180){trace.push(G.players[0].x);requestAnimationFrame(loop);}};loop();}); await p.keyboard.press('q');
  await p.waitForFunction(()=>G.players[0].cds.gale>0,{timeout:4000});
  await new Promise(r=>setTimeout(r,400));
  const old=await p.evaluate(()=>({...ConnectedSolo.snapshot(),minX:Math.min(...trace)}));
  await p.goto(url+'?soloDungeon=1&seed=2');await p.click('[data-dungeon-hero=tesla]:enabled');
  const cross=await p.evaluate(()=>{
   const q=G.players[0];Object.assign(q,{x:2712,y:1548});DungeonWorld.bound(q,[q.x,q.y]);
   DungeonWorld.scope();try{hkDash(q,2712,1010);}finally{DungeonWorld.unscope();}
   DungeonWorld.tick();
   return DungeonWorld.snapshot();
  });
  console.log('Legacy native Lei Jun Q minimum x: '+old.minX+'; seeded long sweep at y='+cross.y+' room='+cross.current+' seal='+cross.fighting);
  assert.deepEqual(errors,[]);
  if(!process.argv.includes('--expect-baseline')){
   assert.ok(old.minX>=43&&old.x<120&&old.room==='start','legacy Q cannot escape beyond left wall');
   assert.equal(cross.fighting,'fight-a');assert.equal(cross.current,'fight-a');
   // Start a fresh run for genuine keyboard dash across the normal entry threshold,
   // then try to immediately reverse through the closing south gate.
   await p.click('#dngReset');
   await p.evaluate(()=>{const q=G.players[0];Object.assign(q,{x:2712,y:1537});DungeonWorld.bound(q,[q.x,q.y]);});
   await p.keyboard.down('ArrowUp');await p.keyboard.press('l');
   await p.waitForFunction(()=>DungeonWorld.snapshot().fighting==='fight-a',{timeout:5000});
   await p.keyboard.up('ArrowUp');
   await p.waitForFunction(()=>G.players[0].state!=='dash',{timeout:3000});
   await p.keyboard.down('ArrowDown');await p.keyboard.press('l');
   await new Promise(r=>setTimeout(r,410));await p.keyboard.up('ArrowDown');
   const reverse=await p.evaluate(()=>DungeonWorld.snapshot());
   const graph=map.make(2),gate=graph.corridors.flatMap(c=>c.doors).find(d=>d.room==='fight-a'&&d.side==='south');
   assert.ok(reverse.y<=gate.y-11&&reverse.current==='fight-a','native reverse dash stays inside closing gate');
   assert.ok(graph.floorRects&&map.canStand(graph,reverse.x,reverse.y,11,reverse.closed),'survives actual room-radius check');
   // Clear via normal game death callbacks (fixture) and walk out through the
   // same physical tile after visual gate opening settles.
   for(let i=0;i<14;i++){
    if(await p.evaluate(()=>DungeonWorld.snapshot().cleared.includes('fight-a')))break;
    await p.evaluate(()=>{const by=G.players[0];for(const e of G.enemies.slice())if(!e.dead){kill(e,1,{kb:8,by});poof(e);}});
    await new Promise(r=>setTimeout(r,260));
   }
   await p.waitForFunction(()=>DungeonWorld.snapshot().cleared.includes('fight-a'),{timeout:4500});
   await p.keyboard.down('ArrowDown');
   try{await p.waitForFunction(()=>DungeonWorld.snapshot().y>1515,{timeout:6000});}
   finally{await p.keyboard.up('ArrowDown');}
   assert.equal(await p.evaluate(()=>DungeonWorld.snapshot().current),'corridor');
   assert.deepEqual(errors,[]);
   console.log('PASS real keyboard ingress and immediate reverse dash at sealed gate, then actual walking through the same gate after fixture-assisted room clear.');
  }else{
   assert.ok(old.minX<43,'baseline native Lei Jun Q should reproduce physical void');
   assert.equal(cross.fighting,null);assert.equal(cross.current,'corridor');
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});


