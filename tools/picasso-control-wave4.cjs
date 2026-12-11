'use strict';
const A=require('node:assert/strict'),PW=require('puppeteer-core');
(async()=>{
 const b=await PW.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try {
  const page=await b.newPage();await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;let s=1127;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);});await page.goto(process.argv[2]||'http://127.0.0.1:52650/');
  const out=await page.evaluate(()=>{
   const out={};
   for(const pv of [false,true])for(const [skill,kind] of [['gale','early'],['gale','outside'],['vac','early'],['vac','outside'],['beam','early'],['beam','outside'],['ult','early'],...(pv?[]:[['gale','boss'],['vac','boss'],['vac','all'],['beam','max']])]){
    toTitle();startTraining('picasso',pv);
    Object.assign(G.training,{level:kind==='max'||kind==='all'?3:1,invincible:false,freeEnergy:false,noCooldown:false,collapsed:true,sparring:false});if(pv)G.pvp.teams=false;
    G.truck=null;G.truckT=99999;G.props=[];
    const a=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
    Object.assign(a,{x:skill==='beam'?80:282,y,z:0,face:1,inv:0,hp:650,maxHp:650,meter:100,palI:0});
    Object.assign(e,{x:kind==='outside'&&(skill==='beam'||skill==='ult')?890:skill==='gale'?340:429,y:kind==='outside'&&skill!=='beam'?y+85:y,z:0,face:-1,inv:0,hp:650,maxHp:650,vx:0,vy:0,vz:0,state:pv?'idle':'move',t:0,stun:0,hardStun:0,pinUntil:0,pvpSkillStunUntil:0,cd:99999,spCd:99999,cbD:0});
    if(kind==='boss')e.T={...e.T,boss:true};
    const start=G.frame, row=out[[pv,skill,kind].join('/')]={first:null,deadline:0,stunDeadline:0,firstDamage:null,damage:0,firstMove:null,allTouches:0,cinematic:0};
    if(skill==='ult'){a.meter=ultCost(1,a);a.buf.ult=5;}else devPress(DEV.solo,skill);
    for(let n=0;n<640;n++){
     if(n===2&&skill!=='ult')devRelease(DEV.solo,skill);
     const hp=e.hp,oldX=e.x,oldY=e.y,oldState=e.state;
     step();
     const f=G.frame-start, wasControlled=skill==='gale'||skill==='vac'?pinned(e):e.rooted>0||e.pvpSkillStunUntil>G.frame;
     if(e.hp<hp){if(row.firstDamage===null){row.firstDamage=f;row.firstLoss=hp-e.hp;}row.damage+=hp-e.hp;}
     if(row.first===null&&wasControlled){
      row.first=f;row.deadline=(e.pinUntil||0)>G.frame?e.pinUntil-start:0;row.stunDeadline=(e.pvpSkillStunUntil||e.hardStun||0)>G.frame?(e.pvpSkillStunUntil||e.hardStun)-start:0;
      row.raw=e.stun||0;e.trainingDummy=false;if(pv)G.training.sparring=true;
     }
     if(row.first!==null&&f>row.first&&(e.walking||e.state==='walk')&&(Math.abs(e.x-oldX)>.0001||Math.abs(e.y-oldY)>.0001)&&oldState!=='air')row.firstMove??=f;
     if(kind==='outside'&&wasControlled)row.allTouches++;
     if(G.cine)row.cinematic++;
    }
    row.color=a.palC||null;
   }
   return out;
  });
  console.log(JSON.stringify(out));
  if(process.env.PC_BASELINE)return;
  for(const mode of [false,true]){
   for(const slot of ['gale','vac']){
    const r=out[[mode,slot,'early'].join('/')]; A.equal(r.deadline-r.first,90,JSON.stringify(r));
    A.ok(r.firstMove>=r.deadline,JSON.stringify(r));
    A.equal(out[[mode,slot,'outside'].join('/')].allTouches,0);
   }
   const r=out[[mode,'beam','early'].join('/')];A.ok(r.firstMove>=r.first+90,JSON.stringify(r));A.ok(r.firstDamage>=r.first+89);
   A.equal(out[[mode,'beam','outside'].join('/')].firstDamage,null);
   A.equal(out[[mode,'beam','outside'].join('/')].allTouches,0);
   const u=out[[mode,'ult','early'].join('/')];A.ok(u.firstMove>=u.first+90);A.ok(u.damage>0);
  }
  for(const slot of ['gale','vac']){const r=out['false/'+slot+'/boss'];A.equal(r.deadline-r.first,18);}
  A.equal(out['false/vac/all'].color,'all');
  A.ok(out['false/beam/max'].firstDamage>=out['false/beam/max'].first+149);
  A.equal(out['false/beam/early'].cinematic,0);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
