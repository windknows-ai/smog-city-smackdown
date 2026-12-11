'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:51951/';
(async()=>{const errors=[], b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
try{
 async function page(auto){const p=await(await b.createBrowserContext()).newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.text().includes('Cinematic artwork skipped'))errors.push(m.text());});await p.setViewport({width:960,height:540});if(!auto)await p.evaluateOnNewDocument(()=>{window.requestAnimationFrame=()=>1;});await p.goto(url,{waitUntil:'domcontentloaded'});return p;}
 const p=await page(false);
 assert.deepEqual(await p.evaluate(()=>CINE_PROFILE.tesla),{beam:.83,ult:1.87},'separate authored Tesla clock profiles');
 await p.evaluate(()=>warmCombatFighter('tesla'));
 const assets=['pose-wire','pose-coil','pose-cage','pose-ray','pose-raise','pose-conduct','coil','cage','lens','tower','arc','case','stage'];
 await p.waitForFunction(keys=>keys.every(k=>fxOk('ts-auth-'+k))&&SPR.tesla?.naturalWidth,{polling:75},assets);

 const stats=await p.evaluate(()=>{
  const get=(k,a)=>G.hk.find(o=>o.kind===k&&(a===undefined||o.a===a)),run=n=>{while(n-->0)step();};
  function reset(mode,lv=1,tx=400,dy=0){
   toTitle();startTraining('tesla',mode);
   Object.assign(G.training,{collapsed:true,level:lv,noCooldown:false,unlimitedEnergy:false,invincible:false,sparring:false});
   DEV.solo.held={};DEV.solo.pressed={};
   const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
   Object.assign(p,{x:280,y,z:0,vx:0,vy:0,vz:0,face:1,inv:0,state:'idle',t:0,meter:310,ultCool:0,ultRecovery:0});
   Object.assign(e,{x:tx,y:y+dy,z:0,vx:0,vy:0,face:-1,inv:0,state:mode?'idle':'move',hp:900,maxHp:900});
   ME=p;return[p,e,y];
  }
  function tap(k){DEV.solo.pressed[k]=true;step(); if(k==='beam') for(let i=0;i<80&&G.cine;i++)step();}
  function pose(p,key){let seen=false;const d=ctx.drawImage;ctx.drawImage=function(i,...z){seen||=i===FXI['ts-auth-pose-'+key];return d.call(this,i,...z);};try{drawPlayer(p);}finally{ctx.drawImage=d;}return seen;}
  const stats=[];
  for(const mode of [false,true]){
   let [p,e,y]=reset(mode);tap('gale');run(5);const relay=get('ts-path',1);
   const q=[pose(p,'wire'),p.x>280,e.hp<900,relay?.pts?.length===2,!!get('ts-contact',1)];
   [p,e,y]=reset(mode,1,910);tap('gale');run(5);
   q.push(p.x===480,get('ts-path',1)?.pts?.at(-1)?.[0]===480,e.hp===900);

   [p,e,y]=reset(mode,1,315);tap('root');run(8);const neutral=get('coil');
   const e0=[pose(p,'coil'),neutral?.y===y,neutral?.r===0,neutral?.life===360];
   run(28);const pulse=e.hp<900,first=!!get('ts-path',2);
   [p,e,y]=reset(mode,1,315);DEV.solo.held.down=true;tap('root');run(3);const predicted=get('ts-anchor')?.y;run(5);DEV.solo.held.down=false;
   const down=get('coil'),dy=down?.y;
   [p,e,y]=reset(mode,1,315);DEV.solo.held.up=true;tap('root');run(8);DEV.solo.held.up=false;
   const up=get('coil'),ecase=[...e0,pulse,first,dy===Math.min(GB,y+68),up?.y===Math.max(GT,y-68),down?.x===neutral?.x,predicted===dy];

   [p,e,y]=reset(mode,1,345);tap('vac');run(3);const cage=get('cage'),invu=p.inv;
   const r0=[pose(p,'cage'),cage?.life===120,mode?invu===0:invu>90];
   p.x=287;run(23);
   const r=[...r0,e.hp<900,cage?.x===287,!!get('ts-contact',3),!!get('ts-path',3)];

   [p,e,y]=reset(mode,1,510);tap('beam');run(7);
   const guide=get('ts-tell'),f0=[pose(p,'ray'),p.meter===260,guide?.r===40,e.hp===900,!G.cine];
   for(let i=0;i<48&&!get('ray');i++)step();
   const ray=get('ray'),f=[...f0,ray?.b===30,ray?.px===280,e.hp<900,!!get('ts-contact',4)];
   [p,e,y]=reset(mode,1,510,63);tap('beam');run(45);
   f.push(e.hp===900,!!get('ray'));

   [p,e,y]=reset(mode,1,465);p.meter=ultCost(1,p);startUlt();const u0=pose(p,'raise');
   run((mode&&HULT.tesla.pvpStage)?Math.ceil(HULT.tesla.pvpStage.fireAt*31/42):31);const u1=pose(p,'conduct');
   const sequence=[];const old=ctx.drawImage,oldPlayer=drawPlayer;
   drawPlayer=(q,...args)=>{if(q===p)sequence.push('body');return oldPlayer(q,...args);};
   ctx.drawImage=function(im,...a){if(im===FXI['ts-auth-case'])sequence.push('case');if(im===FXI['ts-auth-tower'])sequence.push('tower');return old.call(this,im,...a);};
   try{G.flash=0;render();}finally{ctx.drawImage=old;drawPlayer=oldPlayer;}
   const pre=sequence.lastIndexOf('case')>sequence.lastIndexOf('body')&&sequence.includes('body');
   for(let i=0;i<100&&!get('tower');i++)step();
   const tower=get('tower'),origin=tower?.x,hit=e.hp<900;
   p.x=923;G.hitstop=0;run(53);
   const sequence2=[];
   drawPlayer=(q,...args)=>{if(q===p)sequence2.push('body');return oldPlayer(q,...args);};
   ctx.drawImage=function(im,...a){if(im===FXI['ts-auth-tower'])sequence2.push('tower');if(im===FXI['ts-auth-arc'])sequence2.push('arc');return old.call(this,im,...a);};
   try{G.flash=0;render();}finally{ctx.drawImage=old;drawPlayer=oldPlayer;}
   const after=sequence2.includes('tower')&&sequence2.includes('body')&&sequence2.includes('arc')
     &&sequence2.lastIndexOf('tower')<sequence2.indexOf('body')&&sequence2.lastIndexOf('arc')>sequence2.indexOf('body');
   stats.push({mode,q,e:ecase,r,f,u:[u0,u1,pre,after,hit,origin===280,tower?.x===origin,tower?.life===480,!G.cine]});
  }
  return stats;
 });
 console.log(JSON.stringify(stats));
 for(const m of stats)for(const [key,n] of Object.entries({q:8,e:10,r:7,f:11,u:9}))assert.deepEqual(m[key],Array(n).fill(true),key+' '+m.mode);
 const boundary=await p.evaluate(()=>{
  function reset(mode,lv){
   toTitle();startTraining('tesla',mode);Object.assign(G.training,{collapsed:true,level:lv,invincible:false});
   DEV.solo.held={};DEV.solo.pressed={};const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
   Object.assign(p,{x:210,y,z:0,face:1,inv:0,state:'idle',meter:310});
   Object.assign(e,{x:398,y,z:0,face:-1,inv:0,state:'idle',hp:950,maxHp:950});ME=p;return[p,e,y];
  }
  let [p,e,y]=reset(false,3);
  p.buf.beam=6;trySkills();
  const rray=()=>G.hk.find(o=>o.kind==='ray');
  for(let i=0;i<50&&!rray();i++)step();
  const ray=rray(),first=e.hp<950,stay=e.hp;
  G.hitstop=0;for(let i=0;i<12;i++){e.x=398;e.y=y;e.z=0;step();}
  const burn=e.hp<stay;
  [p,e,y]=reset(false,3);p.buf.vac=6;trySkills();
  const rCage=()=>G.hk.find(o=>o.kind==='cage');
  for(let i=0;i<8&&!rCage();i++)step();
  const cage=rCage();e.x=337;e.y=y;
  for(let i=0;i<190&&rCage();i++){e.x=337;e.y=y;e.z=0;step();}
  const burst=e.hp<950&&G.hk.some(o=>o.kind==='ts-path'&&o.a===3&&o.pts?.length===10);
  [p,e,y]=reset(false,3);p.buf.root=6;trySkills();for(let i=0;i<11;i++)step();
  const coil=G.hk.find(o=>o.kind==='coil'),coilTier=coil?.a===3&&coil?.life===480&&coil?.b>0;
  [p,e,y]=reset(true,1);SIG.tesla.proc(p,e);const passive=e.hp<950&&G.hk.some(o=>o.kind==='ts-path'&&o.a===6);
  [p,e,y]=reset(false,1);p.meter=ultCost(1,p);startUlt();
  const get=()=>G.hk.find(o=>o.kind==='tower');
  for(let i=0;i<110&&!get();i++)step();
  const f=[];G.hitstop=0;
  for(let i=0;i<103;i++){
   const o=get(),prev=o.t;e.x=o.t<50?953:413;e.y=y;e.z=0;step();
   if(o.t!==prev&&o.t%24===0&&o.t>=48)f.push([o.t,G.hk.some(k=>k.kind==='ts-path'&&k.a===5&&k.t<=1)]);
  }
  return {first,burn,bwidth:ray?.b,blife:ray?.life,clevel:cage?.a,clife:cage?.life,burst,coilTier,passive,f};
 });
 assert.deepEqual(boundary,{first:true,burn:true,bwidth:46,blife:48,clevel:3,clife:150,burst:true,coilTier:true,passive:true,f:[[48,false],[72,true],[96,true]]});
 const stage=await p.evaluate(()=>{
  toTitle();startTraining('tesla',true);const p=G.players[0],arr=[];
  for(const slot of ['beam','ult'])for(const progress of [.12,.34,.62,.84]){
   ctx.clearRect(0,0,960,540);(slot==='beam'?CINE_F_LOCAL.tesla:CINE_ART.tesla)(p,{slot,progress},ctx);
   const d=ctx.getImageData(0,0,960,540).data;let n=0,h=0,out=0;
   for(let i=0;i<d.length;i+=48){h=(h*31+d[i]+d[i+1]*3+d[i+2]*7)>>>0;if(d[i+3]){n++;const x=i/4%960,y=Math.floor(i/(4*960));if(Math.abs(x-p.x)>136||y<p.y-115||y>p.y+9)out++;}}
   arr.push({slot,progress,n,h,out});
  }return arr;
 });
 assert.equal(new Set(stage.map(x=>x.h)).size,8);
 assert.ok(stage.filter(x=>x.slot==='beam').every(x=>x.n>50&&x.n<1550&&x.out===0));
 assert.ok(stage.filter(x=>x.slot==='ult').every(x=>x.n>20000));
 if(process.env.TS_SHOTS)for(const f of stage.filter(x=>x.progress===.34||x.progress===.62)){
  await p.evaluate(({slot,progress})=>{const a=G.players[0];ctx.clearRect(0,0,960,540);(slot==='beam'?CINE_F_LOCAL.tesla:CINE_ART.tesla)(a,{slot,progress},ctx);},f);
  await p.screenshot({path:path.join(process.env.TS_SHOTS,f.slot+'-'+f.progress+'.jpg'),quality:80});
 }
 await p.close();
 if(process.env.TS_NET==='1'){
  const host=await page(true),guest=await page(true),both=[host,guest];
  for(const p of both){
   await p.keyboard.press('KeyX');
   await p.evaluate(()=>{
    const orig=CINE_ART.tesla,local=CINE_F_LOCAL.tesla;window.tsProof={rows:[],audio:[]};
    const spy=(p,c,g,draw)=>{tsProof.rows.push([c.id,c.slot,c.progress,G.frame,G.players.map(p=>p.hp)]);return draw(p,c,g);};
    CINE_ART.tesla=(p,c,g)=>spy(p,c,g,orig);CINE_F_LOCAL.tesla=(p,c,g)=>spy(p,c,g,local);
    CINE_ART.tesla.sound=(c,p)=>{tsProof.audio.push([c.id,AC?.state]);return orig.sound(c,p);};
   });
  }
  await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:18000});
  await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:18000});
  await guest.evaluate(()=>{MYLINE=['tesla'];sendLine();});
  await host.evaluate(()=>{MYLINE=['tesla'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
  await new Promise(r=>setTimeout(r,800));await host.evaluate(()=>startRoom());
  for(const p of both)await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[0]?.cls==='tesla'&&G.players[1]?.cls==='tesla',{timeout:20000});
  for(const [slot,id,fx] of [['gale',1,'ts-path'],['root',1,'coil'],['vac',1,'cage'],['beam',1,'ray'],['ult',0,'tower']]){
   await host.waitForFunction(()=>G.frame>=(G.cineNext||0));
   await host.evaluate((slot,i)=>{
    const y=(GT+GB)/2;G.hk=[];G.truck=null;G.hitstop=0;G.pvp.chaos=false;
    for(const [j,p] of G.players.entries()){
     Object.assign(p,{x:j?470:398,y,z:0,vz:0,vx:0,vy:0,face:j?-1:1,inv:0,state:'idle',t:0,hp:650,maxHp:650,ultCool:0,ultRecovery:0});
     p.meter=i===j?(slot==='ult'?ultCost(1,p):160):0;p.cds[slot]=0;p.buf[slot]=0;
    }
   },slot,id);
   await both[id].evaluate(s=>{if(s==='root')devPress(DEV.solo,'down');devPress(DEV.solo,s);},slot);
   if(slot==='beam'||slot==='ult'){
    const cueId=await host.waitForFunction((s,i)=>G.cine?.slot===s&&G.cine.player===i&&G.cine.id,{timeout:12000},slot,id).then(x=>x.jsonValue());
    for(const pg of both){
     await pg.waitForFunction(id=>tsProof.rows.some(r=>r[0]===id&&r[2]>.76),{timeout:10000,polling:100},cueId).catch(async e=>{
      const context=await pg.evaluate(id=>({visibility:document.visibilityState,frame:G.frame,
       active:pvpCinematicView()?.id,matching:tsProof.rows.filter(row=>row[0]===id).slice(-3),
       last:tsProof.rows.slice(-3),audio:tsProof.audio}),cueId);
      console.error('Tesla cue wait:',pg===host?'host':'guest',slot,cueId,JSON.stringify(context));throw e;
     });
     const seen=await pg.evaluate(id=>({rows:tsProof.rows.filter(r=>r[0]===id),audio:tsProof.audio.filter(r=>r[0]===id)}),cueId);
     assert.ok(seen.rows.length>=4);assert.equal(new Set(seen.rows.map(r=>r[3])).size,1);
     assert.ok(seen.rows.every(r=>r[4].every(x=>x===650)));
     assert.deepEqual(seen.audio,[[cueId,'running']]);
    }
   }
   for(const pg of both){
    await pg.waitForFunction((k,j)=>G.hk?.some(o=>o.kind===k&&o.by?.idx===j),{timeout:9000},fx,id);
    if(slot==='root')assert.equal(await pg.evaluate(()=>G.hk.find(o=>o.kind==='coil').r),1);
    if(slot==='gale'||slot==='beam'||slot==='ult')await pg.waitForFunction(j=>G.players.find(p=>p.idx!==j)?.hp<650,{timeout:8500},id);
   }
   await both[id].evaluate(s=>{devRelease(DEV.solo,s);if(s==='root')devRelease(DEV.solo,'down');},slot);
   console.log('Actual host/guest:',slot);
  }
  for(const slot of ['root','vac']){
   await host.waitForFunction(()=>G.frame>=(G.cineNext||0)&&!G.cine&&!G.ultStage,{timeout:10000});
   await host.evaluate(slot=>{
    G.hk=[];G.hitstop=0;const y=(GT+GB)/2,[d,p]=G.players;
    Object.assign(d,{x:432,y,z:0,vx:0,vy:0,vz:0,pinUntil:0,rooted:0,inv:0,state:'idle',t:0,guard:0,barrier:0,face:1,hp:650,maxHp:650});
    Object.assign(p,{x:475,y,z:0,vx:0,vy:0,vz:0,pinUntil:0,rooted:0,inv:0,state:'idle',t:0,face:-1,meter:160,hp:650,maxHp:650});
    p.cds[slot]=0;p.buf[slot]=0;
    const original=step;
    window.tsHold={start:null,until:null,left:null,x:null,drift:0};
    step=function(...args){
     const r=original(...args),h=window.tsHold,target=G.players[0],active=target.pinUntil>G.frame;
     if(active&&h.start===null){h.start=G.frame;h.until=target.pinUntil;h.x=target.x;devPress(DEV.solo,'left');}
     if(active&&h.start!==null)h.drift=Math.max(h.drift,Math.abs(h.x-target.x));
     if(!active&&h.start!==null&&h.left===null){h.left=G.frame;step=original;}
     return r;
    };
   },slot);
   await guest.evaluate(s=>{devRelease(DEV.solo,s);devPress(DEV.solo,s);},slot);
   const proof=await host.waitForFunction(()=>tsHold.start!==null,{timeout:12000}).then(()=>host.evaluate(()=>tsHold));
   assert.equal(proof.until-proof.start,90);
   await host.waitForFunction(()=>G.frame>=tsHold.until-7,{timeout:6000});
   const remoteX=await guest.evaluate(()=>G.players[0].x);
   assert.ok(Math.abs(remoteX-proof.x)<2);
   await host.waitForFunction(()=>tsHold.left!==null&&G.players[0].x<tsHold.x-8,{timeout:6000});
   await guest.waitForFunction(x=>G.players[0].x<x-8,{timeout:6000},proof.x);
   const finish=await host.evaluate(()=>{devRelease(DEV.solo,'left');return tsHold;});
   await guest.evaluate(s=>devRelease(DEV.solo,s),slot);
   assert.equal(finish.left-finish.start,90);assert.ok(finish.drift<.01);
   console.log('Actual linked Tesla root, held actual host input and resumed on both:',slot,JSON.stringify(finish));
  }
 }

}finally{await b.close();}
assert.deepEqual(errors,[]);
})().catch(e=>{console.error(e);process.exitCode=1;});
