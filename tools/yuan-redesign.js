/* Yuan Longping: mechanics, render ordering and two independent relay browsers. */
const assert=require('node:assert/strict'), fs=require('fs'), path=require('path'), pp=require('puppeteer-core');
const args=process.argv.slice(2),url=args[0]||'http://127.0.0.1:38581/index.html',opt=k=>args.includes(k)?args[args.indexOf(k)+1]:null;
const shots=opt('--shots');
if(shots)fs.mkdirSync(shots,{recursive:true});
const baseSetup=({pvp=true,x=415,face=1}={})=>{
 toTitle();startTraining('yuan',pvp);G.truck=null;G.wipe=0;G.flash=0;G.shake=0;
 Object.assign(G.training,{collapsed:true,level:1,noCooldown:false,invincible:false,freeEnergy:false,sparring:false});
 const a=G.players[0],e=pvp?G.players[1]:G.training.target,y=(GT+GB)/2;
 for(const [i,q] of [a,e].entries())Object.assign(q,{x:i?600:x,y,z:0,vx:0,vy:0,vz:0,hp:650,maxHp:650,inv:0,headTag:null,meter:250,face:i?-1:face,state:i&&!pvp?'move':'idle',barrier:0,rooted:0,pinUntil:0,stun:0,hardStun:0});
 a.ultCool=0;a.ylStill=100;ME=a;return {a,e,y};
};
const exec=async(p,fn,props)=>p.evaluate(({sg,fun,props})=>(0,eval)('('+fun+')')((0,eval)('('+sg+')'),props),{sg:baseSetup.toString(),fun:fn.toString(),props});
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:30000,args:['--disable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
 const p=await b.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});await p.setViewport({width:960,height:540});await onlyLocal(p);await p.goto(url,{waitUntil:'load'});await p.evaluate(()=>warmCombatFighter('yuan'));
 await p.waitForFunction(()=>YUAN_DATA.ready()&&SPR.yuan?.naturalWidth,{polling:55});
 const dike=await exec(p,setup=>{
   const {a,e,y}=setup();a.buf.gale=5;
   for(let i=0;i<7;i++)step();
   const bank=G.hk.find(o=>o.kind==='seedrow');
   if(!bank)return null;
   const trail=[];
   for(const [z,dy] of [[0,0],[22,0],[0,81]]){
     Object.assign(e,{x:bank.x+34,y:y+dy,z,vx:0,vy:0,inv:0,state:'idle'});
     hkTick();
     e.x=bank.x-27;hkTick();trail.push([e.x,e.hp]);
   }
   return {x:a.x,bank:bank.x,life:bank.life,trail};
 });
 assert.deepEqual(dike,{x:255,bank:415,life:240,trail:[[443,650],[388,650],[388,650]]},'Q checks swept opposing crossings and does not deny real air/flank routes');
 const life=await exec(p,setup=>{
   const {a,e,y}=setup();a.ylStill=0;a.hp=620;
   for(let i=0;i<61;i++)step();
   const p=G.hk.find(o=>o.kind==='paddy'&&o.by===a);
   if(!p)return null;
   p.t=33;e.x=p.x+43;
   a.buf.vac=5;for(let i=0;i<10;i++)step();
   return {ripeAt:p.b,target:e.hp,regen:a.hp,owned:G.hk.filter(o=>o.kind==='paddy').length};
 });
 assert.equal(life.ripeAt,1,'R graft must actually ripen early, stored in the wire payload');
 assert(life.regen>620&&life.target===650&&life.owned===1,'R heal/graft must not damage or spawn a second plot');
 const graftChoice=await exec(p,setup=>{
   const {a,y}=setup({pvp:false});
   const close=mkPlayer(1,[],'solo',null,'ranger'),field=mkPlayer(2,[],'solo',null,'darwin');
   Object.assign(close,{x:a.x+42,y,z:0,hp:500,maxHp:650});Object.assign(field,{x:a.x+219,y,z:0,hp:500,maxHp:650});
   G.players.push(close,field);
   const near=yuanPaddy(a,a.x,a.y,1e6),far=yuanPaddy(a,field.x,field.y,1e6);
   close.y=y+55; // nearer fighter outside either plot
   HK.ylhybrid.fn(a,1);
   const after=[near.b,far.b,close.hp,field.hp,field.paddyStrike-G.frame,a.hvT-G.frame];
   const used=G.hk.find(o=>o.kind==='sweep'&&o.b===2&&o.r===1);
   a.hvT=0;hkTick();
   return {after,expires:used.dead};
 });
 assert(graftChoice.after[0]===0&&graftChoice.after[1]===1&&graftChoice.after[2]===500&&graftChoice.after[3]===507.8&&graftChoice.after[4]===360&&graftChoice.after[5]===360&&graftChoice.expires,
   'R checks field-lane ally priority, one nursery graft and buff marker ending on actual spent state: '+JSON.stringify(graftChoice));
 const sweep=await exec(p,setup=>{
   const rows=[];
   for(const [x,dy] of [[542,83],[542,96],[382,0]]){
     const {a,e,y}=setup();a.y=GT+18;Object.assign(e,{x,y:a.y+dy});
     a.buf.root=5;for(let i=0;i<36;i++)step();
     rows.push([e.hp,G.hk.some(o=>o.kind==='sweep')]);
   }return rows;
 });
 assert(sweep[0][0]<650&&sweep[1][0]===650&&sweep[2][0]===650,'E real blade front-wide but not outside/already behind: '+JSON.stringify(sweep));
 const thresh=await exec(p,setup=>{
   const {a,e,y}=setup(), ripe=yuanPaddy(a,580,y,1e6),raw=yuanPaddy(a,710,y,1e6);
   ripe.t=120;raw.t=10;e.x=581;
   const cost0=a.meter;HK.ylharvest.fn(a,1);
   return [e.hp,ripe.life,raw.life,cost0,G.hk.some(o=>o.kind==='sweep'&&o.b===1)];
 });
 assert(thresh[0]<650&&thresh[1]===140&&thresh[2]===1e6&&thresh[4],'F takes the ripe plot and leaves nursery');
 const flood=await exec(p,setup=>{
   const rows=[];
   for(const [face,escape,pvp] of [[1,false,true],[1,true,true],[-1,false,true],[1,false,false]]){
     const {a,e,y}=setup({pvp,face});
     const far=face>0?520:183, out=face>0?102:776;
     e.x=far;e.y=y;a.hp=500;const hit=[];
     startUlt(1);let ep=e.hp;
     for(let i=0;i<290;i++){
       if(escape&&i===103)e.x=out;
       step();e.vx=0;e.vy=0;
       if(e.hp!==ep){hit.push([i+1,e.hp,e.pinUntil-G.frame]);ep=e.hp;}
     }
     const zones=G.hk.filter(o=>o.kind==='fields').map(o=>[o.a,o.b,o.r,o.z]);
     rows.push({hit,heal:a.hp,held:pvpCinematicView()?.slot,zones});
   }
   return rows;
 });
 assert(flood[0].hit.length===1&&flood[1].hit.length===(process.argv.includes("--baseline-dynamic-field")?0:1)&&flood[2].hit.length===1&&flood[3].hit.length===1,'U each target resolves once; configured original/candidate movement rule, both facings/modes: '+JSON.stringify(flood));
 assert(flood.every(o=>o.heal>500&&!o.held),'U keeps real-time healing');
 const order=await exec(p,setup=>{
   const {a,e,y}=setup();const o=yuanPaddy(a,a.x,a.y,1e6);o.t=140;a.buf.root=5;
   for(let i=0;i<7;i++)step();
   const draw=ctx.drawImage,seq=[];
   ctx.drawImage=function(img,...args){const s=img?.src||'';if(s.includes('yuan'))seq.push(s.split('/').pop());return draw.call(this,img,...args);};
   try{render();}finally{ctx.drawImage=draw;}
   return seq;
 });
 assert(order.indexOf('yuan-terrain.webp')>=0&&order.indexOf('yuan-terrain.webp')<order.findIndex(s=>s==='yuan-sickle.webp'),JSON.stringify(order));
 assert.deepEqual(errors,[]);
 console.log('PASS native Q crossing, E strip boundary, R growth, F ripe-only, U timing/counterplay in both modes and terrain/actor painter order');
 if(shots){
  const native=await exec(p,setup=>{
   const out={},grab=()=>{render();return cv.toDataURL();};
   for(const [slot,t] of [['gale',17],['root',10],['vac',9],['beam',16],['ult',70],['ult-run',99]]){
    const {a,e,y}=setup({pvp:false,x:400});a.y=y+21;e.x=506;e.y=y+20;
    switch(slot){
     case 'gale': break;
     case 'root':a.y=y-4;break;
     case 'vac':yuanPaddy(a,a.x,a.y,1e6).t=13;break;
     case 'beam':yuanPaddy(a,a.x+29,a.y,1e6).t=125;a.meter=150;break;
     default:a.meter=250;
    }
    if(slot.startsWith('ult'))startUlt(1);else a.buf[slot]=5;
    for(let i=0;i<t;i++)step();
    G.flash=0;G.shake=0;out[slot]=grab();
   }
   return out;
  });
  for(const [k,v] of Object.entries(native))fs.writeFileSync(path.join(shots,'native-'+k+'.png'),Buffer.from(v.split(',')[1],'base64'));
 }
 if(args.includes('--online'))await online(b);
 if(args.includes('--audio'))await audio(b,url);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

async function online(b){
 const errors=[],tabs=await Promise.all([0,1].map(async()=> (await b.createBrowserContext()).newPage())),[h,g]=tabs;
 for(const p of tabs){
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='warn'&&m.text().includes('Cinematic artwork skipped'))errors.push(m.text());});
  await p.setViewport({width:960,height:540});await onlyLocal(p);await p.goto(url,{waitUntil:'load'});await p.evaluate(()=>warmCombatFighter('yuan'));
  await p.waitForFunction(()=>YUAN_DATA.ready()&&SPR.yuan?.naturalWidth&&CINE_ART.yuan&&CINE_F_LOCAL.yuan,{timeout:20000});
  const local=await p.evaluate(()=>{
   const x=432,y=416,c=document.createElement('canvas');c.width=960;c.height=540;const k=c.getContext('2d');
   CINE_F_LOCAL.yuan({x,y,z:0,face:1},{slot:'beam',progress:.66},k);
   const d=k.getImageData(0,0,960,540).data;let out=0,n=0;
   for(let iy=0;iy<540;iy++)for(let ix=0;ix<960;ix++)if(d[(iy*960+ix)*4+3]){
    n++;if(ix<x-99||ix>x+142||iy<y-105||iy>y+56)out++;
   }return {n,out};
  });
  assert(local.n>1500&&local.n<11500&&local.out===0,'Local harvest F wrote outside prop/ground footprint: '+JSON.stringify(local));
  await p.evaluate(want=>{
   setLang('en');
   globalThis.yuanProof={frames:[],shots:{},assets:{},titles:[]};
   const box=yuanProof;
   function wrap(fn){
    function draw(p,c,g){
     const raw=g.drawImage,arts=[];
     g.drawImage=function(im,...a){const s=im?.src||'';if(s.includes('/fx/yuan-'))arts.push(s.split('/').pop());return raw.call(this,im,...a);};
     try{fn(p,c,g);}finally{g.drawImage=raw;}
     if(arts.length){
      box.frames.push([c.id,c.slot,c.progress,G.frame,G.players[0].hp,arts]);
      if(want&&!box.shots[c.slot]&&c.progress>.62&&c.progress<.77)box.shots[c.slot]=true;
     }
    }
    draw.sound=fn.sound;
    return draw;
   }
   CINE_ART.yuan=wrap(CINE_ART.yuan);
   CINE_F_LOCAL.yuan=wrap(CINE_F_LOCAL.yuan);
   const draw=ctx.drawImage;
   ctx.drawImage=function(im,...a){
    const s=im?.src||'';
    if(s.includes('/fx/yuan-')&&!pvpCinematicView()){
      const key=s.split('/').pop();
      box.assets[key]=(box.assets[key]||0)+1;
    }
    return draw.call(this,im,...a);
   };
   const txt=ctx.fillText;
   ctx.fillText=function(t,...a){
    const cue=pvpCinematicView();
    if(cue&&['Harvest','RICE FIELDS EVERYWHERE'].includes(t))box.titles.push([cue.id,t,a[0],a[1]]);
    const r=txt.call(this,t,...a);
    if(cue&&box.shots[cue.slot]===true&&['Harvest','RICE FIELDS EVERYWHERE'].includes(t))box.shots[cue.slot]=cv.toDataURL();
    return r;
   };
  },Boolean(shots));
 }
 await h.evaluate(()=>netHost());
 await h.waitForFunction(()=>NET.room&&NET.code,{timeout:18000});
 await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));
 await g.waitForFunction(()=>NET.hostPeer,{timeout:18000});
 await g.evaluate(()=>{MYLINE=['yuan'];sendLine();});
 await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;RULES.time=180;syncPVP();});
 await new Promise(r=>setTimeout(r,830));await h.evaluate(()=>startRoom());
 for(const p of tabs)await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='yuan',{timeout:20000});
 await h.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:9000});
 const prep=(slot,x0=414,x=511,plot=false)=>h.evaluate(({slot,x0,x,plot})=>{
  const [e,p]=G.players,y=(GT+GB)/2;G.truck=null;G.hk.length=0;
  for(const [i,q] of [e,p].entries())Object.assign(q,{x:i?x0:x,y,z:0,vx:0,vy:0,vz:0,face:i?1:-1,hp:i&&slot==='vac'?595:650,maxHp:650,barrier:0,inv:0,state:'idle',substate:0,t:0,rooted:0,stun:0,pinUntil:0,hardStun:0,ultCool:0,ylStill:90,meter:slot==='ult'?ultCost(1,p):150});
  p.cds[slot]=0;
  if(plot)yuanPaddy(p,p.x+19,y,1e6).t=8;
 },{slot,x0,x,plot});
 const press=async s=>{await g.bringToFront();await g.keyboard.press({gale:'KeyQ',root:'KeyE',vac:'KeyR',beam:'KeyF',ult:'KeyI'}[s],{delay:85});};
 const checkAssets=async(ks)=>Promise.all(tabs.map(p=>p.waitForFunction(ks=>ks.every(k=>yuanProof.assets['yuan-'+k+'.webp']>0),{timeout:9500},ks)));
 for(const [slot,asset,plot,x] of [['gale','seedlings',false,516],['root','sickle',false,511],['vac','graft',true,511]]){
  for(const p of tabs)await p.evaluate(()=>{yuanProof.assets={};});
  await h.waitForFunction(()=>G.players[1].state==='idle',{timeout:9000});
  await prep(slot,414,x,plot);await press(slot);
  try{await checkAssets([asset]);}catch(e){
   console.error(slot,await Promise.all(tabs.map(p=>p.evaluate(()=>({role:NET.role,assets:yuanProof.assets,players:G.players.map(a=>[a.cls,a.hp,a.x,a.state,a.cast,a.t,a.cds]),hk:G.hk.map(a=>[a.kind,a.b,a.t]),round:G.pvp?.st})))));throw e;
  }
  if(slot==='gale')await g.waitForFunction(()=>G.players[1].x===254&&G.hk.some(o=>o.kind==='seedrow'&&o.a===1),{timeout:8000});
  if(slot==='root')await g.waitForFunction(()=>G.players[0].hp<650,{timeout:8000});
  if(slot==='vac')await g.waitForFunction(()=>G.players[1].hp>595&&G.hk.some(o=>o.kind==='paddy'&&o.b===1),{timeout:8000});
  console.log('PASS actual relay both peers '+slot+' (art '+asset+' and synced gameplay)');
 }
 for(const slot of ['beam','ult']){
  await h.waitForFunction(()=>G.players[1].state==='idle'&&G.frame>=(G.cineNext||0),{timeout:10000});
  await prep(slot,414,slot==='beam'?465:511);
  await press(slot);
  await Promise.all(tabs.map(p=>p.waitForFunction(s=>yuanProof.frames.some(a=>a[1]===s&&a[2]>.70&&a[2]<.94),{timeout:10000},slot)));
  await Promise.all(tabs.map(p=>p.waitForFunction(()=>!pvpCinematicView()&&G.players[0].hp<650,{timeout:13000})));
  const title=slot==='beam'?'Harvest':'RICE FIELDS EVERYWHERE';
  const proof=await Promise.all(tabs.map(p=>p.evaluate(slot=>{
   const frames=yuanProof.frames.filter(a=>a[1]===slot&&a[2]<1),id=frames[0][0];
   return {frames,titles:yuanProof.titles.filter(t=>t[0]===id),shot:yuanProof.shots[slot],hp:G.players[0].hp};
  },slot)));
  for(const [i,a] of proof.entries()){
   assert(a.frames.length>=8&&a.frames.every(f=>f[4]===650),'Cue lost cadence or damage happened while frozen');
   assert.equal(new Set(a.frames.map(f=>f[3])).size,1,'Clock advanced during film');
   assert(a.titles.some(t=>t[1]===title&&t[2]<120&&t[3]<100),'Shared corner name missing');
   const assets=a.frames.flatMap(f=>f[5]);
   for(const k of slot==='beam'?['thresher','basket']:['twilight','sluice','sluice-door','water'])assert(assets.includes('yuan-'+k+'.webp'),'missing '+slot+' '+k);
   if(slot==='beam')assert(!assets.includes('yuan-twilight.webp'),'F used full landscape; only U may');
   if(shots&&typeof a.shot==='string')fs.writeFileSync(path.join(shots,slot+'-'+(i?'guest':'host')+'.png'),Buffer.from(a.shot.split(',')[1],'base64'));
  }
  assert.equal(proof[0].frames[0][0],proof[1].frames[0][0]);
  assert(Math.abs(proof[0].hp-proof[1].hp)<.06,'Health net rounding drift');
  console.log('PASS actual relay both peers '+slot+' with title and frozen ticks; synchronized HP '+proof.map(a=>a.hp).join(' / '));
 }
 // Intentional opponent decision: move left into the already-passed first strip.
 await h.waitForFunction(()=>G.players[1].state==='idle'&&G.frame>=(G.cineNext||0),{timeout:11000});
 await prep('ult',414,326);
 const wait = h.waitForFunction(()=>{
  const o=G.hk.find(o=>o.kind==='fields');
  if(!o||o.t<44)return false;
  devRelease(DEV.solo,'left');devPress(DEV.solo,'left');
  return [G.players[0].x,o.x,o.y,o.b];
 },{timeout:11000});
 await press('ult');
 const first=await (await wait).jsonValue();
 try{
  await Promise.all(tabs.map(p=>p.waitForFunction(baseline=>G.hk.some(o=>o.kind==='fields'&&o.t>112)&&G.players[0].x<315&&(baseline?G.players[0].hp===650:G.players[0].hp<650),{timeout:12000},process.argv.includes('--baseline-dynamic-field'))));
 }finally{await h.evaluate(()=>devRelease(DEV.solo,'left'));}
 assert(first[0]>=321&&first[3]===1);
 console.log(process.argv.includes('--baseline-dynamic-field')?'PASS original real movement escape':'PASS actual relay U: opening second strip still settles; movement resumes afterward');
 assert.deepEqual(errors,[]);
}

async function onlyLocal(page){
 if(!process.env.YUAN_RELAY)return;
 await page.evaluateOnNewDocument(local=>{
  const WS=WebSocket,F=fetch,RTC=RTCPeerConnection;
  window.WebSocket=class extends WS{constructor(input,...args){const u=new URL(input);if(u.hostname==='smog-city-relay.smogcity.workers.dev')input=local.replace(/^http/,'ws')+u.pathname.slice(1)+u.search;else if(u.hostname!=='127.0.0.1')throw Error('non-local socket blocked');super(input,...args);}};
  window.fetch=(input,...args)=>{const u=new URL(typeof input==='string'?input:input.url,location.href);if(u.hostname==='smog-city-relay.smogcity.workers.dev'&&u.pathname==='/turn')return F(local+'turn',...args);if(u.hostname!=='127.0.0.1')return Promise.reject(Error('non-local fetch blocked'));return F(input,...args);};
  window.RTCPeerConnection=class extends RTC{constructor(q){super({...q,iceServers:[]});}};
 },process.env.YUAN_RELAY);
}
async function audio(browser,url){
 const p=await browser.newPage();await onlyLocal(p);await p.goto(url,{waitUntil:'domcontentloaded'});
 const out=await p.evaluate(async()=>{
  initAudio();await AC.resume();const a=AC.createAnalyser();a.fftSize=1024;master.connect(a);const d=new Float32Array(a.fftSize);
  const read=()=>{a.getFloatTimeDomainData(d);return Math.sqrt(d.reduce((s,v)=>s+v*v,0)/d.length);},delay=t=>new Promise(r=>setTimeout(r,t)),rows=[];
  for(const k of ['beam','ult','yl-sickle','yl-graft','yl-thresh','yl-basic-flick','yl-basic-sweep','yl-basic-hit','yl-basic-heavy','yl-basic-guard','yl-basic-shield']){
   await delay(310);if(k==='beam'||k==='ult')CINE_ART.yuan.sound({slot:k});else sfx(k);
   const xs=[];for(let i=0;i<27;i++){await delay(25);xs.push(read());}
   rows.push([k,+Math.max(...xs).toFixed(5),+Math.max(...xs.slice(17)).toFixed(5)]);
  }return rows;
 });
 await p.close();assert.ok(out.every(v=>v[1]>.002),JSON.stringify(out));console.log('PASS actual WebAudio signal '+JSON.stringify(out));
}