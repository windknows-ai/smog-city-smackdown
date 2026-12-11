'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),pp=require('puppeteer-core');
const [root,out]=process.argv.slice(2);
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});
 await p.setRequestInterception(true);
 p.on('request',async r=>{const u=new URL(r.url());if(u.origin!=='http://127.0.0.1:53967')return r.abort();const f=path.join(root,u.pathname==='/'?'index.html':u.pathname),ext=path.extname(f);
 try{await r.respond({status:200,contentType:{'.js':'application/javascript','.html':'text/html','.webp':'image/webp','.css':'text/css'}[ext]||'application/octet-stream',body:await fs.promises.readFile(f)});}catch{if(!r.isInterceptResolutionHandled())await r.respond({status:404,body:''});}});
 await p.goto('http://127.0.0.1:53967/?newKits=private-eighteen-release',{waitUntil:'domcontentloaded'}); await p.waitForFunction(()=>CLASS_ORDER.length===69);
 const results=await p.evaluate(()=>{
  const refs=['lindan','hamilton','verstappen','kobe','haaland','buffett','hawking','jackma','brucelee','bolt','ronaldo','mbappe','ranger','leijun'];
  const roles=CLASS_ORDER.slice(51).concat(refs.filter(x=>!CLASS_ORDER.slice(51).includes(x)&&CLASS_ORDER.includes(x)));
  const report={};
  function trial(id, slot, dx,dy,z,escape=0){
   startTraining(id,true);G.training.level=1;
   const a=G.players[0],e=G.training.target,y=(GT+GB)/2;
   Object.assign(a,{x:300,y,face:1,meter:200,ultCool:0});Object.assign(e,{x:300+dx,y:y+dy,z,hp:800,maxHp:800,inv:0});
   Math.random=()=>.42;a.buf[slot]=5;
   let n=0,settles=0,last=800,marks=new Set(),effects=new Set();
   for(;n<95;n++){
    e.x=300+dx;e.y=clamp(y+dy+escape*Math.min(76,Math.max(0,n-7)*4),GT+1,GB-1);e.z=z;e.vx=e.vy=e.vz=0;
    step();
    if(e.hp<last){last=e.hp;settles++;}
    for(const o of G.proj)if(o.by===a)marks.add(o);
    for(const o of G.hk)if(o.by===a&&['nw-rally-shuttle','race-ground','race-authored','nw-kobe-shot','fb-contact'].includes(o.kind))effects.add(o.kind+':'+o.r);
   }
   return {damage:Math.round((800-last)*1000)/1000,settles,projectiles:marks.size,effects:[...effects]};
  }
  for(const id of roles){
   const slots=report[id]={};for(const k of ['gale','root','vac','beam']){
    const grid={};for(const dy of [0,-56,-32,-20,20,32,56]){const xs=[];for(let x=6;x<=426;x+=10){if(trial(id,k,x,dy,0).damage)xs.push(x);}grid[dy]=xs;}
    const x=grid[0].at(-1)||grid[-32].at(-1)||grid[32].at(-1)||66, y=grid[0].length?0:grid[-32].length?-32:grid[32].length?32:0;
    const sampleXs=(grid[y].length?grid[y]:[x]).filter((n,i,a)=>i===0||i===Math.floor(a.length/2)||i===a.length-1);
    slots[k]={grid,samples:sampleXs.map(xx=>[xx,y,trial(id,k,xx,y,0)]),moving:[-1,1].map(dir=>trial(id,k,sampleXs[Math.floor(sampleXs.length/2)],y,0,dir).damage),zApproach:[0,24,47,49,58,61,69,80,86].map(z=>[z,trial(id,k,sampleXs[Math.floor(sampleXs.length/2)],y,z).damage])};
   }
  }
  return report;
 });
 assert.deepEqual(errors,[]);fs.writeFileSync(out,JSON.stringify(results,null,2));console.log(Object.keys(results));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
