'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:54419/?interactiveLobby=1',shots=process.argv[3];
const pause=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await pp.launch({headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding'],executablePath:process.env.CHROME_BIN||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const page=await b.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  if(shots)fs.mkdirSync(shots,{recursive:true});
  const shot=n=>shots?page.screenshot({path:path.join(shots,n+'.png')}):null;
  const key=k=>page.keyboard.press(k,{delay:80});
  const show=()=>page.waitForSelector('#interactive-hero-lobby:not([hidden])',{timeout:10000});
  const snap=()=>page.evaluate(()=>InteractiveHeroLobby.snapshot());
  const walk=async(k,judge,x)=>{await page.keyboard.down(k);try{await page.waitForFunction(judge,{timeout:8000},x);}finally{await page.keyboard.up(k);}};
  const route=async id=>{await key('Escape');await page.click('[data-lobby-route='+id+']');};
  const landHQ=async()=>{await page.waitForFunction(()=>['splash','title'].includes(G.state));if(await page.evaluate(()=>G.state==='splash'))await key('Enter');await show();};
  const modal=()=>page.$eval('#lobby-actions:not([hidden])',x=>({kind:x.dataset.kind,text:x.innerText,actions:[...x.querySelectorAll('button')].map(btn=>btn.innerText)}));
  await page.setViewport({width:1360,height:800});await page.goto(url);await landHQ();
  await route('pvp');let m=await modal();assert.equal(m.kind,'pvp');assert.match(m.actions[0],/创建 PvP 房|Host PvP/);
  await shot('hq-arena-vs-communication');
  await page.click('#lobby-actions [data-lobby-join]');m=await modal();
  assert.equal(m.kind,'relay');assert.match(m.actions[0],/输入房间码|Join by code/);assert.match(m.actions[1],/旧版合作房|legacy co-op/);
  await shot('hq-communication-room-code');
  await key('Escape');
  // No fixture positions or teleport: go around the hero console to the north portal.
  await walk('KeyD',v=>InteractiveHeroLobby.snapshot().x>=v,867);
  await walk('KeyW',()=>InteractiveHeroLobby.snapshot().near==='solo');
  const start=await snap();assert.ok(start.legal);await key('KeyX');m=await modal();assert.equal(m.kind,'solo');
  assert.match(m.actions[0],/开始单人地下城|Play solo dungeon/);assert.match(m.actions[1],/经典单人|Classic solo/);
  assert.equal(await page.$('#lobby-actions [data-lobby-host]'),null);
  await shot('hq-solo-native-portal');
  async function launch(){
   assert.equal(await page.evaluate(()=>document.activeElement?.dataset.lobbyConnected),'true');
   await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),key('Enter')]);
   const u=new URL(page.url());assert.equal(u.searchParams.get('soloDungeon'),'1');assert.equal(u.searchParams.get('fromInteractiveLobby'),'1');
   assert.ok(!u.searchParams.has('seed')&&!u.searchParams.has('soloDungeonCampaign'));
   await page.waitForSelector('[data-dungeon-hero=tesla]:enabled',{timeout:20000});
  }
  await launch();await page.click('[data-dungeon-hero=tesla]');await page.waitForFunction(()=>DungeonWorld.active());
  const state=await page.evaluate(()=>DungeonWorld.snapshot());assert.equal(state.floor,1);assert.equal(state.current,'start');assert.equal(state.hero,'tesla');
  await page.click('#lobby-return-from-preview');await page.waitForSelector('#lobby-return-confirm[open]');
  const stopped=await page.evaluate(()=>DungeonWorld.snapshot().clock);
  await pause(180);assert.equal(await page.evaluate(()=>DungeonWorld.snapshot().clock),stopped,'return confirmation pauses only this solo run');
  await shot('hq-solo-return-confirmation');
  await key('Enter');await page.waitForSelector('#lobby-return-confirm[open]',{hidden:true});
  assert.equal(await page.evaluate(()=>DungeonWorld.snapshot().seed),state.seed,'cancel keeps exact run');
  await key('KeyD');const continued=await page.evaluate(()=>DungeonWorld.snapshot());assert.ok(continued.x>state.x,'still playable after cancelling return');
  await page.click('#lobby-return-from-preview');
  await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),page.click('[data-lobby-return-confirm]')]);
  await landHQ();const returned=await snap();
  assert.ok(Math.abs(start.x-returned.x)<4&&Math.abs(start.y-returned.y)<4&&returned.legal,'exact legal hallway position restored');
  await pause(160);await key('KeyX');await launch(); // re-open the ready-to-play route from the exact station after a real exit
  assert.equal(await page.$('#lobby-return-confirm[open]'),null);
  await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),page.click('#lobby-return-from-preview')]);
  await landHQ();assert.equal((await snap()).near,'solo');
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({modeSeparation:true,physicalXY:[start.x,start.y],launchByEnter:true,realDungeon:[state.floor,state.current,state.hero],cancelContinues:true,returnXY:[returned.x,returned.y],relaunch:true,unstartedReturn:true,scriptErrors:errors}));
 }finally{await b.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
