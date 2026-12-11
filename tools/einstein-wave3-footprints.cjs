'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:58419/';assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\/$/);
(async()=>{
 const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
 const p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.5;});
 await p.goto(url+'?interactiveLobby=0',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>fxOk('einstein-photon'),{polling:50,timeout:10000});
 const d=await p.evaluate(()=>{
  const result=[],x=400,y=(GT+GB)/2;
  for(const pvp of [false,true])for(const dir of [-1,1])for(const [slot,name,dx,dy,z=0] of [
   ['gale','pulse',60,0],['gale','pull-only',145,0],['gale','outside',151,0],
   ['root','near',42,33],['root','outside',42,35],['root','air',42,33,100],
   ['vac','near',217,0],['vac','outside',221,0],
   ['beam','near',120,74],['beam','outside',120,76]
  ]){
   toTitle();startTraining('einstein',pvp);Object.assign(G.training,{level:1,collapsed:true,freeEnergy:false,noCooldown:false,invincible:false,sparring:false});
   const a=ME=G.players[0],e=G.training.target;
   Object.assign(a,{x,y,z:0,face:dir,vx:0,vy:0,vz:0,meter:250,state:'idle',inv:0});
   Object.assign(e,{x:x+dx*dir,y:y+dy,z,state:pvp?(z?'jump':'idle'):'move',inv:0,hp:900,maxHp:900,barrier:0,guard:0,stun:0,rooted:0,pinUntil:0});
   const oldX=e.x,token=mkSrc(a,slot),cast={gale:'esjump',root:'eslight',vac:'esdilate',beam:'esrewind'}[slot];
   srcRun(token,()=>HK[cast].fn(a,1));
   const k={gale:'worm',root:'light',vac:'clock',beam:'rewind'}[slot],o=G.hk.find(o=>o.kind===k);
   o.t=slot==='gale'?10:8;
   if(o.tick)srcRun(token,()=>o.tick(o));
   const actual=document.createElement('canvas');actual.width=W;actual.height=H;const g=actual.getContext('2d',{willReadFrequently:true}),ellipses=[],assets=[],imageBoxes=[];
   const ellipse=g.ellipse, draw=g.drawImage;g.ellipse=function(x,y,rx,ry,...a){ellipses.push([x,y,rx,ry]);return ellipse.call(this,x,y,rx,ry,...a);};
   g.drawImage=function(i,...r){const u=i?.currentSrc||i?.src;if(u){const basename=u.split('/').at(-1);assets.push(basename);imageBoxes.push([basename,...r]);}return draw.call(this,i,...r);};
   EIN_ART[k](g,o);
   const px=(a,b)=>g.getImageData(a|0,b|0,1,1).data[3];
   result.push({pvp,dir,slot,name,z,move:e.x-oldX,hpLoss:900-e.hp,root:e.pinUntil>G.frame,cap:token?.cap??null,
    capture:o.hp0?.has(e)||false,fieldX:o.x,fieldY:o.y,r:o.r,ellipses,assets,imageBoxes,paint:slot==='beam'?[px(o.x,o.y+70),px(o.x,o.y+80)]:null});
  }
  return result;
 });
 console.log(JSON.stringify(d,null,1));assert.deepEqual(errs,[]);assert.equal(d.length,40);
 for(const v of d){
  const {slot,name,ellipses,fieldX,fieldY}=v;
  if(slot==='gale'){
   assert.equal(v.hpLoss>0,name==='pulse');assert.equal(Math.abs(v.move)>0,name!=='outside');
   assert.ok(ellipses.some(([x,y,rx,ry])=>x===fieldX&&y===fieldY&&rx===150&&ry===150/1.6));
   assert.ok(ellipses.some(([x,y,rx,ry])=>x===fieldX&&y===fieldY&&rx===(v.pvp?96:80)&&ry===36));
  }
  if(slot==='root'){assert.equal(v.hpLoss>0,name!=='outside');assert.deepEqual(v.assets,['einstein-photon.webp']);const [,left,,width]=v.imageBoxes[0];assert.ok(Math.abs(left+width-v.r)<1e-6);}
  if(slot==='vac'){assert.equal(v.root,name==='near');assert.ok(ellipses.some(([x,y,rx,ry])=>x===fieldX&&y===fieldY&&rx===220&&ry===220/1.6));}
  if(slot==='beam'){assert.equal(v.capture,name==='near');assert.ok(ellipses.some(([x,y,rx,ry])=>x===fieldX&&y===fieldY&&rx===150&&ry===75));assert.ok(v.paint[0]>0&&v.paint[1]===0);}
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
