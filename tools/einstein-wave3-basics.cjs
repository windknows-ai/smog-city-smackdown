'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:58419/';assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\/$/);
(async()=>{
 const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try {
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.5;});
 await p.goto(url+'?interactiveLobby=0',{waitUntil:'domcontentloaded'});
 await p.evaluate(()=>{warmCombatFighter('einstein');warmCombatFighter('ranger');});
 await p.waitForFunction(()=>[SPR.einstein,SPR.ranger,...SPRW.einstein,SPRK.einstein[1],SPRK.einstein[2]].every(Boolean),{polling:50,timeout:16000});
 const d=await p.evaluate(()=>{
  const setup=(pvp,me='einstein',dx=28,dy=0,en=0)=>{
   toTitle();startTraining(me,pvp);Object.assign(G.training,{level:1,collapsed:true,noCooldown:false,freeEnergy:false,invincible:false,sparring:false});
   const a=ME=G.players[0],e=G.training.target,x=350,y=(GT+GB)/2;
   DEV.solo.pressed={};DEV.solo.held={};
   Object.assign(a,{x,y,z:0,face:1,inv:0,vx:0,vy:0,vz:0,hp:900,maxHp:900,meter:en,state:'idle'});
   Object.assign(e,{x:x+dx,y:y+dy,z:0,face:-1,inv:0,vx:0,vy:0,vz:0,hp:900,maxHp:900,state:pvp?'idle':'move',t:0,shield:0,barrier:0,guard:0,pinUntil:0,dilateUntil:0,trainingDummy:true});
   return [a,e];
  };
  const rows=[];
  for(const pvp of [false,true]){
   const models=[];
   for(const me of ['einstein','ranger']){
    const [a,e]=setup(pvp,me);if(me==='einstein'){
     const walk=new Set(),real=ctx.drawImage;
     ctx.drawImage=function(im,...r){const x=im?.currentSrc||im?.src;if(x&&/einstein/.test(x))walk.add(x.split('/').at(-1));return real.call(this,im,...r);};
     try{drawPlayer(a);a.state='walk';a.vx=3;for(let k=0;k<15;k++){a.cyc=k*Math.PI/6;drawPlayer(a);}}finally{ctx.drawImage=real;}
     models.push({me,model:[fw(a),fh(a),SPR_H],walk:[...walk]});
    }else models.push({me,model:[fw(a),fh(a),SPR_H]});
   }
   const atoms=[];
   function hit(id,tag,dx,dy,meter){
    const [a,e]=setup(pvp,'einstein',dx,dy,meter);
    const seen=new Set(),keys=new Set(),real=ctx.drawImage;
    ctx.drawImage=function(im,...r){const x=im?.currentSrc||im?.src;if(x&&/einstein/.test(x))keys.add(x.split('/').at(-1));return real.call(this,im,...r);};
    let clear=null,first=null,confirm=null;
    try{
     startAtk(id);
     for(let t=0;t<85;t++){
      const before=e.hp,prior=a.state;step();
      if(before>e.hp)first??=G.frame;
      if(a.hitConfirm)confirm??=G.frame;
      if(prior==='atk'&&a.state!=='atk')clear??=[G.frame,a.state,a.t];
      for(const o of G.proj)if(o.by===a&&o.kind==='shot')seen.add(o);
      if(t<26&&t%3===0)drawPlayer(a);
     }
    }finally{ctx.drawImage=real;}
    atoms.push({tag,id,meter,first,confirm,clear,damage:900-e.hp,shot:[...seen].map(o=>o.sub),poses:[...keys]});
   }
   hit('L1','clean',28,0,0);
   hit('L1','miss',28,85,0);
   hit('L2','light2',28,0,0);
   hit('L3','light3',28,0,0);
   hit('L4','L4-far',100,0,0);
   hit('HC','HC-near',28,0,0);
   hit('HC','HC-far',128,0,0);
   hit('L1','energy100',28,0,100);
   hit('L1','energy500',28,0,500);
   const [a,e]=setup(pvp,'einstein',145,10);startDash(1);
   const initial=e.pinUntil-G.frame,starts=G.hk.find(o=>o.kind==='es-frame'&&o.r===initial);
   for(let i=0;i<36;i++)step();
   Object.assign(a,{x:350,y:(GT+GB)/2,z:0,vx:0,vy:0,face:1,state:'idle'});e.x=495;e.y=a.y+10;startDash(1);
   const second=Math.max(0,e.pinUntil-G.frame);
   rows.push({pvp,models,atoms,dash:{initial,second,marker:!!starts,repeatWindow:e.pinUntil}});
  }
  return rows;
 });
 console.log(JSON.stringify(d,null,2));assert.deepEqual(errors,[]);
 for(const r of d){
  assert.deepEqual(r.models[0].model,r.models[1].model);assert.equal(r.models[0].walk.length,5);
  const m=Object.fromEntries(r.atoms.map(o=>[o.tag,o]));
  for(const k of ['clean','light2','light3','HC-near'])assert.ok(m[k].damage>0&&m[k].poses.includes('einstein_h.webp'),JSON.stringify(m[k]));
  assert.equal(m.miss.damage,0);assert.equal(m.miss.confirm,null);if(r.pvp)assert.equal(m.miss.clear[1],'land');
  for(const k of ['clean','light2','light3'])assert.deepEqual(m[k].shot,[]);
  assert.deepEqual(m['L4-far'].shot,['atom']);assert.ok(m['L4-far'].damage>0);
  assert.deepEqual(m['HC-far'].shot,['atom']);assert.ok(m['HC-far'].damage>0);
  assert.ok(Math.abs(m.energy100.damage/m.clean.damage-1.08)<.0001);assert.ok(Math.abs(m.energy500.damage/m.clean.damage-1.4)<.0001);
  assert.equal(r.dash.initial,r.pvp?16:28);assert.equal(r.dash.second,0);assert.ok(r.dash.marker);
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
