'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:52753/',base=process.argv[3],shots=process.env.NAIWA_SHOTS;
function save(name,img){if(!shots||!img)return;fs.mkdirSync(shots,{recursive:true});fs.writeFileSync(path.join(shots,name+'.png'),Buffer.from(img.split(',')[1],'base64'));}
const cases=[
 {id:'q-arc-landing',key:'gale',dx:249,ally:213,art:['pose-squat','pose-hop','pose-land','landing','milk-shell'],frames:[5,11,19,28]},
 {id:'q-actual-shield-break',key:'gale',dx:249,ally:214,breakAt:42},
 {id:'q-depth-miss',key:'gale',dx:249,dy:70,ally:213,allyY:63,hit:false},
 {id:'q-second-hop',key:'gale',x:246,dx:402,art:['pose-hop','landing']},
 {id:'q-clamped-edge',key:'gale',x:870,dx:58,ally:-45},
 {id:'e-tongue',key:'root',dx:175,dy:-30,art:['pose-tongue','tongue-shaft','tongue-tip','milk-drop'],frames:[5,8,15]},
 {id:'e-outside-depth',key:'root',dx:176,dy:52,hit:false,art:['tongue-shaft','tongue-tip']},
 {id:'e-backward',key:'root',dx:-160,hit:false},
 {id:'e-far-target',key:'root',dx:330,art:['tongue-shaft']},
 {id:'e-two-targets',key:'root',dx:154,dy:-19,other:226,otherY:28},
 {id:'r-valid-edge',key:'vac',dx:70,dy:47,ally:72,allyY:45,art:['pose-pour','dribble','pool','foam-bind'],frames:[5,11,26,42]},
 {id:'r-outside-depth',key:'vac',dx:70,dy:58,ally:70,allyY:60},
 {id:'r-enters-twice',key:'vac',dx:70,dy:0,move:[42,68],ally:75,allyY:0},
 {id:'f-cone-front',key:'beam',dx:166,dy:62,art:['pose-inhale','pose-throat','pose-croak','air-ridge','air-trail'],frames:[7,11,17,25]},
 {id:'f-narrow-start',key:'beam',dx:66,dy:61,hit:false},
 {id:'f-cone-past-end',key:'beam',dx:381,dy:0,hit:false},
 {id:'f-cone-back',key:'beam',dx:-125,hit:false},
 {id:'f-poor',key:'beam',dx:130,energy:49,hit:false},
 {id:'u-real-flood',key:'ult',x:365,dx:206,ally:-131,allyY:30,art:['pose-reach','pose-lift','pose-flood','bottle','flood','cascade'],frames:[6,26,40,49,61,75]},
 {id:'u-outside-flood',key:'ult',x:55,dx:822,ally:768,hit:false}
];
async function load(b,u,inspect,suspend=true){
 const p=await b.newPage(),errors=[],bad=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&/\/fx\/naiwa-v2-/.test(r.url()))bad.push(r.url());});
 await p.setViewport({width:1200,height:675});if(suspend)await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});
 await p.goto(u,{waitUntil:'load'});await p.waitForFunction(()=>CLASSES.naiwa&&SPR.naiwa,{timeout:14000,polling:75});
 if(inspect)await p.waitForFunction(()=>typeof NAIWA_ART!=='undefined'&&NAIWA_ART.ready(),{timeout:4800,polling:75});
 return {p,errors,bad};
}
async function battle(page,c,pvp,lv,view){
 return page.evaluate(({c,pvp,lv,view,proof})=>{
  CINE_PROFILE.naiwa=undefined;toTitle();startTraining('naiwa',pvp);
  Object.assign(G.training,{level:lv,collapsed:true,invincible:false,freeEnergy:false,unlimitedEnergy:false,noCooldown:false});
  const p=G.players[0],e=G.training.target,x=c.x??410,y=(GT+GB)/2,d=c.face||1,ex=x+c.dx,ey=y+(c.dy||0),energy=c.key==='ult'?ultCost(1,p):c.energy??130;
  const set=(e,xx,yy,health)=>Object.assign(e,{x:xx,y:yy,z:0,inv:0,hp:health,maxHp:health>=900?health:650,state:e.isP?'idle':'move',face:e===p?d:-d,vx:0,vy:0,vz:0,rooted:0,pinUntil:0,stun:0,trainingDummy:e!==p&&!e.isP});
  set(p,x,y,524);p.meter=energy;set(e,ex,ey,900);
  if(c.ally){spawnTrainingAlly();set(G.training.ally,x+c.ally,y+(c.allyY||0),485);}
  const ally=G.training.ally;
  let e2;
  if(c.other){
   if(pvp){e2=mkPlayer(3,[],'solo',null,'ranger');placeTrainingFighter(e2);Object.assign(e2,{trainingOpponent:true,trainingDummy:true});}
   else e2=spawn('gob',true);
   set(e2,x+c.other,y+(c.otherY||0),930);
  }
  const out={hit:[],hit2:[],pin:[],pos:[],move:[],shield:[],heal:[],mode:[],art:[],img:{},cost:0,cd:0};
  const seen=new Set(),art=new Set(),di=ctx.drawImage,rnd=Math.random,oldHeal=healP;
  let f=0,seed=1871,pin0=0,lastShield='';
  Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  healP=(q,v)=>{const h=q.hp,res=oldHeal(q,v);if((q===p||q===ally)&&q.hp>h)out.heal.push([f,q===p?'self':'ally',+(q.hp-h).toFixed(4)]);return res;};
  ctx.drawImage=function(im,...r){const m=im?.src?.match(/\/fx\/naiwa-v2-(.+)\.webp$/);if(m)art.add(m[1]);return di.call(this,im,...r);};
  p.buf[c.key]=5;ME=p;
  try{
   const limit=c.key==='vac'?250:105;
   for(f=1;f<=limit;f++){
    const eY=ey+(c.move&&f>=c.move[0]&&f<c.move[1]?73:0),a=e.hp,b=e2?.hp;
    Object.assign(e,{x:ex,y:eY,z:0,vx:0,vy:0,vz:0});
    if(e2)Object.assign(e2,{x:x+c.other,y:y+(c.otherY||0),z:0,vx:0,vy:0,vz:0});
    if(ally){ally.x=x+c.ally;ally.y=y+(c.allyY||0);ally.vx=ally.vy=0;}
    if(ally&&f===c.breakAt){
      if(pvp)hitPvP(ally,{by:e,dmg:90,id:'H',el:'steel'},-1);
      else hurtPlayer(ally,90,-1,0,'steel',e);
    }
    G.mols=[];G.props=[];G.pickups=[];step();
    if(f===1){p.buf[c.key]=0;out.cost=+(energy-p.meter).toFixed(4);out.cd=c.key==='ult'?p.ultCool:p.cds[c.key]||0;}
    if(a!==e.hp)out.hit.push([f,+(a-e.hp).toFixed(4),e.state,e.stun||0]);
    if(e2&&b!==e2.hp)out.hit2.push([f,+(b-e2.hp).toFixed(4),e2.state,e2.stun||0]);
    if(e.x!==ex||e.y!==eY||e2&&e2.x!==x+c.other)out.move.push([f,e.x,e.y,e2?.x??null,e2?.y??null]);
    if(e.pinUntil>pin0){pin0=e.pinUntil;out.pin.push([f,e.pinUntil-G.frame]);}
    if([1,5,10,18,24,33,48].includes(f))out.pos.push([f,p.x,p.y,p.z,p.face]);
    const s=[p.barrier||0,ally?.barrier||0].join('/');
    if(s!==lastShield){lastShield=s;out.shield.push([f,s]);}
    if(view){
     for(const o of G.hk.filter(o=>o.by===p&&['milk','tongue','mwave','croak'].includes(o.kind))){
      const id=o.kind+':'+o.a+':'+o.b;
      if(seen.has(id))continue;
      seen.add(id);const test=unpackSkillFx(packSkillFx(o));
      if(test.kind!==o.kind||test.a!==o.a||test.b!==o.b||test.pts?.length!==o.pts?.length||test.tgs?.length!==o.tgs?.length||o.tg&&test.tg!==o.tg)throw Error('bad custom wire '+id);
      ctx.save();try{HKD[o.kind].draw(test);HKD[o.kind].foreground?.(test);}finally{ctx.restore();}
     }
     if(f<=31||f%4===0||c.frames?.includes(f)){const before=seed;G.flash=G.wipe=0;try{render();}finally{seed=before;}}
     if(proof&&c.frames?.includes(f))out.img[f]=document.querySelector('canvas').toDataURL('image/png');
    }
    if(![p.x,p.y,p.z,p.hp,e.hp,p.meter].every(Number.isFinite))throw Error('nonfinite native state');
   }
  }finally{ctx.drawImage=di;Math.random=rnd;healP=oldHeal;}
  return {...out,mode:[...seen],art:[...art]};
 },{c,pvp,lv,view,proof:Boolean(shots&&pvp&&lv===1)});
}
async function passive(page,v,view){
 return page.evaluate(({v,view})=>{
  toTitle();startTraining('naiwa',v);Object.assign(G.training,{level:1,invincible:false,collapsed:true});
  const p=G.players[0],e=G.training.target,y=(GT+GB)/2;
  Object.assign(p,{x:410,y,z:0,hp:230,maxHp:650,inv:0,state:'idle'});
  Object.assign(e,{x:795,y,z:0,hp:900,maxHp:900,inv:0});
  const dr=ctx.drawImage,old=healP,trace=[],paint=new Set();
  ctx.drawImage=function(im,...a){const k=im?.src?.match(/\/fx\/naiwa-v2-(.+)\.webp$/);if(k)paint.add(k[1]);return dr.call(this,im,...a);};
  healP=(q,val)=>{const h=q.hp,n=old(q,val);if(q===p&&q.hp>h)trace.push(+(q.hp-h).toFixed(4));return n;};
  let ready=0,after=0;
  try{
   step();const above=trace.length;
   p.hp=220;step();ready=p.fgMilkT-G.frame;
   if(view){for(let f=0;f<6;f++){step();render();}}
   p.hp=220;step();after=trace.length;
   G.frame=p.fgMilkT+1;p.hp=220;step();
   return {above,trace,ready,after,paint:[...paint]};
  }finally{ctx.drawImage=dr;healP=old;}
 },{v,view});
}

async function native(b){
 const cur=await load(b,url,true),old=base?await load(b,base,false):null,res=[];
 const wire=p=>p.evaluate(()=>({hk:HKK.slice(),cs:CST.slice()})),w=await wire(cur.p);
 if(old){const before=await wire(old.p);for(const k of ['hk','cs'])assert.deepEqual(w[k].slice(0,before[k].length),before[k],'published '+k+' wire prefix');}
 for(const [v,l] of [[false,1],[false,2],[false,3],[true,1]])for(const c of cases){
  const a=await battle(cur.p,c,v,l,true),label=c.id+' '+(v?'PvP':'PvE '+l);
  if(old){const e=await battle(old.p,c,v,l,false);for(const field of ['hit','hit2','pin','pos','move','shield','heal','cost','cd'])assert.deepEqual(a[field],e[field],label+' changed '+field);}
  if(c.hit===false)assert.equal(a.hit.length,0,label+' expected true miss');
  if(c.id==='f-poor')assert.equal(a.cost+a.cd,0,label+' F can’t run on 49');
  if(c.breakAt)assert.ok(a.shield.some(([,s])=>s==='0/8')&&a.shield.at(-1)?.[1]==='0/0',label+' actual ally shield and break');
  if(c.id==='q-second-hop')assert.equal(a.hit.length>0,l===3,label+' second hop footprint');
  if(c.id==='e-two-targets')assert.equal(a.hit2.length>0,l===3,label+' true second grab');
  if(c.id==='r-enters-twice')assert.equal(a.pin.length,1,label+' native exactly one root');
  if(c.id==='r-outside-depth')assert.equal(a.pin.length>0,l===3,label+' real ellipse depth');
  if(c.id==='u-outside-flood')assert.ok(a.heal.some(h=>h[1]==='ally'),label+' healing keep ally range');
  if(c.id==='e-far-target')assert.equal(a.hit.length>0,l>=2,label+' true reach level');
  if(l===1)for(const k of c.art||[])assert.ok(a.art.includes(k),label+' missing distinct sprite '+k+' '+a.art);
  for(const [f,img] of Object.entries(a.img))save(c.id+'-'+f,img);
  res.push([label,a.hit,a.hit2,a.pin,a.shield,a.heal,a.mode]);
  if(process.env.NAIWA_VERBOSE)console.error(label);
 }
 for(const q of [cur,old].filter(Boolean)){assert.deepEqual(q.errors,[]);assert.deepEqual(q.bad,[]);}
  const passes=[];
 for(const v of [false,true]){
  const a=await passive(cur.p,v,true);
  assert.deepEqual([a.above,a.ready,a.after,a.trace],[0,1500,1,v?[33.8,33.8]:[84.5,84.5]],'Milk Break trigger, real heal, and 25s cooldown');
  assert.ok(a.paint.includes('pose-drink')&&a.paint.includes('milk-drop'),'passive act needs actual drink painting');
  if(old){const p=await passive(old.p,v,false);for(const k of ['above','ready','after','trace'])assert.deepEqual(a[k],p[k],'Milk Break baseline '+k);}
  passes.push([v,a]);
 }
 return {native:res.length,wire:[w.hk.length,w.cs.length],rows:res,passive:passes};
}
async function clock(b){
 const cur=await load(b,url,true),rows=[];
 for(const reduced of [false,true]){
  await cur.p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]);
  for(const [name,key,pvp,expect,dur] of [['Q','gale',true,false,0],['E','root',true,false,0],['R','vac',true,false,0],
      ['F','beam',true,true,86],['U','ult',true,true,118],['poor-F','beam',true,false,0],['PvE-F','beam',false,false,0],['PvE-U','ult',false,false,0]]){
   const o=await cur.p.evaluate(({name,key,pvp})=>{
    toTitle();startTraining('naiwa',pvp);Object.assign(G.training,{collapsed:true,freeEnergy:false,unlimitedEnergy:false,noCooldown:false});
    const [p]=G.players,e=G.training.target,d=1,y=(GT+GB)/2,m=name==='poor-F'?49:key==='ult'?ultCost(1,p):130;
    Object.assign(p,{x:427,y,z:0,face:d,inv:0,meter:m,hp:560,state:'idle'});
    Object.assign(e,{x:579,y,z:0,hp:900,inv:0});
    G.mols=[];G.pickups=[];G.props=[];
    const state=()=>[G.frame,p.x,p.y,p.z,p.hp,p.meter,e.x,e.y,e.hp,p.cds.beam||0,p.ultCool||0];
    const initial=state();p.buf[key]=5;step();const cue=pvpCinematicView();
    if(!cue)return {freeze:false,frame:G.frame-initial[0]};
    const reg=key==='beam'?CINE_F_LOCAL:CINE_ART,real=reg.naiwa;
    const dr=ctx.drawImage,fr=ctx.fillRect,st=ctx.setTransform,sc=ctx.scale,tr=ctx.translate,ft=ctx.fillText;
    const used=new Set(),order=[];let inside=false,record=false,paints=0,global=0,scales=0,translations=0,num=0,img;
    reg.naiwa=(...a)=>{inside=true;paints++;try{return real(...a);}finally{inside=false;}};
    ctx.drawImage=function(a,...z){const m=a?.src?.match(/\/fx\/naiwa-v2-(.+)\.webp$/);if(m){used.add(m[1]);if(record&&['pose-flood','bottle','cascade'].includes(m[1]))order.push(m[1]);}return dr.call(this,a,...z);};
    ctx.fillText=function(text,...z){if(record&&text===tagLabel(p))order.push('hp-tag');return ft.call(this,text,...z);};
    ctx.fillRect=function(x,y,w,h){if(inside&&w>W*.7&&h>H*.65)global++;return fr.call(this,x,y,w,h);};
    ctx.setTransform=function(...z){if(inside)scales++;return st.apply(this,z);};
    ctx.scale=function(x,y){if(inside&&(Math.abs(x)!==1||Math.abs(y)!==1))scales++;return sc.call(this,x,y);};
    ctx.translate=function(x,y){if(inside&&Math.hypot(x-p.x,y-p.y)>208)translations++;return tr.call(this,x,y);};
    try{
     while(G.cine&&num<=140){
      if(initial.some((x,i)=>state()[i]!==x))throw Error('clock advanced in '+name);
      if([.18,.37,.57,.72,.81,.89,.94].some(k=>Math.round(k*cue.duration)===num)){
       record=Math.round(.81*cue.duration)===num;render();if(record)img=document.querySelector('canvas').toDataURL();record=false;
      }
      step();num++;
     }
    }finally{reg.naiwa=real;ctx.drawImage=dr;ctx.fillRect=fr;ctx.setTransform=st;ctx.scale=sc;ctx.translate=tr;ctx.fillText=ft;}
    return {freeze:true,num,duration:cue.duration,reduced:cue.reducedMotion,paints,global,scales,translations,used:[...used],order,spent:m-p.meter,img};
   },{name,key,pvp});
   assert.equal(o.freeze,expect,name+' clock gate');
   if(expect){
    assert.deepEqual([o.num,o.duration,o.reduced,o.spent],[dur,dur,reduced,key==='beam'?50:120],name+' real PvP hold and cost');
    const assets=key==='beam'?['pose-inhale','pose-throat','pose-croak','air-ridge','air-trail']:['pose-reach','pose-lift','pose-flood','bottle','flood','cascade','cork'];
    for(const k of assets)assert.ok(o.used.includes(k),name+' missing '+k+' '+o.used);
    if(key==='beam')assert.deepEqual([o.global,o.scales,o.translations],[0,0,0],'F must only draw local at normal camera');
    if(name==='U'){
     const x=o.order.indexOf('pose-flood'),y=o.order.indexOf('bottle'),z=o.order.indexOf('cascade'),hp=o.order.indexOf('hp-tag');
     assert.ok(x>=0&&x<y&&y<z&&z<hp,'U actor, held bottle, foreground cascade, HP order: '+o.order);
    }
    if(!reduced)save('cine-'+name,o.img);
   }
   delete o.img;rows.push([name,reduced,o]);
  }
 }
 assert.deepEqual(cur.errors,[]);assert.deepEqual(cur.bad,[]);return {clock:rows.length,rows};
}
async function online(b){
 const host=await(await b.createBrowserContext()).newPage(),guest=await(await b.createBrowserContext()).newPage(),errs=[];
 for(const p of [host,guest]){p.on('pageerror',e=>errs.push(e.message));await p.goto(url);}
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>!!NET.room&&!!NET.code,{timeout:18000});
 await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:18000});
 await guest.evaluate(()=>{MYLINE=['naiwa'];sendLine();});
 await host.evaluate(()=>{MYLINE=['ranger'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,1000));await host.evaluate(()=>startRoom());
 for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='naiwa',{timeout:16000});
 const trace=[];
 for(const [key,distance,kind,attr,mode,dur] of [['gale',257,'milk','a',3,0],['root',157,'tongue','r',280,0],['vac',72,'milk','a',6,0],['beam',160,'croak','b',1,86],['ult',192,'mwave','b',2,118]]){
  if(dur)await host.waitForFunction(()=>G.frame>=(G.cineNext||0)&&G.hitstop===0,{timeout:9000});
  await host.evaluate(({key,distance})=>{
    const [e,p]=G.players,y=(GT+GB)/2;G.hk=[];G.mols=[];G.props=[];
    Object.assign(e,{x:685-distance,y:key==='root'?y-13:y,z:0,hp:650,maxHp:650,face:1,inv:0,guard:0,state:'idle',t:0,brk:false,vx:0,vy:0,vz:0,stun:0,rooted:0,pinUntil:0,barrier:0});
    Object.assign(p,{x:685,y,z:0,hp:key==='ult'?540:650,maxHp:650,meter:key==='ult'?ultCost(1,p):145,face:-1,inv:0,guard:0,state:'idle',t:0,cast:null,brk:false,vx:0,vy:0,vz:0,stun:0,rooted:0,pinUntil:0});
  },{key,distance});
  await guest.evaluate(key=>devPress(DEV.solo,key),key);
  if(dur){
   for(const p of [host,guest])await p.waitForFunction(key=>pvpCinematicView()?.slot===key&&G.players[0].hp===650,{timeout:9000},key);
   assert.equal(await guest.evaluate(()=>pvpCinematicView().duration),dur);
  }
  await guest.waitForFunction(({kind,attr,mode})=>G.hk.some(o=>o.by?.cls==='naiwa'&&o.kind===kind&&o[attr]===mode),{timeout:9000},{kind,attr,mode});
  let grasp=null;
  if(key==='root'){
   grasp=await guest.evaluate(()=>{const p=G.players[1],e=G.players[0],o=G.hk.find(o=>o.kind==='tongue'&&o.by===p);
    return {target:o?.tgs?.[0]===e,points:o?.pts?.map(t=>t[0])||[],distance:Math.abs((e.nx??e.x)-(p.nx??p.x)),renderDistance:Math.abs(e.x-p.x)};});
   assert.ok(grasp.target&&grasp.points.length===2&&grasp.points[0]<grasp.points[1]&&grasp.distance<85,'true moved victim on guest: '+JSON.stringify(grasp));
  }
  if(key==='vac'){
   const pin=await guest.evaluate(()=>G.hk.some(o=>o.kind==='milk'&&o.a===6&&o.tg===G.players[0]));
   assert.equal(pin,true,'milk bind follows actual target on guest');
  }else await guest.waitForFunction(()=>G.players[0].hp<650,{timeout:9000});
  if(key==='ult')await guest.waitForFunction(()=>G.players[1].hp>540,{timeout:9000});
  const h=await host.evaluate(()=>G.players.map(p=>displayHp(p.hp))),g=await guest.evaluate(()=>G.players.map(p=>p.hp));
  assert.deepEqual(h,g,key+' actual host and client battle authority');
  trace.push({key,dur,h,g,kind,mode,grasp});
 }
 assert.deepEqual(errs,[]);return {online:trace};
}
async function audio(b){
 const cur=await load(b,url,true);
 await cur.p.mouse.click(600,500);
 const out=await cur.p.evaluate(async()=>{
  initAudio();await AC.resume();
  SET.vol=6;master.gain.value=.36*SET.vol/7;
  G.state='title';resetSfx();
  const mono=AC.createAnalyser();mono.fftSize=1024;master.connect(mono);const data=new Float32Array(mono.fftSize);
  const listen=async (label,make,ms)=>{
   let peak=0,sum=0,count=0,centroid=0;
   make();
   const fft=new Uint8Array(mono.frequencyBinCount),bins=AC.sampleRate/mono.fftSize;
   const start=performance.now();
   while(performance.now()-start<ms){
    await new Promise(r=>setTimeout(r,24));mono.getFloatTimeDomainData(data);
    let sq=0;for(const v of data){peak=Math.max(peak,Math.abs(v));sq+=v*v;}
    const rms=Math.sqrt(sq/data.length);if(rms>.001){sum+=rms;count++;mono.getByteFrequencyData(fft);let freq=0,weight=0;
      for(let i=1;i<fft.length;i++){freq+=fft[i]*i*bins;weight+=fft[i];}
      centroid+=weight?freq/weight:0;
    }
   }
   return {label,peak:+peak.toFixed(4),mean:+(sum/Math.max(1,count)).toFixed(4),centroid:Math.round(centroid/Math.max(1,count)),windows:count};
  };
  const samples=[];
  for(const [label,callback,ms] of [
   ['Q',()=>sfx('fg-land'),670],['E',()=>sfx('fg-tongue'),620],['R',()=>sfx('fg-spill'),690],
   ['F action',()=>sfx('fg-croak'),740],['U action',()=>sfx('fg-flood'),920],
   ['F cue',()=>CINE_ART.naiwa.sound({slot:'beam'}),1350],['U cue',()=>CINE_ART.naiwa.sound({slot:'ult'}),1620]
  ])samples.push(await listen(label,callback,ms));
  master.disconnect(mono);
  return {context:AC.state,rate:AC.sampleRate,samples};
 });
 assert.equal(out.context,'running');
 for(const s of out.samples)assert.ok(s.peak>.012&&s.peak<.95&&s.mean>.001&&s.windows>2,s.label+' no healthy output '+JSON.stringify(s));
 assert.ok(Math.abs(out.samples[3].centroid-out.samples[4].centroid)>50,'croak and flood use different sound spectra');
 assert.deepEqual(cur.errors,[]);return out;
}

(async()=>{const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:45000,args:['--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});try{console.log(JSON.stringify(await (process.env.NAIWA_AUDIO?audio(b):process.env.NAIWA_ONLINE?online(b):process.env.NAIWA_CLOCK?clock(b):native(b))));}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
