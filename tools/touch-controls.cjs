'use strict';
// Real touch input on an emulated phone (844x390, hasTouch): joystick moves the hero, attack/skill buttons act,
// the dungeon "Use" button opens a chest, pause menu works, join-code field fills `typing`, QTE uses tap-able prompts.
// Usage: node tools/touch-controls.cjs [http://127.0.0.1:8775/]
const pp=require('puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const base=process.argv[2]||'http://127.0.0.1:8775/';
const vp={width:844,height:390,deviceScaleFactor:2,isMobile:true,hasTouch:true,isLandscape:true};
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 const out={},errs=[];
 try{
  const page=await b.newPage();page.on('pageerror',e=>errs.push(e.message));await page.setViewport(vp);
  const cdp=await page.target().createCDPSession();
  const touch=async(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],i)=>({x,y,id:i}))});
  const centre=sel=>page.$eval(sel,e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];});
  const tapHold=async(sel,ms=120)=>{const c=await centre(sel);await touch('touchStart',[c]);await sleep(ms);await touch('touchEnd',[]);};
  // ---- classic fight ----
  await page.goto(base+'?interactiveLobby=0');await page.waitForFunction(()=>typeof G!=='undefined'&&typeof newGame==='function');
  await page.evaluate(()=>{newGame();G.waves=[];G.enemies=[];});await sleep(900);
  out.on=await page.evaluate(()=>window.TouchControls?.on&&!document.getElementById('tc').hidden);
  const x0=await page.evaluate(()=>G.players[0].x);
  await touch('touchStart',[[150,300]]);for(let i=1;i<=6;i++){await touch('touchMove',[[150+i*10,300]]);await sleep(30);}await sleep(900);
  const x1=await page.evaluate(()=>G.players[0].x);await touch('touchEnd',[]);await sleep(200);
  out.stickMovesRight=x1-x0;
  await tapHold('#tc .b.light');await sleep(60);out.attack=await page.evaluate(()=>{const p=G.players[0];return p.state+'/'+(p.atk?.id||'');});
  await sleep(700);
  await page.evaluate(()=>{const p=G.players[0];p.meter=500;p.cds.gale=0;});
  await tapHold('#tc .b.gale');await sleep(80);out.skillQ=await page.evaluate(()=>{const p=G.players[0];return {state:p.state,cast:p.cast?.k||p.cast||null,cd:p.cds.gale|0};});
  // pause
  await sleep(900);await tapHold('#tc .top .sq');await sleep(250);
  out.pause=await page.evaluate(()=>[G.state,!document.querySelector('#tc .menu').hidden]);
  const rb=await page.$$('#tc .menu button');const rc=await rb[0].boundingBox();await touch('touchStart',[[rc.x+rc.width/2,rc.y+rc.height/2]]);await touch('touchEnd',[]);await sleep(250);
  out.resume=await page.evaluate(()=>G.state);
  // QTE: touch -> codes off, tap-able prompt row shown
  out.qte=await page.evaluate(async()=>{const p=G.players[0];startQte(p,2);await new Promise(r=>setTimeout(r,200));const r={codes:p.qte?.codes,row:!document.querySelector('#tc .qte').hidden,labels:[...document.querySelectorAll('#tc .qte .sq')].map(e=>e.textContent).join('')};p.qte=null;p.state='idle';return r;});
  // join code
  await page.evaluate(()=>{G.state='joincode';typing='';});await sleep(200);
  await page.tap('#tc .join input');await page.keyboard.type('ab12x');await sleep(100);
  out.join=await page.evaluate(()=>typing);
  await page.evaluate(()=>{G.state='title';typing=null;});
  // ---- dungeon ----
  await page.goto(base+'?soloDungeon=1&soloDungeonPurification=1&soloDungeonCampaign=1&seed=51&dungeonHero=wukong');
  await page.waitForFunction(()=>typeof G!=='undefined'&&G.state==='play'&&window.DungeonWorld?.active(),{timeout:30000});await sleep(1200);
  const d0=await page.evaluate(()=>({x:G.players[0].x,y:G.players[0].y}));
  await touch('touchStart',[[150,300]]);for(let i=1;i<=6;i++){await touch('touchMove',[[150,300-i*10]]);await sleep(30);}await sleep(700);
  const d1=await page.evaluate(()=>({x:G.players[0].x,y:G.players[0].y}));await touch('touchEnd',[]);await sleep(200);
  out.dungeonStickUp=Math.round(d0.y-d1.y);
  out.dungeonJumpHidden=await page.evaluate(()=>document.querySelector('#tc .b.jump').hidden);
  out.useHiddenAway=await page.evaluate(()=>document.querySelector('#tc .b.interact').hidden);
  // walk next to the chest via snapshot coordinates, then tap Use
  await page.evaluate(()=>{const s=DungeonWorld.snapshot();const c=s.chest[0];const p=G.players[0];p.x=c.x;p.y=c.y+40;});await sleep(400);
  out.useShownNear=await page.evaluate(()=>!document.querySelector('#tc .b.interact').hidden);
  await tapHold('#tc .b.interact');await sleep(250);
  out.chestOpened=await page.evaluate(()=>DungeonWorld.snapshot().chest[0].openF!=null);
  out.oldDungeonPadHidden=await page.evaluate(()=>getComputedStyle(document.querySelector('.dng-mobile')).display==='none');
 }finally{await b.close();}
 console.log(JSON.stringify(out),errs);
 const ok=out.on&&out.stickMovesRight>20&&/^atk\//.test(out.attack)&&out.skillQ.cd>0&&out.pause[0]==='pause'&&out.pause[1]&&out.resume==='play'
  &&out.qte.codes===false&&out.qte.row&&out.join==='AB12X'&&out.dungeonStickUp>15&&out.dungeonJumpHidden&&out.useHiddenAway&&out.useShownNear&&out.chestOpened&&out.oldDungeonPadHidden&&!errs.length;
 console.log(ok?'PASS touch controls drive movement, attacks, skills, pause, QTE, join code and dungeon Use':'FAIL');if(!ok)process.exitCode=1;
})();
