'use strict';
const fs=require('fs'),assert=require('node:assert/strict'),P=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53974/',relay=process.argv[3]||'http://127.0.0.1:53767';
const key={gale:'q',root:'e',vac:'r',beam:'f',ult:'i'},w=(p,f,...a)=>p.waitForFunction(f,{timeout:11000},...a);
(async()=>{const b=await P.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--disable-features=WebRtcHideLocalIpsWithMdns']});const errs=[],records={};try{
const [h,g]=await Promise.all([b.createBrowserContext(),b.createBrowserContext()]).then(c=>Promise.all(c.map(x=>x.newPage())));
for(const p of [h,g]){
 p.on('pageerror',e=>errs.push(e.message));await p.setRequestInterception(true);p.on('request',r=>{if(r.url().startsWith('http://127.0.0.1:')||r.url().startsWith('data:'))return r.continue();return r.abort();});
 await p.evaluateOnNewDocument(local=>{const WS=WebSocket,fetch0=fetch,PC=RTCPeerConnection;window.WebSocket=class extends WS{constructor(a,...z){let u=new URL(a);if(u.hostname==='smog-city-relay.smogcity.workers.dev')a=local.replace('http','ws')+u.pathname+u.search;else if(u.hostname!=='127.0.0.1')throw Error('Unexpected WebSocket host');super(a,...z);}};window.fetch=(x,...a)=>{const u=new URL(typeof x==='string'?x:x.url,location.href);if(u.hostname==='smog-city-relay.smogcity.workers.dev'&&u.pathname==='/turn')return fetch0(local+'/turn',...a);if(u.hostname!=='127.0.0.1')return Promise.reject(Error('Unexpected fetch host'));return fetch0(x,...a);};window.RTCPeerConnection=class extends PC{constructor(o){super({...o,iceServers:[]});}};window.painted=new Set();const d=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(i,...a){if(i?.src?.includes('/fx/naruto-')&&i.naturalWidth&&this.globalAlpha>.02)window.painted.add(i.src.split('/').at(-1).split('?')[0]);return d.call(this,i,...a);};},relay);
 await p.goto(url);await p.keyboard.press('Enter');
}
await h.evaluate(()=>netHost());await w(h,()=>NET.room&&NET.code);await g.evaluate(c=>netJoin(c),await h.evaluate(()=>NET.code));await w(g,()=>NET.hostPeer);
await h.evaluate(()=>{MYLINE=['odin'];sendLine();Object.assign(RULES,{mode:1,fmt:1,haz:0,time:150});syncPVP();});await g.evaluate(()=>{MYLINE=['naruto'];sendLine();});await w(h,()=>G.players[1]?.pkRaw?.includes('naruto'));await h.evaluate(()=>startRoom());for(const p of [h,g])await w(p,()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='naruto');
for(const [slot,cast,visual] of [['gale','debutNarClone','pose-run'],['root','debutNarBall','ball'],['vac','debutNarSwap','log'],['beam','debutNarWind','disc'],['ult',null,'fox']]){
 await w(h,()=>G.frame>=(G.cineNext||0)&&G.players[1].state==='idle'&&G.hitstop===0); for(const p of [h,g])await p.evaluate(()=>painted.clear());await h.evaluate(s=>{const [e,p]=G.players,y=(GT+GB)/2,z={y,z:0,hp:650,maxHp:650,inv:0,vx:0,vy:0,state:'idle',rooted:0,hardStun:0,stun:0,pvpSkillStunUntil:0,mbFreezeUntil:0,brk:false,barrier:0,pinUntil:0};Object.assign(e,z,{x:s==='vac'?488:s==='root'?470:398,face:1});Object.assign(p,z,{x:548,face:-1,pvpSkillStunUntil:0,meter:s==='ult'?ultCost(1,p):180,ultCool:0});p.cds={gale:0,root:0,vac:0,beam:0};G.hk=[];Math.random=()=>.99;},slot);
 await w(g,()=>G.players[0].hp===650&&G.players[1].state==='idle');await g.keyboard.press(key[slot]);
 if(slot==='beam'||slot==='ult'){await w(h,s=>pvpCinematicView()?.slot===s,slot);await w(g,s=>pvpCinematicView()?.slot===s,slot);const info=await h.evaluate(()=>({f:G.frame,id:pvpCinematicView()?.id}));await new Promise(r=>setTimeout(r,90));assert.equal(await h.evaluate(()=>G.frame),info.f);assert.equal(await g.evaluate(()=>pvpCinematicView()?.id),info.id);records[slot]={cue:info.id};}

 for(const p of [h,g])await w(p,k=>painted.has('naruto-'+k+'.webp'),visual);

 if(slot==='vac'||slot==='beam'){
   await w(g,()=>G.players[0].hp<650&&!!(G.players[0].netStatus&1));
   const amount=await h.evaluate(()=>G.players[0].pinUntil-G.frame);
   assert.ok(amount>60&&amount<=90,slot+' actual remaining root '+amount);
   (records[slot]||={}).remainingRoot=amount;
 }
 else await w(g,()=>G.players[0].hp<650);
 const hp=await h.evaluate(()=>G.players[0].hp);await w(g,k=>Math.abs(G.players[0].hp-k)<.11,hp);
 records[slot]={...records[slot],hp:await g.evaluate(()=>G.players[0].hp),art:visual};
}
assert.deepEqual(errs,[]);const detail={records,hostArt:[...await h.evaluate(()=>[...painted])],guestArt:[...await g.evaluate(()=>[...painted])]};console.log(JSON.stringify(detail,null,2));if(process.argv[4])fs.writeFileSync(process.argv[4],JSON.stringify(detail,null,2));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
