'use strict';
const assert=require('node:assert/strict'), pp=require('puppeteer-core');
const [url,old]=process.argv.slice(2);if(!url||!old)throw Error('usage: einstein-pve-delay.js candidate baseline');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  async function run(site,newMechanic){
   const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.evaluateOnNewDocument(()=>requestAnimationFrame=()=>0);await p.goto(site);
   const out=await p.evaluate(isNew=>{
    const report=[];
    for(const tier of [1,2,3,4,5])for(const miss of [false,true]){
     let seed=0xe10000+tier*2+Number(miss);
     Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
     toTitle();startTraining('einstein',false);G.training.collapsed=true;
     const [a]=G.players,e=G.training.target,probe=spawn('gob',true),y=(GT+GB)/2;
     Object.assign(a,{x:380,y,face:1,inv:0,meter:ultCost(tier,a)});
     Object.assign(e,{x:miss?920:470,y,hp:850,maxHp:850});Object.assign(probe,{x:790,y:y+80,hp:850,maxHp:850});
     ME=a;startUlt(tier);
     for(let t=0;a.t<39&&t<60;t++)step();
     const pr={owner:'enemy',kind:'smog',x:190,y:y-125,z:25,vx:1.5,life:600,dmg:1,el:'smog'};
     G.proj.push(pr);for(let t=0;t<20&&!G.tstop&&!G.esDelay;t++)step();
     const initial=[e.hp,G.tstop||0,G.esDelay?.left||0,probe.t,pr.x,G.proj.includes(pr),a.inv,a.meter];
     if(!miss)hkHit(a,e,{dmg:19,el:'energy',kb:0,stun:0,hs:0},1);
     const stored=[e.hp,e.tsD||0];
     for(let t=0;t<20;t++)step();
     const during=[e.hp,probe.t,pr.x,G.proj.includes(pr)];
     if(!miss)hkHit(a,e,{dmg:11,el:'energy',kb:0,stun:0,hs:0},1);
     const ledger=e.tsD||0;
     let endTick=0;const releases=[];
     const originalHit=hitEnemy;let finalLedger=ledger;
     hitEnemy=function(target,opts,...args){
      if(target===e&&opts.tsRel)releases.push(opts.dmg);
      const result=originalHit(target,opts,...args);
      if(target===e&&!opts.tsRel&&(G.esDelay||G.tstop))finalLedger=e.tsD||0;
      return result;
     };
     while((G.tstop||G.esDelay)&&endTick<350){step();endTick++;}
     const ended=[e.hp,e.tsD||0,!!G.esDelay,!!G.tstop];
     for(let t=0;t<15;t++)step();
     hitEnemy=originalHit;report.push({tier,miss,initial,stored,during,ledger,finalLedger,endTick,ended,releases});
    }return report;
   },newMechanic);
   assert.deepEqual(errors,[]);await p.close();return out;
  }
  const [before,after]=[await run(old,false),await run(url,true)];
  assert.deepEqual(after,before,"seeded Einstein PvE candidate diverges from exact gameplay base");
  for(let i=0;i<10;i++){
   const o=before[i],a=after[i];
   assert.equal(a.initial[1],0);assert.equal(a.initial[2],179+30*(a.tier-1));assert.ok(a.initial[5]&&a.during[3],'enemy shot removed');
   assert.ok(a.during[1]>a.initial[3]&&a.during[2]>a.initial[4],'enemy or projectile frozen');
   assert.equal(a.initial[6],o.initial[6]);assert.equal(a.initial[7],o.initial[7]);
   assert.equal(a.initial[0],a.stored[0]);assert.equal(a.during[0],a.initial[0]);
   assert.deepEqual(a.ended.slice(1),[0,false,false]);assert.equal(a.releases.length,a.miss?0:1,JSON.stringify(a));
   if(a.miss){assert.equal(a.ledger,0);assert.equal(a.ended[0],850);}
   else{assert.ok(a.stored[1]>0&&a.ledger>a.stored[1]);assert.ok(Math.abs(a.releases[0]-a.finalLedger*1.2)<.01,'incorrect settlement multiplier');assert.ok(Math.abs(o.releases[0]-o.finalLedger*1.2)<.01,'incorrect baseline multiplier');}
  }
  console.log(JSON.stringify({passed:after.length,tiers:after.map(r=>[r.tier,r.miss,r.endTick,r.ended[0],r.during[1]-r.initial[3],r.during[2]-r.initial[4]])}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
