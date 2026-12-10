const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv.find(a=>/^https?:/.test(a))||'http://127.0.0.1:52584/index.html',base=process.argv.includes('--baseline');
function watch(p,a){p.on('pageerror',e=>a.push(e.message));p.on('console',m=>{if(m.text().includes('Cinematic artwork skipped'))a.push(m.text());});}
(async()=>{
 const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  const p=await b.newPage(),errors=[];watch(p,errors);
  await p.setViewport({width:1280,height:720});await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
  await p.goto(url);await p.waitForFunction(()=>SPR.greta?.naturalWidth);
  const res=await p.evaluate(base=>{
   const good=typeof GRETA_VIS!=='undefined',rows=[],bad=[],ok=(c,s)=>{if(!c)bad.push(s);};
   if(!base&&!good)return{rows,bad:['Greta authored five-skill ecology not installed']};
   const saved=CINE_PROFILE.greta;delete CINE_PROFILE.greta;
   const slots=['gale','root','vac','beam','ult'],rnd=x=>Math.round(x*100)/100;
   function start(pvp,lv,slot,x=480,dy=0){
    let seed=874394;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    toTitle();startTraining('greta',pvp);Object.assign(G.training,{level:lv,invincible:false,noCooldown:false,collapsed:true});
    for(const k of [...slots,'left','right','up','down'])devRelease(DEV.solo,k);
    const p=ME=G.players[0],e=G.training.target,y=dy?GT+58:(GT+GB)/2;
    Object.assign(p,{x:340,y,z:0,face:1,inv:0,meter:slot==='ult'?ultCost(1,p):176,hp:95,maxHp:150,sigS:0,sigT:0});
    Object.assign(e,{x,y:y+dy,z:0,vx:0,vy:0,inv:0,hp:1200,maxHp:1200});
    return [p,e,y+dy];
   }
   function shot(p,e,pvp,dy=0){
    const pr={kind:pvp?'shot':'smog',owner:pvp?'player':'enemy',from:e,by:e,x:p.x+88,y:p.y+dy,z:42,vx:-4.3,dmg:9,life:78,r:12,col:'#f4b4a1',rot:0,atk:{dmg:9,el:'smog'}};
    G.proj.push(pr);return pr;
   }
   function mol(x,y){
    return {id:++G.uid,kind:Object.keys(GASES)[0],x,y,vx:0,vy:0,rot:0,vr:0,t:0,suck:null,dead:false};
   }
   for(const [pvp,lv] of [[false,1],[false,3],[true,1]])for(const [i,slot] of slots.entries()){
    const x=slot==='gale'?476:slot==='vac'?508:515;
    const [p,e,y]=start(pvp,lv,slot,x),startMeter=p.meter,seen=new Set(),poses=new Set(),hits=[];
    let cost,cd,loc,aqPeak=0,seenSuck=false,reflect=false,held=false,aqBefore=null;
    if(slot==='ult'){G.aq=74;G.mols.push(mol(700,282),mol(730,268),mol(780,252));aqBefore=G.aq;}
    p.buf[slot]=5;
    for(let f=0;f<210;f++){
     const hp=e.hp;
     if(slot==='vac'&&f===12)shot(p,e,pvp,pvp?41:0);
     step();
     if(!f){cost=rnd(startMeter-p.meter);cd=p.cds[slot]||0;p.buf[slot]=0;}
     if(f===14)loc=Math.round(p.x);
     if(e.hp<hp-.001)hits.push([G.frame,rnd(hp-e.hp)]);
     if(G.mols.some(m=>m.suck===p)){seenSuck=true;aqPeak=Math.max(aqPeak,G.aq);}
     if(G.hk.some(o=>o.by===p&&o.kind==='reflect'))reflect=true;
     if(G.hk.some(o=>o.by===p&&o.kind==='hold'))held=true;
     if(good&&GRETA_VIS.poseKey(p))poses.add(GRETA_VIS.poseKey(p));
     for(const o of G.hk)if(o.by===p)seen.add(o.kind+':'+o.r);
     e.x=x;e.y=y;e.vx=e.vy=0;
    }
    if(!base){
     ok(poses.size>0,slot+' missing native authored pose');
     const want=['gr-gesture:1','gr-gesture:2','hold:0','crowd:0','gr-gesture:5'][i];
     ok(seen.has(want),slot+' missing actual '+want+' '+[...seen]);
     if(slot==='vac')ok(held&&(pvp?!reflect:reflect),slot+' PvE/PvP interceptor scope changed');
     if(slot==='ult')ok(seenSuck&&aqPeak>=Math.min(100,aqBefore+4)-.1,'U did not pull live mols/improve actual AQ '+JSON.stringify({pvp,lv,seenSuck,aqBefore,aqPeak}));
    }
    rows.push({pvp,lv,slot,cost,cd,loc,seenSuck,held,reflect,aq:slot==='ult'?rnd(G.aq):null,hits});
   }
   for(const [slot,inside,outside,x] of [['gale',38,42,416],['root',87,93,496]]){
    const result=[];
    for(const offset of [inside,outside]){
     const [p,e,y]=start(false,1,slot,x,offset);
     p.buf[slot]=5;let contact=false,dmg=0;
     for(let f=0;f<145;f++){
      const hx=e.x,hp=e.hp;step();contact ||= Math.abs(e.x-hx)>3;dmg+=Math.max(0,hp-e.hp);
      e.x=x;e.y=y;e.vx=e.vy=0;
     }
     result.push([contact,rnd(dmg)]);
    }
    rows.push({slot,depth:result});
    ok(result[0][0]&&!result[1][0],slot+' footprint outside real depth '+JSON.stringify(result));
   }
   if(!base){
    const R=GRETA_VIS;
    ok(HKK.includes('gr-gesture')&&CLASSES.greta.sk.every(([k])=>CST.includes(k)),'Bespoke visual wire IDs absent');
    const survey=clouds=>{
      const [p,e]=start(false,1,'ult');G.aq=74;
      for(let k=0;k<clouds;k++)G.mols.push(mol(700+k*3,278));
      p.buf.ult=5;
      for(let i=0;i<76;i++)step();
      return [rnd(1200-e.hp),G.aq,G.hk.find(o=>o.kind==='gr-gesture'&&o.r===5)?.b];
    };
    const plain=survey(0),strong=survey(3);
    ok(plain[0]>0&&strong[0]>plain[0]&&plain[1]===78&&strong[1]===78&&strong[2]===3,
       'real extra air power / +4 AQ or represented cloud count wrong: '+JSON.stringify([plain,strong]));
    for(const side of [true,false])for(const slot of ['beam','ult']){
     const [p,e]=start(side,1,slot),f=G.frame,m=p.meter,h=e.hp;
     CINE_PROFILE.greta=saved;p.buf[slot]=5;step();const cue=pvpCinematicView();
     ok(side?cue?.slot===slot:!cue,slot+' wrong hold mode');
     if(cue){for(let i=0;i<16;i++)step();ok(G.frame===f&&p.meter===m&&e.hp===h,slot+' held time/damage moved');}
    }
    {
      const [p,e]=start(false,1,'gale',417);let charge;
      for(let i=0;i<302;i++)step();charge=p.sigS;
      devPress(DEV.solo,'light');for(let i=0;i<55;i++)step();
      ok(charge===5&&p.sigS<5,'grounded five Resolve stacks do not bank/spend on actual basic hit');
    }
   }
   return{rows,bad};
  },base);
  assert.deepEqual(res.bad,[]);
  if(base){console.log(JSON.stringify(res.rows));return;}
  if(process.env.GRETA_BASE)assert.deepEqual(res.rows,JSON.parse(fs.readFileSync(process.env.GRETA_BASE,'utf8').trim().replace(/^\uFEFF/,'')),'original Greta combat mechanics changed');
  await p.waitForFunction(()=>Object.values(GRETA_VIS.images).every(i=>i.complete&&i.naturalWidth));
  await visual(p);await audio(p);
  assert.deepEqual(errors,[]);
  console.log('PASS 15 exact neutral traces, honest Q/E bounds, actual Resolve, PvE reflect/PvP pass-through, U gas/AQ and staged hold');
  if(process.argv.includes('--online'))await network(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function visual(p){
 const folder=process.env.GRETA_SHOTS;if(folder)fs.mkdirSync(folder,{recursive:true});
 const cases=[
  ['q-march','gale',26],['e-warning','root',6],['e-call','root',15],['r-screen','vac',13],['r-contact','vac',21],['r-pvp-folded','vac',12],
  ['f-local','beam',22],['f-live','beam',0],['f-contact','beam',0],['u-station','ult',64],['u-live','ult',74]
 ];
 for(const [id,slot,age] of cases){
  const row=await p.evaluate((id,slot,age)=>{
    const pvp=id==='f-local'||id==='u-station'||id==='r-pvp-folded';
    toTitle();startTraining('greta',pvp);Object.assign(G.training,{collapsed:true,invincible:false,noCooldown:false});
    const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
    Object.assign(p,{x:340,y,z:0,face:1,meter:slot==='ult'?ultCost(1,p):178,hp:88,maxHp:150,sigS:4});
    Object.assign(e,{x:slot==='gale'?432:id==='r-contact'?610:slot==='vac'?540:510,y,z:0,vx:0,vy:0,inv:0,hp:822,maxHp:822});
    if(id==='u-live')for(const [x,y] of [[625,313],[702,285],[788,291]])G.mols.push({id:++G.uid,kind:Object.keys(GASES)[0],x,y,vx:0,vy:0,t:0,rot:0,vr:0,suck:null});
    for(const k of ['left','right','light','heavy','gale','root','vac','beam','ult'])devRelease(DEV.solo,k);
    const points=[[39,178],[877,195],[495,390],[384,390],[435,405]];
    function pix(){return points.map(([x,y])=>[...ctx.getImageData(Math.round(x*RS),Math.round(y*RS),1,1).data]);}
    G.shake=G.flash=0;render();const old=pix();p.buf[slot]=5;
    if(id==='f-live'||id==='f-contact'){
      const stage=()=>id==='f-live'?G.hk.some(o=>o.kind==='crowd'&&o.x>420&&o.x<480):G.hk.some(o=>o.kind==='gr-gesture'&&o.r===4);
      for(let i=0;i<120&&!stage();i++)step();
    }else for(let i=0;i<age;i++){
      if(id==='r-contact'&&i===12)G.proj.push({kind:'smog',owner:'enemy',x:p.x+89,y:p.y,z:42,vx:-4.3,dmg:9,life:78,r:12,from:e});
      step();
    }
    G.shake=G.flash=0;render();
    const objs=G.hk.filter(o=>o.by===p).map(o=>[o.kind,o.r,o.x,o.y,o.t]);
    const changes=pix().map((arr,i)=>arr.reduce((s,x,j)=>s+Math.abs(x-old[i][j]),0));
    let depth=[];
    const x=G.hk.find(o=>o.by===p&&o.kind==='crowd')?.x;
    if(Number.isFinite(x)){
      points.splice(0,points.length,...[GT+5,GB-5].flatMap(y=>[[x-54,y],[x+54,y],[x+92,y]]));
      const yes=pix(),fx=G.hk;
      G.hk=G.hk.filter(o=>o.kind!=='crowd');render();
      depth=pix().map((a,i)=>a.reduce((s,n,j)=>s+Math.abs(n-yes[i][j]),0));
      G.hk=fx;render();
    }
    let copy=null;
    if(id==='u-live'){
      const saved=LANG, msg=G.texts.find(t=>t.str.startsWith('AIR FILTERED'))?.str;
      setLang('en');const en=L(msg);
      setLang('zh');copy=[en,L(msg)];setLang(saved);
    }
    return {changes,objs,depth,copy,cue:pvpCinematicView()?.slot};
  },id,slot,age);
  if(id==='f-local'){assert.equal(row.cue,'beam');assert.deepEqual(row.changes.slice(0,2),[0,0],'F changed distant camera pixels');}
  if(id==='u-station'){assert.equal(row.cue,'ult');assert.ok(row.changes[0]>70,'authored full U cut missing');}
  if(id==='f-live'){
    assert.equal(row.depth.length,6);
    assert.ok([0,1,3,4].every(i=>row.depth[i]>14),'full-depth F material not visible at its real edges '+row.depth);
    assert.deepEqual([row.depth[2],row.depth[5]],[0,0],'true F ground area leaked beyond width');
  }
  if(id==='f-contact')assert.ok(row.objs.some(o=>o[0]==='gr-gesture'&&o[1]===4),'real F hit event absent');
  if(id==='r-contact')assert.ok(row.objs.some(o=>o[0]==='reflect'),'real PvE reflect absent');
  if(id==='r-pvp-folded')assert.ok(row.objs.some(o=>o[0]==='hold')&&!row.objs.some(o=>o[0]==='reflect'),'R PvP legacy scope');
  if(id==='u-live'){
   assert.ok(row.objs.some(o=>o[0]==='gr-gesture'&&o[1]===5),'real U tap absent');
   assert.deepEqual(row.copy,['AIR FILTERED · 3 CLOUDS','净化空气 · 3 团污染云'],'localize the real U event for each browser language');
  }
  if(folder)await p.screenshot({path:path.join(folder,id+'.png')});
 }
 await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
 const reduced=await p.evaluate(()=>{
  const report=[];
  for(const slot of ['beam','ult']){
   toTitle();startTraining('greta',true);G.training.collapsed=true;
   const p=G.players[0];p.x=350;p.meter=slot==='ult'?ultCost(1,p):176;p.buf[slot]=5;
   const b=G.frame;for(let i=0;i<(slot==='ult'?54:22);i++)step();const cue=pvpCinematicView();render();
   const cv=document.createElement('canvas');cv.width=W;cv.height=H;const test=cv.getContext('2d');
   const sample=reduce=>{
    test.clearRect(0,0,W,H);GRETA_VIS.cinema(p,{...cue,reducedMotion:reduce},test);
    return test.getImageData(slot==='ult'?475:330,240,slot==='ult'?460:160,175).data;
   };
   const x=sample(false),y=sample(true);
   report.push([cue?.slot,cue?.reducedMotion,G.frame===b,x.some((v,i)=>Math.abs(v-y[i])>25)]);
  }
  return report;
 });
 assert.deepEqual(reduced,[['beam',true,true,true],['ult',true,true,true]]);
 await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'no-preference'}]);
}
async function audio(p){
 await p.keyboard.press('Enter');
 const samples=await p.evaluate(async()=>{
  await AC.resume();
  const g=AC.createAnalyser(),sample=new Float32Array(g.fftSize),bill=AC.createGain();
  bill.gain.value=0;master.connect(g);g.connect(bill).connect(AC.destination);
  await new Promise(r=>setTimeout(r,180));resetSfx();
  const peak=[];
  for(const name of ['gr-step','gr-call','gr-screen','gr-deflect','gr-crowd','gr-push','gr-filter','localF','ultimate']){
   if(name==='localF'||name==='ultimate')GRETA_VIS.cinema.sound({slot:name==='localF'?'beam':'ult'});
   else sfx(name);
   let loud=0;
   for(let i=0;i<6;i++){await new Promise(r=>setTimeout(r,28));g.getFloatTimeDomainData(sample);loud=Math.max(loud,...sample.map(Math.abs));}
   peak.push([name,loud]);await new Promise(r=>setTimeout(r,375));
  }
  master.disconnect(g);g.disconnect();bill.disconnect();
  return peak;
 });
 assert.ok(samples.every(([,i])=>i>.0005),'missing WebAudio signal '+JSON.stringify(samples));
}
async function network(b){
 const h=await(await b.createBrowserContext()).newPage(),g=await(await b.createBrowserContext()).newPage(),errors=[];
 for(const p of [h,g]){watch(p,errors);
  if(process.env.GRETA_RELAY)await p.evaluateOnNewDocument(local=>{
   const WS=WebSocket,F=fetch,RTC=RTCPeerConnection;
   window.WebSocket=class extends WS{constructor(input,...a){const u=new URL(input);if(u.hostname==='smog-city-relay.smogcity.workers.dev')input=local.replace(/^http/,'ws')+u.pathname.slice(1)+u.search;else if(u.hostname!=='127.0.0.1')throw Error('non-local socket blocked');super(input,...a);}};
   window.fetch=(input,...a)=>{const u=new URL(typeof input==='string'?input:input.url,location.href);if(u.hostname==='smog-city-relay.smogcity.workers.dev'&&u.pathname==='/turn')return F(local+'turn',...a);if(u.hostname!=='127.0.0.1')return Promise.reject(Error('non-local fetch blocked'));return F(input,...a);};
   window.RTCPeerConnection=class extends RTC{constructor(q){super({...q,iceServers:[]});}};
  },process.env.GRETA_RELAY);
  await p.goto(url);await p.keyboard.press('Enter');
 }
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:15000});
 await g.evaluate(()=>{MYLINE=['greta'];sendLine();});
 await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,850));await h.evaluate(()=>startRoom());
 for(const p of [h,g])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='greta',{timeout:16000});
 for(const [slot,cast,evt,mode,x] of [
  ['gale','grmarch','gr-gesture',1,451],['root','grhowdare','gr-gesture',2,502],['vac','grhold','hold',0,506],
  ['beam','grstrike','crowd',0,460],['ult',null,'gr-gesture',5,523]
 ]){
  await h.waitForFunction(()=>G.frame>=(G.cineNext||0)&&!['ult','cast'].includes(G.players[1].state),{timeout:9500});
  await h.evaluate((slot,x)=>{
   const [e,p]=G.players,y=(GT+GB)/2;
   Object.assign(e,{x,y:slot==='beam'?GB-8:y,z:0,face:-1,inv:0,state:'idle',hp:666,maxHp:666,vx:0,vy:0,hardStun:0,pvpSkillStunUntil:0,stun:0,ncombo:0});
   Object.assign(p,{x:340,y,z:0,face:1,inv:0,state:'idle',hp:95,maxHp:150,meter:slot==='ult'?ultCost(1,p):178,vx:0,vy:0,sigS:0,sigT:0});
  },slot,x);
  await g.evaluate(slot=>{for(const k of ['gale','root','vac','beam','ult','light'])devRelease(DEV.solo,k);devPress(DEV.solo,slot);},slot);
  if(slot==='beam'||slot==='ult'){
    for(const p of [h,g])await p.waitForFunction(s=>pvpCinematicView()?.slot===s&&pvpCinematicView()?.player===1,{timeout:8000},slot);
    const stamp=await h.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter,pvpCinematicView().id]);
    await new Promise(r=>setTimeout(r,105));
    assert.deepEqual(await h.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter,pvpCinematicView()?.id]),stamp);
    assert.equal(await g.evaluate(()=>pvpCinematicView()?.id),stamp[4]);
  }
  if(cast)await g.waitForFunction(s=>G.players[1].cast===s,{timeout:9500},cast).catch(err=>{throw Error(slot+' guest native pose absent',{cause:err});});
  await g.waitForFunction((k,r)=>G.hk.some(o=>o.by?.cls==='greta'&&o.kind===k&&o.r===r),{timeout:9500},evt,mode).catch(err=>{throw Error(slot+' guest effect absent',{cause:err});});
  if(slot!=='vac')await g.waitForFunction(()=>G.players[0].hp<666,{timeout:9000}).catch(err=>{throw Error(slot+' damage absent',{cause:err});});
  else {
   await h.evaluate(()=>{
    const [e,p]=G.players;
    G.proj.push({kind:'shot',owner:'player',from:e,by:e,x:p.x+86,y:p.y+42,z:42,vx:-4.3,dmg:9,life:78,r:12,col:'#f4b4a1',rot:0,atk:{dmg:9,el:'smog'}});
   });
   await g.waitForFunction(()=>G.proj.some(pr=>pr.kind==='shot'&&pr.x<G.players[1].x+65&&pr.x>G.players[1].x+18)&&!G.hk.some(o=>o.kind==='reflect'&&o.by?.cls==='greta'),{timeout:4000});
  }
  if(slot==='root'&&process.env.GRETA_CC_ASSERT==='1'){
   const proof=await h.evaluate(()=>{const q=G.players[0];return {left:q.pvpSkillStunUntil-G.frame,active:q.state==='hurt'};});
   assert.ok(proof.active&&proof.left>45,JSON.stringify(proof));
   await g.waitForFunction(()=>G.players[0].state==='hurt',{timeout:1200});
   await h.waitForFunction(()=>G.players[0].state!=='hurt',{timeout:3000});
   await g.waitForFunction(()=>G.players[0].state!=='hurt',{timeout:3000});
   console.log('PASS real linked Greta E clean lock and recovered states '+JSON.stringify(proof));
  }
  await new Promise(r=>setTimeout(r,420));
 }
 // A/B with real host and guest keyboard input; do not insert synthetic attacks.
 await h.evaluate(()=>{
  window.greHit=null;
  const actual=hitPvP;
  hitPvP=function(q,a,dir){
   if(q!==G.players[1]||(a?.by??ME)!==G.players[0]||!ATK[a.id])return actual.call(this,q,a,dir);
   const hp=q.hp,charge=q.greHold?.b,age=q.greHold?.t,frame=G.frame,face=q.face;
   const result=actual.call(this,q,a,dir);
   if(q.hp<hp)window.greHit={damage:hp-q.hp,hp:q.hp,charge,age,after:q.greHold?.b,frame,dir,face};
   return result;
  };
 });
 const shieldHits={};
 for(const fixture of ['baseline','front','spent','rear','expired']){
  await h.waitForFunction(()=>!G.cine&&G.pvp?.st==='fight',{timeout:5000});
  await h.evaluate(fixture=>{
   const [e,p]=G.players,y=(GT+GB)/2,face=fixture==='rear'?-1:1;
   const reset={y,z:0,vz:0,vx:0,vy:0,state:'idle',t:0,inv:0,stun:0,hardStun:0,guard:0,barrier:0,shield:0,ncombo:0,chain:0,pinUntil:0,atk:null};
   Object.assign(e,reset,{x:fixture==='rear'?302:378,face:-face,hp:666,maxHp:666});
   Object.assign(p,reset,{x:340,face:1,hp:95,maxHp:150,meter:178});
   if(fixture!=='spent'){
    G.hk=G.hk.filter(o=>o.kind!=='hold'||o.by!==p);p.greHold=null;p.cds.vac=0;
   }
   G.hitstop=0;window.greHit=null;
  },fixture);
  if(fixture!=='baseline'&&fixture!=='spent'){
   await g.keyboard.press('r');
   await h.waitForFunction(()=>G.players[1].greHold?.b===1,{timeout:5000});
   if(fixture==='expired')await h.waitForFunction(()=>!G.hk.includes(G.players[1].greHold),{timeout:5000});
  }
  await h.keyboard.press('j');
  await h.waitForFunction(()=>!!window.greHit,{timeout:4500});
  const row=await h.evaluate(()=>window.greHit);
  await g.waitForFunction(hp=>Math.abs(G.players[1]?.hp-hp)<=.5,{timeout:4500},row.hp);
  shieldHits[fixture]=row;
 }
 const base=shieldHits.baseline.damage;
 assert.ok(base>0&&Math.abs(shieldHits.front.damage-base*.5)<1e-8,JSON.stringify(shieldHits));
 assert.equal(shieldHits.rear.dir,shieldHits.rear.face);assert.equal(shieldHits.front.dir,-shieldHits.front.face);
 assert.equal(shieldHits.front.charge,1);assert.equal(shieldHits.front.after,0);
 for(const f of ['spent','rear','expired'])assert.ok(Math.abs(shieldHits[f].damage-base)<1e-8,JSON.stringify(shieldHits));
 console.log('PASS live host/guest keyboard: Greta R front, spent, rear, expired, correct replicated health '+JSON.stringify(shieldHits));
 assert.deepEqual(errors,[]);
 console.log('PASS real two-browser five casts, F/U same hold and live hit, off-axis fighter shot is not reflected by PvP screen');
}
