const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{
 const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  const base=process.argv[2]?.startsWith('http')?process.argv[2]:'http://127.0.0.1:52074/index.html';
  const err=[],requireLocal=process.argv.includes('--local');
  async function open(){const p=await(await b.createBrowserContext()).newPage();p.on('pageerror',e=>err.push(e.message));await p.goto(base);return p;}
  const [host,guest]=await Promise.all([open(),open()]);
  const both=(f,...args)=>Promise.all([host,guest].map(p=>p.waitForFunction(f,{timeout:12000},...args)));
  await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
  await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>NET.hostPeer,{timeout:16000});
  await guest.evaluate(()=>{MYLINE=['guanyu'];sendLine();});
  await host.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.time=180;RULES.haz=0;syncPVP();});
  await new Promise(r=>setTimeout(r,800));await host.evaluate(()=>startRoom());
  await both(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='guanyu');
  await host.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:7000});
  for(const p of [host,guest])await p.evaluate(()=>{
   window.localGateSeen=0;window.armedRailSeen=0;const paint=ctx.drawImage;
   ctx.drawImage=function(im,...args){if(im.src?.endsWith('gy-gate-rail.webp')&&args[0]===args[2])window.armedRailSeen++;return paint.call(this,im,...args);};
   const draw=CINE_F_LOCAL.guanyu;
   CINE_F_LOCAL.guanyu=(p,cue,g)=>{
    window.localGateSeen++;
    return draw(p,cue,g);
   };
  });
  for(const direction of [1,-1]){
   await host.bringToFront();
   await host.waitForFunction(()=>G.frame>=(G.cineNext||0)&&G.players[1].state==='idle'&&!G.hk.some(o=>o.kind==='gy-lane'&&o.z===26),{timeout:12000});
   await host.evaluate(dir=>{
    devRelease(DEV.solo,'right');devRelease(DEV.solo,'left');DEV.solo.runReq=0;
    const [p,q]=G.players,y=(GT+GB)/2;
    Object.assign(q,{x:280,y,z:0,vx:0,vy:0,state:'idle',face:1,meter:90,inv:0});q.cds.beam=0;
    Object.assign(p,{x:439-dir*57,y,z:0,vx:0,vy:0,state:'idle',face:-1,inv:0,hp:650,maxHp:650,barrier:0,barrierT:0,pinUntil:0});
   },direction);
   const counts=await Promise.all([host,guest].map(p=>p.evaluate(()=>window.localGateSeen)));
   await guest.waitForFunction(dir=>G.players[0].hp===650&&G.players[0].x===439-dir*57,{timeout:7000},direction);
   await guest.evaluate(()=>{devRelease(DEV.solo,'beam');devPress(DEV.solo,'beam');});
   await both(()=>pvpCinematicView()?.slot==='beam'&&pvpCinematicView().player===1);
   if(requireLocal){
    for(const [i,p] of [host,guest].entries())await p.waitForFunction(n=>window.localGateSeen>n,{timeout:7000},counts[i]);
   }
   await both(()=>G.hk.some(o=>o.kind==='gy-lane'&&o.z===26&&o.px===439&&o.t>=42)&&G.players[0].hp<650&&window.armedRailSeen>0);
   assert(await host.evaluate(()=>G.players[0].pinUntil<=G.frame||!G.players[0].pinUntil),'idle host got pinned before crossing');
   assert(await guest.evaluate(()=>!(G.players[0].netStatus&STATUS_FX.root)),'guest saw root while host still stood still');
   const before=await host.evaluate(dir=>({x:G.players[0].x,side:(G.players[0].x-439)*dir,hp:G.players[0].hp}),direction);
   assert(before.side<0,'initial hurt reaction accidentally crossed before genuine movement');
   const key=direction===1?'right':'left';
   await host.evaluate(k=>devPress(DEV.solo,k),key);
   await both(dir=>G.hk.some(o=>o.kind==='gy-moon'&&o.z===27&&o.tg?.idx===0)&&(G.players[0].x-439)*dir>0,direction);
   await guest.waitForFunction(()=>G.players[0].netStatus&STATUS_FX.root,{timeout:7000});
   await host.evaluate(k=>devRelease(DEV.solo,k),key);
   assert(await host.evaluate(hp=>G.players[0].hp===hp&&G.players[0].pinUntil>G.frame,before.hp),'crossing added damage or failed exact real pin');
   console.log('PASS real host walked '+key+' through guest Guan Yu crossbar; both peers synced original impact, quiet waiting, crossing-only root and marker');
  }
  assert.deepEqual(err,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});