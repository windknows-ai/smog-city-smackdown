'use strict';
const a=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
 try{
 const h=await(await b.createBrowserContext()).newPage(),g=await(await b.createBrowserContext()).newPage(),errs=[];
 for(const p of [h,g]){p.on('pageerror',e=>errs.push(e.stack));await p.evaluateOnNewDocument(local=>{const WS=WebSocket,F=fetch,RTC=RTCPeerConnection;window.WebSocket=class extends WS{constructor(input,...args){const u=new URL(input);if(u.hostname==='smog-city-relay.smogcity.workers.dev')input=local.replace(/^http/,'ws')+u.pathname.slice(1)+u.search;else if(u.hostname!=='127.0.0.1')throw Error('non-loopback socket');super(input,...args);}};window.fetch=(input,...args)=>{const u=new URL(typeof input==='string'?input:input.url,location.href);if(u.hostname==='smog-city-relay.smogcity.workers.dev'&&u.pathname==='/turn')return F(local+'turn',...args);if(!['127.0.0.1'].includes(u.hostname))return Promise.reject(Error('non-loopback fetch'));return F(input,...args);};window.RTCPeerConnection=class extends RTC{constructor(q){super({...q,iceServers:[]});}};},process.env.GIL_RELAY||'http://127.0.0.1:53767/');await p.goto(process.env.GIL_URL||'http://127.0.0.1:53985/?newKits=private-eighteen-release');await p.keyboard.press('Enter');}
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.code&&NET.room,{timeout:16000});
 await g.evaluate(c=>netJoin(c),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:16000});
 await h.evaluate(()=>{MYLINE=['lincoln'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await g.evaluate(()=>{MYLINE=['gilgamesh'];sendLine();});await new Promise(r=>setTimeout(r,850));await h.evaluate(()=>startRoom());
 const both=(f,...args)=>Promise.all([h,g].map(p=>p.waitForFunction(f,{timeout:10500},...args)));
 await both(()=>G.pvp?.st==='fight'&&G.players[1].cls==='gilgamesh');
 async function seed(x,dy=0){
  await h.evaluate((x,dy)=>{
    const y=(GT+GB)/2,[e,p]=G.players,v={hp:400,maxHp:400,z:0,vx:0,vy:0,vz:0,inv:0,stun:0,pinUntil:0,brk:false,state:'idle',t:0,barrier:0};
    Object.assign(p,v,{x:300,y,meter:160,face:1,ultCool:0});Object.assign(e,v,{x,y:y+dy,face:-1});p.el=pvpElementOf(e);p.cds={gale:0,root:0,vac:0,beam:0};G.cineNext=0;
  },x,dy);
  await both(()=>G.players.every(p=>p.hp===400));for(const p of [h,g])await p.evaluate(()=>{globalThis.seen={};});
 }
 for(const p of [h,g])await p.evaluate(()=>{
   globalThis.introPaints=0;const original=ctx.drawImage;
   ctx.drawImage=function(im,...d){if(im?.src?.endsWith('nw-gil-gate.webp')&&new18UltCueView()?.slot==='ult')introPaints++;return original.call(this,im,...d);};
   setInterval(()=>{
   const c=pvpCinematicView()||new18UltCueView();if(c&&G.players[c.player]?.cls==='gilgamesh')seen[c.slot]=c.id||c.frame;
 },10);});
 const key=async k=>{await g.bringToFront();await g.keyboard.down(k);await new Promise(r=>setTimeout(r,65));await g.keyboard.up(k);};
 const result={};
 async function close(key,hp){await both(d=>Math.abs(G.players[0].hp-(400-d))<.02,hp);const values=await Promise.all([h,g].map(p=>p.evaluate(()=>400-G.players[0].hp)));a(Math.abs(values[0]-values[1])<1e-6);result[key]=values;console.log('PASS paired physical '+key+' '+values.join('/'));}
 async function sameCue(type){const ids=await both(k=>seen[k],type);a.equal(await ids[0].jsonValue(),await ids[1].jsonValue());}
 await seed(420);await key('f');await new Promise(r=>setTimeout(r,170));a.deepEqual(await Promise.all([h,g].map(p=>p.evaluate(()=>({cue:!!seen.beam,meter:G.players[1].meter})))),[{cue:false,meter:160},{cue:false,meter:160}]);await key('q');await close('q',8);await both(()=>G.hk.some(x=>x.r===3&&x.by?.cls==='gilgamesh'));
 await seed(405,52);await key('e');await close('e',10);await both(()=>G.hk.some(x=>x.r===4&&x.by?.cls==='gilgamesh'));
 await seed(339);await key('r');await close('r',4);await both(()=>G.players[1].barrier===8);
 await seed(415);await key('f');await sameCue('beam');await close('f',18);
 await both(()=>G.hk.some(x=>x.r===4&&x.by?.cls==='gilgamesh')&&!G.hk.some(x=>x.r===3&&x.by?.cls==='gilgamesh'));
 await seed(745);await key('q');await both(()=>G.hk.some(x=>x.r===3&&x.by?.cls==='gilgamesh'));
 await h.evaluate(()=>{G.players[0].x=380;G.players[0].y=(GT+GB)/2+18;});
 await key('i');await sameCue('ult');
 const clock=await h.evaluate(()=>[G.frame,G.pvp.time]);
 await h.waitForFunction(f=>G.frame>f+4,{timeout:3500},clock[0]);
 a.ok(await h.evaluate(t=>G.pvp.time<t,clock[1]),'scoped I clock must not globally freeze');
 await h.bringToFront();for(const k of ['ArrowRight','Space','l'])await h.keyboard.down(k);
 await both(()=>G.players[0].x===380&&!pvpCinematicView()&&G.players[1].state==='ult');
 await close('i',35);await both(()=>introPaints>0);
 for(const k of ['ArrowRight','Space','l'])await h.keyboard.up(k);
 await both(()=>G.players[1].state!=='ult');
 await seed(620);await key('i');await sameCue('ult');
 await h.bringToFront();await h.keyboard.down('ArrowLeft');
 try{
  await both(()=>G.players[0].x<605&&G.players[1].state==='ult'&&G.players[0].hp===400);
 }finally{await h.keyboard.up('ArrowLeft');}
 await both(()=>G.players[1].state!=='ult'&&G.players[0].hp===400);
 console.log('PASS initially out of range can physically move during linked I and takes no damage');
 a.deepEqual(errs,[]);console.log('PASS dual-client real keys QERFI, distinct lasting weapon rows, F consumes only far weapon, I positions fixed and max hit once',result);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
