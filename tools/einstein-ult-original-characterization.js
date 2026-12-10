'use strict';
const assert=require('node:assert/strict'), pp=require('puppeteer-core');
(async()=>{
 const browser=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await browser.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});
 await p.goto(process.argv[2]||'http://127.0.0.1:53171/');
 const rows=await p.evaluate(()=>{
 const rows=[];
 for(const [label,pvp,x,z,inv,dash] of [['near',true,300,0,0,false],['far-edge',true,928,0,0,false],['air-far-edge',true,928,73,0,false],['dash',true,300,0,0,true],['independent-inv',true,300,0,350,false],['pve',false,300,0,0,false]]){
  toTitle();startTraining('einstein',pvp);
  const p=ME=G.players[0],e=G.training.target,y=(GT+GB)/2;
  Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
  Object.assign(p,{x:75,y,z:0,face:1,inv:0,state:'idle',hp:650,maxHp:650,meter:ultCost(1,p),ultCool:0});
  Object.assign(e,{x,y,z,face:-1,inv,state:pvp?'idle':'move',hp:650,maxHp:650,rooted:0,pinUntil:0});
  G.truck=null;G.wipe=0;p.buf.ult=5;
  let cast=null,cue=false,recovery=null,begin=null,release=null,held=0,oldT=0,pveDelay=false;
  const loss=[];
  for(let f=0;f<430;f++){
   const at=cast===null?0:G.frame-cast;
   if(dash&&at===218)Object.assign(e,{state:'dash',t:2,dashDir:1,dashY:0});
   const hp=e.hp,old=G.tstop;
   step();cue||=!!pvpCinematicView();
   if(G.ultStage?.anchors.has(e.uid))held++;
   if(!pvp&&G.esDelay){pveDelay=true;oldT=Math.max(oldT,e.t);}
   if(cast===null&&p.state==='ult')cast=G.frame;
   if(cast===null)continue;
   const t=G.frame-cast;
   if(recovery===null&&p.state!=='ult')recovery=t;
   if(begin===null&&G.tstop>0)begin=t;
   if(old>0&&!G.tstop)release=t;
   if(e.hp<hp)loss.push([t,hp-e.hp]);
  }
  rows.push({label,cue,held,recovery,begin,release,loss,pveDelay,oldT});
 }
 return rows;
 });
 const m=Object.fromEntries(rows.map(r=>[r.label,r]));
 for(const r of rows)console.log(JSON.stringify(r));
 for(const k of ['near','far-edge','air-far-edge']){
  assert.ok(m[k].cue&&m[k].loss.length===1&&m[k].loss[0][1]>0);
  assert.equal(m[k].held,0);
  assert.equal(m[k].begin,m[k].recovery);
 }
 assert.equal(m['independent-inv'].loss.length,0);
 assert.ok(m.pve.pveDelay&&!m.pve.cue&&m.pve.oldT>0);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
