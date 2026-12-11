'use strict';
const pp=require('puppeteer-core'),A=require('node:assert/strict');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.stack));
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto('http://127.0.0.1:53994/?newKits=private-eighteen-release');
 const report=await p.evaluate(()=>{
  const out={};
  const nstep=n=>{for(let i=0;i<n;i++)step();};
  function arena(id,type,x,z=0){
   toTitle();startTraining(id,false);Object.assign(G.training,{collapsed:true,noCooldown:false,freeEnergy:false,invincible:false});
   const a=G.players[0],y=(GT+GB)/2;G.enemies.length=0;
   Object.assign(a,{x:300,y,face:1,meter:185,hp:500,maxHp:500,state:'idle',inv:0,barrier:0});
   const e=spawn(type,true);Object.assign(e,{x,y,z,hp:500,maxHp:500,face:-1,state:'move',trainingDummy:false,stagger:0,stun:0,cd:25,spCd:300});
   G.training.target=e;return {a,e,y};
  }
  function cast(c,k,n,hook){
   const {a,e}=c;a.buf[k]=5;let hold=false,loss=0,change=false,at=null;const x=e.x,hp=a.hp;
   for(let i=0;i<n;i++){hook?.(i);const before=e.hp;step();hold ||= !!pvpCinematicView();if(e.hp<before){loss+=before-e.hp;at??=i;}if(e.x!==x)change=true;}
   return {loss,hold,change,at,hpBefore:hp,hpAfter:a.hp,enemyHeight:e.z,enemyHp:e.hp};
  }
  let c=arena('lindan','gob',410);out.linOrdinary=cast(c,'gale',39);
  c=arena('lindan','drone',397,88);out.linHighFly=cast(c,'root',32);
  c=arena('lindan','drone',408,35);out.linLowFly=cast(c,'gale',33);
  c=arena('lindan','golem',448);c.a.buf.ult=6;nstep(23);
  const pr={kind:'smog',owner:'enemy',x:787,y:c.y+60,z:35,vx:-1,vy:0,life:130,dmg:1};G.proj.push(pr);
  out.linBoss=cast(c,'ult',33);out.linBoss.projectile=G.proj.includes(pr)&&pr.x<787;
  c=arena('leechongwei','gob',370);G.training.withAlly=true;spawnTrainingAlly();let target=G.players[1];Object.assign(target,{x:361,y:c.y,hp:50,maxHp:150});out.leeOrdinary=cast(c,'gale',43);out.leeOrdinary.allyHeal=target.hp-50;
  c=arena('leechongwei','drone',375,88);out.leeFlight=cast(c,'gale',34);
  c=arena('leechongwei','golem',529);G.training.withAlly=true;spawnTrainingAlly();
  target=G.players[1];Object.assign(target,{x:401,y:c.y,hp:50,maxHp:150});
  out.leeBossFirst=cast(c,'beam',37);const rally=CANDIDATE_RALLY.memory(c.a).returnMark;c.a.x=rally.q.x;c.a.y=rally.q.y;
  out.leeBossFinal=cast(c,'beam',36);
  return out;
 });
 console.log(JSON.stringify(report,null,2));A.deepEqual(errors,[]);
 A(report.linOrdinary.loss>0&&report.linOrdinary.change);
 A(!report.linHighFly.loss&&report.linLowFly.loss>0);
 A(report.linBoss.loss>0&&report.linBoss.projectile&&!report.linBoss.hold);
 A(report.leeOrdinary.loss>0&&report.leeOrdinary.allyHeal>0);
 A(!report.leeFlight.loss);
 A(!report.leeBossFirst.loss&&report.leeBossFinal.loss>0&&!report.leeBossFinal.hold);
 console.log('PASS PvE live AI ordinary/flyer/boss fixture and no PvE freeze');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
