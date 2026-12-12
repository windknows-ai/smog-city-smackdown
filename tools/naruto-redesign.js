const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:52455/',baseline=process.argv[3];
const names=['pose-seal','pose-run','pose-lunge','pose-feint','pose-wind','pose-cloak','smoke','ball','log','disc','fox','rupture'];
const cases=[
 {id:'q-squad',slot:'gale',dx:178,hit:1,mode:'narutoRush-Q',draw:['pose-seal','pose-run','smoke'],shots:[9,18]},
 {id:'q-full-line',slot:'gale',dx:212,hit:1},
 {id:'q-miss',slot:'gale',dx:235,hit:0},
 {id:'q-block',slot:'gale',dx:145,guard:true,hit:1},
 {id:'q-follow',slot:'gale',dx:33,basic:67,hit:3,mode:'narutoBurst-2',draw:['pose-run','smoke'],shots:[90]},
 {id:'q-expire',slot:'gale',dx:33,basic:281,hit:2},
 {id:'e-rasengan',slot:'root',dx:150,hit:1,mode:'narutoBurst-1',draw:['pose-lunge','ball'],shots:[12,23]},
 {id:'e-miss',slot:'root',dx:224,hit:0},
 {id:'e-pinned-before-move',slot:'root',dx:147,bind:5,hit:1},
 {id:'r-substitution',slot:'vac',dx:54,hit:1,mode:'narutoBurst-3',draw:['pose-feint','smoke','log'],shots:[11,35]},
 {id:'r-miss',slot:'vac',dx:100,hit:0},
 {id:'r-opposite',slot:'vac',dx:-45,face:-1,hit:1},
 {id:'f-wind',slot:'beam',dx:180,hit:1,mode:'narutoBurst-4',draw:['pose-wind','disc'],shots:[10,23,37]},
 {id:'f-escape-after-disk',slot:'beam',dx:180,exit:1,hit:0,mode:'narutoBurst-4'},
 {id:'f-clear',slot:'beam',dx:290,dy:48,hit:0,absent:'narutoBurst-4',draw:['disc']},
 {id:'f-poor',slot:'beam',dx:140,energy:49,hit:0,absent:'narutoDisc'},
 {id:'u-two-stage',slot:'ult',dx:208,hit:2,mode:'narutoBurst-5',draw:['pose-cloak','fox','rupture'],shots:[24,65,92]},
 {id:'u-lane-only',slot:'ult',dx:73,hit:1},
 {id:'u-end-only',slot:'ult',dx:343,dy:56,hit:1},
 {id:'u-miss',slot:'ult',dx:503,dy:102,hit:0},
];
async function load(browser,base,verify){
 const page=await browser.newPage(),errs=[],bad=[];
 page.on('pageerror',e=>errs.push(e.message));page.on('response',r=>{if(r.status()>=400&&/\/fx\/naruto-/.test(r.url()))bad.push(r.url());});
 await page.setViewport({width:1200,height:675});
 await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});
 await page.goto(base,{waitUntil:'load'});
 await page.waitForFunction(()=>CLASSES.naruto&&ART.naruto&&SPR.naruto,{timeout:12000,polling:75});
 if(verify)await page.evaluate(async names=>{
  for(const name of names){
   const img=new Image();img.src='fx/naruto-'+name+'.webp';
   try{await img.decode();}catch{throw Error('Missing Naruto painting: '+name);}
   const c=document.createElement('canvas');c.width=c.height=1;const g=c.getContext('2d');g.drawImage(img,0,0);
   if(img.naturalWidth<25||img.naturalHeight<25||g.getImageData(0,0,1,1).data[3]!==0)throw Error('Missing Naruto alpha or resolution: '+name);
  }
 },names);
 return {page,errs,bad};
}
const simulate=(page,c,versus,level,proof,custom)=>page.evaluate(({c,versus,level,proof,custom})=>{
 if(typeof CINE_PROFILE!=='undefined')delete CINE_PROFILE.naruto; // compare simulation frames, not presentation freeze
 toTitle();startTraining('naruto',versus);
 Object.assign(G.training,{level,invincible:false,noCooldown:false,freeEnergy:false,unlimitedEnergy:false,collapsed:true});
 const p=G.players[0],e=G.training.target,x=360,y=(GT+GB)/2,dir=c.face??1,ex=x+c.dx,ey=y+(c.dy||0);
 const meter=c.slot==='ult'?ultCost(1,p):c.energy??100;
 Object.assign(p,{x,y,z:0,vx:0,vy:0,vz:0,face:dir,inv:0,state:'idle',meter,hp:650,maxHp:650});
 Object.assign(e,{x:ex,y:ey,z:0,vx:0,vy:0,vz:0,face:-dir,inv:0,state:e.isP?'idle':'move',hp:900,maxHp:900});
 ME=p;p.buf[c.slot]=5;
 const out={hit:[],movement:[],passive:[],met:[],draw:[],wire:[],imgs:{}};
 const images=new Set(),got=new Set(),seen=new Set(),raw=ctx.drawImage,energy=gainMeter;
 ctx.drawImage=function(im,...rest){const n=(im?.currentSrc||im?.src||'').match(/\/fx\/naruto-(.+)\.webp$/);if(n)images.add(n[1]);return raw.call(this,im,...rest);};
 const fmt=n=>+n.toFixed(4);let armed=0,deb=0,cd=0,oldP=0,priorX=x,trigger=0,refund=0;
 gainMeter=(owner,points,flat)=>{if(owner===p&&flat&&points===5)refund++;return energy(owner,points,flat);};
 try{
  const end=c.basic?c.basic+70:151;
  for(let t=0;t<end;t++){
   const hp=e.hp;G.mols=[];G.props=[];G.pickups=[];
   if(c.bind===t)p.pinUntil=G.frame+50;
   if(c.basic===t){p.buf.light=5;e.inv=0;p.state='idle';p.t=0;p.x=x;}
   if(c.guard)e.guard=2;
   Object.assign(e,{x:trigger&&c.exit?ex+180:ex,y:ey,z:0,vx:0,vy:0,vz:0});
   step();
   if(t===0){p.buf[c.slot]=0;deb=fmt(meter-p.meter);cd=c.slot==='ult'?p.ultCool:p.cds[c.slot]||0;}
   if(c.basic===t)p.buf.light=0;
   if(e.hp!==hp)out.hit.push([t+1,fmt(hp-e.hp),e.state,e.stun||0,Math.max(0,(e.pinUntil||0)-G.frame)]);
   if(Math.abs(p.x-priorX)>.01){out.movement.push([t+1,fmt(p.x),fmt(p.y)]);priorX=p.x;}
   if(p.narEnergyUntil!==oldP){oldP=p.narEnergyUntil;out.passive.push([t+1,oldP-G.frame,refund]);}
   const now=!!p.narEcho;if(now!==armed){armed=now;out.met.push([t+1,now]);}
   const fx=G.hk.filter(v=>v.by===p&&v.kind.startsWith('naruto'));
   const landing=fx.find(v=>v.kind==='narutoBurst'&&v.r===116);
   if(landing&&!trigger)trigger=t+1;
   for(const o of fx){
    const k=o.kind==='narutoRush'?o.kind+'-'+(o.b===17?'U':'Q'):o.kind==='narutoBurst'?o.kind+'-'+o.z:o.kind;
    got.add(k);
    if(custom&&!seen.has(k)){
     seen.add(k);const n=unpackSkillFx(packSkillFx(o));
     if(n.kind!==o.kind||n.z!==o.z||n.by!==p||n.b!==o.b)throw Error('wire changed '+k);
     if(o.px!==undefined&&Math.abs(n.px-o.px)>.06)throw Error('lost wire anchor '+k);
     ctx.save();try{HKD[n.kind].draw(n);}finally{ctx.restore();}
    }
   }
   if(custom&&(t<45||t%3===0||c.shots?.includes(t+1))){G.flash=G.wipe=0;render();}
   if(proof&&c.shots?.includes(t+1))out.imgs[t+1]=document.querySelector('canvas').toDataURL('image/png');
   if(![p.x,p.y,p.hp,p.meter,e.hp].every(Number.isFinite))throw Error('non-finite Naruto combat');
  }
 }finally{ctx.drawImage=raw;gainMeter=energy;}
 return {...out,debit:deb,cd,trigger,draw:[...images],wire:[...seen],fx:[...got]};
},{c,versus,level,proof,custom});
async function checked(b){
 const newer=await load(b,url,true),older=baseline&&await load(b,baseline,false),proof=process.env.NARUTO_SHOTS;
 if(proof)fs.mkdirSync(proof,{recursive:true});
 const out=[];
 for(const [v,level] of [[false,1],[false,3],[true,1]])for(const c of cases){
  const shot=Boolean(proof&&c.shots&&!v&&level===1),name=c.id+' '+(v?'PvP':'PvE')+level;
  const r=await simulate(newer.page,c,v,level,shot,true);
  assert.equal(r.hit.length,c.hit,name+' actual hit ticks '+JSON.stringify(r.hit));
  if(c.mode){assert.ok(r.fx.includes(c.mode),name+' missing '+c.mode);assert.ok(r.wire.includes(c.mode),name+' not on wire');}
  if(c.absent)assert.ok(!r.fx.includes(c.absent),name+' false event '+c.absent);
  for(const a of c.draw||[])assert.ok(r.draw.includes(a),name+' did not render '+a);
  if(c.id==='q-follow')assert.equal(r.passive.length,1,name+' 6-second rule');
  if(c.id==='q-block'&&v)assert.equal(r.passive.length,0,name+' a block cannot refund energy');
  if(c.id==='e-pinned-before-move')assert.equal(r.movement.length,0,name+' fake dash');
  if(c.id==='r-substitution')assert.ok(r.hit[0][4]>0,name+' actual root');
  if(c.id==='f-wind')assert.ok(r.trigger>0&&r.hit[0][0]-r.trigger>=8,name+' delayed impact');
  if(c.id==='f-poor')assert.equal(r.debit+r.cd,0,name+' needs 50 energy');
  if(older){
   const prev=await simulate(older.page,c,v,level,false,false);
   const intendedControl=['r-substitution','r-opposite','f-wind'].includes(c.id);
   if(intendedControl){
    assert.deepEqual(r.hit.map(h=>h.slice(0,4)),prev.hit.map(h=>h.slice(0,4)),name+' changed the base damage/frame/impact');
    assert.deepEqual(r.hit.map(h=>h[4]),[90],name+' verified root floor');
    assert.deepEqual(prev.hit.map(h=>h[4]),[v?(c.id==='f-wind'?0:20):36],name+' exact base root');
   }else assert.deepEqual(r.hit,prev.hit,name+' changed an unrelated hit');
   for(const k of ['movement','passive','debit','cd','trigger','met'])assert.deepEqual(r[k],prev[k],name+' changed '+k);
  }
  if(shot)for(const [at,img] of Object.entries(r.imgs))fs.writeFileSync(path.join(proof,c.id+'-'+at+'.png'),Buffer.from(img.split(',')[1],'base64'));
  out.push([name,r.hit,r.trigger]);
 }
 assert.deepEqual(newer.errs,[]);assert.deepEqual(newer.bad,[]);if(older)assert.deepEqual(older.errs,[]);
 return {passed:out.length,baselineCompared:!!older,out};
}
async function clock(b){
 const {page,errs,bad}=await load(b,url,true),out=[];
 for(const reduced of [false,true]){
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]);
  for(const type of (process.env.NARUTO_CLOCK_ONLY==='ult'?['ult']:['beam','ult','gale','root','vac','poor','pve'])){
   const result=await page.evaluate(type=>{
    if(typeof CINE_ART.naruto!=='function'||!CINE_PROFILE.naruto?.ult)throw Error('Naruto PvP profile not registered');
    toTitle();startTraining('naruto',type!=='pve');
    const p=G.players[0],e=G.training.target,k=type==='pve'||type==='poor'?'beam':type;
    G.training.collapsed=true;G.training.freeEnergy=false;G.training.unlimitedEnergy=false;
    Object.assign(p,{x:445,y:(GT+GB)/2,hp:650,maxHp:650,meter:type==='poor'?49:type==='ult'?ultCost(1,p):130,state:'idle'});
    Object.assign(e,{x:615,y:p.y,hp:900,maxHp:900,inv:0});
    G.mols=[];G.props=[];G.pickups=[];
    ME=p;const status=()=>[G.frame,p.x,p.y,p.hp,p.meter,p.ultCool||0,p.cds[k]||0,e.x,e.y,e.hp];
    const opening=status();p.buf[k]=5;step();
    const first=pvpCinematicView();if(!first)return {cue:false,state:p.state};
    const images=new Set(),orig=ctx.drawImage;
    ctx.drawImage=function(img,...rest){const m=(img?.src||'').match(/\/fx\/naruto-(.+)\.webp$/);if(m)images.add(m[1]);return orig.call(this,img,...rest);};
    let frames=0,shown=null;
    try{
     while(G.cine&&frames<130){
      if(status().some((x,i)=>x!==opening[i]))throw Error('Simulation advanced during Naruto '+type);
      const capture=frames===Math.round(first.duration*.60);
      // A single screenshot cannot prove the art from earlier and later stages.
      if(capture||frames%4===0)render();
      if(capture)shown=document.querySelector('canvas').toDataURL('image/png');
      step();frames++;
     }
    }finally{ctx.drawImage=orig;}
    return {cue:true,frames,duration:first.duration,reduced:first.reducedMotion,state:p.state,cost:opening[4]-p.meter,images:[...images],shown};
   },type);
   if(!['beam','ult'].includes(type))assert.equal(result.cue,false,'unexpected Naruto freeze '+type);
   else{
    assert.equal(result.reduced,reduced);assert.equal(result.frames,type==='ult'?102:87);assert.equal(result.duration,result.frames);
    assert.equal(result.cost,type==='ult'?120:50);
    for(const a of type==='ult'?['pose-cloak','fox']:['disc'])assert.ok(result.images.includes(a),type+' missing '+a); // shipped local F cue, not the superseded full-screen clone cut-in
    if(!reduced&&process.env.NARUTO_SHOTS&&result.shown){
     fs.mkdirSync(process.env.NARUTO_SHOTS,{recursive:true});
     fs.writeFileSync(path.join(process.env.NARUTO_SHOTS,'cine-'+type+'.png'),Buffer.from(result.shown.split(',')[1],'base64'));
    }
   }
   const {shown,...info}=result;out.push({type,...info});
  }
 }
 assert.deepEqual(errs,[]);assert.deepEqual(bad,[]);return {cinematics:out};
}
async function online(b){
 const host=await (await b.createBrowserContext()).newPage(),guest=await (await b.createBrowserContext()).newPage(),errs=[];
 for(const p of [host,guest]){p.on('pageerror',e=>errs.push(e.message));await p.goto(url);}
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>!!NET.room&&!!NET.code,{timeout:15000});
 await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:17000});
 await guest.evaluate(()=>{MYLINE=['naruto'];sendLine();});
 await host.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,850));await host.evaluate(()=>startRoom());
 for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='naruto',{timeout:15000});
 const out=[];
 for(const [skill,dx,kind,mode] of [['gale',175,'narutoRush',30],['root',145,'narutoBurst',1],['vac',51,'narutoBurst',3],['beam',160,'narutoBurst',4],['ult',197,'narutoBurst',5]]){
  const freeze=skill==='beam'||skill==='ult';
  if(freeze)await host.waitForFunction(()=>G.frame>=(G.cineNext||0)&&G.hitstop===0,{timeout:7500});
  await host.evaluate(({skill,dx})=>{
   const [a,p]=G.players,y=(GT+GB)/2;
   Object.assign(a,{x:650-dx,y,z:0,inv:0,state:'idle',hp:650,maxHp:650,vx:0,vy:0,vz:0,barrier:0,guard:0});
   Object.assign(p,{x:650,y,z:0,inv:0,state:'idle',cast:null,face:-1,meter:skill==='ult'?ultCost(1,p):128,hp:650,maxHp:650,vx:0,vy:0,vz:0});
  },{skill,dx});
  await guest.evaluate(skill=>devPress(DEV.solo,skill),skill);
  if(freeze){
   for(const p of [host,guest])await p.waitForFunction(skill=>pvpCinematicView()?.slot===skill&&G.players[0].hp===650,{timeout:9000},skill);
   const cue=await guest.evaluate(()=>({profile:CINE_PROFILE.naruto,draw:typeof CINE_ART.naruto,duration:pvpCinematicView().duration}));
   assert.deepEqual(cue,{profile:{beam:1.05,ult:1.7},draw:'function',duration:skill==='ult'?102:87});
  }
  await guest.waitForFunction(({kind,mode})=>G.hk.some(o=>o.by?.cls==='naruto'&&o.kind===kind&&o.z===mode),{timeout:9000},{kind,mode});
  await guest.waitForFunction(()=>G.players[0].hp<650,{timeout:9000});
  if(skill==='vac')await guest.waitForFunction(()=>G.hk.some(o=>o.kind==='narutoBurst'&&o.z===3&&o.tgs?.[0]===G.players[0]),{timeout:9000});
  await guest.waitForFunction(({kind,mode})=>!G.hk.some(o=>o.by?.cls==='naruto'&&o.kind===kind&&o.z===mode),{timeout:9000},{kind,mode});
  const a=await host.evaluate(()=>displayHp(G.players[0].hp)),z=await guest.evaluate(()=>G.players[0].hp);
  assert.equal(a,z,skill+' authority HP mismatch');out.push({skill,a,z,freeze});
 }
 assert.deepEqual(errs,[]);return {online:out};
}
(async()=>{
 const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{console.log(JSON.stringify(await (process.env.NARUTO_ONLINE?online(b):process.env.NARUTO_CLOCK?clock(b):checked(b))));}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
