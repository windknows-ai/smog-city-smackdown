const pp=require('puppeteer-core');
(async()=>{const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const page=await b.newPage();const errs=[];page.on('pageerror',e=>errs.push(e.message));await page.setViewport({width:1280,height:720});
for(const lang of ['en','zh']){
await page.goto('http://127.0.0.1:8775/?soloDungeon=1&soloDungeonPurification=1&soloDungeonCampaign=1&seed=51');
await page.evaluate(l=>{if(LANG!==l)setLang(l);},lang);await page.reload();
await page.waitForSelector('[data-dungeon-hero=wukong]:not([disabled])');await new Promise(r=>setTimeout(r,1200));
await page.screenshot({path:'shots/picker-'+lang+'.png'});
const info=await page.evaluate(()=>{const bs=[...document.querySelectorAll('[data-dungeon-hero]')];const over=bs.filter(b=>{const s=b.querySelector('span');return s.scrollWidth>s.clientWidth+1;}).map(b=>b.dataset.dungeonHero);
 const order=bs.map(b=>b.dataset.role).join('');const list=document.querySelector('.dngHeroes');return {n:bs.length,over,sorted:order===[...order].sort().join(''),hscroll:list.scrollWidth>list.clientWidth};});
await page.click('.dngRoles [data-filter="3"]');await new Promise(r=>setTimeout(r,300));
const tank=await page.evaluate(()=>[...document.querySelectorAll('[data-dungeon-hero]')].filter(b=>!b.hidden).map(b=>b.dataset.dungeonHero));
await page.screenshot({path:'shots/picker-tank-'+lang+'.png'});
console.log(lang,JSON.stringify(info),tank.join(','));}
await page.click('[data-dungeon-hero=trump]');await new Promise(r=>setTimeout(r,1500));
console.log('started',await page.evaluate(()=>G.players[0]?.cls+' '+G.state),errs);await b.close();})();
