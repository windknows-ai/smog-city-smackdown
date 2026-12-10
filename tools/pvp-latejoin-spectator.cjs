'use strict';
const assert=require('node:assert/strict'), pp=require('puppeteer-core'), {spawn}=require('node:child_process'), {once}=require('node:events'), {setTimeout:sleep}=require('node:timers/promises');
const root=require('node:path').resolve(__dirname,'..');
const relayPort=String(process.env.SMOG_PVP_RELAY_PORT||58141), httpPort=String(process.env.SMOG_PVP_HTTP_PORT||58142);
const relay='http://127.0.0.1:'+relayPort+'/', url='http://127.0.0.1:'+httpPort+'/';
const start=(file,args=[],env={})=>spawn(process.execPath,[file,...args],{cwd:root,env:{...process.env,...env},windowsHide:true,stdio:['ignore','pipe','inherit']});
async function ready(c){await Promise.race([once(c.stdout,'data'),once(c,'exit').then(([n])=>{throw Error('server stopped '+n);}),sleep(6500).then(()=>{throw Error('server startup timeout');})]);}
(async()=>{
const children=[start('tools/cdn-local-relay.cjs',[],{PORT:relayPort}),(process.env.SMOG_PVP_PACKAGE ? start('tools/serve-versioned-cdn.cjs',[process.env.SMOG_PVP_PACKAGE],{PORT:httpPort}) : start('tools/qa-local-static.cjs',[httpPort]))];
let browser; const errs=[];
try{
await Promise.all(children.map(ready));
browser=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--disable-features=WebRtcHideLocalIpsWithMdns']});
async function make(){
 const c=await browser.createBrowserContext(),p=await c.newPage();
 p.on('pageerror',e=>errs.push(e.message));
 await p.evaluateOnNewDocument(local=>{
 const WS=WebSocket,F=fetch,RTC=RTCPeerConnection;
 window.sockets=[];window.direct=[];window.channels=[];
 window.WebSocket=class extends WS{constructor(input,...a){const u=new URL(input);if(u.hostname==='smog-city-relay.smogcity.workers.dev')input=local.replace(/^http/,'ws')+u.pathname.slice(1)+u.search;else if(u.hostname!=='127.0.0.1')throw Error('non-local socket blocked');super(input,...a);sockets.push(this);}};
 window.fetch=(input,...a)=>{const u=new URL(typeof input==='string'?input:input.url,location.href);if(u.hostname==='smog-city-relay.smogcity.workers.dev'&&u.pathname==='/turn')return F(local+'turn',...a);if(u.hostname!=='127.0.0.1')return Promise.reject(Error('non-local fetch blocked'));return F(input,...a);};
 window.RTCPeerConnection=class extends RTC{constructor(q){super({...q,iceServers:[]});direct.push(this);this.addEventListener('datachannel',e=>channels.push(e.channel));}createDataChannel(...a){const dc=super.createDataChannel(...a);channels.push(dc);return dc;}};
 },relay);
 await p.goto(url,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>typeof netJoin==='function'&&NET,{timeout:25000});return p;
}
const wait=(p,fn,...a)=>p.waitForFunction(fn,{timeout:14000},...a);
async function room(mode){
 const [h,g,s]=await Promise.all([make(),make(),make()]);
 await h.evaluate(async()=>{toTitle();await netHost();});await wait(h,()=>NET.room&&NET.code);const code=await h.evaluate(()=>NET.code);
 await h.evaluate(mode=>{MYLINE=['wukong'];RULES.mode=mode;RULES.fmt=1;RULES.time=90;syncPVP();startRoom();},mode);
 assert.equal(await h.evaluate(()=>G.state),'lobby','a one-player online PvP room must not start');
 await g.evaluate(c=>netJoin(c),code);await wait(g,()=>G.state==='lobby'&&G.players.some(isMe));
 await g.evaluate(()=>{MYLINE=['tesla'];sendLine();});await wait(h,()=>G.players.some(p=>p.pkRaw?.[0]==='tesla'));
 await h.evaluate(()=>{MYLINE=['wukong'];startRoom();});await wait(h,()=>G.pvp?.st==='fight');
 const before=await h.evaluate(()=>G.players.map(p=>[p.idx,p.uid,p.peer,p.cls]));assert.equal(before.length,2);
 await s.evaluate(c=>netJoin(c),code);await wait(s,()=>G.state==='play'&&G.pvp&&NET.myPeer&&NET.hostPeer);
 const sp=await s.evaluate(()=>NET.myPeer);await sleep(1200);
 assert.deepEqual(await h.evaluate(()=>G.players.map(p=>[p.idx,p.uid,p.peer,p.cls])),before,'A late entrant must not enter the current fighter roster');
 assert.equal(await s.evaluate(()=>G.players.some(isMe)),false);
 assert.ok(await s.evaluate(()=>netPvpSpectating()));
 const controls=await h.evaluate(id=>!!DEV['net:'+id],sp);assert.equal(controls,false);
 // Close only this original client's actual transports; identity and fighter must survive relay reconnect.
 const gp=await g.evaluate(()=>NET.myPeer);
 await wait(g,()=>NET.room?.connected()&&sockets.some(s=>s.readyState===1));
 const guestNetwork=await g.createCDPSession(); await guestNetwork.send('Network.enable');
 await guestNetwork.send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:-1,uploadThroughput:-1});
 assert.ok(await g.evaluate(()=>{const live=channels.filter(dc=>dc.readyState==='open'), relay=sockets.filter(ws=>ws.readyState===1);for(const dc of live)dc.close();for(const ws of relay)ws.close();return relay.length>0;}));
 await wait(h,id=>!!G.players.find(p=>p.peer===id)?.netGone,gp);
 await guestNetwork.send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
 await wait(g,()=>NET.room?.connected()&&G.state==='play'&&G.players.some(isMe));
 await wait(h,id=>G.players.some(p=>p.peer===id&&!p.netGone),gp);
 assert.deepEqual(await h.evaluate(id=>{const p=G.players.find(o=>o.peer===id);return [p.idx,p.uid,p.peer,p.cls];},gp),before.find(x=>x[2]===gp));
 // A controlled KO triggers the real engine result transition. It must not admit the spectator within this match.
 await h.evaluate(()=>{const p=G.players.find(q=>q.idx===1);p.hp=0;p.state='down';p.t=0;});
 await wait(h,()=>G.state==='win');
 assert.equal(await h.evaluate(()=>G.players.length),2);
 await h.keyboard.press('Enter');
 await wait(s,()=>G.state==='lobby'&&LOBBY.sub==='pick'&&G.players.some(isMe));
 assert.equal(await s.evaluate(()=>MYLINE.length),0);
 await h.keyboard.press('Enter');await sleep(350);assert.equal(await h.evaluate(()=>G.state),'lobby','host cannot random-pick the queued entrant');
 await s.evaluate(()=>selectHero(CLASS_ORDER.indexOf('musk')));await s.keyboard.press('Enter');await wait(h,id=>G.players.find(p=>p.peer===id)?.pkRaw?.[0]==='musk',sp);
 await h.keyboard.press('Enter');await wait(s,()=>G.pvp?.st==='fight'&&G.players.find(isMe)?.cls==='musk');
 assert.equal(await h.evaluate(()=>G.players.length),3);
 assert.ok(await s.evaluate(()=>!netPvpSpectating()));
 console.log('PASS mode',mode,'late watcher, no roster/input, same-fighter reconnect, resulu�picker, no random start, selected Musk enters rematch');
 for(const p of [h,g,s])await p.browserContext().close();
}
for(const mode of (process.env.SMOG_PVP_MODES||'1,2').split(',').map(Number))await room(mode);assert.deepEqual(errs,[]);
}finally{if(browser)await browser.close();for(const c of children)c.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
