'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const pp=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
const root=path.resolve(__dirname,'..');
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const ids=['idle','windup','active'];
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const server=http.createServer((req,res)=>{
 const {pathname}=new URL(req.url,'http://127.0.0.1'),f=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
 if(!f.startsWith(root+path.sep)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile()){res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':mime[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);
});
async function run(){
 await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',resolve).on('error',reject));
 const browser=await pp.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try {
  const page=await browser.newPage(), errors=[];
  await page.setViewport({width:1260,height:760});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))errors.push(r.status()+' '+r.url());});
  await page.evaluateOnNewDocument(()=>{
   const original=CanvasRenderingContext2D.prototype.drawImage;
   window.puriPoseTrace=new Set();
   CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
    const file=im.src?.match(/c1-t01-n01-(idle|windup|active)\.webp$/);
    if(file&&window.DungeonWorld?.active()){
     const e=G.enemies.find(o=>o._dungeonRoom==='fight-1'&&o.type==='gob'&&!o.dead);
     if(e)window.puriPoseTrace.add([file[1],e.state,e.T.dmg,e.T.windup,e.T.act,e.maxHp].join(':'));
    }
    return original.call(this,im,...args);
   };
  });
  const base='http://127.0.0.1:'+server.address().port;
  await page.goto(base+'/?soloDungeon=1&soloDungeonPurification=1&soloDungeonPurificationBoss=1&seed=2');
  await page.click('[data-dungeon-hero=wukong]:enabled');
  assert.equal(await page.evaluate(()=>DungeonWorld.snapshot().biome),'C1-T01');
  await page.keyboard.down('ArrowDown');
  try {await page.waitForFunction(()=>DungeonWorld.snapshot().y>=1310,{timeout:12000});}
  finally {await page.keyboard.up('ArrowDown');}
  await page.waitForFunction(()=>G.enemies.some(e=>e._dungeonRoom==='fight-1'&&e.type==='gob'&&e.state==='attack'),{timeout:10000});
  await pause(350);
  const trace=await page.evaluate(()=>[...window.puriPoseTrace]);
  for(const [pose,state] of ids.map((id,i)=>[id,['move','windup','attack'][i]])){
   assert.ok(trace.some(r=>r===([pose,state,7,22,8,28].join(':'))),pose+' did not render during native '+state+': '+JSON.stringify(trace));
  }
  assert.deepEqual(errors,[]);
  console.log('PASS N01: actual preview drawImage observed all three original poses at native move/windup/attack with unchanged gob damage, timings and HP.',JSON.stringify(trace));
  if(process.env.PURI_N01_SHOT)await page.screenshot({path:process.env.PURI_N01_SHOT});
  await page.goto(base+'/?soloDungeon=1&seed=2');
  await page.click('[data-dungeon-hero=wukong]:enabled');
  assert.equal(await page.evaluate(()=>DungeonWorld.snapshot().biome??null),null);
  assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>r.name.includes('c1-t01-n01-'))),false,'legacy preview fetched new Purification art');
  console.log('PASS legacy Solo route does not load opt-in pose assets.');
 } finally {await browser.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
