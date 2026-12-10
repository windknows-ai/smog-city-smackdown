'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core'),fs=require('node:fs');
const out=process.env.NW_LINKED_SHOTS,role='rock',mode=process.env.NW_RECONNECT_CAST;
assert.ok(out&&['beam','ult'].includes(mode));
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
 const slot=mode==='beam'?3:4;
 await h.evaluate(()=>{
   const y=(GT+GB)/2,[v,a]=G.players,t={y,hp:250,maxHp:250,z:0,vx:0,vy:0,vz:0,state:'idle',t:0,face:1,inv:0,stun:0,hardStun:0,barrier:0,guard:0,ncombo:0,cbD:0,brk:false,pinUntil:0};
   G.hk=[];G.proj=[];G.props=[];G.truck=null;G.hitstop=0;G.cineNext=0;
   Object.assign(a,t,{x:510,face:-1,meter:200,ultCool:0,rockGuard:0,rockHeat:0,cds:{gale:0,root:0,vac:0,beam:0}});
   Object.assign(v,t,{x:435});
 });
 await both(()=>G.players[0].hp===250&&G.players[1].x===510);
 await g.bringToFront();await g.keyboard.press(mode==='beam'?'f':'i');
 await both(s=>pvpCinematicView()?.slot===s&&pvpCinematicView()?.player===1,mode);
 const cue=await h.evaluate(()=>pvpCinematicView().id);
 assert.equal(await g.evaluate(()=>pvpCinematicView().id),cue);
 const dev=await g.createCDPSession();await dev.send('Network.enable');
 async function network(offline){await dev.send('Network.emulateNetworkConditions',{offline,latency:0,downloadThroughput:-1,uploadThroughput:-1});}
 await network(true);
 const closed=await g.evaluate(()=>{
  const ws=probeSockets.filter(s=>s.readyState===WebSocket.OPEN),dc=probeChannels.filter(d=>d.readyState==='open');
  const during=pvpCinematicView()?.slot;
  ws.forEach(s=>s.close());dc.forEach(d=>d.close());
  return {ws:ws.length,dc:dc.length,during};
 });
 assert.ok(closed.ws>0&&closed.dc>0);
 assert.equal(closed.during,mode);
 await w(h,()=>!!G.players[1]?.netGone);
 const grace=await h.evaluate(()=>({uid:G.players[1].uid,peer:G.players[1].peer,round:G.pvp.round,code:NET.code,cls:G.players[1].cls}));
 assert.deepEqual(grace,id);
 await w(h,slot=>G.players[0].hp<250&&pst(G.players[1]).casts[slot]===1&&!pvpCinematicView(),slot);
 const expected=mode==='beam'?10.5:18.9;
 const hp=await h.evaluate(()=>G.players[0].hp);
 assert.ok(Math.abs(250-hp-expected)<.08,'one native settlement during outage');
 await network(false);await both(()=>NET.room?.connected()&&G.pvp?.st==='fight'&&!pvpCinematicView());
 await w(h,()=>!G.players[1]?.netGone&&G.players.length===2);
 assert.deepEqual(await h.evaluate(()=>({uid:G.players[1].uid,peer:G.players[1].peer,round:G.pvp.round,code:NET.code,cls:G.players[1].cls})),id);
 await w(g,n=>Math.abs(G.players[0].hp-n)<.08,hp);
 await w(h,()=>G.players[1].state==='idle');
 const x=await h.evaluate(()=>G.players[1].x);
 await g.bringToFront();await g.keyboard.down('ArrowRight');
 try{await both(x=>G.players[1].x>x+20,x);}finally{await g.keyboard.up('ArrowRight');}
 assert.equal(await h.evaluate(()=>G.players[0].hp),hp);
 assert.equal(await h.evaluate(slot=>pst(G.players[1]).casts[slot],slot),1);
 assert.deepEqual(errors,[]);
 const summary={role,id,closed,cue,grace:true,recovered:true,slot,damage:250-hp,once:true,noStaleCue:true,nativeMovement:true,scope:'local-only relay, same live guest browser, same role'};
 fs.writeFileSync(out+'/reconnect.json',JSON.stringify(summary,null,2));console.log(JSON.stringify(summary));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
