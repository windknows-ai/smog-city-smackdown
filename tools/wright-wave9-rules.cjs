'use strict';
const fs=require('node:fs'),A=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{const browser=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
 const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);
 await page.goto(process.argv[2]||'http://127.0.0.1:54947/');
 const out=await page.evaluate(()=>{
  const results=[];
  const refresh=(v,rank)=>{
   toTitle();startTraining('wright',v);
   Object.assign(G.training,{collapsed:true,level:rank,withAlly:false,noCooldown:false,sparring:false,invincible:false,unlimitedEnergy:false});
   G.flash=0;G.wipe=0;
   const a=G.players[0],e=G.training.target,y=(GT+GB)/2;
   Object.assign(a,{x:220,y,z:0,face:1,hp:42,maxHp:130,inv:0,state:'idle',vx:0,vy:0,meter:0});
   Object.assign(e,{x:405,y,z:0,face:-1,hp:900,maxHp:900,inv:0,state:'idle',vx:0,vy:0});
   return {a,e,y};
  };
  function active(v,rank,slot,variant){
   const {a,e,y}=refresh(v,rank),x=320,f=G.frame,old=sfx,voices=[],hits=[],aid=[];
   sfx=(id,...args)=>{voices.push(id);return old(id,...args);};
   const mo=variant==='low'?49:slot==='beam'?50:slot==='ult'?ultCost(1,a):0;
   const shouldPlace=variant==='aid'?801:slot==='gale'?400:435;
   a.x=x;a.meter=mo;
   if(variant==='boss')e.T={...e.T,boss:true};
   let cine=0,started=null,over=null,paid=null,cd=0,topBarrier=0;const all=new Set();
   try{
    devPress(DEV.solo,slot);
    for(let n=0;n<360;n++){
     if(n===1)devRelease(DEV.solo,slot);
     const y2=variant==='outside'?y+36:y;
     Object.assign(e,{x:shouldPlace,y:y2,vx:0,vy:0,z:variant==='height'?80:0,vz:0,inv:variant==='other-iv'?60:0,brk:0,
       t:variant==='dash'?2:0,state:variant==='dash'?'dash':'idle',guard:variant==='guard'?35:0});
     const before=[a.hp,a.meter,e.hp,G.frame];step();
     if(pvpCinematicView()&&before[3]===G.frame)cine++;
     if(started===null&&(a.state==='cast'||a.state==='ult')){started=G.frame-f;paid=mo-a.meter;}
     if(started!==null&&over===null&&!['cast','ult'].includes(a.state))over=G.frame-f;
     if(slot==='beam'&&variant==='aid'&&G.frame>f+24)a.x=x+420;
     if(e.hp<before[2])hits.push([G.frame-f,before[2]-e.hp,e.stun||0,Math.max(0,(e.pinUntil||0)-G.frame)]);
     if(a.hp-before[0]>.1)aid.push([G.frame-f,a.hp-before[0],a.meter-before[1]]);
     cd=Math.max(cd,a.cds[slot]||0);topBarrier=Math.max(topBarrier,a.barrier);
     for(const o of G.hk)if(o.kind==='new-glider')all.add(o.b);
    }
   }finally{sfx=old;}
   return {v,rank,slot,variant,started,paid,over,cine,cd,dist:a.x-x,topBarrier,hits,aid,art:[...all],voices:[...new Set(voices.filter(id=>id.startsWith('wr-')))]};
  }
  for(const v of [true,false]){
   for(const slot of ['gale','root','vac','beam','ult'])results.push(active(v,1,slot,'base'));
   for(const opt of ['low','outside','height','dash','guard','other-iv','aid'])results.push(active(v,1,'beam',opt));
   if(!v){results.push(active(v,1,'beam','boss'));results.push(active(v,3,'vac','base'));}
  }
  const passive=[];
  for(const v of [true,false]){
   const {a,e,y}=refresh(v,1),rows=[],old=SIG.wright.hit;
   for(let i=0;i<5;i++){
    Object.assign(a,{x:405,y,face:1,inv:0,state:'idle',meter:0,vx:0,vy:0});
    Object.assign(e,{x:440,y,face:-1,inv:0,state:'idle',hp:900,vx:0,vy:0});
    const trace=[],gain=gainMeter;
    gainMeter=(q,n,...args)=>{if(q===a)trace.push([n,...args]);return gain(q,n,...args);};
    try{devPress(DEV.solo,'light');for(let f=0;f<32;f++){step();if(f===0)devRelease(DEV.solo,'light');}}finally{gainMeter=gain;}
    rows.push({i,meter:a.meter,loss:900-e.hp,trace});
   }
   passive.push({v,rows});
  }
  return {results,passive};
 });
 console.log(JSON.stringify(out));
 A.deepEqual(errors,[]);
 for(const v of [true,false]){
  const get=(slot,variant='base',rank=1)=>out.results.find(o=>o.v===v&&o.rank===rank&&o.slot===slot&&o.variant===variant);
  for(const slot of ['gale','root','vac','beam','ult'])A.ok(get(slot).started!==null&&get(slot).voices.length>0,JSON.stringify(get(slot)));
  A.ok(get('gale').hits.length===1&&get('gale').dist===180);
  A.ok(get('root').aid.length===1&&get('root').aid[0][1]>0&&get('root').aid[0][2]>0);
  A.equal(get('vac').topBarrier,9);A.equal(get('beam').paid,50);A.equal(get('beam','low').started,null);
  A.equal(get('beam','outside').hits.length,0);A.equal(get('beam','height').hits.length,0);
  A.equal(get('beam').cine>0,v);A.equal(get('ult').cine>0,v);A.ok(get('ult').hits.length>=1);
  A.ok(get('beam','aid').aid.some(a=>a[1]>0&&a[2]>0));
  if(v){A.equal(get('beam','dash').hits[0][1],get('beam').hits[0][1]);A.ok(get('beam','guard').hits[0][1]<get('beam').hits[0][1]);A.equal(get('beam','other-iv').hits.length,0);}
  else{A.equal(get('vac','base',3).topBarrier,15);A.ok(get('beam','boss').hits.length===1&&get('beam','boss').hits[0][3]===0);}
  const pp=out.passive.find(o=>o.v===v).rows;
  A.ok(pp.every(o=>o.loss>0));A.ok(!pp.slice(0,4).some(o=>o.trace.some(n=>n[0]===3&&n[1]===true)));A.ok(pp[4].trace.some(n=>n[0]===3&&n[1]===true));
 }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
