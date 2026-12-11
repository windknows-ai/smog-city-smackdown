
const {chromium}=require(process.env.APPDATA+'/npm/node_modules/@playwright/cli/node_modules/playwright'),assert=require('assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
 const p=await b.newPage({viewport:{width:1280,height:720}});
 await p.addInitScript(()=>{requestAnimationFrame=()=>0;});
 await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await p.goto(process.argv[2]); await p.waitForFunction(()=>fxOk('confucius-gate'),{},{polling:75});
 const result={};
 for(const role of ['confucius','curie'])for(const mode of ['unmarked','marked']){
  await p.evaluate(({role,mode})=>{
   toTitle();startTraining(role,true);Object.assign(G.training,{level:1,collapsed:true,invincible:false,sparring:false});
   const a=ME=G.players[0],e=G.training.target;Object.assign(a,{x:400,y:(GT+GB)/2,z:0,face:1,meter:175,hp:58,maxHp:105,state:'idle',inv:0}); Object.assign(e,{x:436,y:a.y,z:0,hp:650,maxHp:650,state:'idle',inv:0});
   G.truck=null;G.props=[];delete CINE_PROFILE[role];
  },{role,mode});
  if(mode==='marked')await p.keyboard.down('f');
  const F=await p.evaluate(()=>{
   const e=G.training.target,a=G.players[0];for(let i=0;i<34;i++)step();
   return {hp:e.hp,stun:Math.max(0,(e.hardStun||0)-G.frame),stud:Math.max(0,(e.stuT||0)-G.frame),frame:G.frame};
  });
  if(mode==='marked')await p.keyboard.up('f');
  if(role==='curie'&&mode==='marked')continue;
  await p.keyboard.down('j');
  const J=await p.evaluate(()=>{
   const a=ME=G.players[0],e=G.training.target;const first=e.hp;let m;
   for(let i=0;i<39;i++){step();if(first>e.hp&&!m)m={damage:first-e.hp,stu:e.stuT-G.frame,hard:e.hardStun-G.frame,reserved:e.pvpSkillStunUntil-G.frame};}
   return m;
  });await p.keyboard.up('j');
  result[role+mode]={F,J};
 }
 await p.evaluate(()=>{
   toTitle();startTraining('confucius',false);Object.assign(G.training,{level:1,collapsed:true,invincible:false});
   const a=G.players[0],e=G.training.target;
   window.up=[a.maxHp,a.dmgK||1];G.enemies=[];G.training.target.x=890;G.truck=null;G.props=[];
 });
 for(let k=0;k<8;k++){
  await p.evaluate(()=>{
   const a=ME=G.players[0];Object.assign(a,{x:400,y:(GT+GB)/2,z:0,face:1,lc:0,lastAtkF:-999,t:0,state:'idle',inv:0,vx:0,vy:0,vz:0});
   const e=mkEnemy('gob',1);Object.assign(e,{x:a.x+32,y:a.y,z:0,hp:1,maxHp:1,inv:0,state:'move'});
   G.enemies=[e];G.hitstop=0;
   devRelease(DEV.solo,'light');
  });
  await p.keyboard.down('j');await p.evaluate(()=>{for(let i=0;i<39;i++)step();});await p.keyboard.up('j');
 }
 result.lesson=await p.evaluate(()=>({a:[G.players[0].maxHp,G.players[0].sigLv,G.players[0].sigK],before:window.up,kills:G.kills}));
 console.log(JSON.stringify(result,null,2));
 assert.ok(result.confuciusmarked.F.stud>0&&result.confuciusmarked.F.hp===650);assert.ok(Math.abs(result.confuciusmarked.J.damage/result.confuciusunmarked.J.damage-1.3)<.01);
 assert.equal(result.confuciusmarked.J.hard,result.confuciusmarked.J.reserved);assert.notEqual(result.curieunmarked.J.damage,0);
 assert.equal(result.lesson.kills,8);assert.equal(result.lesson.a[0]-result.lesson.before[0],5);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

