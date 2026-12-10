'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),pp=require('puppeteer-core');
(async()=>{
 const browser=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0});
 await page.goto(process.argv[2]||'http://127.0.0.1:53054/');
 const r=await page.evaluate(anchored=>{
  let seed=450120;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const rd=x=>Math.round(x*100)/100;
  const state=e=>({hp:rd(e.hp),x:rd(e.x),y:rd(e.y),z:rd(e.z),state:e.state,inv:e.inv||0,eligible:e.isP?pvpHittable(e):live(e)});
  const trace=[];
  for(const pvp of [true,false])for(const x of [220,340,480,740])for(const mode of pvp?['still','move','dash','down','inv','guard']:['still','move','down','inv']){
   toTitle();startTraining('bolt',pvp);
   Object.assign(G.training,{level:1,collapsed:true,noCooldown:false,unlimitedEnergy:false,invincible:false});
   const p=ME=G.players[0],e=G.training.target,y=GT+20;
   Object.assign(e,{x,y:anchored&&pvp&&mode==='move'?y+90:y,z:0,vx:0,vy:0,inv:anchored&&pvp&&mode==='inv'?110:0,state:anchored&&pvp&&mode==='down'?'down':pvp?'idle':'move',hp:800,maxHp:800});
   if(anchored&&pvp&&mode==='dash')Object.assign(e,{state:'dash',t:2,dashDir:1});
   Object.assign(p,{x:330,y,z:0,face:1,inv:0,meter:ultCost(1,p),state:'idle',hp:100,maxHp:100,spd:0,spdK:1});
   const passes=[],crosses=[],hits=[],protect=[],turn=[],before=state(e);
   let hold=0,cd=0,started=false,manual=false,spent=null;
   const original=HULT.bolt.tick, hit=hitEnemy;
   try{
    hitEnemy=function(q,a,d){
     const relevant=q===e&&a.by===p&&a.ult, before=relevant?state(q):null;
     const result=hit(q,a,d);
     if(relevant)hits.push({leg:p.u958.n+1,t:p.t,frame:G.frame,base:a.dmg,hp:rd(before.hp-q.hp),before,after:state(q)});
     return result;
    };
    HULT.bolt.tick=function(a,t,fire){
      const from=fire?40:a.x,before=state(e), leg=fire?0:a.u958?.n,st=a.t;
      original(a,t,fire);
      if(a.x!==from&&leg!==undefined){
        if(!passes[leg])passes[leg]={first:st,last:st,from,to:a.x};
        else Object.assign(passes[leg],{last:st,to:a.x});
        if((before.x-from)*(before.x-a.x)<=0)crosses.push({leg:leg+1,t:st,frame:G.frame,from,to:a.x,depth:rd(Math.abs(before.y-a.y)),before});
      }
      if(leg!==undefined&&a.u958?.n!==leg)turn.push({t:st,leg:a.u958.n,x:a.x});
    };
    p.buf.ult=5;
    let last='';
    for(let i=0;i<280;i++){
      const f=G.frame, meter=p.meter;
      if(!anchored&&mode==='move'&&p.t>=24&&p.state==='ult')e.y=Math.min(GB-8,e.y+7);
      if(!anchored&&p.state==='ult'&&p.t===40&&!manual){
        manual=true;
        if(mode==='dash')Object.assign(e,{state:'dash',t:0,face:1,vx:0});
        if(mode==='down')Object.assign(e,{state:'down',t:0,z:0,vx:0,vz:0,inv:0});
        if(mode==='inv')e.inv=30;
      }
      if(mode==='guard'&&e.state!=='down'){e.guard=6;e.face=-1;}
      step();
      if(G.cine&&G.frame===f)hold++;
      cd=Math.max(cd,p.ultCool);
      if(p.state==='ult'&&!started){spent=rd(meter-p.meter);started=true;}
      const now=state(e), sig=[now.state,now.eligible,now.inv>0].join('/');
      if(sig!==last){protect.push({global:G.frame,t:p.t,...now});last=sig;}
    }
   }finally{HULT.bolt.tick=original;hitEnemy=hit;}
   trace.push({pvp,x,mode,cost:spent,cd,hold,passes,crosses,hits,turn,protect,total:rd(before.hp-e.hp)});
  }
  return trace;
 },process.argv.includes('--expect-anchor'));
 assert.deepEqual(errors,[]);assert.equal(r.length,40);
 for(const o of r)console.log([o.pvp?'PvP':'PvE',o.mode,o.x,'legs',o.passes.map(p=>[p.first,p.last,p.to]),'cross',o.crosses.map(c=>[c.leg,c.t,c.before.state,c.before.eligible,c.depth]),'hit',o.hits.map(h=>[h.leg,h.t,h.hp]),'total',o.total,'cost/cd/hold',[o.cost,o.cd,o.hold]].map(x=>JSON.stringify(x)).join(' '));
 if(process.argv[3]&&!process.argv[3].startsWith('--'))fs.writeFileSync(process.argv[3],JSON.stringify(r,null,2));
 if(process.argv.includes('--expect-fixed')){
  for(const row of r.filter(x=>x.pvp&&x.mode==='still')){
   assert.equal(row.hits.filter(x=>x.hp>0).length,2,JSON.stringify(row));
   assert.ok(row.total<=35&&row.total>17);
   assert.deepEqual(row.turn.map(x=>x.x),[920,40]);
   assert.equal(row.hits[0].after.state,'hurt');
   assert.equal(row.hits[1].after.state,'down');
  }
  assert.ok(r.find(x=>x.pvp&&x.mode==='move'&&x.x===220).total<r.find(x=>x.pvp&&x.mode==='still'&&x.x===220).total,'moving out of lane remains counterplay');
  assert.ok(r.filter(x=>x.pvp&&x.mode==='inv').every(x=>x.hits.every(h=>!h.before.inv)),'existing i-frames remain effective');
 }
 if(process.argv.includes('--expect-anchor')){
  for(const row of r.filter(x=>x.pvp&&['still','dash'].includes(x.mode))){
   assert.equal(row.hits.filter(x=>x.hp>0).length,2,JSON.stringify(row));
   assert.equal(row.hits[0].before.x,row.x);
   assert.equal(row.hits[1].before.x,row.x);
   assert.ok(row.hits[0].t<25&&row.total>17&&row.total<=35);
   assert.deepEqual(row.turn.map(x=>x.x),[920,40]);
  }
  for(const row of r.filter(x=>x.pvp&&['move','inv','down'].includes(x.mode)))assert.equal(row.total,0,JSON.stringify(row));
 }

 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
