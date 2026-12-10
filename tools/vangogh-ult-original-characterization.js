'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
  await p.goto(process.argv[2]||'http://127.0.0.1:53171/');
  const result=await p.evaluate(()=>{
   const cases=[];
   for(const [label,pvp,aim,dy,late] of [['neutral',true,0,60,false],['down-same-xyz',true,1,60,false],['outside',true,0,72,false],['late-entry',true,0,72,true],['pve',false,0,0,false],['edge-inside',true,0,33,false],['edge-outside',true,0,34,false]]){
    toTitle();startTraining('vangogh',pvp);G.truck=null;G.wipe=0;
    Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
    const p=G.players[0],e=pvp?G.players[1]:G.training.target;
    const r=240;
    const x0=333,y0=401,re=960-x0;
    const y=label.startsWith('edge') ? y0-Math.sin(Math.PI*r/re)*23+48+(label==='edge-inside'?-0.1:0.1) : y0+dy;
    Object.assign(p,{x:x0,y:y0,z:0,face:1,hp:650,maxHp:650,meter:250,inv:0,t:0,state:'idle',ultCool:0,vx:0,vy:0,vz:0});
    Object.assign(e,{x:x0+r,y,z:0,face:-1,hp:650,maxHp:650,barrier:0,inv:0,t:0,state:pvp?'idle':'move'});
    ME=p;p.inp={held:aim?{down:true}:{},pressed:{},releases:{}};startUlt(1);devRelease(DEV.solo,'down');if(aim)devPress(DEV.solo,'down');
    let ribbon=null,hit=[],loss=0,cue=false;
    for(let i=0;i<116;i++){
      Object.assign(e,{x:x0+r,y:late&&p.t>=24?y0:y,vx:0,vy:0});
      const before=e.hp;step();
      const f=p.vgRibbon;if(f&&!ribbon)ribbon=[f.x,f.y,f.z,f.r];
      if(e.hp<before){loss+=before-e.hp;hit.push(i+1);}
      cue||=!!pvpCinematicView();
    }
    cases.push({label,ribbon,first:hit[0]??null,hit,loss,cue});
   }return cases;
  });
  for(const row of result)console.log(JSON.stringify(row));
  const m=Object.fromEntries(result.map(r=>[r.label,r]));
  assert.equal(m.neutral.loss,0);
  assert.ok(m['down-same-xyz'].loss>0&&m['down-same-xyz'].ribbon[2]===111);
  assert.equal(m.outside.loss,0);
  assert.ok(m['late-entry'].loss>0);
  assert.ok(m['edge-inside'].loss>0);
  assert.equal(m['edge-outside'].loss,0);
  assert.ok(m.pve.loss>0&&!m.pve.cue);
  console.log('REPRODUCED: activation-identical XYZ has different footprints from held aim; opening outsider takes late-entry damage.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
