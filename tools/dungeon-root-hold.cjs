'use strict';
// Rooted dungeon foes must not drift (2026-12-11): the dungeon wall-unstick steering used to push rooted foes 150-280 px in 3 s.
// Usage: node tools/dungeon-root-hold.cjs [http://127.0.0.1:8775/]
const pp=require('puppeteer-core');
(async()=>{const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});const errs=[];
const page=await b.newPage();page.on('pageerror',e=>errs.push(e.message));
await page.goto((process.argv[2]||'http://127.0.0.1:8775/')+'?soloDungeon=1&soloDungeonPurification=1&soloDungeonCampaign=1&seed=51&dungeonHero=wukong');
await page.waitForFunction(()=>typeof G!=='undefined'&&G.state==='play'&&window.DungeonWorld?.active(),{timeout:30000});
const r=await page.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const p=G.players[0];p.inv=99999;const out={};
 const types=Object.keys(ET);
 for(const t of types){ if(ET[t].boss)continue;
  G.enemies.length=0;let e;try{e=mkEnemy(t);}catch(err){out[t]='mk fail';continue;}
  Object.assign(e,{x:p.x+170,y:p.y,z:0,state:'move',shield:0,_dungeonRoom:DungeonWorld.snapshot().current});G.enemies.push(e);
  await W(400);e.rooted=240;const x0=e.x,y0=e.y;let maxd=0;const states=new Set();
  for(let i=0;i<20;i++){await W(150);maxd=Math.max(maxd,Math.hypot(e.x-x0,e.y-y0));states.add(e.state);p.hp=p.maxHp;}
  if(maxd>8)out[t]=Math.round(maxd)+' '+[...states].join('/');
 }
 G.enemies.length=0;return out;});
const bad=Object.keys(r);console.log(JSON.stringify(r),errs.slice(0,3));console.log(bad.length||errs.length?'FAIL rooted foes moved: '+bad.join(','):'PASS rooted foes hold still (all normal enemy types)');if(bad.length||errs.length)process.exitCode=1;await b.close();})();
