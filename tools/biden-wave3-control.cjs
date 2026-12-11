'use strict';
const assert=require('node:assert/strict'),pw=require('puppeteer-core'),fs=require('node:fs');
const url=process.argv[2]||'http://127.0.0.1:53801/';
assert.equal(new URL(url).hostname,'127.0.0.1');
(async()=>{const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
const pg=await b.newPage(),errors=[];pg.on('pageerror',e=>errors.push(e.message));
await pg.setRequestInterception(true);pg.on('request',r=>r.url().startsWith('http://127.0.0.1:')||r.url().startsWith('data:')?r.continue():r.abort());
await pg.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await pg.goto(url);
const rows=[];
for(const pvp of [true,false])for(const [key,scenario,rank] of [
 ['q','clean-r',1],['q','clean-l',1],['q','depth',1],['q','elevated',1],['q','shield',1],...pvp?[['q','guard',1],['q','evade',1]]:[],
 ['e','clean-r',1],['e','clean-l',1],['e','depth',1],['e','elevated',1],...pvp?[['e','evade',1]]:[['e','rank-iii',3],['e','rank-iii-followup',3],['e','boss',3]]
]){
 await pg.evaluate((pvp,key,scenario,rank)=>{
   toTitle();startTraining('biden',pvp);Object.assign(G.training,{level:rank,collapsed:true,invincible:false,noCooldown:false,sparring:false});
   const p=ME=G.players[0],y=(GT+GB)*.5,x=510,d=scenario==='clean-l'?-1:1;
   let e=G.training.target;
   if(scenario==='boss'){e=mkEnemy('golem');Object.assign(e,{trainingDummy:true});G.enemies=[e];G.training.target=e;}
   Object.assign(p,{x,y,dashCd:0,z:0,face:d,inv:0,meter:110,hp:800,maxHp:800});
   const ox=x+d*(key==='q'?141:200),oy=y+(scenario==='depth'?80:0),z=scenario==='elevated'?155:0;
   Object.assign(e,{x:ox,y:oy,z,vx:0,vy:0,vz:0,face:-d,state:scenario==='guard'?'guard':pvp?'idle':'move',guard:scenario==='guard'?90:0,barrier:scenario==='shield'?200:0,inv:scenario==='evade'?120:0,hp:1100,maxHp:1100,cbD:0,pinUntil:0});
   window.bdTrial={p,e,ox,oy,z};
 },pvp,key,scenario,rank);
 await pg.keyboard.down(key);
 const data=await pg.evaluate((key,scenario)=>{
  const {p,e,ox,oy,z}=window.bdTrial;let cast=null,contact=null,lockFirst=null,lockEnd=null,damage=0,carry=0,frost=0,sources=0,follow=null,firstVoluntary=null;
  for(let j=0;j<248;j++){
   if(key==='e'){e.x=ox;e.y=oy;e.vx=e.vy=0;}
   if(scenario==='elevated'){e.z=z;e.vz=0;}
   if(scenario==='guard'){e.guard=90;e.face=-p.face;}
   if(scenario==='evade')e.inv=2;
   if(scenario==='rank-iii-followup'&&follow===null&&e.frostT>G.frame&&lockFirst!==null&&G.frame-lockFirst>=14){follow=G.frame;hkHit(p,e,{dmg:1,stun:6,kb:0},p.face);}
   const hp=e.hp;step();
   if(cast===null&&p.cast===(key==='q'?'bdtrain':'bdcone'))cast=G.frame;
   if(e.hp<hp)damage+=hp-e.hp;
   const tr=G.hk.find(f=>f.by===p&&f.kind==='train');if((tr?.carry??tr?.load)?.has(e)){contact??=G.frame;carry++;}
   if(e.pinUntil>G.frame||e.pvpSkillStunUntil>G.frame){
    lockFirst??=G.frame;lockEnd=G.frame;
   }
   if(lockFirst!==null&&firstVoluntary===null&&e.state==='move')firstVoluntary=G.frame;
   if(e.frostT>G.frame)frost=Math.max(frost,e.frostT-G.frame);
   if(G.hk.some(f=>f.by===p&&f.kind==='bd-art'&&f.r===(key==='q'?1:2)&&f.t===1))sources++;
  }
  return {cast,contact,damage,carry,ticks:lockFirst===null?0:lockEnd-lockFirst+1,frost,sources,follow,unlockAfter:lockFirst===null?null:firstVoluntary-lockFirst};
 },key,scenario);
 await pg.keyboard.up(key);const row={pvp,key,scenario,rank,...data};rows.push(row);assert.ok(row.cast!==null,JSON.stringify(row));
 if(!process.argv.includes('--baseline')){
   if(['clean-r','clean-l','rank-iii','rank-iii-followup'].includes(scenario)){assert.ok(row.ticks>=90,JSON.stringify(row));}
   else if(scenario==='boss'){assert.equal(row.ticks,18,JSON.stringify(row));}
   else{assert.equal(row.ticks,0,JSON.stringify(row));assert.equal(row.carry,0,JSON.stringify(row));}
   if(key==='e'){assert.equal(row.damage,0,JSON.stringify(row));if(scenario.startsWith('rank-iii'))assert.equal(row.frost,90,JSON.stringify(row));if(scenario==='rank-iii-followup')assert.ok(row.follow&&row.unlockAfter>=90,JSON.stringify(row));}
 }
}
const chain=[];
for(const versus of [true,false]){
 await pg.evaluate(versus=>{
   toTitle();startTraining('biden',versus);Object.assign(G.training,{collapsed:true,sparring:false,invincible:false,noCooldown:false});
   const p=ME=G.players[0],e=G.training.target,y=(GT+GB)*.5;
   Object.assign(p,{x:320,y,z:0,face:1,meter:110,inv:0});Object.assign(e,{x:520,y,z:0,hp:1100,maxHp:1100,inv:0,cbD:0,barrier:0});
   window.bdChain={p,e};
 },versus);
 await pg.keyboard.down('e');
 const before=await pg.evaluate(()=>{for(let i=0;i<58;i++)step();return [G.frame,bdChain.e.pinUntil,bdChain.e.hp];});
 await pg.keyboard.up('e');
 await pg.keyboard.down('q');
 const after=await pg.evaluate(()=>{let carry=false;for(let i=0;i<80;i++){step();const fx=G.hk.find(o=>o.kind==='train');carry||=!!fx?.carry?.has(bdChain.e);}return [bdChain.e.hp,carry];});
 await pg.keyboard.up('q');
 if(!process.argv.includes('--baseline')){assert.ok(before[1]>before[0]&&after[0]<before[2]&&after[1],JSON.stringify({versus,before,after}));}
 chain.push({versus,before,after});
}
assert.deepEqual(errors,[]);if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify({rows,chain},null,2));console.log(JSON.stringify({rows,chain}));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1;});
