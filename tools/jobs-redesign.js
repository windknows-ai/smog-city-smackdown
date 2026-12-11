'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:51938/';
(async()=>{
 const browser=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 const errors=[];
 async function open(auto){
  const p=await (await browser.createBrowserContext()).newPage();p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.text().includes('Cinematic artwork skipped'))errors.push(m.text());});
  await p.setViewport({width:960,height:540});if(!auto)await p.evaluateOnNewDocument(()=>{window.requestAnimationFrame=()=>1;});await p.goto(url);return p;
 }
 try{
  const p=await open(false),assets=['swipe','remote','lens','trim','reveal','laptop'];
  assert.deepEqual(await p.evaluate(()=>CINE_PROFILE.jobs),{beam:.80,ult:1.72},'Jobs opts into the clock with local-only F');
  assert.ok(await p.evaluate(()=>typeof JOBS_ART.fLocal==='function'&&CLASSES.jobs.sk.every(([k])=>CST.includes(k))));
  const art=['tablet','laptop','remote','lens','swipe','refract','stage'];
  assert.ok(await p.evaluate(keys=>keys.every(k=>Object.hasOwn(FXI,'jobs-paint-'+k)),art),'finished Jobs set registers all independent painted materials');
  await p.waitForFunction(keys=>keys.every(k=>fxOk('jobs-paint-'+k)),{timeout:15000},art);
  const transparency=await p.evaluate(keys=>keys.slice(0,-1).every(k=>{
   const c=document.createElement('canvas'),im=FXI['jobs-paint-'+k];c.width=im.naturalWidth;c.height=im.naturalHeight;const g=c.getContext('2d');g.drawImage(im,0,0);
   const alpha=[g.getImageData(0,0,1,1).data[3],g.getImageData(c.width-1,0,1,1).data[3],g.getImageData(0,c.height-1,1,1).data[3],g.getImageData(c.width-1,c.height-1,1,1).data[3]];
   return alpha.every(a=>a<12);
  }),art);
  assert.ok(transparency,'painted effects use actual alpha, not backdrop rectangles');
  const display=await p.evaluate(()=>{
   toTitle();startTraining('jobs',true);const p=G.players[0],old=ctx.drawImage,calls=new Set();
   ctx.drawImage=function(im,...a){for(const k of ['tablet','laptop','remote','lens','swipe','refract','stage'])if(FXI['jobs-paint-'+k]===im)calls.add(k);return old.call(this,im,...a);};
   try{
    JOBS_ART.fLocal(p,{slot:'beam',progress:.65},ctx);JOBS_ART.cinema(p,{slot:'ult',progress:.88},ctx);
    const o={by:p,x:p.x,y:p.y,z:35,life:22,t:7,a:1,b:1,r:6,pts:[[p.x-70,p.y],[p.x,p.y]]};
    JOBS_ART.focus(ctx,o);JOBS_ART.field(ctx,o);JOBS_ART.track(ctx,o);JOBS_ART.refract(ctx,o);JOBS_ART.product(ctx,{...o,a:2});
   }finally{ctx.drawImage=old;}return [...calls].sort();
  });
  assert.deepEqual(display,[...art].sort(),'actual renderer paints the authored material sprites, not just preloading them');
  await p.waitForFunction(keys=>keys.every(k=>fxOk('jobs-pose-'+k)),{timeout:15000},assets);
  const status=await p.evaluate(()=>{
   const run=n=>{while(n-->0)step();},kind=k=>G.hk.find(o=>o.kind===k);
   function reset(mode,lv=1){
    toTitle();startTraining('jobs',mode);Object.assign(G.training,{collapsed:true,level:lv,noCooldown:false,unlimitedEnergy:false,invincible:false,sparring:false});
    const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
    Object.assign(p,{x:254,y,z:0,vz:0,vx:0,vy:0,face:1,inv:0,state:'idle',meter:300,ultCool:0,ultRecovery:0});
    Object.assign(e,{x:442,y,z:0,vz:0,vx:0,vy:0,face:-1,inv:0,state:mode?'idle':'move',hp:820,maxHp:820});
    ME=p;return[p,e];
   }
   const cast=(p,k)=>{p.buf[k]=5;trySkills();};
   function pose(p,k){let f=false;const orig=ctx.drawImage;ctx.drawImage=function(i,...a){f||=i===FXI['jobs-pose-'+k];return orig.call(this,i,...a);};try{drawPlayer(p);}finally{ctx.drawImage=orig;}return f;}
   const out=[];
   for(const mode of [false,true]){
    let [p,e]=reset(mode);const y=p.y;cast(p,'gale');run(7);
    const q0=[p.x>254,p.y===y,!!kind('jb-track'),pose(p,'swipe')];
    devPress(DEV.solo,'up');run(2);devRelease(DEV.solo,'up');const y0=p.y;
    devPress(DEV.solo,'down');run(3);devRelease(DEV.solo,'down');
    const q=[...q0,p.jbs?.turned===true,p.y<y0 && y0<y];

    [p,e]=reset(mode);e.y-=44;cast(p,'root');devPress(DEV.solo,'up');run(10);devRelease(DEV.solo,'up');
    const ee=[e.keynoteBy===p,kind('screen')?.tg===e,e.keynoteUntil-G.frame>340,pose(p,'remote'),kind('jb-focus')?.a===-1];

    [p,e]=reset(mode);cast(p,'vac');run(6);const r0=kind('rdf');
    const proj={owner:'enemy',kind:'wave',life:40,x:p.x+93,y:p.y+17,z:43,vx:-4,vy:0};
    const safe={...proj,life:42,x:p.x+151};G.proj.push(proj,safe);hkBlock();
    const r=[!!r0,JSON.stringify(r0.block)==='[150,80]',proj.life===0,safe.life===42,!!kind('jb-refraction'),pose(p,'lens')];
    G.proj=[];

    [p,e]=reset(mode);e.keynoteBy=p;e.keynoteK=1.3;e.keynoteUntil=G.frame+160;cast(p,'beam');const cost=p.meter===250;devPress(DEV.solo,'up');run(15);devRelease(DEV.solo,'up');
    const cut=kind('cut'),f=[cost,cut?.tg===e,cut?.r===1,e.hp<820,pose(p,'trim'),!G.cine];

    [p,e]=reset(mode);p.meter=ultCost(1,p);startUlt();const up=pose(p,'reveal');
    for(let i=0;i<130&&!kind('omt');i++)step();const cue=kind('omt');
    const first=e.hp<820, old=e.hp;e.hp=820;e.inv=0;e.state=mode?'idle':'move';
    p.x=735;e.x=930;e.y=p.y;const movedOut=!inAutoRange(e,254,p.y);
    for(let i=0;i<145;i++){e.x=930;e.y=p.y;step();}
    const u=[up,first,!!cue,e.hp<820&&!G.cine,movedOut,old<820];
    out.push({mode,q,e:ee,r,f,u});
   }
   // In a real PvE training state build a second combat actor and pick two legal lanes.
   let [j,a]=reset(false);const c=mkEnemy(a.type,1);
   Object.assign(a,{x:435,y:j.y+42,hp:850,maxHp:850});Object.assign(c,{x:556,y:j.y-42,z:0,hp:850,maxHp:850});
   G.enemies.push(c);
   cast(j,'root');devPress(DEV.solo,'up');run(10);devRelease(DEV.solo,'up');
   const chosen=(c.keynoteBy===j&&a.keynoteBy!==j);
   j.state='idle';j.t=0; j.inv=0; j.cds.beam=0;
   cast(j,'beam');devPress(DEV.solo,'up');run(15);devRelease(DEV.solo,'up');
   const planned=kind('cut')?.tg===c&&kind('cut')?.r===1&&c.hp<850&&a.hp===850;
   [j,a]=reset(false);
   a.y=j.y+38;cast(j,'root');devPress(DEV.solo,'up');run(10);devRelease(DEV.solo,'up');
   const empty=!kind('screen')&&kind('jb-focus')?.a===-1&&!kind('jb-focus')?.tg;
   j.state='idle';j.t=0;j.inv=0;j.cds.beam=0;
   cast(j,'beam');devPress(DEV.solo,'up');run(15);devRelease(DEV.solo,'up');
   const fallback=kind('cut')?.tg===a&&kind('cut')?.r===0&&a.hp<820;
   [j,a]=reset(true);a.keynoteBy=j;a.keynoteK=1.3;a.keynoteUntil=G.frame+200;
   const source=mkSrc(j,'beam');source.used.set(a,source.cap);
   j.inp={held:{up:true}};srcRun(source,()=>HK.jbcut.fn(j,1));
   const capped=a.hp===820&&!kind('cut')&&source.used.get(a)===source.cap;
   return {out,chain:[chosen,planned],choices:[empty,fallback,capped]};
  });
  console.log(JSON.stringify(status));
  for(const m of status.out)for(const [k,n] of Object.entries({q:6,e:5,r:6,f:6,u:6}))assert.deepEqual(m[k],Array(n).fill(true),k+' '+m.mode);
  assert.deepEqual(status.chain,[true,true],'held upper lane then linked cut picks a farther marked foe over the unmarked close one');
  assert.deepEqual(status.choices,[true,true,true],'an empty selected lane misses, but a marked-priority cut falls back');
  const frames=await p.evaluate(()=>{
   const a=[];for(const slot of ['beam','ult']) for(const progress of [.15,.36,.64,.85]){
    ctx.clearRect(0,0,960,540);const actor=G.players[0],cue={slot,progress};
    if(slot==='beam'&&typeof CINE_F_LOCAL!=='undefined')CINE_F_LOCAL.jobs(actor,cue,ctx);else CINE_ART.jobs(actor,cue,ctx);
    const d=ctx.getImageData(0,0,960,540).data;let sum=0,n=0,out=0;
    for(let i=0;i<d.length;i+=48){sum=(sum*31+d[i]+d[i+1]*3+d[i+2]*7)>>>0;if(d[i+3]){n++;const x=(i/4)%960,y=Math.floor(i/(4*960));if(Math.abs(x-actor.x)>168||y<actor.y-152||y>actor.y+11)out++;}}
    a.push({slot,progress,sum,n,out,png:ctx.canvas.toDataURL('image/png')});
   }return a;
  });
  assert.equal(new Set(frames.map(f=>f.sum)).size,8);
  assert.ok(frames.filter(f=>f.slot==='beam').every(f=>f.n>55&&f.n<1700&&!f.out));
  assert.ok(frames.filter(f=>f.slot==='ult').every(f=>f.n>20000));
  if(process.env.JB_SHOTS)for(const f of frames)fs.writeFileSync(path.join(process.env.JB_SHOTS,f.slot+'-'+f.progress+'.png'),Buffer.from(f.png.split(',')[1],'base64'));
  if(process.env.JB_NET==='1'){
   const host=await open(true),guest=await open(true),pages=[host,guest];
   for(const t of pages)await t.evaluate(()=>{
    const n=CINE_ART.jobs;window.jobsProof={rows:[],audio:[],effects:[]};
    const unpack=unpackSkillFx;
    unpackSkillFx=function(...args){
     const out=unpack(...args);
     if(out?.by?.cls==='jobs')jobsProof.effects.push({kind:out.kind,owner:out.by.idx,r:out.r});
     return out;
    };
    const write=(p,c,g,draw)=>{jobsProof.rows.push([c.id,c.slot,c.progress,G.frame,G.players.map(p=>p.hp)]);return draw(p,c,g);};
    CINE_ART.jobs=(p,c,g)=>write(p,c,g,n);
    CINE_ART.jobs.sound=(c,p)=>{jobsProof.audio.push(c.id);return n.sound(c,p);};
    if(typeof CINE_F_LOCAL!=='undefined'){const local=CINE_F_LOCAL.jobs;CINE_F_LOCAL.jobs=(p,c,g)=>write(p,c,g,local);}
   });
   await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
   await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:16000});
   await guest.evaluate(()=>{MYLINE=['jobs'];sendLine();});
   await host.evaluate(()=>{MYLINE=['jobs'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
   await new Promise(r=>setTimeout(r,800));await host.evaluate(()=>startRoom());
   for(const p of pages)await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[0]?.cls==='jobs'&&G.players[1]?.cls==='jobs',{timeout:20000});
   for(const [slot,i,fx] of [['gale',1,'jb-track'],['root',1,'screen'],['vac',1,'rdf'],['beam',1,'cut'],['ult',0,'omt']]){
    await host.waitForFunction(()=>G.frame>=(G.cineNext||0));
    await host.evaluate((slot,i)=>{
     const y=(GT+GB)/2;G.hk=[];G.hitstop=0;G.truck=null;G.pvp.chaos=false;
     for(const [j,p] of G.players.entries()){
      Object.assign(p,{x:j?526:388,y:j===0&&slot==='root'?y-43:y,z:0,vz:0,vx:0,vy:0,face:j?-1:1,inv:0,state:'idle',t:0,hp:650,maxHp:650,meter:j===i?(slot==='ult'?ultCost(1,p):170):0,ultCool:0,ultRecovery:0});
      p.cds[slot]=0;p.buf[slot]=0;
     }
     if(slot==='beam'){const e=G.players[1-i];e.keynoteBy=G.players[i];e.keynoteUntil=G.frame+260;e.keynoteK=1.3;}
    },slot,i);
    await guest.evaluate(()=>{jobsProof.effects.length=0;});
    await pages[i].evaluate((s,up)=>{if(up)devPress(DEV.solo,'up');devPress(DEV.solo,s);},slot,slot==='root'||slot==='beam');
    if(slot==='beam'||slot==='ult'){
     const id=await host.waitForFunction((s,i)=>G.cine?.slot===s&&G.cine.player===i&&G.cine.id,{timeout:11000},slot,i).then(x=>x.jsonValue());
     for(const page of pages){
      await page.waitForFunction(id=>jobsProof.rows.some(x=>x[0]===id&&x[2]>.77),{timeout:10000},id);
      const got=await page.evaluate(id=>({r:jobsProof.rows.filter(x=>x[0]===id),a:jobsProof.audio.filter(x=>x===id).length}),id);
      assert.equal(got.a,1);assert.ok(got.r.every(r=>r[3]===got.r[0][3]&&r[4].every(h=>h===650)));
     }
    }
    await guest.waitForFunction((k,i)=>jobsProof.effects.some(o=>o.kind===k&&o.owner===i)||G.hk.some(o=>o.kind===k&&o.by===G.players[i]),{timeout:13000},fx,i);
    if(slot==='beam')assert.equal(await guest.evaluate(i=>jobsProof.effects.find(o=>o.kind==='cut'&&o.owner===i&&o.r===1)?.r??G.hk.find(o=>o.kind==='cut')?.r,i),1);
    if(slot==='beam'||slot==='ult')await guest.waitForFunction(i=>G.players[1-i].hp<650&&!pvpCinematicView(),{timeout:12000},i);
    await pages[i].evaluate(()=>devRelease(DEV.solo,'up'));
    console.log('Actual host/guest: '+slot);
   }
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
