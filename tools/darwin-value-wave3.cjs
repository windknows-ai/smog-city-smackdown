'use strict';
const A=require('node:assert/strict'), PW=require('puppeteer-core');
(async()=>{
 const b=await PW.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const page=await b.newPage();await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await page.goto(process.argv[2]||'http://127.0.0.1:52640/');
 const out=await page.evaluate(()=>{
  const out={};const y=(GT+GB)/2;
  function reset(pvp,rank=1){
   toTitle();startTraining('darwin',pvp);Object.assign(G.training,{level:rank,invincible:false,freeEnergy:false,noCooldown:false,collapsed:true});
   G.truck=null;G.truckT=99999;if(pvp)G.pvp.teams=false;
   const p=ME=G.players[0],e=G.training.target;
   Object.assign(p,{x:285,y,face:1,z:0,inv:0,hp:100,maxHp:160,barrier:0,barrierT:0,meter:200,lastEl:'flow',adapt:{}});
   Object.assign(e,{x:439,y,z:0,inv:0,hp:400,maxHp:400,vx:0,vy:0,vz:0,t:0,state:pvp?'idle':'move',dead:false});
   return {p,e};
  }
  function tick(n){while(n-->0)step();}
  function press(id){devPress(DEV.solo,id);tick(1);devRelease(DEV.solo,id);}
  function feed(p,e,mode,el){
   p.inv=0;p.state='idle';p.stam=100;p.guard=false;p.t=0;G.hitstop=0;
   const hp=p.hp;
   if(mode)hitPvP(p,{by:e,id:'L1',dmg:10,el,chip:true},1);
   else hurtPlayer(p,10,1,false,el,e);
   return hp-p.hp;
  }
  for(const mode of [false,true]){
   const row=out[mode]={};
   let {p,e}=reset(mode);row.passive=Array.from({length:6},()=>feed(p,e,mode,'flow'));
   row.stack=p.adapt.flow;row.other=feed(p,e,mode,'energy');
   ({p,e}=reset(mode));p.lastEl='flow';press('vac');tick(10);
   row.R={heal:p.hp-100,t:p.immT,same:feed(p,e,mode,'flow'),other:feed(p,e,mode,'energy')};
   tick(270);row.R.ended=p.immT;row.R.sameAfter=feed(p,e,mode,'flow');
   ({p,e}=reset(mode));p.lastEl='none';press('vac');tick(10);
   row.Rphysical={heal:p.hp-100,same:feed(p,e,mode,'none'),other:feed(p,e,mode,'energy')};
   for(const m of [49,50,85]){
    ({p,e}=reset(mode));p.meter=m;p.barrier=m===85?25:0;p.barrierT=m===85?470:0;
    if(!mode)e.hp=m===85?45:400;
    const hp=e.hp,f=G.frame;
    press('beam');let cast=null,meter=p.meter,cd=0,hit=null,stop=false;
    for(let i=0;i<100;i++){if(p.cast==='dwselect'&&!cast){cast=p.cast;meter=p.meter;cd=p.cds.beam;}step();stop||=!!livePvpFStops().length;if(hit===null&&e.hp!==hp)hit=G.frame-f;}
    const shield=p.barrier,armorBefore=shield,dhp=p.hp,was=e.hp;
    const incoming=mode&&cast?feed(p,e,mode,'energy'):null;
    row['F'+m]={meter,cast,cd,shield,targetHp:was,didLose:hp-was,healed:dhp-100,actualHit:hit,stop,hard:e.pvpSkillStunUntil||0,pin:e.pinUntil||0,incoming,shieldSpent:armorBefore-p.barrier};
   }
   for(const off of [AUTO_TARGET_RANGE-3,AUTO_TARGET_RANGE+7]){
    ({p,e}=reset(mode));e.x=80+off;p.x=80;p.meter=ultCost(1,p);const hp=e.hp;startUlt();const anchor=G.ultStage?.anchors.has(e.uid)||false;
    if(mode)e.x=80+(anchor?AUTO_TARGET_RANGE+7:AUTO_TARGET_RANGE-3);
    tick(1);const firstX=e.x;tick(99);
    row['I'+(off<AUTO_TARGET_RANGE?'in':'out')]={evo:p.evoT,damage:hp-e.hp,pin:e.pinUntil||0,hard:e.pvpSkillStunUntil||0,anchor,firstX};
   }
  }
  {const {p,e}=reset(false);e.T={...e.T,boss:true};p.meter=ultCost(1,p);startUlt();let peak=0;for(let i=0;i<100;i++){step();peak=Math.max(peak,e.stagger||0);}out.boss={peak};}
  return out;
 });
 console.log(JSON.stringify(out));
 for(const v of [out.false,out.true]){
  A.equal(v.stack,5);A.ok(v.passive[0]>v.passive[5]);A.ok(v.other>v.passive[5]);
  A.ok(v.R.heal>0&&v.R.t>120);A.equal(v.R.same,0);A.ok(v.R.other>0);A.equal(v.R.ended,0);A.ok(v.R.sameAfter>0);
  A.equal(v.Rphysical.same,0);A.ok(v.Rphysical.other>0);
  A.notEqual(v.F49.cast,'dwselect');A.equal(v.F49.didLose,0);
  A.equal(v.F50.meter,0);A.equal(v.F50.cast,'dwselect');A.ok(v.F50.didLose>0);
  A.equal(v.F50.hard,0);A.equal(v.F50.pin,0);A.ok(v.Iin.damage>0);A.equal(v.Iout.damage,0);
 }
 A.ok(out.true.F50.stop);A.equal(out.true.Iin.anchor,true);A.equal(out.true.Iout.anchor,false);A.ok(out.true.Iin.firstX<out.true.Iout.firstX+1);A.ok(out.boss.peak>0&&out.boss.peak<=80);A.equal(out.true.F50.shield,18);A.equal(out.true.F50.incoming,0);A.ok(out.true.F50.shieldSpent>0);A.equal(out.true.F85.shield,25);
 A.equal(out.false.F50.stop,false);A.ok(out.false.F85.targetHp<=0);A.ok(out.false.F85.healed>0);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
