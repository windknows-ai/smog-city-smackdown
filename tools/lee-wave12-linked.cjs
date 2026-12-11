'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const {watchArt,artMark,actualArt}=require('./nw-rally-linked-art.cjs');
const origin=process.env.LEE_URL||'http://127.0.0.1:53994/';
async function pinLocalCandidate(p){await p.evaluateOnNewDocument(local=>{const WS=WebSocket,F=fetch,RTC=RTCPeerConnection;window.WebSocket=class extends WS{constructor(input,...args){const u=new URL(input);if(u.hostname==='smog-city-relay.smogcity.workers.dev')input=local.replace(/^http/,'ws')+u.pathname.slice(1)+u.search;else if(u.hostname!=='127.0.0.1')throw Error('non-loopback socket');super(input,...args);}};window.fetch=(input,...args)=>{const u=new URL(typeof input==='string'?input:input.url,location.href);if(u.hostname==='smog-city-relay.smogcity.workers.dev'&&u.pathname==='/turn')return F(local+'turn',...args);if(!['127.0.0.1'].includes(u.hostname))return Promise.reject(Error('non-loopback fetch'));return F(input,...args);};window.RTCPeerConnection=class extends RTC{constructor(q){super({...q,iceServers:[]});}};},process.env.LEE_RELAY||'http://127.0.0.1:53767/');}
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding','--disable-background-timer-throttling']});
 try{
  const pages=[],errors=[];
  for(let j=0;j<2;j++){
   const p=await(await b.createBrowserContext()).newPage();pages.push(p);
   p.on('pageerror',e=>errors.push(e.message));await pinLocalCandidate(p);await watchArt(p);
   await p.setViewport({width:1120,height:650});await p.goto(origin+'?newKits=private-eighteen-release');await p.keyboard.press('Enter');
  }
  const [h,g]=pages, wait=(p,f,...a)=>p.waitForFunction(f,{timeout:15000,polling:25},...a);
  const both=(f,...a)=>Promise.all(pages.map(p=>wait(p,f,...a)));
  await h.evaluate(()=>netHost());await wait(h,()=>NET.room&&NET.code);
  await g.evaluate(c=>netJoin(c),await h.evaluate(()=>NET.code));await wait(g,()=>NET.hostPeer);
  await g.evaluate(()=>{MYLINE=['lindan'];sendLine();});
  await wait(h,()=>G.players[1]?.pkRaw?.[0]==='lindan');
  await h.evaluate(()=>{MYLINE=['leechongwei'];sendLine();Object.assign(RULES,{mode:1,fmt:1,time:170,haz:0,can:0,dmg:100,hp:100,en:0});syncPVP();startRoom();});
  await both(()=>G.pvp?.st==='fight'&&G.players[0].cls==='leechongwei'&&G.players[1].cls==='lindan');
  async function seed(x,depth=0,hp=360) {
   await h.evaluate(({x,depth,hp})=>{
    const [p,e]=G.players,y=(GT+GB)*.5,defaults={z:0,vx:0,vy:0,vz:0,state:'idle',t:0,inv:0,stun:0,hardStun:0,guard:0,brk:false,pinUntil:0,barrier:0,barrierT:0,hp:360,maxHp:360,meter:160,ultCool:0};
    Object.assign(p,defaults,{x:300,y,hp,face:1,el:pvpElementOf(e)});Object.assign(e,defaults,{x,y:y+depth,face:-1});p.cds={gale:0,root:0,vac:0,beam:0};G.hk=[];G.cineNext=0;
   },{x,depth,hp});
   await both(hp=>G.players[0].hp===hp&&G.players[1].hp===360,hp);
  }
  async function press(p,k){await p.bringToFront();await p.keyboard.down(k);await new Promise(r=>setTimeout(r,65));await p.keyboard.up(k);}
  async function move(p,k,f){await p.bringToFront();await p.keyboard.down(k);try{await wait(h,f);}finally{await p.keyboard.up(k);}}
  const losses=()=>Promise.all(pages.map(p=>p.evaluate(()=>G.players[1].hp)));
  async function snap(name){if(process.env.RALLY_SHOTS)await g.screenshot({path:process.env.RALLY_SHOTS+'/'+name+'.png'});}
  const out={};
  for(const [slot,x,depth] of [['q',361,0],['e',476,0],['r',333,27]]){
   await seed(x,depth);const mark=await artMark(pages);await press(h,slot);
   const paint=await actualArt(pages,['leechongwei_'+slot+'.webp','nw-rally-lee-trail.webp'],mark);
   if(slot==='r')await both(()=>G.players[0].barrier===8&&G.players[0].x<300);
   await both(()=>Math.abs(G.players[1].hp-354.8)<.05);
   out[slot]={opponentHP:await losses(),paint};
  }
  await seed(510,0,310);
  let mark=await artMark(pages);await press(h,'f');
  await both(()=>pvpCinematicView()?.slot==='beam');
  const lift=await actualArt(pages,['leechongwei_f_lift.webp','nw-rally-lee-shuttle.webp'],mark);
  await both(()=>G.players[0].state==='idle'&&G.hk.some(o=>o.by===G.players[0]&&o.r===2&&o.t>=12));
  assert.deepEqual(await losses(),[360,360]);
  await move(h,'ArrowRight',()=>G.players[0].x>=394);
  mark=await artMark(pages);await press(h,'f');
  const returning=await actualArt(pages,['leechongwei_f_return.webp','nw-rally-lee-trail.webp'],mark);
  await snap('lee-return-native');
  await both(()=>Math.abs(G.players[1].hp-349.6)<.049&&Math.abs(G.players[0].hp-314)<.049);
  out.f={opponentHP:await losses(),lift,returning};
  await seed(471,0,109);
  await h.evaluate(()=>{
   window.leeExits=[];window.leeExistingProtection=0;
   const tick=ultTick0;
   ultTick0=function(){
    const p=ME, trace=p.cls==='leechongwei'&&p.state==='ult'&&p.t>=ultDur(p);
    if(trace&&leeExistingProtection)p.inv=leeExistingProtection;
    const before=trace?[G.frame,p.state,p.t,p.inv]:null;
    tick();
    if(trace)leeExits.push({before,after:[G.frame,p.state,p.t,p.inv],ordinary:pvpHittable(p),dashBypass:pvpHittable(p,true)});
   };
  });
  mark=await artMark(pages);await press(h,'i');
  const arm=await actualArt(pages,['leechongwei_i.webp'],mark);
  await wait(h,()=>!!CANDIDATE_RALLY.memory(G.players[0]).rescue&&G.players[0].state==='idle'&&G.players[0].inv===0);
  const immunity=await h.evaluate(()=>leeExits[0]);
  assert.ok(immunity?.before?.[1]==='ult'&&immunity.after[1]==='idle');
  assert.equal(immunity.after[3],0,'monitor-only Ultimate grants no new idle immunity');
  assert.equal(immunity.ordinary,true);assert.equal(immunity.dashBypass,true);
  await press(g,'f');
  await wait(h,()=>G.players[0].hp<109);
  await wait(h,()=>CANDIDATE_RALLY.memory(G.players[0]).rescue?.candidate===G.players[0]);
  const fallen=await h.evaluate(()=>G.players[0].hp);assert.ok(fallen>0&&fallen<108);
  await move(h,'ArrowLeft',()=>G.players[0].x<252);
  await move(h,'ArrowRight',()=>G.players[0].x>286);
  const route=await h.evaluate(()=>{const a=G.players[0],s=CANDIDATE_RALLY.memory(a).rescue;return {x:a.x,y:a.y,mark:s.marker,left:s.left,remaining:s.deadline-G.frame,state:a.state};});
  mark=await artMark(pages);await press(h,'i');
  const rescue=await actualArt(pages,['leechongwei_i.webp','nw-rally-lee-trail.webp'],mark);
  await snap('lee-rescue-native');
  await both(n=>Math.abs(G.players[0].hp-n-9.6)<.051,fallen);
  assert.deepEqual(await losses(),[360,360]);
  out.i={triggerHP:fallen,recovery:9.6,arm,rescue,immunity,route};
  await seed(600);
  await h.bringToFront();await h.keyboard.down("l");
  await wait(h,()=>{const p=G.players[0];return p.state==="dash"&&p.t<13&&!pvpHittable(p)&&pvpHittable(p,true);});
  await h.keyboard.up("l");
  await wait(h,()=>G.players[0].state==="idle");
  const ordinaryProtection=await h.evaluate(()=>{const p=G.players[0];p.inv=6;return {inv:p.inv,ordinary:pvpHittable(p),dashBypass:pvpHittable(p,true)};});
  assert.deepEqual(ordinaryProtection,{inv:6,ordinary:false,dashBypass:false});
  await wait(h,()=>pvpHittable(G.players[0]));
  await seed(600);
  await h.evaluate(()=>{leeExistingProtection=6;});
  await press(h,'i');await wait(h,()=>leeExits.length===2);
  const kept=await h.evaluate(()=>leeExits[1]);
  assert.equal(kept.before[3],6);assert.equal(kept.after[3],6);
  assert.equal(kept.ordinary,false);assert.equal(kept.dashBypass,false);
  out.protections={nativeDash:true,independent:ordinaryProtection,atUltimateExit:kept};
  for(const url of [origin]){
   const p=await b.newPage();await pinLocalCandidate(p);
   await p.goto(url,{waitUntil:'domcontentloaded'});
   assert.equal(await p.evaluate(()=>ROSTER.length===51&&!CLASSES.lindan&&!CLASSES.leechongwei),true);await p.close();
  }
  assert.deepEqual(errors,[]);
  console.log('LEE native duel and actual paints '+JSON.stringify(out));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
