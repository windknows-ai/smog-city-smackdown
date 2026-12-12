'use strict';
// Classic adventure (roguelike solo / co-op run) is removed (2026-12-11): no title-menu row, no HQ route, no continue,
// codex "play" opens training, rooms never start a co-op run, old classic saves are kept but no longer launchable; dungeon still starts.
// Usage: node tools/no-classic-adventure.cjs [http://127.0.0.1:8775/]
const pp=require('puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const base=process.argv[2]||'http://127.0.0.1:8775/';
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 const out={},errs=[];
 try{
  const page=await b.newPage();page.on('pageerror',e=>errs.push(e.message));await page.setViewport({width:1280,height:720});
  await page.evaluateOnNewDocument(()=>{try{localStorage.setItem('ssm_run',JSON.stringify({v:1,hero:'ranger',world:1,stage:2}));}catch(e){}});
  await page.goto(base+'?interactiveLobby=0');await page.waitForFunction(()=>typeof G!=='undefined'&&typeof menuStep==='function');
  if(await page.evaluate(()=>G.state==='splash'))await page.keyboard.press('Enter');await sleep(600);
  out.menu=await page.evaluate(()=>MENU.map(m=>m[0]));
  out.savedRunRetained=await page.evaluate(()=>JSON.parse(localStorage.getItem('ssm_run')).stage===2);
  out.pick=await page.evaluate(()=>{const r={};const go=(k)=>{G.state='title';NET.status='';menuStep({[k]:true});const s=G.state+'/'+(G.selMode||'');G.state='title';return s;};
    r.heroes=go('pick3');r.settings=go('pick4');r.vault=go('pick5');r.training=go('pick6');return r;});
  out.dex=await page.evaluate(()=>{openSelect('heroes');G.state='dex';DEX.i=0;const M={start:true};try{dexStep(M);}catch(e){return 'err '+e.message;}const s=G.state+'/'+G.selMode;G.state='title';return s;});
  out.funcs=await page.evaluate(()=>({startSolo:typeof startSolo,coRunStart:typeof coRunStart,runsRule:RULES.run}));
  // HQ adapter route('solo') must not start anything
  await page.goto(base);await page.waitForFunction(()=>typeof G!=='undefined'&&['splash','title'].includes(G.state));
  if(await page.evaluate(()=>G.state==='splash'))await page.keyboard.press('Enter');await sleep(1500);
  out.portal=await page.evaluate(()=>{const s=window.InteractiveHeroLobby?.snapshot?.();return s?Object.keys(s):null;});
  // dungeon still boots
  await page.goto(base+'?soloDungeon=1&soloDungeonPurification=1&soloDungeonCampaign=1&seed=51&dungeonHero=wukong');
  await page.waitForFunction(()=>typeof G!=='undefined'&&G.state==='play'&&window.DungeonWorld?.active(),{timeout:30000});
  out.dungeon=await page.evaluate(()=>DungeonWorld.snapshot().campaignStage);
 }finally{await b.close();}
 console.log(JSON.stringify(out),errs);
 const ok=!out.menu.includes('SOLO')&&out.menu[0]==='HOST ONLINE'&&out.savedRunRetained&&out.pick.heroes.startsWith('select/heroes')&&out.pick.settings.startsWith('settings')
  &&out.pick.vault.startsWith('vault')&&out.pick.training.startsWith('select/training')&&/training/.test(out.dex)&&out.funcs.startSolo==='undefined'&&out.funcs.coRunStart==='undefined'
  &&out.funcs.runsRule===0&&out.dungeon==='1-1'&&!errs.length;
 console.log(ok?'PASS classic adventure removed; menu, codex, rooms and dungeon still work':'FAIL');if(!ok)process.exitCode=1;
})();
