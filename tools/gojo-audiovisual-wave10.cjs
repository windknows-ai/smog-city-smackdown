'use strict';
const A=require('node:assert/strict'),P=require('puppeteer-core'),fs=require('node:fs');
(async()=>{const b=await P.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--autoplay-policy=no-user-gesture-required']});try{
 const p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);
 await p.goto(process.argv[2]||'http://127.0.0.1:54975/');
 await p.evaluate(()=>warmCombatFighter('gojo'));
 await p.waitForFunction(()=>window.GOJO_ART?.trail()&&FXI['gojo-purple'].naturalWidth,{polling:70,timeout:8000});
 const out=await p.evaluate(async()=>{
  initAudio();await AC.resume();const analyser=AC.createAnalyser();analyser.fftSize=1024;master.connect(analyser);const pcm=new Float32Array(analyser.fftSize);
  const voices=[];
  for(const k of ['gojo-basic-flick','gojo-basic-sweep','gojo-basic-hit','gojo-basic-heavy','gojo-basic-guard','gojo-basic-shield','gojo-blue-fold','gojo-red-out','gojo-glass-bend','gojo-purple-cut','gojo-domain-collapse','gojo-six-eyes']){
   const a=AC.currentTime;sfx(k);
   let peak=0;while(AC.currentTime-a<.5){await new Promise(r=>setTimeout(r,20));analyser.getFloatTimeDomainData(pcm);peak=Math.max(peak,Math.sqrt(pcm.reduce((s,v)=>s+v*v,0)/pcm.length));}
   voices.push([k,peak]);
  }
  const cases=[];
  for(const versus of [true,false])for(const face of [-1,1]){
   for(const slot of ['beam','ult']){
    toTitle();startTraining('gojo',versus);
    Object.assign(G.training,{level:1,collapsed:true,withAlly:false,invincible:false,noCooldown:false,unlimitedEnergy:false});
    const a=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
    Object.assign(a,{x:face>0?180:780,y,face,z:0,meter:slot==='ult'?ultCost(1,a):50,vx:0,vy:0});
    Object.assign(e,{x:a.x+face*140,y,z:0,hp:999,maxHp:999,inv:0,face:-face,state:versus?'idle':'move'});
    G.flash=0;G.wipe=0;a.buf[slot]=5;
    let before=999;for(let i=0;i<250&&e.hp>=before;i++)step();
    const dh=before-e.hp;
    const order=[],draw=ctx.drawImage;
    ctx.drawImage=function(im,...d){const n=im?.src?.split('/').at(-1);
     if(['gojo-purple-trail.webp','gojo-purple.webp','gojo-eclipse.webp','gojo-horizon.webp'].includes(n))order.push({n,d,m:this.getTransform().a});
     return draw.call(this,im,...d);
    };
    try{G.flash=0;G.shake=0;render();}finally{ctx.drawImage=draw;}
    const fx=G.hk.find(o=>o.kind==='gojoPurple');
    cases.push({versus,face,slot,dh,range:fx?.r??0,order,root:e.pinUntil-G.frame,img:cv.toDataURL()});
   }
  }
  return {voices,cases};
 });
 A.deepEqual(errs,[]);
 for(const [k,v] of out.voices)A.ok(v>.001,k+':'+v);
 const dir=process.env.GOJO_VISUAL;if(dir)fs.mkdirSync(dir,{recursive:true});
 for(const c of out.cases){
  A.ok(c.dh>0,JSON.stringify({slot:c.slot,face:c.face,versus:c.versus}));
  if(c.slot==='beam'){
   const t=c.order.find(o=>o.n==='gojo-purple-trail.webp');
   A.ok(t&&Math.sign(t.m)===c.face&&t.d[2]===c.range,JSON.stringify(c.order));
  }else{A.equal(c.root,90);A.ok(c.order.some(o=>o.n==='gojo-horizon.webp'));A.ok(c.order.filter(o=>o.n==='gojo-eclipse.webp').length>=2);}
  if(dir)fs.writeFileSync(dir+'/'+(c.versus?'pvp':'solo')+'-'+c.face+'-'+c.slot+'.png',Buffer.from(c.img.split(',')[1],'base64'));
  delete c.img;
 }
 console.log(JSON.stringify(out));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
