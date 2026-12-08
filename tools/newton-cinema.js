'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),puppeteer=require('puppeteer-core');
const URL=process.argv[2]||'http://127.0.0.1:51932/';
(async()=>{
  const browser=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
  try{
    const page=await browser.newPage(), errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    await page.evaluateOnNewDocument(()=>{
      window.requestAnimationFrame=()=>1;
      // Same registry API as the cinematic clock, using old checkout without the clock.
      const profile=globalThis.CINE_PROFILE=Object.create(null), art=globalThis.CINE_ART=Object.create(null);
      window.__newtonRegistries={profile,art};
    });
    await page.goto(URL);
    assert.equal(await page.evaluate(()=>typeof window.NEWTON_CINEMA?.draw),'function','actual index page must load the standalone Newton render module');
    assert.deepEqual(await page.evaluate(()=>window.__newtonRegistries.profile.newton),{beam:.82,ult:1.68});
    assert.equal(await page.evaluate(()=>typeof window.__newtonRegistries.art.newton.sound),'function');
    await page.waitForFunction(()=>['newton-bob','newton-pose-pull','newton-orchard','newton-fruit','newton-pose-plant'].every(fxOk),{timeout:10000});
    const evidence=await page.evaluate(()=>{
      const target=document.querySelector('#c'), context=target.getContext('2d'),a=[];
      toTitle();startTraining('newton',true);const p=G.players[0],e=G.training.target;
      const frame=[p.x,p.y,p.t,p.meter,e.x,e.y,e.hp,G.frame,G.hk.length].join(',');
      const mod=window.NEWTON_CINEMA, sound=window.__newtonRegistries.art.newton.sound;
      for (const slot of ['beam','ult']) for (const progress of [.13,.41,.65,.86]) {
        context.setTransform(1,0,0,1,0,0);context.fillStyle='#444';context.fillRect(0,0,960,540);
        context.save();context.translate(7,9);context.globalAlpha=.75;
        mod.draw(p,{slot,progress},context);
        const transform=context.getTransform(),alpha=context.globalAlpha;
        context.restore();
        const data=context.getImageData(0,0,960,540).data;let signature=0, pale=0, amber=0, green=0, changed=0;
        for(let i=0;i<data.length;i+=44){
          const r=data[i],g=data[i+1],b=data[i+2];signature=(signature*37+r*5+g*3+b)>>>0;
          if(r!==68||g!==68||b!==68)changed++;
          if(r>120&&r>g&&g>b+18)amber++;
          if(g>72&&g>r+5&&g>b+8)green++;
          if(r>170&&g>170&&b>160)pale++;
        }
        a.push({slot,progress,changed,signature,amber,green,pale,transform:[transform.a,transform.d,transform.e,transform.f],alpha});
      }
      context.clearRect(0,0,960,540);mod.draw(p,{slot:'beam',progress:1},context);
      const endVisible=context.getImageData(480,270,1,1).data[3]>0;
      const unchanged=frame===[p.x,p.y,p.t,p.meter,e.x,e.y,e.hp,G.frame,G.hk.length].join(',');
      return {a,endVisible,unchanged};
    });
    assert.equal(evidence.unchanged,true,'render samples cannot change combat state');
    assert.equal(evidence.endVisible,false,'final cinematic keyframe must release view');
    assert.equal(new Set(evidence.a.map(x=>x.signature)).size,8,'eight real Canvas frames should visually differ');
    for(const f of evidence.a){
      assert.deepEqual(f.transform,[1,1,7,9]);assert.equal(f.alpha,.75);
      assert.ok(f.changed>12000,'must draw recognizably changing actual canvas pixels');
    }
    assert.ok(evidence.a.filter(f=>f.slot==='beam').some(f=>f.amber>1000),'pendulum set lights into warm brass colours');
    assert.ok(evidence.a.filter(f=>f.slot==='ult').some(f=>f.green>1000),'continuous canopy shot has green layers');
    const soundCue=await page.evaluate(()=>{
      const origTone=tone,origNoise=noise, records=[];
      try{tone=(...args)=>records.push(['tone',...args]);noise=(...args)=>records.push(['noise',...args]);
        const f=window.NEWTON_CINEMA.sound;
        f({slot:'beam',progress:0});const beam=records.splice(0);
        f({slot:'ult',progress:0});return {beam,ult:records};
      }
      finally{tone=origTone;noise=origNoise;}
    });
    assert.ok(soundCue.beam.length>0);
    assert.ok(soundCue.ult.length>soundCue.beam.length);
    assert.notDeepEqual(soundCue.beam,soundCue.ult);
    const pve=await page.evaluate(()=>{
      const arts=window.__newtonRegistries.art,orig=arts.newton;let calls=0;arts.newton=(...args)=>{calls++;return orig(...args);};
      const pick=k=>G.hk.find(o=>o.kind===k), tick=n=>{for(let i=0;i<n;i++)step();};
      const reset=()=>{toTitle();startTraining('newton',false);G.training.collapsed=true;
        const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
        Object.assign(p,{x:285,y,z:0,face:1,inv:0,meter:300});Object.assign(e,{x:408,y,z:0,face:-1,inv:0,hp:900,maxHp:900});
        ME=p;return[p,e];};
      let [p,e]=reset();p.buf.beam=5;trySkills();const spent=p.meter===250;tick(24);render();
      const beam=[e.hp<900,spent,!!pick('nwNewtonImpact'),G.cine==null||G.cine===false, calls===0];
      [p,e]=reset();p.meter=ultCost(1,p);startUlt();for(let i=0;i<150&&!pick('apple');i++)step();
      const a=pick('apple');if(a){e.x+=35;tick(36);}
      render();const ult=[e.hp<900,!!pick('tree'),G.cine==null||G.cine===false,calls===0];
      arts.newton=orig;return {beam,ult};
    });
    assert.deepEqual(pve,{beam:[true,true,true,true,true],ult:[true,true,true,true]});
    assert.deepEqual(errors,[]);
    if(process.env.NEWTON_CINE_SHOTS){
      for(const f of evidence.a){
        const url=await page.evaluate(({slot,progress})=>{
          const cn=document.querySelector('#c'),ctx=cn.getContext('2d');ctx.setTransform(1,0,0,1,0,0);
          ctx.fillStyle='#303735';ctx.fillRect(0,0,960,540);NEWTON_CINEMA.draw(G.players[0],{slot,progress},ctx);
          return cn.toDataURL('image/png');
        },f);
        require('node:fs').writeFileSync(path.join(process.env.NEWTON_CINE_SHOTS,f.slot+'-'+f.progress+'.png'),Buffer.from(url.split(',')[1],'base64'));
      }
    }
    console.log('PASS index-loaded Canvas staging: eight distinct Newton keyframes, brass / canopy separation, handoff, sound, unchanged and non-stop local PvE F/U.');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
