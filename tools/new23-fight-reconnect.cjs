'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core'),fs=require('node:fs');
const out=process.env.NW_LINKED_SHOTS,role=process.env.NW_TEST_ROLE;
const range={luffy:95,rock:75,lightyagami:152};
assert.ok(out&&range[role]);
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
 try{
 const pages=[],errors=[];
 for(let i=0;i<2;i++){
  const p=await(await b.createBrowserContext()).newPage();pages.push(p);p.on('pageerror',e=>errors.push(e.message));
  await p.evaluateOnNewDocument(()=>{
   const Socket=WebSocket,RTC=RTCPeerConnection;
   window.probeSockets=[];window.probeChannels=[];
   window.WebSocket=class extends Socket{
    constructor(url,...args){super(url,...args);if(String(url).includes('/room/'))probeSockets.push(this);}
   };
   window.RTCPeerConnection=class extends RTC{
    constructor(...args){super(...args);this.addEventListener('datachannel',e=>probeChannels.push(e.channel));}
    createDataChannel(...args){const dc=super.createDataChannel(...args);probeChannels.push(dc);return dc;}
   };
  });
  await p.goto('http://127.0.0.1:53967/?newKits=private-twenty-three-mechanics');await p.keyboard.press('Enter');
 }
 const [h,g]=pages,w=(p,f,...a)=>p.waitForFunction(f,{timeout:18000,polling:40},...a),both=(f,...a)=>Promise.all(pages.map(p=>w(p,f,...a)));
 await h.evaluate(()=>netHost());await w(h,()=>NET.room&&NET.code);
 await g.evaluate(c=>netJoin(c),await h.evaluate(()=>NET.code));await w(g,()=>NET.hostPeer);
 await g.evaluate(role=>{MYLINE=[role];sendLine();},role);await w(h,role=>G.players[1]?.pkRaw?.[0]===role,role);
 await h.evaluate(()=>{MYLINE=['odin'];sendLine();Object.assign(RULES,{mode:1,fmt:1,time:170,haz:0,dmg:100,hp:100,can:0});syncPVP();startRoom();});
 await both(role=>G.pvp?.st==='fight'&&G.players[1]?.cls===role,role);
 const id=await h.evaluate(()=>({uid:G.players[1].uid,peer:G.players[1].peer,round:G.pvp.round,code:NET.code,cls:G.players[1].cls}));
 const dev=await g.createCDPSession();await dev.send('Network.enable');
 async function network(offline){await dev.send('Network.emulateNetworkConditions',{offline,latency:0,downloadThroughput:-1,uploadThroughput:-1});}
 await network(true);
 const closed=await g.evaluate(()=>{
  const ws=probeSockets.filter(s=>s.readyState===WebSocket.OPEN),dc=probeChannels.filter(d=>d.readyState==='open');
  ws.forEach(s=>s.close());dc.forEach(d=>d.close());
  return {ws:ws.length,dc:dc.length};
 });
 assert.ok(closed.ws>0);
 await w(h,()=>!!G.players[1]?.netGone);
 const grace=await h.evaluate(()=>({uid:G.players[1].uid,peer:G.players[1].peer,round:G.pvp.round,code:NET.code,cls:G.players[1].cls}));
 assert.deepEqual(grace,id);
 await network(false);await both(()=>NET.room?.connected()&&G.pvp?.st==='fight');
 await w(h,()=>!G.players[1]?.netGone&&G.players.length===2);
 assert.deepEqual(await h.evaluate(()=>({uid:G.players[1].uid,peer:G.players[1].peer,round:G.pvp.round,code:NET.code,cls:G.players[1].cls})),id);
 await h.evaluate(dx=>{
  const y=(GT+GB)/2,[v,a]=G.players,t={y,hp:400,maxHp:400,z:0,vx:0,vy:0,state:'idle',t:0,face:1,inv:0,stun:0,barrier:0};
  Object.assign(a,t,{x:300,meter:200,cds:{gale:0,root:0,vac:0,beam:0}});Object.assign(v,t,{x:300+dx,face:-1});
 },range[role]);
 await both(()=>G.players[0].hp===400&&G.players[1].x===300);
 await g.bringToFront();await g.keyboard.press(role==='lightyagami'?'q':'e',{delay:70});
 const slot=role==='lightyagami'?0:1;
 await w(h,slot=>G.players[0].hp<400&&pst(G.players[1]).casts[slot]===1,slot);
 const hp=await h.evaluate(()=>G.players[0].hp);
 await w(g,n=>Math.abs(G.players[0].hp-n)<.08,hp);
 await w(h,()=>G.players[1].state==='idle');
 assert.equal(await h.evaluate(slot=>pst(G.players[1]).casts[slot],slot),1);
 assert.deepEqual(errors,[]);
 const summary={role,id,closed,grace:true,recovered:true,slot,damage:400-hp,once:true,scope:'local-only relay, same live guest browser, same role'};
 fs.writeFileSync(out+'/reconnect.json',JSON.stringify(summary,null,2));console.log(JSON.stringify(summary));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
