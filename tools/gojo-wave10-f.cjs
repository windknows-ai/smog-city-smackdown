'use strict';
const A=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
 const p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);await p.goto(process.argv[2]||'http://127.0.0.1:54975/');
 const out=await p.evaluate(()=>{
  const rows=[];
  for(const v of [true,false])for(const variant of ['neutral','dash','leave','protected','guard','energy49']){
   toTitle();startTraining('gojo',v);Object.assign(G.training,{level:1,collapsed:true,withAlly:false,invincible:false,noCooldown:false,sparring:false,unlimitedEnergy:false});
   G.flash=0;G.wipe=0;G.truck=null;G.props=[];
   const a=ME=G.players[0],e=G.training.target,y=(GT+GB)/2,before=G.frame,start=variant==='energy49'?49:50;
   Object.assign(a,{x:220,y,z:0,face:1,meter:start});
   const o={v,variant,hit:null,damage:0,paid:0,cd:0,cinematic:false,restored:null};
   devPress(DEV.solo,'beam');
   for(let n=0;n<235;n++){
    if(n===1)devRelease(DEV.solo,'beam');
    const dash=variant==='dash',guard=variant==='guard';
    Object.assign(e,{x:400,y:variant==='leave'&&G.frame>before+21?y+70:y,z:0,face:-1,inv:variant==='protected'?8:0,state:dash?'dash':v?'idle':'move',t:dash?3:0,dashDir:1,vx:0,vy:0,vz:0,guard:guard?30:0});
    const hp=e.hp;step();
    if(pvpCinematicView()?.slot==='beam')o.cinematic=true;
    if(a.state==='cast'){o.paid=start-a.meter;o.cd=Math.max(o.cd,a.cds.beam||0);}
    if(o.paid>0&&a.state!=='cast')o.restored??=G.frame-before;
    if(e.hp<hp){o.damage+=hp-e.hp;o.hit??=G.frame-before;}
   }
   rows.push(o);
  }
  return rows;
 });
 A.deepEqual(errs,[]);console.log(JSON.stringify(out));
 for(const v of [true,false]){
  const r=Object.fromEntries(out.filter(x=>x.v===v).map(x=>[x.variant,x]));
  A.ok(r.neutral.damage>0&&r.neutral.restored!==null);A.equal(r.neutral.paid,50);A.equal(r.neutral.cinematic,v);
  A.equal(r.leave.damage,0);A.equal(r.energy49.paid,0);A.equal(r.energy49.damage,0);
  if(v){A.equal(r.dash.damage,r.neutral.damage);A.equal(r.protected.damage,0);A.ok(r.guard.damage>0&&r.guard.damage<r.neutral.damage);}
 }
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
