'use strict';
const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
 const pg=await b.newPage(),err=[];pg.on('pageerror',e=>err.push(e.message));await pg.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;Math.random=()=>.413;});await pg.goto(process.argv[2]||'http://127.0.0.1:53966/');
 const out=await pg.evaluate(()=>{
  CINE_PROFILE.hawking=undefined;const rows=[];
  for(const pv of [true,false])for(const key of ['gale','beam','vac'])for(const special of key==='vac'?[0,31]:[0,1]){
   if(pv&&special===1)continue;
   toTitle();startTraining('hawking',pv);Object.assign(G.training,{level:1,invincible:false,freeEnergy:false,noCooldown:false,collapsed:true});G.truck=null;G.truckT=99999;
   const [p]=G.players,e=special===1?mkEnemy('golem',1):G.training.target,y=(GT+GB)/2;
   if(special===1)G.enemies=[e];
   Object.assign(p,{x:340,y,z:0,face:1,hp:540,maxHp:650,meter:100,inv:0,state:'idle',vx:0,vy:0,vz:0,barrier:key==='vac'?special:0,barrierT:key==='vac'&&special>0?600:0});
   Object.assign(e,{x:500,y,z:0,face:-1,hp:800,maxHp:800,inv:0,state:pv?'idle':'move',trainingDummy:true,vx:0,vy:0,vz:0,pinUntil:0,stun:0});
   const r={pv,key,special,start:null,length:null,paint:null,hits:[],shield:0};
   p.buf[key]=5;
   for(let i=0;i<(key==='vac'?25:200);i++){
    const hp=e.hp;G.mols=[];G.props=[];step();if(!i)p.buf[key]=0;
    if(e.pinUntil>G.frame&&r.start===null){r.start=G.frame;r.length=e.pinUntil-G.frame;r.paint=G.hk.find(o=>o.kind==='new-well'&&o.z===HAW_ART.mode.bind&&o.tg===e)?.life;}
    if(e.hp<hp)r.hits.push([G.frame,hp-e.hp]);
   }
   r.shield=p.barrier;rows.push(r);
  }
  return rows;
 });
 console.log(JSON.stringify(out));assert.deepEqual(err,[]);
 for(const r of out){
  if(r.key==='vac'){assert.equal(r.shield,r.special===31?31:7,JSON.stringify(r));continue;}
  assert.equal(r.length,r.special===1?18:90,JSON.stringify(r));assert.equal(r.paint,r.length,JSON.stringify(r));assert.ok(r.hits.length>=1);
 }
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
