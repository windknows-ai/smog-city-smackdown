'use strict';
// Stage progression integration; all G input is native. Combat state/position
// is explicitly fixture-assisted; this does not stand in for 15 natural clears.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core'),floor=require('../dungeon-world/biome-floor');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.webp':'image/webp','.css':'text/css','.svg':'image/svg+xml'};
const server=http.createServer((q,res)=>{
 const u=new URL(q.url,'http://127.0.0.1'),f=path.resolve(root,'.'+decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname));
 if(!f.startsWith(root+path.sep)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile()){res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);
});
const withHQ=process.argv.includes('--hq');
const run=floor.makeRun(2,[['C1-T01'],['C2-T01'],['C3-T01']]);
// #7 (2026-12-11): the room mix is rolled per floor; use the same rule as the game (seed 2).
const mapAt=(c,s)=>floor.make(run,c,s,{composition:floor.campaignComposition(2,(c-1)*5+s)});
(async()=>{
 await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',resolve).on('error',reject));
 const base='http://127.0.0.1:'+server.address().port;
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const p=await b.newPage(),errs=[];
  await p.setViewport({width:1260,height:760});
  p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))errs.push(r.status()+' '+r.url());});
  await p.goto(base+'/?soloDungeon=1&soloDungeonPurification=1&soloDungeonCampaign=1&seed=2&dungeonReplace=1'+(withHQ?'&fromInteractiveLobby=1&hqCampaignPreview=1':''));
  await p.click('[data-dungeon-hero=wukong]:enabled');
  const read=()=>p.evaluate(()=>DungeonWorld.snapshot());
  assert.equal((await read()).campaignStage,'1-1','new route must expose actual stage');
  const wait=(fn,...args)=>p.waitForFunction(fn,{timeout:8500},...args);
  const put=([x,y])=>p.evaluate(([x,y])=>{
   const player=G.players[0];
   Object.assign(player,{x,y,z:0,vx:0,vy:0,vz:0,state:'idle',t:0});
   DungeonWorld.bound(player,[x,y]);
  },[x,y]);
  const carry=()=>p.evaluate(()=>{const q=G.players[0];return [q.hp,q.meter,RUN.cr,RUN.sk.gale,RUN.gear?.vest??0,RUN.ult];});
  const equipment=()=>p.evaluate(()=>{const q=G.players[0];return {kit:DungeonWorld.campaignEquipment(q),hp:q.hp,max:q.maxHp,damage:runEquipmentDamage(q),meta:RUN.mt??null};});
  const dummyDamage=()=>p.evaluate(()=>{
   const q=G.players[0],e=mkEnemy('gob'),combo=G.combo;
   Object.assign(e,{x:q.x+34,y:q.y,z:0,hp:1000,maxHp:1000,state:'move',shield:0});G.combo=0;
   hitEnemy(e,{dmg:10,kb:0,hs:0,shake:0,noMeter:true,by:q},1); G.combo=combo;
   return 1000-e.hp;
  });
  const preEquipmentDamage=await dummyDamage();assert.ok(preEquipmentDamage>0);
  await p.evaluate(()=>{const q=G.players[0];RUN.cr=71;RUN.sk.gale=2;RUN.gear={vest:1};q.hp=81;q.meter=96;window.campaignTestRun=RUN;window.campaignTestPlayer=q;});
  const completed=[],seeds=new Set();
  for(let n=0;n<15;n++){
   const chapter=Math.floor(n/5)+1,stage=n%5+1,id=chapter+'-'+stage,next=n===14?'3-6':stage===5?(chapter+1)+'-1':chapter+'-'+(stage+1);
   await wait(()=>DungeonWorld.snapshot().transition==null);
   const map=mapAt(chapter,stage),snap=await read();
   assert.deepEqual([snap.campaignStage,snap.campaignChapter,snap.biome,snap.seed,snap.floor],[id,chapter,'C'+chapter+'-T01',map.seed,n+1]);
   assert.ok(!seeds.has(snap.seed));seeds.add(snap.seed);
   assert.deepEqual(snap.visited,['start']);
   assert.ok(!snap.done&&snap.fighting===null&&snap.closed.length===0);
   const room=map.rooms.find(r=>r.id==='boss'),portal=room.props.find(o=>o.kind==='portal');
   await put([room.x+room.w/2,room.y+72]);
   await wait(()=>G.enemies.some(e=>e._dungeonRoom==='boss'&&!e.dead));
   const boss=await p.evaluate(()=>G.enemies.find(e=>e._dungeonRoom==='boss'&&(e.mini||e.T.boss||e._puriPart==='body')));
   assert.ok(boss && (chapter===1&&stage===5?boss._puriPart==='body':stage===5?boss.T.boss:boss.mini),id+' wrong native encounter type');
   assert.ok((await read()).doors>0);
   await put([portal.x,portal.y+24]);
   await p.keyboard.press('e');
   assert.notEqual((await read()).transition?.kind,'exit',id+' portal must not fire during locked fight');
   // let the game consume that G press before the scripted kill, or it can fire the portal the instant the room clears
   await p.evaluate(()=>new Promise(r=>{const f0=G.frame;const w=()=>G.frame-f0>=4?r():requestAnimationFrame(w);w();}));
   await p.evaluate(()=>{for(const e of G.enemies.slice())if(!e.dead){kill(e,1,{kb:8,by:G.players[0]});poof(e);}G.mols.length=0;});
   await wait(()=>DungeonWorld.snapshot().cleared.includes('boss'));
   await put([portal.x,portal.y+24]); // the E press above casts E in the locked fight, and skill aim (2026-12-12) may step the hero toward the boss
   await wait(()=>DungeonWorld.snapshot().popup?.icon==='portal');
   const before=await carry();
   assert.equal(before[5],chapter>1||stage===5,id+' ult must unlock only after the 1-5 boss');
   if(n<14)assert.equal((await equipment()).kit,null,'final-floor kit cannot land early');
   await p.keyboard.press('e');
   await wait(next=>DungeonWorld.snapshot().campaignStage===next,next);
   const after=await carry();
   assert.deepEqual([after[0],...after.slice(3)],[before[0],...before.slice(3)],id+' health, build and unlocked skill must carry unchanged through portal');
   // Existing native regeneration can tick during the portal effect.
   assert.ok(after[1]>=before[1]&&(after[1]-before[1]<2||(after[1]-before[1]>=50&&after[1]-before[1]<52)),id+' energy reset or unexpected gain');
   assert.ok(after[2]>=before[2],id+' credits lost at portal');
   assert.ok(await p.evaluate(()=>RUN===window.campaignTestRun&&G.players[0]===window.campaignTestPlayer),id+' reset the live run/player objects');
   assert.equal(await p.evaluate(()=>G.enemies.length===0||DungeonWorld.snapshot().done),true);
   if(next==='3-5'){
    const k=await equipment();assert.deepEqual(k,{kit:{damageFloor:2.3,hpFloor:275,hpApplied:150},hp:before[0],max:275,damage:2.3,meta:null});
    assert.deepEqual((await read()).pickupFeed.map(x=>[x.stat,x.amount]),[['damage-percent',130],['hp',150]]);
    assert.ok(Math.abs((await dummyDamage())/preEquipmentDamage-2.3)<1e-9,'the floor scales a native damage settlement, not merely a displayed value');
    await p.evaluate(()=>{RUN.mt={dmg:50};});assert.equal((await equipment()).damage,2.5,'real better gear/legacy bonuses must beat the floor without stacking it');
    await p.evaluate(()=>{delete RUN.mt;});
    await wait(()=>DungeonWorld.snapshot().transition==null);
    await p.keyboard.press('c');await p.waitForSelector('[data-gear=campaign-final-floor]');
    await p.keyboard.press('Escape');
   }
   completed.push([id,next,boss.type,before[0],before[1],before[2]]);
  }
  const final=await read();
  assert.equal(final.campaignStage,'3-6');assert.equal(final.done,true);assert.equal(final.floor,15);
  assert.equal((await equipment()).max,275,'leaving the final floor cannot compound the grant');
  assert.equal(await p.$('#dngNext'),null);
  assert.match(await p.$eval('.dng-overlay h2',el=>el.textContent),/3-6/);
  await p.keyboard.press('e');assert.equal((await read()).campaignStage,'3-6');
  if(withHQ){
   if(process.env.CAMPAIGN_HQ_SHOT)await p.screenshot({path:process.env.CAMPAIGN_HQ_SHOT});
   await Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded'}),p.click('#dngCampaignBack')]);
   assert.equal(new URL(p.url()).searchParams.get('interactiveLobby'),'1');
   await p.waitForFunction(()=>['splash','title'].includes(G.state));
   if(await p.evaluate(()=>G.state==='splash'))await p.keyboard.press('Enter');
   await p.waitForSelector('#interactive-hero-lobby:not([hidden])');
   assert.deepEqual(errs,[]);
   console.log('PASS 15 native G transitions, fixture-assisted combat and 3-6 completion → HQ.',JSON.stringify(completed));
   return;
  }
  await p.click('#dngAgain');await wait(()=>DungeonWorld.snapshot().campaignStage==='1-1');
  assert.deepEqual(await equipment(),{kit:null,hp:125,max:125,damage:1,meta:null});
  assert.deepEqual((await carry()).slice(2),[0,1,0,false]);
  await p.evaluate(()=>{G.state='over';});
  await p.waitForSelector('[data-campaign-settlement=failed] #dngCampaignBack');
  await Promise.all([p.waitForNavigation(),p.click('#dngCampaignBack')]);
  await p.waitForSelector('[data-dungeon-hero=wukong]:enabled');
  const legacy=await b.newPage();await legacy.goto(base+'/?soloDungeon=1&soloDungeonPurification=1&soloDungeonPurificationBoss=1&seed=2');
  await legacy.click('[data-dungeon-hero=wukong]:enabled');
  assert.equal(await legacy.evaluate(()=>DungeonWorld.snapshot().campaignStage??null),null);
  assert.equal(await legacy.evaluate(()=>DungeonWorld.campaignEquipment(G.players[0])),null);
  assert.deepEqual(errs,[]);
  console.log('PASS 15 G transitions and separate 3-6 results; body/build unchanged; old Purification baseline untouched.',JSON.stringify(completed));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
