const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{
 const b=await pw.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(process.argv[2]||'http://127.0.0.1:52630/');
 const out=await p.evaluate(()=>{
  const all={};
  for(const [skill,pv,kind] of [['root',true,'early'],['root',false,'early'],['root',false,'late'],['beam',false,'early'],['beam',false,'late'],['beam',false,'late-side'],['root',false,'huge'],['beam',false,'huge']]){
   toTitle();startTraining('jackma',pv);
   Object.assign(G.training,{level:1,invincible:false,freeEnergy:false,noCooldown:false,collapsed:true});G.truck=null;G.truckT=99999;
   const a=ME=G.players[0],e=G.training.target,y=(GT+GB)/2, f=G.frame;
   Object.assign(a,{x:282,y,z:0,face:1,inv:0,hp:650,maxHp:650,meter:100});
   Object.assign(e,{x:kind.startsWith('late')?(skill==='root'?850:699):skill==='beam'?550:450,y,z:0,face:-1,inv:0,hp:650,maxHp:650,vx:0,vy:0,vz:0,state:pv?'idle':'move',t:0,stun:0,pinUntil:0,pvpSkillStunUntil:0,cd:99999,spCd:99999});
   if(!pv){e.trainingDummy=kind.startsWith('late');e.T={...e.T,boss:kind==='huge'};}
   const row=all[skill+'/'+pv+'/'+kind]={first:null,deadline:null,damage:null,amount:0,afterBodySteps:0,afterBodyMoves:0,afterReleaseMoves:0};
   devPress(DEV.solo,skill);
   for(let i=0;i<220;i++){
    if(i===1)devRelease(DEV.solo,skill);
    const gate=G.hk.find(o=>o.kind===(skill==='beam'?'cave':'cart'));
    if(kind.startsWith('late')&&!row.placed&&gate&&gate.t>= (skill==='beam'?57:48)){
     Object.assign(e,{x:skill==='beam'?gate.x+40:gate.x+18,y:gate.y+(kind==='late-side'?110:0),state:'move',z:0,trainingDummy:false});row.placed=G.frame-f;
    }
    const prev=e.x,hp=e.hp,oldState=e.state;
    step();
    if(!row.first&&e.pinUntil>0){row.first=G.frame-f;row.deadline=e.pinUntil-f;}
    if(e.hp<hp&&row.damage===null){row.damage=G.frame-f;row.amount=hp-e.hp;}
    if(!pv&&!gate&&row.first&&oldState==='move'&&e.state==='move'&&G.frame-f>row.first&&G.frame-f<row.deadline){row.afterBodySteps++;if(e.walking&&Math.abs(e.x-prev)>.0001){row.afterBodyMoves++;row.moveSample=[G.frame-f,e.pinUntil-f,e.x-prev,e.state,e.stun,e.vx];}}
    if(!pv&&!gate&&row.first&&e.state==='move'&&G.frame-f>=row.deadline&&Math.abs(e.x-prev)>.0001)row.afterReleaseMoves++;
   }
  }
  return all;
 });
 console.log(JSON.stringify(out));
 if(process.env.JM_BASELINE)return;
 for(const [k,r] of Object.entries(out)){
  if(k.endsWith('/huge')){assert.equal(r.first,null,k);continue;}
  assert.equal(r.deadline-r.first,90,k);
  assert.equal(r.afterBodyMoves,0,k);
  if(k.includes('/false/'))assert.ok(r.afterReleaseMoves>0,k);
  if(k.endsWith('/late-side')){assert.equal(r.damage,null,k);assert.ok(r.afterBodySteps>20,k);}
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
