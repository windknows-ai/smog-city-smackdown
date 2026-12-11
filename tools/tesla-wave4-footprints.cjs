'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:58519/';assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\/$/);
(async()=>{const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
 const p=await b.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.5;});await p.goto(url+'?interactiveLobby=0',{waitUntil:'domcontentloaded'});
 const data=await p.evaluate(()=>{
 const out=[],x=350,y=(GT+GB)/2;
 for(const pvp of [false,true])for(const face of [-1,1])for(const slot of ['root','vac','beam'])for(const inside of [false,true]){
  toTitle();startTraining('tesla',pvp);Object.assign(G.training,{level:1,collapsed:true,freeEnergy:false,invincible:false,sparring:false});
  const a=ME=G.players[0],e=G.training.target;
  DEV.solo.pressed={};DEV.solo.held={};Object.assign(a,{x,y,z:0,face,inv:0,meter:160,state:'idle',vx:0,vy:0,vz:0});
  const yMax=slot==='root'?(30+fw(e)*.3)/1.4:slot==='vac'?(pvp?55:40):40;
  Object.assign(e,{x:x+(slot==='beam'?170:30)*face,y:y+yMax+(inside?-1:1),z:0,face:-face,state:pvp?'idle':'move',hp:900,maxHp:900,inv:0,vx:0,vy:0,vz:0});
  const tk=mkSrc(a,slot),hk={root:'tpcoil',vac:'tpcage',beam:'tpray'}[slot],kind={root:'coil',vac:'cage',beam:'ray'}[slot];
  srcRun(tk,()=>HK[hk].fn(a,1));const o=G.hk.find(o=>o.kind===kind);
  o.t=slot==='root'?26:slot==='vac'?21:3;
  if(slot!=='beam')srcRun(tk,()=>o.tick(o));
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});
  TS_ART[{root:'coil',vac:'cageGround',beam:'ray'}[slot]](g,o);
  const paintX=x+(slot==='beam'?180:slot==='root'?27:0)*face;
  const drawEdge=slot==='root'?(30+(pvp?PT.w*.3:0))/1.4:yMax;
  const px=(X,Y)=>g.getImageData(Math.round(X),Math.round(Y),1,1).data[3];
  out.push({pvp,face,slot,inside,loss:900-e.hp,yMax,drawEdge,inAlpha:px(paintX,y+drawEdge-3),outAlpha:px(paintX,y+drawEdge+4),cap:tk?.cap??null});
 }
 return out;
 });
 console.log(JSON.stringify(data,null,1));assert.deepEqual(err,[]);assert.equal(data.length,24);
 for(const r of data){assert.equal(r.loss>0,r.inside,JSON.stringify(r));assert.ok(r.inAlpha>0,JSON.stringify(r));assert.equal(r.outAlpha,0,JSON.stringify(r));assert.ok(r.loss<=(r.cap??Infinity)+.01);}
 }finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
