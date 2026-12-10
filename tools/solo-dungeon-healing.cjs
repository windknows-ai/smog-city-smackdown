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
   p.state='dash';p.t=12;G.slow=0;
   const ordinary=hurtPlayer(p,9,1,0),ordinaryHp=p.hp;
   p.t=5;
   const perfect=hurtPlayer(p,9,1,0),perfectHp=p.hp;
   const duplicate=hurtPlayer(p,9,1,0),duplicateHp=p.hp;
   G.slow=0;
   const recontact=hurtPlayer(p,9,1,0),recontactHp=p.hp;
   p.hp=p.maxHp-3;p.dodgeHealT=G.frame-61;G.slow=0;
   const capped=hurtPlayer(p,9,1,0),capMissing=p.maxHp-p.hp;
   p.hp=30;p.state='idle';p.inv=0;G.slow=0;
   const beforeSkill=p.hp,explicit=healP(p,10),fromSkill=p.hp-beforeSkill;
   const beforePickup=p.hp;G.pickups.push({x:p.x,y:p.y,z:0,vz:0,t:0});
   return {fromGeneric,ordinary,ordinaryHp,perfect,perfectHp,duplicate,duplicateHp,recontact,recontactHp,capped,capMissing,explicit,fromSkill,beforePickup};
  });
  assert.equal(result.fromGeneric,0);
  for(const k of ['ordinary','perfect','duplicate','recontact','capped'])assert.equal(result[k],'dodge');
  assert.equal(result.ordinaryHp,30);assert.equal(result.perfectHp,42);
  assert.equal(result.duplicateHp,42);assert.equal(result.recontactHp,42);assert.equal(result.capMissing,0);
  assert.ok(Math.abs(result.fromSkill-6.5)<.0001);assert.equal(result.explicit,6.5);
  await new Promise(r=>setTimeout(r,350));assert.equal(await page.evaluate(()=>G.players[0].hp),result.beforePickup);
  await page.evaluate(()=>{const p=G.players[0];G.pickups.push({x:p.x,y:p.y,z:0,vz:0,t:0,roleHeal:true});});
  await page.waitForFunction(hp=>G.players[0].hp>hp,{timeout:4000},result.beforePickup);
  const key=await page.evaluate(()=>{const p=G.players[0];p.cls='leijun';applyClass(p);p.hp=30;p.meter=250;p.state='idle';const i=classOf(p).sk.findIndex(s=>s[0]==='ljcharge');return 'qerf'[i];});
  assert.ok(key);await page.keyboard.press(key);
  await page.waitForFunction(()=>G.players[0].hp>33,{timeout:5000});
  assert.deepEqual(errors,[]);console.log('PASS native dungeon hit resolver: regular dodge 0 HP; perfect dodge exactly 12 HP; repeated contact 0 HP; caps at max HP; generic and ground heals still blocked; native healing skill and skill-created pack still heal.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
