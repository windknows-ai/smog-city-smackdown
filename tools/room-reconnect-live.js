'use strict';
// Exercise reconnection in a private, real room with a guest-only interruption.
// Only the test's own socket/channels are closed; the relay itself is untouched.
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53054/';
(async()=>{
 const browser=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  const errors=[];
  async function open(){
   const page=await(await browser.createBrowserContext()).newPage();
   page.on('pageerror',e=>errors.push(e.message));
   await page.evaluateOnNewDocument(()=>{
    const Socket=WebSocket,RTC=RTCPeerConnection,cs=[];
    window.roomProbe={sockets:[],channels:cs};
    window.WebSocket=class extends Socket{
     constructor(addr,...rest){super(addr,...rest);if(String(addr).includes('/room/'))roomProbe.sockets.push(this);}
    };
    window.RTCPeerConnection=class extends RTC{
     constructor(...a){super(...a);this.addEventListener('datachannel',e=>cs.push(e.channel));}
     createDataChannel(...a){const dc=super.createDataChannel(...a);cs.push(dc);return dc;}
    };
   });
   await page.goto(url);return page;
  }
  const [host,guest]=await Promise.all([open(),open()]);
  const both=(f,...args)=>Promise.all([host,guest].map(p=>p.waitForFunction(f,{timeout:12000},...args)));
  await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
  await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));
  await guest.waitForFunction(()=>NET.hostPeer,{timeout:15000});
  await guest.evaluate(()=>{MYLINE=['greta'];sendLine();});
  await host.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.time=180;RULES.haz=0;syncPVP();});
  await new Promise(r=>setTimeout(r,750));await host.evaluate(()=>startRoom());
  await both(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='greta');
  await both(()=>NET.room?.direct()===1&&NET.room?.connected());
  const identity=await host.evaluate(()=>{const p=G.players[1];return [p.uid,p.peer,G.pvp.round];});
  // A pure signaling interruption should not disrupt the existing direct channel.
  await guest.evaluate(()=>roomProbe.sockets.at(-1).close());
  await guest.waitForFunction(()=>!NET.room.connected()&&NET.room.direct()===1,{timeout:1500});
  const g0=await guest.evaluate(()=>G.frame);
  await guest.waitForFunction(f=>G.frame>f+10,{timeout:1600},g0);
  assert.ok(await host.evaluate(()=>!G.players[1].netGone));
  await both(()=>NET.room?.connected()&&NET.room?.direct()===1);
  console.log('PASS live direct battle continues while relay alone reconnects');

  const dev=await guest.createCDPSession();
  await dev.send('Network.enable');
  await dev.send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:-1,uploadThroughput:-1});
  await guest.evaluate(()=>{
   for(const dc of roomProbe.channels)if(dc.readyState==='open')dc.close();
   const s=roomProbe.sockets.at(-1);if(s?.readyState===1)s.close();
  });
  await host.waitForFunction(()=>!!G.players[1]?.netGone,{timeout:9000});
  const gone=await host.evaluate(()=>{const p=G.players[1];return [p.uid,p.peer,G.pvp.round];});
  assert.deepEqual(gone,identity,'must retain the same guest during grace period');
  await dev.send('Network.emulateNetworkConditions',{offline:false,latency:45,downloadThroughput:1024*1024,uploadThroughput:1024*1024});
  await both(()=>NET.room?.connected()&&G.pvp?.st==='fight');
  await host.waitForFunction(()=>!G.players[1]?.netGone&&G.players.length===2,{timeout:15000});
  assert.deepEqual(await host.evaluate(()=>{const p=G.players[1];return [p.uid,p.peer,G.pvp.round];}),identity);
  await host.evaluate(()=>{const [e,a]=G.players,y=(GT+GB)/2;G.truck=null;G.pvp.chaos=false;
   Object.assign(e,{x:515,y,z:0,vx:0,vy:0,hp:650,state:'idle',inv:0,barrier:0});
   Object.assign(a,{x:340,y,z:0,vx:0,vy:0,state:'idle',inv:0,face:1});});
  await both(()=>G.players[0]?.hp===650&&G.players[1]?.x===340);
  await guest.keyboard.press('e');
  await host.waitForFunction(()=>pst(G.players[1]).casts[1]===1&&G.players[0].hp<650,{timeout:8000});
  const hp=await host.evaluate(()=>G.players[0].hp);
  await guest.waitForFunction(h=>Math.abs(G.players[0]?.hp-h)<=.5,{timeout:6500},hp);
  console.log('PASS guest-only offline/reconnect preserved same uid/room/round, real E landed once, HP agreed on both peers');
  // Drop both guest paths while its F has already been authorized but hasn't settled.
  await both(()=>NET.room?.direct()===1&&NET.room?.connected());
  await host.evaluate(()=>{const [e,a]=G.players,y=(GT+GB)/2;G.hk=[];G.proj=[];
   Object.assign(e,{x:460,y,z:0,vx:0,vy:0,hp:650,state:'idle',inv:0,barrier:0,ncombo:0});
   Object.assign(a,{x:340,y,z:0,vx:0,vy:0,state:'idle',t:0,inv:0,face:1,meter:175});a.cds.beam=0;});
  await both(()=>G.players[0]?.hp===650&&G.players[1]?.x===340);
  await guest.keyboard.press('f');
  await both(()=>pvpCinematicView()?.slot==='beam'&&pvpCinematicView().player===1);
  const cue=await host.evaluate(()=>pvpCinematicView().id);
  assert.equal(await guest.evaluate(()=>pvpCinematicView().id),cue);
  await dev.send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:-1,uploadThroughput:-1});
  const paths=await guest.evaluate(()=>{
   const data=roomProbe.channels.filter(dc=>dc.readyState==='open');
   const relay=roomProbe.sockets.filter(s=>s.readyState===WebSocket.OPEN);
   for(const dc of data)dc.close();
   for(const s of relay)s.close();
   return {data:data.length,relay:relay.length};
  });
  assert.ok(paths.data>0&&paths.relay>0,'fixture must close both live guest transports');
  // A brief interruption need not cross the presence lease. The previous
  // scenario separately requires netGone; the in-flight cast must survive either recovery path.
  await host.waitForFunction(()=>!G.cine&&pst(G.players[1]).casts[3]===1&&G.players[0].hp<650,{timeout:12500}).catch(async e=>{
   const state=await host.evaluate(()=>({cine:G.cine,frame:G.frame,devices:NET.room.direct(),players:G.players.map(q=>({id:q.cls,hp:q.hp,meter:q.meter,state:q.state,cast:q.cast,t:q.t,buf:q.buf,cd:q.cds,netGone:q.netGone,castCounts:pst(q).casts})),effects:G.hk.map(o=>o.kind)}));
   throw Error(e.message+' '+JSON.stringify(state));
  });
  const verdict=await host.evaluate(()=>({hp:G.players[0].hp,casts:pst(G.players[1]).casts[3],uid:G.players[1].uid}));
  await dev.send('Network.emulateNetworkConditions',{offline:false,latency:45,downloadThroughput:1024*1024,uploadThroughput:1024*1024});
  await both(()=>NET.room?.connected()&&G.pvp?.st==='fight'&&!pvpCinematicView());
  await host.waitForFunction(()=>!G.players[1]?.netGone&&G.players.length===2,{timeout:15000});
  await guest.waitForFunction(v=>G.players[1].uid===v.uid&&Math.abs(G.players[0]?.hp-v.hp)<=.5,{timeout:6500},verdict);
  assert.deepEqual(await host.evaluate(()=>({hp:G.players[0].hp,casts:pst(G.players[1]).casts[3],uid:G.players[1].uid})),verdict);
  console.log('PASS disconnect inside F hold settles exactly once, reconnect shows the authoritative HP and no stale cue');
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
