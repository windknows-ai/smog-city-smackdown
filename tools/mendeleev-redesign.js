'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), puppeteer=require('puppeteer-core');
const URL=process.argv[2]||'http://127.0.0.1:51933/';
(async()=>{
 const browser=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 const errs=[];
 async function newPage(animate){
   const page=await (await browser.createBrowserContext()).newPage();
   page.on('pageerror',e=>errs.push(e.message));page.on('console',m=>{if(m.text().includes('Cinematic artwork skipped'))errs.push(m.text());});
   await page.setViewport({width:960,height:540});
   if(!animate)await page.evaluateOnNewDocument(()=>{window.requestAnimationFrame=()=>1;});
   await onlyLocal(page);await page.goto(URL);
   return page;
 }
 try{
  const page=await newPage(false);
  assert.deepEqual(await page.evaluate(()=>CINE_PROFILE.mendeleev),{beam:.90,ult:1.80},'index must register authored F/U cinematics on the real clock');
  assert.deepEqual(await page.evaluate(()=>['mdgas','mdvial','mdcat','mdreact'].filter(k=>CST.includes(k))),['mdgas','mdvial','mdcat','mdreact'],'Guest must retain the actual Mendeleev cast IDs');
  await page.evaluate(()=>warmCombatFighter('mendeleev'));
  await page.waitForFunction(()=>SPR.mendeleev?.naturalWidth&&['gas','vial','valve','react','table'].every(k=>fxOk('mendeleev-pose-'+k)),{polling:55});
  const lab=await page.evaluate(()=>{
   const stages=[], track=f=>{
    const draw=ctx.drawImage,p=[];
    ctx.drawImage=function(im,...s){if(im?.src?.endsWith('/mendeleev-lab-materials.webp'))p.push(s);return draw.call(this,im,...s);};
    try{f();}finally{ctx.drawImage=draw;}return p;
   };
   for(const pvp of [true,false]){
    toTitle();startTraining('mendeleev',pvp);G.training.collapsed=true;
    const [p]=G.players;p.meter=ultCost(1,p);p.buf.ult=5;step();
    if(pvp){for(let i=0;i<67;i++)step();stages.push(['film',track(()=>render())]);while(G.cine)step();}
    for(let i=0;i<101;i++)step();stages.push([pvp?'pvp-table':'pve-table',track(()=>render())]);
   }
   return stages;
  });
  assert.equal(lab.length,3);
  for(const [phase,draws] of lab){
   assert.ok(draws.some(x=>x[2]>=900&&x[3]>=380),phase+' missing authored copper and enamel board');
   assert.ok(draws.length>=50,phase+' missing individual inset glass elements');
   for(const x of draws)if(x.length===8)assert.ok(Math.abs(x[2]/x[3]-x[6]/x[7])<.002,phase+' distorted artwork');
  }
  const fWorld=await page.evaluate(()=>{
   toTitle();startTraining('mendeleev',true);G.training.collapsed=true;
   const p=G.players[0];p.meter=180;p.buf.beam=5;p.x=430;p.face=1;
   for(let i=0;i<34;i++)step();
   const cue=pvpCinematicView(),draw=ctx.drawImage,byPhase=[];
   for(const face of [1,-1]){
    p.face=face;
    const values=[];
    ctx.drawImage=function(im,...a){
     if(im?.src?.endsWith('/mendeleev-lab-materials.webp')&&a.length===8){
      const t=ctx.getTransform(),worldX=(t.a*(a[4]+a[6]/2)+t.e)/RS;
      values.push({art:a.slice(0,4),ratio:Math.abs(a[2]/a[3]-a[6]/a[7]),dx:(worldX-p.x)*face});
     }
     return draw.call(this,im,...a);
    };
    try { render(); } finally {ctx.drawImage=draw;}
    byPhase.push(values);
   }
   return {slot:cue?.slot,byPhase};
  });
  assert.equal(fWorld.slot,'beam');
  for(const values of fWorld.byPhase){
   const tray=values.find(x=>x.art[2]===923&&x.dx>40&&x.dx<115);
   assert.ok(tray&&tray.ratio<.002,'F prelude missing local painted chemistry rack '+JSON.stringify(values));
  }
  if(process.env.MD_SHOTS)await page.screenshot({path:path.join(process.env.MD_SHOTS,'beam-actual-local.png')});
  const local=await page.evaluate(()=>{
   const pick=k=>G.hk.find(o=>o.kind===k),tick=n=>{for(let i=0;i<n;i++)step();};
   function reset(pvp,element=0,lv=1){
    toTitle();startTraining('mendeleev',pvp);Object.assign(G.training,{collapsed:true,level:lv,noCooldown:false,unlimitedEnergy:false,invincible:false});
    const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
    Object.assign(p,{x:255,y,z:0,vx:0,vy:0,face:1,inv:0,state:'idle',meter:300,mdI:element,mdT:0,el:MD_EL[element],ultCool:0,ultRecovery:0});
    Object.assign(e,{x:475,y,z:0,vx:0,vy:0,inv:0,state:pvp?'idle':'move',hp:810,maxHp:810});
    ME=p;return [p,e];
   }
   const cast=(p,k)=>{p.buf[k]=6;trySkills();};
   const pose=(p,key)=>{
    let hit=false;const orig=ctx.drawImage;
    ctx.drawImage=function(im,...a){if(im===FXI[key]){hit=true;if(a.length!==4||Math.abs(a[2]/a[3]-im.naturalWidth/im.naturalHeight)>.002)throw Error('Mendeleev pose aspect mismatch: '+key);}return orig.call(this,im,...a);};
    try{drawPlayer(p);}finally{ctx.drawImage=orig;}return hit;
   };
   const cases=[];
   for(const mode of [false,true]){
    let [p,e]=reset(mode);
    cast(p,'gale');tick(3);const gas=pick('gas'),q=[p.x-255,!!gas,gas?.a===255,gas?.b===475,pose(p,'mendeleev-pose-gas'),!!p.inv];
    const forms=[];
    for(let i=0;i<5;i++){
      [p,e]=reset(mode,i);cast(p,'root');tick(11);
      const lob=pick('reagent-lob'),action=pose(p,'mendeleev-pose-vial');tick(36);
      const impact=pick('reagent-impact');forms.push([lob?.r===i+1,action,impact?.a===i,e.hp<810,
        i!==3 || impact?.tg===e]);
    }
    [p,e]=reset(mode);p.cds.gale=200;cast(p,'vac');tick(5);
    const r=[mode?p.cds.gale>80&&p.cds.gale<105:p.cds.gale===0, p.catT>G.frame, pose(p,'mendeleev-pose-valve'), !!pick('md-catalyst')];
    [p,e]=reset(mode);p.mdMix={steel:G.frame,nature:G.frame};cast(p,'beam');tick(8);
    const spent=p.meter===250,frozen=!!G.cine,read=pick('md-reaction'),fpose=pose(p,'mendeleev-pose-react');
    tick(9);
    const f=[spent,!frozen,read?.r===440&&read?.py===160, fpose, read?.a>0&&!!(read.a&8)&&!!(read.a&4),e.hp<810,!!pick('md-reaction-hit')];
    [p,e]=reset(mode);p.meter=ultCost(1,p);startUlt();const upose=pose(p,'mendeleev-pose-table');
    for(let i=0;i<170&&!pick('ptable-cell');i++)step();
    const cell=pick('ptable-cell'),x=cell?.x;const y=e.y;
    if(cell) for(let k=0;k<19;k++){e.x=700;e.y=y;step();}
    const firstRule=(mode?e.hp<810:e.hp===810)&&cell?.x===x;const before=e.hp;
    for(let i=0;i<170;i++){e.x=700;e.y=y;step();}
    const u=[upose,!!cell,firstRule,e.hp<before,cell?.r===62];
    cases.push({mode,q,forms,r,f,u});
   }
   return cases;
  });
  console.log('Local mechanics and assets: '+JSON.stringify(local));
  for(const c of local){
   assert.deepEqual(c.q,[220,true,true,true,true,!c.mode]);
   assert.deepEqual(c.forms,Array.from({length:5},()=>[true,true,true,true,true]));
   assert.deepEqual(c.r,[true,true,true,true]);assert.deepEqual(c.f,[true,true,true,true,true,true,true]);
   assert.deepEqual(c.u,[true,true,true,true,true]);
  }
  const variants=await page.evaluate(()=>{
    toTitle();startTraining('mendeleev',false);G.training.level=3;
    const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
    Object.assign(p,{x:260,y,z:0,face:1,inv:0,state:'idle',meter:300,mdI:3,mdT:0,el:'steel'});
    Object.assign(e,{x:480,y,z:0,inv:0,hp:950,maxHp:950});ME=p;
    p.buf.root=5;trySkills();for(let i=0;i<12;i++)step();
    const lob=G.hk.filter(o=>o.kind==='reagent-lob').map(o=>o.r);
    p.mdT=479;step();const badge=G.hk.find(o=>o.kind==='mdbadge');
    const passive=[p.mdI,p.el,badge?.a,badge?.b];
    return {lob,passive};
  });
  assert.deepEqual(variants,{lob:[4,5],passive:[4,'smog',4,0]});
  const frames=await page.evaluate(()=>{
   const a=[];
   for(const slot of ['beam','ult'])for(const progress of [.14,.34,.59,.84]){
    ctx.clearRect(0,0,960,540);CINE_ART.mendeleev(G.players[0],{slot,progress},ctx);
    const data=ctx.getImageData(0,0,960,540).data;let sum=0,coverage=0;
    for(let i=0;i<data.length;i+=48){sum=(sum*31+data[i]+data[i+1]*3+data[i+2]*7)>>>0;if(data[i+3])coverage++;}
    a.push({slot,progress,sum,coverage,png:ctx.canvas.toDataURL('image/png')});
   }
   return a;
  });
  assert.equal(new Set(frames.map(f=>f.sum)).size,8);
  assert.ok(frames.every(f=>f.coverage>20000));
  if(process.env.MD_SHOTS){for(const f of frames)fs.writeFileSync(path.join(process.env.MD_SHOTS,f.slot+'-'+f.progress+'.png'),Buffer.from(f.png.split(',')[1],'base64'));}
  if(process.env.MD_NET==='1'){
   const host=await newPage(true), guest=await newPage(true);
   for(const p of [host,guest])await p.evaluate(()=>{
    const original=CINE_ART.mendeleev; window.mdProof={cues:[],audio:[]};
    CINE_ART.mendeleev=(p,c,g)=>{window.mdProof.cues.push([c.id,c.slot,c.progress,G.frame,G.players.map(p=>p.hp)]);return original(p,c,g);};
    CINE_ART.mendeleev.sound=(c,p)=>{window.mdProof.audio.push(c.id);return original.sound(c,p);};
    const localF=CINE_F_LOCAL.mendeleev;
    CINE_F_LOCAL.mendeleev=(p,c,g)=>{window.mdProof.cues.push([c.id,c.slot,c.progress,G.frame,G.players.map(p=>p.hp)]);return localF(p,c,g);};
   });
   await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
   await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:16000});
   await guest.evaluate(()=>{MYLINE=['mendeleev'];sendLine();});
   await host.evaluate(()=>{MYLINE=['mendeleev'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
   await new Promise(r=>setTimeout(r,800));await host.evaluate(()=>startRoom());
   for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[0]?.cls==='mendeleev'&&G.players[1]?.cls==='mendeleev',{timeout:20000});
   for(const [slot,i,kind] of [['gale',1,'gas'],['root',1,'reagent-lob'],['vac',1,'md-catalyst'],['beam',1,'md-reaction-hit'],['ult',0,'ptable-cell']].filter(([slot])=>!process.env.MD_NET_SLOTS||process.env.MD_NET_SLOTS.split(',').includes(slot))){
    await host.waitForFunction(()=>G.frame>=(G.cineNext||0));
    await host.evaluate((slot,id)=>{
     const y=(GT+GB)/2;G.hk=[];G.hitstop=0;G.truck=null;G.pvp.chaos=false;
     for(const [j,p] of G.players.entries()){
      Object.assign(p,{x:j?560:355,y,z:0,vz:0,vx:0,vy:0,face:j?-1:1,inv:0,state:'idle',t:0,hp:650,maxHp:650,meter:j===id?(slot==='ult'?ultCost(1,p):180):0,ultCool:0,ultRecovery:0,mdI:0,mdT:0});
      p.cds[slot]=0;p.buf[slot]=0;
     }
    },slot,i);
    const input=[host,guest][i];await input.bringToFront();await input.keyboard.press({gale:'KeyQ',root:'KeyE',vac:'KeyR',beam:'KeyF',ult:'KeyI'}[slot],{delay:85});
    if(slot==='beam'||slot==='ult'){
     const id=await host.waitForFunction((s,i)=>G.cine?.slot===s&&G.cine.player===i&&G.cine.id,{timeout:10000},slot,i).then(x=>x.jsonValue());
     for(const p of [host,guest]){
      await p.waitForFunction(id=>mdProof.cues.some(x=>x[0]===id&&x[2]>.75),{timeout:10000},id);
      const got=await p.evaluate(id=>({rows:mdProof.cues.filter(x=>x[0]===id),audio:mdProof.audio.filter(x=>x===id).length}),id);
      assert.equal(got.audio,1);assert.ok(got.rows.every(r=>r[3]===got.rows[0][3]&&r[4].every(h=>h===650)));
     }
    }
    await guest.waitForFunction(k=>G.hk.some(o=>o.kind===k),{timeout:14000},kind);
    if(slot==='beam'||slot==='ult')await guest.waitForFunction(id=>G.players[1-id].hp<650&&!pvpCinematicView(),{timeout:14000},i);
    console.log('Real host/guest: '+slot);
   }
  }
  if(process.env.MD_AUDIO==='1')await audio(browser,URL);
  assert.deepEqual(errs,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

async function onlyLocal(page){
 if(!process.env.MD_RELAY)return;
 await page.evaluateOnNewDocument(local=>{
  const WS=WebSocket,F=fetch,RTC=RTCPeerConnection;
  window.WebSocket=class extends WS{constructor(input,...args){const u=new URL(input);if(u.hostname==='smog-city-relay.smogcity.workers.dev')input=local.replace(/^http/,'ws')+u.pathname.slice(1)+u.search;else if(u.hostname!=='127.0.0.1')throw Error('non-local socket blocked');super(input,...args);}};
  window.fetch=(input,...args)=>{const u=new URL(typeof input==='string'?input:input.url,location.href);if(u.hostname==='smog-city-relay.smogcity.workers.dev'&&u.pathname==='/turn')return F(local+'turn',...args);if(u.hostname!=='127.0.0.1')return Promise.reject(Error('non-local fetch blocked'));return F(input,...args);};
  window.RTCPeerConnection=class extends RTC{constructor(q){super({...q,iceServers:[]});}};
 },process.env.MD_RELAY);
}
async function audio(browser,url){
 const p=await browser.newPage();await onlyLocal(p);await p.goto(url,{waitUntil:'domcontentloaded'});
 const out=await p.evaluate(async()=>{
  initAudio();await AC.resume();const a=AC.createAnalyser();a.fftSize=1024;master.connect(a);const d=new Float32Array(a.fftSize);
  const read=()=>{a.getFloatTimeDomainData(d);return Math.sqrt(d.reduce((s,v)=>s+v*v,0)/d.length);},delay=t=>new Promise(r=>setTimeout(r,t)),rows=[];
  for(const k of ['beam','ult','md-vial','md-ratchet','md-reaction','md-staff-flick','md-staff-sweep','md-staff-hit','md-staff-heavy','md-staff-guard','md-staff-shield']){
   await delay(310);if(k==='beam'||k==='ult')CINE_ART.mendeleev.sound({slot:k});else sfx(k);
   const xs=[];for(let i=0;i<27;i++){await delay(25);xs.push(read());}
   rows.push([k,+Math.max(...xs).toFixed(5),+Math.max(...xs.slice(17)).toFixed(5)]);
  }return rows;
 });
 await p.close();assert.ok(out.every(v=>v[1]>.002),JSON.stringify(out));console.log('PASS actual WebAudio signal '+JSON.stringify(out));
}