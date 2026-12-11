const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{
 const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.stack));
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
 await p.goto('http://127.0.0.1:53994/');
 assert.equal(await p.evaluate(()=>CLASS_ORDER.length),51);
 await p.goto('http://127.0.0.1:53994/?newKits=private-eighteen-release');
 assert.equal(await p.evaluate(()=>CLASS_ORDER.length),69);
 const tests=await p.evaluate(()=>{
  function arena(id,pvp=true){
   toTitle();startTraining(id,pvp);Object.assign(G.training,{collapsed:true,freeEnergy:false,unlimitedEnergy:false,noCooldown:false,invincible:false});
   const [a]=G.players,e=G.training.target,y=(GT+GB)/2;
   const stable={hp:500,maxHp:500,state:'idle',t:0,z:0,vx:0,vy:0,vz:0,inv:0,stun:0,barrier:0};
   Object.assign(a,stable,{x:300,y,face:1,meter:160});Object.assign(e,stable,{x:390,y,face:-1});
   G.training.withAlly=true;spawnTrainingAlly();
   const b=G.training.ally||G.players.find(p=>p!==a&&p!==e);
   Object.assign(b,stable,{x:360,y,face:1,hp:50});
   return {a,b,e,y};
  }
  function press(g,slot,n,hook=()=>{}){
   const {a,b,e}=g;a.buf[slot]=6;let i=0,hit=-1,hitN=0,hold=false,peak=false,startHp=e.hp,ally=b.hp,shield=0;
   for(;i<n;i++){
    const hp=e.hp;hook(i);
    step();hold ||= !!pvpCinematicView();peak ||= a.state==='ult';shield=Math.max(shield,b.barrier||0);
    if(hp>e.hp){if(hit<0)hit=i;hitN++;}
   }
   return {damage:startHp-e.hp,hit,hitN,hold,peak,heal:b.hp-ally,shield,charge:a.meter,cd:a.cds[slot],x:a.x,y:a.y};
  }
  const out={};
  let g=arena('lindan');g.e.x=391;out.linQ=press(g,'gale',40);
  g=arena('lindan');g.e.x=398;out.linE=press(g,'root',40);out.linReadyQ=press(g,'gale',30);
  g=arena('lindan',false);g.e.x=400;g.b.x=110;g.b.y=GT;out.linR=press(g,'vac',32,i=>{if(i===5)G.proj.push({kind:'smog',owner:'enemy',x:352,y:g.y,z:34,vx:-1,vy:0,life:30,dmg:3});});
  g=arena('lindan');g.e.x=400;g.b.x=110;g.b.y=GT;out.linRCompetitive=press(g,'vac',32,i=>{if(i===5)G.proj.push({kind:'smog',owner:'player',by:g.e,x:352,y:g.y,z:34,vx:-1,vy:0,life:30,dmg:3});});
  g=arena('lindan');g.e.x=398;
  press(g,'root',40);g.a.meter=100;out.linReward=press(g,'gale',30);
  g.a.cds.root=g.a.cds.gale=0;Object.assign(g.e,{x:398,y:g.y,hp:500,vx:0,vy:0,inv:0,state:'idle'});
  press(g,'root',43);g.a.meter=100;out.linRewardGated=press(g,'gale',32);
  g=arena('lindan',false);g.e.x=431;out.linPvePrep=press(g,'ult',23);out.linPveI=press(g,'ult',54);
  g=arena('lindan',false);g.e.x=431;press(g,'ult',23);out.linPveIMove=press(g,'ult',54,i=>{if(i===8)g.e.y=GT+2;});
  g=arena('lindan');g.e.x=471;out.linF=press(g,'beam',90);
  g=arena('lindan');g.e.x=471;out.linFOutside=press(g,'beam',90,i=>{const f=G.hk.find(o=>o.by===g.a&&o.r===4);if(f?.t===12)g.e.y=GT;});
  g=arena('lindan');g.e.x=471;out.linFDash=press(g,'beam',90,i=>{const f=G.hk.find(o=>o.by===g.a&&o.r===4);if(f?.t===13)Object.assign(g.e,{state:'dash',t:1,dashDir:0,dashY:0});});
  g=arena('lindan');g.e.x=471;out.linFProtected=press(g,'beam',90,i=>{const f=G.hk.find(o=>o.by===g.a&&o.r===4);if(f?.t===13)g.e.inv=25;});
  for(const [label,d,dx] of [['early',9,151],['peak',23,131],['late',39,72],['outside',23,270]]){
   g=arena('lindan');g.e.x=300+dx;out[label+'Prep']=press(g,'ult',d);
   out[label]=press(g,'ult',135,(i)=>{if(g.a.state==='ult'&&g.a.t<10&&label!=='outside'){g.e.x=700;g.e.y=g.y+40;}});
  }
  g=arena('leechongwei');g.e.x=g.b.x=361;out.leeQ=press(g,'gale',40);
  g=arena('leechongwei');g.e.x=476;g.b.x=423;out.leeE=press(g,'root',40,i=>{if(i===29)g.b.x=476;});
  const h=g.e.hp;const s1=mkSrc(g.b,'gale');s1.cast='unitProof';srcRun(s1,()=>hkHit(g.b,g.e,{id:'unitProof',dmg:5,hs:0}));const aided=h-g.e.hp;
  g.e.hp=h;g.e.state='idle';g.e.inv=0;const s2=mkSrc(g.b,'gale');s2.cast='unitNext';srcRun(s2,()=>hkHit(g.b,g.e,{id:'unitNext',dmg:5,hs:0}));out.leePass={aided,next:h-g.e.hp};
  g=arena('leechongwei');g.e.x=379;out.leeR=press(g,'vac',40);
  g=arena('leechongwei');g.b.x=401;g.e.x=503;
  const a=g.a;out.leeF=press(g,'beam',65);out.leeFBad=press(g,'beam',12);a.x=401;out.leeFReturn=press(g,'beam',45);
  g=arena('leechongwei');step();g.a.y=g.y+54;g.b.y=g.a.y;g.b.x=361;g.e.x=800;out.leeReward=press(g,'gale',36);
  g.a.cds.gale=0;g.a.y=g.y;g.b.y=g.y;out.leeRewardGated=press(g,'gale',36);
  g=arena('leechongwei');g.b.x=440;g.b.hp=170;
  out.leeIPrep=press(g,'ult',30);
  g.b.hp=140;for(let i=0;i<3;i++)step();
  out.leeI=press(g,'ult',48);
  g=arena('leechongwei');G.players=G.players.filter(q=>q!==g.b);g.a.hp=170;
  out.soloIStart=press(g,'ult',31);
  g.a.hp=140;for(let i=0;i<4;i++)step();
  out.soloNoMotion=press(g,'ult',19);
  const before=g.a.hp;g.a.y=g.y+57;for(let i=0;i<4;i++)step();g.a.y=g.y;
  out.soloIConfirm=press(g,'ult',35);out.soloHeal=g.a.hp-before;
  g=arena('leechongwei');G.players=G.players.filter(q=>q!==g.b);
  press(g,'vac',12);out.soloShield=g.a.barrier;
  return out;
 });
 console.log(JSON.stringify(tests,null,2));assert.deepEqual(errors,[]);
 const near=(a,b)=>Math.abs(a-b)<.03;
 assert(near(tests.linQ.damage,10)&&near(tests.linE.damage,6)&&tests.linReadyQ.hit<tests.linQ.hit);
 assert(near(tests.linF.damage,16)&&tests.linF.hold&&tests.linF.charge>=110);
 assert(near(tests.linReward.charge-tests.linRewardGated.charge,4));
 assert(tests.linPveI.damage>0&&!tests.linPveI.hold&&tests.linPveIMove.damage===0&&!tests.linPveIMove.hold);
 assert(tests.peakPrep.charge===160&&!tests.peakPrep.hold&&near(tests.peak.damage,34)&&tests.peak.hitN===1);
 assert(tests.early.damage<tests.peak.damage&&tests.late.damage<tests.peak.damage&&tests.outside.damage===0);
 assert(near(tests.leeQ.damage,5.2)&&near(tests.leeQ.heal,3.6));
 assert(near(tests.leeE.damage,5.2)&&near(tests.leeR.shield,8));
 assert(tests.leeReward.charge===164&&tests.leeRewardGated.charge===164);
 assert(tests.leeF.charge===110&&tests.leeF.damage===0&&tests.leeFBad.damage===0&&near(tests.leeFReturn.damage,10.4));
 assert(tests.leeIPrep.charge===40&&!tests.leeIPrep.hold&&near(tests.leeI.heal,9.6));
 assert(near(tests.linFOutside.damage,0)&&near(tests.linFDash.damage,16));
 assert(tests.linR.damage>0&&near(tests.linRCompetitive.damage,8)&&tests.linFProtected.damage===0);
 assert(near(tests.leePass.aided,tests.leePass.next*1.12));
 assert(near(tests.soloHeal,9.6)&&tests.soloShield===8&&!tests.soloNoMotion.peak);
 console.log('PASS browser skill/resource cases');
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
