const pp=require('puppeteer-core');
const expose='window.CampaignAudit=()=>({S,resetFloor,trigger,spawnWave});\n';
(async()=>{const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const page=await b.newPage();await page.setRequestInterception(true);
page.on('request',async r=>{const u=new URL(r.url());if(u.pathname.endsWith('/dungeon-world/runtime.js')){const js=await fetch(u).then(s=>s.text());const key="document.addEventListener('DOMContentLoaded',boot,{once:true});";return r.respond({status:200,contentType:'application/javascript',body:js.replace(key,expose+key)});}return r.continue();});
await page.goto('http://127.0.0.1:8775/?soloDungeon=1&soloDungeonPurification=1&soloDungeonCampaign=1&seed=51');
await page.waitForSelector('[data-dungeon-hero=wukong]');await page.click('[data-dungeon-hero=wukong]');await new Promise(r=>setTimeout(r,1200));
const res=await page.evaluate(()=>{const A=CampaignAudit(),{S}=A,out={};
 for(const f of [1,3,6,8,11]){S.floor=f;A.resetFloor(S.seed,false);G.enemies.length=0;const r=S.map.rooms.find(r=>r.type==='fight');A.trigger(r);A.spawnWave();
  out[f]=G.enemies.filter(e=>!e.dead).map(e=>e.type+' hp'+Math.round(e.maxHp)+' dmg'+(e.T.dmg)+(e.dmgK?'x'+e.dmgK.toFixed(2):'')+(e.elite?' E':''));}
 return {out,diff:RUN.diff,eDmgFn:typeof eDmg==='function'?eDmg.toString().slice(0,300):null};});
console.log(JSON.stringify(res,null,1));await b.close();})();
