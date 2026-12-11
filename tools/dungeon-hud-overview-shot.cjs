// Screenshot the dungeon HUD skill row and the character overview panel (C). Usage: node hud-shot.cjs [hero]
const pp=require('puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const page=await b.newPage();const errs=[];page.on('pageerror',e=>errs.push(e.message));await page.setViewport({width:1280,height:720});
const hero=process.argv[2]||'leijun';
await page.goto('http://127.0.0.1:8775/?soloDungeon=1&soloDungeonPurification=1&soloDungeonCampaign=1&seed=51&dungeonHero='+hero);
await page.waitForFunction(()=>typeof G!=='undefined'&&G.state==='play'&&window.DungeonWorld?.active(),{timeout:30000});await sleep(1200);
await page.evaluate(()=>{RUN.sk.root=2;});await sleep(300);
await page.screenshot({path:'shots/hud-row.png',clip:{x:330,y:600,width:620,height:120}});
await page.keyboard.press('KeyC');await sleep(900);
await page.screenshot({path:'shots/overview.png'});
const sh=await page.evaluate(()=>{const s=[...document.querySelectorAll('*')].find(e=>e.scrollHeight>e.clientHeight+20&&getComputedStyle(e).overflowY!=='visible'&&e.clientHeight>300);if(s){s.scrollTop=s.scrollHeight;return s.className||s.id;}return null;});
await sleep(300);await page.screenshot({path:'shots/overview-bottom.png'});
console.log(sh,errs);await b.close();})();
