const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:52703/',baseline=process.argv[3];
const assets=['pose-send','pose-supply','pose-sandbox','pose-arm','pose-demo','pose-release','chip','tray','glass','rig','cards','fragments','beta-patch','beta-release'];
const cases=[
 {id:'q-prototype',slot:'gale',dx:159,hit:true,modes:[11],art:['pose-send','chip'],shots:[10,18]},
 {id:'q-second-level-three',slot:'gale',dx:159,dy:64,thirdOnly:true},
 {id:'q-miss',slot:'gale',dx:155,dy:-74,hit:false},
 {id:'e-supply',slot:'root',dx:148,ally:77,enter:29,hit:false,modes:[21,55],art:['pose-supply','tray'],shots:[12,39]},
 {id:'e-outside',slot:'root',dx:153,ally:216,hit:false},
 {id:'r-shell',slot:'vac',dx:133,ally:95,hit:false,screen:1,art:['pose-sandbox','glass'],shots:[13,44]},
 {id:'r-break',slot:'vac',dx:133,breakAt:49,hit:false,modes:[57],art:['fragments'],shots:[54]},
 {id:'r-expire',slot:'vac',dx:133,hit:false},
 {id:'f-demo',slot:'beam',dx:154,ally:115,hit:true,modes:[31,55],art:['pose-arm','pose-demo','rig'],shots:[17,38,45]},
 {id:'f-miss',slot:'beam',dx:330,dy:78,hit:false,modes:[31]},
 {id:'f-poor',slot:'beam',dx:151,energy:49,hit:false,no:[31,32]},
 {id:'ult-beta',slot:'ult',dx:117,ally:98,hit:true,modes:[41,42,43],art:['pose-release','cards','beta-patch','beta-release'],shots:[27,88,148,207]},
 {id:'ult-out',slot:'ult',dx:-160,hit:false,modes:[41,42,43]},
];
async function load(b,u,view){
 const p=await b.newPage(),errors=[],bad=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&/\/fx\/altman-/.test(r.url()))bad.push(r.url());});
 await p.setViewport({width:1200,height:675});
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});
 await p.goto(u,{waitUntil:'load'});
 await p.evaluate(()=>warmCombatFighter('altman'));
 await p.waitForFunction(()=>CLASSES.altman&&ART.altman&&SPR.altman,{timeout:13000,polling:75});
 if(view)await p.evaluate(async assets=>{
  for(const k of assets){
   const img=new Image();img.src='fx/altman-'+k+'.webp';try{await img.decode();}catch{throw Error('Missing Altman painting: '+k);}
   const c=document.createElement('canvas');c.width=c.height=1;const g=c.getContext('2d');g.drawImage(img,0,0);
   if(img.naturalWidth<24||img.naturalHeight<16||g.getImageData(0,0,1,1).data[3])throw Error('Altman painting lacks padding or resolution: '+k);
  }
 },assets);
 return {p,errors,bad};
}
async function battle(page,c,versus,level,view,proof){
 return page.evaluate(({c,versus,level,view,proof})=>{
  delete CINE_PROFILE.altman;
  toTitle();startTraining('altman',versus);
  Object.assign(G.training,{level,invincible:false,freeEnergy:false,unlimitedEnergy:false,noCooldown:false,collapsed:true});
  const a=G.players[0],e=G.training.target,x=410,y=(GT+GB)/2,ex=x+c.dx,ey=y+(c.dy||0),energy=c.slot==='ult'?ultCost(1,a):c.energy??130;
  Object.assign(a,{x,y,z:0,inv:0,meter:energy,face:1,state:'idle',vx:0,vy:0,vz:0,hp:530,maxHp:650});
  Object.assign(e,{x:ex,y:ey,z:0,hp:900,maxHp:900,inv:0,state:e.isP?'idle':'move',face:-1,vx:0,vy:0,vz:0});
  if(c.ally){spawnTrainingAlly();Object.assign(G.training.ally,{x:x+c.ally,y,z:0,hp:500,maxHp:650,inv:0,vx:0,vy:0,vz:0});}
  const ally=G.training.ally;
  const fmt=n=>+n.toFixed(4),out={hit:[],shield:[],heal:[],grant:[],ouch:[],draw:[],wire:[],modes:[],img:{}};
  const seen=new Set(),modes=new Set(),draw=new Set(),orig=ctx.drawImage,oldGain=gainMeter,oldHeal=healP;
  let frame=0,debit=0,cd=0,lastShield='';
  gainMeter=(p,v,raw)=>{if((p===a||p===ally)&&raw&&v>0)out.grant.push([frame+1,p.idx,v]);return oldGain(p,v,raw);};
  healP=(p,v)=>{const old=p?.hp;const n=oldHeal(p,v);if((p===a||p===ally)&&p.hp>old)out.heal.push([frame+1,p.idx,fmt(p.hp-old)]);return n;};
  ctx.drawImage=function(img,...rest){const k=(img?.src||'').match(/\/fx\/altman-(.+)\.webp$/)?.[1];if(k)draw.add(k);return orig.call(this,img,...rest);};
  ME=a;a.buf[c.slot]=5;
  try{
   for(frame=0;frame<258;frame++){
    const hp=e.hp;
    if(c.breakAt===frame){
     a.inv=0;const old=a.hp;
     if(versus)hitPvP(a,{by:e,dmg:80,id:'H',el:'steel'},-1);else hurtPlayer(a,80,-1,0,'steel');
     out.ouch.push([frame+1,fmt(old-a.hp)]);
    }
    Object.assign(e,{x:ex,y:ey,z:0,vx:0,vy:0,vz:0});
    if(ally&&c.enter)ally.x=(frame<c.enter||frame>=c.enter+13&&frame<c.enter+38)?x+c.ally+221:x+c.ally;
    G.mols=[];G.props=[];G.pickups=[];
    step();
    if(frame===0){a.buf[c.slot]=0;debit=fmt(energy-a.meter);cd=c.slot==='ult'?a.ultCool:a.cds[c.slot]||0;}
    if(e.hp!==hp)out.hit.push([frame+1,fmt(hp-e.hp),e.state,e.stun||0]);
    const sht=[a.barrier||0,ally?.barrier||0].map(fmt);
    if(lastShield!==sht.join(',')){lastShield=sht.join(',');out.shield.push([frame+1,...sht]);}
    if(view)for(const o of G.hk.filter(o=>o.by===a&&o.kind==='new-grid'||o.kind==='new-screen'&&o.a===2&&o.b&&o.by===a)){
     const mode=o.kind==='new-screen'?-o.b:o.a;modes.add(mode);
     if(!seen.has(mode)){
      const z=unpackSkillFx(packSkillFx(o));if(z.kind!==o.kind||z.a!==o.a||z.b!==o.b||z.by!==o.by||o.tg&&z.tg!==o.tg)throw Error('bad Altman wire '+mode);
      seen.add(mode);ctx.save();try{HKD[z.kind].draw(z);}finally{ctx.restore();}
     }
    }
    if(view&&(frame<40||frame%4===0||c.shots?.includes(frame+1))){G.flash=G.wipe=0;render();}
    if(proof&&c.shots?.includes(frame+1))out.img[frame+1]=document.querySelector('canvas').toDataURL('image/png');
    if(![a.x,a.hp,a.meter,e.hp].every(Number.isFinite))throw Error('non-finite battle state');
   }
  }finally{ctx.drawImage=orig;gainMeter=oldGain;healP=oldHeal;}
  return {...out,debit,cd,draw:[...draw],modes:[...modes],wire:[...seen]};
 },{c,versus,level,view,proof});
}
async function choice(page,versus,proof){
 return page.evaluate(({versus,proof})=>{
  delete CINE_PROFILE.altman;const out=[];
  for(const n of ['pilot-near','pilot-far','native-with-ticket','native-no-ticket','wrong-order','prebroken','overlaid-no-rearm','already-capped','blocked-probe','expired','one-use']){
   toTitle();startTraining('altman',versus);Object.assign(G.training,{invincible:false,noCooldown:false,freeEnergy:false,unlimitedEnergy:false,collapsed:true});
   const p=G.players[0],e=G.training.target,x=375,y=(GT+GB)/2;ME=p;
   Object.assign(p,{x,y,z:0,hp:600,maxHp:650,face:1,meter:150,state:'idle',inv:0,vx:0,vy:0});
   Object.assign(e,{x:x+95,y,z:0,hp:900,maxHp:900,face:-1,state:e.isP?'idle':'move',inv:0,vx:0});
   const advance=(f,dx=95,guard=false)=>{for(let i=0;i<f;i++){Object.assign(e,{x:x+dx,y,z:0,vx:0,vy:0,vz:0});if(guard)e.guard=2;G.mols=[];G.props=[];G.pickups=[];step();}};
   function cast(k,frames,dx=95,guard=false,down=false){
    Object.assign(p,{x,y,z:0,state:'idle',t:0,cast:null,vx:0,vy:0,meter:150});p.cds[k]=0;DEV.solo.held.down=down;p.buf[k]=5;
    advance(1,dx,guard);p.buf[k]=0;advance(frames,dx,guard);DEV.solo.held.down=false;
   }
   if(n==='wrong-order')cast('gale',32);
   if(n==='already-capped'){p.barrier=25;p.barrierT=155;}
   if(n!=='native-no-ticket')cast('vac',26);
   if(n==='prebroken'||n==='overlaid-no-rearm'){
    if(n==='overlaid-no-rearm'){p.barrier=25;p.barrierT=Math.max(p.barrierT,130);advance(2);}
    const d=n==='prebroken'?60:versus?30:13;p.inv=0;
    if(versus)hitPvP(p,{by:e,dmg:d,id:'H',el:'steel'},-1);else hurtPlayer(p,d,-1,0,'steel');
    advance(24);
    if(n==='overlaid-no-rearm'&&!(p.barrier>0))throw Error('pooled shield fixture must remain above zero');
   }
   if(!['native-no-ticket','wrong-order'].includes(n))cast('gale',35,95,n==='blocked-probe');
   if(n==='expired')advance(180);
   const tk=p.altValidationUntil>G.frame,dx=n==='pilot-far'?276:100,hp=e.hp;
   cast('beam',43,dx,false,n!=='native-with-ticket');
   const stage=G.hk.find(o=>o.kind==='new-grid'&&o.by===p&&(o.a===31||o.a===32));
   if(!stage)throw Error('demo failed to run at '+n);
   const stageInfo=[stage.a,stage.x-p.x],retain=p.altValidationUntil>G.frame,hurt=e.hp<hp;
   if(n==='one-use'){
    advance(16);cast('beam',39,100,false,true);
    const again=G.hk.find(o=>o.kind==='new-grid'&&o.by===p&&o.life===42&&(o.a===31||o.a===32));
    if(again?.a!==31)throw Error('validation not spent precisely once');
   }
   let img=null;
   if(proof&&['pilot-near','native-with-ticket'].includes(n)){G.flash=G.wipe=0;render();img=document.querySelector('canvas').toDataURL('image/png');}
   out.push({n,tk,stageInfo,retain,hurt,img});
  }
  return out;
 },{versus,proof});
}
async function iteration(page,versus,view){
 return page.evaluate(({versus,view})=>{
  delete CINE_PROFILE.altman;toTitle();startTraining('altman',versus);
  G.training.freeEnergy=false;G.training.noCooldown=false;G.training.unlimitedEnergy=false;
  const a=G.players[0],e=G.training.target,y=(GT+GB)/2;
  Object.assign(a,{x:410,y,z:0,face:1,meter:180,state:'idle',inv:0});
  Object.assign(e,{x:450,y,z:0,face:-1,hp:900,maxHp:900,state:e.isP?'idle':'move',inv:0});
  Object.assign(a.cds,{gale:120,root:210,vac:590,beam:740});
  const hits=[],feedback=[],seen=new Set();let ready=false;ME=a;
  for(let t=0;t<450;t++){
   const blocked=versus&&t>=352;
   if(t%44===0&&t<=352){Object.assign(a,{x:410,y,state:'idle',t:0,cast:null,vx:0,vy:0,vz:0,atk:null});a.buf.light=5;}
   Object.assign(e,{x:450,y,z:0,vx:0,vy:0,vz:0});
   if(blocked)e.guard=2;
   G.mols=[];G.props=[];G.pickups=[];
   const old=a.sigK,cd=a.cds.beam,fr=G.frame;
   step();
   if(t%44===0)a.buf.light=0;
   if(a.sigK!==old)hits.push([a.sigK,cd-a.cds.beam-(G.frame-fr)]);
   if(view){
    ready ||= G.hk.some(o=>o.by===a&&o.kind==='new-grid'&&o.a===51&&o.r>0);
    for(const o of G.hk)if(o.by===a&&o.kind==='new-grid'&&o.a===52&&!seen.has(o)){seen.add(o);feedback.push(o.r);}
   }
  }
  return {hits,feedback,ready};
 },{versus,view});
}
async function gameplay(b){
 const cur=await load(b,url,true),old=baseline&&await load(b,baseline,false),shots=process.env.ALTMAN_SHOTS,out=[];
 if(shots)fs.mkdirSync(shots,{recursive:true});
 for(const [v,l] of [[false,1],[false,3],[true,1]])for(const c of cases){
  const proof=!!(shots&&!v&&l===1&&c.shots),m=c.id+' '+(v?'PvP':'PvE')+l;
  const s=await battle(cur.p,c,v,l,true,proof);
  assert.equal(s.hit.length>0,c.thirdOnly?l===3:c.hit,m);
  for(const k of c.modes||[]){assert.ok(s.modes.includes(k),m+' missing '+k);assert.ok(s.wire.includes(k),m+' no wire '+k);}
  for(const k of c.no||[])assert.ok(!s.modes.includes(k),m+' false stage '+k);
  for(const k of c.art||[])assert.ok(s.draw.includes(k),m+' missing asset '+k);
  if(c.screen)assert.ok(s.modes.includes(-c.screen),m+' physical screen');
  if(c.id==='e-supply')assert.equal(s.grant.filter(g=>g[1]===2).length,1,m+' ally cannot claim twice');
  if(c.id==='r-break')assert.equal(s.grant.filter(g=>g[2]===10).length,1,m+' early break refund');
  if(c.id==='r-expire')assert.equal(s.grant.filter(g=>g[2]===10).length,0,m+' expiry must not refund');
  if(c.id==='f-poor')assert.equal(s.debit+s.cd,0,m+' F bypassed 50 energy');
  if(old){const prev=await battle(old.p,c,v,l,false,false);for(const k of ['hit','shield','heal','grant','ouch','debit','cd'])assert.deepEqual(s[k],prev[k],m+' changed '+k);}
  if(proof)for(const [t,u] of Object.entries(s.img))fs.writeFileSync(path.join(shots,c.id+'-'+t+'.png'),Buffer.from(u.split(',')[1],'base64'));
  out.push([m,s.hit,s.shield,s.grant]);
 }
 const branches=[];
 for(const v of [false,true]){
  const rr=await choice(cur.p,v,Boolean(shots&&v));
  for(const c of rr){
   if(c.n==='blocked-probe'&&!v)continue; // training monster cannot block.
   const pilot=['pilot-near','pilot-far','one-use'].includes(c.n),had=pilot||c.n==='native-with-ticket';
   assert.equal(c.tk,had,c.n+' validation availability');
   assert.deepEqual(c.stageInfo,pilot?[32,75]:[31,145],c.n+' placement');
   assert.equal(c.retain,c.n==='native-with-ticket',c.n+' consume rule');
   assert.equal(c.hurt,c.n!=='pilot-far',c.n+' geometry trade-off');
  }
  for(const c of rr)if(c.img){fs.writeFileSync(path.join(shots,'choice-'+c.n+'.png'),Buffer.from(c.img.split(',')[1],'base64'));delete c.img;}
  branches.push([v,rr]);
 }
 const passive=[];
 for(const v of [false,true]){
  const i=await iteration(cur.p,v,true);
  assert.ok(i.ready);assert.deepEqual(i.feedback,[3]);
  assert.deepEqual(i.hits.filter(h=>h[1]>0),[[8,60]]);
  assert.equal(i.hits.length,v?8:9);
  if(old)assert.deepEqual(i.hits,(await iteration(old.p,v,false)).hits);
  passive.push([v,i]);
 }
 assert.deepEqual(cur.errors,[]);assert.deepEqual(cur.bad,[]);if(old)assert.deepEqual(old.errors,[]);
 return {passed:out.length,baselineCompared:!!old,out,branches,passive};
}
async function clock(b){
 const {p:page,errors,bad}=await load(b,url,true),out=[];
 for(const reduced of [false,true]){
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]);
  for(const type of ['beam','ult','gale','root','vac','poor','pve','pve-ult']){
   const result=await page.evaluate(type=>{
    toTitle();startTraining('altman',!type.startsWith('pve'));
    const p=G.players[0],e=G.training.target,k=type==='pve-ult'?'ult':type==='pve'||type==='poor'?'beam':type;
    G.training.collapsed=true;G.training.freeEnergy=false;G.training.unlimitedEnergy=false;
    Object.assign(p,{x:445,y:(GT+GB)/2,hp:650,maxHp:650,meter:type==='poor'?49:k==='ult'?ultCost(1,p):130,state:'idle'});
    Object.assign(e,{x:615,y:p.y,hp:900,maxHp:900,inv:0});
    G.mols=[];G.props=[];G.pickups=[];
    ME=p;const status=()=>[G.frame,p.x,p.y,p.hp,p.meter,p.ultCool||0,p.cds[k]||0,e.x,e.y,e.hp];
    const opening=status();p.buf[k]=5;step();
    const first=pvpCinematicView();if(!first)return {cue:false,state:p.state};
    const local=type==='beam'&&typeof CINE_F_LOCAL!=='undefined'&&!!CINE_F_LOCAL.altman,registry=local?CINE_F_LOCAL:CINE_ART;
    const images=new Set(),orig=ctx.drawImage,realArt=registry.altman,rect=ctx.fillRect,set=ctx.setTransform,scale=ctx.scale;
    let inArt=false,screen=0,globalTransform=0,rendered=0;
    registry.altman=(p,c,g)=>{inArt=true;rendered++;try{return realArt(p,c,g);}finally{inArt=false;}};
    ctx.drawImage=function(img,...rest){const m=(img?.src||'').match(/\/fx\/altman-(.+)\.webp$/);if(m)images.add(m[1]);return orig.call(this,img,...rest);};
    ctx.fillRect=function(x,y,w,h){if(inArt&&w>=W*.72&&h>=H*.66)screen++;return rect.call(this,x,y,w,h);};
    ctx.setTransform=function(...a){if(inArt)globalTransform++;return set.call(this,...a);};
    ctx.scale=function(x,y){if(inArt&&(Math.abs(x)!==1||Math.abs(y)!==1))globalTransform++;return scale.call(this,x,y);};
    let frames=0,shown=null;
    try{
     while(G.cine&&frames<140){
      if(status().some((x,i)=>x!==opening[i]))throw Error('Simulation advanced during Altman '+type);
      if(frames===Math.round(first.duration*.24)||frames===Math.round(first.duration*.51))render();
      if(frames===Math.round(first.duration*.81)){render();shown=document.querySelector('canvas').toDataURL('image/png');}
      step();frames++;
     }
    }finally{ctx.drawImage=orig;ctx.fillRect=rect;ctx.setTransform=set;ctx.scale=scale;registry.altman=realArt;}
    return {cue:true,frames,duration:first.duration,reduced:first.reducedMotion,state:p.state,cost:opening[4]-p.meter,images:[...images],rendered,screen,globalTransform,local,shown};
   },type);
   if(!['beam','ult'].includes(type))assert.equal(result.cue,false,'unexpected Altman freeze '+type);
   else{
    assert.equal(result.reduced,reduced);assert.equal(result.frames,type==='ult'?109:56);assert.equal(result.duration,result.frames);
    assert.equal(result.cost,type==='ult'?120:50);
    if(type==='beam')assert.deepEqual([result.screen,result.globalTransform],[0,0],'F must retain background and camera');
    const needed=type==='ult'?(reduced?['pose-release','beta-release']:['pose-release','cards','beta-patch','beta-release']):['cards','rig',...(result.local?['pose-arm']:[])];
    for(const key of needed)assert.ok(result.images.includes(key),type+' missing '+key);
    if(!reduced&&process.env.ALTMAN_SHOTS&&result.shown){
     fs.mkdirSync(process.env.ALTMAN_SHOTS,{recursive:true});
     fs.writeFileSync(path.join(process.env.ALTMAN_SHOTS,'cine-'+type+'.png'),Buffer.from(result.shown.split(',')[1],'base64'));
    }
   }
   const {shown,...r}=result;out.push({type,...r});
  }
 }
 assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);return {cinematics:out};
}
async function online(b){
 const host=await(await b.createBrowserContext()).newPage(),guest=await(await b.createBrowserContext()).newPage(),errs=[];
 for(const p of [host,guest]){p.on('pageerror',e=>errs.push(e.message));await p.goto(url);}
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>!!NET.room&&!!NET.code,{timeout:15000});
 await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:17000});
 await guest.evaluate(()=>{MYLINE=['altman'];sendLine();});
 await host.evaluate(()=>{MYLINE=['ranger'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,850));await host.evaluate(()=>startRoom());
 for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='altman',{timeout:15000});
 const out=[];
 for(const [slot,dx,mode] of [['vac',90,1],['gale',95,54],['root',110,21],['beam',122,32],['ult',121,41]]){
  const freeze=slot==='beam'||slot==='ult';
  if(freeze)await host.waitForFunction(()=>G.frame>=(G.cineNext||0)&&G.hitstop===0,{timeout:7500});
  await host.evaluate(({slot,dx})=>{
   const [a,p]=G.players,y=(GT+GB)/2;
   Object.assign(a,{x:650-dx,y,z:0,inv:0,state:'idle',hp:650,maxHp:650,vx:0,vy:0,vz:0,barrier:0,guard:0,pinUntil:0});
   Object.assign(p,{x:650,y,z:0,inv:0,state:'idle',cast:null,face:-1,meter:slot==='ult'?ultCost(1,p):128,hp:slot==='root'?540:650,maxHp:650,vx:0,vy:0,vz:0,pinUntil:0});
  },{slot,dx});
  await guest.evaluate(slot=>{if(slot==='beam')devPress(DEV.solo,'down');devPress(DEV.solo,slot);},slot);
  if(freeze){
   for(const p of [host,guest])await p.waitForFunction(slot=>pvpCinematicView()?.slot===slot&&G.players[0].hp===650,{timeout:9000},slot);
   const c=await guest.evaluate(()=>({draw:typeof CINE_ART.altman,duration:pvpCinematicView().duration}));
   assert.deepEqual(c,{draw:'function',duration:slot==='ult'?109:56});
  }
  await guest.waitForFunction(({slot,mode})=>G.hk.some(o=>o.by?.cls==='altman'&&(slot==='vac'?o.kind==='new-screen'&&o.b===mode:o.kind==='new-grid'&&o.a===mode)),{timeout:9000},{slot,mode});
  if(slot==='beam'){
   const stage=await guest.evaluate(()=>{const p=G.players[1],o=G.hk.find(o=>o.by===p&&o.kind==='new-grid'&&o.a===32);return {dx:p.x-o.x,spent:!G.hk.some(o=>o.by===p&&o.a===54&&o.kind==='new-grid')};});
   assert.deepEqual(stage,{dx:75,spent:true});
   await guest.evaluate(()=>devRelease(DEV.solo,'down'));
  }
  if(slot==='vac')await guest.waitForFunction(()=>G.players[1].barrier===9,{timeout:9000});
  else if(slot==='root')await guest.waitForFunction(()=>G.players[1].hp>540&&G.hk.some(o=>o.kind==='new-grid'&&o.a===55&&o.tg===G.players[1]),{timeout:9000});
  else await guest.waitForFunction(()=>G.players[0].hp<650,{timeout:9000});
  if(slot==='ult')await guest.waitForFunction(()=>!G.hk.some(o=>o.by?.cls==='altman'&&o.kind==='new-grid'&&o.a>=41&&o.a<=43),{timeout:9000});
  const i=slot==='vac'||slot==='root'?1:0,a=await host.evaluate(i=>displayHp(G.players[i].hp),i),z=await guest.evaluate(i=>G.players[i].hp,i);
  assert.equal(a,z,slot+' authority HP mismatch');out.push({slot,host:a,guest:z,freeze});
 }
 assert.deepEqual(errs,[]);return {online:out};
}
(async()=>{
 const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{console.log(JSON.stringify(await (process.env.ALTMAN_ONLINE?online(b):process.env.ALTMAN_CLOCK?clock(b):gameplay(b))));}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
