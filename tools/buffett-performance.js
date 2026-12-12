'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:52133/',base=process.argv.find(s=>s.startsWith('--base='))?.slice(7),shots=process.env.BUFFETT_SHOTS;
(async()=>{
 const browser=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 try{
  const errors=[];
  async function open(u){
   const pg=await browser.newPage();await pg.setViewport({width:1280,height:720});pg.on('pageerror',e=>errors.push(e.message));
   await pg.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.613;});await pg.goto(u);
   await pg.evaluate(()=>warmCombatFighter('buffett'));await pg.waitForFunction(()=>SPR.buffett,{polling:50});
   await pg.evaluate(()=>{window.bfFixture=(slot,versus,lv,x=232,targ=358,delta=0)=>{
    toTitle();startTraining('buffett',versus);Object.assign(G.training,{collapsed:true,level:lv,noCooldown:false,invincible:false,freeEnergy:false,unlimitedEnergy:false});
    const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
    Object.assign(p,{x,y,z:0,face:1,meter:slot==='ult'?ultCost(1,p):175,hp:64,maxHp:125,state:'idle',inv:0,bfI:5});
    Object.assign(e,{x:targ,y:y+delta,z:0,face:-1,state:e.isP?'idle':'move',hp:850,maxHp:850,inv:0});
    if(slot)p.buf[slot]=5;return {p,e,y};
   };});
   return pg;
  }
  const p=await open(url);await p.waitForFunction(()=>BF_ART.loaded(),{polling:50});
  async function compare(pg){return pg.evaluate(()=>{
   const old=CINE_PROFILE.buffett,out=[],round=x=>Math.round(x*10000)/10000;delete CINE_PROFILE.buffett;
   try{
    for(const [pvp,lv] of [[false,1],[false,2],[false,3],[true,1]])for(const slot of ['gale','root','vac','beam','ult']){
     const {p,e,y}=bfFixture(slot,pvp,lv),hit=[],mit=[],cost=p.meter,root=[],stamps=[];let last=0;
     for(let i=1;i<=(slot==='ult'?360:160);i++){
      Object.assign(e,{y,x:358});const hp=e.hp,h=p.hp;step();
      if(!pvp&&G.cine)throw Error('PvE paused');
      if(e.hp!==hp)hit.push([i,round(hp-e.hp)]);
      if(p.hp!==h)mit.push([i,round(p.hp-h)]);
      if((e.pinUntil||0)>last){last=e.pinUntil;root.push([i,last-G.frame]);}
      const cash=G.hk.find(o=>o.by===p&&o.kind==='cash');if(cash?.t%60===30&&stamps.at(-1)!==cash.t)stamps.push(cash.t);
      if(typeof BF_ART!=='undefined'&&i%11===0)render();
     }
     out.push({pvp,lv,slot,hit,mit,root,stamps,pos:p.x,cd:[...SLOTS.map(s=>p.cds[s])],cost:round(cost-p.meter),passive:p.bfI,status:p.moatT||0});
    }
    const {p}=bfFixture('vac',true,1);for(let i=0;i<13;i++)step();const mitigation=sigHurt(p,100),after=p.bfI;
    for(let i=0;i<250;i++)step();
    out.push({slot:'mitigation',mitigation,after,normal:sigHurt(p,100),barrier:p.barrier});
   }finally{if(old)CINE_PROFILE.buffett=old;}
   return {out,k:HKK.slice(),c:CST.slice()};
  });}
  const n=await compare(p);
  assert.ok(n.out.filter(a=>a.slot==='ult').every(a=>a.stamps.join(',')==='30,90,150,210,270'&&a.hit.length===5));
  assert.deepEqual(n.out.at(-1),{slot:'mitigation',mitigation:60,after:2,normal:100,barrier:0});
  if(base){
   const was=await open(base),o=await compare(was);if(process.argv.includes('--root90-proof')){
    assert.deepEqual(n.out.map(({root,...r})=>r),o.out.map(({root,...r})=>r),'non-control combat or native tick changed');
   n.out.forEach((r,i)=>assert.deepEqual(r.root,o.out[i].root?.map(([frame,old])=>[frame,old===18?18:90])));
   } else assert.deepEqual(n.out,o.out,'combat or native tick changed');
   assert.deepEqual(n.k.slice(0,o.k.length),o.k);assert.deepEqual(n.c.slice(0,o.c.length),o.c);await was.close();
   console.log('PASS '+n.out.length+' exact gameplay/cast/pin/damage/heal/timing baselines and full published network prefixes');
  }
  const graphic=await p.evaluate(()=>{
   const profile=CINE_PROFILE.buffett;delete CINE_PROFILE.buffett;
   const tests=[];
   try {
    for(const [slot,t] of [['gale',9],['root',21],['vac',16],['beam',19],['ult',81]]){
     const {p,e}=bfFixture(slot,true,1),marks=[],guides=[],asset=[],orig=ctx.drawImage,rect=vfxRangeRect,ellipse=vfxRangeOval;
     const go=(scene)=>{for(let i=0;i<t;i++)step();scene();};
     try {
      go(()=>{
       ctx.drawImage=function(im,...r){if(im?.src?.includes('buffett-poses'))asset.push(r.slice(0,4));if(im?.src?.includes('market-chart-wide'))asset.push(['stretched-chart']);return orig.call(this,im,...r);};
       vfxRangeRect=(...a)=>{guides.push([a[1]-a[0],a[3]-a[2]]);return rect(...a);};
       vfxRangeOval=(...a)=>{guides.push([a[2],a[3]]);return ellipse(...a);};render();
      });
      for(const o of G.hk.filter(o=>o.by===p)){
       const w=unpackSkillFx(packSkillFx(o));marks.push([w.kind,w.a,w.r,!!w.tg,w.px]);
      }
     }finally{ctx.drawImage=orig;vfxRangeRect=rect;vfxRangeOval=ellipse;}
     tests.push({slot,marks,guides,asset});
    }
   }finally{CINE_PROFILE.buffett=profile;}
   const {p}=bfFixture(null,true,1),draw=ctx.drawImage, sound={},saved=[AC,tone,noise,arp];
   try{
     AC={state:'running'};
     for(const slot of ['beam','ult']){
      sound[slot]=[];tone=(...a)=>sound[slot].push(a[5]);noise=(...a)=>sound[slot].push(a[5]);arp=(...a)=>sound[slot].push(a[5]);
      BF_ART.draw.sound({slot});
     }
   }finally{[AC,tone,noise,arp]=saved;}
   const film=(slot,progress)=>{render();ctx.save();ctx.setTransform(RS,0,0,RS,0,0);BF_ART.draw(p,{slot,progress});ctx.restore();return [...ctx.getImageData(480*RS,75*RS,1,1).data];};
   return {tests,sound,no:film('beam',0),f:film('beam',.57),u:film('ult',.69),profile};
  });
  const [q,e,r,f,u]=graphic.tests;
  assert.ok(q.guides.some(([w,h])=>w===112&&h===96) && q.marks.some(([k,a,r,t,x])=>k==='bf-scene'&&a===1&&x===472));
  assert.ok(e.marks.some(([k,a,r,t])=>k==='bf-scene'&&a===2&&r===64&&t));
  assert.ok(r.guides.some(([w,h])=>w===170&&h===85) && r.marks.some(([k,a,r,t])=>k==='bf-scene'&&a===3&&t));
  assert.ok(f.guides.some(([w,h])=>h===120));assert.ok(u.guides.some(([w,h])=>w===251&&h===86));
  assert.ok(!f.asset.concat(u.asset).some(a=>a[0]==='stretched-chart'));
  assert.deepEqual(graphic.profile,{beam:.82,ult:1.68});assert.deepEqual(graphic.f,graphic.no);assert.notDeepEqual(graphic.u,graphic.f);
  assert.ok(graphic.sound.beam.every(t=>t<=.49)&&graphic.sound.ult.some(t=>t>=1.2));
  if(shots){
   fs.mkdirSync(shots,{recursive:true});
   const save=async n=>fs.writeFileSync(path.join(shots,n+'.png'),Buffer.from(await p.evaluate(()=>cv.toDataURL().split(',')[1]),'base64'));
   for(const [slot,t] of [['gale',8],['root',6],['root',21],['vac',8],['beam',21],['beam',52],['ult',54],['ult',84]]){
    await p.evaluate(([slot,t])=>{bfFixture(slot,false,slot==='beam'?3:1,283,412);for(let i=0;i<t;i++)step();G.flash=0;G.shake=0;render();},[slot,t]);await save('world-'+slot+'-'+t);
   }
   for(const [slot,k] of [['beam',.47],['beam',.64],['ult',.48],['ult',.80]]){
    await p.evaluate(([slot,k])=>{const {p}=bfFixture(null,true,1);render();ctx.save();ctx.setTransform(RS,0,0,RS,0,0);CINE_ART.buffett(p,{slot,progress:k},ctx);ctx.restore();},[slot,k]);await save('film-'+slot+'-'+k);
   }
  }
  const holds=await p.evaluate(()=>['beam','ult'].map(slot=>{
    const {p,e}=bfFixture(slot,true,1),snap=()=>[G.frame,G.pvp.time,p.state,p.meter,p.cds.beam,e.hp,pst(p).casts[slot==='beam'?3:4]];
    const pre=snap();step();const a=pvpCinematicView(),trigger=snap();
    for(let i=0;i<12;i++){step();render();}const inside=snap(),prog=pvpCinematicView()?.progress;
    let n=0;while(G.cine&&n++<150)step();
    return {slot,pre,trigger,inside,prog,cue:[a?.slot,a?.duration],end:snap()};
  }));
  for(const r of holds){assert.deepEqual(r.cue,[r.slot,r.slot==='beam'?73:101]);assert.deepEqual(r.pre,r.trigger);assert.deepEqual(r.pre,r.inside);assert.ok(r.prog>0&&r.end[0]===r.pre[0]+1&&r.end[6]===1);}
  assert.deepEqual(errors,[]);console.log('PASS real PvP F/U hold 73/101 ticks, original cast released once, native-scale geometry, correct effect links, distinct film and audio sequence');
  if(process.argv.includes('--online'))await online(browser);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function online(b){
 const host=await(await b.createBrowserContext()).newPage(),guest=await(await b.createBrowserContext()).newPage(),errs=[];
 for(const p of [host,guest]){
  p.on('pageerror',e=>errs.push(e.message));await p.setViewport({width:1280,height:720});await p.goto(url);
  await p.evaluate(()=>{
   window.buffettFilms={};const base=CINE_ART.buffett,local=typeof CINE_F_LOCAL==='undefined'?null:CINE_F_LOCAL.buffett;
   const mark=c=>window.buffettFilms[c.id]||={n:0,s:0,p:0};
   const fn=(p,c,g)=>{const a=mark(c);a.n++;a.p=c.progress;(c.slot==='beam'&&local?local:base)(p,c,g);};fn.sound=(c,p)=>{mark(c).s++;base.sound(c,p);};
   CINE_ART.buffett=fn;if(local)CINE_F_LOCAL.buffett=fn;
  });
 }
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>NET.hostPeer,{timeout:15000});
 await guest.evaluate(()=>{MYLINE=['buffett'];sendLine();});
 await host.evaluate(()=>{MYLINE=['ronaldo'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;RULES.time=180;syncPVP();});
 await new Promise(r=>setTimeout(r,730));await host.evaluate(()=>startRoom());
 for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='buffett',{timeout:16000});
 await host.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:5000});
 await host.evaluate(()=>{
  window.buffettDividends=[];
  const actual=hkArea;
  hkArea=function(p,x,y,r,a,...rest){
   const e=G.players[0],o=TICKOBJ;
   if(p!==G.players[1]||o?.kind!=='cash'||!a?.ult)return actual.call(this,p,x,y,r,a,...rest);
   const before=e.hp,eligible=pvpHittable(e);
   const n=actual.call(this,p,x,y,r,a,...rest);
   window.buffettDividends.push({t:o.t,eligible,loss:Math.round((before-e.hp)*1e4)/1e4,state:e.state,dx:e.x-o.x,dy:e.y-o.y,z:e.z});
   return n;
  };
 });
 for(const slot of ['gale','root','vac','beam','ult']){
  const cinema=slot==='beam'||slot==='ult';
  if(cinema)await host.waitForFunction(()=>G.frame>=(G.cineNext||0),{timeout:9000});
  await host.evaluate(slot=>{
   const [e,p]=G.players,y=(GT+GB)/2;
   G.hk=[];G.truck=null;G.pvp.chaos=false;
   Object.assign(e,{x:433,y,z:0,vx:0,vy:0,vz:0,face:1,inv:0,state:'idle',hp:800,maxHp:800,stun:0,rooted:0,hardStun:0,pinUntil:0});
   Object.assign(p,{x:565,y,z:0,vx:0,vy:0,vz:0,face:-1,inv:0,hp:55,maxHp:120,meter:slot==='ult'?ultCost(1,p):190,state:'idle',stun:0,rooted:0,hardStun:0});
  },slot);
  await guest.evaluate(slot=>{devRelease(DEV.solo,slot);devPress(DEV.solo,slot);},slot);
  let cue=0;
  if(cinema){
   for(const p of [host,guest])await p.waitForFunction(s=>pvpCinematicView()?.slot===s&&pvpCinematicView()?.player===1,{timeout:7100},slot);
   const h=()=>host.evaluate(()=>[pvpCinematicView().id,G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter]);
   const g=()=>guest.evaluate(()=>[pvpCinematicView().id,G.frame,G.players[0].hp]);
   const H=await h(),G=await g();cue=H[0];await new Promise(r=>setTimeout(r,131));assert.deepEqual(H,await h());assert.deepEqual(G,await g());assert.equal(H[0],G[0]);
   if(shots)fs.writeFileSync(path.join(shots,'online-'+slot+'.png'),Buffer.from(await guest.evaluate(()=>cv.toDataURL().split(',')[1]),'base64'));
  }
  await guest.waitForFunction(slot=>{
    const [e,p]=G.players,L=G.hk.filter(o=>o.by===p);
    if(pvpCinematicView())return false;
    if(slot==='gale')return p.cast==='bfdip'&&p.x<535&&L.some(o=>o.kind==='bf-scene'&&o.a===1&&o.px===325);
    if(slot==='root')return L.some(o=>o.kind==='bf-scene'&&o.a===2&&o.r===64&&o.tg===e);
    if(slot==='vac')return L.some(o=>o.kind==='moat')&&L.some(o=>o.kind==='bf-scene'&&o.a===3&&o.tg===e);
    if(slot==='beam')return L.some(o=>o.kind==='chart'&&o.a===-1)&&e.hp<800;
    return e.hp<800&&L.some(o=>o.kind==='cash')&&L.some(o=>o.kind==='bf-scene'&&o.a===4&&o.tg===e);
  },{timeout:8500},slot);
  if(process.argv.includes('--root90-proof')&&['root','vac'].includes(slot)){
   await host.waitForFunction(()=>G.players[0]?.state==='idle'&&G.players[0].pinUntil-G.frame>=45,{timeout:4000});
   await guest.waitForFunction(()=>!!(G.players[0]?.netStatus&STATUS_FX.root),{timeout:3000});
   const end=await host.evaluate(()=>{
    const e=G.players[0],end=e.pinUntil,previous=step;window.buffettRootMotion={start:e.x,end,pinned:null,released:null};
    step=function(...args){const r=previous.apply(this,args),w=window.buffettRootMotion;
      if(G.frame===end-1)w.pinned=[e.x,pinned(e),!!e.inp?.held?.left];
      if(G.frame===end+6){w.released=[e.x,pinned(e),!!e.inp?.held?.left];step=previous;}
      return r;};return end;
   });
   await host.bringToFront();await host.keyboard.down('ArrowLeft');
   await host.waitForFunction(()=>!!window.buffettRootMotion?.released,{timeout:4000});
   await host.keyboard.up('ArrowLeft');
   const w=await host.evaluate(()=>window.buffettRootMotion);
   assert.deepEqual(w.pinned,[w.start,true,true]);assert.equal(w.released[1],false);assert.equal(w.released[2],true);
   assert.ok(w.released[0]<w.start-5,JSON.stringify(w));
   await guest.waitForFunction(x=>!(G.players[0]?.netStatus&STATUS_FX.root)&&G.players[0].x<x-5,{timeout:3500},w.start);
   console.log('PASS linked actual held movement '+slot+' '+JSON.stringify(w));
  }
  if(slot==='ult'){
   await host.waitForFunction(()=>window.buffettDividends?.length===5,{timeout:10000});
   const {pulses,hp}=await host.evaluate(()=>({pulses:window.buffettDividends,hp:G.players[0].hp}));
   assert.deepEqual(pulses.map(p=>p.t),[30,90,150,210,270]);
   assert.ok(pulses.every(p=>p.eligible&&p.loss>0&&p.state!=='down'),JSON.stringify(pulses));
   await guest.waitForFunction(hp=>Math.abs(G.players[0]?.hp-hp)<=.5,{timeout:4500},hp);
   console.log('PASS Buffett real Internet-relay all five damage pulses '+JSON.stringify(pulses)+' host lost '+(800-hp).toFixed(4)+' and guest agreed');
  }
  if(cinema)for(const p of [host,guest]){
   const a=await p.evaluate(id=>window.buffettFilms[id],cue);assert.ok(a?.n>5&&a?.s===1&&a?.p>.66);
  }
  assert.equal(await host.evaluate(k=>pst(G.players[1]).casts[['gale','root','vac','beam','ult'].indexOf(k)],slot),1);
  console.log('PASS true guest '+slot+' actor linkage, original cast'+(cinema?', authored hold and cue once on both':''));
 }
 if(process.argv.includes('--counterplay')){
  for(const fixture of ['leave-and-reenter','separate-throw']){
   await host.waitForFunction(()=>G.frame>=(G.cineNext||0)&&!G.hk.some(o=>o.kind==='cash'),{timeout:8000});
   await host.evaluate(fixture=>{
    const [e,p]=G.players,y=fixture==='leave-and-reenter'?GB-19:(GT+GB)/2;
    window.buffettDividends=[];
    Object.assign(e,{x:fixture==='separate-throw'?520:433,y,z:0,vx:0,vy:0,vz:0,face:1,inv:0,state:'idle',t:0,hp:800,maxHp:800,stun:0,hardStun:0,pinUntil:0});
    Object.assign(p,{x:565,y,z:0,vx:0,vy:0,vz:0,face:-1,inv:0,hp:100,maxHp:120,meter:ultCost(1,p),ultCool:0,ultRecovery:0,state:'idle',t:0,stun:0,hardStun:0,pinUntil:0});
   },fixture);
   await guest.waitForFunction(x=>G.players[0]?.x===x&&G.players[0]?.hp===800,{timeout:5000},fixture==='separate-throw'?520:433);
   await guest.evaluate(()=>devRelease(DEV.solo,'ult'));
   await guest.keyboard.press('i');
   const pulses=async count=>host.waitForFunction(n=>window.buffettDividends.length>=n,{timeout:10500},count);
   await pulses(1);
   if(fixture==='leave-and-reenter'){
    await host.bringToFront();
    await host.keyboard.down('w');
    await host.waitForFunction(()=>G.players[0].y<403,{timeout:3500});
    await host.keyboard.up('w');
    await pulses(2);
    await host.keyboard.down('s');
    await host.waitForFunction(()=>G.players[0].y>458,{timeout:3500});
    await host.keyboard.up('s');
   }else{
    await host.waitForFunction(()=>G.players[1].state==='idle'&&G.hk.some(o=>o.kind==='cash'&&o.t>=57),{timeout:5000});
    await guest.keyboard.press('u');
    await host.waitForFunction(()=>G.players[0].state==='held',{timeout:3500});
    await guest.keyboard.press('u');
    await host.waitForFunction(()=>G.players[0].state!=='held'&&G.players[0].hp<791,{timeout:3500});
   }
   await pulses(5);
   const {pulses:got,hp}=await host.evaluate(()=>({pulses:window.buffettDividends,hp:G.players[0].hp}));
   assert.deepEqual(got.map(p=>p.t),[30,90,150,210,270]);
   assert.ok(got[0].loss>0&&got[4].loss>0,JSON.stringify(got));
   if(fixture==='leave-and-reenter'){
    assert.ok(got[1].loss===0&&got[1].eligible&&Math.abs(got[1].dy)>79&&got[2].loss>0,JSON.stringify(got));
   }else{
    assert.ok(got.slice(1,4).some(r=>r.loss===0&&(!r.eligible||r.z>=49)),JSON.stringify(got));
   }
   await guest.waitForFunction(h=>Math.abs(G.players[0]?.hp-h)<=.5,{timeout:4500},hp);
   console.log('PASS Buffett genuine online '+fixture+' '+JSON.stringify(got));
  }
 }
 assert.deepEqual(errs,[]);
}
