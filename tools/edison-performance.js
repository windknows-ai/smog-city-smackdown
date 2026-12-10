'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:52143/',base=process.argv.find(a=>a.startsWith('--base='))?.slice(7),shots=process.env.EDISON_SHOTS;
const slots=['gale','root','vac','beam','ult'];
const save=async(p,n)=>{if(shots){fs.mkdirSync(shots,{recursive:true});fs.writeFileSync(path.join(shots,n+'.png'),Buffer.from(await p.evaluate(()=>cv.toDataURL().split(',')[1]),'base64'));}};
function watch(p,errors){p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.text().includes('Cinematic artwork skipped'))errors.push(e.text());});}
(async()=>{
 const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--autoplay-policy=no-user-gesture-required']});
 try{
  const errs=[];
  const open=async u=>{
   const p=await b.newPage();watch(p,errs);await p.setViewport({width:1200,height:675});
   await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.606;});
   await p.goto(u,{waitUntil:'load'});
   await p.waitForFunction(()=>SPR.edison&&ED_ART.artLoaded(),{polling:50});
   await p.evaluate(()=>{window.edFix=(slot,pvp=false,lv=1)=>{
    toTitle();startTraining('edison',pvp);Object.assign(G.training,{level:lv,sparring:false,collapsed:true,noCooldown:false,invincible:false,unlimitedEnergy:false,freeEnergy:false});
    G.truck=null;G.truckT=999999;if(G.pvp)G.pvp.chaos=false;
    const [p]=G.players,e=G.training.target,y=(GT+GB)/2;
    Object.assign(p,{x:293,y,z:0,face:1,hp:200,maxHp:200,inv:0,state:'idle',vx:0,vy:0,meter:slot==='ult'?ultCost(1,p):180});
    Object.assign(e,{x:slot==='gale'?371:slot==='vac'?403:slot==='ult'?484:493,y,z:0,face:-1,hp:1000,maxHp:1000,inv:0,
      state:e.isP?'idle':'move',t:0,stun:0,rooted:0,hardStun:0,shield:0});
    for(const k of ['up','down','left','right','heavy','light','gale','root','vac','beam','ult']){devRelease(DEV.solo,k);delete DEV.solo.pressed[k];}
    if(slot)p.buf[slot]=5;
    return {p,e,y};
   };});
   return p;
  };
  const p=await open(url);await p.waitForFunction(()=>ED_ART.artLoaded(),{polling:50});
  const neutral=page=>page.evaluate(()=>{
   const old=CINE_PROFILE.edison,R=x=>Math.round((x||0)*1000)/1000,ret=[];
   delete CINE_PROFILE.edison;
   try{
    for(const [pvp,lv] of [[false,1],[false,2],[false,3],[true,1]])for(const k of ['gale','root','vac','beam','ult']){
     const {p,e}=edFix(k,pvp,lv),events=[],trials=new Map(),start=p.meter,measure={};
     for(let n=0;n<230;n++){
      if(k==='gale'&&n===23){p.x+=73;p.buf.gale=5;}
      if(k==='vac'&&n===29){p.inv=0;hurtPlayer(p,16,-1,false,'steel',e);measure.toOwner=R(p.hp);}
      if(k==='ult'&&n===110)p.buf.light=5;
      const hp=e.hp;step();if(!pvp&&G.cine)throw Error('PvE introduced an F/U hold');
      if(e.hp!==hp)events.push([n,R(hp-e.hp)]);
      for(const o of G.hk)if(o.by===p&&(o.kind==='lob'||o.kind==='ed-lob')&&!trials.has(o)){
        trials.set(o,[n,R(o.a),R(o.y),o.life]);
      }
      if(k==='root'&&e.blindT)measure.blind=Math.max(measure.blind||0,e.blindT-G.frame);
      if(k==='vac'&&n===52){measure.cd=p.cds.vac;measure.grid=G.hk.some(o=>o.kind==='grid');}
      if(k==='ult'&&n===129)measure.light=p.lightT-G.frame;
     }
     ret.push({pvp,lv,k,events,trials:[...trials.values()],hp:R(e.hp),pHp:R(p.hp),x:R(p.x),y:R(p.y),meter:R(start-p.meter),sweat:p.sweat,measure});
    }
   }finally{if(old)CINE_PROFILE.edison=old;}
   return {ret,ids:CST.slice(),kinds:HKK.slice()};
  });
  const now=await neutral(p);
  assert.ok(now.ret.filter(r=>r.k==='vac').every(r=>r.measure.grid&&r.measure.cd>0));
  assert.ok(now.ret.filter(r=>r.k==='root').every(r=>r.trials.length===1&&r.events.length>0));
  assert.ok(now.ret.filter(r=>r.k==='beam').every(r=>r.trials.length===4+r.lv*2&&r.events.length>0));
  assert.ok(now.ret.filter(r=>r.k==='ult').every(r=>r.measure.light>0&&r.events.length>0));
  if(base){
   const v=await open(base),pre=await neutral(v);await v.close();
   assert.deepEqual(now.ret,pre.ret,'native neutral mechanics/damage/lottery timing changed');
   assert.deepEqual(now.kinds.slice(0,pre.kinds.length),pre.kinds);
   assert.deepEqual(now.ids.slice(0,pre.ids.length),pre.ids);
   console.log('PASS '+now.ret.length+' exact neutral before/after scenarios, original casts and every released wire index');
  }
  const details=await p.evaluate(()=>{
   const profile=CINE_PROFILE.edison,normalRnd=Math.random,res={};delete CINE_PROFILE.edison;
   try{
    const F=(heavy,face,rank,x=293,target=null,release=false,seed=.606)=>{
      Math.random=()=>seed;
      const {p,e}=edFix('beam',false,rank);
      p.x=x;p.face=face;if(target!==null)e.x=target;
      const M=new Map(),landings=new Set();let attack=false,pressed=false,empty=null,applied=[];
      for(let i=0;i<106;i++){
       if(heavy&&p.state==='cast'&&p.t===1&&!pressed){pressed=true;devPress(DEV.solo,'heavy');}
       if(release&&p.state==='cast'&&p.t===4)devRelease(DEV.solo,'heavy');
       const hp=e.hp;step();attack||=p.state==='atk'||p.state==='charge';
       if(p.state==='cast'&&p.t===6)empty=p.buf.heavy;
       for(const o of G.hk)if(o.kind==='ed-lob'&&o.r&&!M.has(o))M.set(o,[o.r,o.a,o.y,o.life,i]);
       for(const o of G.hk)if(o.kind==='ed-craft'&&[ED_ART.K.fired,ED_ART.K.dud,ED_ART.K.success].includes(o.a))landings.add(o);
       if(hp!==e.hp)applied.push([i,hp-e.hp]);
      }
      return {launches:[...M.values()],out:[...landings].map(o=>[o.b,o.a,o.x]),attack,empty,applied};
    };
    // This fixed roll keeps the other five scattered trials short/upper,
    // so only a real, correctly calibrated first landing can hit x=570.
    res.far=F(false,1,1,293,570,false,.14);res.near=F(true,1,1,293,570,false,.14);res.release=F(true,1,1,293,570,true,.14);
    res.left=F(true,-1,2,475);res.edge=F(true,1,3,895);res.duds=F(true,1,3,293,null,false,.95);
    Math.random=normalRnd;
    {
      const {p,y}=edFix('vac',false,1);const trace=[];
      for(let i=0;i<27&&!G.hk.some(o=>o.kind==='grid');i++){step();trace.push([G.frame,G.state,p.state,p.cast,p.cds.vac,p.buf.vac]);}
      const grid=G.hk.find(o=>o.kind==='grid');if(!grid)throw Error('missing grid '+JSON.stringify(trace));
      p.x=grid.x+110;step();const edge=grid.b;
      p.x=grid.x+109.99;step();const inside=grid.b,reduce=SIG.edison.hurt(p,100);
      p.y=y+62;p.x=grid.x;for(let i=0;i<4;i++)step();
      res.grid=[edge,inside,reduce,grid.b,SIG.edison.hurt(p,100),p.barrier||0,grid.life];
    }
    {
      res.bulb=[];
      for(const x of [632.99,633]){
       const {e}=edFix('root',false,3);e.x=x;for(let i=0;i<37;i++)step();
       res.bulb.push([e.hp<1000,!!(e.blindT>G.frame)]);
      }
    }
    res.ult=[];
    for(const [dx,dy] of [[519.8,25.8],[520,25.8],[519.8,26]]){
     const {p,e}=edFix('ult',false,1);e.x=943;e.y=GB;
     for(let i=0;i<108;i++)step();
     const before=e.hp;
     Object.assign(e,{x:p.x+dx,y:p.y+dy,vx:0,vy:0,z:0,stun:0,state:'move'});
     p.buf.light=5;let seen=false;
     for(let i=0;i<18;i++){step();seen||=G.hk.some(o=>o.kind==='ed-light');}
     res.ult.push([e.hp<before,seen,p.lightT-G.frame,p.face,e.x,p.x,e.y,p.y,p.state,!!p.lastAtkF]);
    }
    {
      const {p,e}=edFix('root',false,1);p.sweat=96;
      SIG.edison.hit(p,e,{id:'L1'});const on=p.sweatArm;
      for(let i=0;i<9;i++)step();
      res.passive=[on,p.sweatArm,p.srcTok?.perspiration];
    }
   }finally{CINE_PROFILE.edison=profile;Math.random=normalRnd;}
   return res;
  });
  assert.equal(details.far.launches[0][1],493);assert.equal(details.near.launches[0][1],413);
  assert.deepEqual(details.far.launches.slice(1),details.near.launches.slice(1));
  assert.deepEqual(details.far.launches,details.release.launches);
  assert.equal(details.left.launches[0][1],355);assert.equal(details.edge.launches[0][1],930);
  assert.ok(details.far.applied[0]?.[1]>0&&details.near.applied.length===0,JSON.stringify({far:details.far,near:details.near}));
  for(const [key,n] of [['far',6],['near',6],['left',8],['edge',10],['duds',10]]){
   const q=details[key];assert.equal(q.launches.length,n);assert.equal(q.launches[0][3],30);
   assert.ok(!q.attack&&q.empty===0,key+' triggered unrelated Heavy attack');
   for(let i=1;i<n;i++)assert.equal(q.launches[i][4]-q.launches[i-1][4],3);
  }
  assert.ok(details.duds.out.filter(r=>r[1]===5).length>=7&&details.duds.out.some(r=>r[0]===10&&r[1]===6));
  assert.deepEqual(details.grid,[0,1,65,0,100,0,300]);
  assert.deepEqual(details.bulb,[[true,true],[false,false]]);
  assert.deepEqual(details.ult.map(r=>r.slice(0,2)),[[true,true],[false,true],[false,true]],JSON.stringify(details.ult));
  assert.ok(details.ult.every(r=>r[2]>0));
  assert.deepEqual(details.passive,[true,false,true]);
  assert.equal(await p.evaluate(()=>I18N.s[CLASSES.edison.sk[3][4]].includes('按住重击键')),true);
  console.log('PASS F 200/120/release/left/edge, meaningful dodge, I/II/III 6/8/10 exact throws and dud/success, no basic; exact R/E/U thresholds and Sweat');
  const views=await p.evaluate(()=>{
   const results=[];
   for(const slot of ['beam','ult']){
    const {p,e}=edFix(slot,true),read=()=>[G.frame,G.pvp.time,p.meter,e.hp,pst(p).casts[slot==='beam'?3:4]];
    const pre=read();step();const cue=pvpCinematicView();
    for(let i=0;i<28;i++)step();const freeze=read();
    const out=slot==='beam'?CINE_F_LOCAL.edison:CINE_ART.edison;
    if(slot==='beam')CINE_F_LOCAL.edison=()=>{};else CINE_ART.edison=()=>{};
    render();const A=ctx.getImageData(0,0,cv.width,cv.height).data;
    if(slot==='beam')CINE_F_LOCAL.edison=out;else CINE_ART.edison=out;
    render();const B=ctx.getImageData(0,0,cv.width,cv.height).data;
    let full=0,far=0,farPoints=[];
    for(let y=2;y<cv.height;y+=3)for(let x=2;x<cv.width;x+=3){const i=(y*cv.width+x)*4;
     // Ignore one-LSB canvas compositing noise; count all visible changes.
     if(Math.max(...[0,1,2].map(j=>Math.abs(A[i+j]-B[i+j])))<=1)continue;full++;
     if(x<(p.x-208)*RS-2||x>(p.x+208)*RS+2||y<(p.y-184)*RS-2||y>(p.y+106)*RS+2){far++;if(farPoints.length<6)farPoints.push([x,y,A[i],B[i],A[i+1],B[i+1],p.x,p.y,RS]);}
    }
    while(G.cine)step();results.push({slot,len:cue.duration,pre,freeze,end:read(),full,far,farPoints});
   }
   return results;
  });
  for(const d of views){
   assert.equal(d.len,d.slot==='beam'?50:103);assert.deepEqual(d.pre,d.freeze);assert.equal(d.end[0],d.pre[0]+1);
   assert.equal(d.end[4],1);assert.ok(d.full>(d.slot==='beam'?73:30000));assert.ok(d.slot==='beam'?d.far===0:d.far>10000,JSON.stringify(d));
  }
  const texture=await p.evaluate(()=>{
   const out=[];
   for(const [k,t] of [['gale',8],['root',15],['vac',13],['beam',20],['ult',69]]){
    edFix(k,false,3);for(let j=0;j<t;j++)step();
    const draw=ctx.drawImage, seen=[];
    ctx.drawImage=function(i,...args){if(i?.src?.includes('/fx/edison-'))seen.push(args);return draw.call(this,i,...args);};
    try{G.flash=G.shake=0;render();}finally{ctx.drawImage=draw;}
    out.push([k,seen.length,seen.every(q=>Math.abs(q[2]/q[3]-q[6]/q[7])<.002)]);
   }return out;
  });
  assert.ok(texture.every(([slot,n,valid])=>n>=(slot==='gale'?1:2)&&valid),JSON.stringify(texture)); // Q uses a single complete performer+phonograph cel.
  assert.deepEqual(errs,[]);
  console.log('PASS actual native texture ratios, F local clip and one resume, U visible separate film, all five actor/prop renders');
  if(shots){
   for(const [slot,age,versus] of [['gale',17,false],['root',18,false],['vac',27,false],['beam',30,false],['beam',34,true],['ult',71,true],['ult',82,false]]){
    await p.evaluate(([k,n,v])=>{edFix(k,v,3);for(let i=0;i<n;i++)step();G.flash=G.shake=0;render();},[slot,age,versus]);await save(p,(versus?'film-':'world-')+slot);
   }
  }
  await p.close();
  if(process.argv.includes('--online'))await online(b);
  if(process.argv.includes('--audio'))await audio(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function online(b){
 const a=await b.createBrowserContext(),d=await b.createBrowserContext(),host=await a.newPage(),guest=await d.newPage(),errors=[];
 for(const p of [host,guest]){
  watch(p,errors);await p.setViewport({width:1200,height:675});await p.goto(url,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>ED_ART.artLoaded(),{polling:50});
  await p.evaluate(()=>{
   window.edMovies={};const B=CINE_F_LOCAL.edison,U=CINE_ART.edison,q=c=>window.edMovies[c.id]||={b:0,u:0,s:0,k:0};
   const x=(p,c,g)=>{const e=q(c);e.u++;e.k=c.progress;U(p,c,g);};
   x.sound=(c,p)=>{q(c).s++;U.sound(c,p);};CINE_ART.edison=x;
   CINE_F_LOCAL.edison=(p,c,g)=>{const e=q(c);e.b++;e.k=c.progress;B(p,c,g);};
  });
 }
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));
 await guest.waitForFunction(()=>NET.hostPeer,{timeout:15000});
 await guest.evaluate(()=>{MYLINE=['edison'];sendLine();});
 await host.evaluate(()=>{MYLINE=['ronaldo'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;RULES.time=180;syncPVP();});
 await new Promise(r=>setTimeout(r,730));await host.evaluate(()=>startRoom());
 for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='edison',{timeout:17000});
 await host.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:5200});
 try{
 await host.evaluate(()=>{
  const [e,p]=G.players,y=(GT+GB)/2;G.truck=null;G.pvp.chaos=false;
  Object.assign(e,{x:566,y,z:0,face:1,vx:0,vy:0,vz:0,hp:810,maxHp:810,state:'idle',t:0,inv:0});
  Object.assign(p,{x:603,y,z:0,face:-1,vx:0,vy:0,vz:0,state:'idle',t:0,inv:0,sweat:96,sweatArm:false});
 });
 await guest.waitForFunction(()=>Math.abs(G.players[1]?.x-603)<2&&G.players[0]?.x===566,{timeout:4500});
 await guest.keyboard.down('j');
 await host.waitForFunction(()=>G.players[1].sweatArm&&G.players[0].hp<810,{timeout:4000});
 await guest.keyboard.up('j');
 await guest.waitForFunction(()=>G.hk.some(o=>o.kind==='sweat'&&o.by?.idx===1&&o.a===99),{timeout:4500});
 await host.waitForFunction(()=>G.players[1].state==='idle',{timeout:4500});
  for(const slot of slots){
  const cine=slot==='beam'||slot==='ult';
  if(cine)await host.waitForFunction(()=>G.frame>=(G.cineNext||0),{timeout:10500});
  await host.evaluate(k=>{
   const [e,p]=G.players,y=(GT+GB)/2;G.hk=[];G.truck=null;G.pvp.chaos=false;
   Object.assign(e,{x:k==='beam'?553:k==='root'?409:k==='ult'?476:551,y,z:0,face:1,vx:0,vy:0,vz:0,
      hp:810,maxHp:810,state:'idle',t:0,inv:0,stun:0,hardStun:0,guard:0});
   Object.assign(p,{x:603,y,face:-1,z:0,vx:0,vy:0,vz:0,hp:720,maxHp:720,state:'idle',t:0,inv:0,
      stun:0,hardStun:0,guard:0,gridT:0,lightT:0,meter:k==='ult'?ultCost(1,p):175});
  },slot);
  await guest.evaluate(k=>{for(const j of ['heavy','light','left','right',k])devRelease(DEV.solo,j);devPress(DEV.solo,k);},slot);
  let cue=0;
  if(cine){
   for(const p of [host,guest])await p.waitForFunction(k=>pvpCinematicView()?.slot===k&&pvpCinematicView()?.player===1,{timeout:8500},slot);
   const snap=p=>p.evaluate(()=>[pvpCinematicView()?.id,G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter]);
   const H=await snap(host),G=await snap(guest);cue=H[0];assert.equal(G[0],cue);
   if(slot==='beam')await guest.keyboard.down('k');
   await new Promise(r=>setTimeout(r,115));assert.deepEqual(await snap(host),H);assert.deepEqual(await snap(guest),G);
  }
  if(slot==='gale'){
   await guest.waitForFunction(()=>G.hk.some(o=>o.kind==='phono'&&o.by?.idx===1&&o.x===603),{timeout:5600});
   await host.evaluate(()=>{const p=G.players[1];p.x=710;p.y+=21;});
   await guest.waitForFunction(()=>G.players[1]?.x>697&&G.players[1]?.state!=='cast',{timeout:5200});
   await guest.evaluate(()=>{devRelease(DEV.solo,'gale');devPress(DEV.solo,'gale');});
  }
  if(slot==='vac'){
   await guest.waitForFunction(()=>G.hk.some(o=>o.kind==='grid'&&o.by?.idx===1&&o.b===1),{timeout:5200});
   await host.evaluate(()=>{G.players[1].x=784;});
   await guest.waitForFunction(()=>G.hk.some(o=>o.kind==='grid'&&o.by?.idx===1&&o.b===0),{timeout:4300});
   await host.evaluate(()=>{G.players[1].x=604;});
  }
  await guest.waitForFunction(k=>{
   const [e,p]=G.players,L=G.hk,O=ED_ART.K;
   if(pvpCinematicView())return false;
   if(k==='gale')return p.x===603&&L.some(o=>o.by===p&&o.kind==='ed-craft'&&o.a===O.rewind);
   if(k==='root')return e.hp<810&&L.some(o=>o.by===p&&o.kind==='ed-craft'&&o.a===O.shatter);
   if(k==='vac')return L.some(o=>o.by===p&&o.kind==='grid'&&o.b===1)&&p.x<615;
   if(k==='beam')return p.cast==='edproto'&&L.some(o=>o.by===p&&o.kind==='protoaim'&&o.a===1&&o.x===483&&o.b===1);
   return e.hp<810&&L.some(o=>o.by===p&&o.kind==='ed-street')&&L.some(o=>o.by===p&&o.kind==='sweat'&&o.b===1);
  },{timeout:9800},slot).catch(async error=>{
    const q=await host.evaluate(()=>({a:G.players.map(p=>[p.cls,p.hp,p.x,p.state,p.t,p.cast,p.inp?.held]),fx:G.hk.map(o=>[o.kind,o.t,o.a,o.b,o.x])}));
    throw Error(slot+' '+error.message+' '+JSON.stringify(q));
  });
  if(slot==='gale'||slot==='root'){
   const expected=slot==='gale',state=await host.evaluate(()=>{
    const [e,p]=G.players;return [!!p.sweatArm,!!p.srcTok?.perspiration,e.hp];
   });
   assert.deepEqual(state.slice(0,2),[expected,!expected],slot+' authoritative Sweat state');
   if(!expected){
    await guest.waitForFunction(hp=>Math.abs(G.players[0]?.hp-hp)<=.5&&!G.hk.some(o=>o.kind==='sweat'&&o.by?.idx===1&&o.a===99),{timeout:4500},state[2]);
    console.log('PASS actual network input: last basic arms Sweat, Q recall preserves it, E consumes it with matching remote HP to display precision');
   }
  }
  if(slot==='beam'){
   await host.waitForFunction(()=>G.hk.some(o=>o.kind==='ed-lob'&&o.r===1&&o.a===483),{timeout:3500});
   await guest.keyboard.up('k');
   await guest.waitForFunction(()=>G.hk.some(o=>o.kind==='ed-craft'&&o.a===ED_ART.K.fired&&o.b===1&&o.x===483),{timeout:5000});
   assert.ok(await host.evaluate(()=>G.players[1].state!=='atk'&&G.players[1].state!=='charge'));
   // Input is locked to cast frame 6: unheld after launch hasn't moved/changed the result.
   await save(guest,'online-near');
  }
  if(slot==='ult'){
   await guest.waitForFunction(()=>G.players[1].state!=='ult',{timeout:4300});
   await guest.evaluate(()=>{devRelease(DEV.solo,'light');devPress(DEV.solo,'light');});
   await guest.waitForFunction(()=>G.hk.some(o=>o.by?.idx===1&&o.kind==='ed-light'),{timeout:4700});
   await save(guest,'online-light');
  }
  if(cine)for(const p of [host,guest]){
   const q=await p.evaluate(id=>window.edMovies[id],cue);
   assert.ok(q?.s===1&&q.k>.58&&(slot==='beam'?q.b>7&&q.u===0:q.u>7&&q.b===0));
  }
  assert.equal(await host.evaluate(k=>pst(G.players[1]).casts[['gale','root','vac','beam','ult'].indexOf(k)],slot),1);
  console.log('PASS actual Internet-relay guest '+slot+(slot==='beam'?': synchronized frozen Heavy routed only to real near landing and no unrelated basic':slot==='ult'?': active light badge, actual guest basic follow-up':slot==='gale'?': original anchor and real recall':slot==='vac'?': leave/reenter confirmed at both positions':''));
 }} finally {await a.close();await d.close();}
 assert.deepEqual(errors,[]);
}
async function audio(b){
 const p=await b.newPage();await p.goto(url,{waitUntil:'domcontentloaded'});
 const x=await p.evaluate(async()=>{
  initAudio();await AC.resume();
  const a=AC.createAnalyser();a.fftSize=1024;master.connect(a);const d=new Float32Array(a.fftSize),wait=t=>new Promise(r=>setTimeout(r,t));
  const vol=()=>{a.getFloatTimeDomainData(d);return Math.sqrt(d.reduce((s,k)=>s+k*k,0)/d.length);};
  const data=[];
  for(const slot of ['beam','ult','ed-glass','ed-grid']){
   await wait(700);if(slot.startsWith('ed-'))sfx(slot);else CINE_ART.edison.sound({slot});
   const points=[];for(let i=0;i<15;i++){await wait(63);points.push(vol());}
   data.push([slot,+Math.max(...points).toFixed(5),+Math.max(...points.slice(10)).toFixed(5)]);
  }return data;
 });await p.close();assert.ok(x.every(a=>a[1]>.002));assert.ok(x[1][2]>x[0][2]);console.log('PASS actual WebAudio signal '+JSON.stringify(x));
}
