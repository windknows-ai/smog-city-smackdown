
'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53054/';
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await b.newPage();
  await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
  await page.goto(url);
  const checks=await page.evaluate(()=>{
   function arena(slot,variant){
    toTitle();startTraining('ranger',true);
    Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false});
    const [p,q]=G.players,y=(GT+GB)/2;
    Object.assign(p,{x:340,y,z:0,face:1,inv:0,hp:800,maxHp:800});
    Object.assign(q,{x:variant==='outside'?705:415,y,z:0,face:-1,inv:0,hp:800,maxHp:800,barrier:0,tileHp:0,state:'idle',t:0});
    if(variant==='dash'||variant==='outside'){q.state='dash';q.t=2;}
    if(variant==='getup'){q.state='dash';q.t=2;q.inv=24;}
    if(variant==='down'){q.state='down';q.t=2;}
    if(variant==='unrelatedUlt'){q.state='ult';q.t=2;}
    if(variant==='comboBreak'){q.brk=true;}
    const cap=mkSrc(p,slot),base={dmg:50,el:'none',kb:0,stun:1,hs:0};
    srcRun(cap,()=>hkArea(p,p.x,p.y,109,base,null,50));
    const first=800-q.hp;
    // The same source cannot exceed its cumulative per-target budget.
    if(variant==='dash'&&slot==='ult')for(let i=0;i<4;i++){
      Object.assign(q,{x:415,y,z:0,inv:0,brk:false,state:'dash',t:2});
      srcRun(cap,()=>hkArea(p,p.x,p.y,109,base,null,50));
    }
    return {first,total:800-q.hp,cap:cap.cap};
   }
   const result={};for(const slot of [...SLOTS,'ult']){
    result[slot]={};for(const variant of ['idle','dash','outside','getup','down','unrelatedUlt','comboBreak'])result[slot][variant]=arena(slot,variant);
   }
   return result;
  });
  for(const [slot,m] of Object.entries(checks)){
   assert(m.idle.first>0,slot+' did not deal damage to idle in-range target');
   assert.equal(m.dash.first,slot==='ult'||slot==='beam'?m.idle.first:0,slot+' ordinary dash policy');
   for(const reason of ['outside','getup','down','unrelatedUlt','comboBreak'])assert.equal(m[reason].first,0,slot+' changed '+reason+' protection');
   assert(m.dash.total<=m.dash.cap+.01,slot+' exceeded cast cap');
  }
  console.log('PASS per-slot dash, range, invulnerability, combo break, knocked-down state, and shared cast damage cap',JSON.stringify(checks));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
