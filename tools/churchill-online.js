const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{
 const browser=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  const errors=[],base=process.argv[2]||'http://127.0.0.1:53085/index.html';
  async function open(){const p=await(await browser.createBrowserContext()).newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(base);await p.waitForFunction(()=>CC_CIVIC.ready());return p;}
  const h=await open(),g=await open();
  const both=(f,...a)=>Promise.all([h,g].map(p=>p.waitForFunction(f,{timeout:14000},...a)));
  await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
  await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:18000});
  await g.evaluate(()=>{MYLINE=['churchill'];sendLine();});
  await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;RULES.time=180;syncPVP();});
  await new Promise(r=>setTimeout(r,800));await h.evaluate(()=>startRoom());
  await both(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='churchill');
  await h.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:10000});
  for(const p of [h,g])await p.evaluate(()=>{
   window.proof={poses:new Set(),local:0,ult:0,props:new Set(),effects:new Set()};
   const effect=hkDraw;hkDraw=function(top){
    for(const o of G.hk||[])if(o.by?.cls==='churchill')proof.effects.add(o.kind+':'+o.a);
    return effect(top);
   };
   const local=CINE_F_LOCAL.churchill;CINE_F_LOCAL.churchill=(p,c,g)=>{proof.local++;return local(p,c,g);};
   const draw=ctx.drawImage;
   ctx.drawImage=function(im,...args){
    if(im.src?.endsWith('churchill-acts.webp')){
     if(pvpCinematicView()?.slot==='ult')proof.ult++;
     if(!pvpCinematicView())proof.poses.add(args[0]/args[2]);
    }
    if(im.src?.endsWith('churchill-props.webp')&&!pvpCinematicView())proof.props.add(args[0]/args[2]);
    return draw.call(this,im,...args);
   };
  });
  for(const [key,kind,code,pose,x,prop] of [['gale','bark',42,1,365,3],['root','vblade',1,3,564,1],['vac','bark',44,5,316,4],['beam','bark',47,7,351,5],['ult','bark',49,9,635,8]]){
   await h.bringToFront();await h.waitForFunction(()=>G.frame>=(G.cineNext||0)&&G.players[1].state==='idle',{timeout:13000});
   await h.evaluate((key,x)=>{
    const [b,a]=G.players,y=(GT+GB)/2;
    for(const o of G.hk)if(o.by===a&&['bark','vblade'].includes(o.kind))o.dead=true;
    Object.assign(a,{x:280,y,z:0,face:1,state:'idle',inv:0,vx:0,vy:0,meter:key==='ult'?ultCost(1,a)+10:75,barrier:0,barrierT:0,furyT:0,fhT:0,nsT:0,hp:key==='vac'?2:88,maxHp:88});
    Object.assign(b,{x,y,z:0,face:-1,state:'idle',inv:0,hp:650,maxHp:650,barrier:0,barrierT:0,pinUntil:0,vx:0,vy:0});
   },key,x);
   await g.waitForFunction(()=>G.players[1].x===280&&G.players[0].hp===650,{timeout:7000});
   await g.evaluate(key=>{devRelease(DEV.solo,key);devPress(DEV.solo,key);},key);
   if(key==='beam'||key==='ult'){
    await both(s=>pvpCinematicView()?.slot===s&&pvpCinematicView()?.player===1&&(s==='beam'?proof.local:proof.ult)>0,key);
    const read=p=>p.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,pvpCinematicView()?.id,pvpCinematicView()?.progress]);
    const a=await read(h),b=await read(g);
    await h.waitForFunction((id,t)=>pvpCinematicView()?.id===id&&pvpCinematicView().progress>t+.037,{timeout:5000},a[3],a[4]);
    const a2=await read(h),b2=await read(g);
    assert.equal(a[3],b[3]);assert.deepEqual(a2.slice(0,4),a.slice(0,4));assert.deepEqual(b2.slice(0,4),b.slice(0,4));
    assert(a2[4]>a[4]&&b2[4]>b[4]);
   }
   try{
    await both((kind,code,pose)=>proof.poses.has(pose)&&proof.effects.has(kind+':'+code),kind,code,pose);
    if(key==='vac'){
     await h.waitForFunction(()=>G.players[1].nsT>G.frame+100);
     await h.evaluate(()=>{devRelease(DEV.solo,'light');devPress(DEV.solo,'light');});
     await both(()=>G.players[1].hp===1&&proof.effects.has('bark:45')&&proof.props.has(4));
    }else await both(i=>G.players[0].hp<650&&proof.props.has(i),prop);
    if(key==='ult')await h.waitForFunction(()=>G.players[0].hardStun>G.frame+8&&G.players[1].fhT>G.frame+390);
   }catch(e){
    const diag=p=>p.evaluate(()=>({poses:[...proof.poses],effects:[...proof.effects],props:[...proof.props],hp:G.players.map(o=>o.hp),states:G.players.map(p=>p.state)}));
    console.log('Churchill duel failed step',key,await Promise.all([h,g].map(diag)),errors);throw e;
   }
   console.log('PASS real Churchill guest '+key+' synchronized authored poses, presentation and authoritative combat');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
