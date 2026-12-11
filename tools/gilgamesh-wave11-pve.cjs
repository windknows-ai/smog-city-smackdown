'use strict';
const pp=require('puppeteer-core'),A=require('node:assert/strict');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.stack));await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);await p.goto('http://127.0.0.1:53985/?newKits=private-eighteen-release');
 const out=await p.evaluate(()=>{
  function arena(type,x,dy=0){
   toTitle();startTraining('gilgamesh',false);Object.assign(G.training,{collapsed:true,invincible:false,noCooldown:false,freeEnergy:false});G.enemies.length=0;
   const [p]=G.players,y=(GT+GB)/2,e=spawn(type,true),z=e.z;
   Object.assign(p,{x:300,y,hp:500,maxHp:500,state:'idle',inv:0,z:0,face:1,meter:160});
   Object.assign(e,{x,y:y+dy,z,hp:500,maxHp:500,state:'move',inv:0,t:0,face:-1,cd:40,spCd:300,trainingDummy:false});G.training.target=e;
   return {p,e,y};
  }
  function go(n){let hold=false;for(let i=0;i<n;i++){step();hold ||= !!pvpCinematicView()||G.tstop>0;}return hold;}
  const r={};
  {
   const {p,e}=arena('gob',446);p.buf.gale=6;const hold=go(34);r.gob={hp:500-e.hp,hold,x:e.x,sword:G.hk.some(o=>o.r===3&&o.by===p)};
  }
  {
   const {p,e}=arena('drone',451,65);p.buf.root=6;const hold=go(40);r.fly={hp:500-e.hp,hold,height:e.z,spear:G.hk.some(o=>o.r===4&&o.by===p)};
  }
  {
   const {p,e,y}=arena('golem',688);p.buf.gale=6;go(39);p.buf.root=6;go(39);
   Object.assign(e,{x:376,y:y+18,state:'move'});const pr={kind:'smog',owner:'enemy',x:788,y:y+34,z:34,vx:-1,vy:0,life:96,dmg:2};G.proj.push(pr);
   p.buf.ult=6;const hold=go(45);r.boss={hp:500-e.hp,hold,projectile:pr.x<788,state:p.state,arms:G.hk.filter(x=>[3,4].includes(x.r)&&x.by===p).length};
  }
  {
   const {p,e,y}=arena('golem',690);p.buf.gale=6;go(49);Object.assign(e,{x:415,y,state:'move'});p.buf.beam=6;
   const hold=go(42);r.bossF={hp:500-e.hp,hold,arms:G.hk.filter(x=>[3,4].includes(x.r)&&x.by===p).length};
  }
  return r;
 });
 console.log(JSON.stringify(out,null,2));A.deepEqual(errors,[]);
 A(out.gob.hp>0&&out.gob.x<446&&out.gob.sword);A(out.fly.hp===0&&out.fly.height>66&&out.fly.spear);
 A((Math.abs(out.boss.hp-24.5)<.01||Math.abs(out.boss.hp-20.3)<.01)&&out.boss.projectile&&out.boss.arms===0&&out.boss.state==='idle');
 A(Math.abs(out.bossF.hp-12.6)<.01&&out.bossF.arms===0);A(Object.values(out).every(r=>!r.hold));
 console.log('PASS Gilgamesh PvE live ordinary/flyer/boss, same physical paths/no world hold');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
