const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv.find(s=>/^https?:/.test(s))||'http://127.0.0.1:52453/index.html', baseline=process.argv.includes('--baseline'), online=process.argv.includes('--online');
(async()=>{
 const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  const err=[],p=await b.newPage();
  tap(p,err);await p.setViewport({width:1280,height:720});await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
  await p.goto(url);await p.waitForFunction(()=>SPR.ranger?.naturalWidth);
  const stats=await p.evaluate(baseline=>{
   const r=[],fail=[],check=(ok,s)=>{if(!ok)fail.push(s);};
   const cp=typeof RANGER_VIS!=='undefined'?CINE_PROFILE.ranger:null;
   if(!baseline)check(!!cp&&typeof RANGER_VIS.body==='function','Ranger body and cinematic performers are missing');
   if(cp)delete CINE_PROFILE.ranger;
   for(const [mode,level] of [[false,1],[false,3],[true,1]])for(const [i,slot] of ['gale','root','vac','beam','ult'].entries()){
    let seed=477733;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    toTitle();startTraining('ranger',mode);Object.assign(G.training,{level,invincible:false,noCooldown:false,collapsed:true});
    const p=ME=G.players[0],e=G.training.target, ex=slot==='root'?523:435,y=(GT+GB)/2;
    Object.assign(p,{x:323,y,z:0,face:1,inv:0,meter:slot==='ult'?ultCost(1,p):190,hp:95,maxHp:140,state:'idle'});
    Object.assign(e,{x:ex,y,z:0,inv:0,hp:990,maxHp:990,vx:0,vy:0});
    const start=p.meter, hit=[],kinds={}, poses=new Set(),seen=new Set();
    let meter0,cd0,xHold=null,bark=0,root=0,damage=0; p.buf[slot]=5;
    for(let f=0;f<218;f++){
      const hp=e.hp;
      step();
      if(!baseline)poses.add(RANGER_VIS.poseKey(p));
      if(f===0){meter0=p.meter;cd0=p.cds[slot]||0;p.buf[slot]=0;}
      if(f===3)xHold=p.x;
      if(f===8&&slot==='vac'&&mode){p.inv=0;hitPvP(p,{dmg:11,id:'H',el:'steel',by:e},-1);}
      if(p.barkT>G.frame)bark++;
      if(e.rooted>0)root++;
      const dealt=Math.max(0,hp-e.hp);if(dealt>.001){damage+=dealt;hit.push([G.frame,Math.round(dealt*100)/100]);}
      for(const o of G.hk) if(o.by===p&&!seen.has(o)){
        seen.add(o);const key=o.kind+(o.r<0?'/'+o.r:'');kinds[key]=(kinds[key]||0)+1;
        if(!baseline&&o.kind==='ray'&&o.r<0){
           const q=unpackSkillFx(packSkillFx(o));check(q.kind===o.kind&&q.r===o.r&&q.by===p,slot+' existing ray protocol did not roundtrip');
        }
      }
      // Keep test distance and rows fixed, including through test-counter knockback.
      e.x=ex;e.y=y;e.vx=e.vy=0;
    }
    if(!baseline){
      check(poses.size>=2,slot+' did not play pose');
      const expected=({gale:'ray/-11',root:'lob',vac:'bark',beam:'ray',ult:'ray/-13'})[slot];
      check(!!kinds[expected],slot+' is missing '+expected);
      if(slot==='ult')check(kinds.sapling===6,'ultimate forest no longer plants six real trees');
      if(slot==='vac'&&mode)check(!!kinds['ray/-14'],'counter cannot be seen at actual target');
    }
    r.push({mode,level,slot,meter:start-meter0,cd:cd0,x:xHold,bark,root,hp:Math.round(p.hp*100)/100,damage:Math.round(damage*100)/100,hit});
   }
   if(cp){
    CINE_PROFILE.ranger=cp;
    for(const pv of [true,false])for(const slot of ['beam','ult']){
      toTitle();startTraining('ranger',pv);
      const p=G.players[0],e=G.training.target;p.meter=slot==='beam'?90:ultCost(1,p);
      const f=G.frame,m=p.meter,hp=e.hp;p.buf[slot]=5;step();const cue=pvpCinematicView();
      check(pv?cue?.slot===slot:!cue,slot+' hold in wrong mode or unavailable');
      if(cue){for(let n=0;n<Math.min(16,cue.duration-1);n++)step();
        check(G.frame===f&&p.meter===m&&e.hp===hp,slot+' ran gameplay during authored hold');}
    }
   }
   return{r,fail};
  },baseline);
  if(baseline){console.log(JSON.stringify(stats.r));return;}
  if(process.env.RANGER_BASE)assert.deepEqual(stats.r,JSON.parse(fs.readFileSync(process.env.RANGER_BASE,'utf8').trim().replace(/^\uFEFF/,'')),'Ranger baseline combat changed');
  assert.deepEqual(stats.fail,[]);
  await p.waitForFunction(()=>Object.values(RANGER_VIS.images).every(i=>i.complete&&i.naturalWidth));
  assert.deepEqual(await p.evaluate(()=>Object.entries(RANGER_VIS.images).filter(([k,i])=>{
    const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);
    return [[0,0],[i.width-1,0],[0,i.height-1],[i.width-1,i.height-1]].some(([x,y])=>g.getImageData(x,y,1,1).data[3]>15);
  }).map(([k])=>k)),[],'expected transparent sprite boundaries');
  const dir=process.env.RANGER_SHOTS;
  if(dir)fs.mkdirSync(dir,{recursive:true});
  for(const [label,slot,age] of [['vine','gale',6],['seed','root',41],['bark','vac',9],['lance','beam',17],['forest','ult',62],['cinema-f','beam',31],['cinema-u','ult',65]]){
    const diff=await p.evaluate((label,slot,age)=>{
      toTitle();startTraining('ranger',label.startsWith('cinema'));G.training.collapsed=true;
      const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
      Object.assign(p,{x:323,y,z:0,face:1,inv:0,meter:slot==='ult'?ultCost(1,p):190});Object.assign(e,{x:slot==='root'?523:435,y,z:0,inv:0});
      p.buf[slot]=5;for(let i=0;i<=age;i++)step();G.shake=0;G.flash=0;
      if(!label.startsWith('cinema')){render();return {changed:0,far:0};}
      if(slot==='beam'){
        // A separate transparent canvas measures only the skill, not animated arena pixels.
        const layer=document.createElement('canvas');layer.width=W;layer.height=H;
        const g=layer.getContext('2d'),py=p.y-(p.z||0);
        CINE_F_LOCAL.ranger(p,{slot:'beam',progress:.66},g);
        const rgba=g.getImageData(0,0,layer.width,layer.height).data;
        let changed=0,far=0;
        for(let y=0;y<layer.height;y+=2)for(let x=0;x<layer.width;x+=2){
          if(!rgba[(y*layer.width+x)*4+3])continue;
          changed++;if(x<p.x-208||x>p.x+208||y<py-184||y>py+106)far++;
        }
        render();return {changed,far};
      }
      const registry=CINE_ART,draw=registry.ranger;
      try{registry.ranger=()=>{};render();}finally{registry.ranger=draw;}
      const A=ctx.getImageData(0,0,cv.width,cv.height).data;
      render();const B=ctx.getImageData(0,0,cv.width,cv.height).data;
      let changed=0,far=0;
      for(let y=2;y<cv.height;y+=3)for(let x=2;x<cv.width;x+=3){
        const i=(y*cv.width+x)*4;if(A[i]===B[i]&&A[i+1]===B[i+1]&&A[i+2]===B[i+2])continue;
        changed++;if(x<(p.x-208)*RS-2||x>(p.x+208)*RS+2||y<(p.y-184)*RS-2||y>(p.y+106)*RS+2)far++;
      }
      return {changed,far};
    },label,slot,age);
    if(label==='cinema-f'){assert.ok(diff.changed>100,JSON.stringify(diff));assert.equal(diff.far,0);}
    if(label==='cinema-u')assert.ok(diff.changed>1500&&diff.far>500,JSON.stringify(diff));
    if(dir)await p.screenshot({path:path.join(dir,label+'.png')});
  }
  assert.deepEqual(err,[]);
  console.log('PASS original 15-case PvE I/III / PvP I test, costs/positions/damage/status/hit frames, transparent poses, seven actual Canvas states');
  if(online)await net(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
function tap(p,errors){
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.text().includes('Cinematic artwork skipped'))errors.push(m.text());});
}
async function net(b){
 const host=await(await b.createBrowserContext()).newPage(), guest=await(await b.createBrowserContext()).newPage(), errors=[];
 for(const p of [host,guest]){tap(p,errors);await p.goto(url);await p.keyboard.press('Enter');}
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:15000});
 await guest.evaluate(()=>{MYLINE=['ranger'];sendLine();});
 await host.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,850));await host.evaluate(()=>startRoom());
 for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='ranger',{timeout:16000});
 for(const [slot,id,event,cue] of [['gale','rgvine','ray/-11'],['root','rgseed','thorns'],['vac','rgbark','bark'],['beam','rglance','ray/0',true],['ult',null,'ray/-13',true]]){
   await host.waitForFunction(()=>G.frame>=(G.cineNext||0),{timeout:7500});
   await host.evaluate(slot=>{
     const [e,p]=G.players,y=(GT+GB)/2;
     Object.assign(e,{x:slot==='root'?342:415,y,z:0,face:1,hp:660,maxHp:660,state:'idle',inv:0,rooted:0,vx:0,vy:0});
     Object.assign(p,{x:540,y,z:0,face:-1,meter:slot==='ult'?ultCost(1,p):175,state:'idle',inv:0,vx:0,vy:0});
   },slot);
   await guest.evaluate(slot=>{devRelease(DEV.solo,slot);devPress(DEV.solo,slot);},slot);
   if(cue){
     for(const p of [host,guest])await p.waitForFunction(slot=>pvpCinematicView()?.slot===slot&&pvpCinematicView()?.player===1,{timeout:7000},slot);
     const f=await host.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter,pvpCinematicView().id]);
     await new Promise(r=>setTimeout(r,120));
     assert.deepEqual(await host.evaluate(()=>[G.frame,G.pvp.time,G.players[0].hp,G.players[1].meter,pvpCinematicView()?.id]),f);
     assert.equal(await guest.evaluate(()=>pvpCinematicView()?.id),f[4]);
   }
   if(id)await guest.waitForFunction(id=>G.players[1].cast===id,{timeout:7500},id);
   await guest.waitForFunction(event=>G.hk.some(o=>o.by?.cls==='ranger'&&(o.kind===event||o.kind+'/'+o.r===event)),{timeout:9000},event);
   if(slot!=='vac')await guest.waitForFunction(()=>G.players[0].hp<660,{timeout:8000});
   await new Promise(r=>setTimeout(r,350));
 }
 assert.deepEqual(errors,[]);console.log('PASS real PvP guest Q/E/R/F/U poses, exact hit objects and health, F/U same cut-in id and frozen combat');
}
