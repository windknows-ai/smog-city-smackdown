const pp=require('puppeteer-core');
(async()=>{const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const page=await b.newPage();const errs=[];page.on('pageerror',e=>errs.push(e.message));await page.setViewport({width:1280,height:720});
await page.goto('http://127.0.0.1:8775/?soloDungeon=1&soloDungeonPurification=1&soloDungeonCampaign=1&seed=51');
await page.waitForSelector('[data-dungeon-hero=gojo]');await page.click('[data-dungeon-hero=gojo]');await new Promise(r=>setTimeout(r,1500));
const L='QWERASDFGJKLI';const out=[];
for(const [meter,typed] of [[301,'all'],[501,'all'],[501,5],[501,2],[201,'all']]){
 await page.evaluate(m=>{const p=G.players[0];RUN.ult=true;p.meter=m;p.pveUltCD=0;p.state='idle';p.inv=0;},meter);
 await page.keyboard.press('KeyI');await new Promise(r=>setTimeout(r,250));
 const seq=await page.evaluate(()=>G.players[0].qte&&G.players[0].qte.seq);
 if(!seq){out.push({meter,err:'no qte',st:await page.evaluate(()=>G.players[0].state)});continue;}
 if(meter===501&&typed==='all')await page.screenshot({path:'D:/Documents/smog-claude-tools/shots/qte.png'});
 const n=typed==='all'?seq.length:typed;
 for(let i=0;i<n;i++){await page.keyboard.press('Key'+L[seq[i]]);await new Promise(r=>setTimeout(r,60));}
 if(typed!=='all'){const wrong=L.split('').map((c,i)=>i).find(i=>i!==seq[n]);await page.keyboard.press('Key'+L[wrong]);}
 await new Promise(r=>setTimeout(r,300));
 const res=await page.evaluate(()=>({st:G.players[0].state,tier:G.players[0].ultTier,meter:G.players[0].meter}));
 out.push({meter,keys:seq.length,typed:n,...res});
 await new Promise(r=>setTimeout(r,3500));
 await page.evaluate(()=>{const p=G.players[0];p.pveUltCD=0;});
}
console.log(JSON.stringify(out,null,0),errs);await b.close();})();
