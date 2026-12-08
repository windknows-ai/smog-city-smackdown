const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});try{
const url=process.argv[2]||'http://127.0.0.1:51862/index.html';
const host=await (await b.createBrowserContext()).newPage(), guest=await (await b.createBrowserContext()).newPage();
const errors=[];for(const p of [host,guest]){p.on('pageerror',e=>errors.push(e.message));await p.goto(url);}
await host.evaluate(()=>netHost());await host.waitForFunction(()=>!!NET.room&&!!NET.code,{timeout:15000});
await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));
await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:18000});
await guest.evaluate(()=>{MYLINE=['ranger'];sendLine();});
await host.evaluate(()=>{MYLINE=['washington'];sendLine();RULES.mode=1;RULES.fmt=1;syncPVP();});
await new Promise(r=>setTimeout(r,900));await host.evaluate(()=>startRoom());
await host.waitForFunction(()=>G.pvp?.st==='fight',{timeout:14000});
await host.evaluate(()=>{
 const [a,e]=G.players;G.pvp.chaos=false;G.truck=null;
 Object.assign(a,{x:260,y:(GT+GB)/2,face:1,meter:300});
 Object.assign(e,{x:485,y:a.y,hp:999,maxHp:999,inv:0});
 ME=a;startUlt(1);
});
await guest.waitForFunction(()=>G.hk.filter(o=>o.kind==='soldier').length===6,{timeout:12000});
const opening=await guest.evaluate(()=>G.players[1].hp);assert.equal(opening,999,'no instant opening damage');
await guest.waitForFunction(()=>G.hk.some(o=>o.kind==='soldier'&&o.r>0&&o.px!==undefined&&o.by?.cls==='washington'),{timeout:14000});
await guest.waitForFunction(()=>G.players[1].hp<989,{timeout:16000});
assert.equal(await guest.evaluate(()=>G.hk.filter(o=>o.kind==='soldier').length),6);
assert.deepEqual(errors,[]);console.log('PASS guest receives all six summoned fighters, visible aim points, and delayed actual damage');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
