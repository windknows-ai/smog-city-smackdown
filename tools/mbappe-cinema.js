'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:51961/',base=process.argv.find(s=>s.startsWith('--base='))?.slice(7),shots=process.env.MBAPPE_CINE_SHOTS;
(async()=>{
 const browser=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 try{
  const errors=[];
  const open=async u=>{
    const p=await browser.newPage();p.on('pageerror',e=>errors.push(e.message));
    await p.setViewport({width:1280,height:720});await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.617;});
    await p.goto(u,{waitUntil:'load'});await p.evaluate(()=>warmCombatFighter('mbappe'));await p.waitForFunction(()=>CLASSES.mbappe&&SPR.mbappe?.naturalWidth&&MB_CINE.loaded(),{polling:60,timeout:15000});
    await p.evaluate(()=>{
      window.mbArena=({slot,versus=true,level=1,target=440,boost=false}={})=>{
        toTitle();startTraining('mbappe',versus);
        Object.assign(G.training,{level,collapsed:true,noCooldown:false,freeEnergy:false,invincible:false,unlimitedEnergy:false});
        const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
        Object.assign(p,{x:336,y,z:0,face:1,inv:0,vx:0,vy:0,state:'idle',meter:slot==='ult'?ultCost(1,p):175});
        Object.assign(e,{x:target,y,z:0,face:-1,inv:0,hp:950,maxHp:950,state:e.isP?'idle':'move',vx:0,vy:0});
        if(boost)p.mbFinish=G.frame+200;
        if(slot)p.buf[slot]=5;
        return {p,e,y};
      };
    });
    return p;
  };
  const page=await open(url);
  await page.waitForFunction(()=>typeof MB_CINE!=='undefined'&&MB_CINE.loaded());
  if(shots)fs.mkdirSync(shots,{recursive:true});
  const battle=async p=>p.evaluate(()=>{
    const clock=typeof CINE_PROFILE!=='undefined', prior=clock?CINE_PROFILE.mbappe:null;
    if(prior)delete CINE_PROFILE.mbappe;
    const tests=[];
    try{
      for(const [versus,level] of [[false,1],[false,3],[true,1]])for(const [slot,target,boost,cancel] of [
        ['beam',460,0,0],['beam',460,1,0],['beam',460,1,14],['ult',489,0,0],['ult',627,0,0],
      ]){
        const {p,e,y}=mbArena({versus,level,slot,target,boost}), init=p.meter, hit=[],fx=[],expectKey=new Set();
        let launch=null;
        for(let t=0;t<120;t++){
          Object.assign(e,{x:target,y,z:0});
          if(cancel&&t===cancel){p.cast=null;p.state='idle';p.t=0;}
          const old=e.hp;
          step();
          if(!versus&&G.cine)throw Error('PvE paused');
          if(old!==e.hp)hit.push([t,Math.round((old-e.hp)*1000)/1000]);
          if(typeof MB_CINE!=='undefined'&&t%3===0)render();
          for(const o of (G.hk||[]).filter(o=>o.by===p&&(o.kind==='mbapp-lane'||o.kind==='mbapp-ultimate'))){
            if(o.kind==='mbapp-lane'&&o.z&&!launch)launch=[t,o.z];
            if(o.kind==='mbapp-ultimate'&&o.t===o.life-10&&!expectKey.has(o.b)){expectKey.add(o.b);fx.push([t,o.b]);}
          }
        }
        tests.push({versus,level,slot,target,boost,cancel,hit,fx,launch,x:p.x,spent:init-p.meter});
      }
    }finally{if(prior)CINE_PROFILE.mbappe=prior;}
    return tests;
  });
  const result=await battle(page);
  assert.ok(result.some(r=>r.versus&&r.slot==='beam'&&r.hit.length===1&&r.launch?.[1]===2),'Missing boosted F hit');
  assert.ok(result.every(r=>r.slot!=='ult'||r.fx.length===2&&r.fx[1][0]-r.fx[0][0]>=31),'U timings changed');
  assert.ok(result.filter(r=>r.cancel).every(r=>r.hit.length===0&&!r.launch),'Cancelled F shoots anyway');
  if(base){
    const old=await open(base);assert.deepEqual(result,await battle(old),'numerical gameplay changed');await old.close();await page.bringToFront();
    console.log('PASS '+result.length+' exact baseline F/Ult PvE/PvP combat cases');
  }
  const films=await page.evaluate(()=>{
    const {p}=mbArena({}),draw=ctx.drawImage, sound={};
    const read=(slot,k,d,still=false)=>{
      ctx.drawImage=draw;render();p.face=d;
      const used=[];
      ctx.drawImage=function(im,...x){const match=im?.src?.match(/mbappe-(.+?)\.webp$/);if(match)used.push(match[1]);return draw.call(this,im,...x);};
      try{
        ctx.save();ctx.setTransform(RS,0,0,RS,0,0);MB_CINE.draw(p,{slot,progress:k,reducedMotion:still});ctx.restore();
        const pix=(x,y)=>Array.from(ctx.getImageData(x*RS,y*RS,1,1).data.slice(0,3));
        return [used,pix(480,50),pix(500,272)];
      }finally{ctx.drawImage=draw;}
    };
    const old=[AC,tone,noise];
    try{AC={state:'running'};for(const slot of ['beam','ult']){
      sound[slot]=[];tone=(...a)=>sound[slot].push(['tone',a[5]]);noise=(...a)=>sound[slot].push(['noise',a[5]]);
      MB_CINE.draw.sound({slot});
    }}finally{[AC,tone,noise]=old;}
    return {F:[read('beam',0,1),read('beam',.29,1),read('beam',.55,-1),read('beam',.74,1)],
      U:[read('ult',.18,-1),read('ult',.53,1),read('ult',.77,-1),read('ult',.91,1)],
      safemotion:read('ult',.8,1,true),sound,
      registered:typeof CINE_ART!=='undefined'&&CINE_ART.mbappe===MB_CINE.draw?CINE_PROFILE.mbappe:null};
  });
  assert.deepEqual(films.F[1][1],films.F[0][1]);assert.notDeepEqual(films.F[1][2],films.F[0][2]);assert.notDeepEqual(films.U[1][1],films.F[1][1]);
  assert.ok(films.F[1][0].includes('pose-cut')&&films.F[2][0].includes('pose-load')&&films.F[3][0].includes('pose-shot'));
  assert.ok(films.U[0][0].includes('pose-pass')&&films.U[1][0].includes('pose-cut')&&films.U[3][0].includes('mesh'));
  assert.ok(films.U.every(([draws])=>draws.includes('painted-goal')&&draws.includes('painted-pitch')),'I did not paint the approved stadium-matched surfaces');
  assert.ok(films.sound.beam.every(x=>x[1]<.60)&&films.sound.ult.some(x=>x[1]>1.25)&&films.safemotion[0].includes('ball'));
  const save=async name=>fs.writeFileSync(path.join(shots,name),Buffer.from(await page.evaluate(()=>cv.toDataURL().split(',')[1]),'base64'));
  if(shots){
    for(const slot of ['beam','ult'])for(const k of [.29,.55,.74,.91]){
      await page.evaluate(([slot,k])=>{const {p}=mbArena({});render();ctx.save();ctx.setTransform(RS,0,0,RS,0,0);MB_CINE.draw(p,{slot,progress:k});ctx.restore();},[slot,k]);
      await save('cinema-'+slot+'-'+k+'.png');
    }
    for(const [slot,frames] of [['beam',[11,24]],['ult',[27,67,96]]])for(const t of frames){
      await page.evaluate(([slot,t])=>{mbArena({slot,versus:false,target:490});for(let i=0;i<t;i++)step();G.flash=0;G.shake=0;render();},[slot,t]);
      await save('world-'+slot+'-'+t+'.png');
    }
  }
  console.log('PASS distinct authored F sprint/plant/kick and Ult wide pass/return/net keyframes and audio scheduling; timed world effects remain live.');
  if(films.registered){assert.deepEqual(films.registered,{beam:.82,ult:1.62});console.log('PASS shared clock registration');}
  if(films.registered){
    const real=await page.evaluate(()=>{
      return ['beam','ult'].map(slot=>{
        const {p,e}=mbArena({slot}), measure=()=>[G.frame,G.pvp.time,p.state,p.meter,p.cds.beam,e.hp,pst(p).casts[slot==='beam'?3:4]];
        const pre=measure();step();const cue=pvpCinematicView(), first=measure(),seen=[];
        const registry=slot==='beam'?CINE_F_LOCAL:CINE_ART,art=registry.mbappe;
        const fn=(p,c,g)=>{seen.push(c.progress);art(p,c,g);};fn.sound=art?.sound;
        try{if(art)registry.mbappe=fn;for(let i=0;i<14;i++){step();render();}}finally{if(art)registry.mbappe=art;}
        const held=measure();let deadline=150;while(G.cine&&deadline-->0)step();const released=measure();
        for(let i=0;i<(slot==='beam'?34:96);i++)step();
        return {slot, cue:cue&&[cue.slot,cue.duration], pre, first, held, released, damaged:e.hp<pre[5], advances:seen.at(-1)>seen[0]};
      });
    });
    for(const a of real){
      assert.deepEqual(a.cue,[a.slot,a.slot==='beam'?73:97]);assert.deepEqual(a.pre,a.first);assert.deepEqual(a.pre,a.held);
      assert.ok(a.advances&&a.damaged&&a.released[0]===a.pre[0]+1&&a.released[6]===1,JSON.stringify(a));
      assert.equal(a.released[3],a.slot==='beam'?a.pre[3]-50:0);
    }
    console.log('PASS actual local PvP F/Ult reservation, film clock, frozen HP/energy/timer, original cast and damage once.');
  }
  assert.deepEqual(errors,[]);
  if(process.argv.includes('--online')){assert.ok(films.registered,'online mode needs the shared clock');await online(browser);}
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function online(browser){
 const host=await(await browser.createBrowserContext()).newPage(),guest=await(await browser.createBrowserContext()).newPage(),errors=[];
 for(const p of [host,guest]){
   p.on('pageerror',e=>errors.push(e.message));await p.setViewport({width:1280,height:720});await p.goto(url);
   await p.evaluate(()=>{
     window.mbapeCamera={};const draw=CINE_ART.mbappe;
     const track=(cue)=>window.mbapeCamera[cue.id]||={progress:0,renders:0,sounds:0};
     const record=(p,cue,ctx,paint)=>{const a=track(cue);a.progress=cue.progress;a.renders++;paint(p,cue,ctx);};
     const local=CINE_F_LOCAL.mbappe;
     if(local)CINE_F_LOCAL.mbappe=(p,cue,ctx)=>record(p,cue,ctx,local);
     const art=(p,cue,ctx)=>record(p,cue,ctx,draw);
     art.sound=(cue,p)=>{track(cue).sounds++;draw.sound(cue,p);};CINE_ART.mbappe=art;
   });
 }
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:15000});
 await guest.evaluate(()=>{MYLINE=['mbappe'];sendLine();});
 await host.evaluate(()=>{MYLINE=['ronaldo'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.time=180;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,720));await host.evaluate(()=>startRoom());
 for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='mbappe',{timeout:16000});
 await host.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:5000});
 for(const [slot,kind,x,dy] of [['gale','mbapp-lane',405,-32],['root','mbapp-wall',450,0],['vac','mbapp-trap',620,0]]){
   await host.waitForFunction(()=>!['cast','ult'].includes(G.players[1].state),{timeout:8000});
   await host.evaluate((x,dy)=>{
     const [e,a]=G.players,y=(GT+GB)/2;
     Object.assign(e,{x,y:y+dy,z:0,vx:0,vy:0,vz:0,face:-1,inv:0,state:'idle',hp:650,maxHp:650,stun:0,hardStun:0,ncombo:0});
     Object.assign(a,{x:345,y,z:0,vx:0,vy:0,vz:0,face:1,inv:0,meter:150,state:'idle'});
   },x,dy);
   await guest.bringToFront();
   if(slot==='gale')await guest.keyboard.down('ArrowUp');
   await guest.keyboard.press({gale:'KeyQ',root:'KeyE',vac:'KeyR'}[slot],{delay:85});
   await Promise.all([host,guest].map(p=>p.waitForFunction(kind=>!pvpCinematicView()&&G.hk.some(o=>o.kind===kind&&o.by?.cls==='mbappe'),{timeout:8000},kind)));
   if(slot==='gale')await guest.keyboard.up('ArrowUp');
   if(slot==='vac'){
     await host.evaluate(()=>{const e=G.players[0];e.x=390;e.y=(GT+GB)/2;});
     await Promise.all([host,guest].map(p=>p.waitForFunction(()=>G.hk.some(o=>o.kind==='mbapp-trap-snap'&&o.by?.cls==='mbappe'&&o.b===1),{timeout:8000})));
   }
   await Promise.all([host,guest].map(p=>p.waitForFunction(()=>G.players[0].hp<650,{timeout:8000})));
   const health=await Promise.all([host,guest].map(p=>p.evaluate(()=>Math.round(G.players[0].hp*10)/10)));
   assert.equal(health[0],health[1]);
   if(slot==='vac'){
     await host.bringToFront();await host.keyboard.down('ArrowRight');
     const evidence=await host.evaluate(()=>new Promise(resolve=>{
       const e=G.players[0],until=e.pinUntil,x=e.x,start=G.frame,frames=new Map();
       const run=()=>{const f=G.frame;frames.set(f,[e.x,e.pinUntil>f,!!e.inp?.held?.right]);if(f>=until+7||f-start>130)resolve({x,until,start,rows:[...frames]});else requestAnimationFrame(run);};
       run();
     })).finally(()=>host.keyboard.up('ArrowRight'));
     const before=evidence.rows.filter(([f])=>f>=evidence.until-20&&f<evidence.until),after=evidence.rows.filter(([f])=>f>evidence.until);
     assert.ok(before.length>8&&before.every(([,p])=>p[1]&&Math.abs(p[0]-evidence.x)<.2)&&after.some(([,p])=>p[0]>evidence.x+2),JSON.stringify(evidence));
     console.log('PASS R real opponent movement held until its authority deadline; movement resumed on release.');
   }
   console.log('PASS actual Mbappe guest '+slot+' event and synchronized HP change without a hold');
   await new Promise(r=>setTimeout(r,550));
 }
 for(const slot of ['beam','ult']){
   await host.waitForFunction(()=>G.frame >= (G.cineNext||0)&&!G.players[1].ghosts.length,{timeout:10000});
   await host.evaluate(slot=>{
     const [e,a]=G.players,y=(GT+GB)/2;
     Object.assign(e,{x:414,y,z:0,vx:0,vy:0,vz:0,face:1,inv:0,state:'idle',hp:650,maxHp:650,stun:0,hardStun:0});
     Object.assign(a,{x:580,y,z:0,vx:0,vy:0,vz:0,face:-1,inv:0,meter:slot==='beam'?150:ultCost(1,a),state:'idle'});
   },slot);
   await guest.bringToFront();await guest.keyboard.press(slot==='beam'?'KeyF':'KeyI',{delay:85});
   for(const p of [host,guest])await p.waitForFunction(s=>pvpCinematicView()?.slot===s&&pvpCinematicView()?.player===1,{timeout:7500},slot);
   const nowH=()=>host.evaluate(()=>[pvpCinematicView().id,G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter]);
   const nowG=()=>guest.evaluate(()=>[pvpCinematicView().id,G.frame,G.players[0].hp]);
   const H=await nowH(),G=await nowG();await new Promise(r=>setTimeout(r,130));
   assert.deepEqual(await nowH(),H);assert.deepEqual(await nowG(),G);assert.equal(H[0],G[0]);
   if(shots){
     await guest.waitForFunction(s=>pvpCinematicView()?.slot===s&&pvpCinematicView().progress>.55,{timeout:6500},slot);
     fs.writeFileSync(path.join(shots,'online-'+slot+'.png'),Buffer.from(await guest.evaluate(()=>cv.toDataURL().split(',')[1]),'base64'));
   }
   await guest.waitForFunction(s=>!pvpCinematicView()&&G.players[0].hp<650&&G.hk.some(o=>o.by===G.players[1]&&
      (s==='beam'?o.kind==='mbapp-lane'&&o.z>0:o.kind==='mbapp-ultimate'&&o.b===1&&o.t>=53)),{timeout:10000},slot);
   for(const p of [host,guest]){
     const v=await p.evaluate(id=>window.mbapeCamera[id],H[0]);assert.ok(v?.renders>4&&v?.progress>.67&&v?.sounds===1);
   }
   assert.equal(await host.evaluate(s=>pst(G.players[1]).casts[s==='beam'?3:4],slot),1);
   console.log('PASS actual guest '+slot+' input, two rendered scenes, one sound callback, freeze and original fired marker synchronized.');
 }
 assert.deepEqual(errors,[]);
}
