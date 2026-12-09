'use strict';
// Actual training casts -> triggered events -> game sound functions and compressor.
// Offline replay isolates each cast and is not a physical speaker test.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),pp=require('puppeteer-core');
const [url,out]=process.argv.slice(2);if(!url||!out)throw Error('usage: roster-cast-audio.js URL OUTPUT');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--autoplay-policy=no-user-gesture-required']});
 try{
  const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);await p.goto(url);
  await p.mouse.click(600,500);await p.waitForFunction(()=>!!CINE_ART.wukong);fs.mkdirSync(out,{recursive:true});
  const roster=await p.evaluate(()=>CLASS_ORDER.slice()),rows=[]; const ids=process.env.SMOG_AUDIO_HERO?[process.env.SMOG_AUDIO_HERO]:roster; assert.ok(ids.every(id=>roster.includes(id)),'unknown hero');
  for(const id of ids){
   const sounds=await p.evaluate(async id=>{
    initAudio();await AC.resume();
    const ctxLive=AC,liveMaster=master,liveVerb=verbIn,liveNoise=noiseBuf;
    const original={sfx,tone,noise},report=[];
    const rate=22050,vol=.36;
    for(const [i,slot] of ['gale','root','vac','beam','ult'].entries()){
     const mode=i>=3;
     toTitle();startTraining(id,mode);G.training.collapsed=true;
     const [a]=G.players,e=G.training.target,y=(GT+GB)/2;
     Object.assign(a,{x:355,y,meter:slot==='ult'?ultCost(1,a):240,face:1,inv:0});
     Object.assign(e,{x:465,y,hp:900,maxHp:900,inv:0});
     let tick=0,triggers=[],parts=[],accepted=false;
     sfx=(key,pow=1)=>triggers.push([tick,key,pow]);tone=(...args)=>parts.push([tick,'tone',args]);noise=(...args)=>parts.push([tick,'noise',args]);
     try{
      devRelease(DEV.solo,slot);devPress(DEV.solo,slot);step();devRelease(DEV.solo,slot);const hold=pvpCinematicView()?.duration||0;
      if(hold)render();
      for(tick=1;tick<=340;tick++){
       step();accepted||=slot==='ult'?a.ultCool>0:a.cds[slot]>0;
       if(hold&&tick%8===0&&pvpCinematicView())render();
      }
     }finally{sfx=original.sfx;tone=original.tone;noise=original.noise;}
     // Only replay game event time; honor the live limiter when many same-type effects overlap.
     const lastEvent=Math.max(0,...triggers.map(t=>t[0]),...parts.map(t=>t[0]));
     const seconds=Math.min(8.5,Math.max(1.4,lastEvent/60+1.4)),ac=new OfflineAudioContext(1,Math.ceil(rate*seconds),rate);
     AC=ac;master=ac.createGain();master.gain.value=vol;
     const comp=ac.createDynamicsCompressor();Object.assign(comp.threshold,{value:-16});comp.knee.value=12;comp.ratio.value=4;comp.attack.value=.003;comp.release.value=.2;master.connect(comp);comp.connect(ac.destination);
     const conv=ac.createConvolver(),ir=ac.createBuffer(1,rate*1.8|0,rate),ia=ir.getChannelData(0);
     const sm=ac.createGain();sm.gain.value=.32;verbIn=ac.createGain();verbIn.connect(conv);conv.buffer=ir;conv.connect(sm);sm.connect(master);
     noiseBuf=ac.createBuffer(1,rate,rate);const random=noiseBuf.getChannelData(0);let seed=29063;
     const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)*2-1;
     for(let i=0;i<ia.length;i++)ia[i]=rand()*Math.pow(1-i/ia.length,2.6);
     for(let i=0;i<random.length;i++)random[i]=rand();
     const sig=new Map();let at=0,seen=new Map(),win=0,n=0;
     tone=(...args)=>{args[5]=(args[5]||0)+at;return original.tone(...args);};
     noise=(...args)=>{args[5]=(args[5]||0)+at;return original.noise(...args);};
     try{
      for(const [tf,key,pow] of triggers){
       at=tf/60;const big=key.startsWith('ult')||BIG_SFX.has(key);
       if(!big){if(at-(seen.get(key)??-1)<.035)continue;if(at-win>.10){win=at;n=0;}if(++n>20)continue;}
       seen.set(key,at);resetSfx();sfx(key,pow);sig.set(key,(sig.get(key)||0)+1);
      }
      for(const [tf,kind,args] of parts){at=tf/60;(kind==='tone'?tone:noise)(...args);}
      const samples=(await ac.startRendering()).getChannelData(0);
      let peak=0,energy=0,active=0,clip=0,first=-1,last=-1;
      for(let j=0;j<samples.length;j++){const m=Math.abs(samples[j]);peak=Math.max(peak,m);energy+=m*m;if(m>.001){active++;if(first<0)first=j;last=j;}if(m>.98)clip++;}
      let wav=null;
      if(['brucelee','wukong','qin','naiwa','jobs','einstein','mendeleev','ronaldo','mbappe','bolt'].includes(id)){
       const from=Math.max(0,first-rate*.06|0),to=Math.min(samples.length,Math.max(from+rate*.7|0,last+rate*.09|0));
       const pcm=new Uint8Array((to-from)*2);const dv=new DataView(pcm.buffer);for(let k=from;k<to;k++)dv.setInt16((k-from)*2,Math.round(Math.max(-1,Math.min(1,samples[k]))*32767),true);
       let bytes='';for(let j=0;j<pcm.length;j+=16384)bytes+=String.fromCharCode(...pcm.slice(j,j+16384));
       wav=btoa(bytes);
      }
      report.push({slot,mode,accepted,rate,events:[...sig],introParts:parts.length,distinct:seen.size,peak:+peak.toFixed(5),rms:+Math.sqrt(energy/samples.length).toFixed(5),active:+(active/samples.length).toFixed(4),clip,wav});
     }finally{AC=ctxLive;master=liveMaster;verbIn=liveVerb;noiseBuf=liveNoise;tone=original.tone;noise=original.noise;resetSfx();}
    }return report;
   },id);
   for(const c of sounds){
    if(c.wav){
     const body=Buffer.from(c.wav,'base64'),h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(body.length+36,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);h.writeUInt32LE(c.rate,24);h.writeUInt32LE(c.rate*2,28);h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(body.length,40);
     fs.writeFileSync(path.join(out,id+'-'+c.slot+'.wav'),Buffer.concat([h,body]));
    }
    delete c.wav;rows.push({id,...c});
   }
   console.log(id,sounds.map(x=>x.peak).join(','));
  }
  assert.equal(rows.length,ids.length*5);assert.deepEqual(errors,[]);
  const flags=rows.filter(r=>!r.accepted||r.peak<.01||r.clip>0);
  fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify({url,rows,flags},null,2));
  console.log(JSON.stringify({cases:rows.length,flags:flags.map(x=>[x.id,x.slot,x.peak,x.clip,x.accepted])}));
  if(process.env.SMOG_STRICT_PARRY&&ids.includes('brucelee')){const r=rows.find(x=>x.id==='brucelee'&&x.slot==='vac');assert.deepEqual(r.events,[['sk_blparry',1]]);assert.ok(r.accepted&&r.peak>=.02&&r.peak<=.12&&r.clip===0,'Bruce Lee R ready cue should be audible without a counter; peak '+r.peak);}
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
