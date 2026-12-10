const assert=require('node:assert/strict'),pp=require('puppeteer-core'),fs=require('fs'),path=require('path');
const args=process.argv.slice(2),url=args[0]||'http://127.0.0.1:38650/index.html',opt=k=>args.includes(k)?args[args.indexOf(k)+1]:null,shots=opt('--shots');
if(shots)fs.mkdirSync(shots,{recursive:true});
const setup=({pvp=false,x=333,y=414,face=1}={})=>{
 toTitle();startTraining('vangogh',pvp);G.truck=null;G.wipe=0;G.flash=0;G.shake=0;
 Object.assign(G.training,{collapsed:true,level:1,noCooldown:false,invincible:false,freeEnergy:false,sparring:false});
 const a=G.players[0],e=pvp?G.players[1]:G.training.target,place=(p,X,Y)=>Object.assign(p,{x:X,y:Y,z:0,vz:0,vx:0,vy:0,face:p===a?face:-1,hp:650,maxHp:650,barrier:0,meter:250,inv:0,state:p.isP?'idle':'move',rooted:0,pinUntil:0});
 place(a,x,y);place(e,x+175,y);a.ultCool=0;ME=a;
 a.inp={held:{},pressed:{},releases:{}};
 return {a,e,y};
};
const ev=async(p,fn,props)=>p.evaluate(({prep,test,props})=>(0,eval)('('+test+')')((0,eval)('('+prep+')'),props),{prep:setup.toString(),test:fn.toString(),props});
async function main(){
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:30000,args:['--disable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try {
 const p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});
 await p.setViewport({width:960,height:540});await p.goto(url,{waitUntil:'load'});
 const fly=await ev(p,setup=>{
   const rows=[];
   for(const pvp of [false,true])for(const dy of [-1,0,1]){
     const {a,e,y}=setup({pvp});
     a.inp.held.up=dy<0;a.inp.held.down=dy>0;
     e.x=555;e.y=y+dy*50;
     HK.vgcrows.fn(a,1);
     const fx=G.hk.find(o=>o.kind==='crows');
     rows.push([a.x,a.y,a.inv,e.hp,fx?.a,fx?.py]);
   }return rows;
 });
 for(const [i,o] of fly.entries()){
   assert(o[0]===593&&o[2]===24&&o[3]<650&&o[0]===o[4]&&o[1]===o[5],
     'Q must hit the flown strip and send true landing anchor: '+JSON.stringify(fly));
   assert(Math.sign(o[1]-414)===i%3-1,'Q directional choice missing: '+JSON.stringify(fly));
 }
 const plant=await ev(p,setup=>{
   const approach=[];
   for(const [dx,dy] of [[-90,0],[125,83],[125,0]]){
     const {a,e,y}=setup();
     e.x=a.x+70+dx;e.y=y+dy;e.vx=0;
     HK.vgsun.fn(a,1);let fired=0;for(let i=0;i<30;i++){
       hkTick();if(G.hk.some(o=>o.kind==='seed'&&o.b===0))fired++;
     }approach.push([fired,e.hp]);
   }
   return approach;
 });
 assert(plant[0][0]===0&&plant[1][0]===0&&plant[2][0]>=1&&plant[2][1]<650,'E actual planted lane must reject back/flank: '+JSON.stringify(plant));
 const bed=await ev(p,setup=>{
  const {a,e,y}=setup();a.hp=610;a.inp.held.up=true;
  sigOf(a).hit(a,{x:a.x+185,y:y-38},{id:'L1'},4,false);
  HK.vgnight.fn(a,1);
  const o=G.hk.find(o=>o.kind==='night'&&!o.b);
  const ally=mkPlayer(1,[],'solo',null,'ranger');Object.assign(ally,{x:o?.x||0,y:o?.y||0,z:0,hp:500,maxHp:650});
  G.players.push(ally);for(let i=0;i<40;i++)hkTick();
  return [o?.x,o?.y,ally.hp,a.hp];
 });
 assert.deepEqual(bed,[518,376,501.3,610],'R not hung on owned brush mark, or healed outside: '+JSON.stringify(bed));
 const vortex=await ev(p,setup=>{
   const one=[];
   for(const dx of [0,150,242]){
     const {a,e}=setup();e.x=a.x+180+dx;e.y=a.y;
     HK.vgvortex.fn(a,1);
     const initial=e.x;for(let i=0;i<42;i++)hkTick();
     one.push([initial-e.x,e.hp,G.hk.find(o=>o.kind==='vortex'&&!o.b)?.r]);
   }return one;
 });
 assert(vortex[0][1]<650&&vortex[1][0]>30&&vortex[2][0]===0&&vortex[2][1]===650&&vortex.every(o=>o[2]===220),
   'F actual core/pull/exterior mismatch: '+JSON.stringify(vortex));
 const ribbon=await ev(p,setup=>{
   const output=[];
   for(const [pvp,off] of [[false,0],[false,90],[true,0],[true,90]]){
    const {a,e,y}=setup({pvp});
    e.x=a.x+235;e.y=y+off;
    delete CINE_PROFILE.vangogh;startUlt(1);
    for(let i=0;i<130;i++){e.x=a.x+235;e.y=y+off;e.vx=0;e.vy=0;step();}
    output.push([e.hp,a.hp]);
   }return output;
 });
 assert(ribbon[0][0]<650&&ribbon[1][0]===650&&ribbon[2][0]<650&&ribbon[3][0]===650,'U actual curved corridor must settle only its applicable footprint: '+JSON.stringify(ribbon));
 assert.deepEqual(errs,[]);
 console.log('PASS native Q diagonal flight/range sync, E planted forward lane and seed hits, R remote composition, F exact core/pull/fringe, U live directional corridor in PvE/PvP');
 await p.waitForFunction(()=>VG_ART.ready()&&SPR.vangogh?.naturalWidth,{timeout:17000});
 const order=await ev(p,setup=>{
  const {a,e}=setup();HK.vgvortex.fn(a,1);for(let i=0;i<16;i++)hkTick();
  const seq=[],floor=HKD.vortex.draw,prop=HKD.vortex.foreground,actor=drawPlayer,tag=drawPlayerTag;
  HKD.vortex.draw=o=>{seq.push('guide');floor(o);};
  HKD.vortex.foreground=o=>{seq.push('paint');prop(o);};
  drawPlayer=(...a)=>{seq.push('actor');actor(...a);};
  drawPlayerTag=(...a)=>{seq.push('tag');tag(...a);};
  try{render();}finally{HKD.vortex.draw=floor;HKD.vortex.foreground=prop;drawPlayer=actor;drawPlayerTag=tag;}
  return seq;
 });
 const i=k=>order.indexOf(k);
 assert(i('guide')>=0&&i('guide')<i('actor')&&i('actor')<i('paint')&&i('paint')<i('tag'),'arena guide/actor/foreground/tag stack: '+JSON.stringify(order));
 if(shots)for(const [slot,n] of [['gale',9],['root',43],['vac',29],['beam',48],['ult',58]]){
  const shot=await ev(p,(setup,[slot,n])=>{
   const {a,e}=setup({x:321,y:416});
   a.hp=598;e.x=529;e.y=409;
   if(slot==='ult')startUlt(1);else a.buf[slot]=5;
   for(let i=0;i<n;i++)step();
   G.flash=0;G.shake=0;render();return cv.toDataURL();
  },[slot,n]);
  fs.writeFileSync(path.join(shots,'native-'+slot+'.png'),Buffer.from(shot.split(',')[1],'base64'));
 }
 if(args.includes('--online'))await online(b);
 }finally{await b.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});

async function online(b){
 const errs=[],tabs=[await (await b.createBrowserContext()).newPage(),await (await b.createBrowserContext()).newPage()],[host,guest]=tabs;
 for(const p of tabs){
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='warn'&&m.text().includes('Cinematic artwork skipped'))errs.push(m.text());});
  await p.setViewport({width:960,height:540});await p.goto(url,{waitUntil:'load'});await p.waitForFunction(()=>VG_ART.ready()&&SPR.vangogh?.naturalWidth,{timeout:17000});
  await p.mouse.click(949,511);await p.waitForFunction(()=>AC?.state==='running'&&SET.vol>0,{timeout:9000});
  const bounds=await p.evaluate(()=>{
   const x=375,y=415,c=document.createElement('canvas');c.width=960;c.height=540;
   const g=c.getContext('2d');CINE_F_LOCAL.vangogh({x,y,z:0,face:1},{slot:'beam',progress:.66},g);
   const d=g.getImageData(0,0,960,540).data;let n=0,out=0;
   for(let iy=0;iy<540;iy++)for(let ix=0;ix<960;ix++)if(d[(iy*960+ix)*4+3]){n++;if(ix<x-51||ix>x+203||iy<y-135||iy>y+21)out++;}
   return {n,out};
  });
  assert(bounds.n>1400&&bounds.n<21000&&bounds.out===0,'F used nonlocal pixels: '+JSON.stringify(bounds));
  await p.evaluate(withShots=>{
   setLang('en');
   globalThis.vgProof={paint:{},phases:[],audio:[],titles:[],shots:{}};
   const R=vgProof,isArt=im=>(im?.src||'').includes('/fx/vangogh-');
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
   CINE_ART.vangogh=attach(CINE_ART.vangogh);
   CINE_F_LOCAL.vangogh=attach(CINE_F_LOCAL.vangogh);
   const txt=ctx.fillText;
   ctx.fillText=function(s,...a){
    const r=txt.call(this,s,...a),c=pvpCinematicView();
    if(c&&['The Vortex','THE STARRY NIGHT'].includes(s)){
     R.titles.push([c.id,s,a[0],a[1]]);
     if(R.shots[c.slot]===true)R.shots[c.slot]=cv.toDataURL();
    }
    return r;
   };
  },Boolean(shots));
 }
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:18000});
 await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>NET.hostPeer,{timeout:18000});
 await guest.evaluate(()=>{MYLINE=['vangogh'];sendLine();});
 await host.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;RULES.time=180;syncPVP();});
 await new Promise(r=>setTimeout(r,800));await host.evaluate(()=>startRoom());
 for(const p of tabs)await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='vangogh',{timeout:19000});
 await host.waitForFunction(()=>NET.inSeq[G.players[1].peer]?.cv===1,{timeout:9000});
 const prep=(slot,x,x0=333,y=415,dy=0)=>host.evaluate(({slot,x,x0,y,dy})=>{
  const [e,p]=G.players;G.truck=null;G.hk.length=0;G.texts.length=0;G.parts.length=0;
  for(const [i,q] of [e,p].entries())Object.assign(q,{x:i?x0:x,y:i?y:y+dy,z:0,vx:0,vy:0,vz:0,face:i?1:-1,hp:650,maxHp:650,barrier:0,inv:0,state:'idle',t:0,rooted:0,stun:0,pinUntil:0,hardStun:0,ultCool:0,meter:slot==='ult'?ultCost(1,p):150});
  p.cds[slot]=0;
  if(slot==='vac'){
   p.swirlF=G.frame-40;sigOf(p).hit(p,{x:x0+183,y:y-36},{id:'L1'},4,false);
  }
 },{slot,x,x0,y,dy});
 const press=(slot,dir)=>guest.evaluate(({slot,dir})=>{
  if(dir)devPress(DEV.solo,dir);
  devRelease(DEV.solo,slot);devPress(DEV.solo,slot);
 },{slot,dir});
 const unpress=dir=>guest.evaluate(dir=>devRelease(DEV.solo,dir),dir);
 for(const [slot,asset,x,dir,y,dy] of [['gale','crow-rise',507,'up',421,-48],['root','flower',510,null,410,0],['vac','ribbon',750,'up',420,0]]){
  await host.waitForFunction(()=>G.players[1].state==='idle',{timeout:8500});
  for(const p of tabs)await p.evaluate(()=>{vgProof.paint={};});
  await prep(slot,x,333,y,dy);await press(slot,dir);
  try{
   await Promise.all(tabs.map(p=>p.waitForFunction(k=>(vgProof.paint['vangogh-'+k+'.webp']||0)>0,{timeout:8500},asset)));
   if(slot==='gale')await guest.waitForFunction(()=>G.hk.some(o=>o.kind==='crows'&&o.py<380&&o.x<o.a)&&G.players[0].hp<650,{timeout:8500});
   if(slot==='root')await guest.waitForFunction(()=>G.players[0].hp<650,{timeout:8500});
   if(slot==='vac')await guest.waitForFunction(()=>G.hk.some(o=>o.kind==='night'&&!o.b&&o.x===516&&o.y===384),{timeout:8500});
  }finally{if(dir)await unpress(dir);}
  console.log('PASS actual relay both peers '+slot+' ('+asset+' and real gameplay)');
 }
 for(const [slot,x] of [['beam',514],['ult',507]]){
  await host.waitForFunction(()=>G.players[1].state==='idle'&&G.frame>=(G.cineNext||0),{timeout:10500});
  await prep(slot,x);await press(slot);
  await Promise.all(tabs.map(p=>p.waitForFunction(s=>vgProof.phases.some(f=>f.slot===s&&f.u>.73&&f.u<.93&&f.rows.length),{timeout:12000},slot)));
  await Promise.all(tabs.map(p=>p.waitForFunction(()=>!pvpCinematicView()&&G.players[0].hp<650,{timeout:13000})));
  const report=await Promise.all(tabs.map(p=>p.evaluate(slot=>{
   const f=vgProof.phases.filter(f=>f.slot===slot&&f.u<1),id=f[0].id;
   return {f,title:vgProof.titles.filter(t=>t[0]===id),audio:vgProof.audio.filter(t=>t[0]===id),shot:vgProof.shots[slot],hp:G.players[0].hp};
  },slot)));
  for(const [i,r] of report.entries()){
   assert(r.f.length>=8&&r.f.every(f=>f.health===650));assert.equal(new Set(r.f.map(f=>f.sim)).size,1);
   assert(r.title.some(t=>t[1]===(slot==='beam'?'The Vortex':'THE STARRY NIGHT')&&t[2]<120&&t[3]<100),'missing corner title');
   assert(r.audio.length===1&&r.audio[0][2]>=2&&r.audio[0][3]==='running','missing one true WebAudio cue: '+JSON.stringify(r.audio));
   const art=r.f.flatMap(q=>q.rows);
   for(const k of slot==='beam'?['star','ribbon','spiral']:['blue-hour','ribbon','star'])assert(art.includes('vangogh-'+k+'.webp'));
   if(slot==='beam')assert(!art.includes('vangogh-blue-hour.webp'));
   if(shots&&typeof r.shot==='string')fs.writeFileSync(path.join(shots,slot+'-'+(i?'guest':'host')+'.png'),Buffer.from(r.shot.split(',')[1],'base64'));
  }
  assert.equal(report[0].f[0].id,report[1].f[0].id);assert(Math.abs(report[0].hp-report[1].hp)<.061);
  console.log('PASS actual relay '+slot+' corner title, synchronized freeze, real audio nodes on both peers and HP '+report.map(o=>o.hp).join(' / '));
 }
 await host.waitForFunction(()=>G.players[1].state==='idle'&&G.frame>=(G.cineNext||0),{timeout:12000});
 await prep('ult',489,333,423,15);
 const dodge=host.waitForFunction(()=>{
  const o=G.hk.find(o=>o.kind==='night'&&o.b===2);
  if(!o||o.t>14)return false;
  devRelease(DEV.solo,'down');devPress(DEV.solo,'down');
  return [o.x,o.y,o.z];
 },{timeout:12000});
 await press('ult');const mark=await (await dodge).jsonValue();
 try{
  await Promise.all(tabs.map(p=>p.waitForFunction(([x,y,z])=>G.hk.some(o=>o.kind==='night'&&o.b===2&&o.x===x&&o.y===y&&o.z===z&&o.t>64&&o.t<77)&&G.players[0].y===438&&G.players[0].hp<650,{timeout:11000},mark)));
 }finally{await host.evaluate(()=>devRelease(DEV.solo,'down'));}
 console.log('PASS actual relay U opening lock: both peers held the target inside the same painted footprint through original strokes');
 assert.deepEqual(errs,[]);
}
