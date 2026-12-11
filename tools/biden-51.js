const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv.find(a=>/^https?:/.test(a))||'http://127.0.0.1:52556/index.html',base=process.argv.includes('--baseline');
assert.equal(new URL(url).hostname,'127.0.0.1','Biden local QA only');
function tap(p,a){p.on('pageerror',e=>a.push(e.message));p.on('console',m=>{if(m.text().includes('Cinematic artwork skipped'))a.push(m.text());});}
(async()=>{
 const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try {
  const p=await b.newPage(),errors=[];tap(p,errors);await localOnly(p);
  await p.setViewport({width:1280,height:720});await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
  await p.goto(url);await p.waitForFunction(()=>SPR.biden?.naturalWidth&&Object.values(BIDEN_ART.images).every(i=>i.naturalWidth),{polling:40});
  const out=await p.evaluate(base=>{
   const rows=[],bad=[],ok=(cond,label)=>{if(!cond)bad.push(label);},round=x=>Math.round(x*100)/100;
   const authored=typeof BIDEN_ART!=='undefined',profile=CINE_PROFILE.biden;
   if(!base&&!authored)return{rows,bad:['Biden battle choreography/footprint module not installed']};
   if(profile)delete CINE_PROFILE.biden;
   const slots=['gale','root','vac','beam','ult'];
   function start(pv,level,slot,offset=0,x=null){
    let seed=164813;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    toTitle();startTraining('biden',pv);Object.assign(G.training,{level,invincible:false,noCooldown:false,collapsed:true});
    for(const k of [...slots,'left','right','up','down'])devRelease(DEV.solo,k);
    const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
    Object.assign(p,{x:320,y,face:1,z:0,inv:0,meter:slot==='ult'?ultCost(1,p):180,state:'idle',hp:70,maxHp:150,againT:0});
    const ex=x??(slot==='root'?520:slot==='beam'?400:slot==='ult'?515:467);
    Object.assign(e,{x:ex,y:y+offset,z:0,vx:0,vy:0,inv:0,hp:800,maxHp:800});
    return [p,e,ex,y+offset];
   }
   for(const [pv,level] of [[false,1],[false,3],[true,1]])for(const [i,slot] of slots.entries()){
    const [p,e,ex,ey]=start(pv,level,slot),meter=p.meter,poses=new Set(),seen=new Set(),paint={};
    let cost,cd,loc,pinned=0,braced=0,fx=0;
    const hits=[],heals=[];
    p.buf[slot]=5;
    for(let f=0;f<208;f++){
     const hp=e.hp,own=p.hp;step();
     if(f===0){cost=round(meter-p.meter);cd=p.cds[slot]||0;p.buf[slot]=0;}
     if(f===13)loc=Math.round(p.x);
     if(e.pinUntil>G.frame)pinned++;
     if(p.againT>G.frame)braced++;
     if(e.hp<hp-.001)hits.push([G.frame,round(hp-e.hp)]);
     if(p.hp>own+.001)heals.push([G.frame,round(p.hp-own)]);
     if(authored&&BIDEN_ART.poseKey(p))poses.add(BIDEN_ART.poseKey(p));
     for(const o of G.hk)if(o.by===p&&!seen.has(o)){seen.add(o);if(o.kind==='bd-art')paint[o.r]=(paint[o.r]||0)+1;}
     e.x=ex;e.y=ey;e.vx=e.vy=0;
    }
    if(!base){
     ok(poses.size>=1,slot+' missing in-game authored body');
     ok(paint[[1,2,3,4,5][i]]>0,slot+' real hit/field-sourced prop missing '+JSON.stringify(paint));
    }
    rows.push({pv,level,slot,cost,cd,loc,pinned,braced,hits,heals});
   }
   for(const [slot,inside,outside,x] of [['gale',44,47,487],['root',42,45,520],['beam',26,28,400]]){
    const samples=[];
    for(const dy of [inside,outside]){
     const [p,e,ex,ey]=start(true,1,slot,dy,x);
     p.buf[slot]=5;let pin=0;for(let f=0;f<155;f++){step();pin+=Number(e.pinUntil>G.frame);e.x=ex;e.y=ey;e.vx=e.vy=0;}
     samples.push([round(800-e.hp),pin]);
    }
    const j=slot==='root'?1:0;ok(samples[0][j]>0&&samples[1][j]===0,slot+' strict depth boundaries incorrect '+JSON.stringify(samples));
    rows.push({slot,samples});
   }
   const full=[];
   for(const y of [GT+1,GB-1]){
    const [p,e,ex]=start(true,1,'ult',0,516);e.y=y;p.buf.ult=5;
    for(let f=0;f<208;f++){step();e.x=ex;e.y=y;e.vx=e.vy=0;}
    full.push(round(800-e.hp));
   }
   ok(full[0]>0&&full[0]===full[1],'Ultimate did not really hit both front/back lanes '+full);rows.push({ultDepth:full});
   if(!base){
    const kit=CLASSES.biden.sk.map(x=>x[0]), B=BIDEN_ART;
    ok(kit.every(k=>CST.includes(k))&&HKK.includes('bd-art'),'Biden native poses/effects missing from guest wire format');
    const area=B.bridgeArea({x:400,y:376},true);ok(area.rx===60+PT.w*.4&&area.ry===27,'F display ellipse fails to represent hit math');
    CINE_PROFILE.biden=profile;
    for(const pv of [true,false])for(const slot of ['beam','ult']){
      const [p,e]=start(pv,1,slot),m=p.meter,h=e.hp,f=G.frame;p.buf[slot]=5;step();const cue=pvpCinematicView();
      ok(pv?cue?.slot===slot:!cue,slot+' incorrect presentation mode');
      if(cue){for(let i=0;i<16;i++)step();ok(p.meter===m&&e.hp===h&&G.frame===f,slot+' presentation advanced combat');}
    }
   }
   return {rows,bad};
  },base);
  assert.deepEqual(out.bad,[]);
  if(base){console.log(JSON.stringify(out.rows));return;}
  if(process.env.BIDEN_BASE)assert.deepEqual(out.rows,JSON.parse(fs.readFileSync(process.env.BIDEN_BASE,'utf8').trim().replace(/^\uFEFF/,'')),'original simulation changed');
  await p.waitForFunction(()=>Object.values(BIDEN_ART.images).every(i=>i.complete&&i.naturalWidth),{polling:40});
  assert.deepEqual(await p.evaluate(()=>Object.entries(BIDEN_ART.images).filter(([_,im])=>im!==BIDEN_ART.images.terminal&&(()=>{
    const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);
    return [[0,0],[c.width-1,0],[0,c.height-1],[c.width-1,c.height-1]].some(([x,y])=>g.getImageData(x,y,1,1).data[3]>13);
  })()).map(([k])=>k)),[],'sprite asset has an opaque padding corner');
  await visual(p);await bidenAudio(p);
  assert.deepEqual(errors,[]);
  console.log('PASS exact five-slot baseline traces (PvP I, PvE I/III), 3 inside/outside checks, full front/back U, frozen F/U clock');
  if(process.argv.includes('--online'))await net(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

async function visual(p){
 const d=process.env.BIDEN_SHOTS;if(d)fs.mkdirSync(d,{recursive:true});
 for(const [id,slot,age,kind] of [
  ['q-board','gale',10,'train'],['e-air','root',18,'lob'],['e-ice','root',43,'ice'],['r-coat','vac',15,'bd-art'],
  ['f-prepare','beam',12,'girder'],['f-strike','beam',34,'bd-art'],['u-first','ult',65,'hsr'],
  ['u-return','ult',114,'hsr'],['pvpf','beam',23,''],['pvpu','ult',60,'']
 ]){
  const rows=await p.evaluate((id,slot,age,kind)=>{
   toTitle();startTraining('biden',id.startsWith('pvp'));G.training.collapsed=true;
   const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
   Object.assign(p,{x:305,y,z:0,face:1,meter:slot==='ult'?ultCost(1,p):180,hp:65,maxHp:150});
   Object.assign(e,{x:600,y:GB-22,z:0,inv:0});
   const points=[[40,177],[860,178],[185,226],[388,384],[450,402]];
   function pix(){return points.map(([x,y])=>[...ctx.getImageData(Math.round(x*RS),Math.round(y*RS),1,1).data]);}
   G.shake=G.flash=0;render();const old=pix();
   p.buf[slot]=5;
   if(id==='u-first'||id==='u-return'){
    const dir=id==='u-first'?1:-1,at=()=>G.hk.find(o=>o.by===p&&o.kind==='hsr'&&o.a===dir&&o.x>=400&&o.x<=540);
    for(let i=0;i<180&&!at();i++)step();
   }else for(let i=0;i<age;i++)step();
   G.shake=G.flash=0;render();
   const present=!kind||G.hk.some(o=>o.by===p&&o.kind===kind),changes=pix().map((a,i)=>a.reduce((s,b,j)=>s+Math.abs(b-old[i][j]),0));
   const x=G.hk.find(o=>o.by===p&&o.kind==='hsr')?.x;
   let depth=[];
   if(Number.isFinite(x)){
    points.splice(0,points.length,...[GT+7,GB-7].flatMap(y=>[[x-104,y],[x+102,y],[x+140,y]]));
    const live=pix(),effects=G.hk;
    G.hk=G.hk.filter(o=>o.kind!=='hsr');render();
    depth=pix().map((a,i)=>a.reduce((s,v,j)=>s+Math.abs(v-live[i][j]),0));
    G.hk=effects;render();
   }
   return {present,changes,depth};
  },id,slot,age,kind);
  assert.ok(rows.present,id+' no real world animation event was emitted');
  if(id==='pvpf')assert.deepEqual(rows.changes.slice(0,2),[0,0],'F changed distant background/camera');
  if(id==='pvpu')assert.ok(rows.changes[0]>55,'U authored scene missing');
  if(id==='u-first'||id==='u-return'){
   assert.equal(rows.depth.length,6);
   assert.ok([0,1,3,4].every(i=>rows.depth[i]>14),id+' did not visibly reach all four live lane edges '+rows.depth);
   assert.deepEqual([rows.depth[2],rows.depth[5]],[0,0],id+' visible floor leaked outside collision width');
  }
  if(d)await p.screenshot({path:path.join(d,id+'.png')});
 }
}
async function bidenAudio(p){
 await p.keyboard.press('Enter');
 const rows=await p.evaluate(async()=>{
  await AC.resume();const a=AC.createAnalyser(),buf=new Float32Array(a.fftSize),quiet=AC.createGain();quiet.gain.value=0;
  master.connect(a);a.connect(quiet).connect(AC.destination);
  const peaks=[];await new Promise(r=>setTimeout(r,160));resetSfx();
  for(const id of ['bd-staff-light','bd-staff-heavy','bd-doors','bd-clack','bd-toss','bd-frost','bd-cover','bd-bolt','bd-rail0','bd-rail1','beam','ult']){
   if(id==='beam'||id==='ult')BIDEN_ART.cinema.sound({slot:id});else sfx(id);
   let max=0;for(let i=0;i<8;i++){await new Promise(r=>setTimeout(r,35));a.getFloatTimeDomainData(buf);max=Math.max(max,...buf.map(Math.abs));}peaks.push([id,max]);
   await new Promise(r=>setTimeout(r,430));
  }
  master.disconnect(a);a.disconnect();quiet.disconnect();return peaks;
 });
 assert.ok(rows.every(([,v])=>v>.0005),JSON.stringify(rows));
 console.log('PASS 12 authored audio signals '+JSON.stringify(rows));
}
async function localOnly(p){
 await p.setRequestInterception(true);p.on('request',r=>(r.url().startsWith('http://127.0.0.1:')||r.url().startsWith('data:'))?r.continue():r.abort());
 await p.evaluateOnNewDocument(()=>{
   const WS=WebSocket,PC=RTCPeerConnection,F=fetch;
   window.WebSocket=class extends WS{constructor(u,...a){if(new URL(u).hostname!=='127.0.0.1')throw Error('QA outbound WS blocked');super(u,...a);}};
   window.RTCPeerConnection=class extends PC{constructor(c){super({...c,iceServers:[]});}};
   window.fetch=(input,...a)=>{if(new URL(typeof input==='string'?input:input.url,location.href).hostname!=='127.0.0.1')return Promise.reject(Error('QA outbound fetch blocked'));return F(input,...a);};
 });
}
async function net(b){
 const h=await(await b.createBrowserContext()).newPage(),g=await(await b.createBrowserContext()).newPage(),errors=[];
 for(const p of [h,g]){tap(p,errors);await localOnly(p);await p.goto(url);await p.keyboard.press('Enter');}
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:15000});
 await g.evaluate(()=>{MYLINE=['biden'];sendLine();});
 await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,850));await h.evaluate(()=>startRoom());
 for(const p of [h,g])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='biden',{timeout:16000});
 for(const [slot,cast,evt,w,hits] of [
  ['gale','bdtrain','train',492,true],['root','bdcone','ice',520,false],['vac','bdagain','bd-art',490,false],
  ['beam','bdbridge','girder',400,true],['ult',null,'hsr',510,true]
 ]){
   // The old rail car owns the rider until reaching the wall; don't relocate
   // the next test fixture until that real Q is finished.
   await h.waitForFunction(()=>G.frame>=(G.cineNext||0)&&!G.hk.some(o=>o.kind==='train'&&o.by===G.players[1]),{timeout:9000});
   await h.evaluate((slot,w)=>{
     const [e,p]=G.players,y=(GT+GB)/2;
     Object.assign(e,{x:w,y:slot==='ult'?GB-5:y,z:0,face:-1,inv:0,state:'idle',hp:666,maxHp:666,vx:0,vy:0,hardStun:0,stun:0,ncombo:0});
     Object.assign(p,{x:320,y,z:0,face:1,inv:0,state:'idle',hp:65,maxHp:150,meter:slot==='ult'?ultCost(1,p):178,vx:0,vy:0});
   },slot,w);
   await g.waitForFunction(()=>G.players[0].hp===666);await g.keyboard.press({gale:'q',root:'e',vac:'r',beam:'f',ult:'i'}[slot]);
   if(slot==='beam'||slot==='ult'){
      for(const p of [h,g])await p.waitForFunction(s=>pvpCinematicView()?.slot===s&&pvpCinematicView()?.player===1,{timeout:8000},slot);
      const state=await h.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter,pvpCinematicView().id]);
      await new Promise(r=>setTimeout(r,105));assert.deepEqual(await h.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter,pvpCinematicView()?.id]),state);
      assert.equal(await g.evaluate(()=>pvpCinematicView()?.id),state[4]);
   }
   if(cast)await g.waitForFunction(s=>G.players[1].cast===s,{timeout:9500,polling:'raf'},cast);
   await g.waitForFunction(k=>G.hk.some(o=>o.by?.cls==='biden'&&o.kind===k),{timeout:9500},evt).catch(async err=>{
    const status=await Promise.all([h,g].map(p=>p.evaluate(()=>({frame:G.frame,skills:G.players[1].cds,state:G.players[1].state,x:G.players[1].x,face:G.players[1].face,
      train:HKK.indexOf('train'),effects:G.hk.filter(o=>o.by?.cls==='biden').map(o=>[o.kind,o.r,o.x,o.y,o.a])}))));
    throw Error(slot+' missing guest event '+evt+' '+JSON.stringify(status),{cause:err});
   });
   if(hits){await g.waitForFunction(()=>G.players[0].hp<666,{timeout:10000});const v=await h.evaluate(()=>+G.players[0].hp.toFixed(1));await g.waitForFunction(v=>+G.players[0].hp.toFixed(1)===v,{timeout:4000},v);}
   if(slot==='root')await g.waitForFunction(()=>G.hk.some(o=>o.by?.cls==='biden'&&o.kind==='bd-art'&&o.r===2),{timeout:8500});
   await new Promise(r=>setTimeout(r,480));
 }
 assert.deepEqual(errors,[]);console.log('PASS real host and remote guest casts, F/U same freeze IDs and damage, and E contact effect');
}
