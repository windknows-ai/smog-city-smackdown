'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:52139/',base=process.argv.find(a=>a.startsWith('--base='))?.slice(7),shots=process.env.WRIGHT_SHOTS;
(async()=>{
 const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 try{
  const errs=[];
  const open=async u=>{
   const page=await b.newPage();await page.setViewport({width:1280,height:720});page.on('pageerror',e=>errs.push(e.message));
   await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.602;});await page.goto(u);
   await page.evaluate(()=>warmCombatFighter('wright'));
   await page.waitForFunction(()=>SPR.wright?.complete&&SPR.wright.naturalWidth>0,{polling:70,timeout:12000});
   await page.evaluate(()=>{window.wrFixture=(slot,mode,lv)=>{
     toTitle();startTraining('wright',mode);
     Object.assign(G.training,{collapsed:true,level:lv,noCooldown:false,invincible:false,freeEnergy:false,unlimitedEnergy:false,withAlly:true});
     spawnTrainingAlly();
     const p=G.players[0],e=G.training.target,a=G.training.ally,y=(GT+GB)/2;
     Object.assign(p,{x:283,y,z:0,face:1,hp:54,maxHp:120,inv:0,state:'idle',vx:0,vy:0,meter:slot==='ult'?ultCost(1,p):220});
     Object.assign(e,{x:417,y,z:0,face:-1,hp:890,maxHp:890,inv:0,state:e.isP?'idle':'move'});
     Object.assign(a,{x:350,y:y-12,z:0,face:1,hp:45,maxHp:130,meter:26,inv:0,state:'idle',vx:0,vy:0});
     for(const k of ['up','down','left','right'])devRelease(DEV.solo,k);
     if(slot)p.buf[slot]=5;
     return {p,e,a,y};
   };});
   return page;
  };
  const p=await open(url);await p.waitForFunction(()=>WR_ART.loaded()&&(!WR_ART.propsReady||WR_ART.propsReady()),{polling:70,timeout:12000});
  const neutral=async page=>page.evaluate(()=>{
   const profile=CINE_PROFILE.wright,res=[],R=x=>Math.round(x*1000)/1000;delete CINE_PROFILE.wright;
   try{
    for(const [versus,rank] of [[false,1],[false,2],[false,3],[true,1]])for(const slot of ['gale','root','vac','beam','ult']){
      const {p,e,a}=wrFixture(slot,versus,rank),hit=[],flights=new Set(),stations=new Set(),charge=[],start=p.meter;
      for(let n=0;n<(slot==='ult'?246:168);n++){
       const hp=e.hp,ap=a.hp,am=a.meter;step();if(!versus&&G.cine)throw Error('PvE froze');
       if(e.hp!==hp)hit.push([n,R(hp-e.hp)]);
       if(a.hp!==ap||a.meter!==am)charge.push([n,R(a.hp-ap),R(a.meter-am)]);
       for(const o of G.hk||[])if(o.by===p&&o.kind==='new-glider'){if(o.r===42)flights.add(o);else stations.add(o);}
       if(typeof WR_ART!=='undefined'&&n%11===0)render();
      }
      res.push({slot,versus,rank,hit,charge,passed:flights.size,stations:stations.size,pad:p.barrier,ally:a.barrier,
       x:R(p.x),y:R(p.y),hp:R(p.hp),spent:R(start-p.meter),allyHp:R(a.hp),allyMeter:R(a.meter)});
    }
   }finally{if(profile)CINE_PROFILE.wright=profile;}
   return {res,k:HKK.slice(),c:CST.slice()};
  });
  const n=await neutral(p);
  assert.ok(n.res.filter(q=>q.slot==='ult').every(q=>q.passed===2&&q.stations===2));
  assert.ok(n.res.filter(q=>q.slot==='beam').every(q=>q.passed===1&&q.stations===1));
  assert.ok(n.res.filter(q=>q.slot==='vac').every(q=>q.pad>0&&q.ally>0));
  if(base){
   const was=await open(base),o=await neutral(was);assert.deepEqual(n.res,o.res,'neutral native damage/support/movement changed');
   assert.deepEqual(n.k.slice(0,o.k.length),o.k);assert.deepEqual(n.c.slice(0,o.c.length),o.c);await was.close();
   console.log('PASS '+n.res.length+' exact neutral combat/support cases and full HKK/CST prefixes');
  }
  const checks=await p.evaluate(()=>{
   const profile=CINE_PROFILE.wright;delete CINE_PROFILE.wright;
   const exams=[];
   try{
    for(const mode of ['neutral','own-ready','foreign','unready','overlap','raised','exact-edge','outside','two-directions','wrong-side']){
     const {p,a,y}=wrFixture(null,true,1),parent=mode==='foreign'?a:p;
     const E=(owner,x,y,age,kind=4)=>{
       HK.wrcheck.fn(owner,1);const o=G.hk.findLast(q=>q.kind==='new-glider'&&q.b===4&&q.by===owner);Object.assign(o,{x,y,t:age,b:kind});return o;
     };
     const ey=mode==='exact-edge'||mode==='outside'?y:y-21, ex=mode==='exact-edge'||mode==='outside'?p.x+76+(mode==='outside'?.2:0):p.x+20;
     E(parent,ex,ey,mode==='unready'?0:19);
     if(mode==='overlap'){E(p,p.x+12,y+26,23);E(a,p.x+14,y+27,25);E(p,p.x+9,y+19,0);E(p,p.x+11,y+20,26,5);}
     p.buf.beam=5;
     const flights=[],drops=[];
     for(let t=0;t<73;t++){
       if(t===1&&mode!=='neutral'){
         if(mode!=='wrong-side')devPress(DEV.solo,'left');
         if(mode==='two-directions'||mode==='wrong-side')devPress(DEV.solo,'right');
       }
       if(mode==='raised'){p.z=26;p.vz=0;}
       step();
       for(const o of G.hk)if(o.by===p&&o.kind==='new-glider'){
         if(o.b===1&&!flights.some(q=>q[0]===o))flights.push([o,o.y,o.life,o.pts[1][0]-o.pts[0][0],G.frame-p.castF, G.hk.some(q=>q.by===p&&q.kind==='wr-scene'&&q.a===3)]);
         if(o.b===5&&!drops.some(q=>q[0]===o)&&o.r===75&&o.t<5)drops.push([o,o.y,o.x,o.life]);
       }
     }
     exams.push({mode,y,flights:flights.map(f=>f.slice(1)),drops:drops.map(f=>f.slice(1))});
    }
   }finally{CINE_PROFILE.wright=profile;}
   return exams;
  });
  assert.equal(checks.length,10);
  for(const it of checks){
   const dy=it.mode==='own-ready'?-21:it.mode==='overlap'?26:0, align=['own-ready','overlap','exact-edge'].includes(it.mode);
   assert.deepEqual(it.flights,[[it.y+dy,34,420,9,align]],it.mode+' flight incorrectly changed lane or count');
   assert.deepEqual(it.drops,[[it.y+dy,703,240]],it.mode+' wrong real aid landing');
  }
  console.log('PASS actual E/F input: neutral, own ready, foreign, unready, overlaps/latest valid, elevated, exact boundary/outside and opposing inputs');
  const cinema=await p.evaluate(()=>['beam','ult'].map(slot=>{
    const {p,e}=wrFixture(slot,true,1),snap=()=>[G.frame,G.pvp.time,p.state,p.meter,e.hp,pst(p).casts[slot==='beam'?3:4]];
    const pre=snap();step();const c=pvpCinematicView();
    let renders=0;const F=CINE_F_LOCAL.wright,U=CINE_ART.wright;
    const fn=(p,c,g)=>{renders++;(slot==='beam'?F:U)(p,c,g);};fn.sound=U.sound;
    try{
      if(slot==='beam')CINE_F_LOCAL.wright=fn;else CINE_ART.wright=fn;
      for(let i=0;i<26;i++){step();render();}
    }finally{CINE_F_LOCAL.wright=F;CINE_ART.wright=U;}
    const still=snap();let timer=0;while(G.cine&&timer++<144)step();
    return {pre,still,end:snap(),profile:[c?.slot,c?.duration],slot,renders};
  }));
  for(const m of cinema){assert.deepEqual(m.profile,[m.slot,m.slot==='beam'?49:101]);assert.deepEqual(m.pre,m.still);assert.ok(m.renders>15&&m.end[0]===m.pre[0]+1&&m.end[5]===1);}
  const report=await p.evaluate(()=>{
    const {p}=wrFixture('beam',true,1);step();for(let i=0;i<23;i++)step();
    G.shake=0;G.flash=0;G.hurtFlash=0;
    const art=CINE_F_LOCAL.wright;try{CINE_F_LOCAL.wright=()=>{};render();}finally{CINE_F_LOCAL.wright=art;}
    const A=ctx.getImageData(0,0,cv.width,cv.height).data;
    ctx.save();ctx.setTransform(RS,0,0,RS,0,0);drawPvpCinematic(true,pvpCinematicView());ctx.restore();
    let changed=0,far=0;const B=ctx.getImageData(0,0,cv.width,cv.height).data;
    for(let y=3;y<cv.height;y+=3)for(let x=3;x<cv.width;x+=3){
     const i=(y*cv.width+x)*4;if(A[i]===B[i]&&A[i+1]===B[i+1]&&A[i+2]===B[i+2])continue;changed++;
     if(x<(p.x-208)*RS-2||x>(p.x+208)*RS+2||y<(p.y-184)*RS-2||y>(p.y+106)*RS+2)far++;
    }
    return {changed,far};
  });
  assert.ok(report.changed>55);assert.equal(report.far,0);
  const painted=await p.evaluate(()=>{
   const old=CINE_PROFILE.wright;delete CINE_PROFILE.wright;
   const results=[];
   try{
    for(const [slot,t] of [['gale',11],['root',23],['beam',18],['ult',49]]){
     wrFixture(slot,true,1);for(let i=0;i<t;i++)step();
     const entries=[],draw=ctx.drawImage;
     ctx.drawImage=function(im,...a){
       const n=im?.src?.match(/\/fx\/(wright-poses|wright-checkpoint|debut-wright)\.webp/);
       if(n)entries.push([n[1],...a]);
       return draw.call(this,im,...a);
     };
     try{render();}finally{ctx.drawImage=draw;}
     results.push([slot,entries]);
    }
   }finally{CINE_PROFILE.wright=old;}
   return results;
  });
  for(const [slot,draws] of painted){
   assert.ok(!draws.some(d=>d[0]==='debut-wright'),slot+' reverted to generic projected art');
   assert.ok(draws.some(d=>d[0]===(slot==='root'?'wright-checkpoint':'wright-poses')&&
      (slot==='root'?d[3]>15:d[1]===516&&d[2]===343)),slot+' did not paint the native prop');
  }
  console.log('PASS actual viewport used individual native aircraft/windsock textures, not the generic projected motif');
  if(shots){
   fs.mkdirSync(shots,{recursive:true});
   const save=async n=>fs.writeFileSync(path.join(shots,n+'.png'),Buffer.from(await p.evaluate(()=>cv.toDataURL().split(',')[1]),'base64'));
   for(const [slot,f] of [['gale',13],['root',29],['vac',12],['beam',22],['beam',53],['ult',48],['ult',101]]){
    await p.evaluate(([slot,f])=>{wrFixture(slot,false,3);for(let n=0;n<f;n++)step();G.flash=0;G.shake=0;render();},[slot,f]);await save('world-'+slot+'-'+f);
   }
   for(const [slot,k] of [['beam',23],['ult',36],['ult',80]]) {
    await p.evaluate(([slot,k])=>{wrFixture(slot,true,1);step();for(let i=0;i<k;i++)step();G.shake=0;G.flash=0;render();},[slot,k]);await save('film-'+slot+'-'+k);
   }
  }
  assert.deepEqual(errs,[]);console.log('PASS shared PvP F/U exact holds, F painted pixels are within native world area, U distinct full film');
  if(process.argv.includes('--online'))await online(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function online(b){
 const host=await(await b.createBrowserContext()).newPage(),guest=await(await b.createBrowserContext()).newPage(),errs=[];
 for(const p of [host,guest]){
  p.on('pageerror',e=>errs.push(e.message));await p.setViewport({width:1280,height:720});await p.evaluateOnNewDocument(local=>{const WS=WebSocket,F=fetch,RTC=RTCPeerConnection;window.WebSocket=class extends WS{constructor(input,...args){const u=new URL(input);if(u.hostname==='smog-city-relay.smogcity.workers.dev')input=local.replace(/^http/,'ws')+u.pathname.slice(1)+u.search;else if(u.hostname!=='127.0.0.1')throw Error('non-loopback socket');super(input,...args);}};window.fetch=(input,...args)=>{const u=new URL(typeof input==='string'?input:input.url,location.href);if(u.hostname==='smog-city-relay.smogcity.workers.dev'&&u.pathname==='/turn')return F(local+'turn',...args);if(u.hostname!=='127.0.0.1')return Promise.reject(Error('non-loopback fetch'));return F(input,...args);};window.RTCPeerConnection=class extends RTC{constructor(q){super({...q,iceServers:[]});}};},process.env.WRIGHT_RELAY||'http://127.0.0.1:53767/');await p.goto(url);
  await p.evaluate(()=>{
   window.wrMovies={};const F=CINE_F_LOCAL.wright,U=CINE_ART.wright,t=c=>window.wrMovies[c.id]||={n:0,s:0,k:0,local:0};
   const u=(p,c,g)=>{const a=t(c);a.n++;a.k=c.progress;U(p,c,g);};u.sound=(c,p)=>{t(c).s++;U.sound(c,p);};
   CINE_ART.wright=u;
   CINE_F_LOCAL.wright=(p,c,g)=>{const a=t(c);a.n++;a.local++;a.k=c.progress;F(p,c,g);};
  });
 }
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>NET.hostPeer,{timeout:16000});
 await guest.evaluate(()=>{MYLINE=['wright'];sendLine();});
 await host.evaluate(()=>{MYLINE=['ronaldo'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;RULES.time=180;syncPVP();});
 await new Promise(r=>setTimeout(r,720));await host.evaluate(()=>startRoom());
 for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='wright',{timeout:17000});
 await host.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:5000});
 let stationInfo=null;
 for(const slot of ['gale','root','vac','beam','ult']){
  const cinema=slot==='beam'||slot==='ult';
  if(cinema)await host.waitForFunction(()=>G.frame>=(G.cineNext||0),{timeout:10000});
  const setup=await host.evaluate(slot=>{
   G.players=G.players.filter(p=>p.idx!==3);
   const [e,p]=G.players,y=(GT+GB)/2, station=G.hk.find(q=>q.by===p&&q.kind==='new-glider'&&q.b===4);
   G.hk=slot==='vac'||slot==='beam'?G.hk.filter(o=>o===station):[];
   G.truck=null;G.pvp.chaos=false;G.pvp.teams=slot==='vac';
   Object.assign(e,{x:423,y,z:0,vx:0,vy:0,vz:0,face:1,inv:0,state:'idle',hp:800,maxHp:800,stun:0,rooted:0,hardStun:0,pinUntil:0});
   Object.assign(p,{x:598,y:slot==='root'?y-24:y,z:0,vx:0,vy:0,vz:0,face:-1,inv:0,hp:61,maxHp:123,meter:slot==='ult'?ultCost(1,p):200,state:'idle',stun:0,rooted:0,hardStun:0,barrier:0});
   if(slot==='vac'){
     const a=mkPlayer(3,[],'solo',null,'ranger');
     Object.assign(a,{x:p.x-45,y:p.y+11,z:0,face:-1,inv:0,state:'idle',hp:100,maxHp:110,barrier:0});
     G.players.push(a);
   }
   if(slot==='beam'){
     if(!station)throw Error('real guest E station absent on F');
     Object.assign(p,{x:station.x+13,y:station.y+27});Object.assign(e,{x:station.x-119,y:station.y-24});
   }
   return station?{x:station.x,y:station.y,actorY:p.y}:null;
  },slot);
  if(slot==='vac')await guest.waitForFunction(()=>!!G.players.find(p=>p.idx===3),{timeout:6000});
  if(slot==='beam')stationInfo=setup;
  await guest.bringToFront();await guest.keyboard.press({gale:'KeyQ',root:'KeyE',vac:'KeyR',beam:'KeyF',ult:'KeyI'}[slot],{delay:85});
  let cue=0;
  if(cinema){
    for(const p of [host,guest])await p.waitForFunction(s=>pvpCinematicView()?.slot===s&&pvpCinematicView()?.player===1,{timeout:7400},slot);
    const h=()=>host.evaluate(()=>[pvpCinematicView()?.id,G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter]);
    const g=()=>guest.evaluate(()=>[pvpCinematicView()?.id,G.frame,G.players[0].hp]);
    const H=await h(),G=await g();cue=H[0];await new Promise(r=>setTimeout(r,126));assert.deepEqual(await h(),H);assert.deepEqual(await g(),G);assert.equal(H[0],G[0]);
    if(shots)fs.writeFileSync(path.join(shots,'online-'+slot+'.png'),Buffer.from(await guest.evaluate(()=>cv.toDataURL().split(',')[1]),'base64'));
    if(slot==='beam'){
      await guest.evaluate(()=>devPress(DEV.solo,'left'));
      await guest.waitForFunction(()=>!pvpCinematicView()&&G.players[1]?.cast==='wrflight',{timeout:5000});
      await guest.evaluate(()=>{devRelease(DEV.solo,'left');devPress(DEV.solo,'right');});
    }
  }
  await guest.waitForFunction(({slot,station})=>{
   const [e,p]=G.players,L=G.hk;
   if(pvpCinematicView())return false;
   if(slot==='gale')return p.cast==='wrglide'&&L.some(o=>o.kind==='new-glider'&&o.by===p&&o.b===0&&o.pts?.[0]?.[0]===598);
   if(slot==='root')return L.some(o=>o.kind==='new-glider'&&o.by===p&&o.b===4&&o.t>=12);
   if(slot==='vac'){
     const a=G.players.find(q=>q.idx===3);
     return a?.barrier===9&&p.barrier===4&&L.some(o=>o.kind==='new-screen'&&o.by===a&&o.a===1);
   }
   if(slot==='beam')return e.hp<800&&L.some(o=>o.kind==='new-glider'&&o.by===p&&o.b===1&&o.y===station.y);
   return e.hp<800&&L.some(o=>o.kind==='new-glider'&&o.by===p&&o.b===3&&o.pts?.length===2);
  },{timeout:9000},{slot,station:stationInfo}).catch(async error=>{
     const debug=await host.evaluate(()=>({state:G.pvp?.st,players:G.players.map(q=>[q.cls,q.idx,q.hp,q.barrier,q.state,q.cast,q.x,q.y,q.face,q.inp?.held]),fx:G.hk.map(o=>[o.kind,o.b,o.a,o.y,o.t])}));
     throw new Error(slot+' '+error.message+' '+JSON.stringify(debug));
  });
  if(slot==='beam')await guest.waitForFunction(y=>G.hk.some(o=>o.kind==='new-glider'&&o.by===G.players[1]&&o.b===5&&o.y===y),{timeout:6500},stationInfo.y);
  if(cinema)for(const p of [host,guest]){
   const o=await p.evaluate(id=>window.wrMovies[id],cue);assert.ok(o?.n>5&&o.s===1&&o.k>.66);
   if(slot==='beam')assert.equal(o.local,o.n);
  }
  assert.equal(await host.evaluate(k=>pst(G.players[1]).casts[['gale','root','vac','beam','ult'].indexOf(k)],slot),1);
  console.log('PASS loopback dual-browser physical key '+slot+(slot==='beam'?': post-thaw back input, actual grounded E station lane, hit and same single aid drop':slot==='vac'?': real ally and self brace shields':''));
 }
 assert.deepEqual(errs,[]);
}
