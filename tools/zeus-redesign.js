const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:52523/',baseline=process.argv[3];
const keys=['pose-bolt','pose-roll','pose-drop','pose-gather','pose-conduct','pose-olympus','fork','crest','cloud','braid','canopy','sheet'];
const cases=[
 {id:'q-exact',slot:'gale',dx:139,hit:1,count:1,modes:[1,40,41],art:['pose-bolt','fork'],shots:[18,28]},
 {id:'q-wrong-lane',slot:'gale',dx:139,dy:59,hit:0,count:0},
 {id:'q-edge',slot:'gale',dx:246,hit:1,count:1},
 {id:'q-no-charge-on-block',slot:'gale',dx:156,guard:true,hit:1,pvpCount:0},
 {id:'q-full-charge',slot:'gale',dx:139,init:3,hit:1,count:3,no:[40]},
 {id:'e-chain',slot:'root',dx:116,dy:23,hit:2,count:1,modes:[2,3,4],art:['pose-roll','crest'],shots:[18,24,35,45]},
 {id:'e-third',slot:'root',dx:252,dy:-51,hit:1,count:1},
 {id:'e-shifted-start',slot:'root',dx:-161,y:'top',dy:44,face:-1,hit:1,count:1},
 {id:'e-clear',slot:'root',dx:260,dy:67,hit:0,count:0},
 {id:'r-cloud',slot:'vac',dx:37,hit:1,count:0,modes:[5],art:['pose-drop','cloud'],shots:[14,26,36]},
 {id:'r-ground-not-triggered-by-step',slot:'vac',dx:37,evade:27,hit:0,count:0,modes:[5]},
 {id:'r-blocked-retreat',slot:'vac',dx:-47,pinned:3,hit:1,count:0},
 {id:'f-empty',slot:'beam',dx:174,hit:3,count:0,modes:[10,11,12],art:['pose-gather','pose-conduct','braid'],shots:[8,23,30,60]},
 {id:'f-full',slot:'beam',dx:174,init:3,hit:3,pvpHit:2,count:0,modes:[19,20,21],art:['braid'],shots:[24,30]},
 {id:'f-spends-miss',slot:'beam',dx:175,dy:81,init:2,hit:0,count:0,modes:[16,17,18]},
 {id:'f-poor',slot:'beam',dx:174,energy:49,init:2,hit:0,count:2,no:[16,17,18]},
 {id:'u-overlap',slot:'ult',dx:189,init:2,hit:3,count:2,modes:[30,31,32],art:['pose-olympus','canopy','sheet'],shots:[30,71,91,116,137]},
 {id:'u-last',slot:'ult',dx:458,dy:-9,hit:1,count:0},
 {id:'u-out',slot:'ult',dx:-246,dy:-50,hit:0,count:0},
 {id:'u-depth-out',slot:'ult',dx:185,dy:151,y:'top',hit:0,count:0},
];
async function load(b,u,proof){
 const p=await b.newPage(),errors=[],bad=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&/\/fx\/zeus-/.test(r.url()))bad.push(r.url());});
 await p.setViewport({width:1200,height:675});
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});
 await p.goto(u,{waitUntil:'load'});
 await p.waitForFunction(()=>CLASSES.zeus&&ART.zeus&&SPR.zeus,{timeout:13000,polling:75});
 if(proof)await p.evaluate(async keys=>{
  for(const k of keys){
   const img=new Image();img.src='fx/zeus-'+k+'.webp';try{await img.decode();}catch{throw Error('Missing Zeus painting: '+k);}
   const c=document.createElement('canvas');c.width=c.height=1;const g=c.getContext('2d');g.drawImage(img,0,0);
   if(img.naturalWidth<25||img.naturalHeight<25||g.getImageData(0,0,1,1).data[3])throw Error('Zeus image has no padding alpha or resolution: '+k);
  }
 },keys);
 return {p,errors,bad};
}
async function fight(page,c,versus,level,rendering,proof){
 return page.evaluate(({c,versus,level,rendering,proof})=>{
  // This pass compares simulation ticks. Separate clock tests keep the profile enabled.
  delete CINE_PROFILE.zeus;
  toTitle();startTraining('zeus',versus);
  Object.assign(G.training,{level,invincible:false,unlimitedEnergy:false,freeEnergy:false,noCooldown:false,collapsed:true});
  const a=G.players[0],e=G.training.target,x=430,y=c.y==='top'?GT:(GT+GB)/2,d=c.face??1,ex=x+c.dx,ey=y+(c.dy||0);
  const energy=c.slot==='ult'?ultCost(1,a):c.energy??110;
  Object.assign(a,{x,y,z:0,inv:0,meter:energy,face:d,state:'idle',vx:0,vy:0,vz:0,zeusCharge:c.init||0});
  Object.assign(e,{x:ex,y:ey,z:0,hp:900,maxHp:900,inv:0,state:e.isP?'idle':'move',face:-d,vx:0,vy:0,vz:0});
  ME=a;a.buf[c.slot]=5;
  const out={hit:[],charge:[],fxTime:[],move:[],draw:[],wire:[],modes:[],img:{}};
  const modes=new Set(),wire=new Set(),draw=new Set(),actual=new Set(),orig=ctx.drawImage;
  ctx.drawImage=function(i,...rest){const key=(i?.src||'').match(/\/fx\/zeus-(.+)\.webp$/)?.[1];if(key)draw.add(key);return orig.call(this,i,...rest);};
  let prev=a.zeusCharge,lastX=x,debit=0,cd=0;const fmt=n=>+n.toFixed(4);
  try{
   for(let t=0;t<157;t++){
    const hp=e.hp;
    if(c.pinned===t)a.pinUntil=G.frame+54;
    Object.assign(e,{x:ex+(c.evade&&t>=c.evade?307*d:0),y:ey,z:0,vx:0,vy:0,vz:0});
    if(c.guard)e.guard=2;
    G.mols=[];G.props=[];G.pickups=[];
    step();
    if(!t){a.buf[c.slot]=0;debit=fmt(energy-a.meter);cd=c.slot==='ult'?a.ultCool:a.cds[c.slot]||0;}
    if(hp!==e.hp)out.hit.push([t+1,fmt(hp-e.hp),e.state,e.stun||0,Math.max(0,(e.pinUntil||0)-G.frame)]);
    if(prev!==a.zeusCharge){out.charge.push([t+1,a.zeusCharge]);prev=a.zeusCharge;}
    if(Math.abs(a.x-lastX)>.01){out.move.push([t+1,fmt(a.x),fmt(a.y)]);lastX=a.x;}
    for(const o of G.hk.filter(o=>o.by===a&&o.kind==='zeusStorm')){
     if(o.r>45&&!actual.has(o)){actual.add(o);out.fxTime.push([t+1,o.x,o.y,o.r,o.a,o.b]);}
     modes.add(o.z);
     if(rendering&&!wire.has(o.z)){
      const s=unpackSkillFx(packSkillFx(o));
      if(s.kind!==o.kind||s.z!==o.z||s.b!==o.b||s.by!==a||(o.px!==undefined&&Math.abs(s.px-o.px)>.06))throw Error('Zeus wire '+o.z);
      wire.add(o.z);ctx.save();try{HKD[s.kind].draw(s);}finally{ctx.restore();}
     }
    }
    if(rendering&&(t<44||t%3===0||c.shots?.includes(t+1))){G.flash=G.wipe=0;render();}
    if(proof&&c.shots?.includes(t+1))out.img[t+1]=document.querySelector('canvas').toDataURL('image/png');
    if(![a.x,a.y,a.z,a.hp,a.meter,e.hp].every(Number.isFinite))throw Error('invalid Zeus simulation state');
   }
  }finally{ctx.drawImage=orig;}
  return {...out,final:a.zeusCharge,debit,cd,modes:[...modes],wire:[...wire],draw:[...draw]};
 },{c,versus,level,rendering,proof});
}
async function gameplay(b){
 const cur=await load(b,url,true),old=baseline&&await load(b,baseline,false),out=[];
 const folder=process.env.ZEUS_SHOTS;if(folder)fs.mkdirSync(folder,{recursive:true});
 for(const [v,l] of [[false,1],[false,3],[true,1]])for(const c of cases){
  const proof=!!(folder&&!v&&l===1&&c.shots),n=c.id+' '+(v?'PvP':'PvE')+l;
  const s=await fight(cur.p,c,v,l,true,proof);
  assert.equal(s.hit.length,v?(c.pvpHit??c.hit):c.hit,n+' '+JSON.stringify(s.hit));
  if(c.count!==undefined||v&&c.pvpCount!==undefined)assert.equal(s.final,v?(c.pvpCount??c.count):c.count,n+' charge');
  for(const k of c.modes||[]){assert.ok(s.modes.includes(k),n+' missing mode '+k);assert.ok(s.wire.includes(k),n+' missing wire '+k);}
  for(const k of c.no||[])assert.ok(!s.modes.includes(k),n+' unexpected stage '+k);
  for(const k of c.art||[])assert.ok(s.draw.includes(k),n+' did not draw '+k);
  if(c.id==='e-chain')assert.equal(s.charge.length,1,n+' charge shared');
  if(c.id==='r-cloud')assert.equal(s.hit[0][3],v?36:90,n+' verifies authored R hit/ordinary stun');
  if(c.id==='r-blocked-retreat')assert.equal(s.move.length,0,n+' blocked dash');
  if(v&&['f-empty','f-full','u-overlap'].includes(c.id))assert.ok(Math.abs(s.hit.reduce((a,h)=>a+h[1],0)-(c.slot==='ult'?35:20))<.001,n+' shared cap');
  if(c.id==='f-poor')assert.equal(s.debit+s.cd,0,n+' F 50 energy gate');
  if(old){
   const ref=await fight(old.p,c,v,l,false,false);
   const intendedSoloControl=!v&&['r-cloud','r-blocked-retreat'].includes(c.id);
   if(intendedSoloControl){
    assert.deepEqual(s.hit.map(([t,h,state,_,pin])=>[t,h,state,pin]),ref.hit.map(([t,h,state,_,pin])=>[t,h,state,pin]),n+' changed base impact');
    assert.deepEqual(s.hit.map(h=>h[3]),[90],n+' dedicated ordinary stun');
    assert.deepEqual(ref.hit.map(h=>h[3]),[36],n+' exact baseline ordinary stun');
   }else assert.deepEqual(s.hit,ref.hit,n+' changed an unrelated hit');
   for(const k of ['charge','fxTime','move','final','debit','cd'])assert.deepEqual(s[k],ref[k],n+' changed '+k);
  }
  if(proof)for(const [t,u] of Object.entries(s.img))fs.writeFileSync(path.join(folder,c.id+'-'+t+'.png'),Buffer.from(u.split(',')[1],'base64'));
  out.push([n,s.hit,s.charge]);
 }
 assert.deepEqual(cur.errors,[]);assert.deepEqual(cur.bad,[]);if(old)assert.deepEqual(old.errors,[]);
 return {passed:out.length,baselineCompared:!!old,out};
}
async function clock(b){
 const {p:page,errors:errs,bad}=await load(b,url,true),out=[];
 for(const reduced of [false,true]){
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]);
  for(const type of ['beam','ult','gale','root','vac','poor','pve']){
   const result=await page.evaluate(type=>{
    if(typeof CINE_ART.zeus!=='function'||!CINE_PROFILE.zeus?.ult)throw Error('Zeus PvP profile not registered');
    toTitle();startTraining('zeus',type!=='pve');
    const p=G.players[0],e=G.training.target,k=type==='pve'||type==='poor'?'beam':type;
    G.training.collapsed=true;G.training.freeEnergy=false;G.training.unlimitedEnergy=false;
    Object.assign(p,{x:445,y:(GT+GB)/2,hp:650,maxHp:650,meter:type==='poor'?49:type==='ult'?ultCost(1,p):130,state:'idle',zeusCharge:type==='beam'?3:type==='ult'?2:0});
    Object.assign(e,{x:615,y:p.y,hp:900,maxHp:900,inv:0});
    G.mols=[];G.props=[];G.pickups=[];
    ME=p;const status=()=>[G.frame,p.x,p.y,p.hp,p.meter,p.ultCool||0,p.cds[k]||0,e.x,e.y,e.hp,p.zeusCharge];
    const opening=status();p.buf[k]=5;step();
    const first=pvpCinematicView();if(!first)return {cue:false,state:p.state};
    const images=new Set(),orig=ctx.drawImage;
    ctx.drawImage=function(img,...rest){const m=(img?.src||'').match(/\/fx\/zeus-(.+)\.webp$/);if(m)images.add(m[1]);return orig.call(this,img,...rest);};
    let frames=0,shown=null;
    try{
     while(G.cine&&frames<130){
      if(status().some((x,i)=>x!==opening[i]))throw Error('Simulation advanced during Zeus '+type);
      if(frames===Math.round(first.duration*.32))render();
      if(frames===Math.round(first.duration*.72)){render();shown=document.querySelector('canvas').toDataURL('image/png');}
      step();frames++;
     }
    }finally{ctx.drawImage=orig;}
    return {cue:true,frames,duration:first.duration,reduced:first.reducedMotion,state:p.state,cost:opening[4]-p.meter,charge:p.zeusCharge,images:[...images],shown};
   },type);
   if(!['beam','ult'].includes(type))assert.equal(result.cue,false,'unexpected Zeus freeze '+type);
   else{
    assert.equal(result.reduced,reduced);assert.equal(result.frames,type==='ult'?107:85);assert.equal(result.duration,result.frames);
    assert.equal(result.cost,type==='ult'?120:50);
    assert.equal(result.charge,type==='ult'?2:3,'charges change on actual F activation, never during or at the end of the freeze');
    for(const a of type==='ult'?['pose-olympus','canopy']:reduced?['pose-conduct','braid']:['pose-gather','pose-conduct','braid'])assert.ok(result.images.includes(a),type+' missing '+a);
    if(!reduced&&process.env.ZEUS_SHOTS&&result.shown){
     fs.mkdirSync(process.env.ZEUS_SHOTS,{recursive:true});
     fs.writeFileSync(path.join(process.env.ZEUS_SHOTS,'cine-'+type+'.png'),Buffer.from(result.shown.split(',')[1],'base64'));
    }
   }
   const {shown,...info}=result;out.push({type,...info});
  }
 }
 assert.deepEqual(errs,[]);assert.deepEqual(bad,[]);return {cinematics:out};
}

async function online(b){
 const host=await(await b.createBrowserContext()).newPage(),guest=await(await b.createBrowserContext()).newPage(),errs=[];
 for(const p of [host,guest]){p.on('pageerror',e=>errs.push(e.message));await p.goto(url);}
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>!!NET.room&&!!NET.code,{timeout:15000});
 await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:17000});
 await guest.evaluate(()=>{MYLINE=['zeus'];sendLine();});
 await host.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,850));await host.evaluate(()=>startRoom());
 for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='zeus',{timeout:15000});
 const out=[];
 for(const [slot,dx,mode,amount] of [['gale',146,1,1],['root',73,2,2],['vac',45,5,2],['beam',177,16,0],['ult',178,30,0]]){
  const freeze=slot==='beam'||slot==='ult';
  if(freeze)await host.waitForFunction(()=>G.frame>=(G.cineNext||0)&&G.hitstop===0,{timeout:7500});
  await host.evaluate(({slot,dx})=>{
   const [a,p]=G.players,y=(GT+GB)/2;
   Object.assign(a,{x:650-dx,y,z:0,inv:0,state:'idle',hp:650,maxHp:650,vx:0,vy:0,vz:0,barrier:0,guard:0});
   Object.assign(p,{x:650,y,z:0,inv:0,state:'idle',cast:null,face:-1,meter:slot==='ult'?ultCost(1,p):128,hp:650,maxHp:650,vx:0,vy:0,vz:0});
  },{slot,dx});
  await guest.evaluate(slot=>devPress(DEV.solo,slot),slot);
  if(freeze){
   for(const p of [host,guest])await p.waitForFunction(slot=>pvpCinematicView()?.slot===slot&&G.players[0].hp===650,{timeout:9000},slot);
   const cue=await guest.evaluate(()=>({draw:typeof CINE_ART.zeus,duration:pvpCinematicView().duration}));
   assert.deepEqual(cue,{draw:'function',duration:slot==='ult'?107:85});
  }
  await guest.waitForFunction(mode=>G.hk.some(o=>o.by?.cls==='zeus'&&o.kind==='zeusStorm'&&o.z===mode),{timeout:9000},mode);
  await guest.waitForFunction(()=>G.players[0].hp<650,{timeout:9000});
  await guest.waitForFunction(()=>!G.hk.some(o=>o.by?.cls==='zeus'&&o.kind==='zeusStorm'&&o.z<40),{timeout:9000});
  const a=await host.evaluate(()=>[displayHp(G.players[0].hp),G.players[1].zeusCharge]);
  const z=await guest.evaluate(()=>[G.players[0].hp,G.hk.find(o=>o.by?.cls==='zeus'&&o.kind==='zeusStorm'&&o.z===41)?.r??0]);
  assert.deepEqual(a,z,slot+' authority or charge mismatch');
  assert.equal(z[1],amount,slot+' wrong resource state');
  out.push({slot,host:a[0],guest:z[0],charge:amount,freeze});
 }
 assert.deepEqual(errs,[]);return {online:out};
}
(async()=>{
 const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{console.log(JSON.stringify(await (process.env.ZEUS_ONLINE?online(b):process.env.ZEUS_CLOCK?clock(b):gameplay(b))));}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
