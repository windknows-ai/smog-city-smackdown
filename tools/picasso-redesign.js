/* Picasso moved/marked/hurt targets, native traces, painted shapes and real online cue regressions. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pp=require('puppeteer-core');
const args=process.argv.slice(2),url=args[0]||'http://127.0.0.1:8765/index.html',arg=k=>args.includes(k)?args[args.indexOf(k)+1]:null;
const baseline=args.includes('--baseline'), shots=arg('--shots');
const trials={
  gale:{slot:'gale',ticks:45,phase:'smear',x:415},
  root:{slot:'root',ticks:53,phase:'planes',x:438},
  blue:{slot:'vac',ticks:57,phase:'tiles',x:402,start:0},
  yellow:{slot:'vac',ticks:57,phase:'dry',x:402,start:1},
  red:{slot:'vac',ticks:57,phase:'arm',x:402,start:2},
  all:{slot:'vac',ticks:57,phase:'tiles',x:402,start:2,lv:3},
  beam:{slot:'beam',ticks:130,phase:'gris',x:431},
  ult:{slot:'ult',ticks:138,phase:'portrait',x:431},
};
(async()=>{
 const browser=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  const p=await browser.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;let s=981671;Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296);});
  await p.setViewport({width:960,height:540});
  await p.goto(url,{waitUntil:'load'});
  await p.evaluate(()=>warmCombatFighter('picasso'));
  await p.waitForFunction(()=>SPR.picasso?.naturalWidth,{polling:55});
  if(!baseline)await p.waitForFunction(()=>typeof PICASSO_BATTLE!=='undefined'&&PICASSO_BATTLE.ready(),{timeout:12000});
  if(shots)fs.mkdirSync(shots,{recursive:true});
  const traces={};
  for(const pvp of [false,true])for(const [name,cfg] of Object.entries(trials)){
   if(pvp&&name==='all')continue; // PvP intentionally uses rank I, including training.
   const r=await p.evaluate(({pvp,cfg,collect})=>{
    toTitle();startTraining('picasso',pvp);G.truck=null;G.flash=0;G.wipe=0;
    Object.assign(G.training,{collapsed:true,level:cfg.lv||1,noCooldown:false,invincible:false,freeEnergy:false,sparring:false});
    delete CINE_PROFILE.picasso;
    const [a,b]=G.players,e=pvp?b:G.training.target,y=(GT+GB)/2;
    const place=(q,x)=>Object.assign(q,{x,y,z:0,vx:0,vy:0,vz:0,state:q===a?'idle':q.isP?'idle':'move',face:q===a?1:-1,hp:650,maxHp:650,meter:300,inv:0});
    place(a,299);place(e,cfg.x);ME=a;if(cfg.start!==undefined)a.palI=cfg.start;
    if(cfg.slot==='ult')startUlt(1);else a.buf[cfg.slot]=5;
    const trace=[],arts=new Set(),markers=new Set();let shot=null;
    const draw=ctx.drawImage;
    ctx.drawImage=function(im,...args){const src=im?.getAttribute?.('src');if(src?.startsWith('fx/picasso-'))arts.add(src);return draw.call(this,im,...args);};
    try{
      for(let i=0;i<cfg.ticks;i++){
        e.x=cfg.x;e.y=y;e.z=0;
        if(cfg.slot==='vac'){
          if(i>16&&i<29){a.vx=3.1;a.x=299;}
          if(i===25){
            if(pvp)hitPvP(a,{by:e,dmg:20,id:'L1',chip:true},-1);
            else hurtPlayer(a,20,-1,false,'steel',e);
          }
        }
        step();const dt=cfg.slot==='vac'?24:cfg.slot==='gale'?9:cfg.slot==='root'?22:cfg.slot==='beam'?42:107;
        trace.push([G.frame,a.x,a.y,a.z,a.vx,a.hp,a.meter,a.palC,a.palT,a.palI,a.cds[cfg.slot],a.state,a.t,e.hp,e.stun,e.pinUntil,e.rooted,e.cubeT,e.cubeK]);
        if(collect){
          for(const o of G.hk){
            if(!['cubed','palette-return'].includes(o.kind)||o.by!==a)continue;
            markers.add(o.kind+'-'+o.b);
            const q=unpackSkillFx(packSkillFx(o));
            if(q.kind!==o.kind||q.b!==o.b||(o.tg&&q.tg!==o.tg))throw Error('visual snapshot mismatch '+o.kind);
          }
          if(i%2===0||i===dt)render();
          if(i===dt)shot=cv.toDataURL();
        }
      }
    }finally{ctx.drawImage=draw;}
    return {trace,arts:[...arts],markers:[...markers],shot};
   },{pvp,cfg,collect:!baseline});
   const label=(pvp?'pvp':'pve')+'-'+name;
   traces[label]=r.trace;
   if(!baseline){
    assert(r.arts.includes('fx/picasso-'+cfg.phase+'.webp'),label+' lacks intended asset: '+r.arts.join(', '));
    if(name==='blue')assert(r.markers.includes('cubed-2'),label+' no valid ceramic pin event');
    if(name==='red')assert(r.markers.includes('palette-return-0'),label+' no true counter');
    if(name==='yellow')assert(!r.markers.some(a=>a.includes('palette-return')||a==='cubed-2'),label+' wrong mode event');
    if(name==='all')for(const k of ['arm','tiles','dry'])assert(r.arts.includes('fx/picasso-'+k+'.webp'),label+' missing actual '+k+' behavior');
    if(shots)fs.writeFileSync(path.join(shots,label+'.png'),Buffer.from(r.shot.split(',')[1],'base64'));
   }
  }
  assert.deepEqual(errors,[]);
  if(baseline){console.log(JSON.stringify(traces));return;}
  if(arg('--compare'))assert.deepEqual(traces,JSON.parse(fs.readFileSync(arg('--compare'),'utf8')));
  console.log('PASS '+Object.keys(traces).length+' original native PvE/PvP traces and true mask-driven blue/yellow/red/all painting with effect decoding');
  if(args.includes('--online'))await online(browser);
  if(args.includes('--audio'))await audio(browser);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

async function online(browser){
 const errors=[], tabs=await Promise.all([0,1].map(async()=> (await browser.createBrowserContext()).newPage())),[host,guest]=tabs;
 for(const p of tabs){
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='warn'&&m.text().includes('Cinematic artwork skipped'))errors.push(m.text());});
  await p.setViewport({width:960,height:540});
  await onlyLocal(p);
  await p.goto(url,{waitUntil:'load'});
  await p.evaluate(()=>warmCombatFighter('picasso'));
  await p.waitForFunction(()=>CINE_ART.picasso&&PICASSO_BATTLE.ready()&&SPR.picasso.naturalWidth,{timeout:10000});
  await p.evaluate(wantShots=>{
   globalThis.__pcFilm=[];globalThis.__pcBattle=[];globalThis.__pcShot={};
   const f=CINE_ART.picasso,local=typeof CINE_F_LOCAL==='undefined'?null:CINE_F_LOCAL.picasso;
   function wrap(p,c,g){
    const raw=g.drawImage,src=[];
    g.drawImage=function(im,...a){const s=im?.getAttribute?.('src');if(s?.includes('picasso'))src.push(s);return raw.call(this,im,...a);};
    try{
     (c.slot==='beam'&&local?local:f)(p,c,g);
     if(wantShots&&!__pcShot[c.slot]&&c.progress>.53&&c.progress<.66)__pcShot[c.slot]=g.canvas.toDataURL();
    }finally{g.drawImage=raw;__pcFilm.push({id:c.id,slot:c.slot,t:c.progress,f:G.frame,hp:G.players[0].hp,src});}
   }
   wrap.sound=f.sound;CINE_ART.picasso=wrap;if(local)CINE_F_LOCAL.picasso=wrap;
   const raw=ctx.drawImage;
   ctx.drawImage=function(im,...a){
    const s=im?.getAttribute?.('src');if(s?.startsWith('fx/picasso-')&&!pvpCinematicView())__pcBattle.push([s,Math.max(...a.slice(-2).map(Math.abs))]);
    return raw.call(this,im,...a);
   };
  },Boolean(shots));
 }
 await host.evaluate(()=>netHost());
 await host.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
 await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));
 await guest.waitForFunction(()=>NET.hostPeer,{timeout:16000});
 await guest.evaluate(()=>{MYLINE=['picasso'];sendLine();});
 await host.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;RULES.time=180;syncPVP();});
 await new Promise(r=>setTimeout(r,800));await host.evaluate(()=>startRoom());
 for(const p of tabs)await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='picasso',{timeout:17000});
 await host.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:8000});
 const restart=(slot,x=437)=>host.evaluate(({slot,x})=>{
  const [e,a]=G.players,y=(GT+GB)/2;
  G.truck=null;
  Object.assign(e,{x,y,z:0,vx:0,vy:0,vz:0,face:-1,hp:650,maxHp:650,barrier:0,inv:0,state:'idle',rooted:0,stun:0,pinUntil:0,hardStun:0,pvpSkillStunUntil:0});
  Object.assign(a,{x:299,y,z:0,vx:0,vy:0,vz:0,face:1,hp:650,maxHp:650,ultCool:0,meter:slot==='ult'?ultCost(1,a):150,inv:0,state:'idle',pvpSkillStunUntil:0});
  a.cds[slot]=0;
 },{slot,x});
 const press=async slot=>{await guest.bringToFront();const key={gale:'KeyQ',root:'KeyE',vac:'KeyR',beam:'KeyF',ult:'KeyI'}[slot];await guest.keyboard.press(key,{delay:85});};
 for(const slot of ['beam','ult']){
  await host.waitForFunction(()=>G.frame>=(G.cineNext||0),{timeout:7500});
  await restart(slot);await press(slot);
  await Promise.all(tabs.map(async(p,i)=>{
   await p.waitForFunction(s=>__pcFilm.some(f=>f.slot===s&&f.t>.69&&f.t<.94&&f.src.length>=(s==='beam'?1:4)),{timeout:8500},slot);
   if(shots){
    const canvas=await p.evaluate(s=>__pcShot[s],slot);
    if(canvas)fs.writeFileSync(path.join(shots,'cinema-'+slot+'-'+(i?'guest':'host')+'.png'),Buffer.from(canvas.split(',')[1],'base64'));
   }
  }));
  await Promise.all(tabs.map(p=>p.waitForFunction(()=>!pvpCinematicView()&&G.players[0].hp<650,{timeout:11000})));
  const seen=await Promise.all(tabs.map(p=>p.evaluate(slot=>__pcFilm.filter(q=>q.slot===slot&&q.src.length),slot)));
  for(const frames of seen){
   assert.equal(new Set(frames.map(f=>f.f)).size,1,slot+' simulation moved during art');
   assert(frames.every(f=>f.hp===650),slot+' HP moved during art');
   assert(new Set(frames.map(f=>f.t)).size>=8,slot+' no visual cadence');
   const src=frames.flatMap(f=>f.src).join('|');
   for(const k of slot==='beam'?['picasso-gris']:['picasso-portrait','picasso-frame','spr/picasso'])assert(src.includes(k),slot+' missing '+k);
  }
  assert.equal(seen[0][0].id,seen[1][0].id);
  if(slot==='ult')await host.waitForFunction(()=>G.hk.every(o=>o.kind!=='canvas'),{timeout:11500});
  const [hp,casts]=await host.evaluate(s=>[Number(G.players[0].hp.toFixed(1)),pst(G.players[1]).casts[s==='beam'?3:4]],slot);
  assert(hp<650&&casts===1);
  await guest.waitForFunction(hp=>Math.abs(G.players[0].hp-hp)<.06,{timeout:8500},hp);
  console.log('PASS live '+slot+' same cue, actual different painted phases, one authority cast, synchronized HP='+hp);
 }
 for(const [slot,key] of [['gale','smear'],['root','planes']]){
  await guest.evaluate(()=>{__pcBattle.length=0;});
  await restart(slot,416);await press(slot);
  await guest.waitForFunction(k=>__pcBattle.some(f=>f[0].includes('picasso-'+k)),{timeout:9000},key);
  await host.waitForFunction(()=>G.players[1].state==='idle',{timeout:8000});
  console.log('PASS live '+slot+' guest painted '+key);
 }
 for(const [mode,key] of [['blue','tiles'],['yellow','dry'],['red','arm']]){
  await host.waitForFunction(()=>!G.players[1].palT||G.frame>G.players[1].palT,{timeout:9500});
  await guest.evaluate(()=>{__pcBattle.length=0;});
  await restart('vac',411);await press('vac');
  try{await host.waitForFunction(m=>G.players[1].palC===m&&G.players[1].palT>G.frame,{timeout:6500},mode);}
  catch(err){console.error('Palette fixture expected '+mode,await host.evaluate(()=>{const p=G.players[1];return {color:p.palC,index:p.palI,cd:p.cds.vac,cast:p.cast,state:p.state,stats:pst(p).casts,seq:NET.inSeq[p.peer]};}));throw err;}
  await guest.waitForFunction(k=>__pcBattle.some(f=>f[0].includes('picasso-'+k)),{timeout:6500},key);
  if(mode==='blue'){
   await host.waitForFunction(()=>G.players[0].pinUntil>G.frame,{timeout:4500});
   await guest.waitForFunction(()=>G.hk.some(o=>o.kind==='cubed'&&o.b===2&&o.tg===G.players[0]),{timeout:4500});
  }else if(mode==='yellow'){
   await guest.evaluate(()=>{devRelease(DEV.solo,'right');devPress(DEV.solo,'right');});
   await guest.waitForFunction(()=>__pcBattle.some(f=>f[0].includes('picasso-dry')&&f[1]>70),{timeout:5000});
   await guest.evaluate(()=>devRelease(DEV.solo,'right'));
  }else {
   await host.evaluate(()=>{const [e,c]=G.players;hitPvP(c,{by:e,dmg:20,id:'L1',chip:true},-1);});
   await guest.waitForFunction(()=>G.players[0].hp<650&&G.hk.some(o=>o.kind==='palette-return'&&o.px!==undefined&&o.r===1),{timeout:5000});
  }
  if(shots)await guest.screenshot({path:path.join(shots,'guest-palette-'+mode+'.png')});
  console.log('PASS live Palette '+mode+': sprite, actual authoritative behavior and guest receipt');
 }
 assert.deepEqual(errors,[]);
}

async function onlyLocal(page){
 if(!process.env.PC_RELAY)return;
 await page.evaluateOnNewDocument(local=>{
  const WS=WebSocket,F=fetch,RTC=RTCPeerConnection;
  window.WebSocket=class extends WS{constructor(input,...args){const u=new URL(input);if(u.hostname==='smog-city-relay.smogcity.workers.dev')input=local.replace(/^http/,'ws')+u.pathname.slice(1)+u.search;else if(u.hostname!=='127.0.0.1')throw Error('non-local socket blocked');super(input,...args);}};
  window.fetch=(input,...args)=>{const u=new URL(typeof input==='string'?input:input.url,location.href);if(u.hostname==='smog-city-relay.smogcity.workers.dev'&&u.pathname==='/turn')return F(local+'turn',...args);if(u.hostname!=='127.0.0.1')return Promise.reject(Error('non-local fetch blocked'));return F(input,...args);};
  window.RTCPeerConnection=class extends RTC{constructor(q){super({...q,iceServers:[]});}};
 },process.env.PC_RELAY);
}
async function audio(browser){
 const p=await browser.newPage();await onlyLocal(p);await p.goto(url,{waitUntil:'domcontentloaded'});
 const out=await p.evaluate(async()=>{
  initAudio();await AC.resume();const a=AC.createAnalyser();a.fftSize=1024;master.connect(a);const d=new Float32Array(a.fftSize);
  const read=()=>{a.getFloatTimeDomainData(d);return Math.sqrt(d.reduce((s,v)=>s+v*v,0)/d.length);},delay=t=>new Promise(r=>setTimeout(r,t)),rows=[];
  for(const k of ['beam','ult','picasso-red','picasso-blue','picasso-yellow','pc-brush-flick','pc-brush-sweep','pc-brush-hit','pc-brush-heavy','pc-brush-guard','pc-brush-shield']){
   await delay(310);if(k==='beam'||k==='ult')CINE_ART.picasso.sound({slot:k});else sfx(k);
   const xs=[];for(let i=0;i<27;i++){await delay(25);xs.push(read());}
   rows.push([k,+Math.max(...xs).toFixed(5),+Math.max(...xs.slice(17)).toFixed(5)]);
  }return rows;
 });
 await p.close();assert.ok(out.every(v=>v[1]>.002),JSON.stringify(out));console.log('PASS actual WebAudio signal '+JSON.stringify(out));
}