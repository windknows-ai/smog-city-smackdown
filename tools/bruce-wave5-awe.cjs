'use strict';
const assert=require('node:assert/strict'),puppeteer=require('puppeteer-core');
(async()=>{
 const b=await puppeteer.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  const page=await b.newPage();await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;});
  await page.goto(process.argv[2]||'http://127.0.0.1:53831/',{waitUntil:'load'});
  const report=await page.evaluate(()=>{
   CINE_PROFILE.brucelee=undefined;startTraining('brucelee',true);
   Object.assign(G.training,{invincible:false,freeEnergy:false,noCooldown:false,collapsed:true});
   const [p]=G.players,t=G.training.target,other=mkPlayer(3,[],'solo',null,'odin'),safe=mkPlayer(5,[],'solo',null,'tesla'),y=(GT+GB)/2;
   placeTrainingFighter(other);placeTrainingFighter(safe);
   for(const [q,x,inv] of [[p,150,0],[t,277,0],[other,413,0],[safe,548,600]]){
    Object.assign(q,{x,y,z:0,hp:650,maxHp:650,vx:0,vy:0,vz:0,face:q===p?1:-1,inv,state:'idle',trainingDummy:q!==p});
   }
   ME=p;p.meter=ultCost(1,p);startUlt(1);
   let hit,release,secondaryLock,followed=false;const states=[];
   for(let i=0;i<360;i++){
    const at=G.frame;G.mols=[];G.props=[];step();
    if(i===0)p.buf.ult=0;
    if(hit===undefined&&other.rooted>0){hit=G.frame;secondaryLock=(other.pvpSkillStunUntil||0)-hit;}
    if(hit&&G.frame===hit+15&&!followed){
     followed=true;hitPvP(other,{by:p,dmg:4,hs:1,stun:16,id:'L1',el:'flow'},1);
    }
    if(hit&&G.frame!==at&&G.frame>=hit)states.push([G.frame-hit,other.state]);
    if(hit&&G.frame>hit&&['idle','walk'].includes(other.state)&&release===undefined)release=G.frame-hit;
   }
   return {hit,release,secondaryLock,followed,safe:[safe.hp,safe.rooted||0,safe.stun||0],main:t.hp,other:other.hp,players:G.players.map(q=>[q.idx,sameSide(p,q)])};
  });
  console.log(JSON.stringify(report));
  assert.ok(report.followed&&report.main<650&&report.other<650,'native I + ordinary follow-up proof invalid');
  assert.equal(report.secondaryLock,90,'I dedicated bystander hold was erased by normal hitstun');
  assert.ok(report.release>=90,'I bystander recovered before 90 sim frames');
  assert.deepEqual(report.safe,[650,0,0],'I should not control protected bystander');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

