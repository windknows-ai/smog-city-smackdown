'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), puppeteer=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:51935/';
(async()=>{
 const errors=[];
 const b=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  async function newPage(auto){
   const p=await(await b.createBrowserContext()).newPage();
   p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.text().includes('Cinematic artwork skipped'))errors.push(m.text());});
   await p.setViewport({width:960,height:540});if(!auto)await p.evaluateOnNewDocument(()=>{window.requestAnimationFrame=()=>1;});await p.goto(url);
   return p;
  }
  const p=await newPage(false), keys=['fold','photon','watch','rewind','relativity'];
  assert.deepEqual(await p.evaluate(()=>CINE_PROFILE.einstein),{beam:.86,ult:1.78},'both authored cuts opt into the live PvP clock');
  assert.ok(await p.evaluate(()=>classOf({cls:'einstein'}).sk.every(([id])=>CST.includes(id))));
  await p.evaluate(()=>warmCombatFighter('einstein'));
  await p.waitForFunction(kk=>kk.every(k=>fxOk('einstein-pose-'+k))&&SPR.einstein?.naturalWidth,{timeout:12000,polling:50},keys);
  const result=await p.evaluate(()=>{
   const run=n=>{while(n-->0)step();},kind=k=>G.hk.find(o=>o.kind===k);
   function reset(mode,lv=1){
    toTitle();startTraining('einstein',mode);Object.assign(G.training,{collapsed:true,level:lv,noCooldown:false,unlimitedEnergy:false,invincible:false});
    const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
    Object.assign(p,{x:265,y,z:0,vz:0,vx:0,vy:0,face:1,inv:0,state:'idle',meter:300,ultCool:0,ultRecovery:0});
    Object.assign(e,{x:462,y,z:0,vz:0,vx:0,vy:0,face:-1,inv:0,state:mode?'idle':'move',hp:820,maxHp:820,pinUntil:0});
    ME=p;return [p,e];
   }
   const cast=(p,slot)=>{p.buf[slot]=6;trySkills();};
   function pose(p,k){const d=ctx.drawImage;let hit=false;
     ctx.drawImage=function(i,...a){hit||=i===FXI['einstein-pose-'+k];return d.call(this,i,...a);};
     try{drawPlayer(p);}finally{ctx.drawImage=d;}return hit;}
   const results=[];
   for(const mode of [false,true]){
    let [p,e]=reset(mode);const oldX=e.x;cast(p,'gale');run(7);const w=kind('worm'),f=kind('es-fold');
    const q=[p.x>oldX,p.face===-1,w?.x===265,f?.px>oldX,pose(p,'fold')];
    [p,e]=reset(mode);cast(p,'root');run(9);const light=kind('light'),r0=light?.r,ep=pose(p,'photon');
    run(7);const grew=light.r>r0&&light.x>light.px;run(36);
    const es=[ep,grew,e.hp<820,!!light];
    [p,e]=reset(mode);cast(p,'vac');run(10);const cap=kind('es-frame');
    const r=[pose(p,'watch'),kind('clock')?.r===220,pinned(e),cap?.tg===e,cap?.a===0];
    [p,e]=reset(mode);cast(p,'beam');const paid=p.meter===250;run(12);
    const film=kind('rewind'),fr=pose(p,'rewind'), timer=film?.life===180;
    const captured=film?.hp0?.get(e)===820&&!!kind('es-negative');
    e.x=700;for(let j=0;j<16;j++)step();
    // Native snapshot rule: count damage after departure, not a new intra-zone ledger.
    e.hp=800;for(let j=0;j<190;j++){e.x=700;e.y=p.y;step();}
    const fStats=[paid,fr,timer,captured,e.hp<800,!G.cine];
    [p,e]=reset(mode);p.meter=ultCost(1,p);startUlt();const up=pose(p,'relativity');
    for(let j=0;j<80&&(mode?p.state==='ult':!G.tstop&&!G.esDelay);j++)step();
    const t=G.esDelay?.left,raw=kind('es-relativity');const inv=mode?e.hp<820&&!!kind('es-release'):p.inv>150&&!!raw;
    let modeCheck=false;
    if(!mode){
      const oldHp=e.hp, before=e.t;hkHit(p,e,{dmg:10,el:'energy',kb:0,stun:0,hs:0});
      const stored=e.tsD>0&&e.hp===oldHp;run(16);
      modeCheck=stored&&e.t>before&&!G.cine&&!G.tstop;
    }else{
      const ehp=e.hp;run(80);
      modeCheck=p.state==='idle'&&e.hp===ehp&&!G.cine&&!G.ultStage;
    }
    run(230);
    const u=[up,mode?!t:t>=179,inv,modeCheck,G.tstop===0&&!G.esDelay,e.hp<820,!G.cine];
    results.push({mode,q,es,r,f:fStats,u});
   }
   return results;
  });
  console.log(JSON.stringify(result));
  for(const m of result){for(const [k,n] of Object.entries({q:5,es:4,r:5,f:6,u:7}))assert.deepEqual(m[k],Array(n).fill(true),k+' '+m.mode);}
  const frames=await p.evaluate(()=>{
   const f=[];
   for(const slot of ['beam','ult'])for(const progress of [.14,.36,.63,.84]){
    const actor=G.players[0],cue={slot,progress};
    ctx.clearRect(0,0,960,540);
    if(slot==='beam'&&typeof CINE_F_LOCAL!=='undefined')CINE_F_LOCAL.einstein(actor,cue,ctx);
    else CINE_ART.einstein(actor,cue,ctx);
    const d=ctx.getImageData(0,0,960,540).data;let sum=0,count=0,outside=0;
    for(let i=0;i<d.length;i+=48){sum=(sum*31+d[i]+d[i+1]*3+d[i+2]*7)>>>0;if(d[i+3]){count++;const x=(i/4)%960, y=Math.floor(i/(4*960));if(Math.abs(x-actor.x)>165||y<actor.y-140||y>actor.y+8)outside++;}}
    f.push({slot,progress,sum,count,outside,png:ctx.canvas.toDataURL('image/png')});
   }return f;
  });
  assert.equal(new Set(frames.map(f=>f.sum)).size,8);
  assert.ok(frames.filter(f=>f.slot==='ult').every(f=>f.count>20000));
  assert.ok(frames.filter(f=>f.slot==='beam').every(f=>f.count>80&&f.count<1600&&f.outside===0),'F leaves the screen untouched outside the real caster neighbourhood');
  if(process.env.EI_SHOTS)for(const f of frames)fs.writeFileSync(path.join(process.env.EI_SHOTS,f.slot+'-'+f.progress+'.png'),Buffer.from(f.png.split(',')[1],'base64'));
  if(process.env.EI_NET==='1'){
   const host=await newPage(true),guest=await newPage(true),pages=[host,guest];
   for(const page of pages)await page.evaluate(()=>{
    const x=CINE_ART.einstein,release=HKD['es-release'].draw;window.eiProof={rows:[],audio:[],release:[]};
    HKD['es-release'].draw=(o)=>{eiProof.release.push([G.frame,o.by?.idx]);return release(o);};
    CINE_ART.einstein=(p,c,g)=>{eiProof.rows.push([c.id,c.slot,c.progress,G.frame,G.players.map(p=>p.hp)]);return x(p,c,g);};
    CINE_ART.einstein.sound=(c,p)=>{eiProof.audio.push(c.id);return x.sound(c,p);};
    if(typeof CINE_F_LOCAL!=='undefined'){
     const lead=CINE_F_LOCAL.einstein;
     CINE_F_LOCAL.einstein=(p,c,g)=>{eiProof.rows.push([c.id,c.slot,c.progress,G.frame,G.players.map(p=>p.hp)]);return lead(p,c,g);};
    }
   });
   await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
   await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:16000});
   await guest.evaluate(()=>{MYLINE=['einstein'];sendLine();});
   await host.evaluate(()=>{MYLINE=['einstein'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
   await new Promise(r=>setTimeout(r,800));await host.evaluate(()=>startRoom());
   for(const page of pages)await page.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[0]?.cls==='einstein'&&G.players[1]?.cls==='einstein',{timeout:20000});
   for(const [slot,i,fx,protectedDefender] of [['gale',1,'es-fold'],['root',1,'light'],['vac',1,'es-frame'],['beam',1,'rewind'],['ult',0,'es-release'],['ult',1,'es-release'],['ult',1,null,true]]){
    await host.waitForFunction(()=>G.frame>=(G.cineNext||0));
    await host.evaluate((slot,id,protectedDefender)=>{
     const y=(GT+GB)/2;G.hk=[];G.truck=null;G.hitstop=0;G.pvp.chaos=false;
     for(const [j,p] of G.players.entries()){
      Object.assign(p,{x:j?530:420,y,z:0,vz:0,vx:0,vy:0,face:j?-1:1,inv:protectedDefender&&j!==id?250:0,state:'idle',t:0,hp:650,maxHp:650,pinUntil:0,meter:j===id?(slot==='ult'?ultCost(1,p):170):0,ultCool:0,ultRecovery:0});
      p.cds[slot]=0;p.buf[slot]=0;
     }
    },slot,i,protectedDefender);
    if(slot==='vac')await host.evaluate(()=>{
     const actual=step, proof=window.eiRootProof={applied:null,free:null,recovered:null};
     step=function(...args){
      const output=actual.apply(this,args),[target,caster]=G.players;
      if(target&&caster){
       const active=pinned(target);
       if(active&&proof.applied===null)proof.applied=G.frame;
       if(proof.applied!==null){
        if(proof.recovered===null&&caster.state==='idle')proof.recovered=G.frame;
        if(proof.free===null&&!active){proof.free=G.frame;step=actual;}
       }
      }
      return output;
     };
    });
    if(slot==='ult')for(const page of pages)await page.evaluate(()=>{eiProof.release=[];});
    if(slot==='ult')await host.evaluate(i=>{
     const actual=step;
     window.eiThaw=null;
     step=function(...args){
      const before=G.cine?.slot==='ult'&&G.cine.player===i&&G.cine.id,
       beforeFrame=G.frame,target=G.players[1-i],beforeHp=target?.hp, x=target?.x;
      const ret=actual.apply(this,args);
      if(before&&!G.cine){
       window.eiThaw={frame:beforeFrame,next:G.frame,beforeHp,hp:target.hp,x,nextX:target.x,tstop:G.tstop,
        activeStage:!!G.ultStage,impact:G.hk.some(o=>o.kind==='es-release'&&o.by===G.players[i])};
       step=actual;
      }
      return ret;
     };
    },i);
    if(slot==='ult')await pages[i].keyboard.press('i');
    else if(slot==='vac')await guest.keyboard.press('r');
    else await pages[i].evaluate(s=>devPress(DEV.solo,s),slot);
    if(slot==='beam'||slot==='ult'){
     const id=await host.waitForFunction((s,i)=>G.cine?.slot===s&&G.cine.player===i&&G.cine.id,{timeout:10000},slot,i).then(x=>x.jsonValue());
     if(protectedDefender)await pages[1-i].keyboard.down('ArrowRight');
     for(const page of pages){
      await page.waitForFunction(id=>eiProof.rows.some(x=>x[0]===id&&x[2]>.74),{timeout:10000},id);
      const q=await page.evaluate(id=>({rows:eiProof.rows.filter(x=>x[0]===id),audio:eiProof.audio.filter(x=>x===id).length}),id);
      assert.equal(q.audio,1);assert.ok(q.rows.every(r=>r[3]===q.rows[0][3]&&r[4].every(h=>h===650)));
     }
    }
    if(fx)await guest.waitForFunction((k,i)=>G.hk.some(o=>o.kind===k&&o.by===G.players[i]),{timeout:14000},fx,i);
    if(slot==='vac'){
     await guest.waitForFunction(()=>Boolean(G.players[0]?.netStatus&STATUS_FX.root),{timeout:4500});
     await host.waitForFunction(()=>window.eiRootProof?.free!==null,{timeout:6000});
     const p=await host.evaluate(()=>window.eiRootProof);
     assert.equal(p.free-p.applied,102,JSON.stringify(p));
     assert.equal(p.free-p.recovered,90,JSON.stringify(p));
     await guest.waitForFunction(()=>!(G.players[0]?.netStatus&STATUS_FX.root),{timeout:4500});
     console.log('PASS live Einstein R 102 pinned combat frames / 90 actionable after caster recovery '+JSON.stringify(p));
    }
    if(slot==='beam'){
     await host.waitForFunction(i=>G.hk.some(o=>o.kind==='rewind'&&o.hp0?.has(G.players[1-i])),{timeout:8000},i);
     await host.evaluate(i=>{const a=G.players[i],e=G.players[1-i];e.x=758;
       hitPvP(e,{by:a,id:'L1',dmg:12,el:'energy',chip:true},1);},i);
     await guest.waitForFunction(i=>G.hk.some(o=>o.kind==='es-replay'&&o.by===G.players[i]),{timeout:10000},i);
    }else if(slot==='ult'){
     await host.waitForFunction(()=>!!eiThaw,{timeout:6000});
     const thaw=await host.evaluate(()=>eiThaw);
     assert.equal(thaw.next,thaw.frame+1,JSON.stringify(thaw));
     assert.equal(thaw.beforeHp,650);
     assert.ok(Math.abs(thaw.hp-(protectedDefender?650:622))<1e-6,JSON.stringify(thaw));
     assert.equal(thaw.tstop,0);assert.equal(thaw.activeStage,false);assert.equal(thaw.impact,!protectedDefender);
     await guest.waitForFunction((i,hp,impact)=>!pvpCinematicView()&&Math.abs(G.players[1-i].hp-hp)<.06&&
       G.hk.some(o=>o.kind==='es-release'&&o.by===G.players[i])===impact,{timeout:5000},i,thaw.hp,thaw.impact);
     if(protectedDefender){
      assert.equal(thaw.x,thaw.nextX,'defender moved during reserved release frame');
      const firstMove=await host.waitForFunction((i,x)=>G.players[1-i].x>x&&G.frame,{timeout:3000},i,thaw.x).then(x=>x.jsonValue());
      assert.ok(firstMove<=thaw.next+6,'protected defender had no new movement lock after thaw');
      await pages[1-i].keyboard.up('ArrowRight');
      console.log('PASS real protected defender movement and no hit on either peer '+JSON.stringify({...thaw,firstMove}));
     }else{
      const painted=await Promise.all(pages.map(p=>p.waitForFunction(i=>eiProof.release.find(a=>a[1]===i),{timeout:5000},i).then(x=>x.jsonValue())));
      console.log('PASS Einstein I actual thaw, synced impact and real draw, caster seat '+(i+1)+' '+JSON.stringify({...thaw,painted}));
     }
    }else if(slot==='root'){
     await guest.waitForFunction(i=>G.players[1-i].hp<650,{timeout:8000},i);
    }
    console.log('Actual host/guest '+slot);
   }
  }
  assert.deepEqual(errors,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
