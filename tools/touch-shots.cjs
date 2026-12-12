'use strict';
// Phone / tablet screenshots with touch emulation (pointer:coarse). Usage: node tools/touch-shots.cjs [base] [outDir] [tag]
const pp=require('puppeteer-core'),fs=require('fs'),path=require('path');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const base=process.argv[2]||'http://127.0.0.1:8775/',out=process.argv[3]||'shots/touch',tag=process.argv[4]||'now';
const DEVICES={phone:{width:844,height:390,deviceScaleFactor:3,isMobile:true,hasTouch:true,isLandscape:true},
 tablet:{width:1180,height:820,deviceScaleFactor:2,isMobile:true,hasTouch:true,isLandscape:true}};
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 const report={};
 try{
  for(const [name,vp] of Object.entries(DEVICES)){
   const page=await b.newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message));
   await page.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Mobile Safari/537.36');
   await page.setViewport(vp);
   // HQ
   await page.goto(base);await page.waitForFunction(()=>typeof G!=='undefined'&&['splash','title'].includes(G.state));
   if(await page.evaluate(()=>G.state==='splash'))await page.touchscreen.tap(vp.width/2,vp.height/2);
   await sleep(2500);await page.screenshot({path:path.join(out,`${tag}-${name}-hq.png`)});
   // dungeon
   await page.goto(base+'?soloDungeon=1&soloDungeonPurification=1&soloDungeonCampaign=1&seed=51&dungeonHero=wukong');
   await page.waitForFunction(()=>typeof G!=='undefined'&&G.state==='play'&&window.DungeonWorld?.active(),{timeout:30000});await sleep(1500);
   await page.screenshot({path:path.join(out,`${tag}-${name}-dungeon.png`)});
   // classic fight (PvP vs CPU style screen via newGame)
   await page.goto(base+'?interactiveLobby=0');await page.waitForFunction(()=>typeof G!=='undefined'&&typeof newGame==='function');
   await page.evaluate(()=>{try{newGame();}catch(e){}});await sleep(2000);
   await page.screenshot({path:path.join(out,`${tag}-${name}-fight.png`)});
   report[name]={state:await page.evaluate(()=>G.state),errs};
   await page.close();
  }
 }finally{await b.close();}
 console.log(JSON.stringify(report));
})();
