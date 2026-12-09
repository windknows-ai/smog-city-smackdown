'use strict';
const assert=require('node:assert/strict'), puppeteer=require('puppeteer-core');
(async()=>{
 const browser=await puppeteer.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.606;});
  await page.goto(process.argv[2]||'http://127.0.0.1:53054/');
  const results=await page.evaluate(()=>{
   const results=[];
   const fire=code=>{dispatchEvent(new KeyboardEvent('keydown',{code}));dispatchEvent(new KeyboardEvent('keyup',{code}));};
   const run=n=>{for(let i=0;i<n;i++)step();};
   for(const [pvp,level] of [[false,1],[false,2],[false,3],[true,1]]){
    for(const [charged,mode] of [[false,'both'],[true,'both'],...(level<3?[[true,'r-only']]:[])]){
     toTitle();startTraining('edison',pvp);
     Object.assign(G.training,{level,sparring:false,noCooldown:false,invincible:false,freeEnergy:false,unlimitedEnergy:false});
     G.truck=null;G.truckT=999999;if(G.pvp)G.pvp.chaos=false;
     const [p]=G.players,e=G.training.target,y=(GT+GB)/2;
     function place(x){Object.assign(e,{x,y,z:0,face:-1,hp:1000,maxHp:1000,inv:0,state:e.isP?'idle':'move',vx:0,vy:0,t:0,stun:0,rooted:0,hardStun:0,shield:0});}
     const earned=[];
     for(let i=0;i<33;i++){
      Object.assign(p,{x:300,y,z:0,face:1});place(335);
      fire('KeyJ');run(44);
      earned.push([p.sweat,!!p.sweatArm,1000-e.hp]);
     }
     if(!charged){p.sweatArm=false;p.sweat=0;} // A/B control: identical attack and combo history.
     p.x=300;p.y=y;p.face=1;
     const before=!!p.sweatArm,steps=[];
     if(level<3){
      for(const [code,slot,t] of [['KeyQ','gale',20],['KeyR','vac',20]]){
       if(mode==='r-only'&&slot==='gale')continue;
       place(495);fire(code);run(t);steps.push([slot,p.cds[slot]>0,!!p.sweatArm,!!p.srcTok?.perspiration,1000-e.hp]);
      }
     }
     place(500);fire('KeyE');run(50);
     results.push({pvp,level,charged,mode,earned,before,steps,bulb:{cast:p.cds.root>0,armed:!!p.sweatArm,boost:!!p.srcTok?.perspiration,damage:1000-e.hp}});
    }
   }
   return results;
  });
  assert.deepEqual(errors,[]);
  console.log('Sweat, 33 keyboard basic hits per case: '+JSON.stringify(results.map(({pvp,level,charged,mode,bulb})=>[pvp?'PvP':'PvE',level,charged,mode,Number(bulb.damage.toFixed(4))])));
  for(const r of results.filter(r=>r.charged)){
   assert.equal(r.before,true,'33 real L1 strikes must arm 99%');
   assert.equal(r.earned.length,33);
   assert.ok(r.earned.every(([s,a,d],i)=>d>0&&(i===32?s===0&&a:s===(i+1)*3&&!a)),JSON.stringify(r.earned));
   for(const [slot,cast,stillArmed,tok,damage] of r.steps){
    assert.ok(cast,slot+' must be successfully cast via keyboard');
    assert.equal(damage,0,slot+' no-damage rank must not deal damage');
    assert.ok(stillArmed&&!tok,slot+' spent the damage boost without a damaging payload');
   }
   const base=results.find(o=>o.pvp===r.pvp&&o.level===r.level&&!o.charged);
   assert.ok(r.bulb.cast&&r.bulb.boost&&!r.bulb.armed);
   assert.ok(r.bulb.damage>base.bulb.damage);
   if(!r.pvp)assert.ok(Math.abs(r.bulb.damage-2*base.bulb.damage)<1e-8);
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
