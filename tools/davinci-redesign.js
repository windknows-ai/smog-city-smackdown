/* Da Vinci exact old native traces, wire payloads and two-peer rendered skill proof. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pp=require('puppeteer-core');
const args=process.argv.slice(2),url=args[0]||'http://127.0.0.1:8765/index.html',arg=k=>args.includes(k)?args[args.indexOf(k)+1]:null;
const baseline=args.includes('--baseline'), shots=arg('--shots');
const seq={
 gale:{slot:'gale',ticks:105,asset:'wing',x:452,shot:28},
 root:{slot:'root',ticks:54,asset:'bow',x:908,x0:670,shot:10},
 rear:{slot:'vac',ticks:51,asset:'cart',x:205,shot:23},
 front:{slot:'vac',ticks:63,asset:'cart',x:369,shot:23},
 beam:{slot:'beam',ticks:56,asset:'compass',x:408,shot:20},
 ult:{slot:'ult',ticks:205,asset:'player-',x:432,shot:92},
};
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
  const p=await b.newPage(), errs=[];
  p.on('pageerror',e=>errs.push(e.message));
  await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;let seed=1081829;Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);});
  await p.setViewport({width:960,height:540});await p.goto(url,{waitUntil:'load'});
  await p.waitForFunction(()=>SPR.davinci?.naturalWidth);
  if(!baseline)await p.waitForFunction(()=>typeof DV_BATTLE!=='undefined'&&DV_BATTLE.ready());
  if(shots)fs.mkdirSync(shots,{recursive:true});
  const traces={};
  for(const pvp of [false,true])for(const [name,opt] of Object.entries(seq)){
   const r=await p.evaluate(({pvp,opt,base,name})=>{
    toTitle();startTraining('davinci',pvp);G.truck=null;G.wipe=0;G.flash=0;
    Object.assign(G.training,{collapsed:true,level:1,noCooldown:false,invincible:false,freeEnergy:false,sparring:false});
    delete CINE_PROFILE.davinci;
    const [a,b]=G.players,e=pvp?b:G.training.target,y=(GT+GB)/2;
    const place=(q,x)=>Object.assign(q,{x,y,z:0,hp:650,maxHp:650,meter:300,inv:0,face:q===a?1:-1,vx:0,vy:0,vz:0,state:q===a||q.isP?'idle':'move'});
    place(a,opt.x0||300);place(e,opt.x);ME=a;if(opt.slot==='ult')startUlt(1);else a.buf[opt.slot]=5;
    const trace=[],arts=new Set(),types=new Set(),idx=new Set();let shot=null;
    const di=ctx.drawImage;
    ctx.drawImage=function(im,...args){const s=im?.getAttribute?.('src');if(s?.startsWith('fx/davinci-')||s?.includes('banquet-fx-wide'))arts.add(s);return di.call(this,im,...args);};
    try{
     for(let i=0;i<opt.ticks;i++){
      e.x=opt.x;e.y=y;e.z=0;
      if(opt.slot==='vac'&&i===21){
       const d=name==='front'?-1:1;
       if(pvp)hitPvP(a,{by:e,dmg:22,id:'L1',chip:true},d);else hurtPlayer(a,22,d,false,'steel',e);
      }
      G.mols.length=0; // isolate each skill from randomly emitted gas pickups
      step();
      trace.push([G.frame,a.hp,a.x,a.y,a.z,a.vx,a.meter,a.state,a.t,a.cds[opt.slot],a.tankT,e.hp,e.rooted,e.stun,e.hardStun,
       ...G.hk.filter(o=>o.by===a&&['stone','bolt','tank','vitru','supper'].includes(o.kind)&&!o.fxOnly).map(o=>[o.kind,o.t,o.life,o.x,o.y,o.z,o.a])]);
      if(!base){
       for(const o of G.hk){
        if(!o.fxOnly||o.by!==a)continue;types.add(o.kind+':'+o.b+':'+o.r);
        if(o.kind==='supper')idx.add(o.r);
        const q=unpackSkillFx(packSkillFx(o));
        if(q.kind!==o.kind||q.b!==o.b||q.r!==o.r||(o.px!==undefined&&Math.abs(q.px-o.px)>.051))throw Error('Da Vinci effect encoding drift');
       }
      }
      if(i%2===0||i===opt.shot)render();
      if(!base&&i===opt.shot)shot=cv.toDataURL();
     }
    }finally{ctx.drawImage=di;}
    return {trace,arts:[...arts],types:[...types],idx:[...idx],shot};
   },{pvp,opt,base:baseline,name});
   const k=(pvp?'pvp':'pve')+'-'+name;traces[k]=r.trace;
   if(!baseline){
    assert(r.arts.some(t=>t.includes('davinci-'+opt.asset)),k+' missing native '+opt.asset+' draw: '+r.arts.join(','));
    if(name==='front')assert(r.types.includes('tank:1:0'),k+' no armour deflection');
    if(name==='rear')assert(!r.types.includes('tank:1:0'),k+' incorrectly shielded rear');
    if(name==='beam')assert(r.types.includes('vitru:1:0'),k+' missing actual pulse');
    if(name==='root')assert(r.types.some(t=>t.startsWith('bolt:0:2')),k+' missing true wall pin');
    if(name==='ult')assert(r.idx.length>=1,k+' no arriving figures');
    if(shots)fs.writeFileSync(path.join(shots,k+'.png'),Buffer.from(r.shot.split(',')[1],'base64'));
   }
  }
  assert.deepEqual(errs,[]);
  if(baseline){console.log(JSON.stringify(traces));return;}
  if(arg('--compare'))assert.deepEqual(traces,JSON.parse(fs.readFileSync(arg('--compare'),'utf8')));
  console.log('PASS '+Object.keys(traces).length+' native exact effect/position/HP traces, no visual round-trip drift and true front/rear and wall behavior');
  if(args.includes('--online'))await online(b);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function online(browser){
 const errors=[], tabs=await Promise.all([0,1].map(async()=> (await browser.createBrowserContext()).newPage())),[host,guest]=tabs;
 for(const p of tabs){
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',m=>{if(m.type()==='warn'&&m.text().includes('Cinematic artwork skipped'))errors.push(m.text());});
  await p.setViewport({width:960,height:540});await p.goto(url,{waitUntil:'load'});
  await p.waitForFunction(()=>CINE_ART.davinci&&DV_BATTLE.ready()&&SPR.davinci.naturalWidth,{timeout:10500});
  const local=await p.evaluate(()=>{
    const c=document.createElement('canvas');c.width=960;c.height=540;const g=c.getContext('2d');
    const f=(typeof CINE_F_LOCAL==='undefined'?CINE_ART:CINE_F_LOCAL).davinci;
    f({x:480,y:407,z:0,face:1},{slot:'beam',progress:.61,reducedMotion:false,shake:true},g);
    const d=g.getImageData(0,0,960,540).data;let outside=0,n=0;
    for(let y=0;y<540;y++)for(let x=0;x<960;x++)if(d[(y*960+x)*4+3]){
      if(x<300||x>660||y<242||y>486)outside++;
      n++;
    }
    return {outside,n};
  });
  assert(local.outside===0&&local.n>400&&local.n<10000,'F exceeded local arena area: '+JSON.stringify(local));
  await p.evaluate(wantShots=>{
   globalThis.__dvFilm=[];globalThis.__dvBody=[];globalThis.__dvShot={};
   function wrap(f){
    function draw(p,c,g){
     const raw=g.drawImage,assets=[];
     g.drawImage=function(im,...a){const s=im?.getAttribute?.('src');if(s?.match(/davinci|banquet-fx-wide/))assets.push(s);return raw.call(this,im,...a);};
     try{
      f(p,c,g);
      if(wantShots&&!__dvShot[c.slot]&&c.progress>.59&&c.progress<.72)__dvShot[c.slot]=g.canvas.toDataURL();
     }finally{g.drawImage=raw;__dvFilm.push({id:c.id,slot:c.slot,t:c.progress,f:G.frame,hp:G.players[0].hp,assets});}
    }
    draw.sound=f.sound;return draw;
   }
   CINE_ART.davinci=wrap(CINE_ART.davinci);
   if(typeof CINE_F_LOCAL!=='undefined'&&CINE_F_LOCAL.davinci)CINE_F_LOCAL.davinci=wrap(CINE_F_LOCAL.davinci);
   const raw=ctx.drawImage;
   ctx.drawImage=function(im,...a){
    const s=im?.getAttribute?.('src');if(s?.startsWith('fx/davinci-')&&!pvpCinematicView())__dvBody.push(s);
    return raw.call(this,im,...a);
   };
  },Boolean(shots));
 }
 await host.evaluate(()=>netHost());
 await host.waitForFunction(()=>NET.room&&NET.code,{timeout:16000});
 await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));
 await guest.waitForFunction(()=>NET.hostPeer,{timeout:16000});
 await guest.evaluate(()=>{MYLINE=['davinci'];sendLine();});
 await host.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;RULES.time=180;syncPVP();});
 await new Promise(r=>setTimeout(r,780));await host.evaluate(()=>startRoom());
 for(const p of tabs)await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='davinci',{timeout:17000});
 await host.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:8000});
 const prep=(slot,x=412,x0=299)=>host.evaluate(({slot,x,x0})=>{
  const [e,a]=G.players,y=(GT+GB)/2;G.truck=null;
  Object.assign(e,{x,y,z:0,vx:0,vy:0,vz:0,face:-1,hp:650,maxHp:650,barrier:0,inv:0,state:'idle',rooted:0,stun:0,pinUntil:0,hardStun:0});
  Object.assign(a,{x:x0,y,z:0,vx:0,vy:0,vz:0,face:1,hp:650,maxHp:650,ultCool:0,meter:slot==='ult'?ultCost(1,a):150,inv:0,state:'idle'});
  a.cds[slot]=0;
 },{slot,x,x0});
 const press=s=>guest.evaluate(s=>{devRelease(DEV.solo,s);devPress(DEV.solo,s);},s);
 for(const slot of ['beam','ult']){
  await host.waitForFunction(()=>G.frame>=(G.cineNext||0),{timeout:8500});
  await prep(slot);await press(slot);
  await Promise.all(tabs.map(async(p,i)=>{
   await p.waitForFunction(s=>__dvFilm.some(f=>f.slot===s&&f.t>.69&&f.t<.94&&f.assets.length>0),{timeout:9000},slot);
   if(shots){
    const data=await p.evaluate(s=>__dvShot[s],slot);
    if(data)fs.writeFileSync(path.join(shots,'cinema-'+slot+'-'+(i?'guest':'host')+'.png'),Buffer.from(data.split(',')[1],'base64'));
   }
  }));
  await Promise.all(tabs.map(p=>p.waitForFunction(()=>!pvpCinematicView()&&G.players[0].hp<650,{timeout:11000})));
  const frames=await Promise.all(tabs.map(p=>p.evaluate(s=>__dvFilm.filter(f=>f.slot===s&&f.assets.length),slot)));
  for(const phases of frames){
   assert.equal(new Set(phases.map(q=>q.f)).size,1,slot+' frame advanced during visual cue');
   assert(phases.every(q=>q.hp===650)&&new Set(phases.map(q=>q.t)).size>8,slot+' HP changed during cue or no cadence');
   const src=phases.flatMap(q=>q.assets).join('|');
   for(const k of slot==='beam'?['davinci-compass']:['banquet-fx-wide','davinci-player-1','davinci-player-2','davinci-player-3'])assert(src.includes(k),slot+' missing '+k);
   if(slot==='beam')assert(!src.includes('banquet-fx-wide'),'F failed local-only rule');
  }
  assert.equal(frames[0][0].id,frames[1][0].id);
  if(slot==='ult')await host.waitForFunction(()=>G.hk.every(o=>o.kind!=='supper'),{timeout:10000});
  const [hp,casts]=await host.evaluate(s=>[Number(G.players[0].hp.toFixed(1)),pst(G.players[1]).casts[s==='beam'?3:4]],slot);
  assert(hp<650&&casts===1);
  await guest.waitForFunction(hp=>G.players[0].hp===hp,{timeout:8500},hp);
  console.log('PASS live '+slot+' mutually rendered '+(slot==='beam'?'local F':'full U')+', frozen match, one original cast, synchronized HP='+hp);
 }
 for(const [slot,key,x,x0] of [['gale','wing',418,299],['root','bow',909,688],['vac','cart',378,299]]){
  await host.waitForFunction(()=>G.players[1].state==='idle',{timeout:8500});
  await guest.evaluate(()=>{__dvBody.length=0;});await prep(slot,x,x0);await press(slot);
  await guest.waitForFunction(k=>__dvBody.some(s=>s.includes('davinci-'+k)),{timeout:7500},key);
  if(slot==='root')await guest.waitForFunction(()=>G.hk.some(o=>o.kind==='bolt'&&o.r===2),{timeout:8500});
  if(slot==='vac'){
   await host.waitForFunction(()=>G.players[1].tankT>G.frame,{timeout:5500});
   await host.evaluate(()=>{const [e,p]=G.players;hitPvP(p,{by:e,dmg:22,id:'L1',chip:true},-1);});
   await guest.waitForFunction(()=>G.players[1].hp===650&&G.hk.some(o=>o.kind==='tank'&&o.b===1),{timeout:5800});
   await host.evaluate(()=>{const [e,p]=G.players;e.x=p.x-37;p.inv=0;hitPvP(p,{by:e,dmg:22,id:'L1',chip:true},1);});
   await guest.waitForFunction(()=>G.players[1].hp<650,{timeout:6500});
  }
  console.log('PASS live '+slot+' guest '+key+(slot==='vac'?' with front deflect/rear damage':slot==='root'?' with confirmed wall pin':''));
 }
 await host.waitForFunction(()=>G.frame>=(G.cineNext||0),{timeout:8500});
 await prep('ult',503,299);
 const move=host.waitForFunction(()=>{
   const o=G.hk.find(q=>q.kind==='supper'&&q.b===2&&q.r===1);
   if(!o)return false;
   devPress(DEV.solo,'down');devPress(DEV.solo,'right');devPress(DEV.solo,'dash'); // Real local movement input, not a coordinate assignment.
   return [o.x,o.y,o.t,G.players[0].hp];
 },{timeout:9000});
 const preview=guest.waitForFunction(()=>{
   const o=G.hk.find(q=>q.kind==='supper'&&q.b===2&&q.r===1);
   return o?[o.x,o.y]:false;
 },{timeout:9000});
 await press('ult');
 const [at,gAt]=await Promise.all([move,preview].map(async h=>(await h).jsonValue()));
 assert(at[3]<650,'opening first contact did not settle before the follow-up warning');
 assert(Math.abs(at[0]-gAt[0])<.051&&Math.abs(at[1]-gAt[1])<.051,'different fixed footprint on relay peers');
 try{
   for(const p of tabs)await p.waitForFunction(([x,y,age,hp])=>G.hk.some(o=>o.kind==='supper'&&o.b===3&&o.r===1&&o.t<8&&Math.abs(o.x-x)<.051&&Math.abs(o.y-y)<.051)&&Math.abs(G.players[0].hp-hp)<.11,{timeout:7000},at);
 }finally{await host.evaluate(()=>{for(const k of ['down','right','dash'])devRelease(DEV.solo,k);});}
 console.log('PASS live The Last Supper: real opponent input left the second marked patch, both peers saw its whiff and no follow-up damage');
 assert.deepEqual(errors,[]);
}
