const assert=require('node:assert/strict'),pw=require('puppeteer-core'),fs=require('fs');
const url=process.argv[2]||'http://127.0.0.1:53770/';assert.equal(new URL(url).hostname,'127.0.0.1');
(async()=>{
 const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.setRequestInterception(true);p.on('request',r=>(r.url().startsWith('http://127.0.0.1:')||r.url().startsWith('data:'))?r.continue():r.abort());
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(url);
 const results=[];
 for(const mode of [false,true])for(const [face,depth,z] of [[1,0,0],[-1,0,0],[1,38,0],[-1,41,0],[1,0,140],[-1,0,45]]){
   await p.evaluate((mode,face,depth,z)=>{
     toTitle();startTraining('trump',mode);Object.assign(G.training,{collapsed:true,level:1,invincible:false,noCooldown:false});
     const p=ME=G.players[0],e=G.training.target,y=(GT+GB)*.5;
     Object.assign(p,{x:477,y,z:0,face,inv:0,meter:100,lock:0});
     Object.assign(e,{x:p.x+face*145,y:y+depth,z,face:-face,inv:0,hp:650,maxHp:650});
     window.tg={p,e,x:e.x,y:e.y,z};
   },mode,face,depth,z);
   await p.keyboard.down('e');
   results.push(await p.evaluate((face,depth,z)=>{
     const {p,e,x,y}=window.tg;const samples=[],tracks=[];
     for(let i=0;i<85;i++){
       e.x=x;e.y=y;e.z=z;e.vx=e.vy=e.vz=0;
       const before=e.hp;step();const g=G.hk.find(o=>o.kind==='gavel');
       if(g&&i%4===0)tracks.push([G.frame,g.x,g.y,g.z,Math.sign(g.a)]);
       if(e.hp<before)samples.push([G.frame,before-e.hp]);
     }
     return {mode:!!G.pvp,face,depth,z,tracks,samples};
   },face,depth,z));
   await p.keyboard.up('e');
 }
 for(const r of results){assert.ok(r.tracks.some(t=>t[4]===r.face)&&r.tracks.some(t=>t[4]===-r.face));assert.equal(r.samples.length>0,r.depth<40&&r.z<70,JSON.stringify(r));}
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify(results));
 if(process.env.TRUMP_REPORT)fs.writeFileSync(process.env.TRUMP_REPORT,JSON.stringify(results,null,2));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
