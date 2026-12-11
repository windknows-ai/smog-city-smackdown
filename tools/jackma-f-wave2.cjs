const assert=require('node:assert/strict'), pw=require('puppeteer-core');
(async()=>{
 const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(process.argv[2]||'http://127.0.0.1:52630/');
  const out=await p.evaluate(()=>{
   const all={}, cases=['early','late','outside','protected','pve'];
   for(const name of cases){
    const pv=name!=='pve'; toTitle();startTraining('jackma',pv);
    Object.assign(G.training,{level:1,invincible:false,freeEnergy:false,noCooldown:false,collapsed:true});G.truck=null;G.truckT=99999;
    const a=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
    Object.assign(a,{x:282,y,z:0,face:1,inv:0,hp:650,maxHp:650,meter:100});
    Object.assign(e,{x:['outside','late'].includes(name)?689:550,y,z:0,face:-1,inv:name==='protected'?500:0,hp:650,maxHp:650,vx:0,vy:0,vz:0,state:pv?'idle':'move',t:0,stun:0,hardStun:0,pinUntil:0,pvpSkillStunUntil:0,cbD:0});
    const row=all[name]={enter:null,first:null,payout:null,ready:null,resume:null,delta:0};
    devPress(DEV.solo,'beam');
    for(let n=0;n<390;n++){
     if(n===1)devRelease(DEV.solo,'beam');
     const gate=G.hk.find(o=>o.kind==='cave');if(gate&&gate.t>=49&&name==='late'&&row.enter===null){e.x=550;row.enter=G.frame;}
     const f=G.frame, hp=e.hp;
     if(gate&&!pv){e.y=y;e.vx=e.vy=0;}
     step();
     if(!row.first&&e.pvpSkillStunUntil>0){row.first=G.frame;row.deadline=e.pvpSkillStunUntil;row.rootDeadline=e.pinUntil;}
     if(row.first&&row.ready===null&&e.state!=='hurt'&&e.state!=='down'&&G.frame>row.first)row.ready=G.frame;
     if(row.first&&row.resume===null&&e.state!=='hurt'&&e.state!=='down'&&!pinned(e)&&G.frame>row.first)row.resume=G.frame;
     if(!row.payout&&e.hp<hp){row.payout=G.frame;row.delta=hp-e.hp;}
     if(gate&&!G.hk.includes(gate)&&row.close===undefined)row.close=G.frame;
    }
   }
   return all;
  });
  console.log(JSON.stringify(out));
  if(process.env.JM_BASELINE)return;
  for(const k of ['early','late']){
   const r=out[k];assert.equal(r.deadline-r.first,90,k);assert.equal(r.rootDeadline,r.deadline,k);
   assert.ok(r.resume-r.first>=90,k);assert.ok(r.delta>0,k);
  }
  for(const k of ['outside','protected']){assert.equal(out[k].first,null,k);assert.equal(out[k].delta,0,k);}
  assert.ok(out.pve.delta>0);assert.equal(out.pve.first,null);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
