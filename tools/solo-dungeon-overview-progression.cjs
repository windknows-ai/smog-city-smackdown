'use strict';
const assert=require('node:assert/strict'), pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
const base=process.argv[2]||'http://127.0.0.1:54399', map=require('../dungeon-world/map.js');
const floor=map.make(2),room=id=>floor.rooms.find(r=>r.id===id);
const delay=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({headless:true,executablePath:process.env.CHROME_BIN||'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
 const p=await b.newPage(), err=[];p.on('pageerror',e=>err.push(e.message));
 await p.setViewport({width:1360,height:800});await p.goto(base+'/?soloDungeon=1&seed=2');await p.click('[data-dungeon-hero=tesla]:enabled');
 const place=async(x,y)=>p.evaluate(([x,y])=>{const a=G.players[0];Object.assign(a,{x,y,vx:0,vy:0});DungeonWorld.bound(a,[x,y]);},[x,y]);
 const elite=room('elite');await place(elite.x+elite.w/2+29,elite.y+elite.h/2);
 await p.waitForFunction(()=>DungeonWorld.snapshot().fighting==='elite',{timeout:5000});
 const hp=await p.evaluate(()=>G.players[0].maxHp);
 for(let k=0;k<50&&!await p.evaluate(()=>DungeonWorld.snapshot().cleared.includes('elite'));k++){
  await p.evaluate(()=>{const a=ME=G.players[0];for(const e of G.enemies)if(e.hp>0&&!e.dead)hitEnemy(e,{dmg:999,by:a,ult:true,unblock:true},1);});
  await delay(110);
 }
 await p.waitForFunction(()=>gearOf(G.players[0]).vest===1,{timeout:6000});
 assert.equal(await p.evaluate(()=>G.players[0].maxHp),hp+15,'native pickup did not grant max hp');
 await p.keyboard.press('c');await p.waitForSelector('#dngCharacterSheet[open] [data-gear=vest]');
 assert.match(await p.$eval('[data-gear=vest]',x=>x.innerText),/15/);
 await p.keyboard.press('Escape');
 const c=room('shop').props.find(o=>o.kind==='counter');
 await p.evaluate(()=>{RUN.cr=500;});
 await place(c.x-187,c.y+91);
 await p.waitForFunction(()=>DungeonWorld.snapshot().popup?.icon==='scroll',{timeout:5000});
 const b4=await p.evaluate(()=>{const it=G.shop.items[2];return {slot:it.slot,price:it.price,rank:runSk(G.players[0])[it.slot],money:RUN.cr};});
 await p.keyboard.press('x');
 await p.waitForFunction(slot=>runSk(G.players[0])[slot]>1,{timeout:5000},b4.slot);
 assert.equal(await p.evaluate(()=>RUN.cr),b4.money-b4.price);
 const keys={gale:'q',root:'e',vac:'r',beam:'f'};const key=keys[b4.slot];
 await p.evaluate(()=>G.players[0].meter=200);
 await p.keyboard.press(key);await p.waitForFunction(slot=>G.players[0].cds[slot]>0,{timeout:5000},b4.slot);
 await p.keyboard.press('Escape');await p.waitForSelector('#dngCharacterSheet[open]');
 const a=await p.evaluate(slot=>{const p=G.players[0],sk=classOf(p).sk[SLOTS.indexOf(slot)],x=document.querySelector('[data-skill='+slot+']');return {
  shown:Number(x.dataset.cooldown),remaining:p.cds[slot],nominal:Number(x.dataset.nominal),native:skillCdFrames(sk,p.cls,2,p,true),copy:x.innerText,
  vest:document.querySelector('[data-gear=vest]').innerText
 }},b4.slot);
 assert.equal(a.shown,a.remaining);assert.equal(a.nominal,a.native);assert.match(a.copy,/II/);assert.match(a.vest,/15/);
 assert.deepEqual(err,[]);console.log('PASS actual elite completion drop and gear pickup (+15 max HP), shop X purchase of rank upgrade, actual skill input, exact current/nominal CD and panel read. Combat setup and currency seeded; no artificial panel injection.');
 if(process.argv[3])await p.screenshot({path:process.argv[3]+'/actual-pickup-shop.png'});
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
