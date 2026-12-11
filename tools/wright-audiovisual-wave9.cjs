const A=require('node:assert/strict'),P=require('puppeteer-core'),fs=require('node:fs');
(async()=>{const b=await P.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--autoplay-policy=no-user-gesture-required']});try{
 const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);await p.goto(process.argv[2]||'http://127.0.0.1:54947/');
 await p.evaluate(()=>warmCombatFighter('wright'));
 await p.waitForFunction(()=>WR_ART.loaded()&&WR_ART.propsReady()&&SPR.wright?.naturalWidth,{polling:70,timeout:8000});
 const out=await p.evaluate(async()=>{
  initAudio();await AC.resume();const analyser=AC.createAnalyser();analyser.fftSize=1024;master.connect(analyser);const pcm=new Float32Array(analyser.fftSize);
  const voices=[];
  for(const k of ['wr-basic-flick','wr-basic-sweep','wr-basic-hit','wr-basic-heavy','wr-basic-guard','wr-basic-shield','wr-roll','wr-check','wr-shield','wr-takeoff','wr-arrive']){
   const a=AC.currentTime;sfx(k);
   let peak=0;while(AC.currentTime-a<.35){await new Promise(r=>setTimeout(r,20));analyser.getFloatTimeDomainData(pcm);peak=Math.max(peak,Math.sqrt(pcm.reduce((s,v)=>s+v*v,0)/pcm.length));}
   voices.push([k,peak]);
  }
  const pictures=[];
  for(const versus of [true,false])for(const dir of [-1,1])for(const key of ['root','vac']){
   toTitle();startTraining('wright',versus);Object.assign(G.training,{level:1,collapsed:true,withAlly:false,invincible:false});
   const a=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
   Object.assign(a,{x:440,y,face:dir,z:0});Object.assign(e,{x:730,y,hp:999,maxHp:999});
   a.buf[key]=5;for(let i=0;i<14;i++)step();a.buf[key]=0;
   const order=[],draw=ctx.drawImage;
   ctx.drawImage=function(im,...d){
    const n=im?.src?.split('/').at(-1);
    if(n==='wright-windshield.webp'||n==='wright-airfield-base.webp'||n==='wright-poses.webp'||n==='wright-checkpoint.webp')order.push({n,alpha:this.globalAlpha,d,m:this.getTransform().a});
    return draw.call(this,im,...d);
   };
   try{G.flash=0;G.shake=0;render();}finally{ctx.drawImage=draw;}
   pictures.push({versus,dir,key,order,img:cv.toDataURL()});
  }
  return {voices,pictures};
 });
 A.deepEqual(errs,[]);
 for(const [k,v] of out.voices)A.ok(v>.001,k+':'+v);
 const folder=process.env.WRIGHT_VISUAL;
 if(folder)fs.mkdirSync(folder,{recursive:true});
 for(const r of out.pictures){
  const k=r.key==='vac'?'wright-windshield.webp':'wright-airfield-base.webp',f=r.order.find(t=>t.n===k),s=r.order.find(t=>t.n==='wright-poses.webp');
  A.ok(f&&s,JSON.stringify({key:r.key,order:r.order}));
  if(r.key==='vac')A.ok(f.alpha>.2&&f.alpha<=.53&&Math.sign(f.m)===r.dir);
  else A.ok(r.order.some(t=>t.n==='wright-checkpoint.webp'));
  if(folder)fs.writeFileSync(folder+'/'+(r.versus?'pvp':'solo')+'-'+r.dir+'-'+r.key+'.png',Buffer.from(r.img.split(',')[1],'base64'));
  delete r.img;
 }
 console.log(JSON.stringify(out));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
