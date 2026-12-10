/* Isolated native smoke: injected test values are not product economy or art. */
'use strict';
const a=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
const makeMap=require('../dungeon-world/map.js').make;
const root=path.resolve(__dirname,'..');
const kinds={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
const srv=http.createServer((q,r)=>{
 const u=new URL(q.url,'http://127.0.0.1');const f=path.resolve(root,'.'+decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname));
 if(!f.startsWith(root+path.sep)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile()){r.writeHead(404).end();return;}
 r.writeHead(200,{'Content-Type':kinds[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);
});
const wait=(page,fn,...args)=>page.waitForFunction(fn,{timeout:12000},...args);
(async()=>{
 await new Promise((resolve,reject)=>srv.listen(0,'127.0.0.1',resolve).on('error',reject));
 const url='http://127.0.0.1:'+srv.address().port;
 const b=await pp.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await b.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setViewport({width:1360,height:800});
  await page.evaluateOnNewDocument(()=>{
   window.__DUNGEON_GROWTH_FIXTURE_RULES__={
    stats:{maxHp:{min:1,max:500,combine:(base,entries)=>base+entries.reduce((n,m)=>n+m.value,0)}},
    upgrades:{wukong:{Q:{cost:()=>1}}},
    relics:{},augmentations:{trail:{hero:'wukong',skill:'Q',effect:'test-trail',name:'测试云迹',maxStacks:1},ring:{hero:'wukong',skill:'E',effect:'test-ring',name:'测试回旋',maxStacks:1},guard:{hero:'wukong',skill:'R',effect:'test-guard',name:'测试守势',maxStacks:1}}
   };
  });
  await page.goto(url+'/?soloDungeon=1&soloDungeonGrowth=1&seed=2');
  await page.waitForSelector('[data-dungeon-hero=wukong]:enabled');await page.click('[data-dungeon-hero=wukong]:enabled');
  a.ok(await page.evaluate(()=>window.DungeonWorld.growthSnapshot?.()),'expected growth state in opted-in isolated run');
  const run=()=>page.evaluate(()=>({progress:DungeonWorld.growthSnapshot(),world:DungeonWorld.snapshot(),hp:G.players[0].hp,maxHp:G.players[0].maxHp,rank:runSk(G.players[0]).gale}));
  const initial=await run();a.equal(initial.progress.points,0);a.equal(initial.rank,1);
  a.equal(initial.progress.relics.normal.length,6);a.equal(initial.progress.relics.boss.length,3);
  a.equal(await page.evaluate(()=>window.__DUNGEON_GROWTH_TEST__.queue({id:'points',kind:'points',amount:1})),true);
  a.equal(await page.evaluate(()=>DungeonWorld.growthSnapshot().points),0,'launching pickup must not grant it');
  a.equal(await page.evaluate(()=>window.__DUNGEON_GROWTH_TEST__.queue({id:'points',kind:'points',amount:1})),false,'same reward cannot spawn twice');
  await wait(page,()=>DungeonWorld.growthSnapshot().points===1);
  await page.keyboard.press('c');await page.waitForSelector('[data-growth=inventory]');
  a.equal(await page.$$eval('[data-slot-kind=normal]',xs=>xs.length),6);
  a.equal(await page.$$eval('[data-slot-kind=boss]',xs=>xs.length),3);
  await page.click('[data-open-skill=gale]');
  await page.click('[data-growth-upgrade=Q]');
  await wait(page,()=>document.querySelector('[data-growth-points]')?.dataset.growthPoints==='0');
  await page.keyboard.press('Escape');
  const up=await run();a.equal(up.rank,2);a.equal(up.progress.points,0);a.equal(up.world.credits,initial.world.credits);
  const qPreview=await page.evaluate(()=>window.__DUNGEON_GROWTH_TEST__.preview('Q'));
  a.equal(qPreview.level,2);a.equal(qPreview.max,3);a.ok(qPreview.next.cooldownSeconds<qPreview.current.cooldownSeconds);
  await page.keyboard.press('q');await wait(page,()=>G.players[0].lastSkLv===2);
  a.equal(await page.evaluate(()=>G.players[0].cdMax.gale),Math.round(qPreview.current.cooldownSeconds*60));
  a.equal(await page.evaluate(()=>window.__DUNGEON_GROWTH_TEST__.dispatch({id:'bad-i',type:'upgrade',skill:'I'}).status),'unavailable-skill');
  await wait(page,()=>G.players[0].state==='idle'&&G.players[0].z===0);
  a.equal(await page.evaluate(()=>window.__DUNGEON_GROWTH_TEST__.queue({id:'point-for-boundary',kind:'points',amount:1})),true);
  await wait(page,()=>DungeonWorld.growthSnapshot().points===1);
  a.equal(await page.evaluate(()=>window.__DUNGEON_GROWTH_TEST__.dispatch({id:'bad-i-available-point',type:'upgrade',skill:'I'}).status),'unavailable-skill');
  a.equal((await run()).progress.points,1,'a rejected I request must preserve available points');
  const checkUltimateCard=async(lastCast,locked)=>{
   await page.keyboard.press('c');await page.waitForSelector('#dngCharacterSheet[open]');
   await page.click('[data-open-skill=ult]');
   const card=await page.evaluate(()=>{
    const p=G.players[0],element=document.querySelector('[data-skill=ult]');
    return {locked:element.dataset.locked,lastCast:element.dataset.lastCastTier,nominal:Number(element.dataset.nominal),cd:Number(element.dataset.cooldown),
     expectedCd:p.pveUltCD,expectedNominal:PVE_CD_EXTRA,
     tiers:[...element.querySelectorAll('[data-ult-charge-tier]')].map(x=>[Number(x.dataset.ultChargeTier),Number(x.dataset.ultChargeCost)]),
     costs:Array.from({length:5},(_,i)=>[i+1,ultCost(i+1,p,false)]),
     disabled:element.querySelector('[data-growth-upgrade=I]').disabled};
   });
   a.equal(card.locked,String(locked)); a.equal(card.lastCast,String(lastCast));
   a.deepEqual(card.tiers,card.costs,'growth C must show the five native cast tiers and exact costs');
   a.equal(card.cd,card.expectedCd);a.equal(card.nominal,card.expectedNominal);a.equal(card.disabled,true);
   await page.keyboard.press('Escape');
  };
  await checkUltimateCard(0,true);
  const iPreview=await page.evaluate(()=>window.__DUNGEON_GROWTH_TEST__.preview('I'));
  a.equal(iPreview.available,false);a.equal(iPreview.next,null);a.ok(iPreview.current.energy>0);
  await wait(page,()=>G.players[0].state==='idle'&&G.players[0].z===0);
  a.equal(await page.evaluate(()=>window.__DUNGEON_GROWTH_TEST__.queue({id:'cap',kind:'stat',stat:'maxHp',value:20})),true);
  await wait(page,max=>G.players[0].maxHp===max,initial.maxHp+20);
  a.equal((await run()).hp,initial.hp,'raising max HP does not heal');
  a.equal((await run()).progress.stats.maxHp.final,initial.maxHp+20,'overview reports the actual actor total');
  a.equal(await page.evaluate(()=>window.__DUNGEON_GROWTH_TEST__.queue({id:'timed',kind:'buff',stat:'maxHp',value:9,duration:100})),true);
  await wait(page,max=>G.players[0].maxHp===max,initial.maxHp+29);
  a.equal((await run()).hp,initial.hp);
  await page.keyboard.press('c');await page.waitForSelector('[data-growth=buffs]');
  const timeRemaining=await page.evaluate(()=>DungeonWorld.growthSnapshot().buffs[0].remaining);
  await new Promise(r=>setTimeout(r,220));
  a.equal(await page.evaluate(()=>DungeonWorld.growthSnapshot().buffs[0].remaining),timeRemaining,'Solo C pauses the actual buff clock');
  await page.keyboard.press('Escape');
  await wait(page,max=>G.players[0].maxHp===max&&DungeonWorld.growthSnapshot().buffs.length===0,initial.maxHp+20);
  const counter=makeMap(2).rooms.find(r=>r.id==='shop').props.find(o=>o.kind==='counter');
  const beforeShop=await page.evaluate(({x,y})=>{const p=G.players[0];Object.assign(p,{x,y,z:0,vx:0,vy:0,state:'idle',t:0});DungeonWorld.bound(p,[x,y]);RUN.cr=300;return {...runSk(p)};},{x:counter.x-187,y:counter.y+88});
  await wait(page,()=>DungeonWorld.snapshot().popup?.icon==='scroll');
  await page.keyboard.press('g');await wait(page,()=>DungeonWorld.snapshot().pickupFeed.some(x=>x.kind==='scroll'));
  const afterShop=await page.evaluate(()=>({ranks:{...runSk(G.players[0])},growth:DungeonWorld.growthSnapshot().skills}));
  const purchased=Object.keys(beforeShop).find(k=>afterShop.ranks[k]>beforeShop[k]);a.ok(purchased);
  a.equal(afterShop.growth[{gale:'Q',root:'E',vac:'R',beam:'F'}[purchased]],afterShop.ranks[purchased]);
  a.equal(await page.evaluate(()=>window.__DUNGEON_GROWTH_TEST__.queue({id:'offer',kind:'offer',pool:['trail','ring','guard'],seed:23})),true);
  await page.waitForSelector('[data-growth-offer=offer]');
  a.equal(await page.$$eval('[data-growth-offer=offer] [data-growth-option]',xs=>xs.length),3);
  await page.click('[data-growth-cancel=offer]');
  await page.waitForSelector('[data-growth-resume=offer]');
  await page.click('[data-growth-resume=offer]');
  await page.waitForSelector('[data-growth-option=trail]');await page.click('[data-growth-option=trail]');
  await wait(page,()=>DungeonWorld.growthSnapshot().augmentations.trail===1);
  a.deepEqual((await run()).progress.augmentations,{trail:1},'selection grants exactly the chosen record');
  a.equal((await run()).progress.augmentationDetails.trail.name,'测试云迹','overview uses the granted item name, not its ID');
  await page.keyboard.press('Escape');
  // Use a fixture-assisted kill to reach the unmodified physical floor exit;
  // this does not measure damage, kill-time or boss difficulty.
  const place=(x,y)=>page.evaluate(({x,y})=>{const p=G.players[0];Object.assign(p,{x,y,z:0,vx:0,vy:0,state:'idle',t:0});DungeonWorld.bound(p,[x,y]);},{x,y});
  const map=makeMap(2),boss=map.rooms.find(r=>r.id==='boss'),portal=map.rooms.find(r=>r.id==='exit').props.find(o=>o.kind==='portal');
  await place(boss.x+boss.w/2,boss.y+boss.h/2);
  await wait(page,()=>G.enemies.some(e=>e.type==='golem'&&!e.dead));
  const nativeI=await page.evaluate(()=>{const p=G.players[0];p.meter=ultCost(2,p,false);return {cost:p.meter};});
  await page.keyboard.press('i');
  await wait(page,()=>G.players[0].qte?.T===2);
  const directions=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','j','k'];
  const sequence=await page.evaluate(()=>[...G.players[0].qte.seq]);
  for(const [i,key] of sequence.entries()){
   await page.keyboard.press(directions[key]);
   if(i<sequence.length-1)await wait(page,n=>G.players[0].qte?.i===n,i+1);
  }
  await wait(page,()=>G.players[0].state==='ult'&&G.players[0].ultTier===2);
  const cast=await page.evaluate(()=>({meter:G.players[0].meter,cd:G.players[0].pveUltCD,clock:PVE_CD_EXTRA,stop:G.tstop,points:DungeonWorld.growthSnapshot().points}));
  a.ok(nativeI.cost>0);a.equal(cast.meter,0,'native Tier II must spend its native energy cost');
  a.ok(cast.cd>0&&cast.cd<=cast.clock);a.equal(cast.stop,0);a.equal(cast.points,1);
  await checkUltimateCard(2,false);
  await page.evaluate(()=>{const e=G.enemies.find(e=>e.type==='golem'&&!e.dead);kill(e,1,{kb:8,by:G.players[0]});poof(e);});
  await wait(page,()=>DungeonWorld.snapshot().cleared.includes('boss'));
  await place(portal.x,portal.y+55);await wait(page,()=>DungeonWorld.snapshot().popup?.icon==='portal');
  await page.keyboard.press('g');await page.waitForSelector('#dngNext',{timeout:12000});await page.click('#dngNext');
  await wait(page,()=>DungeonWorld.snapshot().floor===2);
  const carried=await run();a.equal(carried.progress.runId,initial.progress.runId);a.equal(carried.progress.augmentations.trail,1);
  a.equal(carried.rank,afterShop.ranks.gale);a.equal(carried.maxHp,initial.maxHp+20);
  await page.click('#dngReset');await wait(page,()=>DungeonWorld.growthSnapshot().points===0&&runSk(G.players[0]).gale===1);
  const reset=await run();a.equal(reset.maxHp,initial.maxHp);a.notEqual(reset.progress.runId,up.progress.runId);
  await page.goto(url+'/?soloDungeon=1&seed=2');await page.waitForSelector('[data-dungeon-hero=wukong]:enabled');await page.click('[data-dungeon-hero=wukong]:enabled');
  a.equal(await page.evaluate(()=>DungeonWorld.growthSnapshot()),null);
  a.equal(await page.evaluate(()=>window.__DUNGEON_GROWTH_TEST__),undefined);
  const noCfg=await b.newPage();await noCfg.goto(url+'/?soloDungeon=1&soloDungeonGrowth=1&seed=2');
  await noCfg.waitForSelector('[data-dungeon-hero=wukong]:enabled');await noCfg.click('[data-dungeon-hero=wukong]:enabled');
  a.equal(await noCfg.evaluate(()=>DungeonWorld.growthSnapshot()),null,'query alone does not configure growth');await noCfg.close();
  await page.goto(url+'/?soloDungeonGrowth=1');
  a.equal(await page.evaluate(()=>window.DungeonWorld),undefined,'normal entry cannot activate growth');
  await page.evaluate(()=>{
   startTraining('wukong',true);
   const p=G.players[0];p.meter=400;
  });
  await page.keyboard.press('c');
  a.equal(await page.$('#dngCharacterSheet'),null,'ordinary PvP must not expose Solo growth overview');
  await page.keyboard.press('i');
  await wait(page,()=>G.players[0].state==='ult'&&G.players[0].ultTier===1);
  a.equal(await page.evaluate(()=>G.players[0].pveUltCD),0,'ordinary PvP must keep its own cooldown');
  a.deepEqual(errors,[]);console.log('PASS native growth: pickup settles once, C raises native Q rank/cooldown, I locked preview + native QTE Tier II without point spend, max-HP no heal, timed buff pauses/expires, G scroll sync, three-choice cancel/resume/select, fixture-assisted native floor carry and reset, legacy/no-config isolation.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>srv.close());
