// Screenshot the dungeon minimap on a few floors. Usage: node mini-shot.cjs
const pp=require('puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const page=await b.newPage();const errs=[];page.on('pageerror',e=>errs.push(e.message));await page.setViewport({width:1280,height:720});
await page.goto('http://127.0.0.1:8775/?soloDungeon=1&soloDungeonPurification=1&soloDungeonCampaign=1&seed=51&dungeonHero=wukong');
await page.waitForFunction(()=>typeof G!=='undefined'&&G.state==='play'&&window.DungeonWorld?.active(),{timeout:30000});await sleep(1200);
const box=await page.evaluate(()=>{const c=document.querySelector('canvas');const r=c.getBoundingClientRect();return {x:r.left,y:r.top,k:r.width/960};});
const clip={x:box.x+780*box.k,y:box.y+16*box.k,width:175*box.k,height:150*box.k};
await page.screenshot({path:'shots/mini-1.png',clip});
console.log(JSON.stringify(await page.evaluate(()=>DungeonWorld.snapshot().visited)),errs);await b.close();})();
