'use strict';
const assert=require('node:assert/strict'),pp=require('puppeteer-core');
(async()=>{
 const b=await pp.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
 const p=await b.newPage();await p.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>0;});await p.goto(process.argv[2]||'http://127.0.0.1:53171/');
 const rows=await p.evaluate(()=>{
 const rows=[];
 for(const [label,pvp,x,pair,timeout,late,inv] of [['near',true,440,false,0,null,0],['edge',true,516,false,0,null,0],['outside',true,516.1,false,0,null,0],['late-entry',true,590,false,0,440,0],['late-exit',true,440,false,0,590,0],['pair',true,180,true,0,null,0],['expired-before-branch',true,180,true,25,null,0],['protected',true,440,false,0,null,400],['pve',false,440,false,0,null,0]]){
  toTitle();startTraining('gates',pvp);
  const p=ME=G.players[0],e=G.training.target,y=416;
  Object.assign(G.training,{collapsed:true,invincible:false,freeEnergy:false,noCooldown:false,sparring:false});
  Object.assign(p,{x:320,y,z:0,face:1,inv:0,state:'idle',hp:650,maxHp:650,meter:ultCost(1,p),ultCool:0});
  Object.assign(e,{x,y,z:0,face:-1,inv,state:pvp?'idle':'move',hp:650,maxHp:650,rooted:0,pinUntil:0,barrier:0});
  G.truck=null;G.wipe=0;
  if(pair){p.inp={held:{},pressed:{},releases:{}};HK.gtwindow.fn(p,1);if(timeout)for(const o of G.hk)if(o.by===p&&o.kind==='window')o.life=timeout;}
  const origin=p.x,opening=G.hk.filter(o=>o.by===p&&o.kind==='window').map(o=>[o.x,o.y,o.life]);
  p.buf.ult=5;
  let cast=null,cue=false,recovery=null,held=0;const hits=[],sites=new Set();
  for(let f=0;f<360;f++){
   Object.assign(e,{x:late!==null&&cast!==null&&G.frame-cast>=82?late:x,y,z:0,vx:0,vy:0,vz:0});
   const hp=e.hp;
   step();cue||=!!pvpCinematicView();
   if(G.ultStage?.anchors.has(e.uid))held++;
   if(cast===null&&p.state==='ult')cast=G.frame;
   if(cast===null)continue;
   const at=G.frame-cast;
   if(recovery===null&&p.state!=='ult')recovery=at;
   for(const o of G.hk)if(o.by===p&&o.kind==='reboot')sites.add(o.x);
   if(e.hp<hp)hits.push([at,Number((hp-e.hp).toFixed(5))]);
  }
  rows.push({label,cue,held,recovery,origin,opening,sites:[...sites],hits,loss:650-e.hp});
 }return rows;
 });
 for(const r of rows)console.log(JSON.stringify(r));
 const r=Object.fromEntries(rows.map(r=>[r.label,r]));
 for(const k of ['near','edge','pair','late-entry'])assert.ok(r[k].cue&&r[k].loss>0&&r[k].hits[0][0]>r[k].recovery);
 for(const k of ['outside','late-exit','expired-before-branch','protected'])assert.equal(r[k].loss,0);
 assert.deepEqual(r.pair.sites,[320,620]);assert.deepEqual(r['expired-before-branch'].sites,[650]);
 assert.ok(!r.pve.cue&&r.pve.loss>0);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
