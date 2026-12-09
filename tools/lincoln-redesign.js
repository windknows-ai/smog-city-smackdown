/* Lincoln exact skill trace and actual rendered art regression. */
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), pp=require('puppeteer-core');
const args=process.argv.slice(2), url=args[0]||'http://127.0.0.1:8765/index.html';
const arg=k=>args.includes(k)?args[args.indexOf(k)+1]:null, baseline=args.includes('--baseline');
const slots={gale:34,root:62,vac:46,beam:55,ult:110};
(async()=>{
  const browser=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
  try{
    const p=await browser.newPage(), errs=[];
    p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='warn'&&m.text().includes('Cinematic artwork skipped'))errs.push(m.text());});
    await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;let seed=134789;Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);});
    await p.setViewport({width:960,height:540});
    await p.goto(url,{waitUntil:'load'});
    await p.waitForFunction(()=>SPR.lincoln?.naturalWidth);
    if(!baseline)await p.waitForFunction(()=>typeof LINCOLN_BATTLE!=='undefined'&&LINCOLN_BATTLE.ready(),{timeout:8000});
    if(arg('--shots'))fs.mkdirSync(arg('--shots'),{recursive:true});
    const out={};
    for(const mode of ['pve','pvp'])for(const [slot,ticks] of Object.entries(slots)){
      const r=await p.evaluate(({mode,slot,ticks,base})=>{
        toTitle();const pvp=mode==='pvp';startTraining('lincoln',pvp);G.truck=null;
        Object.assign(G.training,{collapsed:true,level:1,noCooldown:false,invincible:false,freeEnergy:false,sparring:false});
        delete CINE_PROFILE.lincoln; // Measure the same native combat frames with and without art.
        const [a,b]=G.players, e=pvp?b:G.training.target, yy=(GT+GB)/2;
        const x1=slot==='gale'?520:slot==='beam'?396:410;
        const place=(q,x)=>Object.assign(q,{x,y:yy,z:0,vx:0,vy:0,vz:0,state:q.isP?'idle':'move',face:x===260?1:-1,hp:650,maxHp:650,meter:300,inv:0});
        place(a,260);place(e,x1);ME=a;G.wipe=0;G.flash=0;
        if(slot==='ult')startUlt(1);else a.buf[slot]=5;
        const trace=[], sources=new Set(), events=new Set(), before=e.hp;let shot=null;
        const orig=ctx.drawImage;
        ctx.drawImage=function(im,...v){const src=im?.getAttribute?.('src')||'';if(src.includes('lincoln'))sources.add(src);return orig.call(this,im,...v);};
        try{
          const ticksToShot={gale:12,root:21,vac:20,beam:19,ult:76};
          for(let i=0;i<ticks;i++){
            e.x=x1;e.y=yy;e.z=0;
            if(slot==='vac'&&(i===17||i===31)){
              const by=i===17?e:null; // Real attacker first, hazard with no counter source second.
              if(pvp)hitPvP(a,{by,dmg:20,id:'L1',chip:true},-1);
              else hurtPlayer(a,20,-1,false,'steel',by);
            }
            step();
            trace.push([G.frame,a.x,a.y,a.z,a.hp,a.meter,a.honestT,a.unionT,a.speechT,a.cds[slot],a.state,a.t,e.hp,e.stun,e.pinUntil,e.unionT]);
            for(const o of G.hk.filter(o=>o.kind==='lincoln-detail')){
              events.add(o.a);
              if(!base){
                const q=unpackSkillFx(packSkillFx(o));
                if(q.kind!==o.kind||q.a!==o.a||Math.abs(q.x-o.x)>.051||(o.px!==undefined&&Math.abs(q.px-o.px)>.051))throw Error('Lincoln visual event snapshot drift '+o.a);
              }
            }
            if(i%2===0||i===ticksToShot[slot])render();
            if(i===ticksToShot[slot])shot=cv.toDataURL();
          }
        }finally{ctx.drawImage=orig;}
        return {trace,sources:[...sources],events:[...events],shot,before,after:e.hp};
      },{mode,slot,ticks,base:baseline});
      out[mode+'-'+slot]=r.trace;
      if(!baseline){
        assert(r.sources.some(s=>s.includes('fx/lincoln-')),mode+' '+slot+' no Lincoln performance art');
        const required={gale:[1,2],root:[3],vac:[4,5],beam:[6],ult:[]}[slot];
        for(const n of required)assert(r.events.includes(n),mode+' '+slot+' missing event '+n);
        if(arg('--shots')&&r.shot)fs.writeFileSync(path.join(arg('--shots'),mode+'-'+slot+'.png'),Buffer.from(r.shot.split(',')[1],'base64'));
      }
    }
    assert.deepEqual(errs,[]);
    if(baseline){console.log(JSON.stringify(out));return;}
    if(arg('--compare'))assert.deepEqual(out,JSON.parse(fs.readFileSync(arg('--compare'),'utf8')));
    console.log('PASS 10 native PvE/PvP skill sequences, health, counters, movement, meter, cooldown, state traces, and Lincoln visual events');
    await checkNativeUnion(p);
    console.log('PASS one source-to-recipient Union hit and draw event in multi-foe PvE');
    if(args.includes('--online'))await checkCinema(browser);
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function checkNativeUnion(p){
  const r=await p.evaluate(()=>{
    toTitle();startTraining('lincoln',false);const a=G.players[0],e=G.training.target,b=mkEnemy('gob',1);
    G.enemies.push(b);const y=(GT+GB)/2;
    for(const [i,q] of [a,e,b].entries())Object.assign(q,{x:270+i*103,y,z:0,vx:0,vy:0,face:1,hp:650,maxHp:650});
    HULT.lincoln.tick(a,1,true);
    const before=b.hp,hpA=e.hp,count=G.hk.filter(x=>x.kind==='lincoln-detail'&&x.a===7).length;
    hkHit(a,e,{dmg:14,el:'steel'},1);
    const cue=G.hk.filter(x=>x.kind==='lincoln-detail'&&x.a===7).at(-1);
    return {linked:!!cue,tagged:e.unionT>G.frame&&b.unionT>G.frame,target:Number(b.hp.toFixed(3)),
      hit:e.hp<hpA,before,once:G.hk.filter(x=>x.kind==='lincoln-detail'&&x.a===7).length-count,
      placed:cue&&cue.x===e.x&&cue.px===b.x};
  });
  assert(r.linked&&r.tagged&&r.hit&&r.target<r.before&&r.once===1&&r.placed,JSON.stringify(r));
}
async function checkCinema(browser){
 const errors=[], tabs=await Promise.all([0,1].map(async ()=> (await browser.createBrowserContext()).newPage())),[host,guest]=tabs;
 for(const p of tabs){
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(m.type()==='warn'&&m.text().includes('Cinematic artwork skipped'))errors.push(m.text());});
   await p.setViewport({width:960,height:540});
   await p.goto(url,{waitUntil:'load'});
   await p.waitForFunction(()=>CINE_ART.lincoln&&LINCOLN_BATTLE.ready()&&SPR.lincoln.naturalWidth,{timeout:10000});
   await p.evaluate(()=>{
     globalThis.__lnFilm=[];globalThis.__lnNative=[];
     const art=CINE_ART.lincoln;
     function trace(callback,p,c,g){
       const draw=g.drawImage, artCalled=[];
       g.drawImage=function(im,...a){const src=im?.getAttribute?.('src');if(src?.includes('lincoln'))artCalled.push(src);return draw.call(this,im,...a);};
       try{callback(p,c,g);}finally{g.drawImage=draw;__lnFilm.push({slot:c.slot,id:c.id,t:c.progress,f:G.frame,hp:G.players[0].hp,art:artCalled});}
     }
     const ult=(p,c,g)=>trace(art,p,c,g);
     ult.sound=art.sound;CINE_ART.lincoln=ult;
     const local=CINE_F_LOCAL.lincoln;
     CINE_F_LOCAL.lincoln=(p,c,g)=>trace(local,p,c,g);
     const draw=ctx.drawImage;
     ctx.drawImage=function(im,...a){const src=im?.getAttribute?.('src');if(src?.includes('fx/lincoln-')&&!pvpCinematicView())__lnNative.push(src);return draw.call(this,im,...a);};
   });
 }
 await host.evaluate(()=>netHost());
 await host.waitForFunction(()=>!!NET.room&&!!NET.code,{timeout:15000});
 await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));
 await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:15000});
 await guest.evaluate(()=>{MYLINE=['lincoln'];sendLine();});
 await host.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;RULES.time=180;syncPVP();});
 await new Promise(r=>setTimeout(r,750));await host.evaluate(()=>startRoom());
 for(const p of tabs)await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='lincoln',{timeout:16000});
 await host.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:6000});
 const place=slot=>host.evaluate(slot=>{
   const [e,a]=G.players,y=(GT+GB)/2;
   G.truck=null;
   Object.assign(e,{x:slot==='gale'?575:slot==='beam'?440:427,y,z:0,vx:0,vz:0,face:-1,hp:650,maxHp:650,barrier:0,inv:0,state:'idle',rooted:0,stun:0,pinUntil:0,hardStun:0});
   Object.assign(a,{x:315,y,z:0,vx:0,vz:0,face:1,hp:650,maxHp:650,ultCool:0,meter:slot==='ult'?ultCost(1,a):150,inv:0,state:'idle'});
 },slot);
 const press=slot=>guest.evaluate(slot=>{devRelease(DEV.solo,slot);devPress(DEV.solo,slot);},slot);
 for(const slot of ['beam','ult']){
   await host.waitForFunction(()=>G.frame>=(G.cineNext||0),{timeout:9000});
   await place(slot);await press(slot);
   await Promise.all(tabs.map(async(p,i)=>{
     await p.waitForFunction(s=>__lnFilm.some(c=>c.slot===s&&c.t>.56&&c.t<.91&&c.art.length),{timeout:7000},slot);
     if(arg('--shots'))await p.screenshot({path:path.join(arg('--shots'),'cinema-'+slot+'-'+(i?'guest':'host')+'.png')});
   }));
   await Promise.all(tabs.map(p=>p.waitForFunction(()=>G.players[0].hp<650&&!pvpCinematicView(),{timeout:10000})));
   const seen=await Promise.all(tabs.map(p=>p.evaluate(s=>__lnFilm.filter(c=>c.slot===s&&c.art.length),slot)));
   for(const frames of seen){
     assert.equal(new Set(frames.map(v=>v.f)).size,1,slot+' game frame advanced during art');
     assert(frames.every(r=>r.hp===650),slot+' HP moved during art');
     assert(new Set(frames.map(q=>q.t)).size>=8);
     const ds=frames.flatMap(c=>c.art).join('|');
     for(const expected of slot==='beam'?['lincoln-rail','lincoln-axe']:['lincoln-pennant','spr/lincoln','lincoln-scroll'])assert(ds.includes(expected),slot+' missing '+expected);
   }
   assert.equal(seen[0][0].id,seen[1][0].id);
   const stats=await host.evaluate(slot=>[Number(G.players[0].hp.toFixed(1)),pst(G.players[1]).casts[slot==='beam'?3:4]],slot);
   assert(stats[0]<650&&stats[1]===1);
   await guest.waitForFunction(hp=>G.players[0].hp===hp,{timeout:6500},stats[0]);
   console.log('PASS online '+slot+' same canvas cue/HP frozen, one cast, final synchronized HP '+stats[0]);
 }
 for(const [slot,key] of [['gale','stride'],['root','scroll'],['vac','brace']]){
   await host.waitForFunction(()=>G.players[1].state==='idle',{timeout:9000});
   await guest.evaluate(()=>{__lnNative.length=0;});
   await place(slot);await press(slot);
   await guest.waitForFunction(k=>__lnNative.some(s=>s.includes('lincoln-'+k)),{timeout:7000},key);
   if(slot==='gale'){
     await guest.waitForFunction(()=>G.players[1].state==='idle',{timeout:6500});
     assert.equal(await guest.evaluate(()=>LINCOLN_BATTLE.pose(G.players[1])),false,'guest still painted old Q stance after confirmed idle');
   }
   if(slot==='vac'){
     await host.waitForFunction(()=>G.players[1].honestT>G.frame,{timeout:4000});
     await host.evaluate(()=>{const [e,l]=G.players;hitPvP(l,{by:e,dmg:20,id:'L1',chip:true},-1);});
     await guest.waitForFunction(()=>G.players[0].hp<650&&G.players[1].hp===650,{timeout:6500});
     assert.equal(await host.evaluate(()=>G.players[1].hp),650);
   }
   console.log('PASS online '+slot+' guest observed native '+key+' art');
 }
 assert.deepEqual(errors,[]);
}
