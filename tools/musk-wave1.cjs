'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:58201/';
assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\/(?:\?.*)?$/);
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-gpu']});
 try {
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.setViewport({width:960,height:540});
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;let r=95029;Math.random=()=>((r=(Math.imul(r,1664525)+1013904223)>>>0)/4294967296);});
 await p.goto(url,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>typeof MUSK_ART!=='undefined'&&typeof CLASS_ORDER!=='undefined',{polling:50});
 await p.evaluate(async()=>{const names=['boost','return','ship','tile','relay','exhaust','stage','pose-jet','pose-launch','pose-tile','pose-link','pose-ult']; for(const n of names)fxOk('musk-auth-'+n);await Promise.allSettled(names.map(n=>FXI['musk-auth-'+n].decode()));warmCombatFighter('musk');});
 await p.waitForFunction(()=>!!SPR.musk?.naturalWidth,{timeout:14000,polling:50});
 const data=await p.evaluate(()=>{
 const results=[],find=(k)=>G.hk.find(o=>o.kind===k);
 const allFX=['fx/musk-auth-','spr/musk','fx/starship','fx/status-'];
 const poseName={gale:'jet',root:'launch',vac:'tile',beam:'link',ult:'ult'};
 const setup=(pvp,test,lv=1)=>{
   toTitle();startTraining('musk',pvp);Object.assign(G.training,{collapsed:true,level:lv,noCooldown:false,unlimitedEnergy:false,invincible:false,sparring:false});
   const a=G.players[0],e=G.training.target,y=(GT+GB)/2;
   Object.assign(a,{x:255,y,z:0,vz:0,vx:0,vy:0,face:1,inv:0,state:'idle',meter:test==='ult'?ultCost(1,a):240,ultCool:0,ultRecovery:0});
   Object.assign(e,{x:test==='gale'?480:385,y,z:0,vx:0,vy:0,vz:0,face:-1,inv:0,state:pvp?'idle':'move',hp:950,maxHp:950,stun:0,rooted:0,pinUntil:0});
   DEV.solo.held={};DEV.solo.pressed={};ME=a;return[a,e];
 };
 const lines=()=>{
  const [a]=G.players,e=G.training.target;return {n:CLASS_ORDER.length,body:[sprOf(a)?.naturalWidth,sprOf(a)?.naturalHeight,SPR_H],skills:CLASSES.musk.sk.map(x=>x.slice(0,4)),hp:pvpHP(),cines:CINE_PROFILE.musk,ruleF:typeof G.pvpFStops};
 };
 const pvpHP=()=>PVP_HP.musk;
 for(const pvp of [false,true])for(const k of ['gale','root','vac','beam','ult']){
  const [a,e]=setup(pvp,k),meta=lines(),paid=a.meter,shots=new Set(),poseFrames=[],sounds=[],cues=[],events=[],draw=ctx.drawImage, sound=sfx, oldHp=e.hp;
  const input=(slot)=>{a.buf[slot]=6;};
  const trace=(t)=>{
   if(t<220&&(k==='beam'||t%3===0)){ try{render();if(k==='beam'&&a.state==='cast'&&a.cast==='mklink')drawPlayer(a);}catch(e){throw Error('render '+k+' '+pvp+': '+e.message);} }
   if(t<1)return;
  };
  ctx.drawImage=function(i,...args){const u=i?.currentSrc||i?.src;if(i===FXI['musk-auth-pose-'+poseName[k]])poseFrames.push([G.frame,a.state,a.t]);if(u&&allFX.some(x=>u.includes(x))){shots.add(new URL(u).pathname);}return draw.call(this,i,...args);};
  sfx=function(id,...rest){if(typeof id==='string')sounds.push([G.frame,id]);return sound(id,...rest);};
  let fTimeline=[],recallActual=null,hud=null,manualRec=false,previous=e.hp,first=null,contactState=null,maxControl=0,after=null,spellFrame=null,recall=null,ccUntil=0,lastCine=null,release=null,casterLaunch=null;
  try{
   input(k);
   for(let t=0;t<420;t++){
    if(k==='gale'&&a.state==='jump'&&a.z>0&&a.vz<0&&!manualRec){e.x=a.x;e.y=a.y;manualRec=true;}
    if(k==='vac'&&a.tileHp>0&&!manualRec){ manualRec=true;
      if(pvp)hitPvP(a,{by:e,id:'L1',dmg:12,el:'steel',chip:true},1);
      else hurtPlayer(a,12,1,false,'steel',e);

    }
    if(k==='vac'&&manualRec&&a.tileHp>0&&!recall&&a.state==='idle'){recall=[G.frame,a.cds[k]];input(k);}
    if((k==='gale'||k==='root'||k==='beam')&&a.recall?.k===k&&!recall&&t>12&&(k!=='root'||a.state==='idle')&&(k!=='beam'||(first!==null&&!pvpCinematicView()))){recall=[G.frame,a.cds[k]];input(k);}
    step();
    if(recall&&!recallActual&&a.cds[k]<recall[1]*.65){
      const item=skillBar(a).find(b=>b[0]===k),labels=[],fill=ctx.fillText;
      ctx.fillText=function(v,...args){labels.push(String(v));return fill.call(this,v,...args);};
      try{drawSkillRow(a,10,10,49,4,true);}finally{ctx.fillText=fill;}
      recallActual={frame:G.frame,before:recall[1],after:a.cds[k],ratio:a.cds[k]/recall[1]};
      hud={labels,cooldownFraction:item?skillFrac(a,item):null};
    }
    if(k==='beam'&&t<35)fTimeline.push([G.frame,a.state,a.cast,a.t,FXI['musk-auth-pose-link']?.naturalWidth]);
    const cin=pvpCinematicView();
    if(cin&&(!lastCine||lastCine.slot!==cin.slot)){lastCine={slot:cin.slot,id:cin.id,frame:G.frame,duration:cin.duration};cues.push(lastCine);}
    if(a.state==='cast'||a.state==='ult')spellFrame??=G.frame;
    if(a.z>8)casterLaunch??=G.frame;
    if(e.hp<previous){ first??=G.frame;contactState??={state:e.state,stun:e.stun,rooted:e.rooted,pin:e.pinUntil||0,historyFrame:G.frame};events.push([G.frame,Number((previous-e.hp).toFixed(3))]);}
    previous=e.hp;ccUntil=Math.max(ccUntil,e.pinUntil||0);
    if(first!==null&&e.hp>0&&G.frame>=first){if(['hurt','down','air','getup'].includes(e.state)||e.rooted>0||e.pinUntil>G.frame)maxControl=Math.max(maxControl,G.frame-first);else if(after===null)after={frame:G.frame,state:e.state};}
    trace(t);
   }
  } finally{ctx.drawImage=draw;sfx=sound;}
  results.push({pvp,slot:k,skills:meta.skills,hp:meta.hp,body:meta.body,cues,spellFrame,first,after,ccUntil,contactState,damage:oldHp-e.hp,events,poseFrames,fTimeline,shots:[...shots],sounds:[...new Set(sounds.map(x=>x[1]))],launch:casterLaunch,recall,recallActual,hud,passive:sigOf(a).name,end:{x:a.x,y:a.y,st:a.state,energy:a.meter,cd:a.cds[k],tile:a.tileHp},paid});
 }
 return results;
 });
 assert.deepEqual(errors,[]);console.log(JSON.stringify(data,null,1));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

