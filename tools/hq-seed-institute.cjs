'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
const root=path.resolve(__dirname,'..'),type={'.html':'text/html','.js':'application/javascript','.webp':'image/webp','.css':'text/css'};
const server=http.createServer((req,res)=>{
 const uri=new URL(req.url,'http://localhost').pathname;
 const file=path.resolve(root,'.'+(uri==='/'?'/index.html':uri));
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return res.writeHead(404).end();
 res.writeHead(200,{'Content-Type':type[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port+'/';
 const b=await pp.launch({headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding'],executablePath:process.env.CHROME_BIN||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
 const p=await b.newPage(),shots=process.argv[2],errors=[];p.on('pageerror',e=>errors.push(e.message));
 if(shots)fs.mkdirSync(shots,{recursive:true});
 await p.setViewport({width:1360,height:800});
 const snap=()=>p.evaluate(()=>InteractiveHeroLobby.snapshot());
 const key=k=>p.keyboard.press(k,{delay:90});
 const walk=async(k,pred,arg)=>{await p.keyboard.down(k);try{await p.waitForFunction(pred,{timeout:7000},arg);}finally{await p.keyboard.up(k);}};
 const route=async id=>{await p.click('#lobby-shortcut-toggle');await p.click('[data-lobby-route='+id+']');};
 const showHQ=()=>p.waitForSelector('#interactive-hero-lobby:not([hidden])');
 const balance=()=>p.evaluate(()=>({seeds:META.seeds,lv:META.lv.cr||0}));
 const screenshot=name=>shots?p.screenshot({path:path.join(shots,name+'.png')}):null;
 await p.goto(base+'?interactiveLobby=1&hqArt=old&seed=2');
 await p.waitForFunction(()=>G.state==='splash');await key('Enter');await showHQ();
 await walk('KeyW',v=>InteractiveHeroLobby.snapshot().y<=v,425);
 await walk('KeyA',v=>InteractiveHeroLobby.snapshot().x<=v,540);
 await walk('KeyW',()=>InteractiveHeroLobby.snapshot().near==='vault',null);
 const spot=await snap();assert.ok(spot.legal);
 await key('KeyX');await p.waitForSelector('#lobby-actions [data-lobby-seed-balance="0"]',{timeout:3500});
 assert.equal(await p.$eval('#lobby-actions [data-lobby-vault-scope]',e=>e.textContent.includes('connected dungeon preview')||e.textContent.includes('\u5730\u4e0b\u57ce\u9884\u89c8')),true);
 await p.click('[data-lobby-vault]');await p.waitForFunction(()=>G.state==='vault');
 await key('Digit3');await p.waitForFunction(()=>G.vMsg?.[1]==='Not enough seeds');
 assert.deepEqual(await balance(),{seeds:0,lv:0});
 await key('Escape');await showHQ();
 const afterRejected=await snap();
 assert.ok(Math.abs(spot.x-afterRejected.x)<5&&Math.abs(spot.y-afterRejected.y)<5,'vault backs out to same world position');
 await route('solo');await p.click('[data-lobby-solo]');await p.waitForSelector('#smog-roster[data-mode=solo] .roster-cta');
 await p.click('#smog-roster[data-mode=solo] .roster-cta');
 await p.waitForFunction(()=>G.state==='play'&&G.run&&!window.DungeonWorld?.active());
 // Jump to the existing 2-5 stage for a compact test. K.O. comes from actual J inputs, not injected damage or balance.
 await p.evaluate(()=>{RUN.world=1;RUN.stage=4;runEnter();});
 await p.waitForFunction(()=>G.enemies.some(e=>e.T.boss||e.mini),{timeout:12000});
 assert.deepEqual(await balance(),{seeds:0,lv:0},'a spawn does not earn seeds');
 for(let i=0;i<32;i++){
   const step=await p.evaluate(()=>{
    if(G.state==='rclear')return 'clear';
    const a=G.players[0],mob=G.enemies.find(e=>live(e)&&!e.remove);
    if(!mob)return 'wait';
    Object.assign(a,{state:'idle',x:450,y:418,z:0,face:1,vx:0,vy:0,inv:300,hp:a.maxHp});
    Object.assign(mob,{hp:.2,shield:0,stun:0,state:'hurt',x:477,y:418,z:0,vx:0,vy:0,vz:0});
    G.proj=[];G.truck=null;
    return mob.type;
   });
   if(step==='clear')break;
   if(step!=='wait')await key('KeyJ');
   await new Promise(r=>setTimeout(r,240));
 }
 await p.waitForFunction(()=>G.state==='rclear'&&G.rc.boss&&G.rc.seeds===4,{timeout:10000});
 assert.deepEqual(await balance(),{seeds:4,lv:0});await screenshot('hq-native-legacy-boss-seed-receipt');
 await key('Escape');await showHQ();
 await key('KeyX');await p.waitForSelector('#lobby-actions [data-lobby-seed-balance="4"]');
 await screenshot('hq-seed-institute-earned-balance');
 await p.click('[data-lobby-vault]');await p.waitForFunction(()=>G.state==='vault');
 await key('Digit3');await p.waitForFunction(()=>META.lv.cr===1);
 assert.deepEqual(await balance(),{seeds:0,lv:1});
 await screenshot('hq-native-vault-purchase');
 await key('Escape');await showHQ();await p.reload();await key('Enter');await showHQ();
 assert.deepEqual(await balance(),{seeds:0,lv:1},'native purchase persists after reload');
 await route('solo');await p.click('[data-lobby-solo]');await p.waitForSelector('#smog-roster[data-mode=solo] .roster-cta');
 await p.click('#smog-roster[data-mode=solo] .roster-cta');
 await p.waitForFunction(()=>G.state==='play'&&G.run&&!window.DungeonWorld?.active());
 assert.equal(await p.evaluate(()=>RUN.cr),15,'purchased native rank applies on a fresh classic run');
 await key('Escape');await p.waitForFunction(()=>G.state==='pause');await key('Backspace');await showHQ();
 await route('solo');await p.click('[data-lobby-connected]');await p.waitForSelector('[data-dungeon-hero=tesla]:enabled');
 await p.click('[data-dungeon-hero=tesla]');await p.waitForFunction(()=>DungeonWorld.active());
 assert.equal(await p.evaluate(()=>RUN.cr),0,'no permanent bonus leaks into isolated connected preview');
 assert.equal(await p.evaluate(()=>DungeonWorld.snapshot().seed),2);
 await screenshot('hq-connected-preview-no-meta-perks');
 await p.click('#lobby-return-from-preview');
  await Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded'}),p.click('[data-lobby-return-confirm]')]);
 await p.waitForFunction(()=>['splash','title'].includes(G.state));if(await p.evaluate(()=>G.state==='splash'))await key('Enter');await showHQ();
 assert.deepEqual(await balance(),{seeds:0,lv:1},'native balance intact across preview return');
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({station:'physical X',balanceBefore:0,rejectedPurchase:true,legacyBossSeeds:4,rankAfterReload:1,classicCredits:15,connectedCredits:0,returned:true}));
 }finally{await b.close();}
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>server.close());
