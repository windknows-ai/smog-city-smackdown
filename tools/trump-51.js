const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv.find(a=>/^https?:/.test(a))||'http://127.0.0.1:52596/index.html',base=process.argv.includes('--baseline'),relay=process.env.TRUMP_RELAY||'http://127.0.0.1:53767';
for(const u of [url,relay])assert.equal(new URL(u).hostname,'127.0.0.1','Trump QA only uses loopback');
function watch(p,a){p.on('pageerror',e=>a.push(e.message));p.on('console',m=>{if(m.text().includes('Cinematic artwork skipped'))a.push(m.text());});}
(async()=>{
 const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  const p=await b.newPage(),errors=[];watch(p,errors);
  await p.setRequestInterception(true);p.on('request',r=>r.url().startsWith('http://127.0.0.1:')||r.url().startsWith('data:')?r.continue():r.abort());
  await p.setViewport({width:1280,height:720});await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
  await p.goto(url);await p.waitForFunction(()=>SPR.trump?.naturalWidth&&Object.values(TRUMP_VIS.images).every(i=>i.naturalWidth),{polling:40});
  const res=await p.evaluate(base=>{
   const running=typeof TRUMP_VIS!=='undefined',rows=[],bad=[],ok=(c,s)=>{if(!c)bad.push(s);};
   if(!base&&!running)return{rows,bad:['Trump authored construction actions/physical bounds not installed']};
   const profile=CINE_PROFILE.trump;delete CINE_PROFILE.trump;
   const slots=['gale','root','vac','beam','ult'],round=x=>Math.round(x*100)/100;
   function start(pvp,lv,slot,x=485,yShift=0){
    let seed=417323;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    toTitle();startTraining('trump',pvp);Object.assign(G.training,{level:lv,invincible:false,noCooldown:false,collapsed:true});
    for(const k of [...slots,'left','right','up','down'])devRelease(DEV.solo,k);
    const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
    Object.assign(p,{x:340,y,z:0,face:1,inv:0,meter:slot==='ult'?ultCost(1,p):174,hp:91,maxHp:150});
    Object.assign(e,{x,y:y+yShift,z:0,vx:0,vy:0,inv:0,hp:1200,maxHp:1200});
    return [p,e,y+yShift];
   }
   for(const [pvp,lv] of [[false,1],[false,3],[true,1]])for(const [i,slot] of slots.entries()){
    const x=slot==='gale'?480:slot==='root'?520:slot==='vac'?526:605,[p,e,y]=start(pvp,lv,slot,x);
    const startMeter=p.meter,seen=new Set(),poses=new Set(),hits=[];
    let cost,cd,loc,wallDelta=null,tariff=false,inProj=null,block=false;
    p.buf[slot]=5;
    if(!pvp&&slot==='beam')e.mini=true;
    for(let f=0;f<215;f++){
     const hp=e.hp;
     if(slot==='vac'&&f===21){
       inProj={kind:pvp?'shot':'smog',owner:pvp?'player':'enemy',from:e,by:e,x:p.x+126,y:p.y+60,z:45,vx:-8,dmg:9,life:86,r:12,col:'#dbb294',rot:0,atk:{dmg:9,el:'smog'}};
       G.proj.push(inProj);
     }
     step();
     if(f===0){cost=round(startMeter-p.meter);cd=p.cds[slot]||0;p.buf[slot]=0;}
     if(f===15)loc=Math.round(p.x);
     if(f===20&&slot==='vac')wallDelta=round(x-e.x);
     if(f===27&&inProj)block=inProj.life<=0;
     if(e.hp<hp-.001)hits.push([G.frame,round(hp-e.hp)]);
     if(e.tariffT>G.frame)tariff=true;
     if(running&&TRUMP_VIS.poseKey(p))poses.add(TRUMP_VIS.poseKey(p));
     for(const o of G.hk)if(o.by===p)seen.add(o.kind+':'+o.r);
     e.x=x;e.y=y;e.vx=e.vy=0;
    }
    if(!base){
     ok(poses.size>0,slot+' no native author pose');
     const id=['tr-gesture:1','gavel:0','wall:0','stamp:0','ttower:0'][i];
     ok(seen.has(id),slot+' no real effect '+id+' '+[...seen]);
     if(slot==='vac')ok(pvp?!block:block,'monster-only wall cover scope');
    }
    rows.push({pvp,lv,slot,cost,cd,loc,wallDelta,tariff,block,hits});
   }
   const zone=[];
   for(const dx of [208,232]){
    const [p,e,y]=start(false,1,'ult',615);
    p.buf.ult=5;
    let site=null;
    for(let f=0;f<170;f++){
     step();
     const o=G.hk.find(o=>o.by===p&&o.kind==='ttower');
     if(o){site=o.x;e.x=site-dx;e.y=y;e.vx=e.vy=0;}
    }
    zone.push([site,round(1200-e.hp)]);
   }
   ok(zone[0][0]===zone[1][0]&&zone[0][1]>zone[1][1]&&zone[1][1]>0,'U near/far damage tiers '+JSON.stringify(zone));
   rows.push({tower:zone});
   if(!base){
    CINE_PROFILE.trump=profile;
    for(const pvp of [true,false])for(const slot of ['beam','ult']){
      const [p,e]=start(pvp,1,slot),f=G.frame,m=p.meter,h=e.hp;
      p.buf[slot]=5;step();const cue=pvpCinematicView();
      ok(pvp?cue?.slot===slot:!cue,slot+' hold wrong mode');
      if(cue){for(let i=0;i<16;i++)step();ok(G.frame===f&&p.meter===m&&e.hp===h,slot+' combat changed during held preview');}
    }
    const [p,e]=start(false,1,'beam');p.buf.beam=5;
    for(let i=0;i<93;i++)step();
    ok(e.hp<=0,'legacy minion finish did not execute');
    {
      delete CINE_PROFILE.trump;
      const [q,target,y]=start(true,1,'ult',570);q.buf.ult=5;
      const placed=()=>G.hk.find(o=>o.by===q&&o.kind==='ttower'&&o.t>=42);
      for(let i=0;i<135&&!placed();i++)step();
      const building=placed();
      if(building){
        Object.assign(target,{x:building.x+25,y,z:0,state:'idle',vx:0,vy:0,inv:0,hp:800});
        for(let i=0;i<8;i++)step();
        ok(target.x>=building.x+70&&target.x<=building.x+74,'persistent tower did not push at its true edge');
      }else ok(false,'live persistent tower missing');
      CINE_PROFILE.trump=profile;
    }
    ok(HKK.includes('tr-gesture')&&CLASSES.trump.sk.every(([k])=>CST.includes(k)),'append-only IDs absent');
   }
   return{rows,bad};
  },base);
  assert.deepEqual(res.bad,[]);
  if(base){console.log(JSON.stringify(res.rows));return;}
  if(process.env.TRUMP_BASE)assert.deepEqual(res.rows,JSON.parse(fs.readFileSync(process.env.TRUMP_BASE,'utf8').trim().replace(/^\uFEFF/,'')),'original neutral combat changed');
  await p.waitForFunction(()=>Object.values(TRUMP_VIS.images).every(i=>i.complete&&i.naturalWidth));
  await visual(p);await audio(p);
  assert.deepEqual(errors,[]);
  console.log('PASS 15 native pre/post traces, exact start/return and hits, wall projectile rules, PvE minor finish/PvP damage, U near/far, PvP-only hold');
  if(process.argv.includes('--online'))await network(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function visual(p){
 const out=process.env.TRUMP_SHOTS;if(out)fs.mkdirSync(out,{recursive:true});
 for(const [id,slot,age] of [
   ['q-gather','gale',13],['q-stop','gale',28],['e-cast','root',11],['e-out','root',21],['e-return','root',40],['r-active','vac',25],
   ['f-local','beam',23],['f-mark','beam',38],['f-resolve','beam',84],['u-room','ult',66],['u-site','ult',75],['u-land','ult',100]
 ]){
   const row=await p.evaluate((id,slot,age)=>{
     const pvp=id==='f-local'||id==='u-room';
     toTitle();startTraining('trump',pvp);Object.assign(G.training,{collapsed:true,invincible:false,noCooldown:false});
     const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
     Object.assign(p,{x:id==='u-site'?200:334,y,z:0,face:1,meter:slot==='ult'?ultCost(1,p):175,hp:82,maxHp:150});
     Object.assign(e,{x:slot==='gale'?455:slot==='vac'?518:540,y,z:0,vx:0,vy:0,inv:0,hp:850,maxHp:850});
     if(id==='f-resolve')e.mini=true;
     const spots=[[40,177],[865,192],[430,381],[527,388]];
     const pix=()=>spots.map(([x,y])=>[...ctx.getImageData(Math.round(x*RS),Math.round(y*RS),1,1).data]);
     G.shake=G.flash=0;render();const old=pix();
     p.buf[slot]=5;for(let i=0;i<age;i++)step();
     G.shake=G.flash=0;render();
     const changes=pix().map((a,i)=>a.reduce((s,n,j)=>s+Math.abs(n-old[i][j]),0));
     const list=G.hk.filter(o=>o.by===p).map(o=>[o.kind,o.r,o.t,o.a]);
     let sites=[];
     if(id==='u-site'){
       const o=G.hk.find(o=>o.by===p&&o.kind==='ttower');
       if(o){
         spots.splice(0,spots.length,...[GT+10,GB-11].flatMap(y=>[[o.x-197,y],[o.x+193,y],[o.x+241,y]]));
         const current=pix(),truth=G.hk;G.hk=G.hk.filter(o=>o.kind!=='ttower');render();
         sites=pix().map((a,i)=>a.reduce((sum,n,j)=>sum+Math.abs(n-current[i][j]),0));G.hk=truth;render();
       }
     }
     return {changes,list,sites,pose:TRUMP_VIS.poseKey(p),cue:pvpCinematicView()?.slot};
   },id,slot,age);
   if(id==='f-local'){assert.equal(row.cue,'beam');assert.deepEqual(row.changes.slice(0,2),[0,0],'F moved/painted distant scene');}
   if(id==='u-room'){assert.equal(row.cue,'ult');assert.ok(row.changes[0]>70,'not independent cut-in');}
   if(id==='q-stop')assert.ok(row.list.some(o=>o[0]==='tr-gesture'&&o[1]===1),'Q push/stop was not a real event');
   if(id==='e-cast')assert.equal(row.pose,'throw');
   if(id==='e-out'||id==='e-return')assert.ok(row.list.some(o=>o[0]==='gavel'&&(id==='e-out'?o[3]>0:o[3]<0)),id+' real physical phase not sampled');
   if(id==='r-active')assert.ok(row.list.some(o=>o[0]==='wall'));
   if(id==='f-mark')assert.ok(row.list.some(o=>o[0]==='stamp'));
   if(id==='f-resolve')assert.ok(row.list.some(o=>o[0]==='tr-gesture'&&o[1]===4),'F true resolve effect absent');
   if(id==='u-site'){
     assert.ok(row.list.some(o=>o[0]==='ttower'&&o[2]<40),'U did not capture pre-impact actual site');
     assert.equal(row.sites.length,6);assert.ok([0,1,3,4].every(i=>row.sites[i]>14),'U floor gradient misses near band edges '+row.sites);
   }
   if(id==='u-land')assert.ok(row.list.some(o=>o[0]==='tr-gesture'&&o[1]===5),'real U foundation absent');
   if(out)await p.screenshot({path:path.join(out,id+'.png')});
 }
 await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 const toggles=await p.evaluate(()=>{
   const rows=[];
   for(const slot of ['beam','ult']){
     toTitle();startTraining('trump',true);G.training.collapsed=true;
     const p=G.players[0];p.x=343;p.meter=slot==='ult'?ultCost(1,p):177;p.buf[slot]=5;
     const f=G.frame;for(let i=0;i<(slot==='ult'?56:24);i++)step();const c=pvpCinematicView();render();
     const cv=document.createElement('canvas');cv.width=W;cv.height=H;const test=cv.getContext('2d');
     const sample=reduce=>{
       test.clearRect(0,0,W,H);TRUMP_VIS.cinema(p,{...c,reducedMotion:reduce},test);
       return test.getImageData(slot==='ult'?453:304,242,slot==='ult'?440:177,200).data;
     };
     const a=sample(false),b=sample(true);
     rows.push([c?.slot,c?.reducedMotion,G.frame===f,a.some((v,i)=>Math.abs(v-b[i])>23)]);
   }
   return rows;
 });
 assert.deepEqual(toggles,[['beam',true,true,true],['ult',true,true,true]]);
 await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}]);
}
async function audio(p){
 await p.keyboard.press('Enter');
 const samples=await p.evaluate(async()=>{
   await AC.resume();
   const a=AC.createAnalyser(),q=new Float32Array(a.fftSize),quiet=AC.createGain();
   quiet.gain.value=0;master.connect(a);a.connect(quiet).connect(AC.destination);
   await new Promise(r=>setTimeout(r,174));resetSfx();
   const peak=[];
   for(const n of ['tr-step','tr-brake','tr-gavel','tr-return','tr-wall','tr-book','tr-stamp','tr-tower','tr-gavel-light','tr-gavel-heavy','tr-gavel-contact','localF','ultimate']){
     if(n==='localF'||n==='ultimate')TRUMP_VIS.cinema.sound({slot:n==='localF'?'beam':'ult'});else sfx(n);
     let sig=0;for(let i=0;i<6;i++){await new Promise(r=>setTimeout(r,28));a.getFloatTimeDomainData(q);sig=Math.max(sig,...q.map(Math.abs));}
     peak.push([n,sig]);await new Promise(r=>setTimeout(r,380));
   }
   master.disconnect(a);a.disconnect();quiet.disconnect();return peak;
 });
 assert.ok(samples.every(([,pk])=>pk>.0005),'missing real headless audio '+JSON.stringify(samples));
}
async function network(b){
 const h=await(await b.createBrowserContext()).newPage(),g=await(await b.createBrowserContext()).newPage(),errors=[];
 for(const p of [h,g]){
   watch(p,errors);
   await p.setRequestInterception(true);
   p.on('request',r=>(r.url().startsWith('http://127.0.0.1:')||r.url().startsWith('data:'))?r.continue():r.abort());
   await p.evaluateOnNewDocument(local=>{
     const WS=WebSocket, f=fetch, PC=RTCPeerConnection;
     window.WebSocket=class extends WS{constructor(a,...z){let u=new URL(a);if(u.hostname==='smog-city-relay.smogcity.workers.dev')a=local.replace('http','ws')+u.pathname+u.search;else if(u.hostname!=='127.0.0.1')throw Error('Unexpected WebSocket host');super(a,...z);}};
     window.fetch=(x,...a)=>{const u=new URL(typeof x==='string'?x:x.url,location.href);if(u.hostname==='smog-city-relay.smogcity.workers.dev'&&u.pathname==='/turn')return f(local+'/turn',...a);if(u.hostname!=='127.0.0.1')return Promise.reject(Error('Unexpected fetch host'));return f(x,...a);};
     window.RTCPeerConnection=class extends PC{constructor(o){super({...o,iceServers:[]});}};
   },relay);
   await p.goto(url);await p.keyboard.press('Enter');
 }
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:15000});
 await g.evaluate(()=>{MYLINE=['trump'];sendLine();});
 await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,850));await h.evaluate(()=>startRoom());
 for(const p of [h,g])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='trump',{timeout:16000});
 for(const [slot,cast,evt,r,x] of [
  ['gale','trbull','tr-gesture',1,474],['root','trgavel','gavel',0,516],['vac','trwall','wall',0,541],
  ['beam','trfired','stamp',0,550],['ult',null,'ttower',0,520]
 ]){
   await h.waitForFunction(()=>G.frame>=(G.cineNext||0)&&!['ult','cast'].includes(G.players[1].state),{timeout:9500});
   await h.evaluate((slot,x)=>{
     const [e,p]=G.players,y=(GT+GB)/2;
     Object.assign(e,{x,y,z:0,face:-1,inv:0,state:'idle',hp:666,maxHp:666,vx:0,vy:0,hardStun:0,stun:0,ncombo:0});
     Object.assign(p,{x:331,y,z:0,face:1,inv:0,state:'idle',hp:93,maxHp:150,meter:slot==='ult'?ultCost(1,p):178,vx:0,vy:0});
   },slot,x);
   await g.waitForFunction(()=>G.players[0].hp===666);
   await g.keyboard.press({gale:'q',root:'e',vac:'r',beam:'f',ult:'i'}[slot]);
   if(slot==='beam'||slot==='ult'){
     for(const p of [h,g])await p.waitForFunction(s=>pvpCinematicView()?.slot===s&&pvpCinematicView()?.player===1,{timeout:8000},slot);
     const stamp=await h.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter,pvpCinematicView().id]);
     await new Promise(r=>setTimeout(r,105));
     assert.deepEqual(await h.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter,pvpCinematicView()?.id]),stamp);
     assert.equal(await g.evaluate(()=>pvpCinematicView()?.id),stamp[4]);
   }
   if(cast)await g.waitForFunction(s=>G.players[1].cast===s,{timeout:9500},cast).catch(err=>{throw Error(slot+' guest cast absent',{cause:err});});
   await g.waitForFunction((k,r)=>G.hk.some(o=>o.by?.cls==='trump'&&o.kind===k&&o.r===r),{timeout:9500},evt,r).catch(err=>{throw Error(slot+' guest effect absent',{cause:err});});
   if(slot!=='vac')await g.waitForFunction(()=>G.players[0].hp<666,{timeout:9500}).catch(err=>{throw Error(slot+' damage absent',{cause:err});});
   else {
     await h.evaluate(()=>{
       const [e,p]=G.players;
       G.proj.push({kind:'shot',owner:'player',from:e,by:e,x:p.x+123,y:p.y+60,z:44,vx:-6.2,dmg:9,life:78,r:12,col:'#d9af9b',rot:0,atk:{dmg:9,el:'smog'}});
     });
     await g.waitForFunction(()=>G.proj.some(pr=>pr.kind==='shot'&&pr.x<G.players[1].x+72&&pr.x>G.players[1].x+18),{timeout:4500});
   }
   if(slot==='beam')assert.ok(await g.evaluate(()=>G.players[0].hp>0),'F incorrectly executed a fighter');
   if(slot!=='vac'){const hp=await h.evaluate(()=>+G.players[0].hp.toFixed(1));await g.waitForFunction(hp=>+G.players[0].hp.toFixed(1)===hp,{timeout:3500},hp);}
   await new Promise(r=>setTimeout(r,440));
 }
 assert.deepEqual(errors,[]);
 console.log('PASS both live browsers all slots, true hit and F/U hold, no player execution or player-owned shot block');
}
