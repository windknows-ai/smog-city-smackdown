'use strict';
const A=require('node:assert/strict'),PW=require('puppeteer-core');
(async()=>{
 const b=await PW.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const page=await b.newPage();await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;Math.random=()=>.613;});await page.goto(process.argv[2]||'http://127.0.0.1:53856/');
 const out=await page.evaluate(()=>{
  const out={Q:{},value:{}};const y=(GT+GB)/2;
  function reset(pvp,rank=1,face=1){
   toTitle();startTraining('earhart',pvp);
   Object.assign(G.training,{level:rank,invincible:false,freeEnergy:false,noCooldown:false,collapsed:true,sparring:false});if(pvp)G.pvp.teams=false;
   G.props=[];G.truck=null;G.truckT=99999;
   const a=ME=G.players[0],e=G.training.target,x=face>0?275:685;
   Object.assign(a,{x,y,z:0,face,inv:0,hp:500,maxHp:650,meter:100});
   Object.assign(e,{x:x+face*120,y,z:0,face:-face,inv:0,hp:650,maxHp:650,vx:0,vy:0,vz:0,state:pvp?'idle':'move',t:0,stun:0,hardStun:0,pinUntil:0,pvpSkillStunUntil:0,rooted:0,cd:99999,spCd:99999,cbD:0,nextTrainingAttack:99999});
   return {a,e};
  }
  function tick(n){while(n-->0)step();}
  function keys(id,n=1){devPress(DEV.solo,id);tick(n);devRelease(DEV.solo,id);}
  for(const [pv,rank,kind,d] of [[false,1,'normal',1],[false,3,'normal',1],[false,3,'boss',1],[true,1,'normal',1],[true,1,'normal',-1],[true,1,'outside',1],[true,1,'protected',1]]){
   const {a,e}=reset(pv,rank,d);
   if(kind==='boss')e.T={...e.T,boss:true};
   if(kind==='outside')e.x=801;
   if(kind==='protected')e.inv=400;
   const f0=G.frame,row=out.Q[[pv,rank,kind,d].join('/')]={admission:null,timer:0,move:null,hit:null,loss:0};
   keys('gale');
   for(let i=0;i<190;i++){
    const ox=e.x,oy=e.y,hp=e.hp;step();const f=G.frame-f0;
    if(row.admission===null&&e.state==='hurt') {
     row.admission=f;row.timer=pv?e.hardStun-G.frame:e.stun;
     row.controlDeadline=pv?Math.max(0,e.pvpSkillStunUntil-f0):f+e.stun;
     row.casterX=a.x;row.behind=a.face===-d;
     e.trainingDummy=false;
     if(pv)G.training.sparring=true;
    }
    if(row.hit===null&&e.hp<hp){row.hit=f;row.loss=hp-e.hp;}
    if(row.admission&&e.state==='walk'&&pv&&Math.abs(ox-e.x)+Math.abs(oy-e.y)>.001)row.move??=f;
    if(row.admission&&e.walking&&!pv&&Math.abs(ox-e.x)+Math.abs(oy-e.y)>.001)row.move??=f;
   }
   row.finalX=a.x;
  }
  for(const pv of [false,true]){
   const row=out.value[pv]={};
   for(const boost of [false,true]){
    const {a,e}=reset(pv);e.x=a.x+33;if(boost){keys('vac');tick(16);}else tick(17);
    const own=a.ghostT>G.frame,hide=a.hideT>G.frame;
    keys('light');tick(36);
    row[boost?'buff':'plain']={damage:650-e.hp,own,hide};
   }
   for(const kill of [false,true]){
    const {a,e}=reset(pv);a.meter=ultCost(1,a);a.buf.ult=5;tick(180);
    Object.assign(e,{x:a.x+33,y:a.y,z:0,inv:0,state:pv?'idle':'move',hp:kill?1:650});
    a.cds.gale=200;a.ultCool=220;const frame=G.frame;
    keys('light');tick(26);
    row[kill?'cupKill':'cupNoKill']={cd:a.cds.gale,ult:a.ultCool,elapsed:G.frame-frame,hp:e.hp};
   }
   {const {a,e}=reset(pv);keys('root');tick(60);row.flare=650-e.hp;}
   for(const amount of [49,50]){
    const {a,e}=reset(pv);a.meter=amount;keys('beam');let spent=null,stop=false;
    for(let i=0;i<230;i++){step();if(spent===null&&a.cast==='msdribble')spent=a.meter;stop||=!!livePvpFStops().length;}
    row['F'+amount]={spent,dmg:650-e.hp,stop};
   }
   for(const outside of [false,true]){
    const {a,e}=reset(pv);a.x=110;e.x=a.x+AUTO_TARGET_RANGE+(outside?2:-2);a.meter=ultCost(1,a);a.buf.ult=5;
    let opening=false,frame=null,anchor=null,hit=null;
    for(let i=0;i<270;i++){
     const hp=e.hp;step();
     if(pv&&frame===null&&G.ultStage?.caster===a){
      const stage=G.ultStage;frame=G.frame;opening=stage.anchors.has(e.uid);anchor=stage.anchors.get(e.uid)?.x??null;
      e.x=a.x+AUTO_TARGET_RANGE+(outside?-2:2);
     }
     if(e.hp<hp&&hit===null)hit=G.frame;
    }
    row[outside?'Iout':'Iin']={opening,anchor,hit,dmg:650-e.hp,cup:a.cupT>G.frame};
   }
  }
  {const {a,e}=reset(false,3);e.x=a.x+33;keys('vac');tick(249);
   const before=a.ghostCrit,expired=a.ghostT<=G.frame;keys('light');tick(27);
   out.crit={before,expired,after:a.ghostCrit,damage:650-e.hp};}
  return out;
 });
 console.log(JSON.stringify(out));
 if(process.env.EAR_BASELINE)return;
 for(const r of [out.Q['true/1/normal/1'],out.Q['true/1/normal/-1'],out.Q['false/1/normal/1'],out.Q['false/3/normal/1']]){
  A.equal(r.timer,90,JSON.stringify(r));A.ok(r.behind);A.ok(r.move>=r.admission+90,JSON.stringify(r));
 }
 A.equal(out.Q['false/3/boss/1'].timer,60);
 A.equal(out.Q['true/1/outside/1'].admission,null);A.equal(out.Q['true/1/protected/1'].admission,null);
 for(const row of Object.values(out.value)){
  A.ok(row.buff.own&&row.buff.damage>row.plain.damage&&row.flare>0);
  A.ok(row.cupKill.hp<=0);
  A.equal(row.cupNoKill.cd+row.cupNoKill.elapsed-(row.cupKill.cd+row.cupKill.elapsed),60);
  A.equal(row.cupNoKill.ult+row.cupNoKill.elapsed,row.cupKill.ult+row.cupKill.elapsed);
  A.equal(row.F49.spent,null);A.equal(row.F49.dmg,0);A.equal(row.F50.spent,0);A.ok(row.F50.dmg>0);
  A.ok(row.Iin.dmg>0&&row.Iin.cup);A.equal(row.Iout.dmg,0);
 }
 A.ok(out.crit.before&&out.crit.expired&&!out.crit.after&&Math.abs(out.crit.damage-2*out.value.false.plain.damage)<.001);
 A.equal(out.value.true.Iin.opening,true);A.equal(out.value.true.Iout.opening,false);A.equal(out.value.false.F50.stop,false);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
