'use strict';
// Original implementation characterization. This is not an acceptance test.
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await b.newPage();await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});
  await page.goto(process.argv[2]||'http://127.0.0.1:53171/');
  const data=await page.evaluate(()=>{
   const result=[];
   for(const pvp of [true,false])for(const [kind,x] of [['first',100],['second',414],['third',700],['escape',414],['late-entry',960],['never-in',960]]){
    toTitle();startTraining('yuan',pvp);G.truck=null;Object.assign(G.training,{collapsed:true,level:1,noCooldown:false,invincible:false,freeEnergy:false,sparring:false});
    const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
    for(const [i,q] of [p,e].entries())Object.assign(q,{x:i?x:280,y,z:0,vx:0,vy:0,hp:650,maxHp:650,inv:0,headTag:null,meter:250,face:i?-1:1,state:i&&!pvp?'move':'idle',barrier:0,rooted:0,pinUntil:0,stun:0,hardStun:0});
    // x=960 is outside an opening ellipse centered x=280 at y=centre; a later reposition is a deterministic fixture, not real keyboard input.
    const start=G.frame,impacts=[];let spawn,recovery,held=0,observed=false;
    startUlt(1);
    for(let i=0;i<340;i++){
     const f=G.hk.find(o=>o.kind==='fields');
     if(f?.t===60&&kind==='escape')e.x=120;
     if(f?.t===106&&kind==='late-entry')e.x=700;
     const hp=e.hp, oldFrame=G.frame;step();
     const o=G.hk.find(o=>o.kind==='fields');if(o&&!spawn)spawn=[G.frame-start,p.t,o.t];
     if(G.frame===oldFrame&&pvpCinematicView())held++;
     if(G.ultStage?.anchors.has(e.uid))observed=true;
     if(recovery===undefined&&p.state==='idle'&&spawn)recovery=G.frame-start;
     if(hp!==e.hp)impacts.push({time:G.frame-start,tape:o?.t,hp:e.hp,x:e.x});
    }
    result.push({pvp,kind,spawn,recovery,held,observed,impacts});
   }
   return result;
  });
  console.log(JSON.stringify(data,null,2));
  const pvp=data.filter(o=>o.pvp);
  assert.deepEqual(pvp.map(o=>o.impacts.map(i=>i.tape)),[[34],[82],[130],[],[130],[]]);
  /* Direct startUlt bypasses the cue; linked online proof is in yuan-redesign.js. */ assert(pvp.every(o=>!o.observed&&!o.held));
  assert(data.filter(o=>!o.pvp).every(o=>!o.observed&&!o.held));
  console.log('REPRODUCED baseline only: originally inside can escape, originally outside can take third lane, caster already idle for lanes 2–3.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
