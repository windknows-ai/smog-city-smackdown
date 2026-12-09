const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{
 const browser=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  const errors=[],base=process.argv[2]||'http://127.0.0.1:53083/index.html';
  async function open(){const p=await(await browser.createBrowserContext()).newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(base);await p.waitForFunction(()=>CURIE_ART.ready());return p;}
  const h=await open(),g=await open();
  const both=(f,...a)=>Promise.all([h,g].map(p=>p.waitForFunction(f,{timeout:14000},...a)));
  await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
  await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:18000});
  await g.evaluate(()=>{MYLINE=['curie'];sendLine();});
  await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;RULES.time=180;syncPVP();});
  await new Promise(r=>setTimeout(r,800));await h.evaluate(()=>startRoom());
  await both(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='curie');
  await h.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:10000});
  for(const p of [h,g])await p.evaluate(()=>{
   window.proof={poses:new Set(),local:0,ult:0,props:new Set(),effects:new Set()};
   const effect=hkDraw;
   hkDraw=function(top){
    for(const o of G.hk||[])if(o.by?.cls==='curie')proof.effects.add(o.kind+':'+o.a);
    return effect(top);
   };
   const local=CINE_F_LOCAL.curie;CINE_F_LOCAL.curie=(p,c,g)=>{proof.local++;return local(p,c,g);};
   const draw=ctx.drawImage;
   ctx.drawImage=function(im,...args){
    if(im.src?.endsWith('curie-acts.webp')){
     if(pvpCinematicView()?.slot==='ult')proof.ult++;
     if(!pvpCinematicView())proof.poses.add(args[0]/args[2]);
    }
    if(im.src?.endsWith('curie-props.webp')&&!pvpCinematicView())proof.props.add(args[0]/args[2]);
    return draw.call(this,im,...args);
   };
  });
  for(const [key,kind,code,pose,x,prop] of [['gale','ghost',1,1,308,5],['root','pool',1,3,500,2],['vac','nobel',32,5,316,4],['beam','nobel',34,7,630,5],['ult','nobel',36,9,616,9]]){
   await h.bringToFront();
   await h.waitForFunction(()=>G.frame>=(G.cineNext||0)&&G.players[1].state==='idle',{timeout:13000});
   await h.evaluate((key,x)=>{
    const [b,a]=G.players,y=(GT+GB)/2;
    for(const o of G.hk)if(o.by===a&&['ghost','flaskfly','pool','nobel'].includes(o.kind))o.dead=true;
    Object.assign(a,{x:280,y,z:0,face:1,state:'idle',inv:0,vx:0,vy:0,meter:key==='ult'?ultCost(1,a)+10:75,barrier:0,barrierT:0,apronT:0,hp:85,maxHp:85,wet:key==='vac'?900:0});
    Object.assign(b,{x,y,z:0,face:-1,state:'idle',inv:0,hp:650,maxHp:650,barrier:0,barrierT:0,pinUntil:0,vx:0,vy:0,rad:0,radT:0});
    if(key==='beam')radAdd(a,b,4);
   },key,x);
   await g.waitForFunction(()=>G.players[1].x===280&&G.players[0].hp===650,{timeout:7000});
   await g.evaluate(key=>{devRelease(DEV.solo,key);devPress(DEV.solo,key);},key);
   if(key==='beam'||key==='ult'){
    await both(s=>pvpCinematicView()?.slot===s&&pvpCinematicView()?.player===1&&(s==='beam'?window.proof.local:window.proof.ult)>0,key);
    const read=p=>p.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,pvpCinematicView()?.id,pvpCinematicView()?.progress]);
    const a=await read(h),b=await read(g);
    await h.waitForFunction((id,t)=>pvpCinematicView()?.id===id&&pvpCinematicView().progress>t+.037,{timeout:5000},a[3],a[4]);
    const a2=await read(h),b2=await read(g);
    assert.equal(a[3],b[3]);assert.deepEqual(a2.slice(0,4),a.slice(0,4));assert.deepEqual(b2.slice(0,4),b.slice(0,4));
    assert(a2[4]>a[4]&&b2[4]>b[4]);
   }
   if(key==='ult')await both(()=>G.hk.some(o=>o.kind==='nobel'&&o.a===CURIE_ART.mode.ultPrime&&o.tg===G.players[0]));
   try{await both((kind,code,pose)=>proof.poses.has(pose)&&proof.effects.has(kind+':'+code),kind,code,pose);}
   catch(e){
    const diag=p=>p.evaluate(()=>({poses:[...proof.poses],effects:[...proof.effects],props:[...proof.props],views:[G.players[1].state,G.players[1].x,G.players[0].hp],active:G.pvp?.st}));
    console.log('Curie duel failed step',key,await Promise.all([h,g].map(diag)),errors);throw e;
   }
   if(key==='vac'){
    await h.waitForFunction(()=>G.players[1].apronT>110&&!G.players[1].wet&&G.players[0].rad>=2);
    await g.waitForFunction(()=>!!(G.players[1].netStatus&STATUS_FX.apron));
    await h.evaluate(()=>{devRelease(DEV.solo,'light');devPress(DEV.solo,'light');});
    await both(()=>G.players[1].hp<85&&proof.props.has(4)&&proof.props.has(5));
   }else await both(i=>G.players[0].hp<650&&proof.props.has(i),prop);
   if(key==='beam'||key==='ult')await h.waitForFunction(()=>G.players[0].rad===0);
   console.log('PASS real Curie guest '+key+' synchronized both authored native renderers and authoritative combat');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
