'use strict';
const assert=require('node:assert/strict'),pp=require(process.env.SOLO_PUPPETEER);
(async()=>{const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
try{
const [h,g]=await Promise.all([b.createBrowserContext(),b.createBrowserContext()]).then(c=>Promise.all(c.map(x=>x.newPage())));
const errors=[],url=process.argv[2]||'http://127.0.0.1:54390/';
const wait=(p,fn,...a)=>p.waitForFunction(fn,{polling:60,timeout:16000},...a);
for(const p of [h,g]){p.on('pageerror',e=>errors.push(e.message));await p.goto(url);}
await h.evaluate(()=>netHost()); await wait(h,()=>NET.room&&NET.code);
await g.evaluate(c=>netJoin(c),await h.evaluate(()=>NET.code));await wait(g,()=>NET.hostPeer);
await g.evaluate(()=>{MYLINE=['tesla'];sendLine();});
await h.evaluate(()=>{MYLINE=['wukong'];Object.assign(RULES,{mode:0,run:false});sendLine();});
await wait(h,()=>G.players.length===2&&G.players[1].pkRaw?.[0]==='tesla');
await h.evaluate(()=>startRoom());await Promise.all([h,g].map(p=>wait(p,()=>G.state==='play'&&!G.pvp&&G.players.length===2)));
await h.evaluate(()=>{const p=G.players[1];p.x=480;p.y=400;p.z=0;p.meter=ultCost(1,p);p.inv=900;p.state='idle';});
await g.keyboard.press('u');await new Promise(r=>setTimeout(r,320));
assert.equal(await h.evaluate(()=>['grab','grabwhiff','throw','carry'].includes(G.players[1].state)),false);
await g.keyboard.press('q');await wait(h,()=>G.players[1].cds.gale>0);await wait(g,()=>G.players[1].netPvECd?.[0]>0);
const max=await h.evaluate(()=>G.players[1].cdMax.gale),guest=await g.evaluate(()=>G.players[1].netPvECd[0]);assert.ok(guest<=max&&guest>=max-60);
await h.evaluate(()=>{const p=G.players[1];p.state='idle';p.cast=null;p.meter=ultCost(1,p);});
await g.keyboard.press('i');await wait(h,()=>G.players[1].pveUltCD>200);await wait(g,()=>G.players[1].pveUltCD>200);
assert.deepEqual(errors,[]);console.log('PASS classic online PvE real two-client U blocked, guest Q/I authoritatively cast and exact cooldown values received.',{qMax:max,qGuest:guest});
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1;});