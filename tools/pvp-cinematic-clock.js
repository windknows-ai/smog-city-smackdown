const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:8765/index.html';
(async()=>{
 const browser=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  const p=await browser.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
  await p.goto(url);
  const fail=await p.evaluate(()=>{
   const fail=[], expect=(yes,msg)=>{if(!yes)fail.push(msg);};
   const press=(dev,k)=>{devRelease(DEV[dev],k);devPress(DEV[dev],k);};
   const view=()=>typeof pvpCinematicView==='function'?pvpCinematicView():null;
   if(typeof CINE_PROFILE!=='undefined')CINE_PROFILE.wukong={beam:.34,ult:.55};
   function train(versus=true,hero='wukong'){
    toTitle();startTraining(hero,versus);
    Object.assign(G.training,{invincible:false,noCooldown:false,unlimitedEnergy:false,sparring:false});
    devRelease(DEV.solo,'beam');devRelease(DEV.solo,'ult');devRelease(DEV.solo,'gale');devRelease(DEV.solo,'root');devRelease(DEV.solo,'vac');devRelease(DEV.solo,'jump');devRelease(DEV.solo,'right');
    const [a,b]=G.players,y=(GT+GB)/2;
    Object.assign(a,{x:355,y,z:0,state:'idle',face:1,meter:240,inv:0,cds:{gale:0,root:0,vac:0,beam:0}});
    Object.assign(b||G.training.target,{x:450,y,z:0,inv:0});
    return [a,b||G.training.target];
   }
   const ints=(a,b)=>JSON.stringify([G.frame,G.time,G.pvp?.t,G.pvp?.time,G.hitstop,G.slow,G.tstop,G.proj.map(o=>[o.x,o.y,o.t,o.life]),G.hk.map(o=>[o.x,o.y,o.t,o.life]),G.zones.map(o=>[o.x,o.y,o.t,o.life]),G.bhz.map(o=>[o.t,o.life]),G.props.map(o=>[o.x,o.y,o.z,o.t]),...([a,b].map(p=>[p.hp,p.meter,p.x,p.y,p.z,p.vx,p.vy,p.vz,p.state,p.t,p.anim,p.inv,p.rooted,p.radT,p.barrierT,p.guard,p.ultCool,p.cds,p.chg]))]);
   const heldUntil=()=>{let n=0;while(view()&&n<160){step();n++;}return n;};
   {
    const[a,b]=train();b.rooted=57;b.guard=19;b.radT=60;b.barrierT=42;b.inv=13;b.vx=8;
    a.cds.gale=47;G.pvp.time=600;G.slow=13;G.tstop=11;
    G.proj.push({owner:'player',kind:'wave',x:290,y:b.y,z:28,vx:8,vy:0,life:28,by:a});
    const summon=hkFx({kind:'pool',x:460,y:b.y,by:b,life:130,tick:o=>{o.x++;}});
    G.zones.push({x:400,y:a.y,r:30,t:0,life:30,kind:0,by:a});
    const freeze=ints(a,b);
    press('solo','beam');step();
    const cue=view();
    expect(cue?.slot==='beam'&&cue.player===0,'eligible PvP F must start the independent hold');
    expect(ints(a,b)===freeze,'combat advanced on the acceptance tick');
    if(cue){
     let drawn=0,last=-1,heard=0;
     const oldF=CINE_F_LOCAL.wukong,oldU=CINE_ART.wukong;
     CINE_F_LOCAL.wukong=(_body,c)=>{drawn++;last=c.progress;};
     CINE_ART.wukong=()=>{throw Error("F incorrectly drew the full movie");};
     CINE_ART.wukong.sound=()=>{heard++;};
     render();step();render();expect(drawn===2&&last>0&&heard===1,'independent artwork progress / one-time sound');
     CINE_F_LOCAL.wukong=oldF; CINE_ART.wukong=oldU;
     press('solo','jump');devPress(DEV.solo,'right');
     for(let i=0;i<8;i++)step();
     expect(ints(a,b)===freeze&&a.buf.jump===0,'fight, projectile/summon/status or input advanced during cutscene');
     const stopped=heldUntil();
     expect(stopped>0&&stopped<=cue.duration&&a.state==='cast'&&a.cast===CLASSES.wukong.sk[3][0],'reservation did not resume once on original release path');
     expect(a.meter===190&&pst(a).casts[3]===1&&G.frame===JSON.parse(freeze)[0]+1&&a.cds.beam>0,'exact F cost, one cast, original sim frame');
     expect(summon.t===1&&a.buf.jump===0,'summon time did not restart or cinematic press was replayed');
     devRelease(DEV.solo,'right');
     const firstFrame=G.frame-1;let hit=null;
     G.proj=[];G.zones=[];G.slow=G.tstop=0;
     b.x=515;b.vx=b.vy=0;b.rooted=b.inv=b.guard=0;b.barrier=0;
     for(let i=0;i<83;i++){const hp=b.hp;step();if(b.hp<hp&&hit===null)hit=G.frame-firstFrame;}
     expect(hit===39,'post-release F hit should stay on combat frame 39, got '+hit);
    }
   }
   for(const outcome of ['Q','E','R','PvE F','PvE ult','unconfigured','energy','cooldown','hurt','conflicting Q']){
    const[a]=train(!outcome.startsWith('PvE'),outcome==='unconfigured'?'ranger':'wukong');
    const oldRanger=CINE_PROFILE.ranger;
    if(outcome==='unconfigured')delete CINE_PROFILE.ranger;
    let slot={Q:'gale',E:'root',R:'vac','PvE ult':'ult'}[outcome]||'beam';
    if(outcome==='energy')a.meter=49;
    if(outcome==='cooldown')a.cds.beam=7;
    if(outcome==='hurt'){a.state='hurt';a.stun=80;}
    if(outcome==='conflicting Q')press('solo','gale');
    const f=G.frame;press('solo',slot);step();
    expect(!view()&&G.frame===f+1,outcome+' should never pause the clock');
    if(outcome==='unconfigured'&&oldRanger)CINE_PROFILE.ranger=oldRanger;
   }
   {
    const[a,b]=train();
    Object.assign(a,{meter:ultCost(1,a),x:380});b.x=500;
    press('solo','ult');step();const cue=view();
    expect(cue?.slot==='ult'&&cue.duration>20&&a.state==='idle','eligible PvP ult hold before simulation');
    if(cue){
      for(let i=0;i<6;i++)step();expect(a.meter===ultCost(1,a)&&a.state==='idle','ult consumed resources during the cutscene');
      heldUntil();expect(a.meter===0&&a.state==='ult'&&a.t===0&&pst(a).casts[4]===1,'ult applied more than once / wrong timing');
      press('solo','beam');step();expect(!view(),'within-refractory cast started another hold');
    }
   }
   for(const locked of [true,false]){
     // In-range targets of an authored Ultimate cannot release buffered F;
     // an out-of-range fighter gets no reservation but can commit its normal F.
     const[a,b]=train();b.cls='wukong';applyClass(b);
     Object.assign(b,{meter:240,state:'idle',x:locked?520:W-80,face:-1,cds:{gale:0,root:0,vac:0,beam:0}});
     if(!locked)a.x=80;
     b.buf.ult=5;press('solo','beam');step();
     const cue=view();
     expect(cue?.slot==='ult'&&cue.player===1,'simultaneous ult must beat F');
     if(cue){
       expect(G.ultStageCue?.anchors.has(a.uid)===locked,'simultaneous test selected wrong Ultimate range');
       heldUntil();
       expect(pst(a).casts[3]===(locked?0:1)&&pst(b).casts[4]===1,'in-range F was not blocked or out-of-range F was lost');
     }
   }
   {
     const[a,b]=train();
     Object.assign(b,{state:'down',t:24,z:0,inv:10,hp:110,vx:0,vy:0,stun:0,rooted:0,brk:false});
     const hit=()=>hitPvPNow(b,{by:a,dmg:10,launch:13,kb:8,knockdown:true,stun:44},1);
     hit();expect(b.hp<110&&b.state==='down'&&b.t===24&&b.z===0&&b.vx===0,'downed fighter must take damage without resetting fall');
     b.inv=0;b.t=47; for(let i=0;i<30&&b.state==='down';i++)step();
     expect(b.state==='idle'&&b.wakeArmorUntil-G.frame===45,'wake armor must start for 45 ticks');
     const hp=b.hp;hit();stunP(b,180,true);rootE(b,180);
     expect(b.hp<hp&&b.state==='idle'&&b.vx===0&&!b.rooted,'wake armor must allow HP loss and block control');
     G.frame=b.wakeArmorUntil-1;expect(hasWakeArmor(b),'wake armor ended too early');
     G.frame++;expect(!hasWakeArmor(b),'wake armor persisted beyond 45 ticks');
     hit();expect(b.state!=='idle','normal hit reaction did not return at expiration');
     b.hp=1;b.state='down';b.inv=0;b.brk=false;hit();expect(b.hp<=0,'wake armor must not prevent KO');
   }
   {
     const[a,b]=train();
     NET.role='host';b.peer='old-protocol-guest';NET.inSeq[b.peer]={cv:0};
     const f=G.frame;press('solo','beam');step();
     expect(!view()&&G.frame===f+1&&a.state==='cast','mixed-version guest must not freeze normal combat');
     NET.role=null;
   }
   for(const longF of [false,true]){
     const[a,b]=train();
     NET.role='host';b.peer='protocol-v1-guest';NET.inSeq[b.peer]={cv:CINE_VERSION,longF};
     press('solo','beam');step();
     const cue=view(), expected=longF?44:20;
     expect(cue?.duration===expected,'host did not honor the guest F duration capability');
     cineReceive(cinePack(),cue?.id);
     expect(NET.cineView?.duration===expected,'guest refused the correct cue duration');
     NET.role=null;
   }
   return fail;
  });
  assert.deepEqual(fail,[]);assert.deepEqual(errors,[]);
  console.log('PASS authoritative PvP frame, clock, physics, input, effect, status, cast and scheduling regressions');
  if(process.argv.includes('--online'))await checkOnline(browser);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

async function checkOnline(browser){
 const errs=[];
 const host=await(await browser.createBrowserContext()).newPage();
 const guest=await(await browser.createBrowserContext()).newPage();
 for(const p of [host,guest]){
   p.on('pageerror',e=>errs.push(e.message));await p.goto(url);
   await p.evaluate(()=>{CINE_PROFILE.wukong={beam:.82,ult:1.62};});
 }
 await host.evaluate(()=>netHost());
 await host.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));
 await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:15000});
 await guest.evaluate(()=>{MYLINE=['wukong'];sendLine();});
 await host.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.time=180;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,700));await host.evaluate(()=>startRoom());
 for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='wukong',{timeout:15000});
 await host.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:5000});
 for(const slot of ['beam','ult']){
   await host.waitForFunction(()=>G.frame >= (G.cineNext||0),{timeout:7500});
   await host.evaluate(slot=>{
      const [e,a]=G.players,y=(GT+GB)/2;
      Object.assign(e,{x:390,y,z:0,vx:0,vy:0,vz:0,face:1,inv:0,state:'idle',hp:650,maxHp:650});
      Object.assign(a,{x:495,y,z:0,vx:0,vy:0,vz:0,face:-1,inv:0,meter:slot==='beam'?150:ultCost(1,a),state:'idle'});
   },slot);
   await guest.evaluate(slot=>{devRelease(DEV.solo,slot);devPress(DEV.solo,slot);},slot);
   for(const p of [host,guest])await p.waitForFunction(s=>pvpCinematicView()?.slot===s&&pvpCinematicView()?.player===1,{timeout:7500},slot);
   for(const p of [host,guest])assert.equal(await p.evaluate(()=>pvpCinematicView()?.duration),slot==='beam'?73:97);
   const view1=await host.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter,pvpCinematicView().id]);
   const gv1=await guest.evaluate(()=>[G.frame,G.players[0].hp,pvpCinematicView().id,pvpCinematicView().progress]);
   await guest.evaluate(()=>{devRelease(DEV.solo,'gale');devPress(DEV.solo,'gale');});
   await new Promise(r=>setTimeout(r,130));
   const view2=await host.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter,pvpCinematicView()?.id]);
   const gv2=await guest.evaluate(()=>[G.frame,G.players[0].hp,pvpCinematicView()?.id,pvpCinematicView()?.progress]);
   assert.deepEqual(view2,view1,'authority advanced inside a network cue');
   assert.deepEqual(gv2.slice(0,3),gv1.slice(0,3),'guest extrapolated frozen fight');
   assert.equal(view1[4],gv1[2],'inconsistent authoritative cue id');
   assert.ok(gv2[3]>gv1[3],'guest art clock stalled');
   await guest.waitForFunction(()=>!pvpCinematicView()&&G.players[0].hp<650,{timeout:10000});
   const expected=await host.evaluate(slot=>{
     const [e,a]=G.players;
     return [Number(e.hp.toFixed(1)), pst(a).casts[slot==='beam'?3:4], pst(a).casts[0]];
   },slot);
   assert.deepEqual(expected.slice(1),[1,0],'original cast duplicated or frozen Q replayed');
   await guest.waitForFunction(hp=>G.players[0].hp===hp,{timeout:7000},expected[0]);
 }
 assert.deepEqual(errs,[]);console.log('PASS real two-browser host-authoritative F/Ult cue, frozen clock/state, input suppression, and synchronized actual hit');
}