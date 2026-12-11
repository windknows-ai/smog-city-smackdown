'use strict';
const assert=require('node:assert/strict'),pw=require('puppeteer-core'),fs=require('fs');
const url=process.argv[2]||'http://127.0.0.1:53820/';assert.equal(new URL(url).hostname,'127.0.0.1');
(async()=>{const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{const p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.setRequestInterception(true);p.on('request',r=>r.url().startsWith('http://127.0.0.1:')||r.url().startsWith('data:')?r.continue():r.abort());
await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(url);
const cases=[
 ['q',false,3,'boss',1],['q',false,3,'roar',1],['q',false,3,'roar',-1],['q',false,3,'far',1],['q',false,1,'roar',1],
 ['e',true,1,'clean',1],['e',true,1,'clean',-1],['e',true,1,'guard',1],['e',true,1,'shield',1],['e',true,1,'high',1],['e',false,1,'clean',1],
 ['f',true,1,'tails',1],['f',true,1,'heads',1],['f',false,1,'tails',1]];
const rows=[];
for(const [key,versus,tier,scenario,dir] of cases){
 await p.evaluate((key,versus,tier,scenario,dir)=>{
   Math.random=()=>scenario==='heads'?.12:.85;
   toTitle();startTraining('shakespeare',versus);Object.assign(G.training,{level:tier,collapsed:true,invincible:false,sparring:false,noCooldown:false});
   const a=ME=G.players[0],y=(GT+GB)*.5,x=key==='q'?(dir===1?200:760):440;let e=G.training.target;if(scenario==='boss'){e=mkEnemy('golem');e.trainingDummy=true;G.enemies=[e];G.training.target=e;}
   Object.assign(a,{x,y,z:0,face:dir,inv:0,hp:650,maxHp:650,meter:120});
   const px=x+dir*(key==='q'?595:153),py=y+(key==='q'?(scenario==='far'?94:51):0),z=scenario==='high'?170:0;
   Object.assign(e,{x:px,y:py,z,face:-dir,inv:0,state:scenario==='guard'?'guard':versus?'idle':'move',guard:scenario==='guard'?100:0,barrier:scenario==='shield'?150:0,hp:1100,maxHp:1100,cbD:0,hardStun:0,pinUntil:0});
   window.skTrial={a,e,px,py,z};
 },key,versus,tier,scenario,dir);
 await p.keyboard.down(key);
 const result=await p.evaluate((key,scenario)=>{
  const {a,e,px,py,z}=window.skTrial,c=new Set(),root=new Set(),anger=new Set(),times=[],hp=e.hp;
  let cast=null,first=null;
  for(let k=0;k<340;k++){
   e.x=px;e.y=py;e.z=z;e.vx=e.vy=e.vz=0;
   if(scenario==='guard'){e.face=-a.face;e.guard=100;}
   step();
   if(a.state==='cast'&&cast===null)cast=G.frame;
   if(e.state==='hurt'){c.add(G.frame);first??=G.frame;}
   if(e.rooted>0||e.pinUntil>G.frame)root.add(G.frame);
   if(G.hk.some(o=>o.kind==='angry'&&o.tg===e))anger.add(G.frame);
   const last=times.at(-1);if(key==='q'&&e.state==='hurt'&&last!==G.frame)times.push(G.frame);
  }
  return {cast,first,hurt:c.size,root:root.size,anger:anger.size,damage:hp-e.hp,barrier:e.barrier,qEnd:times.at(-1)};
 },key,scenario);
 await p.keyboard.up(key);rows.push({key,versus,tier,scenario,dir,...result});assert.ok(result.cast!==null,JSON.stringify(rows.at(-1)));
}
if(!process.argv.includes('--baseline')){
 for(const row of rows){
   if(row.key==='q'&&row.scenario==='boss')assert.equal(row.hurt,60,JSON.stringify(row));
   if(row.key==='q'&&row.scenario==='roar'&&row.tier===3)assert.ok(row.hurt>=90,JSON.stringify(row));
   if(row.key==='q'&&(row.scenario==='far'||row.tier===1))assert.equal(row.hurt,0,JSON.stringify(row));
   if(row.key==='e'&&row.versus&&row.scenario==='clean')assert.ok(row.hurt>=90&&row.anger>=85,JSON.stringify(row));
   if(row.key==='e'&&row.versus&&row.scenario!=='clean')assert.ok(row.hurt<=15&&row.anger===0,JSON.stringify(row));
   if(row.key==='e'&&!row.versus)assert.ok(row.anger>=295,JSON.stringify(row));
   if(row.key==='f'&&row.scenario==='tails')assert.ok(row.hurt>=120&&row.root>=119&&row.damage===0,JSON.stringify(row));
   if(row.key==='f'&&row.scenario==='heads')assert.ok(row.damage>0&&row.root===0,JSON.stringify(row));
 }
}
const combos=[];
for(const versus of [true,false]){
 await p.evaluate(versus=>{
  toTitle();startTraining('shakespeare',versus);Object.assign(G.training,{collapsed:true,invincible:false,sparring:false});
  const a=ME=G.players[0],e=G.training.target,y=(GT+GB)*.5;
  Object.assign(a,{x:440,y,z:0,face:1,inv:0,meter:100});Object.assign(e,{x:595,y,z:0,inv:0,cbD:0,hp:900,maxHp:900});
  window.comboSk={a,e};
 },versus);
 await p.keyboard.down('e');
 const before=await p.evaluate(()=>{for(let i=0;i<33;i++)step();return {hp:comboSk.e.hp,controlled:G.hk.some(o=>o.kind==='angry'&&o.tg===comboSk.e)};});
 await p.keyboard.up('e');await p.keyboard.down('q');
 const after=await p.evaluate(()=>{for(let i=0;i<32;i++)step();return {hp:comboSk.e.hp,x:comboSk.a.x};});await p.keyboard.up('q');
 if(!process.argv.includes('--baseline'))assert.ok(before.controlled&&before.hp<900&&after.hp<before.hp&&after.x<440,JSON.stringify({versus,before,after}));
 combos.push({versus,before,after});
}
assert.deepEqual(errors,[]);if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify({rows,combos},null,2));console.log(JSON.stringify({rows,combos}));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
