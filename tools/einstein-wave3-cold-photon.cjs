'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:58419/';assert.match(url,/^http:\/\/127\.0\.0\.1:\d+\/$/);
(async()=>{
 const b=await pp.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
 const all=[];
 for(const [pvp,face] of [[false,1],[true,-1],[true,1]]){
  const c=await b.createBrowserContext(),p=await c.newPage(),req=[],net=[],err=[];
  p.on('pageerror',e=>err.push(e.message));
  p.on('request',r=>{if(/\/fx\/einstein-photon\.webp(?:\?|$)/.test(r.url()))req.push(r.url());});
  p.on('response',r=>{if(/\/fx\/einstein-photon\.webp(?:\?|$)/.test(r.url()))net.push(r.status());});
  await p.setViewport({width:960,height:540});
  await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.5;});
  await p.goto(url+'?interactiveLobby=0',{waitUntil:'load'});
  await p.evaluate(({pvp,face})=>{
   toTitle();startTraining('einstein',pvp);Object.assign(G.training,{collapsed:true,freeEnergy:false,noCooldown:false,invincible:false,sparring:false});
   const a=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;DEV.solo.pressed={};DEV.solo.held={};
   Object.assign(a,{x:400,y,face,z:0,state:'idle',vx:0,vy:0,vz:0,meter:0});
   Object.assign(e,{x:400+face*220,y,z:0,face:-face,inv:0,hp:900,maxHp:900,state:pvp?'idle':'move'});
  },{pvp,face});
  await p.keyboard.press('e');
  const r=await p.evaluate(()=>{
   const watch=[],orig=ctx.drawImage;let flight=null,firstDraw=null,measure=null;
   ctx.drawImage=function(img,...a){
    const src=img?.currentSrc||img?.src;
    if(src&&/\/fx\/einstein-photon\.webp(?:\?|$)/.test(src)){
     const o=G.hk.find(o=>o.kind==='light');watch.push({frame:G.frame,dir:Math.sign(ctx.getTransform().a),front:a[0]+a[2],r:o?.r});
     firstDraw??=G.frame;
    }
    return orig.call(this,img,...a);
   };
   try{
    for(let j=0;j<38;j++){
     step();const o=G.hk.find(o=>o.kind==='light');if(!o)continue;
     flight??=G.frame;render();
     if(measure===null&&j>16&&watch.length){measure=G.frame;break;}
    }
   }finally{ctx.drawImage=orig;}
   return {flight,firstDraw,measure,watch};
  });
  assert.deepEqual(err,[]);assert.equal(req.length,1,JSON.stringify({req,net}));
  assert.deepEqual(net,[200]);assert.ok(r.firstDraw!==null&&r.firstDraw===r.flight);
  assert.ok(r.watch.every(v=>v.dir===face&&Math.abs(v.front-v.r)<1e-6));
  if(process.env.EI_SHOTS)await p.screenshot({path:require('node:path').join(process.env.EI_SHOTS,`e-cold-${pvp?'pvp':'pve'}-${face}.png`)});
  all.push({pvp,face,homedRequests:req.length,...r});await c.close();
 }
 console.log(JSON.stringify(all,null,1));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
