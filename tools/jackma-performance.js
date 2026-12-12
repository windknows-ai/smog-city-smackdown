'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:52145/',base=process.argv.find(a=>a.startsWith('--base='))?.slice(7),shots=process.env.JACKMA_SHOTS;
const slots=['gale','root','vac','beam','ult'];
function watch(p,errs){p.on('pageerror',e=>errs.push(e.message));p.on('console',e=>{if(e.text().includes('Cinematic artwork skipped'))errs.push(e.text());});}
async function save(p,n){if(shots){fs.mkdirSync(shots,{recursive:true});fs.writeFileSync(path.join(shots,n+'.png'),Buffer.from(await p.evaluate(()=>cv.toDataURL().split(',')[1]),'base64'));}}
(async()=>{
 const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--autoplay-policy=no-user-gesture-required']});
 try{
  const errors=[];
  const open=async u=>{
   const p=await b.newPage();watch(p,errors);await p.setViewport({width:1200,height:675});
   await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.606;});
   await p.goto(u,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>SPR.jackma,{polling:50});
   await p.evaluate(()=>{window.jmFix=(slot,pvp=false,lv=1)=>{
    toTitle();startTraining('jackma',pvp);
    Object.assign(G.training,{level:lv,sparring:false,collapsed:true,noCooldown:false,invincible:false,unlimitedEnergy:false,freeEnergy:false});
    G.truck=null;G.truckT=99999;if(G.pvp)G.pvp.chaos=false;
    const [p]=G.players,e=G.training.target,y=(GT+GB)/2;
    Object.assign(p,{x:282,y,z:0,face:1,hp:150,maxHp:220,inv:0,state:'idle',vx:0,vy:0,meter:slot==='ult'?ultCost(1,p):175});
    Object.assign(e,{x:slot==='gale'?529:slot==='root'?363:slot==='vac'?319:slot==='ult'?490:532,y:slot==='beam'?y+63:y,
      z:0,face:-1,hp:1000,maxHp:1000,inv:0,state:e.isP?'idle':'move',t:0,stun:0,rooted:0,hardStun:0,shield:0,meter:80});
    for(const k of ACTS){devRelease(DEV.solo,k);delete DEV.solo.pressed[k];}
    if(slot)p.buf[slot]=5;return {p,e,y};
   };});
   return p;
  };
  const p=await open(url);await p.waitForFunction(()=>JM_ART.loaded(),{polling:55});
  const neutral=page=>page.evaluate(()=>{
   const old=CINE_PROFILE.jackma,R=x=>Math.round((x||0)*1000)/1000,rows=[];
   delete CINE_PROFILE.jackma;
   try{for(const [pvp,lv] of [[false,1],[false,2],[false,3],[true,1]])for(const k of ['gale','root','vac','beam','ult']){
    const {p,e}=jmFix(k,pvp,lv),damage=[],fxs=new Map(),pick=new Map(),start=p.meter,stats={};
    for(let n=0;n<315;n++){
     if(k==='gale'&&n===48){p.x-=40;p.buf.gale=5;}
     if(k==='vac'&&(n===25||n===52)){p.inv=0;hurtPlayer(p,15,-1,false,'steel',e);stats.absorb=R(p.escD);}
     const hp=e.hp;step();
     if(!pvp&&G.cine)throw Error('PvE introduced an F/U hold');
     if(e.hp!==hp)damage.push([n,R(hp-e.hp)]);
     for(const o of G.hk)if(o.by===p&&['parcel','cart','escrow','cave','bigbox'].includes(o.kind)){
      if(!fxs.has(o))fxs.set(o,[o.kind,n,o.life,o.x,o.y,0]);
      if(o.kind==='cart')fxs.get(o)[5]=o.load.length;
     }
     for(const o of G.pickups)if(!pick.has(o))pick.set(o,[n,o.x,o.y]);
    }
    rows.push({pvp,lv,k,damage,fxs:[...fxs.values()],loot:[...pick.values()],e: [R(e.x),R(e.y),R(e.hp)],
      p:[R(p.x),R(p.y),R(p.hp),R(start-p.meter),p.sigN,R(p.escD)],stats});
   }}finally{if(old)CINE_PROFILE.jackma=old;}
   return {rows,ids:CST.slice(),kinds:HKK.slice()};
  });
  const newKit=await neutral(p);
  for(const k of slots)assert.ok(newKit.rows.filter(r=>r.k===k).every(r=>r.fxs.length===1),k+' neutral case never used the native mechanic');
  for(const k of ['gale','root','beam','ult'])assert.ok(newKit.rows.filter(r=>r.k===k&&r.lv===1).every(r=>r.damage.length>0),k+' neutral case showed no damage');
  assert.ok(newKit.rows.filter(r=>r.k==='vac').every(r=>r.stats.absorb>0));
  if(base){
   const v=await open(base),old=await neutral(v);await v.close();
   assert.deepEqual(newKit.rows,old.rows,'neutral launch/motion/load/damage/calculation changed');
   assert.deepEqual(newKit.ids.slice(0,old.ids.length),old.ids);assert.deepEqual(newKit.kinds.slice(0,old.kinds.length),old.kinds);
   console.log('PASS '+newKit.rows.length+' exact neutral native PvE/PvP cases and previously released wire ids');
  }
  const logic=await p.evaluate(()=>{
   const old=CINE_PROFILE.jackma,M={};delete CINE_PROFILE.jackma;
   try{
    const k=JM_ART.K;
    for(const label of ['neutral','timed','early','late','depth-edge','PvE']) {
     const {p,e,y}=jmFix(null,label!=='PvE',1);
     e.x=p.x+79;e.y=label==='depth-edge'?y+40:y;
     if(label==='early'){e.buf.parry=5;for(let j=0;j<13;j++)step();}
     if(label==='timed')e.buf.parry=5;
     if(label==='PvE'){e.state='cast';e.cast='parry';e.t=8;}
     p.buf.root=5;
     let seen=false,loaded=false,marks=0,point=null,didRecheck=false;
     const seenFx=new Set();let first=null;
     for(let i=0;i<110;i++){
      if(label==='late'&&p.state==='cast'&&p.t===5&&!seen){e.buf.parry=5;seen=true;}
      step();
      const cart=G.hk.find(o=>o.kind==='cart');
      for(const o of G.hk)if(!seenFx.has(o)&&o.kind==='jm-exchange'&&o.a===k.refuse){
       seenFx.add(o);marks++;point=[o.x,o.y];first=[e.inv,e.meter,e.state,e.cast,e.t,G.hitstop];
      }
      if(cart){loaded||=cart.load.includes(e);
       if(label==='timed'&&marks&&!didRecheck){
        // Deliberate repeat intersection after the successful parry, without
        // native invulnerability; this same cart cannot grab that defender.
        for(let j=0;j<8;j++)step();
        e.state='idle';e.inv=0;e.x=cart.x+18;e.y=cart.y;didRecheck=true;
       }
      }
     }
     M[label]={loaded,marks,point,first,hp:e.hp};
    }
    for(const late of [false,true]){
     const {p,e}=jmFix('gale',false,1);
     const parcel=()=>G.hk.find(o=>o.kind==='parcel');
     let anchor=null;const count=late?46:17;for(let n=0;n<count;n++)step();
     anchor=parcel()?{x:parcel().x,t:parcel().t,ready:parcel().r}:null;
     p.buf.gale=5;for(let n=0;n<7;n++)step();
     const used=G.hk.some(o=>o.kind==='jm-exchange'&&o.a===k.sign);
     M[late?'landed':'inflight']={anchor,x:p.x,reclaimed:!parcel(),used,hp:e.hp};
    }
    {
     const {p,e,y}=jmFix('beam',false,1);e.x=p.x+180+171;e.y=GB-9;
     let start=null,o;
     for(let i=0;i<57;i++){
      step();o=G.hk.find(x=>x.kind==='cave')||o;
      if(o&&start===null)start=[o.x,o.y,e.x,e.y];
     }
     const pulled=[e.x,e.y,e.hp,e.z,o?.tgs?.includes(e)];
     for(let i=0;i<35;i++)step();
     M.gate=[start,pulled,e.hp,e.z];
    }
    {
     const {p,e}=jmFix('ult',false,1);
     let o;for(let i=0;i<100&&!o;i++){step();o=G.hk.find(x=>x.kind==='bigbox');}
     const original=[o.x,o.y,o.life];
     e.x=o.x+93;e.y=o.y+18;e.z=0;
     while(o.t<o.life)step();
     const d=G.hk.find(q=>q.kind==='jm-exchange'&&q.a===k.delivered),r=G.hk.find(q=>q.kind==='jm-exchange'&&q.a===k.reward);
     M.auction={original,land:[d?.x,d?.y],reward:[r?.x,r?.y,r?.r],hp:e.hp,pick:G.pickups.map(x=>[x.x,x.y])};
    }
    {
     const {p,e}=jmFix(null,false,1);p.cds.gale=100;p.meter=15;
     for(let i=0;i<11;i++)hkHit(p,e,{id:'L1',dmg:1,kb:0,stun:1,hs:0,shake:0});
     M.passive=[p.sigN,p.cds.gale,p.meter,G.hk.some(o=>o.kind==='jm-exchange'&&o.a===k.sale)];
    }
   }finally{CINE_PROFILE.jackma=old;}
   return M;
  });
  for(const k of ['neutral','early','late','PvE'])assert.ok(logic[k].loaded&&logic[k].marks===0&&logic[k].hp<1000,JSON.stringify(logic[k]));
  assert.equal(logic.timed.loaded,false);assert.equal(logic.timed.marks,1);assert.equal(logic.timed.hp,1000);
  assert.ok(logic.timed.first[0]>0&&logic.timed.first[1]>80&&logic.timed.first[3]==='parry'&&logic.timed.first[4]===32);
  assert.deepEqual([logic['depth-edge'].loaded,logic['depth-edge'].marks,logic['depth-edge'].hp],[false,0,1000]);
  for(const [k,shouldLand] of [['landed',true],['inflight',false]]){
   const a=logic[k];assert.ok(a.used&&a.reclaimed&&a.anchor.ready>0,JSON.stringify(a));
   assert.equal(a.anchor.t>=24,shouldLand);assert.ok(Math.abs(a.x-a.anchor.x)<1);
   assert.equal(a.hp<1000,shouldLand);
  }
  assert.ok(logic.gate[1][4]&&logic.gate[1][1]<logic.gate[0][3]-35&&logic.gate[1][2]===1000&&logic.gate[2]<1000);
  assert.equal(logic.auction.original[2],24);assert.deepEqual(logic.auction.reward,logic.auction.original.slice(0,2).concat(1));
  assert.ok(logic.auction.land[0]>logic.auction.original[0]+80&&logic.auction.hp<1000);
  assert.ok(logic.passive[0]===11&&logic.passive[1]===34&&logic.passive[2]>=26&&logic.passive[3],JSON.stringify(logic.passive));
  assert.ok(await p.evaluate(()=>I18N.s[PVP_SKILL_COPY.jmcart].includes('招架')));
  console.log('PASS timed-only native parry/refusal once, neutral/early/late/PvE/depth, Q moving vs landed signature, true gate pull/payout split, passive hit milestone');
  const views=await p.evaluate(()=>{
   const evidence=[];
   for(const slot of ['beam','ult']){
    const {p,e}=jmFix(slot,true),state=()=>[G.frame,G.pvp.time,p.meter,e.hp,pst(p).casts[slot==='beam'?3:4]];
    const start=state();step();const cue=pvpCinematicView();for(let n=0;n<28;n++)step();
    const frozen=state(),draw=slot==='beam'?CINE_F_LOCAL.jackma:CINE_ART.jackma;
    if(slot==='beam')CINE_F_LOCAL.jackma=()=>{};else CINE_ART.jackma=()=>{};
    render();const A=ctx.getImageData(0,0,cv.width,cv.height).data;
    if(slot==='beam'){
     CINE_F_LOCAL.jackma=draw;
     // Isolate the locked local pass. A second whole world repaint can
     // differ by a UI antialias pixel outside the cue, independently.
     ctx.save();ctx.setTransform(RS,0,0,RS,0,0);drawPvpCinematic(true,pvpCinematicView());ctx.restore();
    }else{CINE_ART.jackma=draw;render();}
    const B=ctx.getImageData(0,0,cv.width,cv.height).data;
    let all=0,far=0;
    for(let y=0;y<cv.height;y+=3)for(let x=0;x<cv.width;x+=3){
     const i=(y*cv.width+x)*4;if(A[i]===B[i]&&A[i+1]===B[i+1]&&A[i+2]===B[i+2])continue;all++;
     if(x<(p.x-208)*RS-2||x>(p.x+208)*RS+2||y<(p.y-184)*RS-2||y>(p.y+106)*RS+2)far++;
    }
    while(G.cine)step();
    evidence.push({slot,start,frozen,end:state(),len:cue.duration,all,far});
   }return evidence;
  });
  for(const d of views){
   assert.equal(d.len,d.slot==='beam'?75:106);assert.deepEqual(d.start,d.frozen);assert.equal(d.end[0],d.start[0]+1);
   assert.equal(d.end[4],1);assert.ok(d.slot==='beam'? d.far===0&&d.all>43 : d.far>10000&&d.all>20000,JSON.stringify(d));
  }
  const assets=await p.evaluate(()=>{
   const R=[],factor=()=>{const m=ctx.getTransform();return Math.abs(m.a||m.b)/RS;};
   for(const [slot,t] of [['gale',13],['root',12],['vac',9],['beam',17],['ult',67]]){
    jmFix(slot,false,3);for(let i=0;i<t;i++)step();const orig=ctx.drawImage,seq=[];
    ctx.drawImage=function(im,...q){
     if(im?.src?.includes('/fx/jackma-'))seq.push(['art',im.src.split('/').at(-1),q[0],q[1],q[2],q[3],q[6],q[7],factor()]);
     return orig.call(this,im,...q);
    };
    const hud=drawPlayerTag;drawPlayerTag=(q,b)=>{seq.push(['hud',q.idx]);hud(q,b);};
    try{G.flash=G.shake=0;render();}finally{ctx.drawImage=orig;drawPlayerTag=hud;}
    R.push([slot,seq]);
   }return R;
  });
  for(const [slot,seq] of assets){
   const art=seq.filter(s=>s[0]==='art');assert.ok(art.length>0,slot+' uses no authored art');
   assert.ok(art.every(s=>Math.abs(s[4]/s[5]-s[6]/s[7])<.0017),slot+' stretched a prop');
   assert.ok(seq.findIndex(s=>s[0]==='hud')>seq.findLastIndex(s=>s[0]==='art'),slot+' painted on top of HUD');
  }
  const carts=assets.find(row=>row[0]==='root')[1].filter(d=>d[0]==='art'&&d[2]>=512&&d[3]>=270);
  assert.ok(carts.some(c=>Math.abs(c[6]-80)<.003),'native rendered cart width needs to match 80×80 capture');
  console.log('PASS exact F clip/one resume, independent full U film; native material aspect, authored layers below HUD, true 80 px cart');
  if(shots)for(const [slot,n,v] of [['gale',15,false],['root',25,false],['vac',13,false],['beam',52,false],['ult',69,false],['beam',34,true],['ult',67,true]]){
   await p.evaluate(([k,n,v])=>{const {p,e}=jmFix(k,v,3);if(k==='root'){e.x=p.x+65;e.y=p.y;}
    for(let i=0;i<n;i++)step();G.flash=G.shake=0;render();},[slot,n,v]);
   await save(p,(v?'film-':'world-')+slot);
  }
  assert.deepEqual(errors,[]);await p.close();
  if(process.argv.includes('--online'))await online(b);
  if(process.argv.includes('--audio'))await audio(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

async function online(b){
 const a=await b.createBrowserContext(),d=await b.createBrowserContext(),host=await a.newPage(),guest=await d.newPage(),errors=[];
 for(const p of [host,guest]){
  watch(p,errors);await p.setViewport({width:1200,height:675});
  if(process.env.JM_RELAY)await p.evaluateOnNewDocument(local=>{
   const WS=WebSocket,F=fetch,RTC=RTCPeerConnection;
   window.WebSocket=class extends WS{constructor(input,...a){const u=new URL(input);if(u.hostname==='smog-city-relay.smogcity.workers.dev')input=local.replace(/^http/,'ws')+u.pathname.slice(1)+u.search;else if(u.hostname!=='127.0.0.1')throw Error('non-local socket blocked');super(input,...a);}};
   window.fetch=(input,...a)=>{const u=new URL(typeof input==='string'?input:input.url,location.href);if(u.hostname==='smog-city-relay.smogcity.workers.dev'&&u.pathname==='/turn')return F(local+'turn',...a);if(u.hostname!=='127.0.0.1')return Promise.reject(Error('non-local fetch blocked'));return F(input,...a);};
   window.RTCPeerConnection=class extends RTC{constructor(q){super({...q,iceServers:[]});}};
  },process.env.JM_RELAY);
  await p.goto(url,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>JM_ART.loaded(),{polling:55});
  await p.evaluate(()=>{
   window.jmMovies={};
   const F=CINE_F_LOCAL.jackma,U=CINE_ART.jackma,get=c=>window.jmMovies[c.id]||={f:0,u:0,s:0,k:0};
   const draw=(p,c,g)=>{const q=get(c);q.u++;q.k=c.progress;U(p,c,g);};draw.sound=(c,p)=>{get(c).s++;U.sound(c,p);};
   CINE_ART.jackma=draw;CINE_F_LOCAL.jackma=(p,c,g)=>{const q=get(c);q.f++;q.k=c.progress;F(p,c,g);};
  });
 }
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>NET.hostPeer,{timeout:16000});
 await guest.evaluate(()=>{MYLINE=['jackma'];sendLine();});
 await host.evaluate(()=>{MYLINE=['jackma'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;RULES.time=180;syncPVP();});
 await new Promise(r=>setTimeout(r,730));await host.evaluate(()=>startRoom());
 for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='jackma',{timeout:17000});
 await host.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:5500});
 const info=async k=>host.evaluate(k=>{
  const [e,p]=G.players,y=(GT+GB)/2;G.hk=[];G.truck=null;G.pvp.chaos=false;
  Object.assign(e,{x:k==='gale'?345:k==='root'?495:k==='vac'?560:k==='beam'?414:438,y,z:0,face:1,vx:0,vy:0,vz:0,
   hp:810,maxHp:810,state:'idle',t:0,inv:0,stun:0,hardStun:0,guard:0,escT:0});
  Object.assign(p,{x:602,y,face:-1,z:0,vx:0,vy:0,vz:0,hp:650,maxHp:700,state:'idle',t:0,inv:0,stun:0,hardStun:0,
   guard:0,escT:0,meter:k==='ult'?ultCost(1,p):175});
 },k);
 const debug=async name=>host.evaluate(note=>({note,actors:G.players.map(p=>[p.idx,p.state,p.cast,p.x,p.y,p.t,p.hp,p.inp?.held]),fx:G.hk.map(o=>[o.kind,o.t,o.a,o.b,o.r,o.x,o.tgs?.map(q=>q.idx)])}),name);
 try{
  for(const slot of slots){
   const cinema=slot==='beam'||slot==='ult';
   if(cinema)await host.waitForFunction(()=>G.frame>=(G.cineNext||0),{timeout:11000});
   await info(slot);
   await guest.keyboard.press({gale:'q',root:'e',vac:'r',beam:'f',ult:'i'}[slot]);let cue=0;
   if(cinema){
    for(const p of [host,guest])await p.waitForFunction(k=>pvpCinematicView()?.slot===k&&pvpCinematicView()?.player===1,{timeout:8000},slot);
    const snap=p=>p.evaluate(()=>[pvpCinematicView()?.id,G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter]);
    const H=await snap(host),G=await snap(guest);cue=H[0];assert.equal(G[0],cue);
    await new Promise(r=>setTimeout(r,115));assert.deepEqual(await snap(host),H);assert.deepEqual(await snap(guest),G);
   }
   if(slot==='gale'){
    await guest.waitForFunction(()=>G.players[1].state==='idle'&&G.hk.some(o=>o.kind==='parcel'&&o.by?.idx===1&&o.r>0),{timeout:5700});
    await guest.keyboard.press('q');
   }
   if(slot==='vac'){
    await host.waitForFunction(()=>G.players[1]?.escT>G.frame,{timeout:5500});
    await host.keyboard.press('j');
    await guest.waitForFunction(()=>G.hk.some(o=>o.kind==='jm-exchange'&&o.a===JM_ART.K.deposit&&o.by?.idx===1&&o.r>0),{timeout:4600});
   }
   if(slot==='ult'){
    await host.waitForFunction(()=>G.hk.some(o=>o.kind==='bigbox'&&o.by?.idx===1),{timeout:9500});
    await host.evaluate(()=>{G.players[0].x=491;G.players[0].y+=31;});
   }
   await guest.waitForFunction(k=>{
    const [e,p]=G.players,L=G.hk,A=JM_ART.K;
    if(pvpCinematicView())return false;
    if(k==='gale')return p.x<550&&L.some(o=>o.kind==='jm-exchange'&&o.by===p&&o.a===A.sign)&&!L.some(o=>o.kind==='parcel'&&o.by===p);
    if(k==='root')return e.hp<810&&L.some(o=>o.kind==='jm-exchange'&&o.a===A.checkout&&o.by===p&&o.r===1);
    if(k==='vac')return p.hp>=650&&L.some(o=>o.kind==='jm-exchange'&&o.a===A.refund&&o.by===p&&o.r>0);
    if(k==='beam')return e.hp<810&&L.some(o=>o.kind==='jm-exchange'&&o.a===A.dispatch&&o.by===p&&o.r===1);
    return e.hp<810&&L.some(o=>o.kind==='jm-exchange'&&o.a===A.reward&&o.by===p&&o.x===438)
      &&L.some(o=>o.kind==='jm-exchange'&&o.a===A.delivered&&o.by===p&&Math.abs(o.x-438)<1);
   },{timeout:11000},slot).catch(async e=>{throw Error(e.message+' '+JSON.stringify(await debug(slot)));});
   if(slot==='vac')assert.ok(await host.evaluate(()=>G.players[1].hp>650),'real sub-HP refund must not be lost behind display rounding');
   if(cinema)for(const p of [host,guest]){
    const o=await p.evaluate(id=>window.jmMovies[id],cue);
    assert.ok(o?.s===1&&o.k>.62&&(slot==='beam'?o.f>7&&o.u===0:o.u>7&&o.f===0));
   }
   await save(guest,'online-'+slot);
   assert.equal(await host.evaluate(k=>pst(G.players[1]).casts[['gale','root','vac','beam','ult'].indexOf(k)],slot),1);
   console.log('PASS true online guest '+slot+(slot==='root'?': actual loaded checkout':slot==='ult'?': opening-locked impact and original paypoint':slot==='vac'?': real host basic held and later actual refund':''));
  }
  for(const atk of [1,0]){
   const df=1-atk;await host.evaluate(atk=>{
    const q=G.players[atk],r=G.players[1-atk],y=(GT+GB)/2;
    G.hk=[];G.hitstop=0;G.pvp.chaos=false;
    Object.assign(q,{x:atk?610:350,y,face:atk?-1:1,hp:700,maxHp:700,z:0,state:'idle',t:0,inv:0,vx:0,vy:0,vz:0,escT:0,meter:95,hardStun:0,stun:0});
    Object.assign(r,{x:atk?475:485,y,face:atk?1:-1,hp:760,maxHp:760,z:0,state:'idle',t:0,inv:0,vx:0,vy:0,vz:0,escT:0,meter:30,hardStun:0,stun:0});
    q.cds.root=0;
   },atk);
   await (atk?guest:host).keyboard.press('e');
   // A real native O press from the defender's own browser. x135 gives ~12
   // live frames until first intersection; start the normal 6–15f window.
   await (df?guest:host).waitForFunction(i=>G.players[i]?.cast==='jmcart'&&G.players[i]?.t>=1,{timeout:4000},atk);
   await (df?guest:host).keyboard.press('o');
   await Promise.all([host,guest].map(page=>page.waitForFunction(([i,j])=>G.hk.some(o=>o.kind==='jm-exchange'&&o.a===JM_ART.K.refuse&&o.by?.idx===i&&o.tg?.idx===j),
    {timeout:5000},[atk,df]))).catch(async e=>{throw Error(e.message+' '+JSON.stringify(await debug('parry '+atk)));});
   await host.waitForFunction(()=>!G.hk.some(o=>o.kind==='cart'),{timeout:6500});
   assert.deepEqual(await host.evaluate(i=>[G.players[i].hp,G.players[i].meter>30],df),[760,true]);
   console.log('PASS actual online timed Parry: P'+(df+1)+' refused P'+(atk+1)+' cart once, no checkout damage');
  }
 }finally{await a.close();await d.close();}
 assert.deepEqual(errors,[]);
}
async function audio(b){
 const p=await b.newPage();await p.goto(url,{waitUntil:'domcontentloaded'});
 const values=await p.evaluate(async()=>{
  initAudio();await AC.resume();const a=AC.createAnalyser();a.fftSize=1024;master.connect(a);const d=new Float32Array(a.fftSize);
  const read=()=>{a.getFloatTimeDomainData(d);return Math.sqrt(d.reduce((s,v)=>s+v*v,0)/d.length);},delay=t=>new Promise(r=>setTimeout(r,t)),rows=[];
  for(const k of ['beam','ult','jm-sign','jm-cart','jm-deposit']){
   await delay(700);if(k.startsWith('jm-'))sfx(k);else CINE_ART.jackma.sound({slot:k});
   const xs=[];for(let i=0;i<16;i++){await delay(55);xs.push(read());}
   rows.push([k,+Math.max(...xs).toFixed(5),+Math.max(...xs.slice(12)).toFixed(5)]);
  }return rows;
 });await p.close();
 assert.ok(values.every(v=>v[1]>.002));assert.ok(values[1][2]>values[0][2]);console.log('PASS actual WebAudio signal '+JSON.stringify(values));
}
