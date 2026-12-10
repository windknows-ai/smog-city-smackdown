'use strict';
const assert=require('node:assert/strict');
const pp=require('puppeteer-core');
const fs=require('node:fs');
const url=process.argv[2]||'http://127.0.0.1:53217/';
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await b.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
  await page.setViewport({width:1280,height:720});
  await page.goto(url); await page.waitForFunction(()=>typeof CLASSES!=='undefined');
  const baseline=await page.evaluate(()=>CLASS_ORDER.slice());
  assert.equal(baseline.length,51);
  await page.goto(url+'?debut=football');await page.waitForFunction(()=>typeof CLASSES!=='undefined');
  await page.waitForFunction(()=>ART.neymar?.naturalWidth>0&&ART.haaland?.naturalWidth>0&&SPR.neymar?.naturalWidth>0&&SPR.haaland?.naturalWidth>0);
  assert.deepEqual(await page.evaluate(()=>CLASS_ORDER.filter(k=>k!=='neymar'&&k!=='haaland')),baseline);
  for(const id of ['neymar','haaland']){
   await page.evaluate(()=>{openSelect('training');render();});
   await page.$eval('button[data-hero='+id+']',e=>e.scrollIntoView({block:'center'}));await page.click('button[data-hero='+id+']');
   await page.evaluate(()=>render());await page.click('.roster-cta');await page.evaluate(()=>step());
   assert.equal(await page.evaluate(()=>G.training&&G.players[0].cls),id);
   if(process.env.FB_SHOTS) await page.screenshot({path:process.env.FB_SHOTS+'/'+id+'-arena.png'});
  }
  await page.setViewport({width:412,height:915,isMobile:true,hasTouch:true});await page.reload();
  await page.evaluate(()=>{openSelect('training');render();});
  const mobile=await page.evaluate(()=>({screen:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,
    count:document.querySelectorAll('button[data-hero="neymar"], button[data-hero="haaland"]').length}));
  assert.equal(mobile.count,2);assert(mobile.scroll<=mobile.screen+2);
  if(process.env.FB_SHOTS)await page.screenshot({path:process.env.FB_SHOTS+'/football-mobile-picker.png'});
  await page.setViewport({width:1280,height:720});await page.reload();
  const result=await page.evaluate(()=>{
   const round=x=>+(x||0).toFixed(3);
   function run(id,slot,{d=60,dy=0,mode=true,phase='normal',protection='none'}={}){
    toTitle();startTraining(id,mode); const [p]=G.players,e=G.training.target,y=(GT+GB)/2;
    Object.assign(G.training,{invincible:false,freeEnergy:false,noCooldown:false,sparring:false,collapsed:true,level:1});
    for(const o of [p,e])Object.assign(o,{x:o===p?350:350+d,y:y+(o===p?0:dy),z:0,face:o===p?1:-1,hp:700,maxHp:700,meter:o===p?(mode?250:140):0,inv:0,vx:0,vy:0,vz:0,state:'idle',t:0,guard:0,barrier:0});
    if(mode)e.el=elOf(p);
    if(phase==='blocked')spawnProp('can',442,y-45);
    if(phase==='clearcurve')spawnProp('can',442,y+2);
    p.buf[slot]=5;
    let used=null,cue=0,guide=0,plaque=0,snap=null,snapKeep=null,sAct=[],after=0;
    for(let i=0;i<150;i++){
      const g=p.meter;
      if(p.state==='cast'&&p.t>=6&&p.t<=11&&phase==='cancel')p.buf.beam=4;
      if(p.state==='ult'&&p.t===8&&phase==='cut')devPress(DEV.solo,'down');
      if(id==='haaland'&&p.fbPass&&p.state!=='cast'&&p.state!=='ult'&&phase.startsWith('catch')){
       const a=p.fbPass;
       const dest=phase==='catchfar'?a.far:slot==='vac'?a.next:a.where;
       if(dest){
         if(phase==='catchkeys'){
           if(p.x<dest.x-28)devPress(DEV.solo,'right');else devRelease(DEV.solo,'right');
           if(p.y>dest.y+9)devPress(DEV.solo,'up');else devRelease(DEV.solo,'up');
           e.x=dest.x+60;e.y=dest.y;
         }else{
           p.x=dest.x;p.y=dest.y;p.vx=p.vy=0;e.x=p.x+65;e.y=p.y;
           if(phase==='catchblocked')e.x=p.x+10;
         }
       }
      }
      if(p.state==='cast'&&phase==='escape'&&p.t>=8){e.y=y+69;}
      if((p.state==='cast'||p.state==='ult')&&protection!=='none'&&p.t>=4&&p.t<=12){
        if(protection==='dash')Object.assign(e,{state:'dash',t:4,dashDir:0,dashY:0,vx:0,vy:0});
        if(protection==='getup')e.inv=35;
      }
      step();if(used===null&&p.meter<g)used=round(g-p.meter);
      if(pvpCinematicView())cue++;
      if(G.hk?.some(q=>q.kind==='fb-contact'&&q.r===3))guide++;
      if(G.hk?.some(q=>q.kind==='fb-contact'&&q.r===4))plaque++;
      if(!snap&&plaque&&p.hp>0&&mode){
       snap={x:e.x,y:e.y};e.x+=19;e.y+=7;
      }else if(snap&&snapKeep===null){snapKeep=Math.abs(e.x-snap.x)<.01&&Math.abs(e.y-snap.y)<.01;}
      if(e.hp<700&&after===0)after=i+1;
      if(p.state!==sAct.at(-1))sAct.push(p.state);
    }
    if(phase==='cut')devRelease(DEV.solo,'down');
    if(phase==='catchkeys'){devRelease(DEV.solo,'up');devRelease(DEV.solo,'right');}
    return {loss:round(700-e.hp),used,cd:p.cdMax[slot],cue,guide,plaque,snapKeep,after,state:p.state,trace:sAct,x:p.x,y:p.y};
   }
   const n='neymar',h='haaland';
   return {
    neymar:{Q:run(n,'gale',{d:111,dy:29}),E:run(n,'root',{d:118,dy:-57}),R:run(n,'vac',{d:93}),F:run(n,'beam'),I:run(n,'ult',{d:117}),
    Eblocked:run(n,'root',{d:118,dy:-57,phase:'blocked'}),Ecurve:run(n,'root',{d:118,dy:-57,phase:'clearcurve'}),cancel:run(n,'beam',{phase:'cancel'}),Fout:run(n,'beam',{phase:'escape'}),Fdash:run(n,'beam',{protection:'dash'}),Fgetup:run(n,'beam',{protection:'getup'}),Iout:run(n,'ult',{dy:70}),Icut:run(n,'ult',{d:130,dy:48,phase:'cut'}),Idash:run(n,'ult',{protection:'dash'}),
    pve:['gale','root','vac','beam','ult'].map((s,i)=>run(n,s,{mode:false,d:[111,118,93,60,117][i],dy:[29,-57,0,0,0][i]}))},
    haaland:{Q:run(h,'gale',{d:169,dy:-15}),E:run(h,'root'),R:run(h,'vac',{phase:'catch'}),F:run(h,'beam',{phase:'catch'}),I:run(h,'ult',{phase:'catchfar'}),Inear:run(h,'ult',{phase:'catch'}),
    Fnatural:run(h,'beam',{phase:'catchkeys'}),Inatural:run(h,'ult',{phase:'catchkeys'}),Fmiss:run(h,'beam'),Imiss:run(h,'ult'),Idenied:run(h,'ult',{phase:'catchblocked'}),
    pve:['gale','root','vac','beam','ult'].map((s,i)=>run(h,s,{mode:false,d:i===0?169:60,dy:i===0?-15:0,phase:i>=2?'catch':'normal'}))}
   };
  });
  for(const [name,loss,cd,ult] of [
   ['neymar',[8,10,4,18,33],[330,450,540,750],145],
   ['haaland',[8,8,8,16,35],[390,420,510,780],150],
  ]){
   for(const [j,slot] of [...'QERFI'].entries()){
    const o=result[name][slot];
    assert.equal(o.loss,loss[j],name+' '+slot);
    if(j!==4)assert.equal(o.cd,cd[j],name+' '+slot+' cooldown');
    assert.equal(o.used,j===3?50:j===4?ult:null);
    assert.equal(o.state,'idle');
   }
   assert(result[name].F.cue>25);
   assert(result[name].I.plaque>18&&result[name].I.snapKeep);
   assert(result[name].pve.every(o=>!o.cue&&!o.plaque&&o.loss>0&&o.state==='idle'));
  }
  const n=result.neymar,h=result.haaland;
  assert.equal(n.Eblocked.loss,0);assert.equal(n.Ecurve.loss,10);assert.equal(n.cancel.loss,0);assert.equal(n.cancel.guide,0);
  assert.equal(n.Fout.loss,0);assert.equal(n.Fdash.loss,18);assert.equal(n.Fgetup.loss,0);
  assert.equal(n.Icut.loss,33);assert.equal(n.Icut.x,372);assert.equal(n.Iout.loss,0);assert.equal(n.Idash.loss,33);
  assert.equal(h.Inear.loss,31);assert.equal(h.Fnatural.loss,16);assert.equal(h.Inatural.loss,31);assert.equal(h.Fmiss.loss,0);assert.equal(h.Imiss.loss,0);assert.equal(h.Idenied.loss,0);
  assert.deepEqual(errors,[]); console.log(JSON.stringify(result,null,2));
 }finally{await b.close();}
})().catch(err=>{console.error(err);process.exitCode=1});