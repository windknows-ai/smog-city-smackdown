const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{
 const browser=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',
  args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  const errors=[],base=process.argv[2]||'http://127.0.0.1:53089/index.html';
  async function open(){const p=await(await browser.createBrowserContext()).newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(base);await p.waitForFunction(()=>PONY_NET.ready());return p;}
  const h=await open(),g=await open();
  const both=(f,...a)=>Promise.all([h,g].map(p=>p.waitForFunction(f,{timeout:14000},...a)));
  await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
  await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:18000});
  await g.evaluate(()=>{MYLINE=['ponyma'];sendLine();});
  await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;RULES.time=180;syncPVP();});
  await new Promise(r=>setTimeout(r,800));await h.evaluate(()=>startRoom());
  await both(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='ponyma');
  await h.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:10000});
  for(const a of [h,g])await a.evaluate(()=>{
   window.proof={poses:new Set(),local:0,ult:0,props:new Set(),effects:new Set(),recall:[]};
   const effects=hkDraw;hkDraw=function(top){
    for(const o of G.hk||[])if(o.by?.cls==='ponyma'){
     proof.effects.add(o.kind+':'+(o.kind==='read'?o.b:''));
     if(o.kind==='read'&&o.b===31&&proof.recall.length<60)proof.recall.push([o.x,o.by.x,o.by.nx??o.by.x]);
    }
    return effects(top);
   };
   const local=CINE_F_LOCAL.ponyma;CINE_F_LOCAL.ponyma=(p,c,g)=>{proof.local++;return local(p,c,g);};
   const draw=ctx.drawImage;
   ctx.drawImage=function(im,...args){
    if(im.src?.endsWith('pony-acts.webp')){
     if(pvpCinematicView()?.slot==='ult')proof.ult++;
     if(!pvpCinematicView())proof.poses.add(args[0]/args[2]);
    }
    if(im.src?.endsWith('pony-props.webp')&&!pvpCinematicView())proof.props.add(args[0]/args[2]);
    return draw.call(this,im,...args);
   };
  });
  for(const [key,mode,pose,x,tile] of [['gale','callpt:',0,576,0],['root','packet:',3,426,3],['vac','fwall:',5,371,4],['beam','bubble:',7,440,7],['ult','read:0',9,556,9]]){
   await h.bringToFront();
   await h.waitForFunction(()=>G.frame>=(G.cineNext||0)&&G.players[1].state==='idle',{timeout:13000});
   await h.evaluate((key,x)=>{
    const [b,a]=G.players,y=(GT+GB)/2;
    for(const o of G.hk)if(o.by===a&&['callpt','packet','fwall','bubble','read'].includes(o.kind))o.dead=true;
    Object.assign(a,{x:280,y,z:0,face:1,state:'idle',inv:0,vx:0,vy:0,meter:key==='ult'?ultCost(1,a)+10:key==='beam'?72:0,barrier:0,barrierT:0,dealt:0,dealt0:0,cineNext:0});
    Object.assign(b,{x,y,z:0,face:-1,state:'idle',inv:0,hp:650,maxHp:650,barrier:0,barrierT:0,pinUntil:0,vx:0,vy:0,rooted:0,friendBy:null});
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
    await both((name,pose)=>proof.poses.has(pose)&&proof.effects.has(name),mode,pose);
    if(key==='gale'){
     await g.evaluate(()=>devPress(DEV.solo,'right'));
     await both(()=>G.players[1].x>338&&['walk','idle'].includes(G.players[1].state));
     await g.evaluate(()=>{devRelease(DEV.solo,'right');devRelease(DEV.solo,'gale');devPress(DEV.solo,'gale');});
     await both(()=>proof.recall.some(([desk,renderX,authorityX])=>desk===280&&Math.min(Math.abs(desk-renderX),Math.abs(desk-authorityX))<19)&&proof.poses.has(1)&&proof.effects.has('read:31')&&proof.props.has(0));
    }else if(key==='vac'){
     await both(()=>G.players[0].x>=409&&proof.props.has(4));
     await h.evaluate(()=>devPress(DEV.solo,'left'));
     await both(()=>G.players[0].hp<650&&proof.effects.has('read:35'));
     await h.evaluate(()=>devRelease(DEV.solo,'left'));
    }else if(key==='ult'){
     await h.waitForFunction(()=>G.hk.some(o=>o.kind==='read'&&!o.b&&o.t>19)&&G.players[0].hardStun>G.frame+20&&G.players[1].state==='idle');
     await both(i=>G.players[0].hp<650&&proof.props.has(i)&&proof.effects.has('read:39'),tile);
    }else await both(i=>G.players[0].hp<650&&proof.props.has(i),tile);
    if(key==='root')await h.waitForFunction(()=>G.players[1].meter>=6);
    if(key==='beam')await h.waitForFunction(()=>G.players[0].pinUntil>G.frame);
   }catch(e){
    const diag=p=>p.evaluate(()=>({poses:[...proof.poses],effects:[...proof.effects],props:[...proof.props],hp:G.players.map(o=>o.hp),states:G.players.map(o=>o.state),xy:G.players.map(o=>[o.x,o.y]),phase:G.frame}));
    console.log('Pony online step failed',key,JSON.stringify(await Promise.all([h,g].map(diag))),errors);throw e;
   }
   console.log('PASS real Pony guest '+key+' plays authored poses/receipts and authoritative combat');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
