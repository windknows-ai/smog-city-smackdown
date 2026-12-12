'use strict';
// Newton's Inertia (Q) must bounce off dungeon walls (2026-12-11): the wall test used the 960-px screen edge, which dungeon rooms never reach.
// Usage: node tools/newton-dungeon-bounce.cjs [http://127.0.0.1:54219/]
const pp=require('puppeteer-core');
(async()=>{const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});const errs=[];
const base=process.argv[2]||'http://127.0.0.1:54219/';
const page=await b.newPage();page.on('pageerror',e=>errs.push(e.message));
await page.goto(base+'?soloDungeon=1&soloDungeonPurification=1&soloDungeonCampaign=1&seed=51&dungeonHero=newton');await page.setViewport({width:1280,height:720});
await page.waitForFunction(()=>typeof G!=='undefined'&&G.state==='play'&&window.DungeonWorld?.active(),{timeout:30000});
const d=await page.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));await W(2500);const p=G.players[0];p.inv=99999;G.enemies.length=0;
 const [left,right]=DungeonWorld.sprintLane(p), mid=(left+right)/2, spawnY=p.y;const out={};
 for(const dir of [1,-1]){const edge=dir>0?right:left,x=edge-dir*126;const laneY=[0,30,-30,55,-55,75,-75,95,-95,115,-115].map(d=>spawnY+d).find(y=>!DungeonWorld.blockShot(x,y,edge-dir*8,y,11)&&DungeonWorld.blockShot(x,y,edge+dir*30,y,11));if(laneY==null)throw Error('no solid wall lane '+dir);p.state='idle';p.x=x;p.y=laneY;p.face=dir;p.cds.gale=0;p.buf.gale=5; // off the door line
  let flip=false,cast=false,minX=p.x,maxX=p.x;for(let i=0;i<60;i++){await W(20);if(i<15&&p.state!=='cast'){p.face=dir;p.cds.gale=0;p.buf.gale=5;}if(p.state==='cast'&&p.cast==='nwglide'){cast=true;if(p.glDir===-dir)flip=true;}minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);if(p.state!=='cast'&&i>20)break;}
  out[dir]={pin:(p.pinUntil|0)-G.frame,z:p.z,slow:G.slow,hp:p.hp,st:p.state+'/'+p.cast+'/'+p.cds.gale+'/'+JSON.stringify(runSk(p))+'/'+G.frame,flip,cast,end:Math.round(p.x-mid),span:Math.round(maxX-minX)};await W(400);}
 return out;});
await b.close();
const ok=[d[1],d[-1]].every(q=>q.cast&&q.flip&&q.span>100)&&!errs.length;
console.log(ok?'PASS':'FAIL','Newton Inertia bounces off dungeon walls',JSON.stringify(d),'errs',JSON.stringify(errs));
process.exit(ok?0:1);})();
