'use strict';
const a=require('node:assert/strict'), P=require('puppeteer-core');
const url=new URL(process.argv[2]);a.equal(url.hostname,'127.0.0.1');
(async()=>{const b=await P.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
  const p=await b.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0});
  await p.goto(url.href,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>typeof restoreHp==='function'&&typeof startTraining==='function');
  const res=await p.evaluate(()=>{
    function make(versus){toTitle();startTraining('ranger',versus);const p=G.players[0];p.hp=50;p.maxHp=100;return p;}
    function one(versus,amount,hp=50,cap=100){const p=make(versus);p.hp=hp;p.barrier=25;p.meter=47;const gain=restoreHp(p,amount,cap,'role');return {gain,hp:p.hp,shield:p.barrier,energy:p.meter};}
    const h=make(true);let role=healP(h,20);
    const dummy=make(false),m=G.training.target;m.hp=50;G.pvp={st:'fight'};const monster=restoreHp(m,10,m.maxHp,'role');
    const p1=make(true), p2=G.training.target,pulse={}, pulseB={};p2.hp=50;p2.maxHp=100;
    const spread=Array.from({length:12},()=>healP(p1,20/12,pulse));
    const separate1=healP(p1,20/12,pulseB), separate2=healP(p2,20/12,pulse);
    G.pvp.round++;const nextRound=healP(p1,20/12,pulse);
    function leijun(pvp,skill=true){toTitle();startTraining('leijun',pvp);const p=G.players[0];p.hp=50;p.maxHp=100;p.meter=250;const t=G.training.target;t.x=800;t.y=G.players[0].y+80;
      if(skill)p.buf.vac=7;const changes=[];for(let i=0;i<270;i++){const hp=p.hp;step();if(p.hp>hp+.1)changes.push(p.hp-hp);}
      return {cast:p.cds.vac>0,total:p.hp-50,changes};
    }
    const leiPvP=leijun(true),leiPvE=leijun(false),leiPvENoCast=leijun(false,false);
    return {spread,separate1,separate2,nextRound,leiPvP,leiPvE,leiPvENoCast,direct:one(true,10),low:one(true,1),zero:one(true,0),negative:one(true,-2),full:one(true,10,100),cap:one(true,10,99.65),custom:one(true,10,50,52),aboveMax:one(true,100,99,200),pve:one(false,10),role,monster};
  });
  console.log(JSON.stringify(res));const near=(x,y)=>a.ok(Math.abs(x-y)<1e-8,x+' vs '+y);
  a.deepEqual(err,[]);near(res.direct.gain,4.16);near(res.low.gain,1);near(res.zero.gain,0);near(res.negative.gain,0);near(res.full.gain,0);near(res.cap.gain,.35);near(res.custom.gain,2);near(res.aboveMax.gain,1);near(res.pve.gain,13);near(res.role,2.08);near(res.monster,13);a.deepEqual(res.spread,[0,0,0,0,0,1,0,0,0,0,0,1]);near(res.separate1,0);near(res.separate2,0);near(res.nextRound,0);a.ok(res.leiPvP.cast);near(res.leiPvP.total,2);a.deepEqual(res.leiPvP.changes,[1,1]);a.ok(res.leiPvE.cast);near(res.leiPvE.total-res.leiPvENoCast.total,13);for(const k of ['direct','low','full','cap','pve']){a.equal(res[k].shield,25);a.equal(res[k].energy,47);}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
