const assert=require('node:assert/strict'),pw=require('puppeteer-core'),fs=require('node:fs'),path=require('node:path');
const url=process.argv.find(a=>/^https?:/.test(a))||'http://127.0.0.1:52571/index.html',baseline=process.argv.includes('--baseline');
function watch(p,err){p.on('pageerror',e=>err.push(e.message));p.on('console',m=>{if(m.text().includes('Cinematic artwork skipped'))err.push(m.text());});}
(async()=>{
 const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try {
  const p=await b.newPage(),errors=[];watch(p,errors);
  await p.setViewport({width:1280,height:720});await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);
  await p.goto(url);await p.waitForFunction(()=>SPR.mozart?.naturalWidth);
  const data=await p.evaluate(base=>{
    const ready=typeof MOZART_ART!=='undefined',bad=[],rows=[],ok=(yes,t)=>{if(!yes)bad.push(t);},n=v=>Math.round(v*100)/100;
    if(!base&&!ready)return {rows,bad:['Mozart deliberate bar timing and authored skill kit are absent']};
    const profile=CINE_PROFILE.mozart;delete CINE_PROFILE.mozart;
    const slots=['gale','root','vac','beam','ult'];
    function start(pvp,level,slot){
      let seed=57314;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
      toTitle();startTraining('mozart',pvp);Object.assign(G.training,{level,invincible:false,noCooldown:false,collapsed:true});
      for(const k of ['light','heavy','left','right','up','down',...slots])devRelease(DEV.solo,k);
      const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2,x=slot==='gale'?468:515;
      Object.assign(p,{x:330,y,z:0,inv:0,face:1,meter:slot==='ult'?ultCost(1,p):178,hp:64,maxHp:150});
      Object.assign(e,{x,y,z:0,vx:0,vy:0,inv:0,hp:1200,maxHp:1200});
      return [p,e,x,y];
    }
    for(const [pvp,level] of [[false,1],[false,3],[true,1]])for(const [i,slot] of slots.entries()){
      const [p,e,x,y]=start(pvp,level,slot),startMeter=p.meter,poses=new Set(),fx=new Set(),hits=[],heals=[];
      G.frame=9;
      p.buf[slot]=5;let cd,cost,pin=0,xx=0;
      for(let f=0;f<445;f++){
         const prior=e.hp,self=p.hp;step();
         if(!f){cd=p.cds[slot]||0;cost=n(startMeter-p.meter);p.buf[slot]=0;}
         if(f===16)xx=Math.round(p.x);
         if(e.pinUntil>G.frame||e.rooted>0)pin++;
         if(prior-e.hp>.001)hits.push([G.frame,n(prior-e.hp)]);
         if(p.hp-self>.001)heals.push([G.frame,n(p.hp-self)]);
         if(ready&&MOZART_ART.poseKey(p))poses.add(MOZART_ART.poseKey(p));
         for(const o of G.hk)if(o.by===p)fx.add(o.kind+':'+o.r);
         e.x=x;e.y=y;e.vx=e.vy=0;
      }
      if(!base){ok(poses.size>0,slot+' had no authored pose');ok(fx.has(['mz-gesture:1','note:0','seren:0','chains:0','jupiter:0'][i]),slot+' missing native effect '+[...fx]);}
      rows.push({pvp,level,slot,cost,cd,xx,pin,hits,heals});
    }
    if(!base){
      function rhythm(mode){
        const [p,e,,y]=start(false,1,'ult'),x=846,heard=[],logs=[],dam=[];
        e.x=x;
        const real=SFX_TEST(),restore=real.restore;
        p.buf.ult=5;
        for(let f=0;f<630;f++){
          const o=G.hk.find(o=>o.kind==='jupiter'&&o.by===p);
          if(o){
            const age=o.t+1,phase=age%40,bar=Math.floor(age/40),eligible=bar<8;
            if(eligible){
              if(mode==='wait'&&phase===34||mode==='mixed'&&((bar%2===0&&phase===33)||(bar%2===1&&phase===19)))devPress(DEV.solo,'light');
              if(mode==='spam') {devRelease(DEV.solo,'light');devPress(DEV.solo,'light');}
              if(mode==='hold'&&age===1)devPress(DEV.solo,'light');
              if(['wait','mixed'].includes(mode)&&phase%40===37)devRelease(DEV.solo,'light');
            }
          }
          const before=e.hp;step();
          p.x=330;p.y=y;p.vx=p.vy=0;
          e.x=x;e.y=y;e.vx=e.vy=0;
          if(o&&o.t%40===39&&!logs.some(r=>r[0]===o.t)){
            logs.push([o.t,o.r]);dam.push(n(before-e.hp));
          }
        }
        heard.push(...real.calls);restore();
        return {result:logs.map(x=>x[1]),heard,dam};
      }
      function SFX_TEST(){
        const calls=[];
        // Instrument only the actual audio dispatch used by the held Canvas loop.
        const original=sfx;
        sfx=(name,...args)=>{if(name.startsWith('mz-'))calls.push(name);return original(name,...args);};
        return {calls,restore:()=>{sfx=original;}};
      }
      let normal;
      for(const [mode,want] of [['neutral',[1,1,1,1,1,1,1,1]],['wait',[2,2,2,2,2,2,2,2]],['spam',[1,1,1,1,1,1,1,1]],['hold',[1,1,1,1,1,1,1,1]],['mixed',[2,1,2,1,2,1,2,1]]]){
        const {result,heard,dam}=rhythm(mode);
        ok(JSON.stringify(result)===JSON.stringify(want),mode+' accent decisions '+result);
        if(mode==='neutral')normal=dam;
        ok(dam.length===8&&dam.every((d,i)=>Math.abs(d-normal[i]*want[i])<.03),mode+' actual tier-I pulse damage '+dam);
        ok(heard.filter(k=>k==='mz-accent').length===want.filter(v=>v===2).length,mode+' actual accent audio events differ '+heard);
        ok(heard.filter(k=>k==='mz-upbeat').length===8,mode+' metronome cues not one per bar');
      }
      function flute(retune){
        const [p,e,,y]=start(false,1,'root'),x=763;G.frame=34;e.x=x;
        p.buf.root=5;let early,whistle=0;
        for(let f=0;f<115;f++){
          if(f===11)early=p.castBeat;
          if(retune&&f===23)p.buf.vac=5;
          const hp=e.hp;step();
          if(!whistle&&hp-e.hp>.001)whistle=n(hp-e.hp);
          e.x=x;e.y=y;e.vx=e.vy=0;
        }
        return {early,later:p.castBeat,whistle};
      }
      const retained=flute(false), playedR=flute(true);
      ok(retained.early&&playedR.early&&!playedR.later&&retained.whistle>0&&retained.whistle===playedR.whistle,
        'in-flight E did not retain its own earlier beat when R was played: '+JSON.stringify([retained,playedR]));
      CINE_PROFILE.mozart=profile;
      for(const pvp of [true,false])for(const slot of ['beam','ult']){
        const [p,e]=start(pvp,1,slot),hp=e.hp,m=p.meter,f=G.frame;p.buf[slot]=5;step();
        const cue=pvpCinematicView();ok(pvp?cue?.slot===slot:!cue,slot+' wrong hold mode');
        if(cue){for(let i=0;i<14;i++)step();ok(G.frame===f&&p.meter===m&&e.hp===hp,slot+' moved gameplay during cue');}
      }
    }
    return {rows,bad};
  },baseline);
  assert.deepEqual(data.bad,[]);
  if(baseline){console.log(JSON.stringify(data.rows));return;}
  if(process.env.MOZART_BASE)assert.deepEqual(data.rows,JSON.parse(fs.readFileSync(process.env.MOZART_BASE,'utf8').trim().replace(/^\uFEFF/,'')),'neutral game kit balance changed');
  await p.waitForFunction(()=>Object.values(MOZART_ART.images).every(i=>i.complete&&i.naturalWidth));
  await visuals(p);
  await audio(p);
  assert.deepEqual(errors,[]);
  console.log('PASS 15 preserved neutral traces, deliberate eight-bar accents, repeat/hold rejection, correct emitted audio cues and PvP-only hold');
  if(process.argv.includes('--online'))await network(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function audio(p){
 await p.keyboard.press('Enter');
 const samples=await p.evaluate(async()=>{
  await AC.resume();
  const g=AC.createAnalyser(),sample=new Float32Array(g.fftSize),silent=AC.createGain();
  silent.gain.value=0;master.connect(g);g.connect(silent).connect(AC.destination);
  await new Promise(r=>setTimeout(r,180));resetSfx();
  const names=['mz-foot','mz-flute','mz-violin','mz-folio','mz-final','mz-upbeat','mz-accent','localF','ultimate'];
  const peak=[];
  for(const name of names){
   if(name==='localF'||name==='ultimate')MOZART_ART.cinema.sound({slot:name==='localF'?'beam':'ult'});
   else sfx(name);
   let loud=0;
   for(let i=0;i<6;i++){
    await new Promise(r=>setTimeout(r,28));g.getFloatTimeDomainData(sample);
    loud=Math.max(loud,...sample.map(Math.abs));
   }
   peak.push([name,loud]);
   await new Promise(r=>setTimeout(r,410));
  }
  master.disconnect(g);g.disconnect();silent.disconnect();
  return peak;
 });
 assert.ok(samples.every(([,peak])=>peak>.0005),'no headless WebAudio signal for '+JSON.stringify(samples));
}
async function visuals(p){
 const folder=process.env.MOZART_SHOTS;if(folder)fs.mkdirSync(folder,{recursive:true});
 const cases=[
    ['q-up','gale',9],['q-hit','gale',19],['e-flute','root',14],['e-flight','root',32],['r-bow','vac',10],
    ['f-preview','beam',23],['f-lock','beam',49],['f-finale','beam',118],
    ['u-cinema','ult',57],['u-before','ult',0],['u-neutral','ult',0],['u-accent','ult',0]
 ];
 for(const [id,slot,age] of cases){
  const row=await p.evaluate((id,slot,age)=>{
    const pvp=id==='f-preview'||id==='u-cinema';
    toTitle();startTraining('mozart',pvp);Object.assign(G.training,{collapsed:true,invincible:false,noCooldown:false});
    const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
    Object.assign(p,{x:340,y,z:0,face:1,meter:slot==='ult'?ultCost(1,p):176,hp:65,maxHp:150});
    Object.assign(e,{x:555,y,z:0,vx:0,vy:0,inv:0,hp:900,maxHp:900});
    for(const k of ['left','right','light','heavy','gale','root','vac','beam','ult'])devRelease(DEV.solo,k);
    const points=[[39,179],[866,197],[513,375],[400,330],[612,350]];
    function pix(){return points.map(([x,y])=>[...ctx.getImageData(Math.round(x*RS),Math.round(y*RS),1,1).data]);}
    G.shake=G.flash=0;render();const old=pix();p.buf[slot]=5;
    if(age)for(let i=0;i<age;i++)step();
    else {
      const find=()=>G.hk.find(o=>o.kind==='jupiter'&&o.by===p);
      for(let i=0;i<180&&(!find()||find().t<(id==='u-before'?33:35));i++)step();
      if(id==='u-accent')devPress(DEV.solo,'light');
      if(id!=='u-before')for(let i=0;i<17&&(find()?.t||0)<40;i++)step();
      devRelease(DEV.solo,'light');
    }
    G.shake=G.flash=0;render();
    const objs=G.hk.filter(o=>o.by===p).map(o=>[o.kind,o.r,o.b,o.t]);
    return {changes:pix().map((v,i)=>v.reduce((s,x,j)=>s+Math.abs(x-old[i][j]),0)),objs,lock:G.hk.some(o=>o.kind==='chains'&&o.tgs?.includes(e)),cue:pvpCinematicView()?.slot};
  },id,slot,age);
  if(id==='f-preview'){assert.equal(row.cue,'beam');assert.deepEqual(row.changes.slice(0,2),[0,0],'local F changed distant pixels');}
  if(id==='u-cinema'){assert.equal(row.cue,'ult');assert.ok(row.changes[0]>70,'authored full U cut missing');}
  if(id==='f-lock')assert.ok(row.lock,'no actual F mark on its registered target');
  if(id==='f-finale')assert.ok(row.objs.some(o=>o[0]==='mz-gesture'&&o[1]===3),'F real event absent');
  if(id==='q-hit')assert.ok(row.objs.some(o=>o[0]==='mz-gesture'&&o[1]===1),'Q real floor prop absent');
  if(id==='u-neutral'||id==='u-accent')assert.ok(row.objs.some(o=>o[0]==='jupiter'&&o[1]===(id==='u-accent'?2:1)),id+' actual scored beat absent');
  if(folder)await p.screenshot({path:path.join(folder,id+'.png')});
 }
}
async function network(b){
 const h=await(await b.createBrowserContext()).newPage(),g=await(await b.createBrowserContext()).newPage(),errors=[];
 for(const p of [h,g]){watch(p,errors);await p.goto(url);await p.keyboard.press('Enter');}
 await h.evaluate(()=>netHost());await h.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 await g.evaluate(code=>netJoin(code),await h.evaluate(()=>NET.code));await g.waitForFunction(()=>NET.hostPeer,{timeout:15000});
 await g.evaluate(()=>{MYLINE=['mozart'];sendLine();});
 await h.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,850));await h.evaluate(()=>startRoom());
 for(const p of [h,g])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='mozart',{timeout:16000});
 for(const [slot,cast,evt,x,hits] of [
  ['gale','mzrondo','mz-gesture',490,true],['root','mzflute','note',482,true],['vac','mzserenade','seren',470,false],
  ['beam','mzrequiem','chains',450,true],['ult',null,'jupiter',542,true]
 ]){
  await h.waitForFunction(()=>G.frame>=(G.cineNext||0)&&!['ult','cast'].includes(G.players[1].state),{timeout:9000});
  await h.evaluate((slot,x)=>{
   const [e,p]=G.players,y=(GT+GB)/2;
   Object.assign(e,{x,y,z:0,face:-1,inv:0,state:'idle',hp:666,maxHp:666,vx:0,vy:0,hardStun:0,stun:0,ncombo:0});
   Object.assign(p,{x:330,y,z:0,face:1,inv:0,state:'idle',hp:65,maxHp:150,meter:slot==='ult'?ultCost(1,p):178,vx:0,vy:0});
  },slot,x);
  await g.evaluate(slot=>{for(const k of ['gale','root','vac','beam','ult','light','heavy'])devRelease(DEV.solo,k);devPress(DEV.solo,slot);},slot);
  if(slot==='beam'||slot==='ult'){
    for(const p of [h,g])await p.waitForFunction(s=>pvpCinematicView()?.slot===s&&pvpCinematicView()?.player===1,{timeout:8000},slot);
    const stamp=await h.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter,pvpCinematicView().id]);
    await new Promise(r=>setTimeout(r,106));
    assert.deepEqual(await h.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter,pvpCinematicView()?.id]),stamp);
    assert.equal(await g.evaluate(()=>pvpCinematicView()?.id),stamp[4]);
  }
  if(cast)await g.waitForFunction(s=>G.players[1].cast===s,{timeout:9500},cast).catch(err=>{throw Error(slot+' guest body cast absent',{cause:err});});
  await g.waitForFunction(k=>G.hk.some(o=>o.by?.cls==='mozart'&&o.kind===k),{timeout:9500},evt).catch(err=>{throw Error(slot+' guest battle event absent',{cause:err});});
  if(hits)await g.waitForFunction(()=>G.players[0].hp<666,{timeout:10000}).catch(err=>{throw Error(slot+' damage absent',{cause:err});});
  if(slot==='ult'){
   let synchronised=false;
   for(let bar=1;bar<7&&!synchronised;bar++){
    // Press from the live player's display, inside the real input window,
    // rather than relying on network/CDP lag to carry an early press forward.
    const observation=await g.waitForFunction(n=>{
      const o=G.hk.find(r=>r.kind==='jupiter'&&r.by===G.players[1]);
      if(!o||o.b!==0||Math.floor(o.t/40)!==n||o.t%40<32||o.t%40>35)return false;
      devRelease(DEV.solo,'light');devPress(DEV.solo,'light');return o.t;
    },{timeout:3100},bar).then(handle=>handle.jsonValue(),()=>null);
    if(observation===null)continue;
    synchronised=await g.waitForFunction(n=>G.hk.some(o=>o.kind==='jupiter'&&o.by===G.players[1]&&Math.floor(o.t/40)===n&&o.b===2),{timeout:560},bar).then(()=>true,()=>false);
   }
   assert.ok(synchronised,'no accepted accent from remote player reached a real host/guest score');
  }
  await new Promise(r=>setTimeout(r,420));
 }
 assert.deepEqual(errors,[]);
 console.log('PASS both real browsers, authored casts all five slots, F/U synchronized frozen frames and live damage, guest accent replicated');
}
