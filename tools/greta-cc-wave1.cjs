const assert=require('node:assert/strict'), pw=require('puppeteer-core');
const url=process.argv[2]||'http://127.0.0.1:52584/index.html';
(async()=>{
 const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try {
 const p=await b.newPage(), errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
 await p.goto(url);
 const res=await p.evaluate(()=>{
  const out={};
  for(const f of ['clean','guard','dash','shield','position','pve']){
   toTitle();startTraining('greta',f!=='pve');Object.assign(G.training,{level:1,invincible:false,noCooldown:false,collapsed:true});
   const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
   for(const k of ['gale','root','vac','beam','ult','left','right','up','down'])devRelease(DEV.solo,k);
   Object.assign(p,{x:340,y,z:0,face:1,inv:0,meter:100,sigS:0,sigT:0});
   Object.assign(e,{x:f==='position'?300:480,y,z:0,face:-1,vx:0,vy:0,inv:0,hp:1200,maxHp:1200,guard:0,barrier:0,stun:0,hardStun:0,pvpSkillStunUntil:0,cbD:0});
   if(f==='guard')e.guard=30;
   if(f==='dash'){e.state='dash';e.t=3;}
   if(f==='shield'){e.barrier=25;e.barrierT=200;}
   const x=e.x, hp=e.hp, frame=G.frame;
   HK.grhowdare.fn(p,1);
   const row=out[f]={displacement:e.x-x,damage:hp-e.hp,span:e.pvpSkillStunUntil?e.pvpSkillStunUntil-frame:0,state:e.state,fear:G.hk.some(o=>o.kind==='fear')};
   if(f==='clean'){
    for(let age=1;age<=96;age++){G.frame=frame+age; e.t=age; if(age===30){e.stun=10;e.t=0;} updatePlayerBody(e);
     if(e.state!=='hurt'){row.release=age;break;}}
   }
  }
  return out;
 });
 console.log(JSON.stringify(res));
 assert.deepEqual(errors,[]);
 if(process.env.GRETA_BASELINE==='1'){assert.ok(!res.clean.span&&res.guard.displacement===40&&res.shield.displacement===40);return;}
 assert.equal(res.clean.span,90);assert.equal(res.clean.release,90);assert.equal(res.clean.displacement,40);assert.ok(res.clean.damage>0);
 for(const f of ['guard','dash','shield','position']){assert.equal(res[f].displacement,0);assert.equal(res[f].span,0);}
 assert.equal(res.dash.damage,0);assert.equal(res.shield.damage,0);assert.equal(res.position.damage,0);
 assert.ok(res.pve.fear&&res.pve.damage>0);
 } finally {await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
