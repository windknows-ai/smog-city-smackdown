'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
 try{
  const h=await(await b.createBrowserContext()).newPage(),g=await(await b.createBrowserContext()).newPage(),errs=[];
  for(const p of [h,g]){
    p.on('pageerror',e=>errs.push(e.stack));
    await p.setRequestInterception(true);p.on('request',r=>r.url().startsWith('http://127.0.0.1:')||r.url().startsWith('data:')?r.continue():r.abort());
    await p.evaluateOnNewDocument(local=>{const WS=WebSocket,f=fetch,PC=RTCPeerConnection;
      window.WebSocket=class extends WS{constructor(x,...z){const u=new URL(x);if(u.hostname==='smog-city-relay.smogcity.workers.dev')x=local.replace('http','ws')+u.pathname+u.search;else if(u.hostname!=='127.0.0.1')throw Error('Unexpected WS');super(x,...z);}};
      window.fetch=(x,...z)=>{const u=new URL(typeof x==='string'?x:x.url,location.href);return u.hostname==='smog-city-relay.smogcity.workers.dev'&&u.pathname==='/turn'?f(local+'/turn',...z):u.hostname==='127.0.0.1'?f(x,...z):Promise.reject(Error('Unexpected fetch'));};
      window.RTCPeerConnection=class extends PC{constructor(o){super({...o,iceServers:[]});}};
      window.paintIds=new Set();const d=CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage=function(im,...args){const name=im?.src||'';if(/nw-luffy-|luffy_[a-z]/.test(name)&&im.naturalWidth&&this.globalAlpha>.03)paintIds.add(name.split('/').at(-1));return d.call(this,im,...args);};
    },'http://127.0.0.1:53767');await p.goto((process.env.NW_LUFFY_URL||'http://127.0.0.1:53984/?newKits=private-eighteen-release'));await p.keyboard.press('Enter');
  }
  await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
  await g.evaluate(c=>netJoin(c),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:16000});
  const matchup='bolt';
  await h.evaluate(id=>{MYLINE=[id];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();},matchup);
  await g.evaluate(()=>{MYLINE=['luffy'];sendLine();});await new Promise(r=>setTimeout(r,850));await h.evaluate(()=>startRoom());
  const both=(f,...args)=>Promise.all([h,g].map(p=>p.waitForFunction(f,{timeout:10000},...args)));
  await both(id=>G.pvp?.st==='fight'&&G.players[1].cls==='luffy'&&G.players[0].cls===id,matchup);
  async function seed(x,dy=0){
   await h.evaluate((x,dy)=>{
    const y=(GT+GB)/2,[e,a]=G.players,q={hp:400,maxHp:400,z:0,vz:0,vx:0,vy:0,inv:0,brk:false,stun:0,state:'idle',t:0,barrier:0,pinUntil:0};
    Object.assign(a,q,{x:300,y,face:1,meter:120,ultCool:0});Object.assign(e,q,{x,y:y+dy,face:-1});a.el=pvpElementOf(e);a.cds={gale:0,root:0,vac:0,beam:0};G.cineNext=0;
   },x,dy);
   await both(()=>G.players.every(p=>p.hp===400));
   for(const p of [h,g])await p.evaluate(()=>{globalThis.seen={};});
  }
  for(const p of [h,g])await p.evaluate(()=>setInterval(()=>{const c=pvpCinematicView();if(c)seen[c.slot]=c.id;const a=new18UltCueView();if(a&&G.players[1]?.state==='ult')seen.ni=a.frame;if(G.hk?.some(o=>o.r===4&&o.a>=390&&o.by?.cls==='luffy'))seen.anchor=true;},10));
  async function key(k){await g.bringToFront();await g.keyboard.down(k);await new Promise(r=>setTimeout(r,65));await g.keyboard.up(k);}
  const result={};
  for(const [slot,x,loss] of [['q',375,5.6],['e',430,7],['r',330,2.8],['f',398,12.6]]){
   await seed(x);await key(slot);
   if(slot==='f'){
    await both(()=>paintIds.has('nw-luffy-leg.webp')&&paintIds.has('nw-luffy-plaque.webp'));const ids=await both(()=>seen.beam);assert.equal(await ids[0].jsonValue(),await ids[1].jsonValue());
    await both(()=>seen.anchor&&!pvpCinematicView()&&G.players[1].state==='idle');
    assert.deepEqual(await Promise.all([h,g].map(p=>p.evaluate(()=>G.players[0].hp))),[400,400]);
    await key(slot);
   }
   await both(()=>G.players[0].hp<400);
   const damage=await Promise.all([h,g].map(p=>p.evaluate(()=>400-G.players[0].hp)));
   assert.equal(damage[0],damage[1]);assert.ok(Math.abs(damage[0]-loss)<1e-6);result[slot]=damage;
  }
  await seed(646);await key('i');
  await both(()=>G.players[1].barrier>=12);
  assert.deepEqual(await h.evaluate(()=>({meter:G.players[1].meter,cue:!!pvpCinematicView()})),{meter:0,cue:false});
  await key('i');await both(()=>G.players[1].x>400&&G.players[1].z<1);
  await key('i');await both(()=>G.players[1].x>520&&G.players[1].z<1);
  assert.deepEqual(await Promise.all([h,g].map(p=>p.evaluate(()=>!!pvpCinematicView()))),[false,false]);
  await g.bringToFront();await g.keyboard.down('i');
  const ids=await both(()=>seen.ni);assert.equal(await ids[0].jsonValue(),await ids[1].jsonValue());
  await g.keyboard.up('i');
  await h.bringToFront();for(const k of ['ArrowRight','l'])await h.keyboard.down(k);
  const anchor=await h.evaluate(()=>[G.players[0].x,G.players[0].z]);
  assert.deepEqual(anchor,[646,0]);assert.equal(await h.evaluate(()=>!!pvpCinematicView()),false);
  await both(()=>paintIds.has('nw-luffy-punch.webp')&&paintIds.has('luffy_i_land.webp'));
  await both(()=>G.players[0].hp<400);
  for(const k of ['ArrowRight','l'])await h.keyboard.up(k);
  result.i=await Promise.all([h,g].map(p=>p.evaluate(()=>400-G.players[0].hp)));
  assert.equal(result.i[0],result.i[1]);assert.ok(Math.abs(result.i[0]-23.8)<1e-6);
  assert.deepEqual(errs,[]);console.log(await Promise.all([h,g].map(p=>p.evaluate(()=>[...paintIds]))));console.log('PASS linked Luffy after real Q/E/R/F/I keyboard, matching cue IDs, authored bounce/chase and I position lock',result);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
