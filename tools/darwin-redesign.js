'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
(async()=>{
 const url=process.argv[2]||'http://127.0.0.1:51934/', errors=[];
 const browser=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  async function launch(auto){
   const p=await (await browser.createBrowserContext()).newPage();
   p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.text().includes('Cinematic artwork skipped'))errors.push(m.text());});
   await p.setViewport({width:960,height:540});if(!auto)await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});if(process.env.DR_RELAY)await p.evaluateOnNewDocument(local=>{ const WS=WebSocket,F=fetch,RTC=RTCPeerConnection;window.WebSocket=class extends WS{constructor(input,...args){const u=new URL(input);if(u.hostname==='smog-city-relay.smogcity.workers.dev')input=local.replace(/^http/,'ws')+u.pathname.slice(1)+u.search;else if(u.hostname!=='127.0.0.1')throw Error('non-local socket blocked');super(input,...args);}};window.fetch=(input,...args)=>{const u=new URL(typeof input==='string'?input:input.url,location.href);if(u.hostname==='smog-city-relay.smogcity.workers.dev'&&u.pathname==='/turn')return F(local+'turn',...args);if(u.hostname!=='127.0.0.1')return Promise.reject(Error('non-local fetch blocked'));return F(input,...args);};window.RTCPeerConnection=class extends RTC{constructor(q){super({...q,iceServers:[]});}};},process.env.DR_RELAY);await p.goto(url);return p;
  }
  const page=await launch(false); await page.evaluate(()=>warmCombatFighter('darwin'));
  assert.deepEqual(await page.evaluate(()=>CINE_PROFILE.darwin),{beam:.88,ult:1.82},'Darwin must opt in to both real PvP clock slots');
  const images=['lift','flock','adapt','fossil','evolve','evolved'];
  await page.waitForFunction(keys=>!!sprOf({cls:'darwin'})&&keys.every(k=>fxOk('darwin-pose-'+k)),{timeout:10000,polling:50},images);
  const stats=await page.evaluate(()=>{
   function reset(mode,lv=1){
    toTitle();startTraining('darwin',mode);Object.assign(G.training,{collapsed:true,level:lv,noCooldown:false,unlimitedEnergy:false,invincible:false});
    const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
    Object.assign(p,{x:265,y,z:0,vx:0,vy:0,face:1,inv:0,state:'idle',lastEl:'flow',meter:300,hp:72});
    Object.assign(e,{x:460,y,z:0,vx:0,vy:0,face:-1,inv:0,state:mode?'idle':'move',hp:800,maxHp:800});
    ME=p;return [p,e];
   }
   const pick=k=>G.hk.find(o=>o.kind===k),run=n=>{while(n-->0)step();},cast=(p,k)=>{p.buf[k]=5;trySkills();};
   const pose=(p,key)=>{
    let found=false;const orig=ctx.drawImage;ctx.drawImage=function(im,...a){found ||= im===FXI['darwin-pose-'+key];return orig.call(this,im,...a);};
    try{drawPlayer(p);}finally{ctx.drawImage=orig;}return found;
   };
   const prove=[];
   for(const mode of [false,true]){
    let [p,e]=reset(mode);cast(p,'gale');run(7);
    const airborne=p.z>15&&p.x>265&&p.hp===72&&!!pick('birds')&&pose(p,'lift');
    for(let i=0;i<90&&p.landFx;i++)step();
    const q=[airborne,p.hp>72,!!pick('dw-land')];

    [p,e]=reset(mode);cast(p,'root');run(8);
    const flock=G.hk.filter(o=>o.kind==='finch').length, action=pose(p,'flock');let peck=false,seed=false;
    for(let i=0;i<130;i++){step();peck ||= !!pick('dw-peck');seed ||= !!pick('dw-seed');}
    const ee=[flock===3,action,peck,seed,e.hp<800,p.hp>72];

    [p,e]=reset(mode);cast(p,'vac');run(8);
    const rpose=pose(p,'adapt'),hp=p.hp;
    if(mode)hitPvP(p,{by:e,id:'L1',dmg:10,el:'flow',chip:true},1);
    else hurtPlayer(p,10,1,false,'flow',e);
    const immune=p.hp===hp,fx=!!pick('dw-sample');p.inv=0;p.state='idle';
    if(mode)hitPvP(p,{by:e,id:'L1',dmg:10,el:'energy',chip:true},-1);
    else hurtPlayer(p,10,1,false,'energy',e);
    const r=[rpose,hp>72,immune,fx,p.immEl==='flow',p.sigS===1,p.hp<hp];

    [p,e]=reset(mode);if(!mode){e.hp=100;}cast(p,'beam');const spent=p.meter===250;run(8);
    const fp=pose(p,'fossil'),preview=!!pick('dw-select-preview');run(9);
    const fstate=[fp,preview,spent,!!pick('dw-select-hit'),mode?p.barrier===18:pick('dw-select-hit')?.a===1,!mode?p.hp>72:p.barrierT>180,!G.cine];
    if(mode){
      const old=p.barrier;hitPvP(p,{by:e,id:'L1',dmg:7,el:'energy',chip:true},1);G.hitstop=0;run(6);
      fstate.push(old>p.barrier&&!!pick('dw-shell-flake'));
    }

    [p,e]=reset(mode);p.meter=ultCost(1,p);startUlt();const up=pose(p,'evolve');run(55);
    p.state='idle';
    const u=[up,p.evoT>=550,p.hp>72,e.hp<800,!!pick('evo'),pose(p,'evolved'),!G.cine];
    prove.push({mode,q,e:ee,r,f:fstate,u});
   }
   return prove;
  });
  console.log(JSON.stringify(stats));
  for(const c of stats){assert.deepEqual(c.q,[true,true,true]);assert.deepEqual(c.e,Array(6).fill(true));assert.deepEqual(c.r,Array(7).fill(true));assert.deepEqual(c.f,Array(c.mode?8:7).fill(true));assert.deepEqual(c.u,Array(7).fill(true));}
  const frames=await page.evaluate(()=>{
   const a=[];
   for(const slot of ['beam','ult'])for(const progress of [.24,.34,.59,.85]){
    ctx.clearRect(0,0,960,540);(slot==='beam'&&typeof CINE_F_LOCAL!=='undefined'?CINE_F_LOCAL.darwin:CINE_ART.darwin)(G.players[0],{slot,progress},ctx);
    const d=ctx.getImageData(0,0,960,540).data;let sum=0,count=0;
    for(let i=0;i<d.length;i+=48){sum=(sum*31+d[i]+d[i+1]*3+d[i+2]*7)>>>0;if(d[i+3])count++;}
    a.push({slot,progress,sum,count,png:ctx.canvas.toDataURL('image/png')});
   }
   return a;
  });
  assert.equal(new Set(frames.map(f=>f.sum)).size,8);assert.ok(frames.every(f=>f.slot==="beam"?f.count>6&&f.count<1750:f.count>20000),JSON.stringify(frames.map(({slot,progress,count})=>({slot,progress,count}))));
  if(process.env.DR_SHOTS)for(const f of frames)fs.writeFileSync(path.join(process.env.DR_SHOTS,f.slot+'-'+f.progress+'.png'),Buffer.from(f.png.split(',')[1],'base64'));
    const academy=await page.evaluate(async()=>{
   warmCombatFighter('darwin');
   await new Promise(r=>setTimeout(r,300));
   const names=new Set(),native=ctx.drawImage;
   ctx.drawImage=function(im,...args){if(/darwin-(?:finch|feather)/.test(im.src||''))names.add(im.src.split('/').at(-1));return native.call(this,im,...args);};
   try{
    const p=G.players[0], x=p.x, y=p.y;
    for(let t=2;t<40;t++){
     DARWIN_ART.lift(ctx,{kind:'birds',by:p,x,y,z:30,t,life:40,a:1});
     DARWIN_ART.flock(ctx,{kind:'finch',by:p,x,y,z:58,t,life:150,a:9,r:1});
    }
   }finally{ctx.drawImage=native;}
   return [...names];
  });
  assert.equal(academy.length,4,JSON.stringify(academy));console.log('PASS drawn from the authored finch and feather textures '+JSON.stringify(academy));
  if(process.env.DR_NET==='1'){
   const host=await launch(true),guest=await launch(true),pages=[host,guest];
   for(const p of pages)await p.evaluate(()=>{
    const before=CINE_ART.darwin;window.drProof={rows:[],audio:[]};
    CINE_ART.darwin=(p,c,g)=>{drProof.rows.push([c.id,c.slot,c.progress,G.frame,G.players.map(p=>p.hp)]);return before(p,c,g);};
    if(typeof CINE_F_LOCAL!=='undefined'){const local=CINE_F_LOCAL.darwin;CINE_F_LOCAL.darwin=(p,c,g)=>{drProof.rows.push([c.id,c.slot,c.progress,G.frame,G.players.map(p=>p.hp)]);return local(p,c,g);};} CINE_ART.darwin.sound=(c,p)=>{drProof.audio.push(c.id);return before.sound(c,p);};
   });
   await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
   await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:16000});
   await guest.evaluate(()=>{MYLINE=['darwin'];sendLine();});
   await host.evaluate(()=>{MYLINE=['darwin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
   await new Promise(r=>setTimeout(r,800));await host.evaluate(()=>startRoom());
   for(const p of pages)await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[0]?.cls==='darwin'&&G.players[1]?.cls==='darwin',{timeout:20000});
   for(const [slot,i,fx] of [['gale',1,'birds'],['root',1,'finch'],['vac',1,'dw-shift'],['beam',1,'fossil-ward'],['ult',0,'evo']]){
    await host.waitForFunction(()=>G.frame>=(G.cineNext||0));
    await host.evaluate((slot,id)=>{
     const y=(GT+GB)/2;G.hk=[];G.hitstop=0;G.truck=null;G.pvp.chaos=false;
     for(const [j,p] of G.players.entries()){
      Object.assign(p,{x:j?525:360,y,z:0,vz:0,vx:0,vy:0,face:j?-1:1,inv:0,state:'idle',lastEl:'flow',immT:0,t:0,hp:650,maxHp:650,meter:j===id?(slot==='ult'?ultCost(1,p):170):0,ultCool:0,ultRecovery:0,barrier:0});
      p.cds[slot]=0;p.buf[slot]=0;
     }
    },slot,i);
    await pages[i].evaluate(s=>devPress(DEV.solo,s),slot);
    if(slot==='beam'||slot==='ult'){
     const id=await host.waitForFunction((s,i)=>G.cine?.slot===s&&G.cine.player===i&&G.cine.id,{timeout:10000},slot,i).then(x=>x.jsonValue());
     for(const p of pages){
      await p.waitForFunction(id=>drProof.rows.some(x=>x[0]===id&&x[2]>.74),{timeout:10000},id);
      const evidence=await p.evaluate(id=>({rows:drProof.rows.filter(x=>x[0]===id),audio:drProof.audio.filter(x=>x===id).length}),id);
      assert.equal(evidence.audio,1);assert.ok(evidence.rows.every(r=>r[3]===evidence.rows[0][3]&&r[4].every(h=>h===650)));
     }
    }
    await guest.waitForFunction((f,i)=>G.hk.some(o=>o.kind===f&&o.by===G.players[i]),{timeout:12000},fx,i);
    if(slot==='beam'||slot==='ult'||slot==='root')await guest.waitForFunction(i=>G.players[1-i].hp<650&&!pvpCinematicView(),{timeout:15000},i);
    if(slot==='gale')await guest.waitForFunction(i=>G.hk.some(o=>o.kind==='dw-land'&&o.by===G.players[i]),{timeout:10000},i);
    if(slot==='beam')assert.equal(await guest.evaluate(i=>G.players[i].barrier,i),18);
    if(slot==='ult')await guest.waitForFunction(i=>{
      const p=G.players[i],im=FXI['darwin-pose-evolved'],base=ctx.drawImage;let found=false;
      if(!G.hk.some(o=>o.kind==='evo'&&o.by===p))return false;
      ctx.drawImage=function(x,...a){found ||= x===im;return base.call(this,x,...a);};
      try{drawPlayer(p);}finally{ctx.drawImage=base;}
      return found;
    },{timeout:10000},i);
    console.log('Actual host/guest: '+slot);
   }
  }
  if(process.env.DR_AUDIO==='1')await audio(browser,url);
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});

async function audio(browser,url){
 const p=await browser.newPage();await p.goto(url,{waitUntil:'domcontentloaded'});
 const out=await p.evaluate(async()=>{
  initAudio();await AC.resume();const a=AC.createAnalyser();a.fftSize=1024;master.connect(a);const d=new Float32Array(a.fftSize);
  const read=()=>{a.getFloatTimeDomainData(d);return Math.sqrt(d.reduce((s,v)=>s+v*v,0)/d.length);},delay=t=>new Promise(r=>setTimeout(r,t)),rows=[];
  for(const k of ['beam','ult','dw-flock','dw-staff-flick','dw-staff-sweep','dw-staff-hit','dw-staff-heavy','dw-staff-guard','dw-staff-shell']){
   await delay(310);if(k.startsWith('dw-'))sfx(k);else CINE_ART.darwin.sound({slot:k});
   const xs=[];for(let i=0;i<27;i++){await delay(25);xs.push(read());}
   rows.push([k,+Math.max(...xs).toFixed(5),+Math.max(...xs.slice(17)).toFixed(5)]);
  }return rows;
 });
 await p.close();assert.ok(out.every(v=>v[1]>.002),JSON.stringify(out));console.log('PASS actual WebAudio signal '+JSON.stringify(out));
}
