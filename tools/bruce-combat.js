'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:52743/',base=process.argv[3],dir=process.env.BRUCE_SHOTS;
const cases=[
 {id:'q-rear-entry',key:'gale',dx:123,atArt:['pose-step','foot-sweep','impact'],shot:[3,6,11]},
 {id:'q-unacquired',key:'gale',dx:402,atArt:['pose-step','foot-sweep'],shot:[8]},
 {id:'q-left-rear',key:'gale',dx:-121,face:-1,atArt:['pose-step','impact']},
 {id:'e-front-close',key:'root',dx:127,atArt:['pose-chamber-punch','pose-punch','compression','impact'],shot:[9,17,24]},
 {id:'e-forward-boundary',key:'root',dx:261,atArt:['compression']},
 {id:'e-wrong-depth',key:'root',dx:121,dy:37,atArt:['compression']},
 {id:'e-ground-gate',key:'root',dx:122,elevation:55},
 {id:'e-behind',key:'root',dx:-128,atArt:['compression']},
 {id:'r-direct',key:'vac',dx:138,hitAt:13,atArt:['pose-guard','pose-deflect','pose-counter','redirect','palm-impact'],shot:[8,15,26]},
 {id:'r-source-remote',key:'vac',dx:382,hitAt:13,atArt:['pose-guard','pose-deflect','redirect'],shot:[18]},
 {id:'r-remote-source-other-near',key:'vac',dx:382,other:128,hitAt:13,atArt:['pose-guard','pose-deflect','redirect']},
 {id:'r-window-expired',key:'vac',dx:138,hitAt:58,atArt:['pose-guard']},
 {id:'r-missing-source',key:'vac',dx:126,hitAt:13,fromNull:true,atArt:['pose-guard','pose-deflect']},
 {id:'f-full-series',key:'beam',dx:104,atArt:['pose-spring','pose-knee','pose-side','pose-hook','pose-heel','heel-fan'],shot:[5,12,25,43,57,64]},
 {id:'f-no-target',key:'beam',x:100,dx:743,atArt:['pose-spring','heel-fan']},
 {id:'f-insufficient',key:'beam',dx:95,energy:49},
 {id:'u-real-duel-nearest',key:'ult',dx:111,other:225,atArt:['rim-light','pose-counter','pose-finish','dragon-ink','finish-cut'],shot:[18,29,55,75,83,94,104]},
 {id:'u-no-target',key:'ult',x:64,dx:816,atArt:['rim-light'],shot:[69]}
];
function shot(name,data){if(!dir||!data)return;fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,name+'.png'),Buffer.from(data.split(',')[1],'base64'));}
async function load(browser,address,visual,suspend=true){
 const page=await browser.newPage(),errors=[],bad=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&/\/fx\/bruce-v2-/.test(r.url()))bad.push(r.url());});
 await page.setViewport({width:1200,height:675});
 if(suspend)await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});
 await page.goto(address,{waitUntil:'load'});
 await page.waitForFunction(()=>CLASSES.brucelee&&SPR.brucelee,{timeout:12000,polling:75});
 if(visual)await page.waitForFunction(()=>typeof BRUCE_ART!=='undefined'&&BRUCE_ART.ready(),{timeout:4800,polling:75});
 return {page,errors,bad};
}
async function duel(page,c,usePvP,level,view){
 return page.evaluate(({c,usePvP,level,view,proof})=>{
   CINE_PROFILE.brucelee=undefined;toTitle();startTraining('brucelee',usePvP);
   Object.assign(G.training,{level,invincible:false,freeEnergy:false,unlimitedEnergy:false,noCooldown:false,collapsed:true});
   const p=G.players[0],e=G.training.target,x=c.x??415,y=(GT+GB)/2,d=c.face||1,tx=x+c.dx,ty=y+(c.dy||0),energy=c.key==='ult'?ultCost(1,p):c.energy??130;
   let e2=null;
   if(c.other){
    e2=usePvP?mkPlayer(2,[],'solo',null,'musk'):spawn('gob',true);
    if(usePvP){Object.assign(e2,{trainingOpponent:true,trainingDummy:true});placeTrainingFighter(e2);}
    Object.assign(e2,{x:x+c.other,y,z:0,hp:1050,maxHp:1050,inv:0,state:e2.isP?'idle':'move',trainingDummy:true,face:-1});
   }
   Object.assign(p,{x,y,z:c.elevation||0,hp:530,maxHp:650,meter:energy,face:d,state:'idle',inv:0,vx:0,vy:0,vz:0,stun:0,pinUntil:0});
   Object.assign(e,{x:tx,y:ty,z:0,hp:900,maxHp:900,inv:0,face:-d,state:e.isP?'idle':'move',trainingDummy:true,vx:0,vy:0,vz:0});
   const out={hits:[],second:[],raw:[],hurt:[],move:[],fx:[],draw:[],cost:0,cd:0,shots:{},duelTg:null,win:0};
   let f=0;const written=new Set(),drawn=new Set(),random=Math.random,origDraw=ctx.drawImage,oldHk=hkHit;
   let seed=181;Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
   hkHit=(a,z,attack,di)=>{if(a===p)out.raw.push([f,z===e?'target':z===e2?'other':'unknown',attack.dmg,attack.launch||0,Boolean(attack.ult)]);return oldHk(a,z,attack,di);};
   ctx.drawImage=function(img,...args){const m=img?.src?.match(/\/fx\/bruce-v2-(.+)\.webp$/);if(m)drawn.add(m[1]);return origDraw.call(this,img,...args);};
   ME=p;p.buf[c.key]=5;
   try{
    for(f=1;f<=105;f++){
     Object.assign(e,{x:tx,y:ty,z:0,vx:0,vy:0,vz:0});
     if(e2)Object.assign(e2,{x:x+c.other,y,z:0,vx:0,vy:0,vz:0});
     const eh=e.hp,eh2=e2?.hp,ph=p.hp;
     if(f===c.hitAt){
      const by=c.fromNull?null:e;
      if(usePvP)hitPvP(p,{by,dmg:11,id:'H',el:'steel'},-1);else hurtPlayer(p,11,-1,0,'steel',by);
     }
     G.mols=[];G.props=[];G.pickups=[];step();
     if(f===1){p.buf[c.key]=0;out.cost=+(energy-p.meter).toFixed(4);out.cd=c.key==='ult'?p.ultCool:p.cds[c.key]||0;}
     if(e.hp!==eh)out.hits.push([f,+(eh-e.hp).toFixed(4),e.state,e.stun||0]);
     if(e2&&e2.hp!==eh2)out.second.push([f,+(eh2-e2.hp).toFixed(4),e2.state,e2.stun||0]);
     if(p.hp<ph)out.hurt.push([f,+(ph-p.hp).toFixed(4)]);
     if(f<34&&[3,5,9,14,22,30].includes(f))out.move.push([f,p.x,p.y,p.z,p.face,p.inv,p.parryT||0]);
     out.win=Math.max(out.win,p.parryT||0);
     if(p.ultTg)out.duelTg=p.ultTg===e?'target':p.ultTg===e2?'other':'unknown';
     if(view)for(const o of G.hk.filter(o=>o.by===p&&['inch','duel'].includes(o.kind))){
      const tag=o.kind+':'+o.b+':'+o.a;
      if(written.has(tag))continue;
      written.add(tag);const r=unpackSkillFx(packSkillFx(o));
      if(r.kind!==o.kind||r.b!==o.b||r.a!==o.a||o.tg&&r.tg!==o.tg)throw Error('wire changed '+tag);
      ctx.save();try{HKD[o.kind].draw(r);HKD[o.kind].foreground?.(r);}finally{ctx.restore();}
     }
     if(view&&(f<=31||f%3===0||c.shot?.includes(f))){const gameplaySeed=seed;G.flash=G.wipe=0;try{render();}finally{seed=gameplaySeed;}}
     if(view&&proof&&c.shot?.includes(f))out.shots[f]=document.querySelector('canvas').toDataURL('image/png');
     if(![p.x,p.y,p.hp,p.meter,e.hp].every(Number.isFinite))throw Error('nonfinite game state');
    }
   }finally{ctx.drawImage=origDraw;hkHit=oldHk;Math.random=random;}
   out.fx=[...written];out.draw=[...drawn];return out;
 },{c,usePvP,level,view,proof:Boolean(dir&&usePvP&&level===1)});
}
async function dodge(page,proof){
 return page.evaluate(proof=>{
  toTitle();startTraining('brucelee',false);Object.assign(G.training,{invincible:false,collapsed:true});
  const [p]=G.players,e=G.training.target,x=445,y=(GT+GB)/2,trace=[],dealt=[];
  Object.assign(p,{x,y,vx:0,vy:0,vz:0,z:0,hp:70,maxHp:100,meter:40,face:1,inv:0,state:'idle'});
  Object.assign(e,{x:x+36,y,vx:0,vy:0,vz:0,z:0,hp:980,maxHp:980,face:-1,inv:0,state:'move'});
  p.buf.dash=5;step();p.buf.dash=0;G.slow=0;
  const dodge=hurtPlayer(p,15,-1,0,'flow',e),mark=p.sigBuff,dm=G.dodges;
  let water=0;const d=ctx.drawImage;
  if(proof){ctx.drawImage=function(a,...z){if(a?.src?.endsWith('/fx/bruce-v2-water.webp'))water++;return d.call(this,a,...z);};try{render();}finally{ctx.drawImage=d;}}
  const real=Math.random;Math.random=()=>.43;G.slow=0;
  try{
   for(let i=0;i<4;i++){
    Object.assign(p,{x,y,z:0,face:1,vx:0,vy:0,vz:0,state:'idle',t:0,atk:null});
    Object.assign(e,{x:x+36,y,z:0,inv:0,state:'move',vx:0,vy:0,vz:0,rooted:0,stun:0});
    p.buf.light=5;const old=e.hp;
    for(let k=0;k<41;k++){e.x=x+36;e.y=y;e.z=0;e.vx=e.vy=e.vz=0;G.mols=[];G.props=[];G.pickups=[];step();if(k===0)p.buf.light=0;}
    trace.push(p.sigBuff);dealt.push(+(old-e.hp).toFixed(4));
   }
  }finally{Math.random=real;}
  return {dodge,dm,mark,water,trace,dealt};
 },proof);
}

async function main(b){
 const cur=await load(b,url,true),old=base?await load(b,base,false):null,rows=[];
 const wire=async p=>p.evaluate(()=>({hk:[...HKK],cs:[...CST]}));
 const newWire=await wire(cur.page);if(old){const released=await wire(old.page);for(const k of ['hk','cs'])assert.deepEqual(newWire[k].slice(0,released[k].length),released[k],'published '+k+' IDs');}
 for(const [pvp,lv] of [[false,1],[false,2],[false,3],[true,1]])for(const c of cases){
  const a=await duel(cur.page,c,pvp,lv,true),label=c.id+' '+(pvp?'PvP':'PvE'+lv);
  if(old){const z=await duel(old.page,c,pvp,lv,false);for(const key of ['hits','second','hurt','raw','move','cost','cd','duelTg','win'])
    assert.deepEqual(a[key],z[key],label+' changed '+key);}
  if(lv===1)for(const k of c.atArt||[])assert.ok(a.draw.includes(k),label+' missing art '+k+' '+a.draw);
  if(c.id==='f-full-series'){const n=4+lv;assert.equal(a.raw.length,n,label+' strike count');assert.equal(a.raw.at(-1)[2],lv===3?12:6,label+' finisher base');assert.equal(a.raw.at(-1)[3],pvp?0:12,label+' launch contract');}
  if(c.id==='f-insufficient')assert.equal(a.cost+a.cd,0,label+' F cost gate');
  if(c.id==='r-direct')assert.deepEqual([a.hurt.length,a.raw.length],[0,1],label+' close counter');
  if(c.id==='r-source-remote')assert.deepEqual([a.hurt.length,a.raw.length],[0,0],label+' fake remote retaliation');
  if(c.id==='r-missing-source')assert.deepEqual([a.hurt.length,a.raw.length],[0,lv===3?1:0],label+' anonymous source');
  if(c.id==='r-remote-source-other-near')assert.deepEqual(a.raw.map(t=>t[1]),lv===3?['other']:[],label+' only level III hits nearby bystander');
  if(c.id==='e-ground-gate')assert.equal(a.raw.length,0,label+' ground gate');
  if(c.id==='r-window-expired')assert.deepEqual([a.hurt.length,a.raw.length],[1,0],label+' expired parry');
  if(c.id==='u-real-duel-nearest')assert.equal(a.duelTg,pvp?'target':'other',label+' target priority');
  for(const [f,s] of Object.entries(a.shots))shot(c.id+'-'+f,s);
  if(process.env.BRUCE_VERBOSE)console.error(label);
  rows.push([label,a.hits,a.second,a.hurt,a.raw,a.fx]);
 }
 for(const t of [cur,old].filter(Boolean)){assert.deepEqual(t.errors,[]);assert.deepEqual(t.bad,[]);}
  const passive=await dodge(cur.page,true);
 assert.deepEqual([passive.dodge,passive.dm,passive.mark,passive.trace],['dodge',1,3,[2,1,0,0]],'actual perfect dodge / real unblocked basic consumption');
 assert.equal(passive.water,3,'three earned brush flecks before spending');
 assert.ok(passive.dealt[2]>passive.dealt[3],'native bonus lost');
 if(old){const a=await dodge(old.page,false);for(const k of ['dodge','dm','mark','trace','dealt'])assert.deepEqual(passive[k],a[k],'Be Water native '+k);}
 return {native:rows.length,wire:[newWire.hk.length,newWire.cs.length],rows,passive};
}
async function clock(b){
 const cur=await load(b,url,true),rows=[];
 for(const reduced of [false,true]){
  await cur.page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]);
  for(const [name,key,pvp,expect,dur] of [['Q','gale',true,false,0],['E','root',true,false,0],['R','vac',true,false,0],
      ['F','beam',true,true,63],['U','ult',true,true,116],['poor-F','beam',true,false,0],['PvE-F','beam',false,false,0],['PvE-U','ult',false,false,0]]){
   const o=await cur.page.evaluate(({name,key,pvp})=>{
    toTitle();startTraining('brucelee',pvp);Object.assign(G.training,{collapsed:true,freeEnergy:false,unlimitedEnergy:false,noCooldown:false});
    const [p]=G.players,e=G.training.target,d=1,y=(GT+GB)/2,m=name==='poor-F'?49:key==='ult'?ultCost(1,p):130;
    Object.assign(p,{x:427,y,z:0,face:d,inv:0,meter:m,state:'idle'});
    Object.assign(e,{x:545,y,z:0,hp:900,inv:0});
    G.mols=[];G.pickups=[];G.props=[];
    const state=()=>[G.frame,p.x,p.y,p.z,p.hp,p.meter,e.x,e.y,e.hp,p.cds.beam||0,p.ultCool||0];
    const initial=state();p.buf[key]=5;step();const cue=pvpCinematicView();
    if(!cue)return {freeze:false,frame:G.frame-initial[0]};
    const reg=key==='beam'?CINE_F_LOCAL:CINE_ART,real=reg.brucelee;
    const dr=ctx.drawImage,fr=ctx.fillRect,st=ctx.setTransform,sc=ctx.scale,tr=ctx.translate,ft=ctx.fillText;
    const used=new Set(),order=[];let inside=false,record=false,paints=0,global=0,scales=0,translations=0,num=0,img;
    reg.brucelee=(...a)=>{inside=true;paints++;try{return real(...a);}finally{inside=false;}};
    ctx.drawImage=function(a,...z){const m=a?.src?.match(/\/fx\/bruce-v2-(.+)\.webp$/);if(m){used.add(m[1]);if(record&&['pose-finish','dragon-ink'].includes(m[1]))order.push(m[1]);}return dr.call(this,a,...z);};
    ctx.fillText=function(text,...z){if(record&&text===tagLabel(p))order.push('hp-tag');return ft.call(this,text,...z);};
    ctx.fillRect=function(x,y,w,h){if(inside&&w>W*.7&&h>H*.65)global++;return fr.call(this,x,y,w,h);};
    ctx.setTransform=function(...z){if(inside)scales++;return st.apply(this,z);};
    ctx.scale=function(x,y){if(inside&&(Math.abs(x)!==1||Math.abs(y)!==1))scales++;return sc.call(this,x,y);};
    ctx.translate=function(x,y){if(inside&&Math.hypot(x-p.x,y-p.y)>208)translations++;return tr.call(this,x,y);};
    try{
     while(G.cine&&num<=135){
      if(initial.some((x,i)=>state()[i]!==x))throw Error('clock advanced in '+name);
      if([.2,.39,.50,.68,.79,.86,.94].some(k=>Math.round(k*cue.duration)===num)){
       record=Math.round(.86*cue.duration)===num;render();if(record)img=document.querySelector('canvas').toDataURL();record=false;
      }
      step();num++;
     }
    }finally{reg.brucelee=real;ctx.drawImage=dr;ctx.fillRect=fr;ctx.setTransform=st;ctx.scale=sc;ctx.translate=tr;ctx.fillText=ft;}
    return {freeze:true,num,duration:cue.duration,reduced:cue.reducedMotion,paints,global,scales,translations,used:[...used],order,spent:m-p.meter,img};
   },{name,key,pvp});
   assert.equal(o.freeze,expect,name+' clock gate');
   if(expect){
    assert.deepEqual([o.num,o.duration,o.reduced,o.spent],[dur,dur,reduced,key==='beam'?50:120],name+' real PvP hold and cost');
    const assets=key==='beam'?['pose-guard','pose-spring','pose-knee','foot-sweep','rise','heel-fan']:['pose-deflect','pose-step','pose-chamber-punch','pose-finish','rim-light','dragon-ink','slate'];
    for(const k of assets)assert.ok(o.used.includes(k),name+' missing '+k+' '+o.used);
    if(key==='beam')assert.deepEqual([o.global,o.scales,o.translations],[0,0,0],'F must only draw local at normal camera');
    if(name==='U'){
     const x=o.order.indexOf('pose-finish'),y=o.order.indexOf('dragon-ink'),z=o.order.indexOf('hp-tag');
     assert.ok(x>=0&&x<y&&y<z,'U key ink should draw in front of the posed actor and below the health tag: '+o.order);
    }
    if(!reduced)shot('cine-'+name,o.img);
   }
   delete o.img;rows.push([name,reduced,o]);
  }
 }
 assert.deepEqual(cur.errors,[]);assert.deepEqual(cur.bad,[]);return {gate:rows.length,rows};
}
async function online(b){
 const host=await(await b.createBrowserContext()).newPage(),guest=await(await b.createBrowserContext()).newPage(),errs=[];
 for(const p of [host,guest]){p.on('pageerror',e=>errs.push(e.message));await p.goto(url);}
 await host.evaluate(()=>netHost());await host.waitForFunction(()=>!!NET.room&&!!NET.code,{timeout:18000});
 await guest.evaluate(code=>netJoin(code),await host.evaluate(()=>NET.code));await guest.waitForFunction(()=>!!NET.hostPeer,{timeout:18000});
 await guest.evaluate(()=>{MYLINE=['brucelee'];sendLine();});
 await host.evaluate(()=>{MYLINE=['ranger'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await new Promise(r=>setTimeout(r,1000));await host.evaluate(()=>startRoom());
 for(const p of [host,guest])await p.waitForFunction(()=>G.pvp?.st==='fight'&&G.players[1]?.cls==='brucelee',{timeout:16000});
 const trace=[];
 for(const [key,distance,kind,attr,mode,dur] of [['gale',117,'inch','b',11,0],['root',139,'inch','b',3,0],['vac',40,'inch','b',18,0],['beam',107,'inch','b',34,63],['ult',146,'duel','a',2,116]]){
  if(dur)await host.waitForFunction(()=>G.frame>=(G.cineNext||0)&&G.hitstop===0,{timeout:9000});
  await host.evaluate(({key,distance})=>{
    const [e,p]=G.players,y=(GT+GB)/2;G.hk=[];G.mols=[];G.props=[];
    Object.assign(e,{x:645-distance,y,z:0,hp:650,maxHp:650,face:1,inv:0,guard:0,state:'idle',t:0,brk:false,vx:0,vy:0,vz:0,stun:0,rooted:0,pinUntil:0,barrier:0});
    Object.assign(p,{x:645,y,z:0,hp:650,maxHp:650,meter:key==='ult'?ultCost(1,p):145,face:-1,inv:0,guard:0,state:'idle',t:0,cast:null,brk:false,vx:0,vy:0,vz:0,stun:0,rooted:0,pinUntil:0});
  },{key,distance});
  await guest.evaluate(key=>devPress(DEV.solo,key),key);
  if(key==='vac'){
    await host.waitForFunction(()=>G.players[1].parryT>0,{timeout:9000});
    await host.evaluate(()=>devPress(DEV.solo,'light'));
  }
  if(dur){
   for(const p of [host,guest])await p.waitForFunction(key=>pvpCinematicView()?.slot===key&&G.players[0].hp===650,{timeout:9000},key);
   assert.equal(await guest.evaluate(()=>pvpCinematicView().duration),dur);
  }
  await guest.waitForFunction(({kind,attr,mode})=>G.hk.some(o=>o.by?.cls==='brucelee'&&o.kind===kind&&o[attr]===mode),{timeout:9000},{kind,attr,mode});
  await guest.waitForFunction(()=>G.players[0].hp<650,{timeout:9000});
  const h=await host.evaluate(()=>G.players.map(p=>displayHp(p.hp))),g=await guest.evaluate(()=>G.players.map(p=>p.hp));
  assert.deepEqual(h,g,key+' actual host and client battle authority');
  if(key==='vac')assert.equal(h[1],650,'actual nearby light was blocked by the genuine r');
  trace.push({key,dur,h,g,kind,mode});
 }
 assert.deepEqual(errs,[]);return {online:trace};
}

(async()=>{const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,protocolTimeout:45000,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});try{console.log(JSON.stringify(await (process.env.BRUCE_ONLINE?online(b):process.env.BRUCE_CLOCK?clock(b):main(b))));}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
