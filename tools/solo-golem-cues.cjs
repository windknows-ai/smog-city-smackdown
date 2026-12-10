const assert=require('node:assert/strict'); const p=require(process.env.SOLO_PUPPETEER||'puppeteer-core');
(async()=>{const b=await p.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
const page=await b.newPage(); const errors=[];page.on('pageerror',e=>errors.push(e.message));
const base=(process.env.PURIFICATION_PREVIEW||'http://127.0.0.1:54424').replace(/\/$/,'')+'/';
await page.goto(base+'?soloDungeon=1&soloDungeonPurification=1&soloDungeonCampaign=1&seed=2');
await page.click('[data-dungeon-hero=wukong]:enabled');
const probe=()=>page.evaluate(()=>['slam','quake','spew'].map(move=>dungeonGolemCue({type:'golem',move})).concat(dungeonGolemCue({type:'baron',move:'quake'})));
await page.evaluate(()=>setLang('en')); assert.deepEqual(await probe(),['STEP OFF THE LINE!','DASH THROUGH THE RING!',null,null]);
await page.evaluate(()=>setLang('zh')); assert.deepEqual(await probe(),['离开冲击横线！','冲刺穿过震波！',null,null]);
await page.goto(base); await page.evaluate(()=>startTraining('wukong',false)); assert.deepEqual(await probe(),[null,null,null,null]);
assert.deepEqual(errors,[]);console.log('PASS no-jump campaign bilingual cues; legacy training and Baron unaffected');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
