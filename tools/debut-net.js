const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{
const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
try{
const url=process.argv[2]||'http://127.0.0.1:51880/index.html';
const host=await (await b.createBrowserContext()).newPage(),guest=await (await b.createBrowserContext()).newPage(),errors=[];
for(const p of [host,guest]){p.on('pageerror',e=>errors.push(e.message));await p.goto(url);}
await host.evaluate(()=>netHost());await host.waitForFunction(()=>!!NET.room&&!!NET.code,{timeout:15000});
await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));
await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:18000});
await guest.evaluate(()=>{MYLINE=['mbappe'];sendLine();});
await host.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
await new Promise(r=>setTimeout(r,850));await host.evaluate(()=>startRoom());
for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[0].cls==='odin'&&G.players[1].cls==='mbappe',{timeout:15000});
await host.evaluate(()=>{
 const [a,e]=G.players;const y=(GT+GB)/2;
 Object.assign(a,{x:345,y,face:1,inv:0,state:'idle',hp:650,maxHp:650});
 Object.assign(e,{x:500,y,face:-1,meter:300,inv:0,state:'idle'});
});
await guest.evaluate(()=>{devPress(DEV.solo,'beam');});
await guest.waitForFunction(()=>G.players[1].state==='cast'&&G.players[1].cast===CLASSES.mbappe.sk[3][0],{timeout:8000});
await guest.waitForFunction(()=>G.hk.some(o=>o.by?.cls==='mbappe'&&o.kind==='mbapp-lane'),{timeout:7000});
await guest.waitForFunction(()=>G.players[0].hp<650,{timeout:10000});
const hd=await host.evaluate(()=>Number(G.players[0].hp.toFixed(1))),gd=await guest.evaluate(()=>G.players[0].hp);assert.equal(hd,gd);
assert.deepEqual(errors,[]);console.log('PASS guest picked a debut hero, cast over the network, received correct skill state, telegraph, and HP',hd);
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});