'use strict';
const A=require('node:assert/strict'),P=require('puppeteer-core');
(async()=>{const b=await P.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
 const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.613;});await p.goto(process.argv[2]||'http://127.0.0.1:54975/');
 const data=await p.evaluate(()=>{
  const out=[];
  for(const id of ['duel','mirror','dash','range-edge','late','protected','solo-normal','solo-boss','solo-mini']){
   const v=!id.startsWith('solo');toTitle();startTraining('gojo',v);
   Object.assign(G.training,{collapsed:true,level:1,withAlly:false,noCooldown:false,sparring:false,invincible:false,unlimitedEnergy:false});
   G.flash=0;G.wipe=0;G.props=[];G.truck=null;G.truckT=99999;
   const a=ME=G.players[0],e=G.training.target,y=(GT+GB)/2,x=id==='mirror'?700:150;
   Object.assign(a,{x,y,z:0,face:id==='mirror'?-1:1,hp:650,maxHp:650,meter:ultCost(1,a),inv:0,state:'idle',vx:0,vy:0});
   Object.assign(e,{x:id==='late'?x+350:id==='range-edge'?x+349:id==='mirror'?x-140:x+140,y,z:0,face:-a.face,inv:id==='protected'?600:0,state:id==='dash'?'dash':v?'idle':'move',t:id==='dash'?2:0,dashDir:1,dashY:0,hp:650,maxHp:650,vx:0,vy:0,vz:0,cd:99999,spCd:99999,nextTrainingAttack:99999,stun:0,hardStun:0,pinUntil:0});
   if(id==='solo-boss')e.T={...e.T,boss:true};
   if(id==='solo-mini')e.mini=true;
   const row={id,hit:null,loss:0,pin:0,overlay:0,wire:false,move:null,protected:false,stage:false};
   let start=null,lineup=false;
   devPress(DEV.solo,'ult');
   for(let n=0;n<420;n++){
    if(n===1)devRelease(DEV.solo,'ult');
    if(id==='late'&&start!==null&&G.frame-start===20)e.x=x+144;
    const prev=e.hp,ex=e.x,ey=e.y;step();
    if(start===null&&a.state==='ult')start=G.frame;
    if(start===null)continue;
    const f=G.frame-start;
    row.stage||=!!G.ultStage?.anchors.has(e.uid);
    if(e.hp<prev&&row.hit===null){
     row.hit=f;row.loss=prev-e.hp;row.pin=Math.max(0,(e.pinUntil||0)-G.frame);
     e.trainingDummy=false;if(v)G.training.sparring=true;
    }
    const halo=G.hk.find(o=>o.kind==='gojoInfinity'&&o.a===3&&o.tg===e);
    if(halo){row.overlay=Math.max(row.overlay,halo.life);row.wire||=unpackSkillFx(packSkillFx(halo)).tg===e;}
    if(row.hit!==null&&f>row.hit&&(e.walking||e.state==='walk')&&Math.abs(e.x-ex)+Math.abs(e.y-ey)>.001)row.move??=f;
   }
   out.push(row);
  }
  return out;
 });
 A.deepEqual(errs,[]);console.log(JSON.stringify(data));
 const r=Object.fromEntries(data.map(v=>[v.id,v]));
 for(const id of ['duel','mirror','range-edge','solo-normal']){A.ok(r[id].loss>0,id);if(!process.argv.includes('--baseline')){A.equal(r[id].pin,90,id);A.equal(r[id].overlay,90,id);A.ok(r[id].move-r[id].hit>=90,id+':'+JSON.stringify(r[id]));}}
 for(const id of ['late','protected']){A.equal(r[id].loss,0,id);A.equal(r[id].pin,0,id);A.equal(r[id].overlay,0,id);}
 A.equal(r['solo-boss'].pin,18);
 if(!process.argv.includes('--baseline')){A.equal(r.dash.pin,90);A.equal(r['solo-mini'].pin,36);A.ok(r.duel.wire&&r.mirror.wire);}
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
