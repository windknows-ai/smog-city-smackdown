'use strict';
// Targeted reproduction/regression with only native keyboard inputs and
// read-only snapshots. --repro expects the old bug on the rollback build.
const assert=require('node:assert/strict');
const pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
const F=require('../dungeon-world/biome-floor');
const repro=process.argv.includes('--repro');
const base=process.env.PURIFICATION_PREVIEW||(repro?'http://127.0.0.1:54428':'http://127.0.0.1:58999');
const make=seed=>F.make(F.makeRun(seed,[['C1-T01'],['C2-T01'],['C3-T01']]),1,1,{composition:{fight:3,elite:1,shop:1,chest:1}});
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
(async()=>{
 const browser=await pp.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.setViewport({width:1260,height:760});
  const start=async seed=>{
   await page.goto(base+'/?soloDungeon=1&soloDungeonPurification=1&soloDungeonCampaign=1&seed='+seed);
   await page.click('[data-dungeon-hero=wukong]:enabled');
  };
  const read=()=>page.evaluate(()=>DungeonWorld.snapshot());
  const summary=s=>({x:s.x,y:s.y,room:s.current,fighting:s.fighting,visited:s.visited,cleared:s.cleared});
  const step=async(axis,goal,untilRoom=null)=>{
   for(let i=0;i<115;i++){
    const s=await read(),d=goal-s[axis];
    if(untilRoom&&s.fighting===untilRoom)return summary(s);
    if(Math.abs(d)<5)return summary(s);
    assert.equal(s.fighting,null,'unexpected encounter at '+JSON.stringify(summary(s)));
    const key=axis==='x'?(d>0?'ArrowRight':'ArrowLeft'):(d>0?'ArrowDown':'ArrowUp');
    await page.keyboard.down(key);
    try{await pause(Math.max(16,Math.min(200,Math.abs(d)*2.2)));}
    finally{await page.keyboard.up(key);}
   }
   throw Error('cannot reach legal waypoint: '+JSON.stringify(summary(await read())));
  };
  const map=make(2);await start(2);
  const elite=map.rooms.find(r=>r.id==='elite-1'),boss=map.rooms.find(r=>r.id==='boss');
  assert.equal(map.corridors.find(c=>c.a==='boss'||c.b==='boss').a,'elite-1');
  const before=await step('y',elite.y-24);
  assert.equal(before.room,'corridor');assert.equal(before.fighting,null);assert.ok(before.visited.includes('chest'));
  const early=await step('y',elite.y+19);
  assert.equal(early.room,'elite-1');assert.equal(early.fighting,null,'do not lock while on doorway slab');
  if(!repro){
   const edge=await step('x',elite.x+elite.w-20,'elite-1');
   assert.equal(edge.room,'elite-1');assert.equal(edge.fighting,'elite-1');
   assert.ok(edge.y<elite.y+46,'crossing sideways triggers even inside the old blanket inset');
   const gates=(await read()).closed;assert.ok(gates.length>0&&gates.every(d=>d.room==='elite-1'));
   console.log('NATIVE EDGE LOCKED AFTER SAFE SIDE STEP',JSON.stringify({before,early,edge,gates:gates.length}));
   const tested=[];
   for(const [seed,side] of [[0,'east'],[1,'west'],[5,'south'],[6,'north']]){
    await start(seed);
    const m=make(seed),link=m.corridors.find(c=>(c.a==='start'||c.b==='start')&&c.doors.some(d=>d.room!=='start'&&d.side===side&&/^(elite|fight)-/.test(d.room)));
    const door=link.doors.find(d=>d.room!=='start'),r=m.rooms.find(o=>o.id===door.room);
    const horizontal=door.axis==='x',inward=side==='east'||side==='south'?-1:1;
    const wall=horizontal?(inward===1?r.x:r.x+r.w):(inward===1?r.y:r.y+r.h);
    const outside=await step(door.axis,wall-inward*22);
    assert.equal(outside.fighting,null);assert.equal(outside.room,'corridor');
    const throat=await step(door.axis,wall+inward*21);
    assert.equal(throat.room,r.id);assert.equal(throat.fighting,null);
    const engaged=await step(door.axis,wall+inward*62,r.id);
    assert.equal(engaged.fighting,r.id);
    const actualGates=(await read()).closed;assert.ok(actualGates.length>0&&actualGates.every(d=>d.room===r.id));
    const reverse=horizontal?(inward===1?'ArrowLeft':'ArrowRight'):(inward===1?'ArrowUp':'ArrowDown');
    await page.keyboard.down(reverse);try{await pause(260);}finally{await page.keyboard.up(reverse);}
    const stopped=await read();assert.equal(stopped.current,r.id);assert.equal(stopped.fighting,r.id);
    assert.ok((stopped[door.axis]-wall)*inward>=41,'closing throat must not trap a player or allow retreat');
    tested.push({side,seed,room:r.id,entry:engaged[door.axis],blocked:stopped[door.axis]});
   }
   assert.deepEqual(errors,[]);
   console.log('PASS FOUR NATIVE DOORWAY APPROACHES AND ACTUAL RETREAT BLOCK',JSON.stringify(tested));return;
  }
  const corner=await step('x',elite.x+elite.w-20);
  const side=await step('y',elite.y+elite.h/2-30);
  const after=await step('x',boss.x+75,'boss');
  assert.equal(early.room,'elite-1');assert.equal(corner.room,'elite-1');assert.equal(side.room,'elite-1');
  assert.equal(after.room,'boss');assert.equal(after.fighting,'boss');
  assert.ok(after.visited.includes('elite-1')&&!after.cleared.includes('elite-1'));
  assert.deepEqual(errors,[]);
  console.log('NATIVE EDGE BYPASS REPRODUCED',JSON.stringify({early,corner,side,after}));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
