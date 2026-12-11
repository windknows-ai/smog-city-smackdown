'use strict';
const assert=require('node:assert/strict'),pw=require('puppeteer-core'),fs=require('node:fs');
const url=process.argv[2]||'http://127.0.0.1:53775/';assert.equal(new URL(url).hostname,'127.0.0.1');
const roster=['ranger','musk','mrbeast','greta','carney','leijun','ronaldo','jackma','ponyma','trump',...(process.argv[3]||'').split(',').filter(Boolean)];
(async()=>{
const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.setViewport({width:1280,height:720});await p.setRequestInterception(true);
p.on('request',r=>r.url().startsWith('http://127.0.0.1:')||r.url().startsWith('data:')?r.continue():r.abort());
await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
await p.goto(url);
const result=[];
for(const id of roster){
 await p.waitForFunction(id=>!!SPR[id]?.naturalWidth,{polling:50},id);
 result.push(await p.evaluate(id=>{
  toTitle();startTraining(id,true);Object.assign(G.training,{collapsed:true,sparring:false});
  const p=ME=G.players[0], e=G.training.target,y=(GT+GB)/2;
  Object.assign(p,{x:441,y,z:0,state:'idle',dir:1,face:1,t:0,sx:1,sy:1});
  Object.assign(e,{x:1173,y,inv:0});
  const d=CanvasRenderingContext2D.prototype,paint=d.drawImage,rows=[];
  d.drawImage=function(im,...args){
   if(im===SPR[id]){const tx=this.getTransform();if(Math.abs(tx.e-p.x*(tx.a||tx.d))>8)return paint.call(this,im,...args);const [x0,y0,w,h]=args.slice(-4);rows.push({x0,y0,w,h,ground:tx.transformPoint({x:0,y:y0+h}).y,scale:Math.hypot(tx.c,tx.d),alpha:this.globalAlpha});}
   return paint.call(this,im,...args);
  };
  try{G.shake=G.flash=0;render();}finally{d.drawImage=paint;}
  return {id,base:SPR_H,rows};
 },id));
}
console.log(JSON.stringify(result,null,2));if(process.env.WAVE_MODEL_OUT)fs.writeFileSync(process.env.WAVE_MODEL_OUT,JSON.stringify(result,null,2));
const ranger=result[0].rows[0];
assert.ok(ranger);
for(const r of result){
 assert.equal(r.rows.length,1,JSON.stringify(r));
 const a=r.rows[0];
 assert.ok(a.w>0&&a.h>0&&Math.abs(a.h-ranger.h)<12&&Math.abs(a.ground-ranger.ground)<12,JSON.stringify({r,ranger}));
}
assert.deepEqual(errors,[]);
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
