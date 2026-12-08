const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const pw=require('puppeteer-core');

(async()=>{
  const browser=await pw.launch({
    executablePath:process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless:true,args:['--disable-background-timer-throttling']
  });
  try {
    const page=await browser.newPage();
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.setViewport({width:960,height:540});
    const base=process.argv[2]||'http://127.0.0.1:52067/index.html';
    await page.goto(base);
    await page.evaluate(()=>{
      // Supply the integration seam on old checkout, then use the real browser renderer.
      if(typeof CINE_ART==='undefined')window.CINE_ART={};
      if(typeof CINE_PROFILE==='undefined')window.CINE_PROFILE={};
    });
    const loaded=await page.addScriptTag({url:new URL('heroes/qin-cinematic.js',base).href}).then(()=>true,()=>false);
    assert(loaded,'Qin cinematic adapter not loaded');
    await page.waitForFunction(()=>['qin-acts-b','qin-banner','qin-court'].every(k=>FXI[k]?.complete&&FXI[k].naturalWidth>0));
    const report=await page.evaluate(()=>{
      const check=(condition,msg)=>{if(!condition)throw Error(msg);};
      check(typeof CINE_ART.qin==='function'&&typeof CINE_ART.qin.sound==='function','Qin render and sound hooks must exist');
      check(CINE_PROFILE.qin.beam>=.65 && CINE_PROFILE.qin.beam<=1.1,'F needs a short PvP window');
      check(CINE_PROFILE.qin.ult>=1.25 && CINE_PROFILE.qin.ult<=1.8,'Ultimate needs room for its three poses');
      const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;
      document.body.appendChild(canvas);
      canvas.style='position:fixed;inset:0;z-index:2147483647;background:none';
      const g=canvas.getContext('2d'), frames={}, renders=[];
      for(const slot of ['beam','ult'])for(const t of [0,.19,.40,.58,.76,.88,.98,1]){
        g.clearRect(0,0,960,540);
        const calls=[],draw=g.drawImage;
        g.drawImage=function(im,...args){calls.push([new URL(im.src).pathname.split('/').pop(),...args]);return draw.call(this,im,...args);};
        CINE_ART.qin({type:'qin',face:1},{slot,progress:t},g);
        g.drawImage=draw;
        check(g.globalAlpha===1 && g.getTransform().isIdentity,'Renderer leaked camera transforms or alpha');
        const data=g.getImageData(0,0,960,540).data;
        let pixels=0;for(let p=3;p<data.length;p+=4)if(data[p]>40)pixels++;
        frames[slot+'-'+t]=canvas.toDataURL();
        renders.push({slot,t,pixels,calls});
      }
      const render=(slot,t)=>renders.find(r=>r.slot===slot&&r.t===t);
      for(const slot of ['beam','ult']){
        check(render(slot,0).pixels===0&&render(slot,1).pixels===0,slot+' must reveal the unchanged arena at either end');
        for(const t of [.19,.40,.58,.76,.88]){
          check(render(slot,t).pixels>135000,'Missing authored shot at '+slot+': '+t);
          check(render(slot,t).calls.some(c=>c[0]==='qin-acts-b.webp'),'Painter must show Qin himself: '+slot+': '+t);
        }
        const start=render(slot,.19).calls.find(c=>c[0]==='qin-acts-b.webp');
        const finish=render(slot,.76).calls.find(c=>c[0]==='qin-acts-b.webp');
        check(start[1]!==finish[1],slot+' requires different windup and release body poses');
      }
      check(render('beam',.58).calls.filter(c=>c[0]==='qin-banner.webp').length>=3,'F must visibly plant a row of painted banners');
      const stages=new Set(renders.filter(r=>r.slot==='ult').flatMap(r=>r.calls.filter(c=>c[0]==='qin-court.webp').map(c=>c[1])));
      check(stages.size===3,'Ultimate needs all three different painted court props');
      check(frames['beam-0.58']!==frames['ult-0.58'],'F and Ultimate cannot be the same shot');
      check(frames['beam-0.19']!==frames['beam-0.76']&&frames['ult-0.19']!==frames['ult-0.76'],'The same image cannot be held across the scene');
      const saved=[tone,noise,arp], audio={};
      for(const slot of ['beam','ult']){
        const events=[];
        tone=(...args)=>events.push(['tone',...args]); noise=(...args)=>events.push(['noise',...args]);arp=(...args)=>events.push(['arp',...args]);
        CINE_ART.qin.sound({slot,startAt:0,progress:0});
        audio[slot]=events;
      }
      [tone,noise,arp]=saved;
      check(audio.beam.length>=3&&audio.ult.length>=4&&JSON.stringify(audio.beam)!==JSON.stringify(audio.ult),'Each shot needs its own cue sequence');
      return {renders,frames,audio};
    });
    assert.deepEqual(errors,[]);
    if(process.env.QIN_CINE_SHOTS){
      fs.mkdirSync(process.env.QIN_CINE_SHOTS,{recursive:true});
      for(const [name,data] of Object.entries(report.frames))
        fs.writeFileSync(path.join(process.env.QIN_CINE_SHOTS,name+'.png'),Buffer.from(data.split(',')[1],'base64'));
    }
    console.log('PASS Qin cinema: two moving sequences, 16 real canvas frames, 3 planted F banners, 3 distinct Ult props and different audio');
    console.log(report.renders.map(({slot,t,pixels,calls})=>({slot,t,pixels,sprites:calls.length})));
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});