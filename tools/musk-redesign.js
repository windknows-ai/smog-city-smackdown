'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:51941/';
(async()=>{
 const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 const err=[];
 async function page(auto){
  const p=await(await b.createBrowserContext()).newPage();p.on('pageerror',e=>err.push(e.message));
  p.on('console',m=>{if(m.text().includes('Cinematic artwork skipped'))err.push(m.text());});
  await p.setViewport({width:960,height:540});if(!auto)await p.evaluateOnNewDocument(()=>{window.requestAnimationFrame=()=>1;});
  await p.goto(url,{waitUntil:'domcontentloaded'});return p;
 }
 try{
  const p=await page(false);
  assert.deepEqual(await p.evaluate(()=>CINE_PROFILE.musk),{beam:.80,ult:1.82},'Musk installs real separate F/U clocks');
  const art=['boost','return','ship','tile','relay','exhaust','stage','pose-jet','pose-launch','pose-tile','pose-link','pose-ult'];
  await p.waitForFunction(keys=>keys.every(k=>fxOk('musk-auth-'+k)),{timeout:14000,polling:50},art);
  await p.waitForFunction(()=>!!sprOf({cls:'musk'}),{timeout:14000,polling:50});
  const uses=await p.evaluate(()=>{
   const names=['boost','return','ship','tile','relay','exhaust','stage'],caught=new Set();
   const clear=names.slice(0,-1).every(k=>{const i=FXI['musk-auth-'+k],c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;
     const g=c.getContext('2d');g.drawImage(i,0,0);return [[0,0],[c.width-1,0],[0,c.height-1],[c.width-1,c.height-1]].every(([x,y])=>g.getImageData(x,y,1,1).data[3]<8);});
   toTitle();startTraining('musk',true);
   const p=G.players[0],o={by:p,x:p.x,y:p.y,z:0,life:70,t:30,a:1,b:1,r:110};
   p.tileHp=40;const orig=ctx.drawImage;
   ctx.drawImage=function(i,...a){for(const k of names)if(FXI['musk-auth-'+k]===i)caught.add(k);return orig.call(this,i,...a);};
   try{
    MUSK_ART.rocket(ctx,o);MUSK_ART.drop(ctx,o);MUSK_ART.tiles(ctx,o);MUSK_ART.air(ctx,o);
    MUSK_ART.fLocal(p,{slot:'beam',progress:.55},ctx);MUSK_ART.cinema(p,{slot:'ult',progress:.62},ctx);
   }finally{ctx.drawImage=orig;}
   return [clear,caught.size];
  });
  assert.deepEqual(uses,[true,7],'painted craft, decorative effects and transparent corners are drawn by real renderer');
  const proof=await p.evaluate(()=>{
   const find=k=>G.hk.find(o=>o.kind===k),all=k=>G.hk.filter(o=>o.kind===k),run=n=>{while(n-->0)step();};
   const tap=k=>{DEV.solo.pressed[k]=true;step();};
   function reset(mode,lv=1){
    toTitle();startTraining('musk',mode);Object.assign(G.training,{collapsed:true,level:lv,noCooldown:false,unlimitedEnergy:false,invincible:false,sparring:false});
    const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
    DEV.solo.held={};DEV.solo.pressed={};
    Object.assign(p,{x:252,y,z:0,vx:0,vy:0,face:1,inv:0,state:'idle',meter:300,ultCool:0,ultRecovery:0});
    Object.assign(e,{x:542,y,z:0,vx:0,vy:0,face:-1,inv:0,state:mode?'idle':'move',hp:820,maxHp:820});
    ME=p;return[p,e];
   }
   function pose(p,key){let f=false;const old=ctx.drawImage;ctx.drawImage=function(i,...a){f||=i===FXI['musk-auth-pose-'+key];return old.call(this,i,...a);};try{drawPlayer(p);}finally{ctx.drawImage=old;}return f;}
   const result=[];
   for(const mode of [false,true]){
    let [p,e]=reset(mode);tap('gale');run(9);const flight=p.z>12&&!!find('mk-air')&&pose(p,'jet');
    tap('gale');
    const pending=!find('drop')&&p.jetRecovery?.armed===true&&p.state==='jump';
    let recovery=null;
    for(let j=0;j<140&&!recovery;j++){step();recovery=find('drop');}
    const q=[flight,pending,!!recovery,recovery?.x===p.jetX&&recovery?.y===p.jetY];

    [p,e]=reset(mode);const sy=p.y;DEV.solo.held.up=true;tap('root');run(9);DEV.solo.held.up=false;
    const old=find('rocket'),ep=pose(p,'launch');run(10);tap('root');
    const notYet=!!old&&!find('drop')&&p.falconRecovery?.armed===true;
    let eb=null;for(let j=0;j<90&&!eb;j++){step();eb=find('drop');}
    const ee=[ep,old?.b===-1,old?.y<sy,notYet,!!eb,eb?.x===p.falX&&eb?.y===p.falY];

    [p,e]=reset(mode);tap('vac');run(6);const rpose=pose(p,'tile'),initial=p.tileHp;
    if(mode)hitPvP(p,{by:e,id:'L1',dmg:9,el:'steel',chip:true},1);else hurtPlayer(p,9,1,false,'steel',e);
    const absorbed=p.tileAbs>0,smaller=p.tileHp>0&&p.tileHp<initial;G.hitstop=0;
    const tick=find('mk-tile-hurt');
    if(p.recall)HK.mkshield.recall(p);
    const r=[rpose,initial===40,absorbed,smaller,!!tick,p.tileHp===0&&!!find('mk-impact')];

    [p,e]=reset(mode);p.buf.beam=5;trySkills();const fcost=p.meter===250;run(13);
    const sf=find('sweep'),fp=pose(p,'link');
    run(31);
    const released=e.hp<820;
    G.hitstop=0;let direct=p.recall?.k==='beam'; if(direct)HK.mklink.recall(p,1);
    const back=all('sweep').find(o=>o.a<0&&o.b===1);
    const f=[fcost,fp,sf?.a===1,sf?.r===26,released,direct&&!!back,!G.cine];

    [p,e]=reset(mode);p.meter=ultCost(1,p);startUlt();const up=pose(p,'ult');
    for(let j=0;j<140&&!find('ship');j++)step();
    const s=find('ship'),landing=s?.a, past=p.x;p.x=720;
    for(let j=0;j<145&&e.hp===820;j++)step();
    const u=[up,!!s,landing===e.x||Math.abs(landing-(e.x||0))<45,s?.x===past,e.hp<820,!!find('mk-impact'),!G.cine];
    result.push({mode,q,e:ee,r,f,u});
   }
   return result;
  });
  console.log(JSON.stringify(proof));
  for(const m of proof)for(const [k,n] of Object.entries({q:4,e:6,r:6,f:7,u:7}))assert.deepEqual(m[k],Array(n).fill(true),k+' '+m.mode);
  const frames=await p.evaluate(savePng=>{
   toTitle();startTraining('musk',true);const actor=G.players[0],items=[];
   for(const slot of ['beam','ult'])for(const progress of [.14,.36,.62,.85]){
    ctx.clearRect(0,0,960,540);const cue={slot,progress};
    (slot==='beam'?CINE_F_LOCAL.musk:CINE_ART.musk)(actor,cue,ctx);
    const d=ctx.getImageData(0,0,960,540).data;let n=0,h=0,out=0;
    for(let i=0;i<d.length;i+=48){h=(h*31+d[i]+d[i+1]*3+d[i+2]*7)>>>0;if(d[i+3]){n++;const x=i/4%960,y=Math.floor(i/(4*960));if(Math.abs(x-actor.x)>165||y<actor.y-145||y>actor.y+8)out++;}}
    items.push({slot,progress,n,h,out,png:savePng?ctx.canvas.toDataURL('image/png'):null});
   }
   return items;
  },!!process.env.MK_SHOTS);
  assert.equal(new Set(frames.map(x=>x.h)).size,8);
  assert.ok(frames.filter(x=>x.slot==='beam').every(x=>x.n>50&&x.n<2300&&x.out===0));
  assert.ok(frames.filter(x=>x.slot==='ult').every(x=>x.n>20000));
  if(process.env.MK_SHOTS)for(const f of frames)fs.writeFileSync(path.join(process.env.MK_SHOTS,f.slot+'-'+f.progress+'.png'),Buffer.from(f.png.split(',')[1],'base64'));
  if(process.env.MK_NET==='1'){
   const host=await page(true),guest=await page(true),ps=[host,guest];
   for(const p of ps)await p.evaluate(()=>{
    const orig=CINE_ART.musk,loc=CINE_F_LOCAL.musk;window.mkProof={r:[],a:[]};
    const w=(p,c,g,fn)=>{mkProof.r.push([c.id,c.slot,c.progress,G.frame,G.players.map(p=>p.hp)]);return fn(p,c,g);};
    CINE_ART.musk=(p,c,g)=>w(p,c,g,orig);CINE_F_LOCAL.musk=(p,c,g)=>w(p,c,g,loc);CINE_ART.musk.sound=(c,p)=>{mkProof.a.push(c.id);return orig.sound(c,p);};
   });
   await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:18000});
   await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:18000});
   await guest.evaluate(()=>{MYLINE=['musk'];sendLine();});
   await host.evaluate(()=>{MYLINE=['musk'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
   await new Promise(r=>setTimeout(r,800));await host.evaluate(()=>startRoom());
   for(const p of ps)await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[0]?.cls==='musk'&&G.players[1]?.cls==='musk',{timeout:20000});
   for(const [slot,i,fx] of [['gale',1,'mk-air'],['root',1,'rocket'],['vac',1,'tiles'],['beam',1,'sweep'],['ult',0,'ship']]){
    await host.waitForFunction(()=>G.frame>=(G.cineNext||0));
    await host.evaluate((slot,i)=>{
     const y=(GT+GB)/2;G.hk=[];G.truck=null;G.hitstop=0;G.pvp.chaos=false;
     for(const [j,p] of G.players.entries()){
      Object.assign(p,{x:j?556:395,y,z:0,vz:0,vx:0,vy:0,face:j?-1:1,inv:0,state:'idle',t:0,hp:650,maxHp:650,meter:i===j?(slot==='ult'?ultCost(1,p):170):0,ultCool:0,ultRecovery:0});
      p.cds[slot]=0;p.buf[slot]=0;
     }
    },slot,i);
    await ps[i].evaluate(s=>devPress(DEV.solo,s),slot);
    if(slot==='beam'||slot==='ult'){
     const id=await host.waitForFunction((s,i)=>G.cine?.slot===s&&G.cine.player===i&&G.cine.id,{timeout:11000},slot,i).then(h=>h.jsonValue());
     for(const p of ps){
      await p.waitForFunction(id=>mkProof.r.some(x=>x[0]===id&&x[2]>.75),{timeout:10000},id);
      const got=await p.evaluate(id=>({r:mkProof.r.filter(x=>x[0]===id),a:mkProof.a.filter(x=>x===id).length}),id);
      assert.equal(got.a,1);assert.ok(got.r.every(r=>r[3]===got.r[0][3]&&r[4].every(h=>h===650)));
     }
    }
    await guest.waitForFunction((k,i)=>G.hk.some(o=>o.kind===k&&o.by===G.players[i]),{timeout:15000},fx,i);
    if(slot==='beam'||slot==='ult'||slot==='root')await guest.waitForFunction(id=>G.players[1-id].hp<650&&!pvpCinematicView(),{timeout:15000},i);
    console.log('Actual host/guest: '+slot);
   }
  }
  assert.deepEqual(err,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
