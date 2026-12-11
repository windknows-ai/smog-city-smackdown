'use strict';
const assert=require('node:assert/strict'),pw=require('puppeteer-core'),fs=require('node:fs');
const url=process.argv[2]||'http://127.0.0.1:53764/';
const {hostname}=new URL(url);assert.equal(hostname,'127.0.0.1','localhost only');
(async()=>{
const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
const page=await b.newPage(),errors=[];
page.on('pageerror',e=>errors.push(e.message));
await page.setRequestInterception(true);page.on('request',r=>r.url().startsWith('http://127.0.0.1:')||r.url().startsWith('data:')?r.continue():r.abort());
await page.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
await page.goto(url);
const results=[];
for(const mode of [true,false])for(const scenario of ['right','left','deep','air','shield',...(mode?['evade','guard']:[])]){
 await page.evaluate((mode,scenario)=>{
   toTitle();startTraining('trump',mode);
   Object.assign(G.training,{level:1,collapsed:true,invincible:false,noCooldown:false,sparring:false});
   const p=ME=G.players[0],q=G.training.target,y=(GT+GB)*.5;
   const face=scenario==='left'?-1:1;
   Object.assign(p,{x:470,y,z:0,face,inv:0,hp:135,maxHp:135,meter:100,vx:0,vy:0});
   Object.assign(q,{x:470+54*face,y:y+(scenario==='deep'?42:0),z:scenario==='air'?180:0,face:-face,
    vx:0,vy:0,vz:0,inv:scenario==='evade'?95:0,state:scenario==='guard'?'guard':mode?'idle':'move',
    guard:scenario==='guard'?100:0,barrier:scenario==='shield'?200:0,hp:1000,maxHp:1000,cbD:0,hardStun:0,pinUntil:0});
   // Hold target's fixture depth/air status constant (not its X or action state).
   window.caseTrump={p,q,y,scenario,x:q.x,initialScene:G.frame};
 },mode,scenario);
 await page.keyboard.down('q');
 const row=await page.evaluate(()=>{
   const {p,q,y,scenario,x}=window.caseTrump;
   const contacts=[];let capturedAt=null,returnAt=null,damage=0,cast=null,deadline=null;
   for(let i=0;i<145;i++){
     if(scenario==='deep')q.y=y+42;
     if(scenario==='air'){q.z=180;q.vz=0;}
     if(scenario==='guard'){q.guard=100;q.face=-p.face;}
     const hp=q.hp;step();
     if(cast===null&&p.cast==='trbull')cast=G.frame;
     if(p.bull?.has(q)&&capturedAt===null){capturedAt=G.frame;deadline=q.pvpSkillStunUntil||q.pinUntil||0;}
     if(q.hp<hp){damage+=hp-q.hp;contacts.push(G.frame);}
     if(capturedAt!==null&&returnAt===null&&!(q.isP?q.state==='hurt':pinned(q)))returnAt=G.frame;
   }
   return {scenario,versus:!!G.pvp,cast,capturedAt,lockedFor:deadline&&deadline-capturedAt,actual:capturedAt===null?null:returnAt-capturedAt,damage,contacts,delta:q.x-x};
 });
 await page.keyboard.up('q');results.push(row);
}
const expectedBaseline=process.argv.includes('--baseline');
for(const row of results){
 assert.ok(row.cast!==null,JSON.stringify(row));
 if(expectedBaseline)continue;
 if(['right','left'].includes(row.scenario)){
   assert.equal(row.lockedFor,90,JSON.stringify(row));
   assert.ok(row.actual>=90&&row.actual<=91,JSON.stringify(row));
   assert.equal(row.contacts.length,1,JSON.stringify(row));
   assert.ok(row.damage>0);
 }else{
   assert.equal(row.capturedAt,null,JSON.stringify(row));
   assert.equal(row.damage,0,JSON.stringify(row));
 }
}
assert.deepEqual(errors,[]);
console.log(JSON.stringify(results,null,2));
if(process.env.TRUMP_REPORT)fs.writeFileSync(process.env.TRUMP_REPORT,JSON.stringify(results,null,2));
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
