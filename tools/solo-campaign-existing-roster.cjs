'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:54422/?soloDungeon=1&soloDungeonPurification=1&soloDungeonCampaign=1&seed=2';
const evidence=process.argv[3];
(async()=>{
 const b=await pp.launch({headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding'],executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
  const p=await b.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))errors.push(r.status()+' '+r.url());});
  const open=async(page,u=url)=>{
   await page.goto(u,{waitUntil:'domcontentloaded'});
   await page.waitForSelector('[data-dungeon-hero]:enabled',{timeout:20000});
   assert.deepEqual(await page.evaluate(()=>[typeof GRETA_VIS,typeof TRUMP_VIS]),['object','object'],'classic script dependencies loaded');
  };
  await p.evaluateOnNewDocument(()=>{localStorage.setItem('ssm_lang','zh');});
  await p.setViewport({width:1280,height:760});await open(p);
  const info=await p.evaluate(()=>{
   const list=[...document.querySelectorAll('[data-dungeon-hero]')];
   return {ids:list.map(x=>x.dataset.dungeonHero),expected:CLASS_ORDER,localized:list.every(x=>x.innerText===L(CLASSES[x.dataset.dungeonHero].name)),zh:LANG,overflow:document.querySelector('.dngHeroes').scrollHeight>document.querySelector('.dngHeroes').clientHeight};
  });
  assert.deepEqual(info.ids,info.expected);assert.equal(info.ids.length,51);
  assert.equal(info.zh,'zh');assert.ok(info.localized&&info.overflow);
  assert.equal(await p.evaluate(async()=>{const imgs=[...document.querySelectorAll('.dngHeroes img')];for(const img of imgs){img.loading='eager';await img.decode();}return imgs.filter(img=>img.naturalWidth>0).length;}),51);
  if(evidence)await p.screenshot({path:evidence});
  const rep=(process.env.CAMPAIGN_ROSTER_IDS?.split(',')||['ranger','musk','picasso','einstein','wukong','tesla','gojo','bolt','lubu','oppenheimer']).filter(id=>info.ids.includes(id));
  const smoke=[];
  for(const id of rep){
   await open(p);const css='[data-dungeon-hero='+id+']:enabled';
   await p.click(css);
   await p.waitForFunction(id=>DungeonWorld.snapshot()?.hero===id,{timeout:8500},id);
   const start=await p.evaluate(()=>DungeonWorld.snapshot());
   assert.equal(start.campaignStage,'1-1');assert.equal(start.current,'start');
   await p.keyboard.press('KeyD',{delay:155});
   const now=await p.evaluate(()=>DungeonWorld.snapshot());
   assert.ok(now.x>start.x,'native movement failed '+id);
   await p.keyboard.press('KeyQ',{delay:55});
   const cast=await p.evaluate(()=>DungeonWorld.snapshot());
   assert.ok(cast.cd.gale>0,'native Q failed '+id);
   // Controlled loss fixture only. Actual clicks on results retry and return to the picker.
   await p.evaluate(()=>{G.state='over';});
   await p.waitForSelector('[data-campaign-settlement=failed]');
   await p.click('#dngAgain');
   await p.waitForFunction(id=>G.state==='play'&&DungeonWorld.snapshot()?.hero===id&&DungeonWorld.snapshot().campaignStage==='1-1',{timeout:8500},id);
   await p.evaluate(()=>{G.state='over';});
   await p.waitForSelector('[data-campaign-settlement=failed]');
   await Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded'}),p.click('#dngCampaignBack')]);
   await p.waitForSelector(css);
   smoke.push([id,cast.cd.gale,Math.round(now.x-start.x)]);
  }
  const matrix=[];
  if(process.argv.includes('--all')){
   const queue=info.ids.filter(id=>!rep.includes(id));
   await Promise.all([1].map(async()=>{
    const tab=await b.newPage();await tab.setViewport({width:1280,height:760});
    let current;tab.on('pageerror',e=>errors.push(current+': '+e.message));
    tab.on('requestfailed',req=>{if(/heroes\/.*\.js/.test(req.url())&&!/ABORTED/.test(req.failure()?.errorText))errors.push(current+': '+req.url()+' '+req.failure()?.errorText);});
    try{while(queue.length){
     const id=queue.shift();current=id;await open(tab);await tab.click('[data-dungeon-hero='+id+']:enabled');
     await tab.waitForFunction(id=>DungeonWorld.snapshot()?.hero===id && DungeonWorld.snapshot()?.campaignStage==='1-1' && G.state==='play',{timeout:8500},id);
     await tab.keyboard.press('KeyQ',{delay:70});
     await tab.waitForFunction(()=>DungeonWorld.snapshot()?.cd.gale>0,{timeout:4400});
     matrix.push(id);console.log('native launch and Q:',id);
    }}finally{await tab.close();}
   }));
   assert.deepEqual([...matrix,...rep].sort(),info.ids.slice().sort());
  }
  const plain=new URL(url);plain.searchParams.delete('soloDungeonCampaign');
  await open(p,plain.href);
  assert.deepEqual(await p.$$eval('[data-dungeon-hero]',nodes=>nodes.map(x=>x.dataset.dungeonHero)),['wukong','tesla']);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({picker:info.ids.length,zh:info.zh,legacy:['wukong','tesla'],representative:smoke,additionalLaunchAndQ:matrix,errors}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
