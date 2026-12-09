/* Oppenheimer: fictional starlight tech, exercised through native Canvas and real relay peers. */
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),pp=require('puppeteer-core');
const args=process.argv.slice(2),url=args[0]||'http://127.0.0.1:38849/index.html',iShots=args.indexOf('--shots'),shots=iShots<0?null:args[iShots+1];
if(shots)fs.mkdirSync(shots,{recursive:true});
const setup=({pvp=false,x=320,y=418,face=1}={})=>{
 toTitle();startTraining('oppenheimer',pvp);G.truck=null;G.wipe=0;G.flash=0;G.shake=0;
 Object.assign(G.training,{collapsed:true,level:1,noCooldown:false,invincible:false,freeEnergy:false,sparring:false});
 const a=G.players[0],e=pvp?G.players[1]:G.training.target,place=(q,X,Y)=>Object.assign(q,{x:X,y:Y,z:0,vz:0,vx:0,vy:0,face:q===a?face:-1,hp:650,maxHp:650,barrier:0,barrierT:0,meter:250,inv:0,state:q.isP?'idle':'move',rooted:0,pinUntil:0,stun:0,hardStun:0});
 place(a,x,y);place(e,x+118,y);a.ultCool=0;ME=a;a.scienceMotes=0;
 a.inp={held:{},pressed:{},releases:{}};
 return {a,e,y,place};
};
const ev=async(p,fn,arg)=>p.evaluate(({prep,test,arg})=>(0,eval)('('+test+')')((0,eval)('('+prep+')'),arg),{prep:setup.toString(),test:fn.toString(),arg});
async function main(){
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:33000,args:['--disable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try {
 const p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});
 await p.setViewport({width:960,height:540});await p.goto(url,{waitUntil:'load'});
 const q=await ev(p,setup=>{
  const rows=[];
  for(const [pvp,yOffset,turn,guard] of [[false,0,0,false],[false,-78,0,false],[false,-78,-1,false],[true,0,0,false],[true,0,0,true]]){
   const {a,e,y}=setup({pvp});e.x=a.x+241;e.y=y+yOffset;a.inp.held.up=turn<0;
   if(guard){e.state='guard';e.guard=100;e.face=-1;}
   srcRun(mkSrc(a,'gale'),()=>HK.opquark.fn(a,1));
   for(let i=0;i<34;i++)hkTick();
   rows.push([e.hp,a.scienceMotes]);
  }
  return rows;
 });
 assert(q[0][0]<650&&q[0][1]===1&&q[1][0]===650&&q[1][1]===0&&q[2][0]<650&&q[2][1]===1&&q[3][1]===1&&q[4][1]===0,
  'Q clean and direction mint one, neutral lane whiffs, blocked hit mints none, both modes: '+JSON.stringify(q));
 const e=await ev(p,setup=>{
  const {a,e}=setup();a.scienceMotes=2;e.x=a.x+174;
  HK.oporbit.fn(a,1);const d=[];
  for(let i=0;i<68;i++){const h=e.hp;hkTick();if(e.hp<h)d.push(i+1);}
  return {d,m:a.scienceMotes};
 });
 assert.deepEqual(e,{d:[35],m:3},'E same deadline, real hit and cap');
 const r=await ev(p,setup=>{
  const {a,e,y}=setup();e.x=a.x+27;HK.opveil.fn(a,1);
  const z=G.hk.find(o=>o.kind==='new-star'&&o.r===83);
  hkTick();return [a.x,a.barrier,z.x,z.y,z.life,e.pinUntil>G.frame];
 });
 assert.deepEqual(r,[210,6,320,418,129,true],'R native retreat/shield/no extra pull');
 const f=await ev(p,setup=>{
  const {a,e}=setup();a.scienceMotes=3;e.x=a.x+145;HK.opnova.fn(a,1);
  const spent=a.scienceMotes;for(let i=0;i<33;i++)hkTick();const lasts=e.hp;
  hkTick();return {spent,lasts,hp:e.hp};
 });
 assert(f.spent===0&&f.lasts===650&&f.hp<650,'F the star ledger is spent immediately, pulse still delayed');
 const u=await ev(p,setup=>{
  const out=[];
  for(const dx of [0,176,238]){
   const {a,e}=setup();e.x=a.x+150+dx;HULT.oppenheimer.tick(a,1,true);
   const hits=[];for(let i=0;i<130;i++){const hp=e.hp;hkTick();if(e.hp<hp)hits.push(i+1);}
   out.push(hits);
  }return out;
 });
 assert.deepEqual(u,[[28,70,112],[112],[]],'U preserves expanding phase timings and meaningful escape');
 assert.deepEqual(errs,[]);
 console.log('PASS native Q actual clean one-mote/whiff/blocked/aim, E original timed cells, real R/F resource and nested U reach');
 await p.waitForFunction(()=>OP_ART.ready()&&SPR.oppenheimer?.naturalWidth,{timeout:17000});
 const order=await ev(p,setup=>{
  const {a}=setup();HK.opnova.fn(a,1);for(let i=0;i<17;i++)hkTick();
  const seq=[],D=HKD['new-star'],ground=D.draw,prop=D.foreground,body=drawPlayer,hud=drawPlayerTag;
  D.draw=(...p)=>{seq.push('ground');ground(...p)};
  D.foreground=(...p)=>{seq.push('prop');prop(...p)};
  drawPlayer=(...p)=>{seq.push('body');body(...p)};drawPlayerTag=(...p)=>{seq.push('tag');hud(...p)};
  try{render();}finally{D.draw=ground;D.foreground=prop;drawPlayer=body;drawPlayerTag=hud;}
  return seq;
 });
 const k=x=>order.indexOf(x);
 assert(k('ground')>=0&&k('ground')<k('body')&&k('body')<k('prop')&&k('prop')<k('tag'),'ground/caster/foreground/tag layering '+JSON.stringify(order));
 if(shots)for(const [s,n] of [['gale',19],['root',23],['vac',21],['beam',36],['ult',103]]){
  const data=await ev(p,(setup,[s,n])=>{
   const {a,e}=setup();e.x=s==='root'?491:483;e.y=418;
   if(s==='beam')a.scienceMotes=3;
   if(s==='ult')startUlt(1);else a.buf[s]=5;
   for(let i=0;i<n;i++)step();
   G.flash=0;G.shake=0;render();return cv.toDataURL();
  },[s,n]);
  fs.writeFileSync(path.join(shots,'native-'+s+'.png'),Buffer.from(data.split(',')[1],'base64'));
 }
 if(args.includes('--online'))await online(b);
 }finally{await b.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});

async function online(b){
 const errs=[],tabs=[await (await b.createBrowserContext()).newPage(),await (await b.createBrowserContext()).newPage()],[host,guest]=tabs;
 for(const p of tabs){
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='warn'&&m.text().includes('Cinematic artwork skipped'))errs.push(m.text());});
  await p.setViewport({width:960,height:540});await p.goto(url,{waitUntil:'load'});await p.waitForFunction(()=>OP_ART.ready()&&SPR.oppenheimer?.naturalWidth,{timeout:17000});
  await p.mouse.click(949,511);await p.waitForFunction(()=>AC?.state==='running'&&SET.vol>0,{timeout:9000});
  const bounds=await p.evaluate(()=>{
   const x=375,y=415,c=document.createElement('canvas');c.width=960;c.height=540;
   const g=c.getContext('2d');CINE_F_LOCAL.oppenheimer({x,y,z:0,face:1},{slot:'beam',progress:.66},g);
   const d=g.getImageData(0,0,960,540).data;let n=0,out=0;
   for(let iy=0;iy<540;iy++)for(let ix=0;ix<960;ix++)if(d[(iy*960+ix)*4+3]){n++;if(ix<x-55||ix>x+188||iy<y-146||iy>y+24)out++;}
   return {n,out};
  });
  assert(bounds.n>1400&&bounds.n<21000&&bounds.out===0,'F used nonlocal pixels: '+JSON.stringify(bounds));
  await p.evaluate(withShots=>{
   setLang('en');
   globalThis.opProof={paint:{},phases:[],audio:[],titles:[],shots:{}};
   const R=opProof,isArt=im=>(im?.src||'').includes('/fx/oppenheimer-');
   const img=ctx.drawImage;
   ctx.drawImage=function(im,...a){
    if(isArt(im)&&!pvpCinematicView()){const s=im.src.split('/').pop();R.paint[s]=(R.paint[s]||0)+1;}
    return img.call(this,im,...a);
   };
   function attach(fn){
    function wrapped(p,c,g){
     const base=g.drawImage,rows=[];
     g.drawImage=function(im,...a){if(isArt(im))rows.push(im.src.split('/').pop());return base.call(this,im,...a);};
     try{fn(p,c,g);}finally{g.drawImage=base;}
     R.phases.push({id:c.id,slot:c.slot,u:c.progress,sim:G.frame,health:G.players[0].hp,rows});
     if(withShots&&R.shots[c.slot]===undefined&&c.progress>.64&&c.progress<.76)R.shots[c.slot]=true;
    }
    if(fn.sound)wrapped.sound=(c,p)=>{
     const oscillator=AC.createOscillator,noise=AC.createBufferSource;let count=0;
     AC.createOscillator=function(){count++;return oscillator.call(AC);};
     AC.createBufferSource=function(){count++;return noise.call(AC);};
     try{fn.sound(c,p);}finally{AC.createOscillator=oscillator;AC.createBufferSource=noise;R.audio.push([c.id,c.slot,count,AC.state]);}
    };
    return wrapped;
   }
   CINE_ART.oppenheimer=attach(CINE_ART.oppenheimer);
   CINE_F_LOCAL.oppenheimer=attach(CINE_F_LOCAL.oppenheimer);
   const txt=ctx.fillText;
   ctx.fillText=function(s,...a){
    const r=txt.call(this,s,...a),c=pvpCinematicView();
    if(c&&['Nova Pulse','BIRTH OF A STAR'].includes(s)){
     R.titles.push([c.id,s,a[0],a[1]]);
     if(R.shots[c.slot]===true)R.shots[c.slot]=cv.toDataURL();
    }
    return r;
   };
  },Boolean(shots));
 }
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:18000});
 await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>NET.hostPeer,{timeout:18000});
 await guest.evaluate(()=>{MYLINE=['oppenheimer'];sendLine();});
 await host.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;RULES.time=180;syncPVP();});
 await new Promise(r=>setTimeout(r,800));await host.evaluate(()=>startRoom());
 for(const p of tabs)await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='oppenheimer',{timeout:19000});
 await host.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:9000});
 const prep=(slot,x,dy=0,stars=0)=>host.evaluate(({slot,x,dy,stars})=>{
  const [e,p]=G.players,y=418;G.truck=null;G.hk.length=0;G.texts.length=0;G.parts.length=0;
  for(const [i,q] of [e,p].entries())Object.assign(q,{x:i?320:x,y:i?y:y+dy,z:0,vx:0,vy:0,vz:0,face:i?1:-1,hp:650,maxHp:650,barrier:0,barrierT:0,inv:0,state:'idle',t:0,rooted:0,stun:0,pinUntil:0,hardStun:0,ultCool:0,meter:slot==='ult'?ultCost(1,p):150});
  p.cds[slot]=0;p.scienceMotes=stars;
 },{slot,x,dy,stars});
 const press=(slot,dir)=>guest.evaluate(({slot,dir})=>{if(dir)devPress(DEV.solo,dir);devRelease(DEV.solo,slot);devPress(DEV.solo,slot);},{slot,dir});
 const release=dir=>guest.evaluate(dir=>devRelease(DEV.solo,dir),dir);
 const both=(predicate,arg,ms=9500)=>Promise.all(tabs.map(p=>p.waitForFunction(predicate,{timeout:ms},arg)));
 const clean=()=>Promise.all(tabs.map(p=>p.evaluate(()=>{opProof.paint={};})));
 const check=ks=>both(ks=>ks.every(k=>(opProof.paint['oppenheimer-'+k+'.webp']||0)>0),ks);
 await prep('gale',555,-70);await press('gale','up');
 try{
  await both(()=>G.players[0].hp<650&&G.hk.some(o=>o.kind==='new-motes'&&o.a===1));
  await check(['thread','journal']);
 }finally{await release('up');}
 console.log('PASS actual relay Q steered into otherwise missed lane, both draw exactly one newly gained mote');
 await host.waitForFunction(()=>G.players[1].state==='idle',{timeout:8500});await clean();
 await prep('root',492,0,2);await press('root');
 await check(['post']);await both(()=>G.players[0].hp<650&&G.hk.some(o=>o.kind==='new-motes'&&o.a===3));
 console.log('PASS actual relay E same placed staged cells, reaches exactly three-mote cap');
 await host.waitForFunction(()=>G.players[1].state==='idle',{timeout:8500});await clean();await prep('vac',346);await press('vac');
 await check(['veil','iris']);
 await both(()=>G.players[1].barrier===6&&G.players[1].x<=218&&G.hk.some(o=>o.kind==='new-star'&&o.b===3&&o.x===320));
 await host.waitForFunction(()=>pinned(G.players[0]),{timeout:8000});
 console.log('PASS actual relay R same true shield and retreat; stationary old lane briefly roots opponent');
 for(const slot of ['beam','ult']){
  await host.waitForFunction(()=>G.players[1].state==='idle'&&G.frame>=(G.cineNext||0),{timeout:10000});
  await prep(slot,473,0,slot==='beam'?3:0);
  if(slot==='beam')await both(()=>G.hk.some(o=>o.kind==='new-motes'&&o.a===3));
  await press(slot);
  await both(s=>opProof.phases.some(f=>f.slot===s&&f.u>.72&&f.u<.93&&f.rows.length),slot,12000);
  const phase=slot==='beam'?4:5;
  await both(b=>!pvpCinematicView()&&G.hk.some(o=>o.kind==='new-star'&&o.b===b&&o.t<21)&&G.players[0].hp===650,phase,12000);
  if(slot==='beam')await both(()=>G.hk.every(o=>o.kind!=='new-motes'||!o.a));
  await both(()=>G.players[0].hp<650,null,13000);
  const proof=await Promise.all(tabs.map(p=>p.evaluate(slot=>{
   const f=opProof.phases.filter(f=>f.slot===slot&&f.u<1),id=f[0].id;
   return {f,title:opProof.titles.filter(t=>t[0]===id),audio:opProof.audio.filter(t=>t[0]===id),shot:opProof.shots[slot],hp:G.players[0].hp};
  },slot)));
  for(const [i,p] of proof.entries()){
   assert(p.f.length>=8&&p.f.every(f=>f.health===650));assert.equal(new Set(p.f.map(f=>f.sim)).size,1);
   assert(p.title.some(t=>t[1]===(slot==='beam'?'Nova Pulse':'BIRTH OF A STAR')&&t[2]<120&&t[3]<105),'missing skill title');
   assert(p.audio.length===1&&p.audio[0][2]>=2&&p.audio[0][3]==='running','missing active WebAudio cue '+JSON.stringify(p.audio));
   const assets=p.f.flatMap(q=>q.rows);
   for(const k of slot==='beam'?['iris','star','mote']:['observatory','shutter','star','mote'])assert(assets.includes('oppenheimer-'+k+'.webp'),'missing '+k);
   if(slot==='beam')assert(!assets.includes('oppenheimer-observatory.webp'),'F changed camera/background');
   if(shots&&typeof p.shot==='string')fs.writeFileSync(path.join(shots,slot+'-'+(i?'guest':'host')+'.png'),Buffer.from(p.shot.split(',')[1],'base64'));
  }
  assert.equal(proof[0].f[0].id,proof[1].f[0].id);assert(Math.abs(proof[0].hp-proof[1].hp)<.061);
  console.log('PASS actual relay '+slot+' title, local/full drawing rules, timing and real audio nodes; deferred HP '+proof.map(o=>o.hp).join(' / '));
 }
 await host.waitForFunction(()=>G.players[1].state==='idle'&&G.frame>=(G.cineNext||0),{timeout:11000});
 await prep('ult',625,20);
 const decide=host.waitForFunction(()=>{
  if(G.hk.filter(o=>o.kind==='new-star'&&o.b===5).length!==3)return false;
  devRelease(DEV.solo,'right');devPress(DEV.solo,'right');return true;
 },{timeout:11000});
 await press('ult');await decide;
 try{
  await both(()=>G.hk.some(o=>o.kind==='new-star'&&o.b===5&&o.r===199&&o.t>113)&&G.players[0].x>716&&G.players[0].hp===650,null,13000);
 }finally{await host.evaluate(()=>devRelease(DEV.solo,'right'));}
 console.log('PASS actual relay opponent moved off the largest future star footprint; both peers remained 650 HP');
 assert.deepEqual(errs,[]);
}
