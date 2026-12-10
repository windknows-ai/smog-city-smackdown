'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows']});
 try {
 const pages=await Promise.all([0,1].map(async()=>await(await b.createBrowserContext()).newPage())), [h,g]=pages, errors=[], loaded=[], show=process.env.THOR_STEP_DRAFT==='1';
 for(const p of pages){
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(r.url().includes('thor-step-v1.png'))loaded.push(r.url());});
  await p.evaluateOnNewDocument(()=>{
   window.thorFrames=[];window.thorShots={};window.thorOld={};
   const draw=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
    const v=draw.call(this,im,...a);
    if(this.canvas.id==='c'&&im?.src?.includes('thor-step-v1.png')){
     const p=G.players[0]; const k=p.face;
     thorFrames.push([p.state,k,p.z,this.getTransform().a,a.slice(0,4)]);
     if(!(k in thorShots)){thorShots[k]=null;queueMicrotask(()=>{thorShots[k]=this.canvas.toDataURL('image/png');});}
    }else if(this.canvas.id==='c'&&im?.src?.endsWith('/spr/thor.webp')){
     const p=G.players[0],k=p.face;
     if(p.state==='walk'&&!(k in thorOld)){thorOld[k]=null;queueMicrotask(()=>{thorOld[k]=this.canvas.toDataURL('image/png');});}
    }return v;
   };
  });
  if(show)await p.evaluateOnNewDocument(()=>{const u=new URL(location.href);u.searchParams.set('thorArtDraft','1');u.searchParams.set('thorStepDraft','1');history.replaceState(history.state,'',u);});
  await p.goto('http://127.0.0.1:53967/?newKits=private-twenty-three-mechanics'+(show?'&thorStepDraft=1':''));
  await p.setViewport({width:1280,height:720});await p.keyboard.press('Enter');
 }
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.code&&NET.room,{timeout:12000});
 await g.evaluate(c=>netJoin(c),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:12000});
 await g.evaluate(()=>{MYLINE=['odin'];sendLine();});
 await h.evaluate(()=>{MYLINE=['thor'];sendLine();Object.assign(RULES,{mode:1,fmt:1,haz:0,dmg:100,hp:100,can:0});syncPVP();});
 await h.waitForFunction(()=>G.players[1]?.pkRaw?.[0]==='odin');await h.evaluate(()=>startRoom());
 const both=(f,...args)=>Promise.all(pages.map(p=>p.waitForFunction(f,{timeout:12000},...args)));
 await both(()=>G.pvp?.st==='fight'&&G.players[0].cls==='thor');
 for(const [key,face] of [['ArrowRight',1],['ArrowLeft',-1]]){
  const x=await h.evaluate(()=>ME.x);
  await h.keyboard.down(key);
  try{
   await both((old,d)=>G.players[0].state==='walk'&&(G.players[0].x-old)*d>45,x,face);
   try{await both((d,s)=>Boolean((s?thorShots:thorOld)[d]),face,show);}catch(e){
    console.error(await Promise.all(pages.map(p=>p.evaluate(()=>({p:G.players[0].state,cyc:G.players[0].cyc,run:G.players[0].running,n:thorFrames.length,shots:Object.keys(thorShots)})))));throw e;
   }
  }finally{await h.keyboard.up(key);}
  await both(()=>G.players[0].state==='idle');
 }
 const out=process.env.NW_LINKED_SHOTS;assert.ok(out);fs.mkdirSync(out,{recursive:true});
 for(const [i,p] of pages.entries()){
   const {frames,shots,old}=await p.evaluate(()=>({frames:thorFrames,shots:thorShots,old:thorOld}));
   assert.equal(Boolean(frames.length),show);
   assert.ok(frames.every(([st,face,z,m])=>st==='walk'&&z===0&&Math.sign(m)===face));
   for(const [face,url] of Object.entries(shots))fs.writeFileSync(out+'/thor-'+i+'-'+face+'.png',Buffer.from(url.split(',')[1],'base64'));
   for(const [face,url] of Object.entries(old))fs.writeFileSync(out+'/thor-base-'+i+'-'+face+'.png',Buffer.from(url.split(',')[1],'base64'));
   fs.writeFileSync(out+'/poses-'+i+'.json',JSON.stringify(frames));
 }
 assert.equal(loaded.length,show?2:0);assert.deepEqual(errors,[]);
 console.log(JSON.stringify({show,directions:2,players:2,assetRequests:loaded.length,errors}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
