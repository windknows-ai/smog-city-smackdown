'use strict';
// #7 rooms per floor (2026-12-11): 6 rooms 15% (start, boss, shop, 3 fights), 7-8 rooms 65% (start, boss, elite, shop,
// chest 50%, rest fights), 9 rooms 20% (start, boss, 2 elites, shop, chest, 3 fights). Samples 2,000 real campaign floors.
// Usage: node tools/dungeon-room-mix.cjs [http://127.0.0.1:8775/]
const pp=require('puppeteer-core');
const base=process.argv[2]||'http://127.0.0.1:8775/';
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 const errs=[];let r;
 try{
  const page=await b.newPage();page.on('pageerror',e=>errs.push(e.message));
  const local=new URL(base);if(!['127.0.0.1','localhost'].includes(local.hostname))throw Error('local room audit only');
  await page.setRequestInterception(true);
  page.on('request',async req=>{
   const u=new URL(req.url());if(u.origin!==local.origin&&!['data:','blob:'].includes(u.protocol))return req.abort();
   if(!u.pathname.endsWith('/dungeon-world/runtime.js'))return req.continue();
   try{const res=await fetch(u),code=await res.text(),anchor="document.addEventListener('DOMContentLoaded',boot,{once:true});";
    if(!res.ok||!code.includes(anchor))throw Error('runtime map audit hook unavailable');
    const probe='window.__roomMixFloor=(seed,f)=>{const m=campaignFloor(seed,f),seen=new Set(["start"]),q=["start"];while(q.length){const id=q.shift();for(const {a,b} of m.corridors){const o=a===id?b:b===id?a:null;if(o&&!seen.has(o)){seen.add(o);q.push(o);}}}return {rooms:m.rooms.map(r=>({id:r.id,type:r.type})),connected:seen.size===m.rooms.length};};';
    return req.respond({status:200,contentType:'application/javascript',body:code.replace(anchor,probe+'\n'+anchor)});
   }catch(e){errs.push(e.message);return req.abort();}
  });
  await page.goto(base+'?soloDungeon=1&soloDungeonPurification=1&soloDungeonCampaign=1&seed=51&dungeonHero=wukong');
  await page.waitForFunction(()=>typeof G!=='undefined'&&G.state==='play'&&window.DungeonWorld?.active(),{timeout:30000});
  r=await page.evaluate(()=>{
   const cat=[['C1-T01'],['C2-T01'],['C3-T01']],count={},bad=[];let n=0;
   for(let seed=1;seed<=134;seed++)for(let f=1;f<=15;f++){
    // same formula as runtime campaignComposition: read it back through a real map
    const S0=window.__roomMixFloor?.(seed,f);if(!S0){bad.push('no debugFloor');break;}
    const t={};for(const x of S0.rooms)t[x.type]=(t[x.type]||0)+1;const k=S0.rooms.length;count[k]=(count[k]||0)+1;n++;
    const ok=t.start===1&&t.boss===1&&t.shop===1&&(k===6?!t.elite&&!t.chest&&t.fight===3:k===9?t.elite===2&&t.chest===1&&t.fight===3:t.elite===1&&(t.chest|0)<=1&&t.fight===k-4-(t.chest|0));
    if(!ok)bad.push(seed+'/'+f+' '+JSON.stringify(t));
    if(!S0.connected)bad.push(seed+'/'+f+' disconnected');
   }
   void cat;return {n,pct:Object.fromEntries(Object.entries(count).map(([k,v])=>[k,+(100*v/n).toFixed(1)])),bad:bad.slice(0,5),nbad:bad.length};
  });
 }finally{await b.close();}
 console.log(JSON.stringify(r),errs);
 const p=r.pct,ok=!r.nbad&&Math.abs(p[6]-15)<3&&Math.abs((p[7]+p[8])-65)<4&&Math.abs(p[9]-20)<3&&!errs.length;
 console.log(ok?'PASS room mix 6/7-8/9 = '+p[6]+'/'+(p[7]+p[8]).toFixed(1)+'/'+p[9]+' %, every floor connected with the right room types':'FAIL');if(!ok)process.exitCode=1;
})();
