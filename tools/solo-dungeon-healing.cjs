'use strict';
const assert=require('node:assert/strict'),pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
(async()=>{
 const browser=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.argv[2]||'http://127.0.0.1:54390/?soloDungeon=1&seed=2');
  await page.click('[data-dungeon-hero=wukong]:enabled');
  const result=await page.evaluate(()=>{
   const p=G.players[0];p.hp=30;
   const fromGeneric=restoreHp(p,7);
   const beforeDodge=p.hp;perfectDodge(p);
   const fromDodge=p.hp-beforeDodge;
   const beforeSkill=p.hp,explicit=healP(p,10),fromSkill=p.hp-beforeSkill;
   const beforePickup=p.hp;G.pickups.push({x:p.x,y:p.y,z:0,vz:0,t:0});
   return {fromGeneric,fromDodge,explicit,fromSkill,beforePickup};
  });
  assert.equal(result.fromGeneric,0);assert.equal(result.fromDodge,0);
  assert.ok(Math.abs(result.fromSkill-6.5)<.0001);assert.equal(result.explicit,6.5);
  await new Promise(r=>setTimeout(r,350));assert.equal(await page.evaluate(()=>G.players[0].hp),result.beforePickup);
  await page.evaluate(()=>{const p=G.players[0];G.pickups.push({x:p.x,y:p.y,z:0,vz:0,t:0,roleHeal:true});});
  await page.waitForFunction(hp=>G.players[0].hp>hp,{timeout:4000},result.beforePickup);
  const key=await page.evaluate(()=>{const p=G.players[0];p.cls='leijun';applyClass(p);p.hp=30;p.meter=250;p.state='idle';const i=classOf(p).sk.findIndex(s=>s[0]==='ljcharge');return 'qerf'[i];});
  assert.ok(key);await page.keyboard.press(key);
  await page.waitForFunction(()=>G.players[0].hp>33,{timeout:5000});
  assert.deepEqual(errors,[]);console.log('PASS dungeon blocks generic, dodge and ground heals; native skill and skill-created pack still heal.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
