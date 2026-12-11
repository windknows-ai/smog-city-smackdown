'use strict';
const pp=require('puppeteer-core'),a=require('node:assert/strict');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const page=await b.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.stack));await page.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);
 await page.goto('http://127.0.0.1:53193/?newKits=thor');
 const out=await page.evaluate(()=>{
  function arena(type,x){
   toTitle();startTraining('thor',false);Object.assign(G.training,{collapsed:true,noCooldown:false,invincible:false,freeEnergy:false});G.enemies.length=0;
   const [p]=G.players,y=(GT+GB)/2,e=spawn(type,true);Object.assign(p,{x:300,y,z:0,face:1,hp:500,maxHp:500,meter:170,barrier:0,state:'idle'});
   Object.assign(e,{x,y,state:'move',trainingDummy:false,hp:500,maxHp:500,stun:0,stagger:0,spCd:80,cd:80});G.training.target=e;
   return {p,e,y};
  }
  function n(N){let hold=false;for(let j=0;j<N;j++){step();hold ||= G.tstop>0||!!pvpCinematicView();}return hold;}
  const r={};
  {
   const {p,e}=arena('gob',423);p.buf.gale=6;const hold=n(38);r.gob={hp:500-e.hp,hold,x:e.x,hammer:G.hk.some(o=>o.r===2&&o.by===p)};
  }
  {
   const {p,e}=arena('drone',440);p.buf.gale=6;const hold=n(38);r.fly={hp:500-e.hp,hold,z:e.z,hammer:G.hk.some(o=>o.r===2&&o.by===p)};
  }
  {
   const {p,e,y}=arena('golem',421);p.buf.ult=6;const start=n(3);
   const shot={kind:'smog',owner:'enemy',x:p.x+6,y,z:37,vx:-1,vy:0,life:22,dmg:13};
   G.proj.push(shot);n(11);const reserve=NW_THOR.reserve(p),hp=p.hp;
   const other={kind:'smog',owner:'enemy',x:790,y:y+50,z:37,vx:-1,vy:0,life:105,dmg:2};G.proj.push(other);
   p.buf.ult=6;const hold=n(45);
   r.boss={hp:500-e.hp,hold,start,reserve,ownHp:hp,moved:other.x<790,active:G.proj.includes(other)};
  }
  return r;
 });
 console.log(JSON.stringify(out,null,2));a.deepEqual(errors,[]);
 a(out.gob.hp>0&&out.gob.x<423&&out.gob.hammer);a(out.fly.hp===0&&out.fly.z>68&&out.fly.hammer);
 a(out.boss.hp>0&&out.boss.ownHp===500&&out.boss.reserve<26&&out.boss.active&&out.boss.moved&&!out.boss.start);
 a(Object.values(out).every(r=>!r.hold));console.log('PASS Thor native live PvE ordinary/flyer/boss, actual projectile absorption and discharge no world hold');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
