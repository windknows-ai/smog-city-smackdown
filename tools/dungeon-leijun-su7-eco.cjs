// Lei Jun: SU7 run distance in the dungeon, and Mi Ecosystem life/reach PvE vs PvP.
const pp=require('puppeteer-core');const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const page=await b.newPage();const errs=[];page.on('pageerror',e=>errs.push(e.message));await page.setViewport({width:1280,height:720});
await page.goto('http://127.0.0.1:8775/?soloDungeon=1&soloDungeonPurification=1&soloDungeonCampaign=1&seed=51&dungeonHero=leijun');
await page.waitForFunction(()=>typeof G!=='undefined'&&G.state==='play'&&window.DungeonWorld?.active(),{timeout:30000});await sleep(1000);
const out={};
for(const lv of [1,3]){
 out['su7_lv'+lv]=await page.evaluate(async lv=>{const p=G.players[0];RUN.sk.gale=lv;p.cds.gale=0;p.meter=500;const x0=p.x;let maxD=0;
  p.buf.gale=5;for(let i=0;i<300;i++){await new Promise(r=>setTimeout(r,16));maxD=Math.max(maxD,Math.abs(p.x-x0));if(i>20&&p.state!=='cast'&&!G.hk?.some(o=>o.kind==='car'))break;}
  return {maxDist:Math.round(maxD),endOffset:Math.round(p.x-x0)};},lv);
 await sleep(400);
}
out.ecoPve=await page.evaluate(async()=>{const p=G.players[0];p.cds.beam=0;p.meter=500;p.buf.beam=5;await new Promise(r=>setTimeout(r,500));
 const g=(G.hk||[]).filter(o=>o.eco);return {n:g.length,life:g[0]?.life,fanX:LEI_ECO.fanX,speakerX:LEI_ECO.speakerX,vacY:LEI_ECO.vacY};});
out.ecoPvp=await page.evaluate(()=>{const old=G.pvp;G.pvp={};const r={life:LEI_ECO.life,fanX:LEI_ECO.fanX,speakerX:LEI_ECO.speakerX,vacY:LEI_ECO.vacY,body:LEI_ECO.speakerBody};G.pvp=old;return r;});
out.text=await page.evaluate(()=>matchSkillText('leijun',3,false).body.split('\n').slice(0,2));
console.log(JSON.stringify(out,null,1),errs);await b.close();})();
