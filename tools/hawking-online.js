const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{
 const browser=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  const errors=[],base=process.argv[2]||'http://127.0.0.1:53081/index.html';
  async function open(){const p=await(await browser.createBrowserContext()).newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(base);await p.waitForFunction(()=>HAW_ART.ready());return p;}
  const [h,g]=await Promise.all([open(),open()]);const both=(f,...a)=>Promise.all([h,g].map(p=>p.waitForFunction(f,{timeout:14000},...a)));
  await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
  await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:18000});
  await g.evaluate(()=>{MYLINE=['hawking'];sendLine();});
  await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;RULES.time=180;syncPVP();});
  await new Promise(r=>setTimeout(r,800));await h.evaluate(()=>startRoom());
  await both(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='hawking');
  await h.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:7000});
  for(const p of [h,g])await p.evaluate(()=>{
   window.proof={poses:new Set(),local:0,ult:0};
   const local=CINE_F_LOCAL.hawking;
   CINE_F_LOCAL.hawking=(p,c,g)=>{proof.local++;return local(p,c,g);};
   const draw=ctx.drawImage;
   ctx.drawImage=function(im,...args){
    if(im.src?.endsWith('haw-acts.webp')){
     if(pvpCinematicView()?.slot==='ult')proof.ult++;
     if(!pvpCinematicView())proof.poses.add(args[0]/args[2]);
    }
    return draw.call(this,im,...args);
   };
  });
  for(const [key,kind,code,pose] of [['gale','new-well',71,1],['root','new-well',72,3],['vac','new-screen',80,5],['beam','new-well',73,7],['ult','new-well',76,9]]){
   await h.bringToFront();
   await h.waitForFunction(()=>G.frame>=(G.cineNext||0)&&G.players[1].state==='idle',{timeout:13000});
   await h.evaluate(key=>{
    const [b,a]=G.players,y=(GT+GB)/2;
    Object.assign(a,{x:280,y,z:0,face:1,state:'idle',inv:0,vx:0,vy:0,meter:key==='ult'?ultCost(1,a)+10:75,barrier:0,barrierT:0});
    Object.assign(b,{x:440,y:key==='ult'?Math.min(GB,y+49):y,z:0,face:-1,state:'idle',inv:0,hp:650,maxHp:650,barrier:0,barrierT:0,pinUntil:0,vx:0,vy:0});
   },key);
   await g.waitForFunction(()=>G.players[1].x===280&&G.players[0].hp===650,{timeout:7000});
   await g.evaluate(key=>{if(key==='ult')devPress(DEV.solo,'down');devRelease(DEV.solo,key);devPress(DEV.solo,key);},key);
   if(key==='beam'||key==='ult'){
    await both(s=>pvpCinematicView()?.slot===s&&pvpCinematicView()?.player===1&&(s==='beam'?window.proof.local:window.proof.ult)>0,key);
    const read=p=>p.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,pvpCinematicView()?.id,pvpCinematicView()?.progress]);
    const a=await read(h),b=await read(g);await h.bringToFront();
    await h.waitForFunction((id,t)=>pvpCinematicView()?.id===id&&pvpCinematicView().progress>t+.037,{timeout:5000},a[3],a[4]);
    const a2=await read(h),b2=await read(g);
    assert.equal(a[3],b[3]);assert.deepEqual(a2.slice(0,4),a.slice(0,4));assert.deepEqual(b2.slice(0,4),b.slice(0,4));
    assert(a2[4]>a[4]&&b2[4]>b[4]);
   }
   let chosen;
   if(key==='ult'){
    await both(()=>G.hk.some(o=>o.kind==='new-well'&&o.z===76&&o.b===1&&o.by?.cls==='hawking'));
    chosen=await h.evaluate(()=>{const o=G.hk.find(o=>o.z===76&&o.b===1);return [o.y,G.players[1].y];});
    assert(chosen[0]>chosen[1]+20,'held down at opening did not commit a new authoritative lane');
    await g.evaluate(()=>{devRelease(DEV.solo,'down');devPress(DEV.solo,'up');});
    await both((expected)=>G.hk.some(o=>o.kind==='new-well'&&o.z===76&&o.by?.cls==='hawking'&&Math.abs(o.y-expected)<2&&o.r===230),chosen[0]);
    await g.evaluate(()=>devRelease(DEV.solo,'up'));
   }
   await both((kind,z,pose)=>window.proof.poses.has(pose)&&G.hk.some(o=>o.kind===kind&&o.by?.cls==='hawking'&&(kind==='new-screen'?o.b===z:o.z===z)),kind,code,pose);
   if(key==='vac')await both(()=>G.players[1].barrier===7&&G.players[0].hp===650);
   else await both(()=>G.players[0].hp<650);
   console.log('PASS real Hawking guest '+key+' synchronized both authored native renderers and actual effect');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});