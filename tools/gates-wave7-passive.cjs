'use strict';
const assert=require('node:assert/strict'),pw=require('puppeteer-core');
(async()=>{const b=await pw.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe'});try{
 const pg=await b.newPage(),err=[];pg.on('pageerror',e=>err.push(e.message));
 await pg.evaluateOnNewDocument(()=>{requestAnimationFrame=()=>1;Math.random=()=>.407;});
 await pg.goto(process.argv[2]||'http://127.0.0.1:53903/');
 const out=await pg.evaluate(()=>{
  CINE_PROFILE.gates=undefined;
  const reset=(pv,ally=false,lv=1)=>{
   toTitle();startTraining('gates',pv);Object.assign(G.training,{level:lv,invincible:false,unlimitedEnergy:false,freeEnergy:false,collapsed:true});
   if(pv)G.pvp.teams=ally;
   const [p]=G.players,e=G.training.target,y=(GT+GB)/2,fill=(q,x,h)=>Object.assign(q,{x,y,z:0,hp:h,maxHp:650,meter:130,face:1,inv:0,state:q.isP?'idle':'move',vx:0,vy:0,vz:0,guard:0,barrier:0,barrierT:0});
   fill(p,340,550);fill(e,375,640);let q=null;
   if(ally){q=mkPlayer(2,[],'solo',null,'musk');if(pv){q.trainingOpponent=true;placeTrainingFighter(q);}else G.players.push(q);fill(q,340,545);q.trainingDummy=true;}
   ME=p;G.truck=null;G.truckT=99999;return [p,e,q];
  };
  const run=n=>{for(let i=0;i<n;i++){G.mols=[];G.props=[];step();}};
  const go=(p,k,n)=>{p.buf[k]=5;run(1);p.buf[k]=0;run(n-1);};
  const rows=[];
  for(const pv of [false,true])for(const ally of [false,true]){
   let [p,e,q]=reset(pv,ally);
   go(p,'gale',9);const Q={self:p.x,ally:q?.x,allyShield:q?.barrier,pcd:p.cds.gale};
   [p,e,q]=reset(pv,ally);const hp=e.hp;go(p,'root',12);const E={loss:hp-e.hp,allyHP:q?.hp,pin:!!e.stun};
   [p,e,q]=reset(pv,ally);const ph=p.hp;go(p,'vac',10);const R={heal:p.hp-ph,self:p.vaccineT>G.frame,ally:q?.vaccineT>G.frame};
   [p,e,q]=reset(pv,ally);go(p,'beam',215);const F={loss:640-e.hp,allyHP:q?.hp,cost:p.cds.beam>0};
   [p,e,q]=reset(pv,ally);p.meter=ultCost(1,p);go(p,'ult',245);const I={loss:640-e.hp,allyHP:q?.hp,cost:p.ultCool>0};
   rows.push({pv,ally,Q,E,R,F,I});
  }
  const pass=[];
  for(const pvp of [false,true]){
   const [p,e]=reset(pvp,false),base=p.barrier;
   for(let i=1;i<=6;i++){
    Object.assign(p,{x:340,state:'idle',t:0,atk:null,face:1,vx:0,vy:0,vz:0});
    Object.assign(e,{x:377,y:p.y,z:0,hp:pvp?640:1,ko:false,dead:false,face:-1,state:pvp?'idle':'move',t:0,inv:0,vx:0,vy:0,vz:0,barrier:0,brk:false});
    if(!pvp)G.enemies=[e];const hp=e.hp;go(p,'light',25);
    pass.push([pvp,i,p.barrier-base,hp-e.hp]);
   }
  }
  return {rows,pass};
 });
 console.log(JSON.stringify(out));assert.deepEqual(err,[]);
 for(const row of out.rows){
  assert.ok(row.Q.self>340&&row.E.loss>0&&row.R.heal>0&&row.F.loss>0&&row.I.loss>0,'mode trap or teammate dependence '+JSON.stringify(row));
  assert.ok(row.R.self||row.R.ally);
  if(row.ally){
   assert.equal(row.Q.allyShield,6);assert.ok(row.R.ally);
   for(const k of ['E','F','I'])if(row.pv)assert.equal(row[k].allyHP,545);else assert.ok(row[k].allyHP>=545);
  }
 }
 const pvp=out.pass.filter(q=>q[0]);
 assert.deepEqual(pvp.map(q=>q[2]),[0,0,0,0,0,3]);assert.ok(pvp.every(q=>q[3]>0));
 assert.ok(out.pass.filter(q=>!q[0]).some(q=>q[2]>=1),'classic PvE real KO shield');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
