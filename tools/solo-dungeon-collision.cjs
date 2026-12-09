'use strict';
const pp=require(process.env.SOLO_PUPPETEER),assert=require('node:assert/strict'),m=require('../dungeon-world/map').make(2);
(async()=>{const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.setViewport({width:1280,height:780});await p.goto('http://127.0.0.1:54390/?soloDungeon=1&seed=2');await p.click('[data-dungeon-hero=tesla]:enabled');
 const frame=t=>new Promise(r=>setTimeout(r,t)), by=id=>m.rooms.find(r=>r.id===id), shot=n=>p.screenshot({path:process.env.TEMP+'/smog-dungeon-'+n+'.png'});
 const state=()=>p.evaluate(()=>DungeonWorld.snapshot());const put=async(x,y)=>p.evaluate(([x,y])=>{const p=G.players[0];p.x=x;p.y=y;p.z=0;p.vx=p.vy=0;p.state='idle'},[x,y]);
 const shop=by('shop'), counter=shop.props.find(x=>x.kind==='counter');await put(counter.x+155,counter.y+104);await frame(700);await shot('merchant');
 const room=by('elite');await put(room.x+room.w*.5,room.y+room.h*.5);await p.waitForFunction(()=>DungeonWorld.snapshot().fighting==='elite'&&DungeonWorld.snapshot().enemy>0,{timeout:4500});await shot('elite');
 const door=m.corridors.flatMap(c=>c.doors).find(d=>d.room==='elite'&&d.side==='east');assert.ok(door);
 assert.equal(await p.evaluate(d=>DungeonWorld.blockShot(d.x-12,d.y+d.h/2,d.x+d.w+17,d.y+d.h/2),door),true);
 await put(door.x-23,door.y+door.h*.5);await p.keyboard.down('ArrowRight');await p.keyboard.press('l');await frame(420);await p.keyboard.up('ArrowRight');assert.ok((await state()).x<door.x,'dash does not cross closed gate');
 const crate=room.props.find(x=>x.kind==='crate');await put(crate.x-41,crate.y);assert.equal(await p.evaluate(c=>DungeonWorld.blockShot(c.x-42,c.y,c.x+41,c.y),crate),true);
 await p.evaluate(()=>{G.players[0].face=1;});await p.keyboard.press('k');await frame(180);
 assert.equal(await p.evaluate(c=>DungeonWorld.blockShot(c.x-42,c.y,c.x+41,c.y),crate),false,'crate is removed from projectile blockers');
 for(let i=0;i<10&&!(await state()).cleared.includes('elite');i++){await p.evaluate(()=>{const by=G.players[0];for(const e of G.enemies.slice())if(!e.dead){kill(e,1,{kb:8,by});poof(e);}});await frame(440);} assert.ok((await state()).cleared.includes('elite'));assert.equal((await state()).doors,1);
 assert.deepEqual(errs,[]);console.log('PASS native elite room spawn, physical dash/shot blocked by closed gate, crate breaking opens projectile line, and merchant render screenshot.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
