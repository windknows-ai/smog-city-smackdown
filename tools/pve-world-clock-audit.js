'use strict';
// Audits the legacy world clock independently of the shared PvP presentation clock.
const assert=require('node:assert/strict'), pp=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:53053/';
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const p=await b.newPage();await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);await p.goto(url);
  const report=await p.evaluate(()=>{
   const out=[];
   for(const hero of CLASS_ORDER)for(const slot of ['beam','ult']){
    toTitle();startTraining(hero,false);G.training.collapsed=true;G.training.sparring=true;
    const [a]=G.players,e=G.training.target, probe=spawn('gob',true);
    const y=(GT+GB)/2;Object.assign(a,{x:380,y,face:1,inv:0,meter:slot==='ult'?ultCost(1,a):240});
    Object.assign(e,{x:470,y,hp:950,maxHp:950});Object.assign(probe,{x:900,y:y+30,hp:950,maxHp:950});
    const proj={owner:'enemy',kind:'smog',x:250,y:y-100,z:30,vx:1.5,life:600,dmg:1,el:'smog'};
    G.proj.push(proj);a.buf[slot]=5;
    let peak=0,freeze=0,cine=0,impacts=0,runStart=null;
    const affected=[];
    for(let t=0;t<330;t++){
     const delay=G.tstop||0,x=proj.x,pk=probe.t,previous=e.hp;
     step();
     if(pvpCinematicView())cine++;
     if(e.hp!==previous)impacts++;
     if(!delay&&G.tstop>0){runStart={t,delay:G.tstop};if(!G.proj.includes(proj)){proj.life=600;G.proj.push(proj);}}
     if(delay>0){freeze++;peak=Math.max(peak,delay);if(G.tstop<delay&&affected.length<3)affected.push({projectile:[x,proj.x],projectileActive:G.proj.includes(proj),enemy:[pk,probe.t],remaining:G.tstop});}
    }
    out.push({hero,slot,cine,freeze,peak,runStart,impacts,affected});
   }return out;
  });
  assert.equal(report.length,102);assert.equal(report.filter(r=>r.cine>0).length,0,'PvE fired shared PvP hold');
  const exceptions=report.filter(r=>r.freeze>0);
  console.log(JSON.stringify({scenarios:report.length,sharedCineLeaks:0,legacyFrozen:exceptions},null,2));
  if(exceptions.length)process.exitCode=2;
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
