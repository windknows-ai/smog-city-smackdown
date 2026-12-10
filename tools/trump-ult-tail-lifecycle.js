'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const tab=await b.newPage(); await tab.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
 await tab.goto(process.argv[2]||'http://127.0.0.1:53171/');
 const rows=await tab.evaluate(()=>{
  const rows=[];
  for(const name of ['source-identity','interleave','caster-KO','caster-disconnect','round-change','interrupted-before-recovery','defender-KO','defender-disconnect','defender-down','defender-dash']){
   toTitle();startTraining('trump',true);
   const y=(GT+GB)/2; G.truck=null;G.wipe=0;G.pvp.teams=false;
   Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
   const mk=(cls,i,x,inv=0)=>Object.assign(mkPlayer(i,[],'solo',null,cls),{
    uid:100+i,x,y,z:0,face:1,inv,hp:650,maxHp:650,state:'idle',ultCool:0,vx:0,vy:0,vz:0
   });
   if(name==='source-identity'){
    const [a,b,p,q]=G.players=[mk('trump',0,120,150),mk('trump',1,120),mk('odin',2,750),mk('odin',3,900)];
    rows.push({name,open:[a,b].map(c=>{const st=captureUltStage(c);return [st.origin.tower.x,st.anchors.has(q.uid)];})});
    continue;
   }
   const a=ME=G.players[0], e=G.training.target,
     // Distinct same-side indices in the four-fighter FFA. Bystander outside
     // opening footprint is free; no probe touches original role commands.
     j=mk('odin',2,920),k=mk('odin',3,930);
   G.players=[a,e,j,k];
   Object.assign(a,{x:120,y,z:0,face:-1,inv:0,state:'idle',hp:650,maxHp:650,meter:ultCost(1,a),ultCool:0});
   Object.assign(e,{x:260,y,z:0,face:-1,inv:0,state:'idle',hp:650,maxHp:650,rooted:0,pinUntil:0,barrier:0});
   if(name==='defender-down')Object.assign(e,{state:'down',t:0});
   if(name==='defender-dash')Object.assign(e,{state:'dash',t:1});
   a.buf.ult=5;j.meter=ultCost(1,j);
   let cast=null,applied=false;const checks=[];
   for(let f=0;f<360;f++){
    const t=cast===null?null:G.frame-cast;
    if(t===70&&name==='interrupted-before-recovery'&&!applied){a.state='hurt';a.t=0;a.stun=40;applied=true;}
    if(t===78&&!applied){
     applied=true;
     if(name==='caster-KO')a.hp=0;
     if(name==='caster-disconnect')a.netGone=true;
     if(name==='round-change')G.pvp.round++;
     if(name==='defender-KO')e.hp=0;
     if(name==='defender-disconnect')e.netGone=true;
     if(name==='interleave'){
      j.buf.ult=5;
      // Attempt an attack from the now-recovered caster and a simultaneous
      // separate Ultimate from the non-locked bystander on the +79 tick.
      a.buf.light=5;
     }
    }
    if(t!==null&&t>=77&&t<82&&name==='interleave'){
     e.buf.jump=5;e.buf.dash=5;e.inp.held.right=true;
    }
    step();
    if(cast===null&&a.state==='ult')cast=G.frame;
    const at=cast===null?null:G.frame-cast;
    if([78,79,81,82].includes(at)&&!checks.some(r=>r.at===at))checks.push({
     at,a:a.state,j:j.state,active:G.ultStage?.caster.cls||null,tail:!!G.trumpUltTail,x:e.x,z:e.z,hp:e.hp
    });
    if(at>=83)break;
   }
   rows.push({name,checks,hp:e.hp});
  }
  return rows;
 });
 for(const r of rows)console.log(JSON.stringify(r));
 const r=Object.fromEntries(rows.map(x=>[x.name,x]));
 assert.deepEqual(r['source-identity'].open,[[120,false],[750,true]]);
 const [f78,f79,f81]=r.interleave.checks;
 assert.deepEqual([f78.at,f78.a,f78.j,f78.active,f78.tail],[78,'idle','idle',null,true]);
 assert.deepEqual([f79.at,f79.a,f79.j,f79.active,f79.tail,f79.x,f79.z],[79,'atk','ult','odin',true,260,0]);
 assert.deepEqual([f81.at,f81.active,f81.tail,f81.x,f81.z,f81.hp],[81,'odin',false,260,0,625.5]);
 for(const n of ['caster-KO','caster-disconnect','round-change','interrupted-before-recovery','defender-disconnect','defender-down']){
  assert.equal(r[n].hp,650,n);assert.equal(r[n].checks.at(-1).tail,false,n);
 }
 assert.equal(r['defender-KO'].hp,0);
 assert.equal(r['defender-dash'].hp,625.5);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
