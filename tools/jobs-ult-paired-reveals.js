'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(process.argv[2]||'http://127.0.0.1:53341/');
 const rows=await p.evaluate(()=>{
 const rows=[];
 for(const [label,pvp,x,lateP,lateE,inv] of [['inside',true,450,null,null,0],['edge',true,760,null,null,0],['outside',true,761,null,null,0],['caster-moves-in',true,840,440,null,0],['target-enters',true,840,null,640,0],['target-leaves',true,450,null,840,0],['independent-protection',true,450,null,null,400],['pve',false,450,null,null,0]]){
  toTitle();startTraining('jobs',pvp);
  const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
  G.truck=null;G.wipe=0;
  Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
  Object.assign(p,{x:120,y,z:0,face:1,inv:0,state:'idle',hp:650,maxHp:650,meter:ultCost(1,p),ultCool:0});
  Object.assign(e,{x,y,z:0,face:-1,inv,state:pvp?'idle':'move',hp:650,maxHp:650,rooted:0,pinUntil:0,barrier:0});
  p.buf.ult=5;let cast=null,cue=false,recovery=null,held=0,lastHeld=null,firstRelease=null;const hits=[],reveals=new Map(),pending=[];
  for(let f=0;f<400;f++){
   if(lateP!==null&&cast!==null&&G.frame-cast>=95)Object.assign(p,{x:lateP,y,vx:0,vy:0});
   Object.assign(e,{x:lateE!==null&&cast!==null&&G.frame-cast>=95?lateE:x,y,vx:0,vy:0,vz:0});
   const hp=e.hp;
   step();cue||=!!pvpCinematicView();

   if(cast===null&&p.state==='ult')cast=G.frame;
   if(cast===null)continue;
   const at=G.frame-cast;
   if(G.ultStage?.anchors.has(e.uid)){held++;lastHeld=at;}else if(lastHeld!==null&&firstRelease===null)firstRelease=at;
   const warning=G.hk.find(o=>o.by===p&&o.kind==='omt');if(warning&&[75,127,182].includes(at))pending.push([at,warning.r,p.x]);
   if(recovery===null&&p.state!=='ult')recovery=at;
   for(const fx of G.hk)if(fx.by===p&&fx.kind==='jb-product'&&!reveals.has(fx.a))reveals.set(fx.a,[at,fx.x]);
   if(e.hp<hp)hits.push([at,Number((hp-e.hp).toFixed(5))]);
  }
  rows.push({label,cue,held,lastHeld,firstRelease,recovery,pending,reveals:[...reveals],hits,loss:650-e.hp});
 }return rows;
 });
 for(const r of rows)console.log(JSON.stringify(r));
 const r=Object.fromEntries(rows.map(r=>[r.label,r]));
 assert.deepEqual([r.inside.lastHeld,r.inside.firstRelease,r.inside.recovery],[41,42,78]);
 assert.deepEqual(r.inside.hits.map(q=>q[0]),[42,183]);assert.ok(Math.abs(r.inside.loss-35)<1e-4);
 assert.ok(r.edge.loss>0);assert.equal(r.outside.loss,0);
 assert.equal(r['caster-moves-in'].loss,0);assert.equal(r['target-enters'].loss,0);
 assert.equal(r['caster-moves-in'].reveals[1][1][1],440);
 assert.deepEqual(r['caster-moves-in'].pending.map(v=>v[1]),[1,1,1]);
 assert.deepEqual(r['target-leaves'].hits.map(q=>q[0]),[42]);
 assert.equal(r['independent-protection'].loss,0);
 assert.ok(!r.pve.cue&&r.pve.loss>0);
 assert.deepEqual(r.pve.hits.map(q=>q[0]),[42,183]);assert.ok(Math.abs(r.pve.loss-56.7)<1e-4);
 if(process.argv.includes('--online'))await online(b,process.argv[2]||'http://127.0.0.1:53341/');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

async function online(b,url){
 const pages=await Promise.all([0,1].map(async()=>await(await b.createBrowserContext()).newPage()));
 const [host,guest]=pages,errors=[];
 const wait=(p,fn,...args)=>p.waitForFunction(fn,{timeout:16000,polling:'raf'},...args);
 const all=(fn,...a)=>Promise.all(pages.map(p=>wait(p,fn,...a)));
 for(const p of pages){
  p.on('pageerror',e=>errors.push(e.message));await p.goto(url);await p.keyboard.press('Enter');
  await p.evaluate(capture=>{
   window.jbRanges=[];window.jbProducts=[];const draw=vfxRangeOval;
   const productDraw=HKD['jb-product'].draw;
   HKD['jb-product'].draw=function(o){
    const q=[o.by?.idx,o.a,o.x,o.y];if(!window.jbProducts.some(r=>r.every((x,i)=>x===q[i])))window.jbProducts.push(q);
    return productDraw.apply(this,arguments);
   };
   const pendingDraw=HKD.omt.draw;
   HKD.omt.draw=function(o){
    const ret=pendingDraw.apply(this,arguments);
    if(capture&&o.r===1&&!window.jbShot&&o.t>=82)window.jbShot=cv.toDataURL('image/png');
    return ret;
   };
   vfxRangeOval=function(x,y,rx,ry,c,a){
    if(c==='#a9d7e6'){
     const o=G.hk.find(o=>o.kind==='omt'&&o.r===1&&Math.abs(o.by?.x-x)<.06);
     window.jbRanges.push([o?.by?.idx,x,y,rx,ry,o?.t,o?.by?.x,o?.by?.y]);
     if(window.jbRanges.length>600)window.jbRanges.shift();
    }
    return draw.apply(this,arguments);
   };
  },!!process.env.JB_ACTIVE_SHOTS);
 }
 await host.evaluate(()=>netHost());await wait(host,()=>NET.room&&NET.code);
 await guest.evaluate(c=>netJoin(c),await host.evaluate(()=>NET.code));await wait(guest,()=>NET.hostPeer);
 await host.evaluate(()=>{MYLINE=['jobs'];sendLine();RULES.mode=1;RULES.fmt=1;RULES.haz=0;syncPVP();});
 await guest.evaluate(()=>{MYLINE=['jobs'];sendLine();});await new Promise(r=>setTimeout(r,760));await host.evaluate(()=>startRoom());
 await all(()=>G.pvp?.st==='fight'&&G.players.every(q=>q.cls==='jobs'));
 const cases=[['host-exits-chasing-caster',1,570],['guest-exits-chasing-caster',0,570],
  ['moving-site-damages-opening-edge',1,740],['moving-site-cannot-catch-entrant',0,840]];
 for(const [label,i,x] of process.argv.includes('--long-chase')?[['continuous-chase-until-impact',0,570]]:cases){
  const atk=pages[i],def=pages[1-i],escape=label.includes('exits'),full=label.includes('continuous');
  await wait(host,()=>!G.cine&&!G.ultStage&&G.frame>=(G.cineNext||0));
  await Promise.all(pages.map(p=>p.evaluate(()=>{window.jbRanges=[];window.jbProducts=[];window.jbShot=null;for(const k of ['ult','left','right','up','down','jump','dash'])devRelease(DEV.solo,k);})));
  await new Promise(r=>setTimeout(r,230));
  await host.evaluate(({i,x})=>{
   const a=G.players[i],e=G.players[1-i],y=401;G.hk=[];G.truck=null;G.pvp.chaos=false;
   for(const [q,qx] of [[a,100],[e,x]]){
    Object.assign(q,{x:qx,y,z:0,vx:0,vy:0,vz:0,face:1,state:'idle',hp:650,maxHp:650,guard:0,inv:0,stun:0,hardStun:0,brk:false,cbD:0,juggle:0,barrier:0,rooted:0,pinUntil:0,ultCool:0,meter:ultCost(1,q),running:false,runPend:0,runHold:0});q.inp.held={};
   }
   const original=step;let cast=null;const seen=new Set();
   const log=window.jbLatest={opening:[],writes:[],reveals:[],time:null,recovery:null,release:null,prior:null,late:null,trail:[]};
   step=function(...args){
    const hp=e.hp,out=original.apply(this,args);
    if(cast===null&&a.state==='ult')cast=G.frame;if(cast===null)return out;
    const at=G.frame-cast;log.time=at;
    const s=G.ultStage;
    if(s?.caster===a&&s.anchors.has(e.uid))log.prior=[at,e.x,e.y,e.z];
    if(log.prior&&log.release===null&&!(s?.caster===a&&s.anchors.has(e.uid)))log.release=at;
    if(!log.recovery&&a.state!=='ult')log.recovery=at;
    if([74,90,113,158,174,182].includes(at))log.trail.push([at,a.x,a.y,e.x,e.y]);
    if(e.hp<hp)log.writes.push([at,e.hp]);
    for(const o of G.hk)if(o.by===a&&o.kind==='jb-product'&&!seen.has(o)){
     seen.add(o);log.reveals.push([at,o.a,o.x,o.y,a.x,a.y]);
    }
    if(at===183)log.late=[e.x,e.y,Math.hypot(e.x-a.x,(e.y-a.y)*1.6)];
    return out;
   };
  },{i,x});
  await all((i,x)=>Math.abs(G.players[i].x-100)<.55&&Math.abs(G.players[1-i].x-x)<.55,i,x);
  await atk.evaluate(()=>devPress(DEV.solo,'ult'));
  const ids=await all(i=>pvpCinematicView()?.slot==='ult'&&pvpCinematicView().player===i&&pvpCinematicView().id,i);
  assert.equal(await ids[0].jsonValue(),await ids[1].jsonValue());
  await all(()=>!pvpCinematicView());
  if(escape||full){
   await def.evaluate(()=>devPress(DEV.solo,'right'));
   await wait(host,()=>jbLatest.time>=28);
   await def.evaluate(()=>devRelease(DEV.solo,'right'));
  }
  await wait(host,()=>jbLatest.time>=80);
  await wait(def,i=>window.jbRanges.some(r=>r[0]===i&&r[3]===640&&r[4]===400),i);
  if(escape||full)await def.evaluate(()=>{devPress(DEV.solo,'right');devPress(DEV.solo,'dash');});
  if(label.includes('entrant'))await def.evaluate(()=>devPress(DEV.solo,'left'));
  await atk.evaluate(()=>devPress(DEV.solo,'right'));
  await wait(host,limit=>jbLatest.time>=limit,full?185:escape?113:158);
  await atk.evaluate(()=>devRelease(DEV.solo,'right'));
  if(label.includes('entrant'))await def.evaluate(()=>devRelease(DEV.solo,'left'));
  await wait(host,()=>jbLatest.time>=187);
  const log=await host.evaluate(()=>jbLatest),frames=await Promise.all(pages.map(p=>p.evaluate(i=>window.jbRanges.filter(r=>r[0]===i),i)));
  console.log('linked',JSON.stringify({label,log,ranges:frames.map(a=>[a[0],a.at(-1),new Set(a.map(r=>r[1])).size])}));
  assert.equal(log.recovery,78);
  assert.ok(log.reveals[1][2]>135,label);
  assert.deepEqual(log.reveals.map(r=>r.slice(0,2)),[[42,1],[183,2]]);
  assert.deepEqual(log.reveals[1].slice(2,4),log.reveals[1].slice(4,6));
  if(full)assert.ok(log.reveals[1][2]-log.trail.find(v=>v[0]===182)[1]>1,'second site stopped moving before impact');
  for(const a of frames){
   assert.ok(a.length>8&&new Set(a.map(r=>r[1])).size>=3&&a.every(r=>r[3]===640&&r[4]===400&&r[1]===r[6]&&r[2]===r[7]));
   assert.ok(Math.abs(a.at(-1)[1]-log.reveals[1][2])<(full?20:10),label+' moving warning vs settlement');
  }
  const witness=await Promise.all(pages.map(async p=>{
   await wait(p,i=>window.jbProducts.some(row=>row[0]===i&&row[1]===2),i);
   return p.evaluate(i=>window.jbProducts.filter(row=>row[0]===i&&row[1]===2),i);
  }));
  console.log('product paints',JSON.stringify(witness));
  assert.ok(witness.every((rows,peer)=>rows.some(r=>Math.abs(r[2]-(peer?Math.round(log.reveals[1][2]):log.reveals[1][2]))<.01&&Math.abs(r[3]-(peer?Math.round(log.reveals[1][3]):log.reveals[1][3]))<.01)),JSON.stringify(witness));
  if(label.includes('entrant')){
   assert.equal(log.release,null);assert.deepEqual(log.writes,[]);assert.ok(log.late[2]<640);
  }else{
   assert.deepEqual(log.prior,[41,x,401,0]);assert.equal(log.release,42);
   if(escape){assert.ok(log.late[2]>640);assert.deepEqual(log.writes.map(r=>r[0]),[42]);}
   else{assert.ok(log.late[0]>740&&log.late[2]<640);assert.deepEqual(log.writes.map(r=>r[0]),[42,183]);}
  }
  if(process.env.JB_ACTIVE_SHOTS){
   const dir=process.env.JB_ACTIVE_SHOTS;fs.mkdirSync(dir,{recursive:true});
   for(const [j,p] of pages.entries()){
    const png=await p.evaluate(()=>window.jbShot);if(png)fs.writeFileSync(path.join(dir,label+'-'+(j?'guest':'host')+'.png'),Buffer.from(png.split(',')[1],'base64'));
   }
  }
  const hp=await host.evaluate(i=>G.players[1-i].hp,i);
  await all((i,hp)=>Math.abs(G.players[1-i].hp-hp)<=.11,i,hp);
 }
 assert.deepEqual(errors,[]);
}
