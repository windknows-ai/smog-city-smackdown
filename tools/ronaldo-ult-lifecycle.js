'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});
 try{
 const tab=await b.newPage(); await tab.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await tab.goto(process.argv[2]||'http://127.0.0.1:53171/');
 const results=await tab.evaluate(()=>{
 const rows=[];
 toTitle();startTraining('ronaldo',true);G.truck=null;G.wipe=0;G.pvp.teams=false;
 {
  const a=ME=G.players[0],d=G.training.target,y=416;
  const q=mkPlayer(2,[],'solo',null,'ronaldo');G.players.push(q);
  for(const [p,x] of [[a,800],[d,200],[q,30]])Object.assign(p,{x,y,z:0,face:1,hp:650,maxHp:650,inv:0,state:'idle',rooted:0,barrier:0,vx:0,vy:0,vz:0,ultCool:0,meter:ultCost(1,p)});
  a.buf.ult=5;
  let start=null,sub=null,overlap=null;const shots=new Map(),seen=new Set();
  for(let i=0;i<390;i++){
   if(start!==null&&sub===null&&G.frame-start===12)q.buf.ult=5;
   step();
   if(start===null&&a.state==='ult')start=G.frame;
   if(sub===null&&q.state==='ult')sub=G.frame;
   if(G.ronaldoUltTails?.length===2&&!overlap)overlap=G.ronaldoUltTails.map(s=>[s.caster.idx,s.origin.ballX,s.source.p===s.caster,s.anchors.has(q.uid)]);
   for(const o of G.hk)if(o.kind==='kball'&&o.life===70&&!seen.has(o)){seen.add(o);const n=shots.get(o.by.idx)||[];n.push(G.frame-(o.by===a?start:sub));shots.set(o.by.idx,n);}
  }
  rows.push({label:'overlapping-ronaldos',start,sub,overlap,shots:[...shots]});
 }
 for(const label of ['cleanup-caster-interrupt','cleanup-caster-KO','cleanup-caster-disconnect','cleanup-defender-disconnect','cleanup-round','independent-down-expiry','two-foes-dynamic-fallback','other-ultimate-starts-during-tail']){
  toTitle();startTraining('ronaldo',true);G.truck=null;G.wipe=0;G.pvp.teams=false;
  const a=ME=G.players[0],e=G.training.target,y=416,mixed=label==='two-foes-dynamic-fallback';
  Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
  const pose=(x,cls)=>({x,y,z:0,face:1,inv:0,state:'idle',hp:650,maxHp:650,rooted:0,pinUntil:0,barrier:0,stun:0,hardStun:0,ultCool:0,meter:120});
  Object.assign(a,pose(320),{meter:ultCost(1,a)});Object.assign(e,pose(460));
  const q=Object.assign(mkPlayer(2,[],'solo',null,'odin'),pose(mixed?620:30),{uid:904});
  if(mixed||label==='other-ultimate-starts-during-tail'){
   if(!mixed){q.x=30;Object.assign(a,{x:800,face:1});Object.assign(e,{x:200});}
   G.players.push(q);q.meter=ultCost(1,q);
  }
  if(label==='independent-down-expiry')Object.assign(e,{state:'down',t:35,brk:true});
  a.buf.ult=5;
  let cast=null,done=false,clear=null,recovery=null;
  const changes=[],locks={};
  for(let i=0;i<400;i++){
   const at=cast===null?null:G.frame-cast;
   if(at!==null&&!done&&at===(label==='cleanup-caster-interrupt'?68:mixed?64:78)){
    done=true;
    if(label==='cleanup-caster-interrupt'){a.state='hurt';a.t=0;a.stun=30;}
    if(label==='cleanup-caster-KO')a.hp=0;
    if(label==='cleanup-caster-disconnect')a.netGone=true;
    if(label==='cleanup-defender-disconnect')e.netGone=true;
    if(label==='cleanup-round')G.pvp.round++;
    if(mixed)e.inv=110;
    if(label==='other-ultimate-starts-during-tail'){q.buf.ult=5;a.buf.light=5;}
   }
   const hp=[e.hp,q.hp];step();
   if(cast===null&&a.state==='ult')cast=G.frame;
   if(cast===null)continue;
   const t=G.frame-cast;
   if(recovery===null&&a.state!=='ult')recovery=t;
   const s=G.ronaldoUltTails?.find(s=>s.caster===G.players[0]);
   if(!s&&clear===null)clear=t;
   for(const [j,p] of [[0,e],[1,q]])if(hp[j]>p.hp)changes.push([t,j,+(hp[j]-p.hp).toFixed(5)]);
   if([64,69,78,79,82,83,92,93,115,116].includes(t))locks[t]=[!!s,s?.anchors.has(e.uid),s?.anchors.has(q.uid),a.state,q.state,G.ultStage?.caster.cls];
   if(t>=150)break;
  }
  rows.push({label,recovery,clear,changes,locks,hp:[e.hp,q.hp]});
 }return rows;
 });
 results.forEach(r=>console.log(JSON.stringify(r)));
 const r=Object.fromEntries(results.map(v=>[v.label,v]));
 const o=r['overlapping-ronaldos'];
 assert.equal(o.sub-o.start,13);assert.deepEqual(o.overlap,[[0,830,true,false],[2,60,true,false]]);
 for(const j of [0,2])assert.deepEqual(o.shots.find(([i])=>i===j)[1],[42,49,56,63,70,77]);
 for(const k of ['cleanup-caster-KO','cleanup-caster-disconnect','cleanup-defender-disconnect','cleanup-round'])assert.ok(r[k].changes.every(([t])=>t<=78),k);
 assert.equal(r['cleanup-caster-interrupt'].clear,69);
 assert.ok(r['independent-down-expiry'].changes[0][0]>50);
 assert.deepEqual(r['two-foes-dynamic-fallback'].changes.filter(a=>a[1]===1),[[79,1,6],[86,1,6],[93,1,6]]);
 assert.deepEqual(r['other-ultimate-starts-during-tail'].locks[79].slice(3),['atk','ult','odin']);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
