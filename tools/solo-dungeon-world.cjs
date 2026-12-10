'use strict';
const assert=require('node:assert/strict'), pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core'), amap=require('../dungeon-world/map');
(async()=>{const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const p=await b.newPage(), errors=[],bad=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon'))bad.push(r.url())});
 await p.setViewport({width:1280,height:800});const base=process.argv[2]||'http://127.0.0.1:54390/';
 await p.goto(base+'?soloDungeon=1&seed=2');await p.click('[data-dungeon-hero=wukong]:enabled');
 const st=()=>p.evaluate(()=>DungeonWorld.snapshot()), wait=fn=>p.waitForFunction(fn,{timeout:14000});
 const move=async(k,fn,val)=>{await p.keyboard.down(k);try{await p.waitForFunction(fn,{timeout:15000},val);}finally{await p.keyboard.up(k);}};
 const y=async(t)=>{const a=await st();if(Math.abs(a.y-t)>7)await move(a.y<t?'ArrowDown':'ArrowUp',t=>Math.abs(DungeonWorld.snapshot().y-t)<8,t);};
 const x=async(t)=>{const a=await st();if(Math.abs(a.x-t)>7)await move(a.x<t?'ArrowRight':'ArrowLeft',t=>Math.abs(DungeonWorld.snapshot().x-t)<8,t);};
 const r=id=>amap.make(2).rooms.find(r=>r.id===id), cx=id=>r(id).x+r(id).w/2,cy=id=>r(id).y+r(id).h/2;
 const shot=(n)=>p.screenshot({path:process.env.TEMP+'/smog-dungeon-'+n+'.png'});
 const clear=async id=>{
   // Scenarios force exhausted wave enemies through native KO/despawn to test routing deterministically.
   // Ordinary skills still enter via real browser keys; no runtime debug controls are exposed.
   for(let i=0;i<12;i++){
    if((await st()).cleared.includes(id))return;
    await p.evaluate(()=>{let a=G.players[0];for(const e of G.enemies.slice())if(!e.dead){kill(e,1,{kb:8,by:a});poof(e);}});
    await new Promise(res=>setTimeout(res,440));
   }
   await p.waitForFunction(id=>DungeonWorld.snapshot().cleared.includes(id),{timeout:6000},id);
 };
 const s0=await st();assert.equal(s0.seed,2);assert.equal(s0.current,'start');assert.deepEqual(s0.visited,['start']);assert.equal(s0.w,3264);assert.equal(s0.h,2640);assert.equal(s0.ult,false);
 await p.keyboard.press('Space');assert.equal((await st()).z,0);await shot('start');
 await move('ArrowUp',()=>DungeonWorld.snapshot().current==='corridor');const hall=await st();assert.equal(hall.x,s0.x);assert.ok(s0.y-hall.y<370);assert.ok(s0.cam.y-hall.cam.y>100);await shot('corridor');
 await move('ArrowUp',()=>DungeonWorld.snapshot().fighting==='fight-a');assert.ok((await st()).doors>1);
 await wait(()=>DungeonWorld.snapshot().enemy>0);await p.keyboard.press('q');await wait(()=>DungeonWorld.snapshot().cd.gale>0);await shot('combat');
 await clear('fight-a');assert.equal((await st()).doors,1);await y(cy('fight-a'));await x(cx('fight-a'));await wait(()=>DungeonWorld.snapshot().credits>0); console.log('first clear/loot',await st());
 await move('ArrowUp',()=>DungeonWorld.snapshot().current==='shop');
 const counter=r('shop').props.find(i=>i.kind==='counter');await y(counter.y+98);await x(counter.x+95);
 await wait(()=>DungeonWorld.snapshot().prompt.includes('电芯'));await shot('shop');console.log('market',await st());
 // Verify real native credit deduction using sufficient fixture credits for this branch only.
 await p.evaluate(()=>{RUN.cr=Math.max(50,RUN.cr);});const before=await st();await p.keyboard.press('g');await p.waitForFunction(n=>DungeonWorld.snapshot().credits<n,{timeout:3500},before.credits);
 // Backtrack through the cleared room. No respawn and camera follows.
 await y(cy('shop')+100);await x(cx('shop'));await y(cy('fight-a'));assert.equal((await st()).fighting,null);assert.ok((await st()).cleared.includes('fight-a'));
 // Route to boss through a second ordinary fight.
 await move('ArrowLeft',()=>DungeonWorld.snapshot().fighting==='fight-b');await clear('fight-b');await y(cy('fight-b'));await move('ArrowLeft',()=>DungeonWorld.snapshot().fighting==='boss');
 await wait(()=>DungeonWorld.snapshot().enemy>0);assert.equal((await st()).ult,true);await shot('boss');console.log('boss',await st());
 await clear('boss');await x(cx('boss'));const port=r('exit').props.find(v=>v.kind==='portal');
 await y(cy('exit'));await x(port.x);await y(port.y-45);await wait(()=>DungeonWorld.snapshot().prompt.includes('升降梯'));await shot('exit');await p.keyboard.press('g');await wait(()=>DungeonWorld.snapshot().done);await p.click('#dngNext');await wait(()=>DungeonWorld.snapshot().floor===2);assert.notEqual((await st()).seed,2);
 const q=await b.newPage();await q.goto(base+'?soloDungeon=1&seed=2');await q.click('[data-dungeon-hero=tesla]:enabled');
 await q.keyboard.down('ArrowLeft');await q.waitForFunction(()=>DungeonWorld.snapshot().current==='chest',{timeout:14000});await q.keyboard.up('ArrowLeft');
 const chest=r('chest').props.find(v=>v.kind==='chest');
 const m=async(axis,coord)=>{const a=await q.evaluate(()=>DungeonWorld.snapshot());if(Math.abs(a[axis]-coord)<8)return;const k=axis==='x'?(a.x>coord?'ArrowLeft':'ArrowRight'):(a.y>coord?'ArrowUp':'ArrowDown');await q.keyboard.down(k);try{await q.waitForFunction((ax,c)=>Math.abs(DungeonWorld.snapshot()[ax]-c)<8,{timeout:7000},axis,coord);}finally{await q.keyboard.up(k);}};
 await m('x',chest.x);await m('y',chest.y+52);await q.waitForFunction(()=>DungeonWorld.snapshot().prompt.includes('宝箱'),{timeout:3500});await q.keyboard.press('g');await q.waitForFunction(()=>DungeonWorld.snapshot().cleared.includes('chest'),{timeout:3500});
 assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);console.log('PASS real keyboard world/camera, two rooms and entry gates, native casts, merchant, backtrack, boss and portal, new floor + optional chest; fixture-assisted combat clearance.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
