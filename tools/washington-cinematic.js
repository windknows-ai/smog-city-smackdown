/* Washington cinema layer contracts. Run against the repo via tools/serve.js:
   node tools/washington-cinematic.js http://127.0.0.1:8765/index.html [--shots PATH] [--compare-native URL] [--online] */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const puppeteer=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:8765/index.html';
const arg=k=>process.argv.includes(k)?process.argv[process.argv.indexOf(k)+1]:null;
const shots=arg('--shots'), control=arg('--compare-native');

(async()=>{
  const browser=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  try{
    const page=await browser.newPage(), errors=[], failed=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400&&r.url().includes('washington'))failed.push(r.url());});
    await page.evaluateOnNewDocument(()=>{
      requestAnimationFrame=()=>1;
      // An isolated lane can be exercised before the clock lands. A real core's
      // top-level lexical declarations shadow these stubs once integrated.
      window.CINE_PROFILE={}; window.CINE_ART={};
    });
    await page.setViewport({width:960,height:540});
    await page.goto(url,{waitUntil:'load'});
    await page.waitForFunction(()=>SPR.washington?.naturalWidth&&SPRK.washington?.every(im=>im.naturalWidth)&&Object.values(GW_ART).every(im=>im.naturalWidth),{timeout:10000});
    const profile=await page.evaluate(()=>CINE_PROFILE.washington);
    assert.deepEqual(profile,{beam:.85,ult:1.60});
    if(shots)fs.mkdirSync(shots,{recursive:true});
    const frames={};
    for(const slot of ['beam','ult']){
      for(const progress of [0,.14,.34,.53,.69,.84,.94,1]){
        const report=await page.evaluate(({slot,progress,duration})=>{
          const c=document.createElement('canvas'); c.width=960;c.height=540;
          const g=c.getContext('2d'), raw=g.drawImage, sprites=[];
          g.drawImage=function(im,...args){sprites.push(im.getAttribute('src'));return raw.call(this,im,...args);};
          g.globalAlpha=.87;g.lineWidth=3.25;g.fillStyle='#f0baba';g.globalCompositeOperation='source-over';
          const p=Object.freeze({x:318,y:414,z:0,face:1,chLv:1});
          const cue={slot,progress,duration,elapsed:duration*progress};
          CINE_ART.washington(p,cue,g);
          const unchanged=g.globalAlpha===.87&&g.lineWidth===3.25&&g.fillStyle==='#f0baba'&&g.globalCompositeOperation==='source-over'&&g.getTransform().isIdentity;
          const bytes=g.getImageData(0,0,c.width,c.height).data;
          let mix=2166136261,coverage=0;
          for(let i=0;i<bytes.length;i+=4){if(bytes[i+3])coverage++;mix=Math.imul(mix^bytes[i],16777619)^bytes[i+1]^bytes[i+2]^bytes[i+3];}
          return {progress,key:mix,coverage,sprites,unchanged,url:c.toDataURL()};
        },{slot,progress,duration:profile[slot]});
        assert(report.unchanged,slot+' leaked Canvas state at '+progress);
        assert.equal(report.coverage>10000,progress>0&&progress<1,slot+' opacity coverage at '+progress);
        if(shots&&progress>0&&progress<1)fs.writeFileSync(path.join(shots,slot+'-'+progress+'.png'),Buffer.from(report.url.split(',')[1],'base64'));
        delete report.url;
        (frames[slot]??=[]).push(report);
      }
      assert.equal(new Set(frames[slot].slice(1,-1).map(x=>x.key)).size,6,slot+' frame phases are static');
    }
    const f=frames.beam, u=frames.ult, has=(r,re)=>r.sprites.some(x=>re.test(x));
    assert(f.slice(2,6).every(r=>r.sprites.filter(x=>x.includes('washington-cannon')).length>=4),'F does not show full artillery row');
    assert(f.slice(1,-1).every(r=>has(r,/spr\/washington/)),'F dropped commander');
    assert(f.some(r=>has(r,/washington-wake/)),'F lacks moving volley trails');
    assert(u.some(r=>r.sprites.filter(x=>x.includes('washington-army-scout')).length===3&&r.sprites.filter(x=>x.includes('washington-army-support')).length===3),'U does not reveal 3+3');
    assert(u.some(r=>has(r,/washington-army-scout-march/))&&u.some(r=>has(r,/washington-army-support-ready/)),'U ranks lack separate animation');
    await page.evaluate(()=>{
      const a=document.createElement('canvas');a.width=960;a.height=540;
      const g=a.getContext('2d');
      // Face, extreme stage corners, air casts, and reduced motion must remain in bounds.
      for(const face of [-1,1])for(const slot of ['beam','ult'])CINE_ART.washington({x:face>0?24:935,y:521,z:83,face,chLv:3},{slot,progress:.60,reducedMotion:true},g);
    });
    const audio=await page.evaluate(()=>{
      const prev={ac:AC,tone,noise}, draw=CINE_ART.washington;
      const probe=(slot,progress,duration,chLv)=>{
        const calls=[];
        tone=(...a)=>calls.push(['tone',...a]);noise=(...a)=>calls.push(['noise',...a]);
        draw.sound({slot,progress,duration,elapsed:duration*progress},{chLv});
        return calls.filter(a=>a[0]==='tone'&&a[1]==='sine'&&a[3]===39).map(a=>a[6]);
      };
      try{
        AC={state:'running'};
        return {first:probe('beam',0,51,3),late:probe('beam',.56,51,3)};
      }finally{AC=prev.ac;tone=prev.tone;noise=prev.noise;}
    });
    assert(audio.first.length===6&&audio.late.length<6&&audio.late.length>0&&audio.late[0]>=0&&audio.late[0]<.15,'F audio missed gun count or frame-unit late join');
    const native=tab=>tab.evaluate(()=>{
      toTitle();startTraining('washington',false);
      const p=G.players[0]; G.training.noCooldown=false; G.training.freeEnergy=false;
      const before=G.frame;
      G.wipe=0;G.flash=0;p.meter=300;p.buf.beam=5;
      for(let i=0;i<75;i++)step();
      const liveF=G.hk.some(o=>o.kind==='ball');
      startUlt(1);
      for(let i=0;i<115;i++)step();
      return {frameDelta:G.frame-before,liveF,liveU:G.hk.filter(o=>o.kind==='soldier').length,pve:!G.pvp};
    });
    const policy=await native(page);
    if(control){
      const before=await browser.newPage();
      await before.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});
      await before.goto(control,{waitUntil:'load'});
      assert.deepEqual(policy,await native(before),'Washington PvE clock or native effects changed');
      await before.close();
    }
    assert(policy.frameDelta>=160&&policy.pve&&policy.liveF&&policy.liveU===6,'Washington PvE flow has regressed: '+JSON.stringify(policy));
    assert.deepEqual(errors,[]);
    assert.deepEqual(failed,[]);
    console.log('PASS 2 cue profiles, 12 unique canvas phases, 4-cannon F and 3+3 U, cue cleanup, reduced-motion edges, native PvE advancement/F/U.');
    if(process.argv.includes('--online'))await liveClock(browser);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

/* --online requires both the merged clock and the actual host/guest renderer. */
async function liveClock(browser){
  const errors=[];
  const host=await (await browser.createBrowserContext()).newPage(), guest=await (await browser.createBrowserContext()).newPage();
  for(const p of [host,guest]){
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',m=>{if(m.type()==='warn'&&m.text().includes('Cinematic artwork skipped'))errors.push(m.text());});
    await p.setViewport({width:960,height:540});
    await p.goto(url,{waitUntil:'load'});
    await p.waitForFunction(()=>typeof pvpCinematicView==='function'&&CINE_ART.washington&&SPRK.washington?.every(im=>im.naturalWidth)&&Object.values(GW_ART).every(im=>im.naturalWidth),{timeout:10000});
    await p.evaluate(()=>{
      globalThis.__gwCues=[];
      const orig=CINE_ART.washington;
      function observe(p,cue,g){
        const draws=[], old=g.drawImage;
        const cut={id:cue.id,slot:cue.slot,progress:cue.progress,frame:G.frame,hp:G.players[0].hp,draws};
        g.drawImage=function(im,...args){const s=im?.getAttribute?.('src');if(s?.includes('washington'))draws.push(s);return old.call(this,im,...args);};
        try{return orig(p,cue,g);}
        finally{g.drawImage=old;__gwCues.push(cut);}
      }
      observe.sound=orig.sound; CINE_ART.washington=observe;
    });
  }
  await host.evaluate(()=>netHost());
  await host.waitForFunction(()=>!!NET.room&&!!NET.code,{timeout:15000});
  await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));
  await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:15000});
  await guest.evaluate(()=>{MYLINE=['washington'];sendLine();});
  await host.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.time=180;RULES.haz=0;syncPVP();});
  await new Promise(r=>setTimeout(r,800));
  await host.evaluate(()=>startRoom());
  for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='washington',{timeout:15000});
  await host.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:6000});
  for(const slot of ['beam','ult']){
    await host.waitForFunction(()=>G.frame>=(G.cineNext||0),{timeout:8000});
    await host.evaluate(slot=>{
      const [e,a]=G.players,y=(GT+GB)/2;
      G.truck=null;
      Object.assign(e,{x:448,y,z:0,vx:0,vy:0,vz:0,face:-1,inv:0,barrier:0,state:'idle',hp:650,maxHp:650});
      Object.assign(a,{x:315,y,z:0,vx:0,vy:0,vz:0,face:1,inv:0,meter:slot==='beam'?150:ultCost(1,a),ultCool:0,state:'idle'});
    },slot);
    await guest.evaluate(slot=>{devRelease(DEV.solo,slot);devPress(DEV.solo,slot);},slot);
    await Promise.all([host,guest].map(p=>p.waitForFunction(s=>__gwCues.some(c=>c.slot===s&&c.draws.length),{timeout:8000},slot)));
    await Promise.all([host,guest].map(async (p,i)=>{
      await p.waitForFunction(s=>__gwCues.some(c=>c.slot===s&&c.progress>.59&&c.progress<.94&&c.draws.length>4),{timeout:6500},slot);
      if(shots)await p.screenshot({path:path.join(shots,'online-'+(i?'guest':'host')+'-'+slot+'.png')});
    }));
    if(slot==='ult')await Promise.all([host,guest].map(p=>p.waitForFunction(()=>G.hk.filter(o=>o.kind==='soldier'&&o.by?.cls==='washington').length===6,{timeout:8000})));
    await Promise.all([host,guest].map(p=>p.waitForFunction(()=>!pvpCinematicView()&&G.players[0].hp<650,{timeout:10000})));
    const seen=await Promise.all([host,guest].map(p=>p.evaluate(slot=>__gwCues.filter(c=>c.slot===slot&&c.draws.length),slot)));
    for(const frames of seen){
      assert.equal(new Set(frames.map(f=>f.frame)).size,1,slot+' battle frame advanced during art');
      assert(frames.every(f=>f.hp===650),slot+' damage occurred during cinema');
      assert.equal(new Set(frames.map(f=>f.id)).size,1,slot+' repeated cue id');
      assert(new Set(frames.map(f=>f.progress)).size>=5,slot+' missed visual progression');
      if(slot==='beam'){
        assert(frames.some(f=>f.draws.filter(x=>x.includes('washington-cannon')).length===4),slot+' cannon models absent');
        assert(frames.some(f=>f.draws.some(x=>x.includes('washington-wake'))),slot+' no moving shell trails');
      }else{
        assert(frames.some(f=>f.draws.filter(x=>x.includes('army-scout')).length===3&&f.draws.filter(x=>x.includes('army-support')).length===3),slot+' missing rank sprites');
        for(const phase of ['march','ready','strike'])assert(frames.some(f=>f.draws.some(x=>x.includes('army-')&&x.includes(phase))),slot+' missing '+phase+' phase');
      }
    }
    assert.equal(seen[0][0].id,seen[1][0].id,slot+' not same network cue');
    await host.waitForFunction(s=>G.hk.every(o=>o.by?.cls!=='washington'||!(s==='beam'?['ball','cannon']:['soldier']).includes(o.kind)),{timeout:12000},slot);
    const hp=await host.evaluate(slot=>{
      const [e,a]=G.players;
      return [Number(e.hp.toFixed(1)),pst(a).casts[slot==='beam'?3:4],G.frame];
    },slot);
    assert(hp[0]<650&&hp[1]===1,slot+' original action did not hit exactly one cast');
    await guest.waitForFunction((hp,frame)=>G.players[0].hp===hp&&G.frame>=frame-5,{timeout:7500},hp[0],hp[2]);
    console.log('PASS live '+slot+' same cue '+seen[0][0].id+' frames host/guest '+seen.map(x=>x.length).join('/')+', froze HP=650, final HP='+hp[0]+', one authoritative cast');
  }
  assert.deepEqual(errors,[]);
}
