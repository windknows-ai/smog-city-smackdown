const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:52623/',baseline=process.argv[3];
const assets=['pose-release-birds','pose-plant','pose-ward','pose-cock','pose-throw','pose-tree','huginn-1','huginn-2','huginn-3','muninn-1','muninn-2','muninn-3','gate','shield','spear','roots'];
const cases=[
 {id:'q-both',slot:'gale',dx:152,hit:1,mark:true,modes:['bird-0','bird-1','mark'],art:['pose-release-birds','huginn-1','huginn-2','huginn-3','muninn-1','muninn-2','muninn-3'],shots:[7,13,18]},
 {id:'q-one-depth',slot:'gale',dx:180,dy:56,hit:1,mark:true},
 {id:'q-avoided',slot:'gale',dx:144,avoid:184,hit:1,pvpHit:0,mark:true},
 {id:'q-miss',slot:'gale',dx:170,dy:-71,hit:0,mark:false,no:['mark']},
 {id:'q-passive',slot:'gale',dx:46,basic:68,hit:2,mark:true,pay:1,modes:['return-feather'],shots:[75]},
 {id:'e-first-entry',slot:'root',dx:128,enter:47,hit:1,modes:['gate','gate-bind'],art:['pose-plant','gate'],shots:[19,48]},
 {id:'e-guarded-first',slot:'root',dx:130,enter:46,avoid:64,hit:1,pvpHit:0,noPvp:['gate-bind','gate-hit']},
 {id:'e-air',slot:'root',dx:128,enter:41,air:47,hit:1,pvpPin:false},
 {id:'e-miss',slot:'root',dx:129,dy:70,hit:0,no:['gate-bind','gate-hit']},
 {id:'r-both',slot:'vac',dx:480,ally:101,hit:0,shielded:[0,2],art:['pose-ward','shield'],shots:[11,42]},
 {id:'r-just-outside',slot:'vac',dx:440,ally:218,hit:0,shielded:[0]},
 {id:'r-stronger-existing',slot:'vac',dx:440,ally:87,existing:54,hit:0,shielded:[]},
 {id:'r-break',slot:'vac',dx:120,ally:83,breakAt:71,hit:0,shielded:[0,2],broken:true,shots:[75]},
 {id:'f-spear',slot:'beam',dx:225,hit:1,modes:['spear','spear-hit'],art:['pose-cock','pose-throw','spear'],shots:[16,26,32]},
 {id:'f-marked',slot:'beam',dx:225,initMark:true,hit:1,modes:['spear','spear-marked'],mark:true,shots:[33]},
 {id:'f-outside-lane',slot:'beam',dx:225,dy:45,hit:0,no:['spear-hit','spear-marked']},
 {id:'f-no-energy',slot:'beam',dx:200,energy:49,hit:0,no:['spear']},
 {id:'ult-layered',slot:'ult',dx:114,hit:2,modes:['roots-1','roots-2','roots-3','roots-bind'],art:['pose-tree','roots'],shots:[30,73,111,140]},
 {id:'ult-last',slot:'ult',dx:378,hit:1},
 {id:'ult-out',slot:'ult',dx:-245,hit:0,no:['roots-bind']},
];
async function load(b,u,proof){
 const p=await b.newPage(),errors=[],bad=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&/\/fx\/odin-/.test(r.url()))bad.push(r.url());});
 await p.setViewport({width:1200,height:675});
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});
 await p.goto(u,{waitUntil:'load'});
 await p.evaluate(()=>warmCombatFighter('odin'));
 await p.waitForFunction(()=>CLASSES.odin&&ART.odin&&SPR.odin,{timeout:13000,polling:75});
 if(proof)await p.evaluate(async assets=>{
  for(const k of assets){
   const img=new Image();img.src='fx/odin-'+k+'.webp';try{await img.decode();}catch{throw Error('Missing Odin painting: '+k);}
   const c=document.createElement('canvas');c.width=c.height=1;const g=c.getContext('2d');g.drawImage(img,0,0);
   if(img.naturalWidth<20||img.naturalHeight<11||g.getImageData(0,0,1,1).data[3])throw Error('Odin painting padding or resolution: '+k);
  }
 },assets);
 return {p,errors,bad};
}
async function fight(page,c,versus,level,view,proof){
 return page.evaluate(({c,versus,level,view,proof})=>{
  delete CINE_PROFILE.odin; // Native simulation parity. Separate tests run without this override.
  toTitle();startTraining('odin',versus);
  Object.assign(G.training,{level,invincible:false,unlimitedEnergy:false,freeEnergy:false,noCooldown:false,collapsed:true});
  const a=G.players[0],e=G.training.target,x=390,y=(GT+GB)/2,ex=x+c.dx,ey=y+(c.dy||0);
  const energy=c.slot==='ult'?ultCost(1,a):c.energy??115;
  Object.assign(a,{x,y,z:0,inv:0,meter:energy,face:1,state:'idle',vx:0,vy:0,vz:0,hp:650,maxHp:650});
  Object.assign(e,{x:ex,y:ey,z:0,hp:900,maxHp:900,inv:0,state:e.isP?'idle':'move',face:-1,vx:0,vy:0,vz:0});
  if(c.ally){
   spawnTrainingAlly();
   Object.assign(G.training.ally,{x:x-c.ally,y,z:0,hp:650,maxHp:650,inv:0,vx:0,vy:0,vz:0,barrier:c.existing||0,barrierT:c.existing?300:0});
  }
  if(c.existing){a.barrier=c.existing;a.barrierT=300;}
  if(c.initMark){e.odinBy=a;e.odinMark=G.frame+240;}
  ME=a;a.buf[c.slot]=5;
  const out={hit:[],self:[],bar:[],marks:[],discipline:[],geom:[],modes:[],broke:[],shielded:[],draw:[],wire:[],img:{}};
  const modes=new Set(),wire=new Set(),draw=new Set(),actual=new Set(),shielded=new Set(),orig=ctx.drawImage,oldGain=gainMeter;
  const fmt=n=>+n.toFixed(4);let debit=0,cd=0,lastMark=c.initMark?e.odinMark:0,lastWard='',regen=0,lastRegen=0;
  ctx.drawImage=function(i,...rest){const k=(i?.src||'').match(/\/fx\/odin-(.+)\.webp$/)?.[1];if(k)draw.add(k);return orig.call(this,i,...rest);};
  gainMeter=(p,points,flag)=>{if(p===a&&points===3&&flag)regen++;return oldGain(p,points,flag);};
  try{
   for(let t=0;t<181;t++){
    const hp=e.hp;
    if(c.basic===t){a.state='idle';a.t=0;a.x=x;a.buf.light=5;e.inv=0;}
    const outside=c.enter&&(t<c.enter||t>=c.enter+9&&t<c.enter+25);
    Object.assign(e,{x:outside?ex+283:ex,y:ey,z:c.air||0,vx:0,vy:0,vz:0});
    if(c.avoid&&t<c.avoid&&versus){e.state='cast';e.cast='parry';e.t=6;e.inv=0;}else if(c.avoid&&t===c.avoid&&versus){e.state='idle';e.cast=null;e.inv=0;}
    G.mols=[];G.props=[];G.pickups=[];
    if(c.breakAt===t){
     for(const p of [a,G.training.ally])if(p){const was=p.hp;p.inv=0;
      if(versus)hitPvP(p,{by:e,dmg:110,id:'H',el:'steel'},-1);else hurtPlayer(p,110,-1,0,'steel');
      out.self.push([p.idx,fmt(was-p.hp),p.barrier]);
     }
    }
    step();
    if(!t){a.buf[c.slot]=0;debit=fmt(energy-a.meter);cd=c.slot==='ult'?a.ultCool:a.cds[c.slot]||0;}
    if(c.basic===t)a.buf.light=0;
    if(hp!==e.hp)out.hit.push([t+1,fmt(hp-e.hp),e.state,e.stun||0,Math.max(0,(e.pinUntil||0)-G.frame)]);
    if(e.odinMark!==lastMark){lastMark=e.odinMark;out.marks.push([t+1,(e.odinMark||0)-G.frame,e.odinBy===a]);}
    if(regen!==lastRegen){lastRegen=regen;out.discipline.push([t+1,regen]);}
    const ward=[a.barrier||0,G.training.ally?.barrier||0].map(fmt);
    if(ward.join(',')!==lastWard){lastWard=ward.join(',');out.bar.push([t+1,...ward]);}
    for(const o of G.hk.filter(o=>o.by===a&&o.kind.startsWith('odin'))){
     const mode=o.kind==='odinSpear'?'spear':o.kind==='odinGlyph'?(o.z<=1?'gate':'roots-'+(o.z-10)):({40:'mark',41:'return-feather',42:'ward',43:'spear-hit',44:'spear-marked',45:'gate-bind',46:'gate-hit',47:'roots-bind'})[o.z]||'bird-'+o.b;
     modes.add(mode);
     if(o.z===42&&o.tg){
      shielded.add(o.tg.idx);if(o.a===1&&!out.broke.includes(o.tg.idx))out.broke.push(o.tg.idx);
     }
     if((o.kind==='odinGlyph'||o.kind==='odinSpear')&&!actual.has(o)){actual.add(o);out.geom.push([t+1,o.x,o.y,o.r,o.a,o.b]);}
     if(view&&!wire.has(mode)){
      const n=unpackSkillFx(packSkillFx(o));
      if(n.kind!==o.kind||n.z!==o.z||n.b!==o.b||n.by!==a||o.tg&&n.tg!==o.tg)throw Error('Odin wire '+mode);
      wire.add(mode);ctx.save();try{HKD[n.kind].draw(n);}finally{ctx.restore();}
     }
    }
    if(view&&(t<32||t%3===0||c.shots?.includes(t+1))){G.wipe=G.flash=0;render();}
    if(proof&&c.shots?.includes(t+1))out.img[t+1]=document.querySelector('canvas').toDataURL('image/png');
    if(![a.x,a.y,a.hp,e.hp,a.meter].every(Number.isFinite))throw Error('Odin produced non-finite player state');
   }
  }finally{ctx.drawImage=orig;gainMeter=oldGain;}
  return {...out,modes:[...modes],draw:[...draw],wire:[...wire],shielded:[...shielded],debit,cd,mark:e.odinBy===a&&e.odinMark>G.frame};
 },{c,versus,level,view,proof});
}
async function gameplay(b){
 const current=await load(b,url,true),old=baseline&&await load(b,baseline,false),shots=process.env.ODIN_SHOTS,out=[];
 if(shots)fs.mkdirSync(shots,{recursive:true});
 for(const [versus,level] of [[false,1],[false,3],[true,1]])for(const c of cases){
  const proof=Boolean(shots&&!versus&&level===1&&c.shots),m=c.id+' '+(versus?'PvP':'PvE')+level;
  const s=await fight(current.p,c,versus,level,true,proof);
  assert.equal(s.hit.length,versus?c.pvpHit??c.hit:c.hit,m+' '+JSON.stringify(s.hit));
  if(c.mark!==undefined)assert.equal(s.mark,c.mark,m+' scout state');
  if(c.pay!==undefined)assert.equal(s.discipline.length,c.pay,m+' passive refund');
  if(c.pvpPin===false&&versus)assert.ok(s.hit[0][4]===0,m+' no invented aerial control');
  for(const k of c.modes||[]){assert.ok(s.modes.includes(k),m+' missing '+k);assert.ok(s.wire.includes(k),m+' missing wire '+k);}
  for(const k of [...(c.no||[]),...(versus?c.noPvp||[]:[])])assert.ok(!s.modes.includes(k),m+' fake '+k);
  for(const k of c.art||[])assert.ok(s.draw.includes(k),m+' missing asset '+k);
  if(c.shielded)assert.deepEqual(s.shielded,c.shielded,m+' shield recipients');
  if(c.broken)assert.deepEqual(s.broke,[0,2],m+' actual shield break');
  if(c.id==='f-no-energy')assert.equal(s.debit+s.cd,0,m+' F energy bypass');
  if(old){const r=await fight(old.p,c,versus,level,false,false);for(const k of ['self','bar','geom','marks','mark','discipline','debit','cd'])assert.deepEqual(s[k],r[k],m+' changed '+k);if(process.env.ODIN_ROOT_PROOF)assert.deepEqual(s.hit.map(x=>x.slice(0,4)),r.hit.map(x=>x.slice(0,4)),m+' non-control hit changed');else assert.deepEqual(s.hit,r.hit,m+' hit changed');}
  if(proof)for(const [t,u] of Object.entries(s.img))fs.writeFileSync(path.join(shots,c.id+'-'+t+'.png'),Buffer.from(u.split(',')[1],'base64'));
  out.push([m,s.hit,s.bar,s.marks]);
 }
 assert.deepEqual(current.errors,[]);assert.deepEqual(current.bad,[]);if(old)assert.deepEqual(old.errors,[]);
 return {passed:out.length,baselineCompared:!!old,out};
}
async function clock(b){
 const {p:page,errors,bad}=await load(b,url,true),out=[];
 for(const reduced of [false,true]){
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]);
  for(const type of ['beam','ult','gale','root','vac','poor','pve']){
   const result=await page.evaluate(type=>{
    if(typeof CINE_ART.odin!=='function'||!CINE_PROFILE.odin?.ult)throw Error('Odin PvP profile not registered');
    toTitle();startTraining('odin',type!=='pve');
    const p=G.players[0],e=G.training.target,k=type==='pve'||type==='poor'?'beam':type;
    G.training.collapsed=true;G.training.freeEnergy=false;G.training.unlimitedEnergy=false;
    Object.assign(p,{x:445,y:(GT+GB)/2,hp:650,maxHp:650,meter:type==='poor'?49:type==='ult'?ultCost(1,p):130,state:'idle'});
    Object.assign(e,{x:615,y:p.y,hp:900,maxHp:900,inv:0});
    G.mols=[];G.props=[];G.pickups=[];
    ME=p;const status=()=>[G.frame,p.x,p.y,p.hp,p.meter,p.ultCool||0,p.cds[k]||0,e.x,e.y,e.hp];
    const opening=status();p.buf[k]=5;step();
    const first=pvpCinematicView();if(!first)return {cue:false,state:p.state};
    const local=type==='beam'&&typeof CINE_F_LOCAL!=='undefined'&&!!CINE_F_LOCAL.odin;
    const registry=local?CINE_F_LOCAL:CINE_ART;
    const images=new Set(),orig=ctx.drawImage,realArt=registry.odin,rect=ctx.fillRect,set=ctx.setTransform,scale=ctx.scale,stroke=ctx.stroke;
    let inArt=false,screen=0,globalTransform=0,rendered=0,strokes=0;
    registry.odin=(p,c,g)=>{inArt=true;rendered++;try{return realArt(p,c,g);}finally{inArt=false;}};
    ctx.drawImage=function(img,...rest){const m=(img?.src||'').match(/\/fx\/odin-(.+)\.webp$/);if(m)images.add(m[1]);return orig.call(this,img,...rest);};
    ctx.stroke=function(...a){if(inArt)strokes++;return stroke.call(this,...a);};
    ctx.fillRect=function(x,y,w,h){if(inArt&&w>=W*.72&&h>=H*.66)screen++;return rect.call(this,x,y,w,h);};
    ctx.setTransform=function(...a){if(inArt)globalTransform++;return set.call(this,...a);};
    ctx.scale=function(x,y){if(inArt&&(Math.abs(x)!==1||Math.abs(y)!==1))globalTransform++;return scale.call(this,x,y);};
    let frames=0,shown=null;
    try{
     while(G.cine&&frames<135){
      if(status().some((x,i)=>x!==opening[i]))throw Error('Simulation advanced during Odin '+type);
      if(frames===Math.round(first.duration*.34))render();
      if(frames===Math.round(first.duration*.78)){render();shown=document.querySelector('canvas').toDataURL('image/png');}
      step();frames++;
     }
    }finally{ctx.drawImage=orig;ctx.fillRect=rect;ctx.setTransform=set;ctx.scale=scale;ctx.stroke=stroke;registry.odin=realArt;}
    return {cue:true,frames,duration:first.duration,reduced:first.reducedMotion,state:p.state,cost:opening[4]-p.meter,images:[...images],rendered,screen,globalTransform,strokes,local,shown};
   },type);
   if(!['beam','ult'].includes(type))assert.equal(result.cue,false,'unexpected Odin freeze '+type);
   else{
    assert.equal(result.reduced,reduced);assert.equal(result.frames,type==='ult'?110:84);assert.equal(result.duration,result.frames);
    assert.equal(result.cost,type==='ult'?120:50);
    if(type==='beam'){assert.ok(result.rendered>=2&&result.strokes>=12,'Odin local F trace was not drawn');assert.deepEqual([result.screen,result.globalTransform],[0,0],'F may not darken the entire stage or change the camera');}
    for(const a of type==='ult'?['pose-tree','roots']:result.local?['pose-cock']:[])assert.ok(result.images.includes(a),type+' missing '+a);
    if(!reduced&&process.env.ODIN_SHOTS&&result.shown){
     fs.mkdirSync(process.env.ODIN_SHOTS,{recursive:true});
     fs.writeFileSync(path.join(process.env.ODIN_SHOTS,'cine-'+type+'.png'),Buffer.from(result.shown.split(',')[1],'base64'));
    }
   }
   const {shown,...info}=result;out.push({type,...info});
  }
 }
 assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);return {cinematics:out};
}
async function online(b){
 const host=await(await b.createBrowserContext()).newPage(),guest=await(await b.createBrowserContext()).newPage(),errs=[];
 for(const p of [host,guest]){p.on('pageerror',e=>errs.push(e.message));await p.goto(url);}
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>!!NET.room&&!!NET.code,{timeout:15000});
 await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:17000});
 await guest.evaluate(()=>{MYLINE=['odin'];sendLine();});
 await host.evaluate(()=>{MYLINE=['ranger'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,850));await host.evaluate(()=>startRoom());
 for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='odin',{timeout:15000});
 const out=[];
 for(const [slot,dx,mode] of [['gale',155,40],['root',128,45],['vac',65,42],['beam',185,42],['ult',113,11]]){
  const freeze=slot==='beam'||slot==='ult';
  if(freeze)await host.waitForFunction(()=>G.frame>=(G.cineNext||0)&&G.hitstop===0,{timeout:7500});
  await host.evaluate(({slot,dx})=>{
   const [a,p]=G.players,y=(GT+GB)/2;
   Object.assign(a,{x:650-dx,y,z:0,inv:0,state:'idle',hp:650,maxHp:650,vx:0,vy:0,vz:0,barrier:0,guard:0,pinUntil:0});
   Object.assign(p,{x:650,y,z:0,inv:0,state:'idle',cast:null,face:-1,meter:slot==='ult'?ultCost(1,p):128,hp:650,maxHp:650,vx:0,vy:0,vz:0,pinUntil:0});
  },{slot,dx});
  await guest.evaluate(slot=>devPress(DEV.solo,slot),slot);
  if(freeze){
   for(const p of [host,guest])await p.waitForFunction(slot=>pvpCinematicView()?.slot===slot&&G.players[0].hp===650,{timeout:9000},slot);
   const c=await guest.evaluate(()=>({draw:typeof CINE_ART.odin,duration:pvpCinematicView().duration}));
   assert.deepEqual(c,{draw:'function',duration:slot==='ult'?110:84});
  }
  await guest.waitForFunction(({slot,mode})=>G.hk.some(o=>o.by?.cls==='odin'&&o.z===mode&&o.kind===(slot==='beam'?'odinSpear':slot==='ult'?'odinGlyph':'odinBird')),{timeout:9000},{slot,mode});
  if(slot==='vac'){
   await guest.waitForFunction(()=>G.players[1].barrier===14&&G.hk.some(o=>o.kind==='odinBird'&&o.z===42&&o.tg===G.players[1]),{timeout:9000});
   await host.evaluate(()=>{const [a,p]=G.players;p.inv=0;hitPvP(p,{by:a,dmg:90,id:'H',el:'steel'},-1);});
   await guest.waitForFunction(()=>G.players[1].barrier===0&&G.hk.some(o=>o.kind==='odinBird'&&o.z===42&&o.a===1),{timeout:9000});
  }else await guest.waitForFunction(()=>G.players[0].hp<650,{timeout:9000});
  if(process.env.ODIN_ROOT_PROOF&&['root','ult'].includes(slot)){
   await host.waitForFunction(()=>{const e=G.players[0];return e?.state==='idle'&&e.pinUntil-G.frame>=40&&!G.ultStage?.anchors.has(e.uid);},{timeout:4500});
   await guest.waitForFunction(()=>!!(G.players[0]?.netStatus&STATUS_FX.root),{timeout:3000});
   const end=await host.evaluate(()=>{
    const e=G.players[0],end=e.pinUntil,previous=step;window.odinRootMotion={start:e.x,end,pinned:null,released:null};
    step=function(...args){const r=previous.apply(this,args),w=window.odinRootMotion;
      if(G.frame===end-1)w.pinned=[e.x,pinned(e),!!e.inp?.held?.left,!!G.ultStage?.anchors.has(e.uid)];
      if(G.frame===end+6){w.released=[e.x,pinned(e),!!e.inp?.held?.left];step=previous;}
      return r;};return end;
   });
   await host.bringToFront();await host.keyboard.down('ArrowLeft');
   await host.waitForFunction(()=>!!window.odinRootMotion?.released,{timeout:4500});
   await host.keyboard.up('ArrowLeft');
   const w=await host.evaluate(()=>window.odinRootMotion);
   assert.deepEqual(w.pinned,[w.start,true,true,false]);assert.equal(w.released[1],false);assert.equal(w.released[2],true);
   assert.ok(w.released[0]<w.start-5,JSON.stringify(w));
   await guest.waitForFunction(x=>!(G.players[0]?.netStatus&STATUS_FX.root)&&G.players[0].x<x-5,{timeout:3500},w.start);
   console.log('PASS linked actual post-opening held movement '+slot+' '+JSON.stringify(w));
  }
  if(slot==='ult')await guest.waitForFunction(()=>!G.hk.some(o=>o.by?.cls==='odin'&&o.kind==='odinGlyph'&&o.z>=11&&o.z<=13),{timeout:9000});
  if(slot==='beam')await guest.waitForFunction(()=>!G.hk.some(o=>o.by?.cls==='odin'&&o.kind==='odinSpear'),{timeout:9000});
  const i=slot==='vac'?1:0,a=await host.evaluate(i=>displayHp(G.players[i].hp),i),z=await guest.evaluate(i=>G.players[i].hp,i);
  assert.equal(a,z,slot+' authority HP mismatch');out.push({slot,host:a,guest:z,freeze});
 }
 assert.deepEqual(errs,[]);return {online:out};
}
async function onlineShield(b){
 const [host,foe,ally]=await Promise.all(Array.from({length:3},async()=>await(await b.createBrowserContext()).newPage())),errs=[];
 for(const p of [host,foe,ally]){p.on('pageerror',e=>errs.push(e.message));await p.goto(url);}
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>NET.room&&NET.code,{timeout:15000});
 const code=await host.evaluate(()=>NET.code);
 for(const [p,fighter,count] of [[foe,'ranger',2],[ally,'musk',3]]){
  await p.evaluate(code=>netJoin(code),code);await p.waitForFunction(()=>!!NET.hostPeer,{timeout:18000});
  await p.evaluate(id=>{MYLINE=[id];sendLine();},fighter);
  await host.waitForFunction(n=>G.players.length===n,{timeout:9000},count);
 }
 await host.evaluate(()=>{MYLINE=['odin'];sendLine();RULES.mode=2;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,850));await host.evaluate(()=>startRoom());
 for(const p of [host,foe,ally])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.pvp.teams&&G.players.length===3,{timeout:15000});
 await host.evaluate(()=>{
  const [a,e,q]=G.players,y=(GT+GB)/2;
  if(!sameSide(a,q)||sameSide(a,e)||a.cls!=='odin'||q.cls!=='musk')throw Error('unexpected team assignment');
  for(const [p,x] of [[a,485],[e,535],[q,408]])Object.assign(p,{x,y,z:0,inv:0,state:'idle',hp:650,maxHp:650,vx:0,vy:0,vz:0,barrier:0,guard:0,pinUntil:0});
  devPress(DEV.solo,'vac');
 });
 for(const p of [host,foe,ally])await p.waitForFunction(()=>{
  const [a,e,q]=G.players;
  return a.barrier===14&&e.barrier===0&&q.barrier===8&&G.hk.some(o=>o.by===a&&o.kind==='odinBird'&&o.z===42&&o.tg===q)&&!G.hk.some(o=>o.by===a&&o.z===42&&o.tg===e);
 },{timeout:9000});
 await host.evaluate(()=>{const [,e,q]=G.players;q.inv=0;hitPvP(q,{by:e,dmg:84,id:'H',el:'steel'},-1);});
 for(const p of [host,foe,ally])await p.waitForFunction(()=>{
  const [a,,q]=G.players;
  return a.barrier===14&&q.barrier===0&&G.hk.some(o=>o.by===a&&o.kind==='odinBird'&&o.z===42&&o.tg===q&&o.a===1);
 },{timeout:9000});
 assert.deepEqual(errs,[]);return {teamShield:{peers:3,caster:14,ally:8,opponent:0,allyBreak:true}};
}
(async()=>{
 const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{console.log(JSON.stringify(await (process.env.ODIN_TEAM?onlineShield(b):process.env.ODIN_ONLINE?online(b):process.env.ODIN_CLOCK?clock(b):gameplay(b))));}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
