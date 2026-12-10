'use strict';
const pp=require('puppeteer-core'),A=require('node:assert/strict');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.stack));
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
 await p.goto((process.env.NW_LUFFY_URL||'http://127.0.0.1:53190/?newKits=luffy'));
 const stats=await p.evaluate(()=>{
   const go=n=>{let hold=false;for(let i=0;i<n;i++){step();hold ||= !!pvpCinematicView()||G.tstop>0;}return hold;};
   function arena(type,x,dy=0){
     toTitle();startTraining('luffy',false);Object.assign(G.training,{collapsed:true,noCooldown:false,freeEnergy:false,invincible:false});G.enemies.length=0;
     const a=G.players[0],y=(GT+GB)/2;Object.assign(a,{x:300,y,z:0,face:1,meter:180,hp:500,maxHp:500,state:'idle',inv:0,barrier:0});
     const e=spawn(type,true);Object.assign(e,{x,y:y+dy,hp:500,maxHp:500,face:-1,state:'move',trainingDummy:false,stagger:0,stun:0,cd:80,spCd:300});
     G.training.target=e;return {a,e,y};
   }
   const out={};
   for(const [key,type,x] of [['gale','gob',400],['root','drone',430],['vac','gob',365]]){
      const {a,e}=arena(type,x);a.buf[key]=5;
      const freeze=go(40);out[key]={hp:500-e.hp,x:e.x,z:e.z,freeze,bar:a.barrier};
   }
   {
     const {a,e}=arena('golem',434);a.buf.beam=6;const first=go(25);const firstHp=e.hp;
     a.buf.beam=6;const freeze=go(25);
     out.f={hp:500-e.hp,freeze,first,preDamage:500-firstHp};
   }
   {
     const {a,e,y}=arena('golem',700);a.buf.ult=6;const pre=go(2);
     a.buf.ult=6;go(24);a.buf.ult=6;go(24);e.x=a.x+114;e.y=a.y;
     const pr={kind:'smog',owner:'enemy',x:787,y:y+60,z:35,vx:-1,vy:0,life:130,dmg:1};G.proj.push(pr);
     a.buf.ult=6;const freeze=go(43);
     out.i={hp:500-e.hp,freeze,pre,projectile:G.proj.includes(pr)&&pr.x<787,recovered:a.state==='idle'};
   }
   return out;
 });
 console.log(JSON.stringify(stats,null,2));A.deepEqual(errors,[]);
 A(stats.gale.hp>0&&stats.gale.x<400&&stats.root.hp===0&&stats.root.z>60&&stats.vac.hp>0&&stats.vac.bar>0);
 A(stats.f.hp>0&&stats.f.preDamage===0&&stats.i.hp>0&&stats.i.recovered&&stats.i.projectile&&!stats.f.first&&!stats.i.pre);
 A(Object.values(stats).every(s=>!s.freeze));
 console.log('PASS PvE live ordinary/flying/boss targets, real staged motion, projectile stays active and no time stop');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
