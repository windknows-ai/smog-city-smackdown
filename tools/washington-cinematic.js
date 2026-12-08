/* Washington cinema layer contracts. Run against the repo via tools/serve.js:
   node tools/washington-cinematic.js http://127.0.0.1:8765/index.html [--shots PATH] [--compare-native URL] */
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
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
