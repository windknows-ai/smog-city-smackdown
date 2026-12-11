'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:51942/';
(async()=>{
 const errors=[];
 const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  async function page(auto){
   const p=await(await b.createBrowserContext()).newPage();
   p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.text().includes('Cinematic artwork skipped'))errors.push(m.text());});
   await p.setViewport({width:960,height:540});if(!auto)await p.evaluateOnNewDocument(()=>{window.requestAnimationFrame=()=>1;});
   await p.goto(url,{waitUntil:'domcontentloaded'});return p;
  }
  const p=await page(false);
  await p.evaluate(()=>warmCombatFighter('jensen'));
  await p.waitForFunction(()=>SPR.jensen,{polling:50});
  assert.deepEqual(await p.evaluate(()=>CINE_PROFILE.jensen),{beam:.79,ult:1.78},'Jensen has two designed presentations registered on the existing clock');
  const art=['card','coolant','crystal','rack','packet','mist','stage','pose-roll','pose-array','pose-cool','pose-trace','pose-rack','pose-rise'];
  await p.waitForFunction(keys=>keys.every(k=>fxOk('jensen-auth-'+k)),{polling:50,timeout:16000},art);
  const stats=await p.evaluate(()=>{
   const pick=k=>G.hk.find(o=>o.kind===k),all=k=>G.hk.filter(o=>o.kind===k),run=n=>{while(n-->0)step();};
   const tap=k=>{DEV.solo.pressed[k]=true;step();};
   function reset(mode,lv=1){
    toTitle();startTraining('jensen',mode);Object.assign(G.training,{collapsed:true,level:lv,noCooldown:false,unlimitedEnergy:false,invincible:false,sparring:false});
    DEV.solo.held={};DEV.solo.pressed={};
    const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
    Object.assign(p,{x:269,y,z:0,vx:0,vy:0,vz:0,face:1,inv:0,state:'idle',t:0,meter:300,ultCool:0,ultRecovery:0});
    Object.assign(e,{x:405,y,z:0,vx:0,vy:0,face:-1,inv:0,state:mode?'idle':'move',hp:820,maxHp:820});
    ME=p;return[p,e];
   }
   function pose(p,key){let f=false;const D=ctx.drawImage;
    ctx.drawImage=function(i,...z){f||=i===FXI['jensen-auth-pose-'+key];return D.call(this,i,...z);};
    try{drawPlayer(p);}finally{ctx.drawImage=D;}return f;
   }
   function mk(e,k,aim){if(aim)DEV.solo.held.down=true;tap(k);run(8);DEV.solo.held.down=false;return all('pixel');}
   const arr=[];
   for(const mode of [false,true]){
    let [p,e]=reset(mode);tap('gale');run(5);
    const qs=[pose(p,'roll'),p.x>269,!!pick('jh-roll'),p.critNext===1];run(17);
    const q=[...qs,e.hp<820===mode];

    [p,e]=reset(mode);const broad=mk(e,'root',false);
    const v=broad.map(o=>o.vy),sw=broad.at(-1)?.y-broad[0]?.y;
    run(43);const bh=e.hp<820;
    [p,e]=reset(mode);const tight=mk(e,'root',true);
    const ecase=[pose(p,'array'),broad.length===5,tight.length===5,
     sw>(tight.at(-1)?.y-tight[0]?.y),v[4]===1.8&&tight[4]?.vy===.8,tight[0]?.b===1,bh];

    [p,e]=reset(mode);p.cds.root=80;tap('vac');run(6);
    const cool=pick('cool'),cd=p.cds.root;
    const rp=pose(p,'cool');
    if(mode)hitPvP(p,{by:e,dmg:9,id:'L1',el:'steel',chip:true},1);else hurtPlayer(p,9,1,false,'steel',e);
    G.hitstop=0;run(6);
    const r=[rp,!!cool,p.coolT>G.frame,p.steadyT>G.frame,SIG.jensen.hurt(p,10)===7,p.cds.root<=cd-10,!!pick('jh-coolhit'),!p.barrier];

    [p,e]=reset(mode);p.buf.beam=6;trySkills();const paid=p.meter===250;run(3);const fPose=pose(p,'trace');run(9);
    const ray=pick('rays');
    const f=[paid,fPose,ray?.pts?.length===7,ray?.tg===undefined,e.hp<820,!!ray?.b,!G.cine];

    [p,e]=reset(mode);p.meter=ultCost(1,p);startUlt();const up=pose(p,'rack');
    for(let i=0;i<125&&!pick('racks');i++)step();
    const rack=pick('racks'),origin=rack?.x,from=p.x;p.x=690;
    const firstAt=rack?.t;for(let i=0;i<49&&!pick('jh-dispatch');i++)step();
    const slot=pick('jh-dispatch'),oldport=rack?.r;
    let layer=false;const old=ctx.drawImage,oldPlayer=drawPlayer,seq=[];
    drawPlayer=(q,...args)=>{if(q===p)seq.push('body');return oldPlayer(q,...args);};
    ctx.drawImage=function(im,...a){
      if(im===FXI['jensen-auth-rack'])seq.push('rack');
      return old.call(this,im,...a);
    };
    try{G.flash=0;render();}finally{ctx.drawImage=old;drawPlayer=oldPlayer;}
    layer=seq.lastIndexOf('rack')>seq.lastIndexOf('body')&&seq.includes('body');
    const u=[up,origin===from-60,rack?.x===origin,slot?.x===origin,oldport>=1,e.hp<820,layer,!G.cine,firstAt<=2];
    arr.push({mode,q,e:ecase,r,f,u});
   }
   return arr;
  });
  console.log(JSON.stringify(stats));
  for(const m of stats)for(const [key,n] of Object.entries({q:5,e:7,r:8,f:7,u:9}))assert.deepEqual(m[key],Array(n).fill(true),key+' '+m.mode);
  const deferred=await p.evaluate(()=>{
   toTitle();startTraining('jensen',false);G.training.collapsed=true;G.training.level=3;
   const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
   Object.assign(p,{x:141,y,z:0,face:1,inv:0,meter:300});Object.assign(e,{x:920,y,z:0,inv:0,hp:900,maxHp:900});ME=p;
   p.buf.root=6;trySkills();for(let i=0;i<9;i++)step();
   const chips=G.hk.filter(o=>o.kind==='pixel'),pierce=chips.length===7&&chips.every(o=>o.pierce);
   G.hk=[];p.state='idle';p.t=0;p.meter=ultCost(1,p);startUlt();
   let seen=[],last=0;
   for(let i=0;i<220&&seen.length<5;i++){
    const targetX=seen.length?315:920;e.x=targetX;e.y=y;step();
    const rack=G.hk.find(o=>o.kind==='racks'),d=G.hk.find(o=>o.kind==='jh-dispatch'&&o.a>last);
    if(d&&rack){seen.push([rack.t,d.a,d.b]);last=d.a;}
   }
   return {pierce,seen};
  });
  assert.deepEqual(deferred,{pierce:true,seen:[[20,1,0],[50,2,1],[80,3,1],[110,4,1],[140,5,1]]},'tier III piercing and five live rack dispatch times, including a deliberately empty slot');
  const stageCheck=await p.evaluate(()=>{
   toTitle();startTraining('jensen',true);const actor=G.players[0],items=[];
   for(const slot of ['beam','ult'])for(const progress of [.13,.37,.62,.85]){
    ctx.clearRect(0,0,960,540);
    (slot==='beam'?CINE_F_LOCAL.jensen:CINE_ART.jensen)(actor,{slot,progress},ctx);
    const d=ctx.getImageData(0,0,960,540).data;let n=0,h=0,out=0;
    for(let i=0;i<d.length;i+=48){h=(h*31+d[i]+d[i+1]*3+d[i+2]*7)>>>0;
     if(d[i+3]){n++;const x=i/4%960,y=Math.floor(i/(4*960));if(Math.abs(x-actor.x)>169||y<actor.y-154||y>actor.y+11)out++;}}
    items.push({slot,progress,n,h,out});
   }return items;
  });
  assert.equal(new Set(stageCheck.map(x=>x.h)).size,8);
  assert.ok(stageCheck.filter(x=>x.slot==='beam').every(x=>x.n>50&&x.n<1800&&x.out===0));
  assert.ok(stageCheck.filter(x=>x.slot==='ult').every(x=>x.n>20000));
  if(process.env.JH_SHOTS)for(const f of stageCheck){
   await p.evaluate(({slot,progress})=>{
    const a=G.players[0];ctx.clearRect(0,0,960,540);(slot==='beam'?CINE_F_LOCAL.jensen:CINE_ART.jensen)(a,{slot,progress},ctx);
   },f);
   await p.screenshot({path:path.join(process.env.JH_SHOTS,f.slot+'-'+f.progress+'.png')});
  }
  await p.close();
  if(process.env.JH_NET==='1'){
   const host=await page(true),guest=await page(true),both=[host,guest];
   for(const page of both){
    await page.keyboard.press('KeyX');
    await page.evaluate(()=>{
     const orig=CINE_ART.jensen,local=CINE_F_LOCAL.jensen,contact=HERO_SFX['jh-contact'];window.jhProof={rows:[],audio:[],contacts:0};
     if(contact)HERO_SFX['jh-contact']=()=>{jhProof.contacts++;return contact();};
     const spy=(p,c,g,draw)=>{jhProof.rows.push([c.id,c.slot,c.progress,G.frame,G.players.map(p=>p.hp)]);return draw(p,c,g);};
     CINE_ART.jensen=(p,c,g)=>spy(p,c,g,orig);CINE_F_LOCAL.jensen=(p,c,g)=>spy(p,c,g,local);
     CINE_ART.jensen.sound=(c,p)=>{jhProof.audio.push([c.id,AC?.state]);return orig.sound(c,p);};
    });
   }
   await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:18000});
   await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:18000});
   await guest.evaluate(()=>{MYLINE=['jensen'];sendLine();});
   await host.evaluate(()=>{MYLINE=['jensen'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
   await new Promise(r=>setTimeout(r,800));await host.evaluate(()=>startRoom());
   for(const p of both)await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[0]?.cls==='jensen'&&G.players[1]?.cls==='jensen',{timeout:20000});
   for(const [slot,id,fx] of [['gale',1,'jh-roll'],['root',1,'pixel'],['vac',1,'cool'],['beam',1,'rays'],['ult',0,'racks']]){
    await host.waitForFunction(()=>G.frame>=(G.cineNext||0));
    await host.evaluate((slot,i)=>{
     const y=(GT+GB)/2;G.hk=[];G.truck=null;G.hitstop=0;G.pvp.chaos=false;
     for(const [j,p] of G.players.entries()){
      Object.assign(p,{x:j?542:398,y,z:0,vz:0,vx:0,vy:0,face:j?-1:1,inv:0,state:'idle',t:0,hp:650,maxHp:650,meter:i===j?(slot==='ult'?ultCost(1,p):160):0,ultCool:0,ultRecovery:0});
      p.cds[slot]=0;p.buf[slot]=0;
     }
    },slot,id);
    const wantsContact=process.argv.includes('--expect-contact')&&['gale','root','beam'].includes(slot);
    if(wantsContact)await Promise.all(both.map(p=>p.evaluate(()=>{jhProof.contacts=0;})));
    await both[id].evaluate(s=>{if(s==='root')devPress(DEV.solo,'down');devPress(DEV.solo,s);},slot);
    if(slot==='beam'||slot==='ult'){
     const cueId=await host.waitForFunction((s,i)=>G.cine?.slot===s&&G.cine.player===i&&G.cine.id,{timeout:12000},slot,id).then(x=>x.jsonValue());
     for(const p of both){
      await p.waitForFunction(id=>jhProof.rows.some(r=>r[0]===id&&r[2]>.76),{timeout:10000},cueId);
      const proof=await p.evaluate(id=>({r:jhProof.rows.filter(r=>r[0]===id),s:jhProof.audio.filter(a=>a[0]===id)}),cueId);
      assert.equal(proof.s.length,1);assert.ok(proof.r.every(r=>r[3]===proof.r[0][3]&&r[4].every(h=>h===650)));
      console.log(slot+' audio context '+String(proof.s[0][1]));
     }
    }
    await guest.waitForFunction((k,i)=>G.hk.some(o=>o.kind===k&&o.by===G.players[i]),{timeout:15000},fx,id);
    if(slot==='root'){
     assert.equal(await guest.evaluate(()=>G.hk.find(o=>o.kind==='pixel')?.b),1);
     await guest.evaluate(()=>devRelease(DEV.solo,'down'));
    }
    if(slot==='beam'||slot==='ult'||slot==='root')await guest.waitForFunction(i=>G.players[1-i].hp<650&&!pvpCinematicView(),{timeout:14000},id);
    if(slot==='ult'&&process.argv.includes('--expect-35')){
      for(const page of both)await page.waitForFunction(()=>Math.abs(G.players[1].hp-615)<.05&&G.hk.some(o=>o.kind==='jh-dispatch'&&o.a===5&&o.r===1),{timeout:14000});
    }
    if(wantsContact){
     for(const p of both)await p.waitForFunction(()=>jhProof.contacts===1,{timeout:4000});
     await new Promise(r=>setTimeout(r,180));
     for(const p of both)assert.equal(await p.evaluate(()=>jhProof.contacts),1,slot+' cue must not replay with duplicate snapshots');
     console.log('Accepted contact plays once on both clients: '+slot);
    }
    console.log('Actual host/guest: '+slot);
   }
   if(process.argv.includes('--expect-contact')){
    await host.evaluate(()=>{
     const [e,p]=G.players,y=(GT+GB)/2;G.hk=[];G.hitstop=0;
     Object.assign(e,{x:398,y,z:0,inv:0,guard:0,barrier:500,barrierT:G.frame+240,state:'idle',hp:650,maxHp:650,face:1,vx:0,vy:0});
     Object.assign(p,{x:542,y,z:0,inv:0,state:'idle',face:-1,vx:0,vy:0});p.cds.root=0;
    });
    await guest.waitForFunction(()=>G.players[0]?.barrier>=499.9,{timeout:4000});
    await Promise.all(both.map(p=>p.evaluate(()=>{jhProof.contacts=0;})));
    await guest.evaluate(()=>{devRelease(DEV.solo,'root');devRelease(DEV.solo,'down');devPress(DEV.solo,'root');});
    for(const p of both)await p.waitForFunction(()=>G.players[0].barrier<499&&G.players[0].hp===650,{timeout:4500});
    const initial=await host.evaluate(()=>G.frame);
    await host.waitForFunction(f=>G.frame>=f+22,{timeout:4500},initial);
    for(const p of both)assert.equal(await p.evaluate(()=>jhProof.contacts),0,'absorption must not play clean contact');
    console.log('Absorbed GPU impact stays quiet on both clients');
   }
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
