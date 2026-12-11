'use strict';
const assert=require('node:assert/strict'),pp=require(process.env.SOLO_PUPPETEER);
(async()=>{const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 const p=await b.newPage(), errors=[];p.on('pageerror',e=>errors.push(e.message));await p.setViewport({width:1280,height:780});
 const url='http://127.0.0.1:54390/?soloDungeon=1&seed=2';
 for(const h of ['wukong','tesla']){
  await p.goto(url);await p.click('[data-dungeon-hero='+h+']:enabled');
  await p.keyboard.press('Space');assert.equal(await p.evaluate(()=>G.players[0].z),0);
  const expected=await p.evaluate(()=>CLASSES[G.players[0].cls].sk.map(s=>s[0]));
  for(const [i,k] of ['q','e','r','f'].entries()){
   await p.evaluate(()=>{G.players[0].meter=180;});await p.keyboard.press(k);
   await p.waitForFunction(name=>G.players[0].cast===name,{timeout:2400},expected[i]);
   if(h==='wukong'&&k==='q')await p.waitForFunction(()=>G.players[0].z>10,{timeout:1800});
   await p.waitForFunction(()=>['idle','walk'].includes(G.players[0].state),{timeout:6000});
  }
  await p.keyboard.press('i');assert.equal(await p.evaluate(()=>RUN.ult),false);
  await p.evaluate(()=>{RUN.ult=true;const z=G.players[0];z.meter=ultCost(1,z);});await p.keyboard.press('i');await p.waitForFunction(()=>G.players[0].state==='ult',{timeout:4000});assert.equal(await p.evaluate(()=>G.players[0].cls),h);
 }
 const t=await b.newPage();t.on('pageerror',e=>errors.push(e.message));await t.setViewport({width:844,height:390,deviceScaleFactor:1,isMobile:true,hasTouch:true,isLandscape:true});await t.goto(url);await t.tap('[data-dungeon-hero=tesla]');assert.equal(await t.$('[data-action=jump]'),null);
 const at=await t.$eval('#dngStick',e=>{const r=e.getBoundingClientRect();return [Math.round(r.left+r.width/2),Math.round(r.top+r.height/2)];});
 const cd=await t.createCDPSession();await cd.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:at[0],y:at[1]}]});await cd.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:at[0]-25,y:at[1]}]});try{await t.waitForFunction(()=>DungeonWorld.snapshot().x<2680,{timeout:3000});}finally{await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 await t.tap('[data-action=gale]');await t.waitForFunction(()=>DungeonWorld.snapshot().cd.gale>0,{timeout:4000});
 await t.screenshot({path:process.env.TEMP+'/smog-dungeon-mobile.png'});
 assert.deepEqual(errors,[]);
 console.log('PASS actual native skill inputs Q/E/R/F/I for both sample roles, Wukong remains airborne in Q, and touch movement/skill without jump.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
