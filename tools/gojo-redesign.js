const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:52347/',baseline=process.argv[3];
const assets=['pose-blue','pose-red','pose-ward','pose-join','pose-release','pose-seal','blue','red','ward','purple','horizon','eclipse'];
const cases=[
 {name:'q-pull',slot:'gale',dx:160,dy:12,hit:true,fx:'gojoBlue',draw:['pose-blue','blue'],shots:[19,34]},
 {name:'q-edge-no-pull',slot:'gale',dx:252,hit:true},
 {name:'q-miss',slot:'gale',dx:320,hit:false},
 {name:'q-guarded',slot:'gale',dx:163,facing:-1,block:true,hit:true},
 {name:'e-push',slot:'root',dx:130,hit:true,fx:'gojoRed',draw:['pose-red','red'],shots:[15,25]},
 {name:'e-opposite',slot:'root',dx:-84,face:-1,hit:true},
 {name:'e-miss',slot:'root',dx:210,dy:65,hit:false},
 {name:'r-ward',slot:'vac',dx:90,intercept:[10,175],hit:false,fx:'gojoInfinity',draw:['pose-ward','ward'],shots:[8,14,98]},
 {name:'r-unprotected',slot:null,dx:90,intercept:[10,175],hit:false},
 {name:'f-join',slot:'beam',dx:300,hit:true,fx:'gojoPurple',draw:['pose-join','pose-release','blue','red','purple','purple-trail'],shots:[12,32,43]},
 {name:'f-at-wall',slot:'beam',x:172,face:-1,dx:-86,hit:true},
 {name:'f-lane-miss',slot:'beam',dx:280,dy:66,hit:false},
 {name:'f-poor',slot:'beam',dx:300,energy:49,hit:false},
 {name:'u-domain',slot:'ult',dx:130,hit:true,fx:'gojoVoid',draw:['pose-seal','eclipse','horizon'],shots:[24,59,96,116]},
 {name:'u-edge',slot:'ult',dx:300,dy:54,hit:true},
 {name:'u-tier-max',slot:'ult',tier:5,dx:130,hit:true},
 {name:'u-miss',slot:'ult',dx:400,hit:false},
 {name:'passive',slot:'gale',dx:130,then:[['root',69],['gale',126],['root',191]],hit:true,fx:'gojoSight',shots:[93]},
 {name:'passive-window',slot:'gale',dx:130,then:[['root',288]],end:355,hit:true},
];
async function load(b,base,verify){
 const page=await b.newPage(),errors=[],bad=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&/\/fx\/gojo-/.test(r.url()))bad.push(r.url());});
 await page.setViewport({width:1120,height:630});
 await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});
 await page.goto(base,{waitUntil:'load'});
 await page.evaluate(()=>warmCombatFighter('gojo'));
 await page.waitForFunction(()=>CLASSES.gojo&&ART.gojo&&SPR.gojo?.complete&&SPR.gojo.naturalWidth,{timeout:10000,polling:75});
 if(verify){
  await page.waitForFunction(()=>globalThis.GOJO_ART?.trail(),{timeout:10000,polling:75});
  const seen=await page.evaluate(async keys=>{
   const c=document.createElement('canvas');c.width=c.height=1;const p=c.getContext('2d');
   return Promise.all(keys.map(async k=>{
    const im=new Image();im.src='fx/gojo-'+k+'.webp';
    try{await im.decode();}catch{throw Error('Missing authored Gojo painting: '+k);}
    p.clearRect(0,0,1,1);p.drawImage(im,0,0);
    return [k,im.naturalWidth,im.naturalHeight,p.getImageData(0,0,1,1).data[3]];
   }));
  },assets);
  assert.ok(seen.every(([,w,h,a])=>w>=30&&h>=30&&a===0),JSON.stringify(seen));
 }
 return {page,errors,bad};
}
async function run(page,c,versus,level,shots,expectFx){
 return page.evaluate(({c,versus,level,shots,expectFx})=>{
  toTitle();startTraining('gojo',versus);
  Object.assign(G.training,{level,invincible:false,noCooldown:false,freeEnergy:false,unlimitedEnergy:false,collapsed:true});
  const p=G.players[0],e=G.training.target,x=c.x??480,y=(GT+GB)/2,face=c.face||1,ex=x+c.dx,ey=y+(c.dy||0);
  const energy=c.slot==='ult'?ultCost(c.tier&&!versus?c.tier:1,p):c.energy??100;
  Object.assign(p,{x,y,z:0,inv:0,meter:energy,face,state:'idle',hp:650,maxHp:650,vx:0,vy:0,vz:0});
  Object.assign(e,{x:ex,y:ey,z:0,inv:0,hp:900,maxHp:900,face:c.facing||-face,vx:0,vy:0,vz:0});
  ME=p;if(c.tier)startUlt(c.tier);else if(c.slot)p.buf[c.slot]=5;
  const SKILLS=['gojoBlue','gojoRed','gojoInfinity','gojoPurple','gojoVoid','gojoSight','gojoWardBend'];
  const draw=new Set(),wire=new Set(),kinds=new Set(),moves=[],timeline=[],self=[],passive=[],imgs={},poses={};
  const old=ctx.drawImage;let debit=0,cool=0,lastCd=0;const wardFrames=new Set();
  const toN=n=>+n.toFixed(4);
  ctx.drawImage=function(im,...rest){
   const m=(im?.currentSrc||im?.src||'').match(/\/fx\/gojo-(.+)\.webp$/);
   if(m)draw.add(m[1]);return old.call(this,im,...rest);
  };
  try{
   const end=c.end??(c.then?243:c.intercept?195:137);
   for(let t=0;t<end;t++){
    const n=c.then?.find(s=>s[1]===t);if(n){p.cds[n[0]]=0;p.buf[n[0]]=5;}
    const hp=e.hp;
    Object.assign(e,{x:ex,y:ey,z:0,vx:0,vy:0,vz:0});
    if(c.block)e.guard=2;
    G.mols=[];G.props=[];G.pickups=[];
    if(c.intercept?.includes(t)){
     p.inv=0;p.hp=650;const before=p.hp;
     if(versus)hitPvP(p,{by:e,dmg:20,id:'H',el:'steel'},-1);
     else hurtPlayer(p,20,-1,8,'steel');
     self.push([t,toN(before-p.hp),p.state,p.stun||0,p.barrier||0]);
    }
    step();
    if(G.cine){
      const frame=G.frame, d=G.cine.duration;
      for(let i=1;i<d;i++){step();if(G.frame!==frame)throw Error('cinematic advanced fight');}
      step();if(G.cine)throw Error('fight did not resume');
    }
    if(t===0&&c.slot){p.buf[c.slot]=0;debit=toN(energy-p.meter);cool=c.slot==='ult'?p.ultCool:p.cds[c.slot]||0;}
    if(n)p.buf[n[0]]=0;
    if(e.hp!==hp)timeline.push([t+1,toN(hp-e.hp),e.state,e.stun||0,Math.max(0,(e.pinUntil||0)-G.frame)]);
    if(Math.abs(e.x-ex)>.02||Math.abs(e.y-ey)>.02||Math.abs(e.vx)>.02)moves.push([t+1,toN(e.x-ex),toN(e.y-ey),toN(e.vx)]);
    if(p.gojoWard>G.frame)wardFrames.add(G.frame);
    if(p.sixCd!==lastCd){passive.push([t+1,p.sixCd-G.frame,toN(p.meter)]);lastCd=p.sixCd;}
    for(const o of G.hk.filter(o=>o.by===p&&SKILLS.includes(o.kind))){
     const identity=o.kind==='gojoInfinity' ? o.a===1?'gojoWardBend':o.a===2?'gojoSight':o.kind : o.kind;
     kinds.add(identity);
     if(expectFx){
      const g=unpackSkillFx(packSkillFx(o));if(g.kind!==o.kind||g.by!==p||g.t!==o.t)throw Error('broken repack '+o.kind);
      if(o.px!==undefined&&Math.abs(g.px-o.px)>.06)throw Error('lost presentation anchor');
      if(!wire.has(identity)){wire.add(identity);ctx.save();try{HKD[g.kind].draw(g);}finally{ctx.restore();}}
     }
    }
    if(expectFx&&(t<30||t%4===0||c.shots?.includes(t+1))){
     G.wipe=0;G.flash=0;render();
     if(c.shots?.includes(t+1))poses[t+1]=[p.state,p.t];
     if(shots&&c.shots?.includes(t+1))imgs[t+1]=document.querySelector('canvas').toDataURL('image/png');
    }
    if(![p.x,p.y,p.z,p.hp,p.meter,e.hp].every(Number.isFinite))throw Error('non-finite combat');
   }
  }finally{ctx.drawImage=old;}
  return {timeline,moves,self,passive,wardFrames:wardFrames.size,debit,cool,kinds:[...kinds],draw:[...draw],wire:[...wire],poses,imgs};
 },{c,versus,level,shots,expectFx});
}
async function cinematics(browser){
 const {page,errors,bad}=await load(browser,url,true),out=[];
 for(const reduced of [false,true]){
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]);
  for(const slot of ['beam','ult','gale','root','vac','poor','pve']){
   const result=await page.evaluate(slot=>{
    if(typeof CINE_ART.gojo!=='function')throw Error('Gojo cinematic adapter did not register');
    CINE_PROFILE.gojo={beam:.82,ult:1.62};
    toTitle();startTraining('gojo',slot!=='pve');
    const p=G.players[0],e=G.training.target,action=slot==='poor'||slot==='pve'?'beam':slot;
    Object.assign(p,{x:470,y:(GT+GB)/2,hp:650,maxHp:650,meter:slot==='poor'?49:slot==='ult'?ultCost(1,p):130,state:'idle'});
    Object.assign(e,{x:615,y:p.y,hp:900,maxHp:900,inv:0});
    G.mols=[];G.props=[];G.pickups=[];
    ME=p;const opening={frame:G.frame,x:p.x,victim:e.hp,power:p.meter,cd:Math.max(p.ultCool||0,p.cds[action]||0)};
    p.buf[action]=5;
    step();
    const first=pvpCinematicView();
    if(!first)return {cue:false,state:p.state};
    const images=new Set(),orig=ctx.drawImage;
    ctx.drawImage=function(img,...rest){const s=(img?.currentSrc||img?.src||'').match(/\/fx\/gojo-(.+)\.webp$/);if(s)images.add(s[1]);return orig.call(this,img,...rest);};
    let frames=0,shown=null;
    try{
     while(G.cine && frames<155){
      const sample={frame:G.frame,x:p.x,victim:e.hp,power:p.meter,cd:Math.max(p.ultCool||0,p.cds[action]||0)};
      if(JSON.stringify(sample)!==JSON.stringify(opening))throw Error('Simulation advanced during '+slot+' cinematic');
      if(frames===Math.round(first.duration*.59)){render();shown=document.querySelector('canvas').toDataURL('image/png');}
      step();frames++;
     }
    }finally{ctx.drawImage=orig;}
    return {cue:true,frames,duration:first.duration,reduced:first.reducedMotion,state:p.state,cost:opening.power-p.meter,images:[...images],shown};
   },slot);
   if(slot!=='beam'&&slot!=='ult')assert.equal(result.cue,false,'unexpected freeze for '+slot);
   else{
    assert.equal(result.reduced,reduced,slot+' reduced motion');
    assert.equal(result.frames,result.duration,slot+' freeze frames');
    assert.equal(result.duration,slot==='ult'?97:49,slot+' cue duration');
    assert.ok(result.cost>0,slot+' action cost was not debited on release');
    for(const key of slot==='ult'?['pose-seal','horizon','eclipse']:['pose-join','blue','red'])assert.ok(result.images.includes(key),slot+' no cinematic '+key);
    if(!reduced&&process.env.GOJO_SHOTS&&result.shown){fs.mkdirSync(process.env.GOJO_SHOTS,{recursive:true});fs.writeFileSync(path.join(process.env.GOJO_SHOTS,'cine-'+slot+'.png'),Buffer.from(result.shown.split(',')[1],'base64'));}
   }
   const {shown,...rest}=result;out.push({slot,...rest});
  }
 }
 assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);return out;
}
async function online(browser){
 const host=await (await browser.createBrowserContext()).newPage(),guest=await (await browser.createBrowserContext()).newPage(),errors=[];
 for(const p of [host,guest]){p.on('pageerror',e=>errors.push(e.message));await p.evaluateOnNewDocument(local=>{const WS=WebSocket,F=fetch,RTC=RTCPeerConnection;window.WebSocket=class extends WS{constructor(input,...args){const u=new URL(input);if(u.hostname==='smog-city-relay.smogcity.workers.dev')input=local.replace(/^http/,'ws')+u.pathname.slice(1)+u.search;else if(u.hostname!=='127.0.0.1')throw Error('non-loopback socket');super(input,...args);}};window.fetch=(input,...args)=>{const u=new URL(typeof input==='string'?input:input.url,location.href);if(u.hostname==='smog-city-relay.smogcity.workers.dev'&&u.pathname==='/turn')return F(local+'turn',...args);if(u.hostname!=='127.0.0.1')return Promise.reject(Error('non-loopback fetch'));return F(input,...args);};window.RTCPeerConnection=class extends RTC{constructor(q){super({...q,iceServers:[]});}};},process.env.GOJO_RELAY||'http://127.0.0.1:53767/');await p.goto(url);}
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>!!NET.room&&!!NET.code,{timeout:15000});
 await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:18000});
 await guest.evaluate(()=>{MYLINE=['gojo'];sendLine();});
 await host.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,850));await host.evaluate(()=>startRoom());
 for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='gojo',{timeout:15000});
 const cinematic=Boolean(process.env.GOJO_CINE);
 if(cinematic)await host.evaluate(()=>{CINE_PROFILE.gojo={beam:.82,ult:1.62};});
 const ops=[['gale','gojoBlue',150],['root','gojoRed',120],['vac','gojoInfinity',90],['beam','gojoPurple',145],['ult','gojoVoid',160]];
 const out=[];
 for(const [slot,k,dx] of ops){
  const freezes=cinematic&&(slot==='beam'||slot==='ult');
  if(freezes)await host.waitForFunction(()=>G.frame>=(G.cineNext||0)&&!G.cine,{timeout:7000});
  await host.evaluate(({slot,dx})=>{
   const [a,p]=G.players,y=(GT+GB)/2;
   Object.assign(a,{x:620-dx,y,z:0,inv:0,state:'idle',hp:650,maxHp:650,vx:0,vy:0,vz:0,stun:0,hardStun:0,pinUntil:0,brk:false,cbD:0,juggle:0,barrier:0});
   Object.assign(p,{x:620,y,z:0,inv:0,state:'idle',cast:null,face:-1,meter:slot==='ult'?ultCost(1,p):128,hp:650,maxHp:650,vx:0,vy:0,vz:0});
  },{slot,dx});
  await guest.bringToFront();await guest.keyboard.press({gale:'KeyQ',root:'KeyE',vac:'KeyR',beam:'KeyF',ult:'KeyI'}[slot],{delay:85});
  if(freezes){
   for(const client of [host,guest])await client.waitForFunction(slot=>pvpCinematicView()?.slot===slot&&G.players[0].hp===650,{timeout:9000},slot);
   const frozen=await guest.evaluate(()=>({slot:pvpCinematicView().slot,fx:typeof CINE_ART.gojo,holding:pvpCinematicView().duration}));
   assert.deepEqual(frozen,{slot,fx:'function',holding:slot==='ult'?97:49});
   const clock=p=>p.evaluate(()=>[G.frame,G.pvp.time,pvpCinematicView()?.id]);
   const h=await clock(host),g=await clock(guest);await new Promise(r=>setTimeout(r,115));assert.deepEqual(await clock(host),h);assert.deepEqual(await clock(guest),g);assert.equal(h[2],g[2]);
  }
  await guest.waitForFunction(k=>G.hk.some(o=>o.by?.cls==='gojo'&&o.kind===k&&(k!=='gojoInfinity'||o.a===0)),{timeout:9000},k);
  if(slot==='vac'){
   await host.evaluate(()=>{const [a,p]=G.players;p.inv=0;hitPvP(p,{by:a,dmg:20,id:'H',el:'steel'},1);});
   await guest.waitForFunction(()=>G.hk.some(o=>o.kind==='gojoInfinity'&&o.a===1)&&G.players[1].hp<650,{timeout:9000});
  }else await guest.waitForFunction(()=>G.players[0].hp<650,{timeout:9000});
  if(slot==='ult')for(const p of [host,guest])await p.waitForFunction(()=>G.hk.some(o=>o.kind==='gojoInfinity'&&o.a===3&&o.tg===G.players[0]),{timeout:8000});
  const i=slot==='vac'?1:0,hd=await host.evaluate(i=>displayHp(G.players[i].hp),i),gd=await guest.evaluate(i=>G.players[i].hp,i);
  assert.equal(hd,gd,k+' host/guest HP drift');out.push({slot,k,hp:gd,freeze:freezes});console.log('PASS physical guest '+slot+' at both peers, HP '+gd+(slot==='ult'?', linked root indicator resolved to same opponent':''));
  await guest.waitForFunction(k=>!G.hk.some(o=>o.by?.cls==='gojo'&&o.kind===k),{timeout:9000},k);
 }
 assert.deepEqual(errors,[]);return out;
}
(async()=>{
 const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  if(process.env.GOJO_ONLINE){console.log(JSON.stringify({online:await online(b)}));return;}
  if(process.env.GOJO_CINE){console.log(JSON.stringify({cinematics:await cinematics(b)}));return;}
  const latest=await load(b,url,true),prev=baseline&&await load(b,baseline,false),shots=process.env.GOJO_SHOTS||null;
  if(shots)fs.mkdirSync(shots,{recursive:true});
  let count=0;const out=[];
  for(const [versus,level] of [[false,1],[false,3],[true,1]])for(const c of cases){
   const capture=Boolean(shots&&!versus&&level===1&&c.shots),n=c.name+' '+(versus?'PvP':'PvE')+level;
   const r=await run(latest.page,c,versus,level,capture,true);
   assert.equal(r.timeline.length>0,c.hit,n);
   if(c.fx){assert.ok(r.kinds.includes(c.fx),n+' missing '+c.fx);assert.ok(r.wire.includes(c.fx),n+' missing wire '+c.fx);}
   for(const k of c.draw||[])assert.ok(r.draw.includes(k),n+' drawImage missing authored '+k);
   if(c.name==='q-pull')assert.ok(r.moves.some(m=>m[1]<-7&&m[2]<-3),n+' actual attraction');
   if(c.name==='q-edge-no-pull')assert.ok(r.moves.every(m=>Math.hypot(m[1],m[2])<.1),n+' edge should not be pulled');
   if(c.name==='e-push')assert.ok(r.moves.some(m=>m[3]>4),n+' actual knockback');
   if(c.name==='r-ward'){
    assert.equal(r.wardFrames,132,n);assert.equal(r.self[0][4],0,n+' must not add an absorption shield');
    assert.ok(r.self[0][1]>0&&r.self[0][1]<r.self[1][1]*.451,n+' 55% mitigation');
    assert.ok(r.wire.includes('gojoWardBend'),n+' refraction on real contact');
   }
   if(c.name==='f-poor')assert.equal(r.debit+r.cool,0,n+' F must not bypass energy');
   if(c.name==='u-domain')assert.equal(r.timeline.length,1,n+' one pulse only');
   if(c.name==='passive'){
    assert.equal(r.timeline.length,4,n+' hit both pairs');assert.equal(r.passive.length,1,n+' refund once per six-second window');
   }
   if(c.name==='passive-window'){assert.equal(r.timeline.length,2,n);assert.equal(r.passive.length,0,n+' no refund after four seconds');}
   if(c.name==='q-guarded'&&versus){assert.ok(r.timeline[0][1]<2,n+' real front guard');assert.ok(r.moves.some(m=>m[1]<-8),n+' existing Blue pull is independent of guard');}
   if(prev){
    const a=await run(prev.page,c,versus,level,false,false);
    for(const k of ['timeline','moves','self','passive','wardFrames','debit','cool']){
     if(c.slot==='ult'&&k==='timeline'){
      assert.deepEqual(r[k].map(h=>h.slice(0,4)),a[k].map(h=>h.slice(0,4)),n+' damage, impact tick or hit reaction changed');
      if(c.hit)assert.ok(r[k].some(h=>h[4]===90),n+' expected dedicated 90-tick root '+JSON.stringify({candidate:r[k],base:a[k]}));
     }else assert.deepEqual(r[k],a[k],n+' changed '+k);
    }
   }
   if(capture)for(const [f,img] of Object.entries(r.imgs))fs.writeFileSync(path.join(shots,c.name+'-'+f+'.png'),Buffer.from(img.split(',')[1],'base64'));
   out.push([n,r.timeline,r.self]);count++;
  }
  assert.deepEqual(latest.errors,[]);assert.deepEqual(latest.bad,[]);if(prev)assert.deepEqual(prev.errors,[]);
  console.log(JSON.stringify({passed:count,baselineCompared:!!prev,decoded:assets.length,out}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
