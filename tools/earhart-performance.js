'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:52135/',base=process.argv.find(s=>s.startsWith('--base='))?.slice(7),shots=process.env.EARHART_SHOTS;
(async()=>{
 const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 try{
  const errors=[];
  async function open(u){
   const p=await b.newPage();await p.setViewport({width:1280,height:720});
   p.on('pageerror',e=>errors.push(e.message));await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.613;});
   await p.goto(u);await p.evaluate(()=>warmCombatFighter('earhart'));await p.waitForFunction(()=>SPR.earhart?.naturalWidth,{polling:55});
   await p.evaluate(()=>{window.flightFixture=(slot,pvp,level,extras=0,near=386)=>{
     toTitle();startTraining('earhart',pvp);Object.assign(G.training,{collapsed:true,level,noCooldown:false,invincible:false,unlimitedEnergy:false});
     const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
     Object.assign(p,{x:282,y,z:0,face:1,hp:85,maxHp:110,meter:slot==='ult'?ultCost(1,p):205,inv:0,state:'idle',vx:0,vy:0});
     const others=Array.from({length:extras},()=>spawn('gob',true)), all=[e,...others];
     all.forEach((o,i)=>Object.assign(o,{x:near+i*44,y:y+i%3*9,z:0,face:-1,inv:0,hp:800,maxHp:800,state:o.isP?'idle':'move',trainingDummy:true}));
     if(slot)p.buf[slot]=5;
     return {p,e,y,all};
   };});
   return p;
  }
  const p=await open(url);await p.waitForFunction(()=>EAR_ART.loaded(),{polling:55});
  async function baseline(p){return p.evaluate(()=>{
   const previous=CINE_PROFILE.earhart,round=x=>Math.round(x*1000)/1000,res=[];delete CINE_PROFILE.earhart;
   try{
    for(const [pvp,lv] of [[false,1],[false,2],[false,3],[true,1]])for(const slot of ['gale','root','vac','beam','ult']){
      const count=!pvp&&slot==='root'?2:!pvp&&slot==='beam'?6:0;
      const {p,e,all,y}=flightFixture(slot,pvp,lv,count), start=p.meter,hits=[];
      let spin=0,hard=0,weak=0,hid=0,resx=p.x,side=0,firstCds=null;
      for(let t=0;t<145;t++){
        const hp=all.map(q=>q.hp);
        for(const [i,a] of all.entries())Object.assign(a,{x:386+i*44,y:y+i%3*9});
        step();if(!pvp&&G.cine)throw Error('PvE froze');
        for(const [i,a] of all.entries())if(hp[i]!==a.hp)hits.push([t+1,i,round(hp[i]-a.hp)]);
        spin=Math.max(spin,e.spin||0);hard=Math.max(hard,(e.hardStun||0)-G.frame,e.stun||0);
        weak=Math.max(weak,(e.vulnT||0)-G.frame);hid=Math.max(hid,(p.hideT||0)-G.frame);resx=p.x;side=p.face;
        if(slot==='ult'&&p.cupT>G.frame&&!firstCds){
          p.cds.gale=95;p.cds.root=42;sigOf(p).kill(p,e);
          firstCds=[p.cds.gale,p.cds.root,p.cupT-G.frame];
        }
        if(typeof EAR_ART!=='undefined'&&t%11===0)render();
      }
      res.push({pvp,lv,slot,hits,spin,hard,weak,hid,resx,side,crit:!!p.ghostCrit,firstCds,spent:round(start-p.meter),ghost: Math.max(0,(p.ghostT||0)-G.frame)});
    }
    {
     const {p}=flightFixture('gale',true,1,0,900);for(let i=0;i<24;i++)step();res.push({slot:'Q-no-target',x:p.x});
    }
    {
     const {p,e}=flightFixture(null,true,1,0,333),rng=Math.random;Math.random=()=>.1;
     try {
       p.running=true;
       hitPvP(p,{by:e,dmg:9,kb:0,hs:0,shake:0,el:'none'},-1);const hp=p.hp,inv=p.inv,barrel=p.barrelUntil;
       p.inv=0;hitPvP(p,{by:e,dmg:9,kb:0,hs:0,shake:0,el:'none'},-1);
       res.push({slot:'passive',hp,inv,barrel:barrel-G.frame,second:round(p.hp)});
     }finally{Math.random=rng;}
    }
   }finally{if(previous)CINE_PROFILE.earhart=previous;}
   return {res,hkk:HKK.slice(),cst:CST.slice()};
  });}
  const live=await baseline(p);
  assert.equal(live.res.find(a=>a.slot==='Q-no-target').x,402);
  assert.equal(live.res.at(-1).hp,85);assert.equal(live.res.at(-1).barrel,360);assert.ok(live.res.at(-1).second<85);
  const route=live.res.find(o=>o.slot==='root'&&!o.pvp&&o.lv===3);assert.deepEqual(route.hits.map(a=>a[1]),[1,2]);
  assert.ok(live.res.filter(o=>o.slot==='ult').every(o=>o.firstCds[0]===35&&o.firstCds[1]===0));
  if(base){
   const old=await open(base),src=await baseline(old);
   const unchanged=rows=>rows.map(row=>row.slot==='gale'?{...row,hard:0}:row);
   assert.deepEqual(unchanged(live.res),unchanged(src.res),'unintended change beyond Q control duration');
   assert.deepEqual(live.hkk.slice(0,src.hkk.length),src.hkk); assert.deepEqual(live.cst.slice(0,src.cst.length),src.cst);await old.close();
   console.log('PASS '+live.res.length+' exact native mechanics/baseline cases and prior wire prefixes');
  }
  const direction=await p.evaluate(()=>{
   const prior=CINE_PROFILE.earhart;delete CINE_PROFILE.earhart;
   const input=(dir)=>{for(const k of ['up','down'])devRelease(DEV.solo,k);if(dir==='both'||dir==='up')devPress(DEV.solo,'up');if(dir==='both'||dir==='down')devPress(DEV.solo,'down');};
   const cases=[];
   try{
    for(const mode of ['neutral','up','down','both','fallback','boundary','live-change']){
     const {p,e,y,all}=flightFixture('beam',false,1,3), top=all[1],bottom=all[2],far=all[3];
     Object.assign(e,{x:340,y});Object.assign(top,{x:402,y:y-45});Object.assign(bottom,{x:452,y:y+20});Object.assign(far,{x:725,y:y+65});
     if(mode==='fallback'){top.x=850;top.y=y;bottom.x=703;bottom.y=y+58;}
     if(mode==='boundary'){for(const o of all)Object.assign(o,{x:900,y:y+55});e.x=p.x+420;e.y=y;}
     input(mode==='live-change'?'up':mode==='fallback'?'down':mode);
     const way=[];
     for(let n=0;n<39;n++){
       step();
       for(const o of G.hk)if(o.by===p&&o.kind==='ear-scene'&&o.a===4&&!way.some(z=>z[0]===o.tg)){
         way.push([o.tg,o.b,G.frame-readyFrame(p)]);
         if(mode==='live-change'&&way.length===1)input('down');
       }
     }
     cases.push([mode,way.map(r=>[all.indexOf(r[0]),r[1],r[2]])]);
    }
   }finally{input('neutral');CINE_PROFILE.earhart=prior;}
   return cases;
   function readyFrame(p){return p.castF||0;}
  });
  const decided=Object.fromEntries(direction);
  assert.deepEqual(decided.neutral[0].slice(0,2),[0,0]);assert.deepEqual(decided.both[0].slice(0,2),[0,0]);
  assert.deepEqual(decided.up[0].slice(0,2),[1,-1]);assert.deepEqual(decided.down[0].slice(0,2),[2,1]);
  assert.deepEqual(decided.fallback[0].slice(0,2),[0,1]);assert.deepEqual(decided.boundary[0].slice(0,2),[0,0]);
  assert.deepEqual(decided['live-change'].slice(0,2).map(q=>q.slice(0,2)),[[1,-1],[2,1]]);
  assert.equal(decided['live-change'][1][2]-decided['live-change'][0][2],9);
  assert.ok(direction.every(([,q])=>q.every((o,i)=>q.findIndex(v=>v[0]===o[0])===i)),'waypoint repeated');
  console.log('PASS actual neutral/up/down/both/outside/fallback/boundary and mid-cast held-direction changes, no repeat, same 9-frame cadence');
  const details=await p.evaluate(()=>{
   const prof=CINE_PROFILE.earhart;delete CINE_PROFILE.earhart;
   const rows=[];
   try{
    for(const [slot,t,extras] of [['gale',9,0],['root',13,2],['vac',11,0],['beam',16,0],['ult',57,0]]){
     const {p}=flightFixture(slot,slot!=='root',1,extras);for(let i=0;i<t;i++)step();render();
     rows.push(G.hk.filter(o=>o.by===p).map(o=>{const g=unpackSkillFx(packSkillFx(o));return [g.kind,g.a,g.b,g.px,g.pts?.length||0,!!g.tg];}));
    }
   }finally{CINE_PROFILE.earhart=prof;}
   const {p}=flightFixture(null,true,1);render();
   const points=[[20,15],[925,25],[901,510],[10,286],[480,63]],pix=()=>points.map(([x,y])=>[...ctx.getImageData(x*RS,y*RS,1,1).data]);
   const before=pix(),small=typeof CINE_F_LOCAL==='undefined'?EAR_ART.fPrelude:CINE_F_LOCAL.earhart;
   ctx.save();ctx.setTransform(RS,0,0,RS,0,0);small(p,{slot:'beam',progress:.63},ctx);ctx.restore();
   const local=pix();
   ctx.save();ctx.setTransform(RS,0,0,RS,0,0);CINE_ART.earhart(p,{slot:'ult',progress:.63},ctx);ctx.restore();
   const world=pix();
   return {rows,before,local,world,prof,localRegistered:typeof CINE_F_LOCAL!=='undefined'&&CINE_F_LOCAL.earhart===EAR_ART.fPrelude};
  });
  assert.deepEqual(details.prof,{beam:.82,ult:1.68});
  assert.ok(details.rows[0].some(([k,a,b,x,l,linked])=>k==='ear-scene'&&a===1&&x===282&&linked));
  assert.ok(details.rows[1].some(([k,a,b,x,l])=>k==='tball'&&b===1&&l===2));
  assert.ok(details.rows[2].some(([k,a])=>k==='ear-scene'&&a===3));
  assert.ok(details.rows[3].some(([k,a,b,x,l,linked])=>k==='ear-scene'&&a===4&&linked));
  assert.ok(details.rows[4].some(([k,a])=>k==='ear-scene'&&a===7));
  assert.deepEqual(details.local,details.before,'F changes far-stage pixels / fullscreen tint');assert.notDeepEqual(details.world,details.before,'U did not draw its distinct full film');
  if(shots){
   fs.mkdirSync(shots,{recursive:true});
   const save=async n=>fs.writeFileSync(path.join(shots,n+'.png'),Buffer.from(await p.evaluate(()=>cv.toDataURL().split(',')[1]),'base64'));
   for(const [slot,t,extra] of [['gale',8,0],['root',15,2],['vac',9,0],['beam',16,0],['ult',54,0]]){
    await p.evaluate(([slot,t,extra])=>{flightFixture(slot,false,3,extra);for(let i=0;i<t;i++)step();G.flash=0;G.shake=0;render();},[slot,t,extra]);await save('world-'+slot+'-'+t);
   }
   for(const [slot,k] of [['beam',.30],['beam',.63],['ult',.44],['ult',.80]]){
    await p.evaluate(([slot,k])=>{const {p}=flightFixture(null,true,1);render();ctx.save();ctx.setTransform(RS,0,0,RS,0,0);if(slot==='beam')EAR_ART.fPrelude(p,{slot,progress:k});else CINE_ART.earhart(p,{slot,progress:k});ctx.restore();},[slot,k]);await save('film-'+slot+'-'+k);
   }
  }
  const holds=await p.evaluate(()=>['beam','ult'].map(slot=>{
    const {p,e}=flightFixture(slot,true,1),snap=()=>[G.frame,G.pvp.time,p.state,p.meter,p.cds.beam,e.hp,pst(p).casts[slot==='beam'?3:4]];
    const pre=snap();step();const info=pvpCinematicView(),accept=snap();for(let i=0;i<12;i++){step();render();}
    const during=snap(),time=pvpCinematicView()?.progress;let i=0;while(G.cine&&i++<150)step();
    return {slot,pre,accept,during,time,info:[info?.slot,info?.duration],end:snap()};
  }));
  for(const it of holds){assert.deepEqual(it.info,[it.slot,it.slot==='beam'?73:101]);assert.deepEqual(it.pre,it.accept);assert.deepEqual(it.pre,it.during);assert.ok(it.time>0&&it.end[0]===it.pre[0]+1&&it.end[6]===1);}
  const clip=await p.evaluate(()=>{
    if(typeof CINE_F_LOCAL==='undefined')return null;
    const {p}=flightFixture('beam',true,1);step();for(let i=0;i<23;i++)step();
    G.shake=0;G.flash=0;G.hurtFlash=0;render();
    const a=ctx.getImageData(0,0,cv.width,cv.height).data;
    const art=CINE_F_LOCAL.earhart;
    try{CINE_F_LOCAL.earhart=()=>{};render();}finally{CINE_F_LOCAL.earhart=art;}
    const b=ctx.getImageData(0,0,cv.width,cv.height).data, x0=(p.x-208)*RS, x1=(p.x+208)*RS, y0=(p.y-p.z-184)*RS,y1=(p.y-p.z+106)*RS;
    let changed=0,far=0;
    for(let y=3;y<cv.height;y+=3)for(let x=3;x<cv.width;x+=3){
      const i=(y*cv.width+x)*4;
      if(a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2])continue;
      changed++;
      if(x<x0-2||x>x1+2||y<y0-2||y>y1+2)far++;
    }
    return {changed,far};
  });
  if(clip){assert.ok(clip.changed>40,'actual local renderer drew no nearby art');assert.equal(clip.far,0,'local F altered pixels outside shared world clip');}
  assert.deepEqual(errors,[]);
  console.log('PASS exact real PvP F/U holds, world-only F pixel boundary, cinematic U, native wire and actor links'+(details.localRegistered?', shared local F hook engaged':' (legacy world-only fallback)'));
  if(process.argv.includes('--online'))await online(b);
  if(process.argv.includes('--audio'))await audio(b,url);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function online(b){
 const host=await(await b.createBrowserContext()).newPage(),guest=await(await b.createBrowserContext()).newPage(),errs=[];
 for(const p of [host,guest]){
  p.on('pageerror',e=>errs.push(e.message));await p.setViewport({width:1280,height:720});await onlyLocal(p);await p.goto(url);
  await p.evaluate(()=>{
   window.earFilms={};const has=typeof CINE_F_LOCAL!=='undefined',base=CINE_ART.earhart;
   const mark=c=>window.earFilms[c.id]||={n:0,s:0,p:0,local:0};
   const fn=(p,c,g)=>{const a=mark(c);a.n++;a.p=c.progress;base(p,c,g);};fn.sound=(c,p)=>{mark(c).s++;base.sound(c,p);};
   CINE_ART.earhart=fn;
   if(has){const local=CINE_F_LOCAL.earhart;CINE_F_LOCAL.earhart=(p,c,g)=>{const a=mark(c);a.n++;a.local++;a.p=c.progress;local(p,c,g);};}
  });
 }
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>NET.hostPeer,{timeout:15000});
 await guest.evaluate(()=>{MYLINE=['earhart'];sendLine();});
 await host.evaluate(()=>{MYLINE=['ronaldo'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;RULES.time=180;syncPVP();});
 await new Promise(r=>setTimeout(r,720));await host.evaluate(()=>startRoom());
 for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='earhart',{timeout:16000});
 await host.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:5000});
 for(const slot of ['gale','root','vac','beam','ult']){
  const cinema=slot==='beam'||slot==='ult';
  if(cinema)await host.waitForFunction(()=>G.frame>=(G.cineNext||0),{timeout:9500});
  await host.evaluate(slot=>{
   G.players=G.players.filter(p=>p.idx!==2);
   const [e,p]=G.players,y=(GT+GB)/2;
   G.hk=[];G.truck=null;G.pvp.chaos=false;
   Object.assign(e,{x:433,y:y+(slot==='beam'?41:0),z:0,vx:0,vy:0,vz:0,face:1,inv:0,state:'idle',hp:800,maxHp:800,stun:0,rooted:0,hardStun:0,pinUntil:0,pvpSkillStunUntil:0});
   Object.assign(p,{x:573,y,z:0,vx:0,vy:0,vz:0,face:-1,inv:0,hp:55,maxHp:120,meter:slot==='ult'?ultCost(1,p):190,state:'idle',stun:0,rooted:0,hardStun:0});
   if(slot==='beam'){
     const z=mkPlayer(2,[],'solo',null,'ranger');
     Object.assign(z,{x:350,y:y-48,z:0,state:'idle',face:1,hp:800,maxHp:800,inv:0});
     G.players.push(z);
   }
  },slot);
  if(slot==='beam')await guest.waitForFunction(()=>!!G.players.find(p=>p.idx===2),{timeout:5000});
  await guest.evaluate(()=>{devRelease(DEV.solo,'up');devRelease(DEV.solo,'down');});
  await guest.bringToFront();await guest.keyboard.press({gale:'KeyQ',root:'KeyE',vac:'KeyR',beam:'KeyF',ult:'KeyI'}[slot],{delay:85});
  let cue=0;
  if(cinema){
    for(const p of [host,guest])await p.waitForFunction(s=>pvpCinematicView()?.slot===s&&pvpCinematicView()?.player===1,{timeout:7500},slot);
    const h=()=>host.evaluate(()=>[pvpCinematicView().id,G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter]);
    const g=()=>guest.evaluate(()=>[pvpCinematicView().id,G.frame,G.players[0].hp]);
    const H=await h(),G=await g();cue=H[0];await new Promise(r=>setTimeout(r,125));assert.deepEqual(await h(),H);assert.deepEqual(await g(),G);assert.equal(H[0],G[0]);
    if(shots)fs.writeFileSync(path.join(shots,'online-'+slot+'.png'),Buffer.from(await guest.evaluate(()=>cv.toDataURL().split(',')[1]),'base64'));
    if(slot==='beam'){
      await guest.evaluate(()=>{devRelease(DEV.solo,'up');devPress(DEV.solo,'down');});
      await guest.waitForFunction(()=>!pvpCinematicView()&&G.players[1]?.cast==='msdribble',{timeout:5000});
      await guest.evaluate(()=>{devRelease(DEV.solo,'down');devPress(DEV.solo,'up');});
    }
  }
  await guest.waitForFunction(slot=>{
    const [e,p]=G.players,L=G.hk.filter(o=>o.by===p);
    if(pvpCinematicView())return false;
    if(slot==='gale')return p.cast==='msnut'&&L.some(o=>o.kind==='ear-scene'&&o.a===1&&o.px===573&&o.tg===e);
    if(slot==='root')return L.some(o=>o.kind==='ear-scene'&&o.a===2&&o.tg===e);
    if(slot==='vac')return p.cast==='msghost'&&L.some(o=>o.kind==='ear-scene'&&o.a===3);
    if(slot==='beam')return L.some(o=>o.kind==='ear-scene'&&o.a===4&&o.b===-1&&o.tg?.idx===2)&&e.hp===800;
    return e.hp<800&&L.some(o=>o.kind==='ear-scene'&&o.a===7)&&L.some(o=>o.kind==='ear-scene'&&o.a===5&&o.tg===e);
  },{timeout:9000},slot);
  if(cinema)for(const p of [host,guest]){
    const o=await p.evaluate(id=>window.earFilms[id],cue);assert.ok(o?.n>5&&o.s===1&&o.p>.66);
    if(slot==='beam'&&await p.evaluate(()=>typeof CINE_F_LOCAL!=='undefined'))assert.equal(o.local,o.n,'F used nonlocal art path');
  }
  assert.equal(await host.evaluate(k=>pst(G.players[1]).casts[['gale','root','vac','beam','ult'].indexOf(k)],slot),1);
  console.log('PASS true dual-browser '+slot+' authoritatively linked'+(slot==='beam'?': post-hold up overrides frozen down, first hit is upper waypoint':''));
 }
 assert.deepEqual(errs,[]);
}

async function onlyLocal(page){
 if(!process.env.EAR_RELAY)return;
 await page.evaluateOnNewDocument(local=>{
  const WS=WebSocket,F=fetch,RTC=RTCPeerConnection;
  window.WebSocket=class extends WS{constructor(input,...args){const u=new URL(input);if(u.hostname==='smog-city-relay.smogcity.workers.dev')input=local.replace(/^http/,'ws')+u.pathname.slice(1)+u.search;else if(u.hostname!=='127.0.0.1')throw Error('non-local socket blocked');super(input,...args);}};
  window.fetch=(input,...args)=>{const u=new URL(typeof input==='string'?input:input.url,location.href);if(u.hostname==='smog-city-relay.smogcity.workers.dev'&&u.pathname==='/turn')return F(local+'turn',...args);if(u.hostname!=='127.0.0.1')return Promise.reject(Error('non-local fetch blocked'));return F(input,...args);};
  window.RTCPeerConnection=class extends RTC{constructor(q){super({...q,iceServers:[]});}};
 },process.env.EAR_RELAY);
}
async function audio(browser,url){
 const p=await browser.newPage();await onlyLocal(p);await p.goto(url,{waitUntil:'domcontentloaded'});
 const out=await p.evaluate(async()=>{
  initAudio();await AC.resume();const a=AC.createAnalyser();a.fftSize=1024;master.connect(a);const d=new Float32Array(a.fftSize);
  const read=()=>{a.getFloatTimeDomainData(d);return Math.sqrt(d.reduce((s,v)=>s+v*v,0)/d.length);},delay=t=>new Promise(r=>setTimeout(r,t)),rows=[];
  for(const k of ['beam','ult','ear-flare','ear-roll','ear-land','ear-prop-flick','ear-prop-sweep','ear-prop-hit','ear-prop-heavy','ear-prop-guard','ear-prop-shield']){
   await delay(310);if(k==='beam'||k==='ult')CINE_ART.earhart.sound({slot:k});else sfx(k);
   const xs=[];for(let i=0;i<27;i++){await delay(25);xs.push(read());}
   rows.push([k,+Math.max(...xs).toFixed(5),+Math.max(...xs.slice(17)).toFixed(5)]);
  }return rows;
 });
 await p.close();assert.ok(out.every(v=>v[1]>.002),JSON.stringify(out));console.log('PASS actual WebAudio signal '+JSON.stringify(out));
}