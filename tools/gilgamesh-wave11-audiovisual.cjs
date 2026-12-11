'use strict';
const A=require('node:assert/strict'),P=require('puppeteer-core'),fs=require('node:fs');
(async()=>{const b=await P.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--autoplay-policy=no-user-gesture-required']});try{
 const p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);
 await p.goto(process.env.GIL_URL||'http://127.0.0.1:53985/?newKits=private-eighteen-release');
 await p.evaluate(()=>warmCombatFighter('gilgamesh'));
 await p.waitForFunction(()=>SPR.gilgamesh?.naturalWidth&&NW_GIL.active,{polling:70,timeout:8000});
 const out=await p.evaluate(async()=>{
  initAudio();await AC.resume();const ana=AC.createAnalyser();ana.fftSize=1024;master.connect(ana);const pcm=new Float32Array(ana.fftSize),voices=[];
  for(const k of ['gil-basic-flick','gil-basic-sweep','gil-basic-hit','gil-basic-heavy','gil-basic-guard','gil-basic-shield','sk_nwGilQ','sk_nwGilE','sk_nwGilR','sk_nwGilF','gil-i-gate']){
   const a=AC.currentTime;sfx(k);let peak=0;
   while(AC.currentTime-a<.39){await new Promise(r=>setTimeout(r,20));ana.getFloatTimeDomainData(pcm);peak=Math.max(peak,Math.sqrt(pcm.reduce((s,v)=>s+v*v,0)/pcm.length));}
   voices.push([k,peak]);
  }
  const configs=[];
  for(const v of [true,false])for(const dir of [-1,1])for(const key of ['gale','root','vac','beam','ult']){
   toTitle();startTraining('gilgamesh',v);
   Object.assign(G.training,{level:1,collapsed:true,invincible:false,withAlly:false,unlimitedEnergy:false,noCooldown:false});
   const a=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
   Object.assign(a,{x:480,y,face:dir,z:0,meter:key==='ult'?ultCost(1,a):50});Object.assign(e,{x:480+dir*(key==='vac'?36:110),y:y+(key==='root'?45:0),z:0,inv:0,hp:999,maxHp:999});
   if(key==='beam'){a.buf.gale=6;for(let i=0;i<64;i++)step();a.buf.gale=0;}
   const poses=new Set(),prop=new Set(),guide=[];
   const draw=ctx.drawImage,rr=ctx.roundRect;ctx.drawImage=function(im,...args){const n=im?.src?.split('/').at(-1);
    if(/^gilgamesh_[qerfi]\.webp$/.test(n))poses.add(n);if(/^nw-gil-.*\.webp$/.test(n))prop.add(n);
    return draw.call(this,im,...args);
   };
   ctx.roundRect=function(...args){if([27,29,35].includes(args[4])&&args[0]===-args[4]&&args[1]===-args[4])guide.push(args);return rr.apply(this,args);};
   let img,stageframes=[];
   try{
    a.buf[key]=6;const setupFrame=G.frame;
    for(let i=0;i<140;i++){
     G.flash=0;G.wipe=0;step();
     if(G.frame>setupFrame)a.buf[key]=0;
     const first=key==='beam'?i===(v?53:14):key==='ult'?i===10:i===8;
     if(i<75)render();
     if(first)img=cv.toDataURL();
     const cue=new18UltCueView();if(cue?.uid===a.uid)stageframes.push(G.frame);
    }
   }finally{ctx.drawImage=draw;ctx.roundRect=rr;}
   configs.push({v,dir,key,poses:[...poses],prop:[...prop],guide:guide[0],scoped:stageframes.length,img});
  }
  return {voices,configs};
 });
 A.deepEqual(errs,[]);for(const [k,v] of out.voices)A.ok(v>.001,k+':'+v);
 const dir=process.env.GIL_VISUAL;if(dir)fs.mkdirSync(dir,{recursive:true});
 for(const r of out.configs){
  const k={gale:'q',root:'e',vac:'r',beam:'f',ult:'i'}[r.key];A.ok(r.poses.includes('gilgamesh_'+k+'.webp'),JSON.stringify({...r,img:null}));
  if(r.key==='ult'&&r.v)A.ok(r.scoped>10&&r.prop.includes('nw-gil-gate.webp'));
  if(r.key==='gale'||r.key==='root')A.equal(r.guide?.[4],27);
  if(r.key==='beam'||r.key==='ult')A.equal(r.guide?.[4],29,JSON.stringify({...r,img:null}));
  if(dir&&r.img)fs.writeFileSync(dir+'/'+(r.v?'pvp':'solo')+'-'+r.dir+'-'+r.key+'.png',Buffer.from(r.img.split(',')[1],'base64'));
  delete r.img;
 }
 console.log(JSON.stringify(out));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
