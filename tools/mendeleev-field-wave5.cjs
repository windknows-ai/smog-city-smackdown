'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),PW=require('puppeteer-core');
(async()=>{
 const b=await PW.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.url().includes('mendeleev-field-')&&r.status()>=400)errs.push(r.status()+' '+r.url());});
 await p.setViewport({width:960,height:540});
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(process.argv[2]||'http://127.0.0.1:52660/');
 await p.evaluate(async()=>{warmCombatFighter('mendeleev');
  await Promise.all(['energy','flow','nature','steel','smog','gas'].map(async k=>{const im=new Image();im.src='fx/mendeleev-field-'+k+'.webp';await im.decode();}));
 });
 const keys=['energy','flow','nature','steel','smog','gas'];
 const dst=process.env.MD_FIELD_SHOTS;if(dst)fs.mkdirSync(dst,{recursive:true});
 for(const pv of [false,true])for(const face of [-1,1])for(const [i,key] of keys.entries()){
  const phase=await p.evaluate(({i,pv,face})=>{
   toTitle();startTraining('mendeleev',pv);
   Object.assign(G.training,{level:1,collapsed:true,invincible:false});G.props=[];G.truck=null;
   const a=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
   const x=face>0?275:685;
   Object.assign(a,{x,y,face,inv:0,z:0,state:'idle',meter:130,mdI:i<5?i:1,mdT:0});
   Object.assign(e,{x:x+face*220,y,z:0,inv:0,hp:650,maxHp:650});
   const slot=i<5?'root':'gale';
   devPress(DEV.solo,slot);
   for(let t=0;t<(i<5?41:15);t++){step();if(t===0)devRelease(DEV.solo,slot);}
   let aa=[];
   const orig=ctx.drawImage;
   ctx.drawImage=function(im,...c){
    if((im?.src||'').includes('mendeleev-field-')){
     const k=im.src.split('/').at(-1),w=c.at(-2),h=c.at(-1);
     aa.push({k,w,h,exact:Math.abs(w/h-im.naturalWidth/im.naturalHeight)<.002});
    }
    return orig.call(this,im,...c);
   };
   try{render();}finally{ctx.drawImage=orig;}
   return {hp:e.hp,x:a.x,by:aa,slot};
  },{i,pv,face});
  A.ok(phase.by.some(v=>v.k==='mendeleev-field-'+key+'.webp'),JSON.stringify([i,key,phase]));
  A.ok(phase.by.every(v=>v.exact&&v.w>0&&v.h>0),JSON.stringify(phase));
  A.ok(i===5?Math.abs(phase.x-(face>0?275:685))===220:phase.hp<650);
  if(dst&&pv&&face===1)await p.screenshot({path:path.join(dst,key+'.png')});
  console.log(key,pv,face,phase.hp.toFixed(3),phase.by.map(({k,w,h})=>[k,w.toFixed(1),h.toFixed(1)]));
 }
 A.deepEqual(errs,[]);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
