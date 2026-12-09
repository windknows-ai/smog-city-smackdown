'use strict';
const assert=require('node:assert/strict');
const pp=require('puppeteer-core');
(async()=>{
 const browser=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const p=await browser.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.stack));
  await p.goto(process.argv[2]||'http://127.0.0.1:53196/',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>typeof runNew==='function'&&!!G);
  const outcome=await p.evaluate(()=>{
    MODE='solo';PVP=null;RUNON=false;runNew('ranger');
    Object.assign(RUN,{world:1,stage:1,seed:3124});runEnter();
    const y=(GT+GB)/2;
    Object.assign(G.players[0],{x:180,y,z:0});
    const damaged=spawn('bot'),full=spawn('bot'),shaman=spawn('shaman');
    for(const [enemy,x] of [[damaged,490],[full,520],[shaman,475]]) Object.assign(enemy,{x,y,z:0,vx:0,vy:0,state:'move'});
    damaged.hp=Math.round(damaged.maxHp*.6); const before=damaged.hp,fullHp=full.hp;
    const expected=Math.min(damaged.maxHp-before,Math.round(damaged.maxHp*.3)*HEAL_BOOST);
    G.spawnT=100; startWindup(shaman,'heal');
    globalThis.soloCheck={damaged,full,before,fullHp,expected,frame:G.frame};
    return {initialWave:G.wave,stage:runTag()};
  });
  await p.waitForFunction(()=>G.frame>soloCheck.frame+86||false,{timeout:4000}).catch(()=>{});
  assert.deepEqual(errors,[],'the native game loop must not throw while a shaman heals');
  const state=await p.evaluate(()=>{
    const s=soloCheck,p=G.players[0];const {damaged,full,expected}=s;
    const heal={delta:damaged.hp-s.before,expected,fullDelta:full.hp-s.fullHp,ward:damaged.ward,frames:G.frame-s.frame};
    const visited=new Set([G.wave]);let steps=0;
    for(;steps<7000&&G.state==='play';steps++){
      p.hp=p.maxHp;
      if(steps%63===0)for(const e of G.enemies.slice())if(!e.dead)kill(e,1,{kb:8,by:p});
      step();visited.add(G.wave);if(steps%12===0)render();
    }
    return {heal,waves:[...visited],state:G.state,steps};
  });
  assert.equal(outcome.initialWave,0);assert.equal(outcome.stage,'2-2');
  assert.ok(state.heal.frames>86);assert.ok(Math.abs(state.heal.delta-state.heal.expected)<1e-8);assert.equal(state.heal.fullDelta,0);
  assert.ok(state.heal.ward>0);assert.deepEqual(state.waves,[0,1,2]);assert.equal(state.state,'rclear');
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({outcome,state,errors}));
 } finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});