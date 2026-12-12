'use strict';
const assert=require('node:assert/strict'),P=require('puppeteer-core');
const url=new URL(process.argv[2]);assert.equal(url.hostname,'127.0.0.1');url.searchParams.set('interactiveLobby','0');
(async()=>{const b=await P.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
const h=await(await b.createBrowserContext()).newPage(),g=await(await b.createBrowserContext()).newPage(),errs=[];
for(const p of [h,g]){p.on('pageerror',e=>errs.push(e.message));await p.goto(url.href);}
await h.evaluate(()=>{RULES.mode=0;netHost();});await h.waitForFunction(()=>NET.code&&NET.room);
const out=await h.evaluate(()=>{const modes=[RULES.mode], labels=[ruleRows()[0][1]()];for(let i=0;i<5;i++){ruleRows()[0][2](1);modes.push(RULES.mode);labels.push(ruleRows()[0][1]());}return {modes,labels,rows:ruleRows().map(r=>r[0])};});
assert.deepEqual(out.modes,[1,2,1,2,1,2]); assert.ok(out.labels.every(x=>/FREE-FOR-ALL|2v2/.test(x))&&!out.rows.some(x=>['Game','Level','Difficulty'].includes(x)));
await h.evaluate(()=>{RULES.mode=1;RULES.fmt=1;syncPVP();MYLINE=['ranger'];sendLine();});
await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:15000});
await g.evaluate(()=>{MYLINE=['tesla'];sendLine();});await new Promise(r=>setTimeout(r,850));
await h.evaluate(()=>{RULES.mode=0;RULES.run=1;startRoom();});
for(const p of [h,g])await p.waitForFunction(()=>G.pvp?.st==='fight'&&!G.run&&RULES.mode===1,{timeout:15000});
assert.deepEqual(errs,[]);console.log('PASS room FFA/2v2 only, legacy co-op settings normalized to paired PvP',JSON.stringify(out));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
