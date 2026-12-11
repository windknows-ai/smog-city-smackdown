'use strict';
const A=require('assert/strict'),pw=require('puppeteer-core');
(async()=>{const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
 const page=await b.newPage();const errs=[];page.on('pageerror',e=>errs.push(e.message));await page.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);
 await page.goto(process.env.GIL_URL||'http://127.0.0.1:53985/?newKits=private-eighteen-release');
 const result=await page.evaluate(()=>{
 const rows=[];
 for(const v of [true,false])for(const left of [1,2,3,4,5,10,30,100]){
   toTitle();startTraining('gilgamesh',v);
   Object.assign(G.training,{collapsed:true,level:1,withAlly:false,noCooldown:false,sparring:false,invincible:false,unlimitedEnergy:false});
   G.flash=0;G.wipe=0;G.truck=null;G.props=[];
   const a=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
   Object.assign(a,{x:300,y,z:0,face:1,meter:0});Object.assign(e,{x:750,y,z:0,hp:500,maxHp:500,inv:0,face:-1,vx:0,vy:0});
   a.buf.gale=6;for(let i=0;i<64;i++)step();
   const arm=G.hk.find(o=>o.kind==='nw-gil-treasury'&&o.r===3);if(!arm)throw Error(JSON.stringify({v,left,cls:a.cls,active:NW_GIL.active,state:G.state,frame:G.frame,pstate:a.state,cast:a.cast,hk:G.hk.map(o=>[o.kind,o.r,o.t]),own:NW_GIL.own(a),training:G.training?.level}));arm.t=arm.life-left;
   Object.assign(e,{x:412,y,z:0,hp:500,maxHp:500,inv:0,face:-1,state:v?'idle':'move',vx:0,vy:0});
   a.meter=50;const begin=G.frame;a.buf.beam=6;let cast=false,paid=null,recall=null,done=null,hold=false;
   for(let i=0;i<130;i++){
     const hp=e.hp;step();if(pvpCinematicView()?.slot==='beam')hold=true;
     if(a.cast==='nwGilF'&&a.state==='cast'&&!cast){cast=true;paid=50-a.meter;}
     if(recall===null&&G.hk.some(o=>o.kind==='nw-gil-treasury'&&o.r===6))recall=G.frame-begin;
     if(e.hp<hp)done=G.frame-begin;
   }
   rows.push({v,left,cast,paid,recall,done,loss:500-e.hp,hold});
 }
 return rows;
 });
 console.log(JSON.stringify(result));A.deepEqual(errs,[]);
 if(!process.argv.includes('--baseline'))for(const r of result){if(r.cast)A.ok(r.paid===50&&r.recall!==null,JSON.stringify(r));}
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
