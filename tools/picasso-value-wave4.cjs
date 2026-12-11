'use strict';
const A=require('node:assert/strict'),PW=require('puppeteer-core');
(async()=>{
 const b=await PW.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const page=await b.newPage();await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;let s=1563;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);});await page.goto(process.argv[2]||'http://127.0.0.1:52650/');
 const out=await page.evaluate(()=>{
  const out={};const y=(GT+GB)/2;
  function reset(pvp,rank=1){
   toTitle();startTraining('picasso',pvp);Object.assign(G.training,{level:rank,invincible:false,freeEnergy:false,noCooldown:false,collapsed:true,sparring:false});if(pvp)G.pvp.teams=false;
   G.props=[];G.truck=null;G.truckT=99999;
   const p=ME=G.players[0],e=G.training.target;
   Object.assign(p,{x:280,y,z:0,face:1,inv:0,hp:100,maxHp:160,meter:200,palI:0,palT:0});
   Object.assign(e,{x:434,y,z:0,vx:0,vy:0,vz:0,face:-1,inv:0,hp:650,maxHp:650,state:pvp?'idle':'move',t:0,cd:99999,spCd:99999});
   return {p,e};
  }
  function tick(n){while(n-->0)step();}
  function press(id,n=1){devPress(DEV.solo,id);tick(n);devRelease(DEV.solo,id);}
  function power(p,e){
   e.inv=0;e.state=e.isP?'idle':'move';G.hitstop=0;G.combo=0;
   const hp=e.hp;hkHit(p,e,{dmg:10,el:'flow',noMeter:true,sig:true,hs:0,shake:0});
   return hp-e.hp;
  }
  function incoming(p,e,mode){
   p.inv=0;p.state='idle';G.hitstop=0;const hp=p.hp,target=e.hp;
   if(mode)hitPvP(p,{by:e,id:'L1',dmg:20,el:'steel',chip:true},-1);
   else hurtPlayer(p,20,-1,false,'steel',e);
   return [hp-p.hp,target-e.hp];
  }
  for(const mode of [false,true]){
   const row=out[mode]={};
   let {p,e}=reset(mode);const normal=power(p,e);
   ({p,e}=reset(mode));press('root');tick(35);row.E={tag:e.cubeT>G.frame,cube:e.cubeK,damage:650-e.hp,ratio:power(p,e)/normal};
   ({p,e}=reset(mode));const inc=incoming(p,e,mode);
   ({p,e}=reset(mode));p.palI=2;press('vac');tick(20);const red=incoming(p,e,mode);
   row.red={color:p.palC,base:inc[0],protected:red[0],returned:red[1]};
   for(const on of [false,true]){
    ({p,e}=reset(mode));e.x=830;
    if(on){p.palI=1;press('vac');tick(20);}else tick(21);
    const x=p.x;DEV.solo.lastTap.right=-10000;devPress(DEV.solo,'right');tick(25);devRelease(DEV.solo,'right');
    row[on?'yellow':'none']={x:p.x-x,color:p.palC||null};
   }
   for(const m of [49,50]){
    ({p,e}=reset(mode));p.meter=m;press('beam');let accepted=false,meterAfter=null;const s=G.frame;
    for(let i=0;i<185;i++){step();if(!accepted&&p.cast==='pcguernica'){accepted=true;meterAfter=p.meter;}}
    row['F'+m]={accepted,meterAfter,meter:p.meter,cd:p.cds.beam,damage:650-e.hp,span:G.frame-s};
   }
   for(const [label,t] of [['Blue',30],['Rose',530]]){
    ({p,e}=reset(mode));G.frame=t;e.x=p.x+33;
    press('light');tick(28);
    row[label]={heal:p.hp-100,dmg:650-e.hp,pin:e.pinUntil,limit:p.pinHit?.get(e)||0};
   }
   ({p,e}=reset(mode));let q=p.x;press('gale');tick(25);row.Q={moved:p.x-q,t:!!G.hk.find(o=>o.kind==='paint'),dmg:650-e.hp};
  }
  const old=LANG;LANG='zh';
  out.zh=[L('PALETTE: BLUE'),L('PALETTE: YELLOW'),L('PALETTE: RED'),L('PALETTE: ALL'),L('A colour shield: red hurts attackers, blue roots nearby ordinary foes for 1.5 s, yellow speeds you up')];LANG=old;
  return out;
 });
 console.log(JSON.stringify(out));
 for(const r of [out.false,out.true]){
  A.ok(r.E.tag&&r.E.damage>0);A.equal(r.E.cube,1.2);A.ok(Math.abs(r.E.ratio-1.2)<.0001,JSON.stringify(r.E));
  A.equal(r.red.color,'red');A.ok(Math.abs(r.red.protected/r.red.base-.7)<.02);A.ok(r.red.returned>0);
  A.equal(r.yellow.color,'yellow');A.ok(r.yellow.x>r.none.x);
  A.equal(r.F49.accepted,false);A.equal(r.F49.damage,0);A.equal(r.F50.accepted,true);A.equal(r.F50.meterAfter,0);A.ok(r.F50.damage>0);
  A.ok(r.Blue.pin>30&&r.Blue.limit>100&&r.Blue.dmg>0);A.ok(r.Rose.heal>0&&r.Rose.dmg>0);
  A.ok(r.Q.moved>0&&r.Q.t&&r.Q.dmg>0);
 }
 A.ok(out.zh.every(x=>/[㐀-鿿]/.test(x)));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
