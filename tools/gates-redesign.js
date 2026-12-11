/* Native geometry/state proof and real relay browser/Canvas/Audio proof for Gates. */
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),pp=require('puppeteer-core');
const args=process.argv.slice(2),url=args[0]||'http://127.0.0.1:38745/index.html',idx=args.indexOf('--shots'),shots=idx<0?null:args[idx+1];
if(shots)fs.mkdirSync(shots,{recursive:true});
const setup=({pvp=false,x=320,y=416,face=1}={})=>{
 toTitle();startTraining('gates',pvp);G.truck=null;G.wipe=0;G.flash=0;G.shake=0;
 Object.assign(G.training,{collapsed:true,level:1,noCooldown:false,invincible:false,freeEnergy:false,sparring:false});
 const a=G.players[0],e=pvp?G.players[1]:G.training.target,place=(p,X,Y)=>Object.assign(p,{x:X,y:Y,z:0,vz:0,vx:0,vy:0,face:p===a?face:-1,hp:650,maxHp:650,barrier:0,barrierT:0,meter:250,inv:0,state:p.isP?'idle':'move',rooted:0,pinUntil:0,stun:0,winF:-99});
 place(a,x,y);place(e,x+115,y);a.ultCool=0;ME=a;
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
  for(const [pvp,dy] of [[false,0],[false,-1],[true,1]]){
   const {a,y}=setup({pvp});a.inp.held.up=dy<0;a.inp.held.down=dy>0;HK.gtwindow.fn(a,1);
   const f=G.hk.find(o=>o.kind==='window'&&o.x>a.x);
   hkTick();rows.push([a.x,a.y,a.inv,f?.x,f?.y,f?.life]);
  }return rows;
 });
 assert.deepEqual(q,[[650,416,10,620,416,240],[650,345,10,620,345,240],[650,494,10,620,494,240]],'Q banked landing actual anchor, old horizontal/invulnerability');
 const e=await ev(p,setup=>{
  const out=[];
  for(const route of [false,true]){
   const {a,e,y,place}=setup();place(e,175,y);const rival=spawn('gob');place(rival,790,y);
   HK.gtwindow.fn(a,1);hkTick();
   a.inp.held.up=route;HK.gtbsod.fn(a,1);
   out.push([e.hp,rival.hp,e.stun,rival.stun,G.hk.find(o=>o.kind==='bsod'&&o.tg)?.px]);
  }return out;
 });
 assert(e[0][0]===650&&e[0][1]<650&&e[0][3]===180&&e[1][0]<650&&e[1][1]===650&&e[1][2]===180,'E true remote selection and neutral original targeting: '+JSON.stringify(e));
 const r=await ev(p,setup=>{
  const {a,y}=setup();const ally=mkPlayer(1,[],'solo',null,'ranger');Object.assign(ally,{x:a.x+94,y,z:0,hp:517,maxHp:650});
  G.players.push(ally);a.hp=600;HK.gtvax.fn(a,1);
  const first=[a.hp,ally.hp,ally.vaccineT-G.frame],once=useVaccine(ally),twice=useVaccine(ally);
  hkTick();return [first,once,twice,G.hk.some(o=>o.kind==='teamward'&&o.by===ally)];
 });
 assert.deepEqual(r,[[609.75,517,300],true,false,false],'R authentic old heal / single-use ally protection');
 const f=await ev(p,setup=>{
  const {a,e}=setup();HK.gtupdate.fn(a,1);
  const start=[a.meter,e.hp,e.stun];for(let i=0;i<119;i++)hkTick();const before=e.hp;
  hkTick();return [start,before,e.hp];
 });
 assert(f[0][1]===650&&f[0][2]===120&&f[1]===650&&f[2]<650,'F actual deferred 120 frames, no immediate damage');
 const u=await ev(p,setup=>{
  const out=[];
  for(const [pair,escape] of [[false,false],[true,false],[true,true]]){
   const {a,e}=setup();
   if(pair){HK.gtwindow.fn(a,1);hkTick();}
   e.x=pair?470:420;e.shield=16;e.ward=6;
   HULT.gates.tick(a,1,true);const count=G.hk.filter(o=>o.kind==='reboot').length;const hp=e.hp;
   for(let i=0;i<52;i++)hkTick();
   if(escape)e.x=880;
   const before=e.hp;for(let i=0;i<3;i++)hkTick();out.push([count,before===hp,hp-e.hp,e.shield]);
  }return out;
 });
 assert(u[0][0]===1&&u[1][0]===2&&u[0][1]&&u[1][1]&&u[0][2]===u[1][2]&&u[1][3]===0&&u[2][2]===0&&u[2][3]===16,
   'U original 54-tick native pulse, one hit across overlap and real dodge: '+JSON.stringify(u));
 assert.deepEqual(errs,[]);console.log('PASS native Q route, E linked target selection, R real one-use ward, F deferred update and U shield cleanse/deduped reset');
 await p.waitForFunction(()=>GATES_ART.ready()&&SPR.gates?.naturalWidth,{timeout:17000,polling:75});
 const order=await ev(p,setup=>{
  const {a}=setup();HK.gtwindow.fn(a,1);for(let i=0;i<12;i++)hkTick();
  const seq=[],ground=HKD.window.draw,prop=HKD.window.foreground,body=drawPlayer,hud=drawPlayerTag;
  HKD.window.draw=(...p)=>{seq.push('ground');ground(...p)};
  HKD.window.foreground=(...p)=>{seq.push('prop');prop(...p)};
  drawPlayer=(...p)=>{seq.push('body');body(...p)};drawPlayerTag=(...p)=>{seq.push('tag');hud(...p)};
  try{render();}finally{HKD.window.draw=ground;HKD.window.foreground=prop;drawPlayer=body;drawPlayerTag=hud;}
  return seq;
 });
 const k=x=>order.indexOf(x);
 assert(k('ground')>=0&&k('ground')<k('body')&&k('body')<k('prop')&&k('prop')<k('tag'),'ground/caster/foreground/name check '+JSON.stringify(order));
 if(shots)for(const [s,n] of [['gale',11],['root',20],['vac',20],['beam',53],['ult',63]]){
  const data=await ev(p,(setup,[s,n])=>{
   const {a,e}=setup();e.x=509;e.y=421;a.hp=600;
   if(s==='ult'){HK.gtwindow.fn(a,1);hkTick();startUlt(1);}else a.buf[s]=5;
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
  await p.setViewport({width:960,height:540});await p.goto(url,{waitUntil:'load'});await p.waitForFunction(()=>GATES_ART.ready()&&SPR.gates?.naturalWidth,{timeout:17000,polling:75});
  await p.mouse.click(949,511);await p.waitForFunction(()=>AC?.state==='running'&&SET.vol>0,{timeout:9000});
  const bounds=await p.evaluate(()=>{
   const x=375,y=415,c=document.createElement('canvas');c.width=960;c.height=540;
   const g=c.getContext('2d');CINE_F_LOCAL.gates({x,y,z:0,face:1},{slot:'beam',progress:.66},g);
   const d=g.getImageData(0,0,960,540).data;let n=0,out=0;
   for(let iy=0;iy<540;iy++)for(let ix=0;ix<960;ix++)if(d[(iy*960+ix)*4+3]){n++;if(ix<x-49||ix>x+155||iy<y-120||iy>y+23)out++;}
   return {n,out};
  });
  assert(bounds.n>1400&&bounds.n<21000&&bounds.out===0,'F used nonlocal pixels: '+JSON.stringify(bounds));
  await p.evaluate(withShots=>{
   setLang('en');
   globalThis.gtProof={paint:{},phases:[],audio:[],titles:[],shots:{}};
   const R=gtProof,isArt=im=>(im?.src||'').includes('/fx/gates-');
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
   CINE_ART.gates=attach(CINE_ART.gates);
   CINE_F_LOCAL.gates=attach(CINE_F_LOCAL.gates);
   const txt=ctx.fillText;
   ctx.fillText=function(s,...a){
    const r=txt.call(this,s,...a),c=pvpCinematicView();
    if(c&&['Forced Update','SYSTEM RESTART'].includes(s)){
     R.titles.push([c.id,s,a[0],a[1]]);
     if(R.shots[c.slot]===true)R.shots[c.slot]=cv.toDataURL();
    }
    return r;
   };
  },Boolean(shots));
 }
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:18000});
 await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>NET.hostPeer,{timeout:18000});
 await guest.evaluate(()=>{MYLINE=['gates'];sendLine();});
 await host.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;RULES.time=180;syncPVP();});
 await new Promise(r=>setTimeout(r,800));await host.evaluate(()=>startRoom());
 for(const p of tabs)await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='gates',{timeout:19000});
 await host.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:9000});
 const prep=(slot,x,y=416,dy=0,paired=false,keep=false)=>host.evaluate(({slot,x,y,dy,paired,keep})=>{
  const [e,p]=G.players;G.truck=null;G.texts.length=0;G.parts.length=0;
  if(!keep)G.hk.length=0;
  const py=keep?p.y:y,px=keep?p.x:320;
  for(const [i,q] of [e,p].entries())Object.assign(q,{x:i?px:x,y:i?py:y+dy,z:0,vx:0,vy:0,vz:0,face:i?1:-1,hp:i&&slot==='vac'?610:650,maxHp:650,barrier:0,inv:0,state:'idle',t:0,rooted:0,stun:0,pinUntil:0,hardStun:0,ultCool:0,meter:slot==='ult'?ultCost(1,p):150});
  p.cds[slot]=0;
  if(paired)HK.gtwindow.fn(p,1);
 },{slot,x,y,dy,paired,keep});
 const press=(slot,dir)=>guest.evaluate(({slot,dir})=>{if(dir)devPress(DEV.solo,dir);devRelease(DEV.solo,slot);devPress(DEV.solo,slot);},{slot,dir});
 const release=dir=>guest.evaluate(dir=>devRelease(DEV.solo,dir),dir);
 const both=(predicate,arg,ms=9500)=>Promise.all(tabs.map(p=>p.waitForFunction(predicate,{timeout:ms},arg)));
 const clean=()=>Promise.all(tabs.map(p=>p.evaluate(()=>{gtProof.paint={};})));
 const check=ks=>both(ks=>ks.every(k=>(gtProof.paint['gates-'+k+'.webp']||0)>0),ks);
 await prep('gale',540,416);await press('gale','up');
 try{
  await both(()=>G.hk.some(o=>o.kind==='window'&&o.b===2&&o.x===620&&o.y===345)&&G.players[1].x>=645&&G.players[1].y<=350);
  await check(['sender','receiver','cable']);
 }finally{await release('up');}
 console.log('PASS actual relay linked Q led both real windows and guest to banked receiving landing');
 await host.waitForFunction(()=>G.players[1].state==='idle',{timeout:9000});await clean();
 await prep('root',166,416,0,false,true);await press('root','up');
 try{
  await check(['crt','cable']);
  await both(()=>G.players[0].hp<650&&G.hk.some(o=>o.kind==='bsod'&&o.b===1&&o.x===620&&o.px===320));
 }finally{await release('up');}
 console.log('PASS actual relay E crashed out-of-local-range opponent from other window');
 await host.waitForFunction(()=>G.players[1].state==='idle',{timeout:9000});await clean();await prep('vac',540);await press('vac');
 await check(['cartridge']);
 await both(()=>G.players[1].hp>610&&G.hk.some(o=>o.kind==='teamward'&&o.by===G.players[1]&&o.a===0));
 await host.evaluate(()=>{const p=G.players[1];if(!useVaccine(p)||useVaccine(p))throw Error('ward state not one-use');});
 await both(()=>G.hk.every(o=>o.kind!=='teamward'));
 console.log('PASS actual relay R both see actual healing and ward marker consumed once');
 for(const [slot,x,paired] of [['beam',467,false],['ult',471,true]]){
  await host.waitForFunction(()=>G.players[1].state==='idle'&&G.frame>=(G.cineNext||0),{timeout:10000});
  await prep(slot,x,416,0,paired);await press(slot);
  await both(s=>gtProof.phases.some(f=>f.slot===s&&f.u>.72&&f.u<.93&&f.rows.length),slot,12000);
  const kind=slot==='beam'?'update':'reboot';
  await both(kind=>!pvpCinematicView()&&G.hk.some(o=>o.kind===kind&&o.t<34)&&G.players[0].hp===650,kind,12000);
  if(paired)await both(()=>G.hk.filter(o=>o.kind==='reboot').length===2);
  await both(()=>G.players[0].hp<650,null,13000);
  const proof=await Promise.all(tabs.map(p=>p.evaluate(slot=>{
   const f=gtProof.phases.filter(f=>f.slot===slot&&f.u<1),id=f[0].id;
   return {f,title:gtProof.titles.filter(t=>t[0]===id),audio:gtProof.audio.filter(t=>t[0]===id),shot:gtProof.shots[slot],hp:G.players[0].hp};
  },slot)));
  for(const [i,p] of proof.entries()){
   assert(p.f.length>=8&&p.f.every(f=>f.health===650));assert.equal(new Set(p.f.map(f=>f.sim)).size,1);
   assert(p.title.some(t=>t[1]===(slot==='beam'?'Forced Update':'SYSTEM RESTART')&&t[2]<120&&t[3]<105),'missing skill title');
   assert(p.audio.length===1&&p.audio[0][2]>=2&&p.audio[0][3]==='running','missing active WebAudio cue '+JSON.stringify(p.audio));
   const assets=p.f.flatMap(q=>q.rows);
   for(const k of slot==='beam'?['drive','disk','shards']:['workroom','sender','receiver','capsule','lever'])assert(assets.includes('gates-'+k+'.webp'),'missing '+k);
   if(slot==='beam')assert(!assets.includes('gates-workroom.webp'),'F changed camera/background');
   if(shots&&typeof p.shot==='string')fs.writeFileSync(path.join(shots,slot+'-'+(i?'guest':'host')+'.png'),Buffer.from(p.shot.split(',')[1],'base64'));
  }
  assert.equal(proof[0].f[0].id,proof[1].f[0].id);assert(Math.abs(proof[0].hp-proof[1].hp)<.061);
  console.log('PASS actual relay '+slot+' same movement hold, title, real audio nodes and deferred HP '+proof.map(o=>o.hp).join(' / '));
 }
 await host.waitForFunction(()=>G.players[1].state==='idle'&&G.frame>=(G.cineNext||0),{timeout:11000});
 await prep('ult',548,416,48,true);
 const decide=host.waitForFunction(()=>{
  if(G.hk.filter(o=>o.kind==='reboot').length!==2)return false;
  devRelease(DEV.solo,'down');devPress(DEV.solo,'down');return true;
 },{timeout:11000});
 await press('ult');await decide;
 try{
  if(process.argv.includes('--baseline-dynamic-reboot'))await both(()=>G.hk.some(o=>o.kind==='reboot'&&o.t>62)&&G.players[0].y>=494&&G.players[0].hp===650,null,12000);
  else await both(()=>G.hk.some(o=>o.kind==='reboot'&&o.t>62)&&G.players[0].y>=478&&G.players[0].hp<650,null,12000);
 }finally{await host.evaluate(()=>devRelease(DEV.solo,'down'));}
 console.log('PASS actual relay cloned move input '+(process.argv.includes('--baseline-dynamic-reboot')?'escaped both old circles before settlement':'cannot escape the cast-opening circles; defender moves after settlement'));
 assert.deepEqual(errs,[]);
}
