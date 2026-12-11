const fs=require('fs'),assert=require('node:assert/strict'),puppeteer=require('puppeteer-core');
(async()=>{
 const b=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const page=await b.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1});
 await page.goto(process.argv[2]||'http://127.0.0.1:8765/index.html');
 const r=await page.evaluate(()=>{
  const ready=(vs,dx=74)=>{
    toTitle(); startTraining('mbappe',vs);
    G.training.noCooldown=false;G.training.invincible=false;
    const a=G.players[0],d=G.training.target,y=(GT+GB)/2;
    Object.assign(a,{x:380,y,z:0,meter:150,face:1});Object.assign(d,{x:380+dx,y,z:0,inv:0});
    ME=a;return {a,d,y};
  };
  const stepn=n=>{for(let i=0;i<n;i++)step();};
  const hit=(a,slot,frames)=>{a.buf[slot]=5;step();while(pvpCinematicView())step();a.buf[slot]=0;stepn(frames-1);};
  const q=ready(true),hpQ=q.d.hp;hit(q.a,'gale',15);
  const qResult={dmg:hpQ-q.d.hp,x:q.a.x,charge:q.a.mbFinish>G.frame};
  const e=ready(true,112),hpE=e.d.hp;hit(e.a,'root',14);
  const eCanDodge=e.d.hp===hpE&&e.a.x<360;stepn(23);
  const eResult={dmg:hpE-e.d.hp,canDodge:eCanDodge,charge:e.a.mbFinish>G.frame};
  const t=ready(true,55),hpR=t.d.hp;hit(t.a,'vac',11);
  const tResult={dmg:hpR-t.d.hp,pin:t.d.pinUntil>G.frame,triggered:!G.hk.some(o=>o.kind==='mbapp-trap')};
  const fire=(boost)=>{
    const {a,d}=ready(true,114);const hp=d.hp; if(boost)a.mbFinish=G.frame+240;
    hit(a,'beam',16);const windup=d.hp===hp&&G.hk.some(o=>o.kind==='mbapp-lane');
    stepn(30);
    return {damage:hp-d.hp,windup,cost:150-a.meter,used:!(a.mbFinish>G.frame),cap:mkSrc(a,'beam').cap};
  };
  const ult=ready(true,150),hpU=ult.d.hp;
  ult.a.buf.ult=5; const circles=[]; for(let i=0;i<240;i++){step(); for(const fx of G.hk.filter(o=>o.kind==='mbapp-ultimate')) if(!circles.includes(fx.x))circles.push(fx.x);}
  const ultDamage=hpU-ult.d.hp;
  const pve=ready(false,100),hpPvE=pve.d.hp;hit(pve.a,'gale',18);
  return {qResult,eResult,tResult,normal:fire(false),boost:fire(true),ult:{circles,dmg:ultDamage},
    pve:hpPvE-pve.d.hp};
 });
 assert(r.qResult.dmg>0&&r.qResult.x>400&&r.qResult.charge,JSON.stringify(r));
 assert(r.eResult.dmg>0&&r.eResult.canDodge&&r.eResult.charge,JSON.stringify(r));
 assert(r.tResult.dmg>0&&r.tResult.pin&&r.tResult.triggered,JSON.stringify(r));
 assert(r.normal.windup&&r.boost.windup&&r.boost.damage>r.normal.damage&&r.boost.damage<=r.boost.cap&&r.boost.used,JSON.stringify(r));
 assert(r.ult.circles.length===2&&r.ult.circles[0]!==r.ult.circles[1]&&r.ult.dmg>25&&r.ult.dmg<=35.01,JSON.stringify(r));
 assert(r.pve>0,JSON.stringify(r));assert.deepEqual(errors,[]);console.log(r);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
