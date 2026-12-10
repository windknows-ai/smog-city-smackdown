const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53047/';
(async()=>{
 const browser=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.setViewport({width:960,height:540,deviceScaleFactor:1});
  await page.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);
  await page.goto(url,{waitUntil:'load'});
  const report=await page.evaluate(()=>{
   const rows=[];
   const press=(slot)=>{devRelease(DEV.solo,slot);devPress(DEV.solo,slot);};
   const modes=CLASS_ORDER;
   for(const id of modes){
    if(!CINE_F_LOCAL[id])throw Error('No world-only F for '+id);
    toTitle();startTraining(id,true);
    Object.assign(G.training,{invincible:false,unlimitedEnergy:false,noCooldown:false,sparring:false});
    const [p,q]=G.players;Object.assign(p,{x:463,y:382,z:0,meter:240,inv:0});q.x=800;q.y=350;
    press('beam');step();const cue=pvpCinematicView();
    const base=Math.min(72,Math.max(12,Math.round(CINE_PROFILE[id].beam*60)));
    if(cue?.slot!=='beam'||cue.duration!==base+24)throw Error('Incorrect F hold for '+id);
    let oldCalls=0, sounds=0, pixels=[];
    const original=CINE_ART[id];
    CINE_ART[id]=()=>{oldCalls++;};
    CINE_ART[id].sound=()=>{sounds++;};
    const stop=G.frame, pos=[p.x,p.y,p.state,p.meter];
    for(const v of [.30,.58,.82]){
     ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);
     drawPvpCinematic(false,{...cue,progress:v});
     drawPvpCinematic(true,{...cue,progress:v});
     const dat=ctx.getImageData(0,0,cv.width,cv.height).data;let count=0,left=cv.width,right=0,top=cv.height,bottom=0,sum=0;
     for(let k=3;k<dat.length;k+=4)if(dat[k]>15){
      const ix=(k-3)/4,x=ix%cv.width,y=(ix/cv.width)|0;left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);count++;sum+=dat[k]*(1+ix%57);
     }
     if(count<3 || count>cv.width*cv.height*.13 || left<p.x-209 || right>p.x+208 || top<p.y-185 || bottom>p.y+106)throw Error(id+' bad local footprint '+JSON.stringify({left,right,top,bottom,count}));
     pixels.push(sum);
    }
    if(oldCalls||sounds!==1||new Set(pixels).size<2||G.frame!==stop||JSON.stringify(pos)!==JSON.stringify([p.x,p.y,p.state,p.meter]))
     throw Error(id+' old cinema, no animation, double audio, or world mutated');
    const pose=pvpLocalBeamActor(p,{...cue,progress:.6});
    if(pose===p||pose.x!==p.x||pose.y!==p.y||pose.z!==p.z||pose.cast!==cue.skill||pvpLocalBeamActor(q,cue)!==q)
     throw Error(id+' nonlocal pose or opponent changed');
    drawPvpCinematic(false,{...cue,slot:'ult'});
    if(oldCalls!==1)throw Error(id+' ultimate path changed');
    CINE_ART[id]=original;
    let held=0;
    while(pvpCinematicView()&&held++<100)step();
    if(held!==base+24)throw Error('F resumed on the wrong tick for '+id);
    if(p.meter!==190||p.state!=='cast')throw Error(id+' wrong native F release '+p.meter+'/'+p.state);
    toTitle();startTraining(id,false);const a=G.players[0];a.meter=240;press('beam');step();
    if(pvpCinematicView()||a.state!=='cast')throw Error(id+' PvE freeze or cast failure');
    rows.push(id);
   }
   return {rows};
  });
  assert.deepEqual(errors,[]);assert.ok(report.rows.length>0,JSON.stringify(report));console.log('PASS '+report.rows.length+' bounded actual Canvas F animations, unchanged camera/actors/Ultimate path, PvP-only hold and native cost: '+report.rows.join(', '));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
