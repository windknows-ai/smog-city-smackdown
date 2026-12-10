const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv.find(a=>/^https?:/.test(a))||'http://127.0.0.1:52539/index.html',base=process.argv.includes('--baseline');
function tap(p,a){p.on('pageerror',e=>a.push(e.message));p.on('console',m=>{if(m.text().includes('Cinematic artwork skipped'))a.push(m.text());});}
(async()=>{
 const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try {
  const p=await b.newPage(),err=[];tap(p,err);
  await p.setViewport({width:1280,height:720});await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
  await p.goto(url);await p.waitForFunction(()=>SPR.bolt?.naturalWidth);
  const res=await p.evaluate(base=>{
   const rows=[],bad=[],ok=(c,s)=>{if(!c)bad.push(s);};
   const auth=typeof USAIN_VIS!=='undefined',profile=auth?CINE_PROFILE.bolt:null;
   if(!base&&!auth)return{rows,bad:['Bolt actual body and track kit missing']};
   if(profile)delete CINE_PROFILE.bolt;
   function start(pv,level,slot,x0=338,eu=468){
     let seed=172536;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
     toTitle();startTraining('bolt',pv);Object.assign(G.training,{level,invincible:false,noCooldown:false,collapsed:true});
     for(const k of ['left','right','gale','root','vac','beam','ult','up','down'])devRelease(DEV.solo,k);
     const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
     Object.assign(p,{x:x0,y,z:0,face:1,inv:0,meter:slot==='ult'?ultCost(1,p):190,state:'idle',hp:97,maxHp:150,spd:0,spdK:1});
     Object.assign(e,{x:eu,y,z:0,vx:0,vy:0,inv:0,hp:800,maxHp:800});
     return [p,e,y];
   }
   for(const [pv,level] of [[false,1],[false,3],[true,1]])for(const [i,slot] of ['gale','root','vac','beam','ult'].entries()){
     const eu=slot==='gale'?435:slot==='beam'?874:461;
     const [p,e,y]=start(pv,level,slot,338,eu),startMeter=p.meter,poses=new Set(),seen=new Set(),fx={},hits=[];
     let cost,cd,loc,zero=0,count=0,rp=0,dm=0;
     p.buf[slot]=5; if(slot==='gale')DEV.solo.held.gale=true;
     for(let f=0;f<195;f++){
       const hp=e.hp;step();
       if(f===0){cost=startMeter-p.meter;cd=p.cds[slot]||0;p.buf[slot]=0;}
       if(f===27)DEV.solo.held.gale=false;
       if(pv&&slot==='vac'&&f===7){e.x=p.x+46;e.inv=0;hitPvP(p,{dmg:12,id:'H',el:'steel',by:e},-1);}
       if(f===10)loc=Math.round(p.x);
       if(p.poseT>G.frame)rp++;
       if(p.u958)count=Math.max(count,p.u958.n);
       if(p.hp<97)zero=1;
       const d=Math.max(0,hp-e.hp);if(d>.001){dm+=d;hits.push([G.frame,Math.round(d*100)/100]);}
       if(auth)poses.add(USAIN_VIS.poseKey(p));
       for(const o of G.hk)if(o.by===p&&!seen.has(o)){seen.add(o);const k=o.kind+(o.r<0?'/'+o.r:'');fx[k]=(fx[k]||0)+1;}
       e.x=eu;e.y=y;e.vx=e.vy=0;
     }
     if(!base){
       ok(poses.size>=2,slot+' lacks keyframes');
       ok(!!fx[['track/-41','baton','pose','track/-46','track/-47'][i]],slot+' visuals not sourced from the real ability '+JSON.stringify(fx));
       if(pv&&slot==='vac')ok(!!fx['track/-45'],'R missing real successful counter effect');
     }
     rows.push({pv,level,slot,cost,cd,loc,count,rp,zero,total:Math.round(dm*100)/100,hits});
   }
   if(!base){
    const speed=()=>Math.round(G.players[0].spd*10)/10, press=dir=>{devRelease(DEV.solo,dir);devPress(DEV.solo,dir);devRelease(DEV.solo,dir);devPress(DEV.solo,dir);};
    {
     const [p]=start(true,1,'gale',41);
     press('right');for(let i=0;i<87;i++)step();
     const max=speed();ok(max===120&&p.spdK===1.3&&p.x<800,'straight input did not reach full speed before wall '+max+'/'+p.x);
     devPress(DEV.solo,'up');for(let i=0;i<9;i++)step();
     ok(speed()<100,'diagonal kept straight-line momentum');
     devRelease(DEV.solo,'up');for(let i=0;i<9;i++)step();ok(speed()>40,'short recovery from brake lost all momentum');
     devRelease(DEV.solo,'right');press('left');step();const sample=speed();
     ok(sample<max-18,'reverse did not lose momentum');
     p.x=40;for(let i=0;i<18;i++)step();ok(speed()<sample,'pushing at a wall built speed');
    }
    {
     let [p]=start(true,1,'gale',200);devPress(DEV.solo,'right');devPress(DEV.solo,'gale');
     for(let i=0;i<27;i++)step();devRelease(DEV.solo,'gale');
     for(let i=0;i<18;i++)step();
     ok(p.running&&p.spd>0,'charged Q did not link into sprint on held heading');
     [p]=start(true,1,'gale',200);devPress(DEV.solo,'right');p.buf.gale=5;
     for(let i=0;i<31;i++)step();
     ok(!p.running&&!p.spd,'tap Q incorrectly launched sustained sprint');
    }
    {
      const [p,e]=start(true,1,'ult',340,410);
      // Model the incomplete final leg left by a preceding use.
      p.u958={dir:1,n:1,hit:new Set()};p.buf.ult=5;
      const beforeFire=(HULT.bolt.pvpStage?.fireAt??35)-1;
      for(let i=0;i<beforeFire;i++)step();
      ok(p.x===340&&e.hp===800&&!p.u958,'previous lap leaked a pre-fire next-cast movement/hit');
    }
    CINE_PROFILE.bolt=profile;
    for(const pv of [true,false])for(const slot of ['beam','ult']){
      const [p,e]=start(pv,1,slot),m=p.meter,h=e.hp,f=G.frame;p.buf[slot]=5;step();const cue=pvpCinematicView();
      ok(pv?cue?.slot===slot:!cue,slot+' incorrect presentation mode');
      if(cue){for(let i=0;i<18;i++)step();ok(p.meter===m&&e.hp===h&&G.frame===f,slot+' advanced combat in presentation');}
    }
   }
   return{rows,bad};
  },base);
  assert.deepEqual(res.bad,[]);
  if(base){console.log(JSON.stringify(res.rows));return;}
    if(process.env.BOLT_BASE){
   const original=JSON.parse(fs.readFileSync(process.env.BOLT_BASE,'utf8').trim().replace(/^\uFEFF/,''));
   assert.deepEqual(res.rows.filter(r=>r.slot!=='ult'),original.filter(r=>r.slot!=='ult'),'Q/E/R/F baseline changed');
  }
  await p.waitForFunction(()=>[...Object.values(USAIN_VIS.images),...Object.values(USAIN_VIS.props)].every(i=>i.complete&&i.naturalWidth));
  assert.deepEqual(await p.evaluate(()=>Object.entries({...USAIN_VIS.images,...USAIN_VIS.props}).filter(([_,i])=>{
    const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);
    return [[0,0],[i.width-1,0],[0,i.height-1],[i.width-1,i.height-1]].some(([x,y])=>g.getImageData(x,y,1,1).data[3]>13);
  }).map(([n])=>n)),[]);
  const out=process.env.BOLT_SHOTS;if(out)fs.mkdirSync(out,{recursive:true});
  for(const [id,slot,age] of [['blocks','gale',9],['starter','gale',35],['baton','root',14],['counter','vac',15],['finish','beam',29],['race','ult',54],['pvpf','beam',22],['pvpu','ult',61],['stride','stride',74]]){
   const changes=await p.evaluate((id,slot,age)=>{
    toTitle();startTraining('bolt',id.startsWith('pvp'));G.training.collapsed=true;
    const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
    Object.assign(p,{x:slot==='stride'?55:slot==='beam'&&!id.startsWith('pvp')?450:332,y,z:0,face:1,meter:slot==='ult'?ultCost(1,p):190});
    Object.assign(e,{x:slot==='beam'?850:489,y,z:0,inv:0});
    const spots=[[41,178],[866,192],[435,420],[473,439],[430,400]];
    const pix=()=>spots.map(([x,y])=>[...ctx.getImageData(Math.round(x*RS),Math.round(y*RS),1,1).data]);
    G.shake=0;render();const old=pix();
    if(slot==='stride'){devRelease(DEV.solo,'right');devPress(DEV.solo,'right');devRelease(DEV.solo,'right');devPress(DEV.solo,'right');}
    else{p.buf[slot]=5;if(slot==='gale')DEV.solo.held.gale=true;}
    if(id==='race'){
      let i=0;while(i++<110&&!G.hk.some(o=>o.by===p&&o.r===-47))step();
      if(!G.hk.some(o=>o.by===p&&o.r===-47))throw Error('actual street sprint missing');
      for(let j=0;j<14;j++)step();
    }else for(let i=0;i<age;i++){step();if(i===24)devRelease(DEV.solo,'gale');}
    devRelease(DEV.solo,'right');G.shake=G.flash=0;render();
    return pix().map((a,i)=>a.reduce((n,b,j)=>n+Math.abs(b-old[i][j]),0));
   },id,slot,age);
   if(id==='pvpf')assert.deepEqual(changes.slice(0,2),[0,0],'local F changed remote backdrop pixels');
   if(id==='pvpu')assert.ok(changes[0]>70,'Ultimate race scene missing');
   if(out)await p.screenshot({path:path.join(out,id+'.png')});
  }
  assert.deepEqual(err,[]);console.log('PASS 15 baseline combat traces, straight top speed / diagonal and wall counterplay / charged-Q link, local F and full U');
  if(process.argv.includes('--online'))await net(b);
 } finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function net(b){
 const h=await(await b.createBrowserContext()).newPage(),g=await(await b.createBrowserContext()).newPage(),errors=[];
 for(const p of [h,g]){tap(p,errors);await p.goto(url);await p.keyboard.press('Enter');}
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:15000});
 await g.evaluate(()=>{MYLINE=['bolt'];sendLine();});
 await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,850));await h.evaluate(()=>startRoom());
 for(const p of [h,g])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='bolt',{timeout:16000});
 await h.evaluate(()=>{const p=G.players[1];p.x=45;p.y=(GT+GB)/2;G.players[0].y=GT+12;});
 await g.evaluate(()=>{devRelease(DEV.solo,'right');devPress(DEV.solo,'right');devRelease(DEV.solo,'right');devPress(DEV.solo,'right');});
 await g.waitForFunction(()=>G.hk.some(o=>o.kind==='track'&&o.r===-42&&o.by?.cls==='bolt'&&o.b>=45),{timeout:8200});
 await g.evaluate(()=>{devRelease(DEV.solo,'right');devRelease(DEV.solo,'gale');});
 for(const [slot,cast,evt,hits] of [['gale','btblock','track/-41',true],['root','btbaton','baton',true],['vac','btpose','pose',false],['beam','btline','track/-46',true],['ult',null,'track/-47',true]]){
   await h.waitForFunction(()=>G.frame>=(G.cineNext||0),{timeout:9000});
   await h.evaluate(slot=>{
     const [e,p]=G.players,y=(GT+GB)/2;
     const [x,z]=slot==='beam'?[755,870]:slot==='ult'?[350,340]:[350,444];
     Object.assign(e,{x:z,y,z:0,face:-1,inv:0,state:'idle',hp:667,maxHp:667,vx:0,vy:0});
     Object.assign(p,{x,y,z:0,face:1,inv:0,state:'idle',meter:slot==='ult'?ultCost(1,p):178,vx:0,vy:0});
   },slot);
   await g.evaluate(slot=>{devRelease(DEV.solo,slot);devPress(DEV.solo,slot);},slot);
   if(slot==='beam'||slot==='ult'){
      for(const p of [h,g])await p.waitForFunction(s=>pvpCinematicView()?.slot===s&&pvpCinematicView()?.player===1,{timeout:8000},slot);
      const state=await h.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter,pvpCinematicView().id]);
      await new Promise(r=>setTimeout(r,110));assert.deepEqual(await h.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter,pvpCinematicView()?.id]),state);
      assert.equal(await g.evaluate(()=>pvpCinematicView()?.id),state[4]);
      if(slot==='ult'&&process.argv.includes('--expect-anchor')){
       await h.evaluate(()=>{devPress(DEV.solo,'right');devPress(DEV.solo,'dash');devPress(DEV.solo,'jump');});
       for(const p of [h,g])await p.waitForFunction(()=>!pvpCinematicView()&&G.players[1].state==='ult'&&G.players[0].x===340&&G.players[0].z===0,{timeout:9000});
      }
   }
   if(cast)await g.waitForFunction(s=>G.players[1].cast===s,{timeout:9500},cast).catch(async err=>{
     const state=await Promise.all([h,g].map(p=>p.evaluate(()=>{const a=G.players[1];return {role:NET.role,frame:G.frame,cast:a.cast,state:a.state,cds:a.cds,kit:classOf(a).sk.map(s=>[s[0],CST.indexOf(s[0])]),x:a.x,seen:G.hk.map(o=>[o.kind,o.r]),inputs:NET.inSeq[a.peer]};})));
     throw Error(slot+' '+cast+' site input/snapshot did not produce expected cast: '+JSON.stringify(state),{cause:err});
   });
   await g.waitForFunction(k=>G.hk.some(o=>o.by?.cls==='bolt'&&(o.kind===k||o.kind+'/'+o.r===k)),{timeout:9500},evt);
   if(hits)await g.waitForFunction(()=>G.players[0].hp<667,{timeout:10000});
   if(slot==='ult') {
     // Each browser must see both health thresholds and the direction change,
     // not just the first hit followed by a visual-only return.
     for(const p of [h,g])await p.waitForFunction(()=>G.players[0].hp<640&&G.hk.some(o=>o.r===-47&&o.a===-1&&o.pts?.length),{timeout:11000});
     const health=await Promise.all([h,g].map(p=>p.evaluate(()=>G.players[0].hp)));
     assert.equal(Number(health[0].toFixed(1)),health[1],"guest HP uses one decimal in snapshots");assert.ok(Math.abs(health[0]-(667-28.1295))<.1,'online two-hit result '+health);
     if(process.argv.includes('--expect-anchor')){
      await h.waitForFunction(()=>!G.ultStage,{timeout:9000});
      for(const p of [h,g])await p.waitForFunction(()=>G.players[0].x!==340,{timeout:9000});
      await h.evaluate(()=>{for(const k of ['right','dash','jump'])devRelease(DEV.solo,k);});
     }
   }
   await new Promise(r=>setTimeout(r,430));
 }
 if(process.argv.includes('--expect-anchor')){
  await h.waitForFunction(()=>!G.ultStage&&G.frame>=(G.cineNext||0),{timeout:10000});
  await h.evaluate(()=>{
   const [e,p]=G.players,y=GT+19;
   Object.assign(e,{x:340,y:y+91,z:0,face:-1,hp:667,maxHp:667,vx:0,vy:0,vz:0,inv:0,state:'idle',stun:0,hardStun:0,brk:false});
   Object.assign(p,{x:350,y,z:0,face:1,inv:0,state:'idle',vx:0,vy:0,vz:0,ultCool:0,meter:ultCost(1,p)});
  });
  await g.evaluate(()=>{devRelease(DEV.solo,'ult');devPress(DEV.solo,'ult');});
  for(const p of [h,g])await p.waitForFunction(()=>pvpCinematicView()?.slot==='ult',{timeout:8500});
  await h.evaluate(()=>devPress(DEV.solo,'right'));
  await h.waitForFunction(()=>!G.ultStage&&!pvpCinematicView()&&G.players[1].state!=='ult',{timeout:9000});
  for(const p of [h,g])await p.waitForFunction(()=>G.players[0].hp===667&&G.players[0].x>348,{timeout:9000});
  await h.evaluate(()=>devRelease(DEV.solo,'right'));
  console.log('PASS real Bolt movement/jump/dash input during U, original two-leg damage in-range, unlocked at finish, and originally outside lane unaffected');
 }
 assert.deepEqual(errors,[]);console.log('PASS real host+guest running accumulation, five valid skills and same F/U pause events with live hits');
}
