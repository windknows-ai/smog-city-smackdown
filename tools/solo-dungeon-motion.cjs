'use strict';
const assert=require('node:assert/strict'), pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
(async()=>{const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const p=await b.newPage(), errors=[];p.on('pageerror',err=>errors.push(err.message));await p.setViewport({width:1152,height:720});await p.goto(process.argv[2]||'http://127.0.0.1:54390/?soloDungeon=1&seed=2');await p.click('[data-dungeon-hero=wukong]:enabled');
 const read=()=>p.evaluate(()=>DungeonWorld.snapshot());assert.equal((await read()).scale,.616);
 const models=await p.evaluate(()=> {
  const ct=ctx.getTransform(), x=220, y=240, z=12;
  const cases=[{x,y,z,T:{},isP:true},{x,y,z,T:{}},{x,y,z,T:{boss:true}},{x,y,z,T:{},mini:true}];
  const anchor=new DOMPoint(x,y-z).matrixTransform(ct);
  return cases.map(o=>{let result;DungeonWorld.actor(o,()=>{const t=ctx.getTransform(), pt=new DOMPoint(x,y-z).matrixTransform(t);result={scale:DungeonWorld.scale(o),axis:t.a/ct.a,drift:Math.hypot(pt.x-anchor.x,pt.y-anchor.y)};});return result;});
 });
 assert.deepEqual(models.map(o=>o.scale),[.616,.88,.90,.90]);
 for(const {scale,axis,drift} of models){assert.ok(Math.abs(axis-scale)<1e-6);assert.ok(drift<1e-6);}
 const start=(await read()).chest[0];await p.evaluate(({x,y})=>{const p=G.players[0];Object.assign(p,{x,y:y+68,vx:0,vy:0});DungeonWorld.bound(p,[x,y+68]);},start);await p.waitForFunction(()=>DungeonWorld.snapshot().prompt.includes('宝箱'));
 await p.evaluate(()=>{window._motion=[];const f=()=>{const s=DungeonWorld.snapshot();window._motion.push(s);if(_motion.length<220)requestAnimationFrame(f);};requestAnimationFrame(f);});
 const ticks=(await read()).clock;await p.keyboard.press('x');
 await p.waitForFunction(()=>DungeonWorld.snapshot().chest[0].openF!=null);
 assert.equal((await read()).credits,0);assert.equal((await read()).drop.length,0);
 await p.keyboard.press('x');
 await p.waitForFunction(()=>DungeonWorld.snapshot().drop.some(v=>v.mode==='air'&&v.z>25),{timeout:4500});
 await p.waitForFunction(()=>DungeonWorld.snapshot().credits===20,{timeout:5500});
 const samples=await p.evaluate(()=>window._motion);
 const counts=(m)=>samples.filter(t=>t.drop.some(d=>d.mode===m)).length;
 assert.ok(counts('air')>=9);assert.ok(counts('floor')>=5);assert.ok(counts('magnet')>=7);
 const arrived=samples.find(x=>x.credits>0), launched=samples.find(x=>x.drop.length>0),first=samples.find(x=>x.chest[0].openF!=null);
 assert.ok(launched.clock-first.chest[0].openF>=23);assert.ok(arrived.clock-launched.clock>27);assert.ok((await read()).chest[0].dropped);
 assert.equal((await read()).credits,20);assert.ok((await read()).cleared.includes('chest'));
 await p.keyboard.press('x');await new Promise(r=>setTimeout(r,400));assert.equal((await read()).credits,20);
 assert.deepEqual(errors,[]);console.log('PASS separated chest latch, arc / bounce / ground / magnet, credited once.',{ticks,launch:launched.clock,credit:arrived.clock,air:counts('air'),ground:counts('floor'),magnet:counts('magnet')});
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
