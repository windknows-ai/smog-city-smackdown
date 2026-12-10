'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
const folder=path.resolve(__dirname,'..'),mimes={'.html':'text/html','.js':'application/javascript','.webp':'image/webp','.css':'text/css'};
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname, file=path.resolve(folder,'.'+(name==='/'?'/index.html':name));
 if(!file.startsWith(folder+path.sep)||!fs.existsSync(file)){res.writeHead(404);return res.end();}
 res.writeHead(200,{'Content-Type':mimes[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/';const shots=process.argv[2];
 const browser=await pp.launch({headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'],executablePath:process.env.CHROME_BIN||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const press=(page,key)=>page.keyboard.press(key,{delay:115});
  const clip=async(page,file)=>process.env.LOBBY_CLIPS==='1'&&shots?await page.screencast({path:path.join(shots,file+'.webm'),ffmpegPath:process.env.LOBBY_FFMPEG,overwrite:true}):null;
  const p=await browser.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));await p.setViewport({width:1360,height:800});
  const state=()=>p.evaluate(()=>G.state);
  if(process.env.LOBBY_ONLY_ONLINE!=='1'){
  await p.goto(url);await p.keyboard.press('Enter');await p.waitForFunction(()=>G.state==='title');assert.equal(await p.$('#interactive-hero-lobby:not([hidden])'),null,'plain route stays on original menu');
  await p.goto(url+'?interactiveLobby=1');
  const record=process.env.LOBBY_RECORD==='1'&&shots?await p.screencast({path:path.join(shots,'lobby-native-walkthrough.webm'),ffmpegPath:process.env.LOBBY_FFMPEG,overwrite:true}):null;
  await p.waitForFunction(()=>G.state==='splash');await p.keyboard.press('Enter');
  await p.waitForSelector('#interactive-hero-lobby:not([hidden])',{timeout:6000});
  const snap=()=>p.evaluate(()=>window.InteractiveHeroLobby.snapshot());
  let a=await snap();assert.equal(a.hero,'ranger');assert.equal(a.near,'heroes');
  await p.keyboard.press('Enter');await wait(80);assert.equal(await state(),'title','base does not queue native Enter');
  await p.keyboard.press('KeyX');await p.waitForSelector('#smog-roster[data-mode=heroes]');await p.keyboard.press('Escape');await p.waitForSelector('#interactive-hero-lobby:not([hidden])');
  await p.click('#lobby-nearby');await p.waitForSelector('#smog-roster[data-mode=heroes]');await p.keyboard.press('Escape');await p.waitForSelector('#interactive-hero-lobby:not([hidden])');
  await p.keyboard.down('KeyD');await p.waitForFunction(x=>InteractiveHeroLobby.snapshot().x>x+10,{timeout:4000},a.x);await p.keyboard.up('KeyD');
  let b=await snap();assert.ok(b.x>a.x+5,'WASD moves in world space');
  await p.keyboard.down('ArrowLeft');await p.keyboard.down('ArrowUp');await p.keyboard.press('KeyL');
  await wait(180);await p.keyboard.up('ArrowLeft');await p.keyboard.up('ArrowUp');let c=await snap();assert.ok(c.x<b.x-30&&c.y<b.y-30,'normalized top-left dash');
  assert.ok(Math.abs((b.x-c.x)-(b.y-c.y))<16,'diagonal axes match outside collision');
  await p.keyboard.press('KeyH');await p.waitForFunction(()=>G.state==='guide');
  await p.keyboard.press('Escape');await p.waitForSelector('#interactive-hero-lobby:not([hidden])');assert.ok(Math.abs((await snap()).x-c.x)<4,'restores same position');
  const route=async id=>{await p.keyboard.press('Escape');await p.click('[data-lobby-route='+id+']');};
  await route('heroes');await p.waitForSelector('#smog-roster[data-mode=heroes]');
  await p.click('#smog-roster [data-hero=tesla].roster-card');await p.click('#lobby-apply-hero');
  await p.waitForSelector('#interactive-hero-lobby:not([hidden])');assert.equal((await snap()).hero,'tesla');
  await route('archive');await p.waitForSelector('.lobby-records');assert.equal((await p.$$('.lobby-records [data-discovered=false]')).length,6,'only six executable preview enemy types, hidden initially');await p.keyboard.press('Escape');
  await route('settings');await p.waitForFunction(()=>G.state==='settings');await p.keyboard.press('Escape');await p.waitForSelector('#interactive-hero-lobby:not([hidden])');
  await route('vault');await p.click('[data-lobby-vault]');await p.waitForFunction(()=>G.state==='vault');await p.keyboard.press('Escape');await p.waitForSelector('#interactive-hero-lobby:not([hidden])');
  await route('training');await p.waitForSelector('#smog-roster[data-mode=training]');await p.keyboard.press('Enter');
  await p.waitForFunction(()=>G.state==='play'&&G.training?.target);assert.equal(await p.evaluate(()=>G.players[0].cls),'tesla');
  await p.keyboard.press('Escape');await p.waitForFunction(()=>G.state==='pause');await p.keyboard.press('Backspace');await p.waitForSelector('#interactive-hero-lobby:not([hidden])');
  await route('solo');await p.click('[data-lobby-solo]');await p.waitForSelector('#smog-roster[data-mode=solo]');await p.keyboard.press('Escape');await p.waitForSelector('#interactive-hero-lobby:not([hidden])');
  await route('relay');await p.waitForSelector('[data-lobby-host]');await p.click('[data-lobby-join]');await p.waitForFunction(()=>G.state==='joincode');await p.keyboard.type('ABCD');assert.equal(await p.evaluate(()=>typing),'ABCD');await p.keyboard.press('Escape');await p.waitForSelector('#interactive-hero-lobby:not([hidden])');
  assert.equal(await state(),'title');assert.ok(err.length===0,err.join('\n'));
  await p.reload();await p.keyboard.press('Enter');await p.waitForSelector('#interactive-hero-lobby:not([hidden])');assert.equal((await snap()).hero,'tesla');
  if(shots){fs.mkdirSync(shots,{recursive:true});await p.screenshot({path:path.join(shots,'lobby-desktop.png')});}
  await p.keyboard.down('ArrowUp');await p.keyboard.press('KeyL');await wait(1100);await p.keyboard.up('ArrowUp');
  const safe=await snap();assert.ok(safe.legal&&safe.y>=89,'dash and walk remain on valid geometry');
  const dungeonClip=await clip(p,'lobby-dungeon-real');
  await p.evaluate(()=>history.replaceState(null,'',location.pathname+'?interactiveLobby=1&seed=2'));await route('solo');await p.click('[data-lobby-connected]');await p.waitForSelector('[data-dungeon-hero=tesla]:enabled',{timeout:20000});
  await p.click('[data-dungeon-hero=tesla]');await p.waitForFunction(()=>DungeonWorld.active()&&G.players[0].cls==='tesla');
  const map=require('../dungeon-world/map.js').make(await p.evaluate(()=>DungeonWorld.snapshot().seed));
  const place=async(x,y)=>p.evaluate(({x,y})=>{const player=G.players[0];Object.assign(player,{x,y,vx:0,vy:0,z:0});DungeonWorld.bound(player,[x,y]);},{x,y});
  const room=map.rooms.find(r=>r.id==='fight-a');await place(room.x+room.w/2,room.y+room.h/2);
  await p.waitForFunction(()=>HqFieldRecords.read().monsters.gob?.seen>0);
  assert.equal(await p.evaluate(()=>HqFieldRecords.read().monsters.gob.kills),0);
  await p.evaluate(()=>{const enemy=G.enemies.find(x=>x.type==='gob');hitEnemy(enemy,{dmg:999,kb:8,unblock:true,by:G.players[0]},1);});
  await p.waitForFunction(()=>HqFieldRecords.read().monsters.gob.kills===1);
  // Isolate a legal start of the real chest flow; keep dungeon room lock mechanics unchanged.
  await p.reload();await p.waitForSelector('[data-dungeon-hero=tesla]:enabled');await p.click('[data-dungeon-hero=tesla]');
  const box=map.rooms.find(r=>r.id==='chest').props.find(o=>o.kind==='chest');
  await place(box.x,box.y+65);await p.waitForFunction(()=>DungeonWorld.snapshot().prompt.length>0);
  await p.keyboard.press('g');await p.waitForFunction(()=>DungeonWorld.snapshot().chest[0].openF!=null);
  assert.equal(await p.evaluate(()=>Object.keys(HqFieldRecords.read().items).length),0,'chest opening is not acquisition');
  await p.waitForFunction(()=>Object.values(HqFieldRecords.read().items).some(i=>i.kind==='energy'&&i.amount===28),{timeout:12000});
  assert.equal(await p.evaluate(()=>Object.keys(HqFieldRecords.read().items).length),1,'only settled energy, not currency, is collected');
  const shop=map.rooms.find(r=>r.id==='shop').props.find(o=>o.kind==='counter');await place(shop.x-95,shop.y+89);
  await p.waitForFunction(()=>DungeonWorld.snapshot().popup?.action==='buy');
  await p.keyboard.press('g');assert.ok(await p.evaluate(()=>Object.values(HqFieldRecords.read().items).every(i=>i.kind!=='heal')));
  await p.evaluate(()=>{RUN.cr=100;G.players[0].hp=30;});await p.keyboard.press('g');
  await p.waitForFunction(()=>Object.values(HqFieldRecords.read().items).some(i=>i.kind==='heal'&&i.source==='shop'&&i.amount>0));
  await p.click('#lobby-return-from-preview');
  await Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded',timeout:20000}),p.click('[data-lobby-return-confirm]')]);
  await p.waitForFunction(()=>['splash','title'].includes(G.state),{timeout:20000});if(await state()==='splash')await p.keyboard.press('Enter');await p.waitForSelector('#interactive-hero-lobby:not([hidden])');
  const returned=await snap();assert.equal(returned.hero,'tesla');assert.ok(Math.abs(returned.x-safe.x)<4&&Math.abs(returned.y-safe.y)<4,'preserves world position across real dungeon roundtrip');
  if(dungeonClip)await wait(900);
  await route('archive');await p.waitForSelector('.lobby-records [data-discovered=true]');assert.match(await p.$eval('.lobby-records',n=>n.textContent),/Litter Goblin/);if(shots)await p.screenshot({path:path.join(shots,'lobby-archive.png')});if(dungeonClip)await wait(2000);await p.keyboard.press('Escape');
  await route('relics');await p.waitForSelector('.lobby-records [data-discovered=true]');assert.match(await p.$eval('.lobby-records',n=>n.textContent),/28 EN/);if(shots)await p.screenshot({path:path.join(shots,'lobby-relics.png')});if(dungeonClip)await wait(2000);await p.keyboard.press('Escape');
  assert.deepEqual(err,[]);
  console.log('PASS HQ records: unknown catalog, native spawn/hit defeat, settled chest energy, blocked purchase, settled shop heal, no currency, durable return and rendering');
  if(dungeonClip)await dungeonClip.stop();
  if(record)await record.stop();
  const m=await browser.newPage();await m.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:1});
  await m.goto(url+'?interactiveLobby=1');await m.tap('#c');await m.waitForSelector('#lobby-touch');
  const before=await m.evaluate(()=>window.InteractiveHeroLobby.snapshot().x);await m.tap('[data-lobby-dash]');await wait(160);
  assert.ok(await m.evaluate(x=>window.InteractiveHeroLobby.snapshot().x>x+30,before),'touch dash moves');
  await m.tap('#lobby-shortcut-toggle');await m.tap('[data-lobby-route=settings]');await m.waitForFunction(()=>G.state==='settings');
  if(shots){await m.keyboard.press('Escape');await m.waitForSelector('#interactive-hero-lobby:not([hidden])');await m.screenshot({path:path.join(shots,'lobby-mobile.png')});}
  }
  if(process.env.LOBBY_TEST_ONLINE==='1'){
   const start=async()=>{
    const cx=await browser.createBrowserContext(),q=await cx.newPage();
    q.on('pageerror',e=>err.push(e.message));await q.setViewport({width:1100,height:690});
    await q.goto(url+'?interactiveLobby=1');await q.bringToFront();await q.keyboard.press('Enter');await q.waitForSelector('#interactive-hero-lobby:not([hidden])');
    await q.waitForFunction(()=>ROOM_TRIED&&ROOM,{timeout:10000});return q;
   };
   const host=await start(),guest=await start();
   const pvpClip=await clip(host,'lobby-pvp-real');
   await host.bringToFront();await host.click('#lobby-shortcut-toggle');await host.click('[data-lobby-route=pvp]');await host.click('[data-lobby-host]');
   await host.waitForFunction(()=>NET.room&&NET.code&&G.state==='lobby'&&RULES.mode>0,{timeout:15000});
   const code=await host.evaluate(()=>NET.code);
   await guest.bringToFront();await guest.click('#lobby-shortcut-toggle');await guest.click('[data-lobby-route=relay]');await guest.click('[data-lobby-join]');
   await guest.waitForFunction(()=>G.state==='joincode');await guest.keyboard.type(code);await guest.keyboard.press('Enter');
   await guest.waitForFunction(()=>NET.hostPeer&&NET.code===typing||!!NET.hostPeer,{timeout:15000});
   console.log('HQ relay joined; verifying lineups');
   await host.waitForFunction(()=>G.players.length>=2,{timeout:15000});
   assert.equal(await guest.evaluate(()=>NET.code.toUpperCase()),code);
   assert.deepEqual(err,[]);
   // Select real lineups and start using the native room controls.
   await host.bringToFront();await press(host,'ArrowDown');await press(host,'ArrowLeft');
   await host.waitForFunction(()=>RULES.fmt===1,{timeout:5000}).catch(async e=>{console.log('rules',await host.evaluate(()=>({fmt:RULES.fmt,row:LOBBY.row,state:G.state,sub:LOBBY.sub})));throw e;});
   await guest.waitForFunction(()=>RULES.fmt===1&&G.state==='lobby',{timeout:6000});
   const select=async q=>{
    await q.bringToFront();await press(q,'Enter');await q.waitForFunction(()=>LOBBY.sub==='pick');
    await q.waitForSelector('#smog-roster[data-mode=lobby] .roster-cta');await q.click('#smog-roster[data-mode=lobby] .roster-cta');await q.waitForFunction(()=>myLine().length===1&&LOBBY.sub==='room',{timeout:8000});
   };
   await select(guest);await host.waitForFunction(()=>G.players.some(p=>p.peer&&p.line.length===1));
   await select(host);console.log('HQ both lineups selected');await press(host,'Enter');
   for(const q of [host,guest])await q.waitForFunction(()=>G.state==='play'&&G.pvp?.st==='fight',{timeout:20000});
   // Pin a deterministic close-range test frame; damage must come from keys, not direct hit calls.
   await host.evaluate(()=>{G.pvp.chaos=false;G.truck=null;Object.assign(G.players[0],{x:428,y:416,z:0,face:1,vx:0,vy:0});Object.assign(G.players[1],{x:477,y:416,z:0,face:-1,vx:0,vy:0});});
   const hp=await host.evaluate(()=>G.players.map(p=>p.hp));
   await guest.bringToFront();await press(guest,'KeyQ');
   await host.waitForFunction(()=>G.pvp.stats[1]?.casts[0]>0,{timeout:8000});
   await host.waitForFunction(before=>G.players[0].hp<before,{timeout:8000},hp[0]);
   await guest.waitForFunction(before=>G.players[0].hp<before,{timeout:8000},hp[0]);
   const actual=await host.evaluate(()=>G.players.map(p=>({hero:p.cls,hp:p.hp})));
   await guest.waitForFunction(before=>Math.abs(G.players[0].hp-before)<=0.11,{timeout:5000},actual[0].hp);
   console.log('PASS guest keyboard Q executable and health loss agreed on both clients',actual);
   await host.bringToFront();await host.waitForFunction(()=>G.players[0].state==='idle');
   // Set a low-HP fixture only after real synchronized skill damage. Final strike is keyboard J.
   await host.evaluate(()=>{Object.assign(G.players[0],{x:428,y:416,z:0,face:1,vx:0,vy:0});Object.assign(G.players[1],{x:467,y:416,z:0,face:-1,vx:0,vy:0,hp:1});});
   await press(host,'KeyJ');
   for(const q of [host,guest])await q.waitForFunction(()=>G.state==='win'&&G.pvp?.champ===0,{timeout:12000});
   await guest.waitForFunction(()=>G.pvp.stats[1]?.casts[0]>0,{timeout:8000});
   if(pvpClip)await wait(1800);
   if(shots)await host.screenshot({path:path.join(shots,'lobby-pvp-result.png')});
   await guest.bringToFront();await guest.keyboard.press('Escape');await guest.waitForSelector('#interactive-hero-lobby:not([hidden])');
   await host.bringToFront();await host.keyboard.press('Escape');await host.waitForFunction(()=>G.state==='lobby');
   await host.keyboard.press('Escape');await host.waitForSelector('#interactive-hero-lobby:not([hidden])');
   assert.deepEqual(err,[]);if(pvpClip){await wait(1000);await pvpClip.stop();}
   console.log('PASS independent browser rooms: native host/join, lineups, start, real guest Q and host J, synchronized result, guest leave and host room/HQ return (position and finishing-HP fixtures)');
  }
  if(process.env.LOBBY_ONLY_ONLINE!=='1')console.log('PASS native hub: gated title, movement and diagonal dash, tutorial return, roster save, settings, vault, training and Solo selector, native join code, door/obstacle legality, real dungeon roundtrip, reload and mobile controls');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
