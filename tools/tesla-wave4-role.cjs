'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:58519/';assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\/$/);
(async()=>{
 const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try {
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.5;});
 await p.goto(url+'?interactiveLobby=0',{waitUntil:'domcontentloaded'});
 await p.evaluate(()=>{warmCombatFighter('tesla');warmCombatFighter('ranger');});
 await p.waitForFunction(()=>[SPR.tesla,SPR.ranger,...SPRW.tesla,SPRK.tesla[1],SPRK.tesla[2]].every(Boolean),{polling:50,timeout:16000});
 const d=await p.evaluate(()=>{
  const y=(GT+GB)/2,x=350;
  const setup=(pvp,me='tesla',dx=28,dy=0,boss=false)=>{
   toTitle();startTraining(me,pvp);Object.assign(G.training,{level:1,collapsed:true,noCooldown:false,freeEnergy:false,invincible:false,sparring:false});
   const a=ME=G.players[0],old=G.training.target,e=boss?spawn('golem',true):old;
   if(e!==old){old.remove=true;old.dead=true;G.training.target=e;G.training.lastHp=900;}
   DEV.solo.pressed={};DEV.solo.held={};
   Object.assign(a,{x,y,z:0,face:1,inv:0,vx:0,vy:0,vz:0,hp:900,maxHp:900,meter:150,state:'idle'});
   Object.assign(e,{x:x+dx,y:y+dy,z:0,face:-1,inv:0,vx:0,vy:0,vz:0,hp:900,maxHp:900,cd:180,state:pvp?'idle':'move',t:0,shield:0,barrier:0,guard:0,pinUntil:0,trainingDummy:true});
   return [a,e];
  },out=[];
  for(const pvp of [false,true]){
   const row={pvp,attacks:[],body:[],passive:[],f:[]};
   for(const cls of ['ranger','tesla']){
    const [a]=setup(pvp,cls);const painted=new Set(),draw=ctx.drawImage;
    ctx.drawImage=function(img,...args){const file=(img?.currentSrc||img?.src)?.split('/').at(-1);if(file?.startsWith(cls))painted.add(file);return draw.call(this,img,...args);};
    try{drawPlayer(a);a.state='walk';a.vx=3;for(let j=0;j<24;j++){a.cyc=j*Math.PI/6;drawPlayer(a);}}finally{ctx.drawImage=draw;}
    row.body.push({cls,model:[fw(a),fh(a),SPR_H],painted:[...painted]});
   }
   for(const [k,id,dx,dy] of [['clean','L1',30,0],['miss','L1',30,85],['outside','L3',175,0],['light2','L2',30,0],['light3','L3',30,0],['volt-only','L4',125,0],['heavy','HC',30,0],...(pvp?[['guard','L1',30,0],['barrier','L2',30,0],['dodge','L3',30,0]]:[])]){
    const [a,e]=setup(pvp,'tesla',dx,dy);const shots=new Set(),painted=new Set(),draw=ctx.drawImage;
    let start=null,conf=null,done=null;if(k==='barrier')e.barrier=500;if(k==='dodge')e.inv=100;ctx.drawImage=function(img,...args){const file=(img?.currentSrc||img?.src)?.split('/').at(-1);if(file?.startsWith('tesla'))painted.add(file);return draw.call(this,img,...args);};
    try{startAtk(id);for(let n=0;n<80;n++){if(k==='guard'){e.guard=100;e.face=-1;}const old=e.hp,state=a.state;step();if(e.hp<old)start??=G.frame;if(a.hitConfirm)conf??=G.frame;if(state==='atk'&&a.state!=='atk')done??=[G.frame,a.state,a.t];
    for(const o of G.proj)if(o.by===a&&o.kind==='shot')shots.add(o);if(n<26&&n%3===0)drawPlayer(a);}}finally{ctx.drawImage=draw;}
    row.attacks.push({k,id,damage:900-e.hp,start,conf,done,shots:[...shots].map(o=>o.sub),painted:[...painted]});
   }
   {
    const [a,e]=setup(pvp),y=(GT+GB)/2;
    const others=pvp?[]:[spawn('gob',true),spawn('gob',true),spawn('gob',true)];
    for(const [i,v] of others.entries())Object.assign(v,{x:x+[120,145,335][i],y:y+28+i*2,hp:900,maxHp:900,inv:0,state:'move',trainingDummy:true});
    for(let j=0;j<3;j++){
     Object.assign(a,{x,y,z:0,face:1,inv:0,state:'idle',vx:0,vy:0,vz:0});
     Object.assign(e,{x:x+28,y,z:0,face:-1,inv:0,hp:900,maxHp:900,state:pvp?'idle':'move',t:0,guard:0,cbD:0});
     G.combo=0;G.hitstop=0;ME=a;startAtk('L1');
     let arcs=0;for(let t=0;t<32;t++){step();arcs=Math.max(arcs,G.hk.filter(o=>o.kind==='ts-path'&&o.a===6).length);}
     row.passive.push({sig:a.sigN,damage:900-e.hp,arcCount:arcs,others:others.map(v=>900-v.hp)});
    }
   }
   for(const [kind,dy] of [['front',0],['edge',39],['outside',41],...(!pvp?[['golem',0]]:[])]){
    const [a,e]=setup(pvp,'tesla',215,dy,kind==='golem'),poise=e.poise,oldSound=sfx,sounds=[];
    a.meter=50;a.buf.beam=6;let cue=null,cast=null,bodyEnd=null,first=null,paid=null,damage=0,lastHold=null,hitStagger=null;
    sfx=(id,...a)=>{sounds.push([G.frame,id]);return oldSound(id,...a);};
    try{for(let t=0;t<190;t++){
     e.x=x+215;e.y=y+dy;const before=e.hp;step();
     if(pvpCinematicView())cue??=pvpCinematicView().slot;
     if(a.state==='cast'){cast??=G.frame;paid??=50-a.meter;}
     if(cast!==null&&a.state!=='cast')bodyEnd??=G.frame;
     if(pvpFStopHas(e,livePvpFStops()))lastHold=G.frame;
     if(e.hp<before){first??=G.frame;damage+=before-e.hp;hitStagger??=e.stagger||0;}
    }}finally{sfx=oldSound}
    row.f.push({kind,cue,cast,bodyEnd,first,paid,damage,lastHold,hitStagger,poise,poiseAfter:e.poise,boss:!!e.T?.boss,sounds});
   }
   out.push(row);
  }
  return out;
 });
 console.log(JSON.stringify(d,null,2));assert.deepEqual(errors,[]);
 for(const r of d){
  assert.deepEqual(r.body[0].model,r.body[1].model);assert.equal(r.body[1].painted.length,5);
  const m=Object.fromEntries(r.attacks.map(o=>[o.k,o]));
  for(const k of ['clean','light2','light3','heavy'])assert.ok(m[k].damage>0&&m[k].painted.includes('tesla_h.webp'),JSON.stringify(m[k]));
  assert.equal(m.miss.damage,0);assert.equal(m.miss.conf,null);assert.equal(m.outside.damage,0);assert.equal(m.outside.conf,null);
  if(r.pvp){for(const n of ['guard','barrier','dodge'])assert.equal(m[n].conf,null,JSON.stringify(m[n]));assert.equal(m.barrier.damage,0);assert.equal(m.dodge.damage,0);}if(r.pvp)assert.equal(m.miss.done[1],'land');
  for(const k of ['clean','light2','light3'])assert.deepEqual(m[k].shots,[]);
  assert.deepEqual(m['volt-only'].shots,['volt']);assert.ok(m['volt-only'].damage>0);assert.equal(m['volt-only'].start,m['volt-only'].conf);assert.equal(m.heavy.start,m.heavy.conf);
  const passive=r.passive[2];assert.equal(passive.sig,3);assert.equal(passive.arcCount,r.pvp?1:2);
  if(r.pvp)assert.ok(passive.damage>r.passive[0].damage);else assert.deepEqual(passive.others.map(v=>v>0),[true,true,false]);
  for(const f of r.f){assert.equal(f.paid,50);assert.equal(f.cue,r.pvp?'beam':null);assert.equal(f.damage>0,f.kind!=='outside');if(f.first!==null)assert.equal(f.first-f.cast,30);if(r.pvp)assert.equal(f.lastHold,f.bodyEnd-1);}
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
